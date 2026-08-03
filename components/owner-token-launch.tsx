"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AccountRole,
  address,
  createClient,
  fetchEncodedAccount,
  generateKeyPairSigner,
  getAddressEncoder,
  getProgramDerivedAddress,
  getUtf8Encoder,
  isSome,
  nonDivisibleSequentialInstructionPlan,
  type AccountSignerMeta,
  type Instruction,
  type TransactionSigner,
} from "@solana/kit";
import { solanaMainnetRpc } from "@solana/kit-plugin-rpc";
import { walletSigner } from "@solana/kit-plugin-wallet";
import {
  useConnect,
  useConnectedWallet,
  useDisconnect,
  useWalletStatus,
  useWallets,
} from "@solana/kit-plugin-wallet/react";
import {
  AuthorityType,
  TOKEN_PROGRAM_ADDRESS,
  fetchMint,
  fetchMaybeToken,
  findAssociatedTokenPda,
  getCreateAssociatedTokenIdempotentInstruction,
  getMintToCheckedInstruction,
  getSetAuthorityInstruction,
  tokenProgram,
} from "@solana-program/token";
import { SYSTEM_PROGRAM_ADDRESS } from "@solana-program/system";
import {
  Key,
  TokenStandard,
  getCreateMetadataAccountV3InstructionDataSerializer,
  getMetadataAccountDataSerializer,
} from "@metaplex-foundation/mpl-token-metadata";
import { TOKEN_CONFIG } from "../lib/token-config";

const RPC_URL = "https://api.mainnet-beta.solana.com";
const EXPLORER = "https://explorer.solana.com";
const MINIMUM_LAUNCH_BALANCE = 0.05;
const RECORD_KEY = "pactlayer-mainnet-mint-record-v2";
const AMBIGUOUS_ATTEMPT_DELAY_MS = 120_000;
const TOTAL_SUPPLY_RAW = BigInt(TOKEN_CONFIG.totalSupplyRaw);
const METADATA_PROGRAM_ADDRESS = address("metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s");

type LaunchStage = "prepared" | "created" | "verified";

type LaunchRecord = {
  mint: string;
  stage: LaunchStage;
  createAttemptedAt?: number;
  createSignature?: string;
  finalizeAttemptedAt?: number;
  finalizeSignature?: string;
};

type ChainState =
  | { phase: "unchecked" }
  | { phase: "missing"; mint: string }
  | { phase: "ready"; mint: string; treasuryAta: string; freezeAuthorityActive: boolean }
  | { phase: "verified"; mint: string; treasuryAta: string }
  | { phase: "invalid"; mint: string; reason: string };

function createPactClient() {
  return createClient()
    .use(
      walletSigner({
        chain: "solana:mainnet",
        storage: null,
        autoConnect: false,
      }),
    )
    .use(
      solanaMainnetRpc({
        rpcUrl: RPC_URL,
        skipPreflight: false,
        transactionConfig: { version: "legacy", estimateResourceLimits: true },
      }),
    )
    .use(tokenProgram());
}

type PactClient = ReturnType<typeof createPactClient>;

function parseRecord(): LaunchRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(RECORD_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<LaunchRecord>;
    if (
      typeof value.mint !== "string" ||
      !["prepared", "created", "verified"].includes(value.stage ?? "")
    ) {
      return null;
    }
    address(value.mint);
    return value as LaunchRecord;
  } catch {
    return null;
  }
}

function saveRecord(record: LaunchRecord) {
  window.localStorage.setItem(RECORD_KEY, JSON.stringify(record));
}

function shorten(value: string) {
  return `${value.slice(0, 7)}…${value.slice(-7)}`;
}

function cleanMetadataText(value: string) {
  return value.replace(/\0/g, "").trim();
}

function errorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  return "The Solana action did not complete.";
}

async function inspectMint(client: PactClient, mintValue: string): Promise<ChainState> {
  const mint = address(mintValue);
  const owner = address(TOKEN_CONFIG.ownerWallet);
  const [treasuryAta] = await findAssociatedTokenPda({
    owner,
    mint,
    tokenProgram: TOKEN_PROGRAM_ADDRESS,
  });
  const [metadataAddress] = await getProgramDerivedAddress({
    programAddress: METADATA_PROGRAM_ADDRESS,
    seeds: [
      getUtf8Encoder().encode("metadata"),
      getAddressEncoder().encode(METADATA_PROGRAM_ADDRESS),
      getAddressEncoder().encode(mint),
    ],
  });

  const [rawMint, rawAta, rawMetadata] = await Promise.all([
    client.rpc.getAccountInfo(mint, { commitment: "finalized", encoding: "base64" }).send(),
    client.rpc.getAccountInfo(treasuryAta, { commitment: "finalized", encoding: "base64" }).send(),
    client.rpc.getAccountInfo(metadataAddress, { commitment: "finalized", encoding: "base64" }).send(),
  ]);

  if (!rawMint.value) return { phase: "missing", mint: mintValue };
  if (String(rawMint.value.owner) !== String(TOKEN_PROGRAM_ADDRESS)) {
    return { phase: "invalid", mint: mintValue, reason: "The mint account is not owned by the original SPL Token Program." };
  }
  if (!rawMetadata.value || String(rawMetadata.value.owner) !== String(METADATA_PROGRAM_ADDRESS)) {
    return { phase: "invalid", mint: mintValue, reason: "The expected Metaplex metadata account is missing or has the wrong owner." };
  }

  const [mintAccount, encodedMetadataAccount] = await Promise.all([
    fetchMint(client.rpc, mint, { commitment: "finalized" }),
    fetchEncodedAccount(client.rpc, metadataAddress, { commitment: "finalized" }),
  ]);

  if (!encodedMetadataAccount.exists) {
    return { phase: "invalid", mint: mintValue, reason: "The metadata account could not be decoded." };
  }
  const [metadata] = getMetadataAccountDataSerializer().deserialize(encodedMetadataAccount.data);
  if (
    metadata.key !== Key.MetadataV1 ||
    String(metadata.mint) !== mintValue ||
    String(metadata.updateAuthority) !== TOKEN_CONFIG.ownerWallet ||
    cleanMetadataText(metadata.name) !== TOKEN_CONFIG.name ||
    cleanMetadataText(metadata.symbol) !== TOKEN_CONFIG.symbol ||
    cleanMetadataText(metadata.uri) !== TOKEN_CONFIG.metadataUri ||
    metadata.sellerFeeBasisPoints !== 0 ||
    metadata.primarySaleHappened ||
    !metadata.isMutable ||
    metadata.creators.__option !== "None" ||
    (metadata.tokenStandard.__option === "Some" && metadata.tokenStandard.value !== TokenStandard.Fungible)
  ) {
    return { phase: "invalid", mint: mintValue, reason: "On-chain metadata does not match the published PACT specification." };
  }
  if (!mintAccount.data.isInitialized || mintAccount.data.decimals !== TOKEN_CONFIG.decimals) {
    return { phase: "invalid", mint: mintValue, reason: "Mint initialization or decimals do not match the PACT specification." };
  }

  const mintAuthority = isSome(mintAccount.data.mintAuthority)
    ? String(mintAccount.data.mintAuthority.value)
    : null;
  const freezeAuthority = isSome(mintAccount.data.freezeAuthority)
    ? String(mintAccount.data.freezeAuthority.value)
    : null;

  if (mintAccount.data.supply === 0n) {
    if (mintAuthority !== TOKEN_CONFIG.ownerWallet) {
      return { phase: "invalid", mint: mintValue, reason: "The zero-supply mint is not controlled by the authorised owner wallet." };
    }
    if (freezeAuthority !== null && freezeAuthority !== TOKEN_CONFIG.ownerWallet) {
      return { phase: "invalid", mint: mintValue, reason: "The intermediate freeze authority is not the authorised owner wallet." };
    }
    if (rawAta.value) {
      if (String(rawAta.value.owner) !== String(TOKEN_PROGRAM_ADDRESS)) {
        return { phase: "invalid", mint: mintValue, reason: "The deterministic treasury token account has the wrong program owner." };
      }
      const tokenAccount = await fetchMaybeToken(client.rpc, treasuryAta, { commitment: "finalized" });
      if (
        !tokenAccount.exists ||
        String(tokenAccount.data.owner) !== TOKEN_CONFIG.ownerWallet ||
        String(tokenAccount.data.mint) !== mintValue ||
        tokenAccount.data.amount !== 0n
      ) {
        return { phase: "invalid", mint: mintValue, reason: "The existing treasury token account does not match the expected empty account." };
      }
    }
    return {
      phase: "ready",
      mint: mintValue,
      treasuryAta: String(treasuryAta),
      freezeAuthorityActive: freezeAuthority !== null,
    };
  }

  if (mintAccount.data.supply !== TOTAL_SUPPLY_RAW) {
    return { phase: "invalid", mint: mintValue, reason: "The on-chain supply is neither zero nor exactly 50,000,000 PACT." };
  }
  if (mintAuthority !== null || freezeAuthority !== null) {
    return { phase: "invalid", mint: mintValue, reason: "A fixed-supply PACT mint must have both mint and freeze authorities removed." };
  }
  if (!rawAta.value || String(rawAta.value.owner) !== String(TOKEN_PROGRAM_ADDRESS)) {
    return { phase: "invalid", mint: mintValue, reason: "The deterministic treasury token account is missing or has the wrong program owner." };
  }
  const tokenAccount = await fetchMaybeToken(client.rpc, treasuryAta, { commitment: "finalized" });
  if (
    !tokenAccount.exists ||
    String(tokenAccount.data.owner) !== TOKEN_CONFIG.ownerWallet ||
    String(tokenAccount.data.mint) !== mintValue ||
    tokenAccount.data.amount !== TOTAL_SUPPLY_RAW
  ) {
    return { phase: "invalid", mint: mintValue, reason: "The treasury account does not hold the complete verified supply." };
  }
  return { phase: "verified", mint: mintValue, treasuryAta: String(treasuryAta) };
}

async function waitForChainPhase(
  client: PactClient,
  mint: string,
  target: "ready" | "verified",
): Promise<ChainState> {
  const deadline = Date.now() + 50_000;
  let latest = await inspectMint(client, mint);
  while (Date.now() < deadline && latest.phase !== target && latest.phase !== "invalid") {
    await new Promise((resolve) => window.setTimeout(resolve, 2_000));
    latest = await inspectMint(client, mint);
  }
  return latest;
}

export function OwnerTokenLaunch() {
  const client = useMemo(() => createPactClient(), []);
  const walletStatus = useWalletStatus(client);
  const wallets = useWallets(client);
  const connected = useConnectedWallet(client);
  const connectAction = useConnect(client);
  const disconnectAction = useDisconnect(client);
  const [balance, setBalance] = useState<number | null>(null);
  const [record, setRecord] = useState<LaunchRecord | null>(() => parseRecord());
  const [chainState, setChainState] = useState<ChainState>({ phase: "unchecked" });
  const [status, setStatus] = useState("Connect the authorised owner wallet to begin.");
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [recoveryMint, setRecoveryMint] = useState("");

  const connectedWallet = connected ? String(connected.account.address) : null;
  const ownerConnected = connectedWallet === TOKEN_CONFIG.ownerWallet && connected?.signer !== null;

  useEffect(() => {
    if (!record) return;
    let active = true;
    inspectMint(client, record.mint)
      .then((next) => {
        if (!active) return;
        setChainState(next);
        if (next.phase === "verified") {
          const verified = { ...record, stage: "verified" as const };
          saveRecord(verified);
          setRecord(verified);
          setStatus("Verified from Solana: the fixed PACT supply and treasury account match the specification.");
        } else if (next.phase === "ready") {
          const created = { ...record, stage: "created" as const };
          saveRecord(created);
          setRecord(created);
          setStatus("The mint and metadata are verified at finality. Connect the owner wallet to mint and lock the supply.");
        } else if (next.phase === "invalid") {
          setStatus(next.reason);
        } else {
          setStatus("The saved mint is not visible at finality yet. Reconcile again after the transaction expiry window.");
        }
      })
      .catch((error: unknown) => {
        if (active) setStatus(`Solana verification was unavailable: ${errorMessage(error)}`);
      });
    return () => {
      active = false;
    };
  // The mint address is the only record field that changes what must be reconciled.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, record?.mint]);

  useEffect(() => {
    if (!connectedWallet || !ownerConnected) return;
    void refreshBalance(connectedWallet).then((nextBalance) => {
      setStatus(
        nextBalance >= MINIMUM_LAUNCH_BALANCE
          ? "Owner verified. Review the irreversible specification below."
          : `Owner verified, but the wallet needs at least ${MINIMUM_LAUNCH_BALANCE} SOL before creation.`,
      );
    }).catch((error: unknown) => setStatus(`Could not read the owner balance: ${errorMessage(error)}`));
  // refreshBalance only closes over the stable client instance.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connectedWallet, ownerConnected]);

  async function refreshBalance(wallet: string) {
    const response = await client.rpc.getBalance(address(wallet), { commitment: "confirmed" }).send();
    const nextBalance = Number(response.value) / 1_000_000_000;
    setBalance(nextBalance);
    return nextBalance;
  }

  async function connectWallet(wallet: (typeof wallets)[number]) {
    try {
      await connectAction.dispatchAsync(wallet);
    } catch (error) {
      setStatus(errorMessage(error));
    }
  }

  function downloadRecoveryRecord(current: LaunchRecord) {
    const payload = JSON.stringify({
      project: "PactLayer",
      network: "solana-mainnet",
      ownerWallet: TOKEN_CONFIG.ownerWallet,
      mint: current.mint,
      stage: current.stage,
      createSignature: current.createSignature ?? null,
      finalizeSignature: current.finalizeSignature ?? null,
      exportedAt: new Date().toISOString(),
      notice: "This file contains public recovery identifiers only. It contains no private key or seed phrase.",
    }, null, 2);
    const url = URL.createObjectURL(new Blob([payload], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `pactlayer-mint-recovery-${current.mint}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  async function importRecoveryAddress() {
    const mintValue = recoveryMint.trim();
    try {
      address(mintValue);
    } catch {
      setStatus("Enter a complete, valid Solana mint address.");
      return;
    }
    setBusy(true);
    setStatus("Checking the imported mint address against finalized Solana state…");
    try {
      const next = await inspectMint(client, mintValue);
      if (next.phase === "invalid") {
        setChainState(next);
        setStatus(next.reason);
        return;
      }
      const imported: LaunchRecord = {
        mint: mintValue,
        stage: next.phase === "verified" ? "verified" : next.phase === "ready" ? "created" : "prepared",
        createAttemptedAt: next.phase === "missing" ? Date.now() : undefined,
      };
      saveRecord(imported);
      setRecord(imported);
      setChainState(next);
      setRecoveryMint("");
      setStatus(
        next.phase === "verified"
          ? "Imported and verified: the fixed PACT supply matches finalized Solana state."
          : next.phase === "ready"
            ? "Imported and verified: the mint and metadata are ready for supply finalization."
            : "The address is not visible at finality yet. It was saved for reconciliation; do not create another mint during the ambiguity window.",
      );
    } catch (error) {
      setStatus(`The recovery address could not be checked: ${errorMessage(error)}`);
    } finally {
      setBusy(false);
    }
  }

  async function reconcile() {
    if (!record) return;
    setBusy(true);
    setStatus("Reading the mint, metadata, authorities and deterministic treasury account at finality…");
    try {
      const next = await inspectMint(client, record.mint);
      setChainState(next);
      if (next.phase === "verified") {
        const verified = { ...record, stage: "verified" as const };
        saveRecord(verified);
        setRecord(verified);
        setStatus("Verified from Solana: exactly 50,000,000 PACT exist, both token authorities are removed and the treasury account holds the full supply.");
      } else if (next.phase === "ready") {
        const created = { ...record, stage: "created" as const };
        saveRecord(created);
        setRecord(created);
        setStatus("Verified at finality: mint and metadata are ready for the atomic supply-lock transaction.");
      } else if (next.phase === "invalid") {
        setStatus(next.reason);
      } else {
        setStatus("The prepared mint is not visible at finality. Do not create another until the two-minute ambiguity window has passed.");
      }
    } catch (error) {
      setStatus(`Solana verification was unavailable: ${errorMessage(error)}`);
    } finally {
      setBusy(false);
    }
  }

  async function finalizeExisting(current: LaunchRecord) {
    if (!TOKEN_CONFIG.mainnetMintEnabled) {
      throw new Error(`Mainnet signing is locked. ${TOKEN_CONFIG.mainnetMintBlocker}`);
    }
    if (!ownerConnected || !connected?.signer) throw new Error("Connect the authorised signing wallet first.");
    const inspected = await inspectMint(client, current.mint);
    if (inspected.phase === "verified") {
      const verified = { ...current, stage: "verified" as const };
      saveRecord(verified);
      setRecord(verified);
      setChainState(inspected);
      setStatus("Already verified at finality. No second mint transaction was submitted.");
      return;
    }
    if (inspected.phase !== "ready") {
      throw new Error(inspected.phase === "invalid" ? inspected.reason : "The mint is not ready at finality. Reconcile before retrying.");
    }
    if (
      current.finalizeAttemptedAt &&
      Date.now() - current.finalizeAttemptedAt < AMBIGUOUS_ATTEMPT_DELAY_MS
    ) {
      throw new Error("A finalization attempt is still inside the ambiguity window. Reconcile it instead of submitting a duplicate transaction.");
    }

    const owner = address(TOKEN_CONFIG.ownerWallet);
    const mint = address(current.mint);
    const signer = connected.signer as TransactionSigner;
    const instructions: Instruction[] = [
      getCreateAssociatedTokenIdempotentInstruction({
        payer: signer,
        ata: address(inspected.treasuryAta),
        owner,
        mint,
        tokenProgram: TOKEN_PROGRAM_ADDRESS,
      }),
      getMintToCheckedInstruction({
        mint,
        token: address(inspected.treasuryAta),
        mintAuthority: signer,
        amount: TOTAL_SUPPLY_RAW,
        decimals: TOKEN_CONFIG.decimals,
      }),
      getSetAuthorityInstruction({
        owned: mint,
        owner: signer,
        authorityType: AuthorityType.MintTokens,
        newAuthority: null,
      }),
    ];
    if (inspected.freezeAuthorityActive) {
      instructions.push(
        getSetAuthorityInstruction({
          owned: mint,
          owner: signer,
          authorityType: AuthorityType.FreezeAccount,
          newAuthority: null,
        }),
      );
    }

    const attempting: LaunchRecord = {
      ...current,
      stage: "created",
      finalizeAttemptedAt: Date.now(),
    };
    saveRecord(attempting);
    setRecord(attempting);
    setStatus(
      inspected.freezeAuthorityActive
        ? "Awaiting one wallet approval: create the owner treasury account, mint exactly 50 million PACT, then permanently remove mint and freeze authority in the same transaction."
        : "Awaiting one wallet approval: create the owner treasury account, mint exactly 50 million PACT, then permanently remove mint authority in the same transaction. Freeze authority was absent from creation.",
    );
    const result = await client.sendTransaction(nonDivisibleSequentialInstructionPlan(instructions));
    const sent: LaunchRecord = {
      ...attempting,
      finalizeSignature: String(result.context.signature),
    };
    saveRecord(sent);
    setRecord(sent);
    setStatus("Transaction confirmed. Waiting for finalized on-chain verification…");
    const verifiedState = await waitForChainPhase(client, current.mint, "verified");
    setChainState(verifiedState);
    if (verifiedState.phase !== "verified") {
      throw new Error(
        verifiedState.phase === "invalid"
          ? verifiedState.reason
          : "The transaction is not finalized yet. Keep this recovery record and use Reconcile; do not submit a duplicate.",
      );
    }
    const verified: LaunchRecord = { ...sent, stage: "verified" };
    saveRecord(verified);
    setRecord(verified);
    setStatus("Verified from Solana: exactly 50,000,000 PACT exist, mint authority is permanently removed and freeze authority is absent.");
  }

  async function createMint() {
    if (!TOKEN_CONFIG.mainnetMintEnabled) {
      setStatus(`Mainnet signing is locked. ${TOKEN_CONFIG.mainnetMintBlocker}`);
      return;
    }
    if (!ownerConnected || !connected?.signer) {
      setStatus("Connect the authorised signing wallet first.");
      return;
    }
    if ((balance ?? 0) < MINIMUM_LAUNCH_BALANCE) {
      setStatus(`Fund the owner wallet with at least ${MINIMUM_LAUNCH_BALANCE} SOL, then refresh the balance.`);
      return;
    }
    if (!confirmed) {
      setStatus("Confirm that you understand the fixed supply and irreversible authority removal.");
      return;
    }
    if (record) {
      setStatus("A recovery record already exists. Reconcile it before attempting any new mint.");
      return;
    }

    setBusy(true);
    try {
      const mintSigner = await generateKeyPairSigner();
      const ownerSigner = connected.signer as TransactionSigner;
      const prepared: LaunchRecord = {
        mint: String(mintSigner.address),
        stage: "prepared",
        createAttemptedAt: Date.now(),
      };
      saveRecord(prepared);
      setRecord(prepared);
      setChainState({ phase: "missing", mint: prepared.mint });
      downloadRecoveryRecord(prepared);

      const owner = address(TOKEN_CONFIG.ownerWallet);
      const createMintPlan = await client.token.instructions.createMint({
        newMint: mintSigner,
        decimals: TOKEN_CONFIG.decimals,
        mintAuthority: owner,
        freezeAuthority: null,
      });
      const [metadata] = await getProgramDerivedAddress({
        programAddress: METADATA_PROGRAM_ADDRESS,
        seeds: [
          getUtf8Encoder().encode("metadata"),
          getAddressEncoder().encode(METADATA_PROGRAM_ADDRESS),
          getAddressEncoder().encode(mintSigner.address),
        ],
      });
      const mintAuthorityMeta: AccountSignerMeta = {
        address: ownerSigner.address,
        role: AccountRole.READONLY_SIGNER,
        signer: ownerSigner,
      };
      const payerMeta: AccountSignerMeta = {
        address: ownerSigner.address,
        role: AccountRole.WRITABLE_SIGNER,
        signer: ownerSigner,
      };
      const metadataInstruction: Instruction = {
        programAddress: METADATA_PROGRAM_ADDRESS,
        accounts: [
          { address: metadata, role: AccountRole.WRITABLE },
          { address: mintSigner.address, role: AccountRole.READONLY },
          mintAuthorityMeta,
          payerMeta,
          { address: ownerSigner.address, role: AccountRole.READONLY },
          { address: SYSTEM_PROGRAM_ADDRESS, role: AccountRole.READONLY },
        ],
        data: getCreateMetadataAccountV3InstructionDataSerializer().serialize({
          data: {
            name: TOKEN_CONFIG.name,
            symbol: TOKEN_CONFIG.symbol,
            uri: TOKEN_CONFIG.metadataUri,
            sellerFeeBasisPoints: 0,
            creators: null,
            collection: null,
            uses: null,
          },
          isMutable: true,
          collectionDetails: null,
        }),
      };

      setStatus("Awaiting wallet approval to create the standard SPL mint and Metaplex metadata. A one-time mint-account signer exists only in this browser session.");
      const result = await client.sendTransaction(
        nonDivisibleSequentialInstructionPlan([createMintPlan, metadataInstruction]),
      );
      const created: LaunchRecord = {
        ...prepared,
        stage: "created",
        createSignature: String(result.context.signature),
      };
      saveRecord(created);
      setRecord(created);
      setStatus("Creation confirmed. Waiting for finalized mint and metadata verification…");
      const readyState = await waitForChainPhase(client, created.mint, "ready");
      setChainState(readyState);
      if (readyState.phase !== "ready") {
        throw new Error(
          readyState.phase === "invalid"
            ? readyState.reason
            : "The creation is not finalized yet. Keep this recovery record and use Reconcile; do not create another mint.",
        );
      }
      await finalizeExisting(created);
    } catch (error) {
      setStatus(`${errorMessage(error)} The saved public mint address remains available for on-chain reconciliation.`);
    } finally {
      setBusy(false);
    }
  }

  async function resumeFinalization() {
    if (!record) return;
    setBusy(true);
    try {
      await finalizeExisting(record);
    } catch (error) {
      setStatus(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function clearUnusedRecord() {
    if (!record || chainState.phase !== "missing") return;
    const attemptedAt = record.createAttemptedAt ?? 0;
    if (Date.now() - attemptedAt < AMBIGUOUS_ATTEMPT_DELAY_MS) {
      setStatus("Wait for the two-minute ambiguity window and reconcile before clearing this record.");
      return;
    }
    setBusy(true);
    setStatus("Performing one fresh finalized Solana check before clearing the local record…");
    try {
      const fresh = await inspectMint(client, record.mint);
      setChainState(fresh);
      if (fresh.phase !== "missing") {
        setStatus(
          fresh.phase === "invalid"
            ? fresh.reason
            : "The mint is now visible on-chain. Its recovery record was kept; reconcile or finalize it instead of creating another mint.",
        );
        return;
      }
      window.localStorage.removeItem(RECORD_KEY);
      setRecord(null);
      setChainState({ phase: "unchecked" });
      setStatus("A fresh finalized check confirmed that no mint account exists. The unused local record was cleared; no on-chain account was deleted.");
    } catch (error) {
      setStatus(`The record was not cleared because Solana verification failed: ${errorMessage(error)}`);
    } finally {
      setBusy(false);
    }
  }

  const finalizationBlockedByRecentAttempt = Boolean(
    record?.finalizeAttemptedAt &&
    Date.now() - record.finalizeAttemptedAt < AMBIGUOUS_ATTEMPT_DELAY_MS &&
    chainState.phase !== "verified",
  );
  const displayedStatus = connectAction.error
    ? errorMessage(connectAction.error)
    : connectedWallet && !ownerConnected
      ? `Wrong wallet connected. Required owner: ${TOKEN_CONFIG.ownerWallet}`
      : status;

  return (
    <div className="launch-console">
      <div className="launch-console-head">
        <div>
          <p className="section-index">Owner-only mainnet action</p>
          <h2>Create the real PACT mint</h2>
          <p>
            Owner authorization stays inside the connected wallet. A one-time mint-account signer is generated in browser memory for account creation and is not saved. This page never asks for the owner&apos;s seed phrase, private key or recovery words.
          </p>
        </div>
        <div className="launch-network"><span />Solana mainnet</div>
      </div>

      <dl className="launch-spec">
        <div><dt>Name / symbol</dt><dd>PactLayer / PACT</dd></div>
        <div><dt>Total supply</dt><dd>50,000,000</dd></div>
        <div><dt>Decimals</dt><dd>9</dd></div>
        <div><dt>Token program</dt><dd>Original SPL Token Program</dd></div>
        <div><dt>Freeze authority</dt><dd>Removed before tokens circulate</dd></div>
        <div><dt>Mint authority</dt><dd>Permanently removed after minting</dd></div>
        <div><dt>Metadata authority</dt><dd>Published owner wallet; retained for corrections</dd></div>
        <div><dt>Owner wallet</dt><dd className="wallet-value">{TOKEN_CONFIG.ownerWallet}</dd></div>
      </dl>

      {record ? (
        <div className="launch-recovery" role="status">
          <span>Public recovery mint address</span>
          <strong>{record.mint}</strong>
          {record.createSignature ? <small>Create transaction: {record.createSignature}</small> : null}
          {record.finalizeSignature ? <small>Final transaction: {record.finalizeSignature}</small> : null}
          <div>
            <button className="button button-secondary" type="button" onClick={() => downloadRecoveryRecord(record)}>
              Download public recovery file
            </button>
            <button className="button button-secondary" type="button" onClick={() => void reconcile()} disabled={busy}>
              {busy ? "Checking Solana…" : "Reconcile on-chain state"}
            </button>
          </div>
          <p>Keep this address outside the browser before approving a transaction. The file contains public identifiers only—never wallet secrets.</p>
        </div>
      ) : (
        <div className="launch-import">
          <label htmlFor="recovery-mint">Recover an existing PACT mint address</label>
          <div>
            <input
              id="recovery-mint"
              type="text"
              value={recoveryMint}
              onChange={(event) => setRecoveryMint(event.target.value)}
              placeholder="Paste the complete public mint address"
              autoComplete="off"
              spellCheck={false}
            />
            <button className="button button-secondary" type="button" onClick={() => void importRecoveryAddress()} disabled={busy || !recoveryMint.trim()}>
              Import and verify
            </button>
          </div>
          <p>Use this if browser storage was cleared after a creation attempt. Importing never grants authority and never asks for a secret.</p>
        </div>
      )}

      {!TOKEN_CONFIG.mainnetMintEnabled ? (
        <div className="launch-gate" role="status">
          <strong>Mainnet execution locked</strong>
          <p>{TOKEN_CONFIG.mainnetMintBlocker} The console will not request a mainnet signature until both gates are complete and the verified build is republished.</p>
        </div>
      ) : null}

      {!connectedWallet ? (
        <div className="launch-wallets" aria-label="Detected Solana wallets">
          {walletStatus === "pending" ? (
            <p>Detecting compatible Solana wallets…</p>
          ) : wallets.length > 0 ? (
            wallets.map((wallet) => (
              <button
                className="button button-secondary"
                type="button"
                key={wallet.name}
                onClick={() => void connectWallet(wallet)}
                disabled={connectAction.isRunning || busy}
              >
                {connectAction.isRunning ? "Connecting…" : `Connect ${wallet.name}`}
              </button>
            ))
          ) : (
            <p>No Wallet Standard-compatible Solana wallet was detected. Install one from its official source, then refresh.</p>
          )}
        </div>
      ) : (
        <div className="launch-actions">
          <div className={ownerConnected ? "connected-chip" : "connected-chip wrong-wallet"}>
            Connected: {shorten(connectedWallet)}
          </div>
          <button
            className="button button-secondary"
            type="button"
            onClick={() => void refreshBalance(connectedWallet).then(() => setStatus("Owner balance refreshed.")).catch((error: unknown) => setStatus(errorMessage(error)))}
            disabled={busy || !ownerConnected}
          >
            Refresh balance
          </button>
          <button
            className="button button-secondary"
            type="button"
            onClick={() => disconnectAction.dispatch()}
            disabled={busy || disconnectAction.isRunning}
          >
            Disconnect
          </button>
        </div>
      )}

      <div className="launch-balance">
        <span>Available balance</span>
        <strong>{balance === null ? "—" : `${balance.toFixed(6)} SOL`}</strong>
        <small>Minimum launch buffer: {MINIMUM_LAUNCH_BALANCE} SOL</small>
      </div>

      {record && chainState.phase === "verified" ? (
        <div className="launch-success" role="status">
          <span>Verified from finalized Solana state</span>
          <strong>{record.mint}</strong>
          <small>Treasury token account: {chainState.treasuryAta}</small>
          <div>
            <a href={`${EXPLORER}/address/${record.mint}`} target="_blank" rel="noopener noreferrer">Open mint in Solana Explorer <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a>
            {record.finalizeSignature ? <a href={`${EXPLORER}/tx/${record.finalizeSignature}`} target="_blank" rel="noopener noreferrer">Open final transaction <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a> : null}
          </div>
        </div>
      ) : (
        <>
          <label className="launch-confirm">
            <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />
            <span>I understand that exactly 50,000,000 PACT will be created and that removing token authorities is permanent.</span>
          </label>
          {record ? (
            <div className="launch-recovery-actions">
              {chainState.phase === "ready" ? (
                <button className="button button-primary launch-button" type="button" onClick={() => void resumeFinalization()} disabled={busy || !confirmed || !ownerConnected || !TOKEN_CONFIG.mainnetMintEnabled || finalizationBlockedByRecentAttempt}>
                  {!TOKEN_CONFIG.mainnetMintEnabled ? "Mainnet signing locked—rehearsal pending" : busy ? "Finalising…" : finalizationBlockedByRecentAttempt ? "Reconcile pending attempt" : "Mint 50M and permanently lock supply"}
                </button>
              ) : null}
              {chainState.phase === "missing" ? (
                <button className="button button-secondary" type="button" onClick={() => void clearUnusedRecord()} disabled={busy}>
                  Clear unused local record after expiry
                </button>
              ) : null}
            </div>
          ) : (
            <button className="button button-primary launch-button" type="button" onClick={() => void createMint()} disabled={busy || !ownerConnected || !confirmed || !TOKEN_CONFIG.mainnetMintEnabled || (balance ?? 0) < MINIMUM_LAUNCH_BALANCE}>
              {!TOKEN_CONFIG.mainnetMintEnabled ? "Mainnet signing locked—rehearsal pending" : busy ? "Creating PACT…" : "Create 50,000,000 PACT on mainnet"}
            </button>
          )}
        </>
      )}

      <p className="launch-status" role="status" aria-live="polite">{displayedStatus}</p>
      <div className="launch-warning">
        <strong>This creates the token—not a sale.</strong>
        <p>The public SOL purchase function remains locked until a verified atomic sale program, funded PACT vault, operator identity and participation terms are published. After minting, the verified mint must be republished across every public token page before any purchase can open.</p>
      </div>
    </div>
  );
}

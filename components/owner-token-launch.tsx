"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AccountRole,
  appendTransactionMessageInstructions,
  address,
  blockhash,
  createClient,
  createSolanaRpc,
  createTransactionMessage,
  extendClient,
  fetchEncodedAccount,
  getSignatureFromTransaction,
  getAddressEncoder,
  getProgramDerivedAddress,
  getUtf8Encoder,
  isSome,
  pipe,
  sendTransactionWithoutConfirmingFactory,
  setTransactionMessageComputeUnitLimit,
  setTransactionMessageComputeUnitPrice,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signTransactionMessageWithSigners,
  signature,
  type AccountSignerMeta,
  type Instruction,
  type TransactionSigner,
} from "@solana/kit";
import { walletSigner } from "@solana/kit-plugin-wallet";
import {
  useConnect,
  useConnectedWallet,
  useDisconnect,
  useWalletStatus,
  useWallets,
} from "@solana/kit-plugin-wallet/react";
import {
  AccountState,
  AuthorityType,
  TOKEN_PROGRAM_ADDRESS,
  fetchMint,
  fetchMaybeToken,
  findAssociatedTokenPda,
  getCreateAssociatedTokenIdempotentInstruction,
  getInitializeMint2Instruction,
  getMintSize,
  getMintToCheckedInstruction,
  getSetAuthorityInstruction,
  type Token,
} from "@solana-program/token";
import {
  SYSTEM_PROGRAM_ADDRESS,
  getAllocateWithSeedInstruction,
  getAssignWithSeedInstruction,
  getCreateAccountWithSeedInstruction,
  getTransferSolInstruction,
} from "@solana-program/system";
import {
  Key,
  TokenStandard,
  getCreateMetadataAccountV3InstructionDataSerializer,
  getMetadataAccountDataSerializer,
  getUpdateMetadataAccountV2InstructionDataSerializer,
} from "@metaplex-foundation/mpl-token-metadata";
import { TOKEN_CONFIG } from "../lib/token-config";
import { isRecoverablePrefundedSystemAccount } from "../lib/solana-account-safety";

const TRANSACTION_RELAY_PATH = "/api/v1/solana-rpc";
const EXPLORER = "https://explorer.solana.com";
const MINIMUM_LAUNCH_BALANCE = 0.05;
const RECORD_KEY = "pactverity-mainnet-mint-record-v3";
const TOTAL_SUPPLY_RAW = BigInt(TOKEN_CONFIG.totalSupplyRaw);
const CANONICAL_MINT = TOKEN_CONFIG.canonicalMint;
const CANONICAL_METADATA = "7CbxwGgZmvCmbiJ76VLwzzi3DwpLDSWxoWWPg1eJiWLg";
const METADATA_PROGRAM_ADDRESS = address("metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s");

type LaunchStage = "prepared" | "created" | "verified";

type LaunchRecord = {
  mint: string;
  stage: LaunchStage;
  createAttemptedAt?: number;
  createSignature?: string;
  createBlockhash?: string;
  createLastValidBlockHeight?: string;
  finalizeAttemptedAt?: number;
  finalizeSignature?: string;
  finalizeBlockhash?: string;
  finalizeLastValidBlockHeight?: string;
  metadataAttemptedAt?: number;
  metadataSignature?: string;
  metadataBlockhash?: string;
  metadataLastValidBlockHeight?: string;
  immutabilityAttemptedAt?: number;
  immutabilitySignature?: string;
  immutabilityBlockhash?: string;
  immutabilityLastValidBlockHeight?: string;
};

type ChainState =
  | { phase: "unchecked" }
  | { phase: "missing"; mint: string }
  | { phase: "prefunded"; mint: string; lamports: bigint }
  | { phase: "ready"; mint: string; treasuryAta: string; freezeAuthorityActive: boolean }
  | { phase: "metadata-migration"; mint: string; treasuryAta: string; currentName: string; currentSymbol: string }
  | { phase: "verified"; mint: string; treasuryAta: string; metadataMutable: boolean }
  | { phase: "invalid"; mint: string; reason: string };

function createPactVerityClient() {
  const rpcUrl = typeof window === "undefined"
    ? "https://pactverity.com/api/v1/solana-rpc"
    : new URL(TRANSACTION_RELAY_PATH, window.location.origin).toString();
  return createClient()
    .use(
      walletSigner({
        chain: "solana:mainnet",
        storage: null,
        autoConnect: false,
      }),
    )
    .use((client) => extendClient(client, { rpc: createSolanaRpc(rpcUrl) }));
}

type PactVerityClient = ReturnType<typeof createPactVerityClient>;

function parseRecord(): LaunchRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(RECORD_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<LaunchRecord>;
    if (
      typeof value.mint !== "string" ||
      value.mint !== CANONICAL_MINT ||
      !["prepared", "created", "verified"].includes(value.stage ?? "")
    ) {
      return null;
    }
    address(value.mint);
    return {
      mint: CANONICAL_MINT,
      stage: value.stage as LaunchStage,
      createAttemptedAt: typeof value.createAttemptedAt === "number" ? value.createAttemptedAt : undefined,
      createSignature: typeof value.createSignature === "string" ? value.createSignature : undefined,
      createBlockhash: typeof value.createBlockhash === "string" ? value.createBlockhash : undefined,
      createLastValidBlockHeight: typeof value.createLastValidBlockHeight === "string" ? value.createLastValidBlockHeight : undefined,
      finalizeAttemptedAt: typeof value.finalizeAttemptedAt === "number" ? value.finalizeAttemptedAt : undefined,
      finalizeSignature: typeof value.finalizeSignature === "string" ? value.finalizeSignature : undefined,
      finalizeBlockhash: typeof value.finalizeBlockhash === "string" ? value.finalizeBlockhash : undefined,
      finalizeLastValidBlockHeight: typeof value.finalizeLastValidBlockHeight === "string" ? value.finalizeLastValidBlockHeight : undefined,
      metadataAttemptedAt: typeof value.metadataAttemptedAt === "number" ? value.metadataAttemptedAt : undefined,
      metadataSignature: typeof value.metadataSignature === "string" ? value.metadataSignature : undefined,
      metadataBlockhash: typeof value.metadataBlockhash === "string" ? value.metadataBlockhash : undefined,
      metadataLastValidBlockHeight: typeof value.metadataLastValidBlockHeight === "string" ? value.metadataLastValidBlockHeight : undefined,
      immutabilityAttemptedAt: typeof value.immutabilityAttemptedAt === "number" ? value.immutabilityAttemptedAt : undefined,
      immutabilitySignature: typeof value.immutabilitySignature === "string" ? value.immutabilitySignature : undefined,
      immutabilityBlockhash: typeof value.immutabilityBlockhash === "string" ? value.immutabilityBlockhash : undefined,
      immutabilityLastValidBlockHeight: typeof value.immutabilityLastValidBlockHeight === "string" ? value.immutabilityLastValidBlockHeight : undefined,
    };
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
  if (error instanceof Error) {
    if (error.message.includes("#8100002")) {
      return "The Solana RPC could not be reached. Do not sign or retry until the balance is displayed.";
    }
    return error.message;
  }
  return "The Solana action did not complete.";
}

function isCleanTreasuryAccount(data: Token, owner: string, mint: string, amount: bigint | null) {
  return (
    String(data.owner) === owner &&
    String(data.mint) === mint &&
    (amount === null || data.amount === amount) &&
    data.state === AccountState.Initialized &&
    !isSome(data.delegate) &&
    data.delegatedAmount === 0n &&
    !isSome(data.closeAuthority) &&
    !isSome(data.isNative)
  );
}

async function readSolanaWithRetry<T>(request: () => Promise<T>) {
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await request();
    } catch (error) {
      lastError = error;
      if (attempt < 2) {
        await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

async function inspectMint(client: PactVerityClient, mintValue: string): Promise<ChainState> {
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

  // Public RPCs can throttle concurrent requests from the same edge worker.
  // Sequential bounded retries make owner verification deterministic without
  // relaxing any of the transaction or account checks below.
  const rawMint = await readSolanaWithRetry(() => client.rpc
    .getAccountInfo(mint, { commitment: "finalized", encoding: "base64" })
    .send());
  const rawAta = await readSolanaWithRetry(() => client.rpc
    .getAccountInfo(treasuryAta, { commitment: "finalized", encoding: "base64" })
    .send());
  const rawMetadata = await readSolanaWithRetry(() => client.rpc
    .getAccountInfo(metadataAddress, { commitment: "finalized", encoding: "base64" })
    .send());

  if (!rawMint.value) return { phase: "missing", mint: mintValue };
  if (isRecoverablePrefundedSystemAccount(rawMint.value, String(SYSTEM_PROGRAM_ADDRESS))) {
    return { phase: "prefunded", mint: mintValue, lamports: rawMint.value.lamports };
  }
  if (String(rawMint.value.owner) !== String(TOKEN_PROGRAM_ADDRESS)) {
    return { phase: "invalid", mint: mintValue, reason: "The mint account is not owned by the original SPL Token Program." };
  }
  if (!rawMetadata.value || String(rawMetadata.value.owner) !== String(METADATA_PROGRAM_ADDRESS)) {
    return { phase: "invalid", mint: mintValue, reason: "The expected Metaplex metadata account is missing or has the wrong owner." };
  }

  const mintAccount = await readSolanaWithRetry(() => fetchMint(client.rpc, mint, { commitment: "finalized" }));
  const encodedMetadataAccount = await readSolanaWithRetry(() => fetchEncodedAccount(client.rpc, metadataAddress, { commitment: "finalized" }));

  if (!encodedMetadataAccount.exists) {
    return { phase: "invalid", mint: mintValue, reason: "The metadata account could not be decoded." };
  }
  const [metadata] = getMetadataAccountDataSerializer().deserialize(encodedMetadataAccount.data);
  if (
    metadata.key !== Key.MetadataV1 ||
    String(metadata.mint) !== mintValue ||
    String(metadata.updateAuthority) !== TOKEN_CONFIG.ownerWallet ||
    metadata.sellerFeeBasisPoints !== 0 ||
    metadata.primarySaleHappened ||
    metadata.creators.__option !== "None" ||
    (metadata.tokenStandard.__option === "Some" && metadata.tokenStandard.value !== TokenStandard.Fungible)
  ) {
    return { phase: "invalid", mint: mintValue, reason: "The metadata authority or safety settings do not match the published PVTY specification." };
  }
  if (!mintAccount.data.isInitialized || mintAccount.data.decimals !== TOKEN_CONFIG.decimals) {
    return { phase: "invalid", mint: mintValue, reason: "Mint initialization or decimals do not match the PVTY specification." };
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
      const prefundedSystemAta = isRecoverablePrefundedSystemAccount(
        rawAta.value,
        String(SYSTEM_PROGRAM_ADDRESS),
      );
      if (
        String(rawAta.value.owner) !== String(TOKEN_PROGRAM_ADDRESS) &&
        !prefundedSystemAta
      ) {
        return { phase: "invalid", mint: mintValue, reason: "The deterministic treasury token account has the wrong program owner." };
      }
      if (!prefundedSystemAta) {
        const tokenAccount = await readSolanaWithRetry(() => fetchMaybeToken(client.rpc, treasuryAta, { commitment: "finalized" }));
        if (
          !tokenAccount.exists ||
          !isCleanTreasuryAccount(tokenAccount.data, TOKEN_CONFIG.ownerWallet, mintValue, 0n)
        ) {
          return { phase: "invalid", mint: mintValue, reason: "The existing treasury token account is not a clean, initialized, empty owner account." };
        }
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
    return { phase: "invalid", mint: mintValue, reason: "The on-chain supply is neither zero nor exactly 50,000,000 PVTY." };
  }
  if (mintAuthority !== null || freezeAuthority !== null) {
    return { phase: "invalid", mint: mintValue, reason: "A fixed-supply PVTY mint must have both mint and freeze authorities removed." };
  }
  if (!rawAta.value || String(rawAta.value.owner) !== String(TOKEN_PROGRAM_ADDRESS)) {
    return { phase: "invalid", mint: mintValue, reason: "The deterministic treasury token account is missing or has the wrong program owner." };
  }
  const tokenAccount = await readSolanaWithRetry(() => fetchMaybeToken(client.rpc, treasuryAta, { commitment: "finalized" }));
  if (
    !tokenAccount.exists ||
    !isCleanTreasuryAccount(tokenAccount.data, TOKEN_CONFIG.ownerWallet, mintValue, null)
  ) {
    return { phase: "invalid", mint: mintValue, reason: "The published treasury token account does not match the expected mint, owner or safety settings." };
  }
  const currentName = cleanMetadataText(metadata.name);
  const currentSymbol = cleanMetadataText(metadata.symbol);
  if (
    currentName !== TOKEN_CONFIG.name ||
    currentSymbol !== TOKEN_CONFIG.symbol ||
    cleanMetadataText(metadata.uri) !== TOKEN_CONFIG.metadataUri
  ) {
    if (!metadata.isMutable) {
      return { phase: "invalid", mint: mintValue, reason: "PVTY metadata is immutable but does not match the published canonical identity." };
    }
    return {
      phase: "metadata-migration",
      mint: mintValue,
      treasuryAta: String(treasuryAta),
      currentName,
      currentSymbol,
    };
  }
  return { phase: "verified", mint: mintValue, treasuryAta: String(treasuryAta), metadataMutable: metadata.isMutable };
}

async function waitForChainPhase(
  client: PactVerityClient,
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

type AttemptKind = "create" | "finalize" | "metadata" | "immutability";

function attemptLifetime(record: LaunchRecord, kind: AttemptKind) {
  return kind === "create"
    ? {
        savedSignature: record.createSignature,
        savedBlockhash: record.createBlockhash,
        savedLastValidBlockHeight: record.createLastValidBlockHeight,
      }
    : kind === "finalize"
      ? {
        savedSignature: record.finalizeSignature,
        savedBlockhash: record.finalizeBlockhash,
        savedLastValidBlockHeight: record.finalizeLastValidBlockHeight,
      }
      : kind === "metadata"
        ? {
            savedSignature: record.metadataSignature,
            savedBlockhash: record.metadataBlockhash,
            savedLastValidBlockHeight: record.metadataLastValidBlockHeight,
          }
        : {
            savedSignature: record.immutabilitySignature,
            savedBlockhash: record.immutabilityBlockhash,
            savedLastValidBlockHeight: record.immutabilityLastValidBlockHeight,
          };
}

async function assertAttemptMayRetry(client: PactVerityClient, record: LaunchRecord, kind: AttemptKind) {
  const { savedSignature, savedBlockhash, savedLastValidBlockHeight } = attemptLifetime(record, kind);
  if (!savedBlockhash || !savedLastValidBlockHeight) return;

  if (savedSignature) {
    const statuses = await client.rpc
      .getSignatureStatuses([signature(savedSignature)], { searchTransactionHistory: true })
      .send();
    const status = statuses.value[0];
    if (status && !status.err) {
      throw new Error(`The previous ${kind} transaction is on Solana and must be reconciled before any retry.`);
    }
    if (status?.err) return;
  }

  const [{ value: isStillValid }, currentHeight] = await Promise.all([
    client.rpc.isBlockhashValid(blockhash(savedBlockhash), { commitment: "finalized" }).send(),
    client.rpc.getBlockHeight({ commitment: "finalized" }).send(),
  ]);
  if (isStillValid && currentHeight <= BigInt(savedLastValidBlockHeight)) {
    throw new Error(`The previous ${kind} transaction can still land. Reconcile it after its recorded blockhash expires.`);
  }
}

async function signSendTracked(
  client: PactVerityClient,
  payer: TransactionSigner,
  instructions: Instruction[],
  onSigned: (attempt: { signature: string; blockhash: string; lastValidBlockHeight: string }) => void,
) {
  const lifetime = (await client.rpc.getLatestBlockhash({ commitment: "confirmed" }).send()).value;
  const message = pipe(
    createTransactionMessage({ version: "legacy" }),
    (transaction) => setTransactionMessageFeePayerSigner(payer, transaction),
    (transaction) => setTransactionMessageLifetimeUsingBlockhash(lifetime, transaction),
    (transaction) => setTransactionMessageComputeUnitLimit(TOKEN_CONFIG.computeUnitLimit, transaction),
    (transaction) => setTransactionMessageComputeUnitPrice(
      BigInt(TOKEN_CONFIG.computeUnitPriceMicroLamports),
      transaction,
    ),
    (transaction) => appendTransactionMessageInstructions(instructions, transaction),
  );
  const transaction = await signTransactionMessageWithSigners(message);
  const transactionSignature = String(getSignatureFromTransaction(transaction));
  onSigned({
    signature: transactionSignature,
    blockhash: String(lifetime.blockhash),
    lastValidBlockHeight: lifetime.lastValidBlockHeight.toString(),
  });
  await sendTransactionWithoutConfirmingFactory({ rpc: client.rpc })(transaction, {
    commitment: "confirmed",
    skipPreflight: false,
  });
  const confirmationDeadline = Date.now() + 75_000;
  const readConfirmation = async (searchTransactionHistory: boolean) => {
    const statuses = await client.rpc
      .getSignatureStatuses(
        [signature(transactionSignature)],
        searchTransactionHistory ? { searchTransactionHistory: true } : undefined,
      )
      .send();
    const confirmation = statuses.value[0];
    if (confirmation?.err) {
      throw new Error(`Solana rejected the transaction: ${JSON.stringify(confirmation.err)}`);
    }
    return confirmation?.confirmationStatus === "confirmed" || confirmation?.confirmationStatus === "finalized";
  };
  while (Date.now() < confirmationDeadline) {
    if (await readConfirmation(false)) return transactionSignature;
    const currentHeight = await client.rpc.getBlockHeight({ commitment: "confirmed" }).send();
    if (currentHeight > lifetime.lastValidBlockHeight) {
      if (await readConfirmation(true)) return transactionSignature;
      throw new Error("The signed transaction expired before confirmation. Reconcile finalized state before retrying.");
    }
    await new Promise((resolve) => window.setTimeout(resolve, 1_500));
  }
  if (await readConfirmation(true)) return transactionSignature;
  throw new Error("Confirmation is still pending. Keep the recovery record and reconcile before any retry.");
}

export function OwnerTokenLaunch() {
  const client = useMemo(() => createPactVerityClient(), []);
  const walletStatus = useWalletStatus(client);
  const wallets = useWallets(client);
  const connected = useConnectedWallet(client);
  const connectAction = useConnect(client);
  const disconnectAction = useDisconnect(client);
  const [balance, setBalance] = useState<number | null>(null);
  const [record, setRecord] = useState<LaunchRecord>(() => parseRecord() ?? ({ mint: CANONICAL_MINT, stage: "prepared" }));
  const [chainState, setChainState] = useState<ChainState>({ phase: "unchecked" });
  const [status, setStatus] = useState("Connect the authorised owner wallet to begin.");
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [immutabilityConfirmed, setImmutabilityConfirmed] = useState(false);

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
          setStatus("Verified from Solana: the fixed PVTY supply and treasury account match the specification.");
        } else if (next.phase === "metadata-migration") {
          setStatus(`The token supply is secure. On-chain branding still reads ${next.currentName} / ${next.currentSymbol}; connect the owner wallet to update it to ${TOKEN_CONFIG.name} / ${TOKEN_CONFIG.symbol}.`);
        } else if (next.phase === "ready") {
          const created = { ...record, stage: "created" as const };
          saveRecord(created);
          setRecord(created);
          setStatus("The mint and metadata are verified at finality. Connect the owner wallet to mint and lock the supply.");
        } else if (next.phase === "invalid") {
          setStatus(next.reason);
        } else if (next.phase === "prefunded") {
          setStatus("The canonical address contains only a prefunded empty System account. The owner transaction can safely allocate and initialize that same address.");
        } else if (record.createAttemptedAt) {
          setStatus("The canonical mint is not visible at finality yet. Keep reconciling the same address; no second PVTY identity can be generated.");
        } else {
          setStatus("The canonical PVTY mint address is unused and ready for the authorised owner transaction.");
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
      project: "PactVerity",
      network: "solana-mainnet",
      ownerWallet: TOKEN_CONFIG.ownerWallet,
      mint: current.mint,
      stage: current.stage,
      createSignature: current.createSignature ?? null,
      createBlockhash: current.createBlockhash ?? null,
      createLastValidBlockHeight: current.createLastValidBlockHeight ?? null,
      finalizeSignature: current.finalizeSignature ?? null,
      finalizeBlockhash: current.finalizeBlockhash ?? null,
      finalizeLastValidBlockHeight: current.finalizeLastValidBlockHeight ?? null,
      metadataSignature: current.metadataSignature ?? null,
      metadataBlockhash: current.metadataBlockhash ?? null,
      metadataLastValidBlockHeight: current.metadataLastValidBlockHeight ?? null,
      exportedAt: new Date().toISOString(),
      notice: "This file contains public recovery identifiers only. It contains no private key or seed phrase.",
    }, null, 2);
    const url = URL.createObjectURL(new Blob([payload], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `pactverity-mint-recovery-${current.mint}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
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
        setStatus("Verified from Solana: exactly 50,000,000 PVTY exist, both token authorities are removed and the published treasury account remains valid. Current distribution is visible on-chain.");
      } else if (next.phase === "metadata-migration") {
        setStatus(`Supply and authorities are verified. Approve the metadata-only migration from ${next.currentName} / ${next.currentSymbol} to ${TOKEN_CONFIG.name} / ${TOKEN_CONFIG.symbol}.`);
      } else if (next.phase === "ready") {
        const created = { ...record, stage: "created" as const };
        saveRecord(created);
        setRecord(created);
        setStatus("Verified at finality: mint and metadata are ready for the atomic supply-lock transaction.");
      } else if (next.phase === "invalid") {
        setStatus(next.reason);
      } else if (next.phase === "prefunded") {
        setStatus("The canonical address is an empty prefunded System account. Creation will top it up if needed, then allocate and assign it using the owner signature.");
      } else {
        setStatus("The canonical mint is not visible at finality. Reconcile this same address before retrying; a different PVTY identity cannot be generated by this console.");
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
    await assertAttemptMayRetry(client, current, "finalize");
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
        ? "Awaiting one wallet approval: create the owner treasury account, mint exactly 50 million PVTY, then permanently remove mint and freeze authority in the same transaction."
        : "Awaiting one wallet approval: create the owner treasury account, mint exactly 50 million PVTY, then permanently remove mint authority in the same transaction. Freeze authority was absent from creation.",
    );
    let signedAttempt: LaunchRecord = attempting;
    const transactionSignature = await signSendTracked(client, signer, instructions, (tracked) => {
      signedAttempt = {
        ...attempting,
        finalizeSignature: tracked.signature,
        finalizeBlockhash: tracked.blockhash,
        finalizeLastValidBlockHeight: tracked.lastValidBlockHeight,
      };
      saveRecord(signedAttempt);
      setRecord(signedAttempt);
    });
    const sent: LaunchRecord = {
      ...signedAttempt,
      finalizeSignature: transactionSignature,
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
    setStatus("Verified from Solana: exactly 50,000,000 PVTY exist, mint authority is permanently removed and freeze authority is absent.");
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

    setBusy(true);
    try {
      const existing = await inspectMint(client, CANONICAL_MINT);
      setChainState(existing);
      if (existing.phase === "verified") {
        const verified: LaunchRecord = { ...record, stage: "verified" };
        saveRecord(verified);
        setRecord(verified);
        setStatus("The canonical PVTY mint already exists and matches finalized state. No creation transaction was submitted.");
        return;
      }
      if (existing.phase === "ready") {
        const created: LaunchRecord = { ...record, stage: "created" };
        saveRecord(created);
        setRecord(created);
        setStatus("The canonical mint and metadata already exist. Continue with the atomic supply-lock transaction.");
        return;
      }
      if (existing.phase === "invalid") {
        throw new Error(existing.reason);
      }
      await assertAttemptMayRetry(client, record, "create");

      const ownerSigner = connected.signer as TransactionSigner;
      const owner = address(TOKEN_CONFIG.ownerWallet);
      const mint = address(CANONICAL_MINT);
      const prepared: LaunchRecord = {
        mint: CANONICAL_MINT,
        stage: "prepared",
        createAttemptedAt: Date.now(),
      };
      saveRecord(prepared);
      setRecord(prepared);
      setChainState({ phase: "missing", mint: prepared.mint });
      downloadRecoveryRecord(prepared);

      const mintRent = await client.rpc.getMinimumBalanceForRentExemption(BigInt(getMintSize()), { commitment: "finalized" }).send();
      const accountSetup: Instruction[] = existing.phase === "prefunded"
        ? [
            ...(existing.lamports < mintRent
              ? [getTransferSolInstruction({ source: ownerSigner, destination: mint, amount: mintRent - existing.lamports })]
              : []),
            getAllocateWithSeedInstruction({
              newAccount: mint,
              baseAccount: ownerSigner,
              base: owner,
              seed: TOKEN_CONFIG.canonicalMintSeed,
              space: BigInt(getMintSize()),
              programAddress: TOKEN_PROGRAM_ADDRESS,
            }),
            getAssignWithSeedInstruction({
              account: mint,
              baseAccount: ownerSigner,
              base: owner,
              seed: TOKEN_CONFIG.canonicalMintSeed,
              programAddress: TOKEN_PROGRAM_ADDRESS,
            }),
          ]
        : [
            getCreateAccountWithSeedInstruction({
              payer: ownerSigner,
              newAccount: mint,
              baseAccount: ownerSigner,
              base: owner,
              seed: TOKEN_CONFIG.canonicalMintSeed,
              amount: mintRent,
              space: BigInt(getMintSize()),
              programAddress: TOKEN_PROGRAM_ADDRESS,
            }),
          ];
      const initializeMint = getInitializeMint2Instruction({
        mint,
        decimals: TOKEN_CONFIG.decimals,
        mintAuthority: owner,
        freezeAuthority: null,
      });
      const [metadata] = await getProgramDerivedAddress({
        programAddress: METADATA_PROGRAM_ADDRESS,
        seeds: [
          getUtf8Encoder().encode("metadata"),
          getAddressEncoder().encode(METADATA_PROGRAM_ADDRESS),
          getAddressEncoder().encode(mint),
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
          { address: mint, role: AccountRole.READONLY },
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

      setStatus("Awaiting wallet approval to create the canonical standard SPL mint and Metaplex metadata. The fixed seed and owner wallet resolve to the same mint address on every device.");
      let signedAttempt: LaunchRecord = prepared;
      const transactionSignature = await signSendTracked(
        client,
        ownerSigner,
        [...accountSetup, initializeMint, metadataInstruction],
        (tracked) => {
          signedAttempt = {
            ...prepared,
            createSignature: tracked.signature,
            createBlockhash: tracked.blockhash,
            createLastValidBlockHeight: tracked.lastValidBlockHeight,
          };
          saveRecord(signedAttempt);
          setRecord(signedAttempt);
        },
      );
      const created: LaunchRecord = {
        ...signedAttempt,
        stage: "created",
        createSignature: transactionSignature,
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
            : "The creation is not finalized yet. Keep this canonical address and use Reconcile before retrying.",
        );
      }
      await finalizeExisting(created);
    } catch (error) {
      setStatus(`${errorMessage(error)} The canonical public mint address remains available for on-chain reconciliation.`);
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

  async function migrateMetadata() {
    if (!ownerConnected || !connected?.signer) {
      setStatus("Connect the authorised signing wallet first.");
      return;
    }
    setBusy(true);
    try {
      const inspected = await inspectMint(client, CANONICAL_MINT);
      setChainState(inspected);
      if (inspected.phase === "verified") {
        setStatus(`On-chain metadata already reads ${TOKEN_CONFIG.name} / ${TOKEN_CONFIG.symbol}. No transaction was submitted.`);
        return;
      }
      if (inspected.phase !== "metadata-migration") {
        throw new Error(inspected.phase === "invalid" ? inspected.reason : "The finalized fixed-supply token must be verified before metadata can be updated.");
      }
      await assertAttemptMayRetry(client, record, "metadata");
      const ownerSigner = connected.signer as TransactionSigner;
      const metadataAuthorityMeta: AccountSignerMeta = {
        address: ownerSigner.address,
        role: AccountRole.READONLY_SIGNER,
        signer: ownerSigner,
      };
      const metadataInstruction: Instruction = {
        programAddress: METADATA_PROGRAM_ADDRESS,
        accounts: [
          { address: address(CANONICAL_METADATA), role: AccountRole.WRITABLE },
          metadataAuthorityMeta,
        ],
        data: getUpdateMetadataAccountV2InstructionDataSerializer().serialize({
          data: {
            name: TOKEN_CONFIG.name,
            symbol: TOKEN_CONFIG.symbol,
            uri: TOKEN_CONFIG.metadataUri,
            sellerFeeBasisPoints: 0,
            creators: null,
            collection: null,
            uses: null,
          },
          newUpdateAuthority: null,
          primarySaleHappened: null,
          isMutable: true,
        }),
      };
      const attempting: LaunchRecord = { ...record, metadataAttemptedAt: Date.now() };
      saveRecord(attempting);
      setRecord(attempting);
      setStatus(`Awaiting Phantom approval for a metadata-only update to ${TOKEN_CONFIG.name} / ${TOKEN_CONFIG.symbol}. Supply, balances and token authorities cannot change in this transaction.`);
      let signedAttempt = attempting;
      const transactionSignature = await signSendTracked(client, ownerSigner, [metadataInstruction], (tracked) => {
        signedAttempt = {
          ...attempting,
          metadataSignature: tracked.signature,
          metadataBlockhash: tracked.blockhash,
          metadataLastValidBlockHeight: tracked.lastValidBlockHeight,
        };
        saveRecord(signedAttempt);
        setRecord(signedAttempt);
      });
      const sent = { ...signedAttempt, metadataSignature: transactionSignature };
      saveRecord(sent);
      setRecord(sent);
      setStatus("Metadata update confirmed. Waiting for finalized Solana verification…");
      const verifiedState = await waitForChainPhase(client, CANONICAL_MINT, "verified");
      setChainState(verifiedState);
      if (verifiedState.phase !== "verified") {
        throw new Error(verifiedState.phase === "invalid" ? verifiedState.reason : "The update is not finalized yet. Use Reconcile before retrying.");
      }
      setStatus(`Verified from Solana: the token is now ${TOKEN_CONFIG.name} / ${TOKEN_CONFIG.symbol}.`);
    } catch (error) {
      setStatus(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function finaliseMetadataImmutability() {
    if (!ownerConnected || !connected?.signer) {
      setStatus("Connect the authorised signing wallet first.");
      return;
    }
    if (!immutabilityConfirmed) {
      setStatus("Confirm that the canonical metadata fields and URL are final before continuing.");
      return;
    }
    setBusy(true);
    try {
      const inspected = await inspectMint(client, CANONICAL_MINT);
      setChainState(inspected);
      if (inspected.phase !== "verified") {
        throw new Error(inspected.phase === "invalid" ? inspected.reason : "Canonical metadata must be verified before it can be made immutable.");
      }
      if (!inspected.metadataMutable) {
        setStatus("Verified from Solana: PVTY metadata is already immutable. No transaction was submitted.");
        return;
      }
      await assertAttemptMayRetry(client, record, "immutability");
      const ownerSigner = connected.signer as TransactionSigner;
      const metadataAuthorityMeta: AccountSignerMeta = {
        address: ownerSigner.address,
        role: AccountRole.READONLY_SIGNER,
        signer: ownerSigner,
      };
      const metadataInstruction: Instruction = {
        programAddress: METADATA_PROGRAM_ADDRESS,
        accounts: [
          { address: address(CANONICAL_METADATA), role: AccountRole.WRITABLE },
          metadataAuthorityMeta,
        ],
        data: getUpdateMetadataAccountV2InstructionDataSerializer().serialize({
          data: {
            name: TOKEN_CONFIG.name,
            symbol: TOKEN_CONFIG.symbol,
            uri: TOKEN_CONFIG.metadataUri,
            sellerFeeBasisPoints: 0,
            creators: null,
            collection: null,
            uses: null,
          },
          newUpdateAuthority: null,
          primarySaleHappened: null,
          isMutable: false,
        }),
      };
      const attempting: LaunchRecord = { ...record, immutabilityAttemptedAt: Date.now() };
      saveRecord(attempting);
      setRecord(attempting);
      setStatus("Awaiting Phantom approval to make the verified PactVerity / PVTY metadata permanently immutable. This cannot be reversed.");
      let signedAttempt = attempting;
      const transactionSignature = await signSendTracked(client, ownerSigner, [metadataInstruction], (tracked) => {
        signedAttempt = {
          ...attempting,
          immutabilitySignature: tracked.signature,
          immutabilityBlockhash: tracked.blockhash,
          immutabilityLastValidBlockHeight: tracked.lastValidBlockHeight,
        };
        saveRecord(signedAttempt);
        setRecord(signedAttempt);
      });
      const sent = { ...signedAttempt, immutabilitySignature: transactionSignature };
      saveRecord(sent);
      setRecord(sent);
      setStatus("Metadata finalisation confirmed. Waiting for finalized Solana verification…");
      const deadline = Date.now() + 50_000;
      let verifiedState = await inspectMint(client, CANONICAL_MINT);
      while (Date.now() < deadline && (verifiedState.phase !== "verified" || verifiedState.metadataMutable)) {
        if (verifiedState.phase === "invalid") break;
        await new Promise((resolve) => window.setTimeout(resolve, 2_000));
        verifiedState = await inspectMint(client, CANONICAL_MINT);
      }
      setChainState(verifiedState);
      if (verifiedState.phase !== "verified" || verifiedState.metadataMutable) {
        throw new Error(verifiedState.phase === "invalid" ? verifiedState.reason : "The immutability transaction is not finalized yet. Use Reconcile before retrying.");
      }
      setStatus("Verified from Solana: PactVerity / PVTY metadata is permanently immutable.");
    } catch (error) {
      setStatus(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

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
          <h2>Verify the real PVTY mint</h2>
          <p>
            Finalized Solana state is the source of truth. This console checks the canonical mint, metadata, fixed supply, removed authorities and treasury account. It never asks for the owner&apos;s seed phrase, private key or recovery words.
          </p>
        </div>
        <div className="launch-network"><span />Solana mainnet</div>
      </div>

      <dl className="launch-spec">
        <div><dt>Name / symbol</dt><dd>PactVerity / PVTY</dd></div>
        <div><dt>Total supply</dt><dd>50,000,000</dd></div>
        <div><dt>Decimals</dt><dd>9</dd></div>
        <div><dt>Token program</dt><dd>Original SPL Token Program</dd></div>
        <div><dt>Freeze authority</dt><dd>Removed before tokens circulate</dd></div>
        <div><dt>Mint authority</dt><dd>Permanently removed after minting</dd></div>
        <div><dt>Metadata authority</dt><dd>Published owner wallet until permanent metadata finalisation</dd></div>
        <div><dt>Owner wallet</dt><dd className="wallet-value">{TOKEN_CONFIG.ownerWallet}</dd></div>
        <div><dt>Canonical mint</dt><dd className="wallet-value">{CANONICAL_MINT}</dd></div>
        <div><dt>Immutable legacy derivation seed</dt><dd>{TOKEN_CONFIG.canonicalMintSeed}</dd></div>
      </dl>

      <div className="launch-recovery" role="status">
        <span>Canonical public mint address</span>
        <strong>{record.mint}</strong>
        {record.createSignature ? <small>Create transaction: {record.createSignature}</small> : null}
        {record.finalizeSignature ? <small>Final transaction: {record.finalizeSignature}</small> : null}
        {record.metadataSignature ? <small>Metadata transaction: {record.metadataSignature}</small> : null}
        {record.immutabilitySignature ? <small>Metadata immutability transaction: {record.immutabilitySignature}</small> : null}
        <div>
          <button className="button button-secondary" type="button" onClick={() => downloadRecoveryRecord(record)}>
            Download public recovery file
          </button>
          <button className="button button-secondary" type="button" onClick={() => void reconcile()} disabled={busy}>
            {busy ? "Checking Solana…" : "Reconcile on-chain state"}
          </button>
        </div>
        <p>The same address is derived after browser storage is cleared. The file contains public identifiers only—never wallet secrets.</p>
      </div>

      {!TOKEN_CONFIG.mainnetMintEnabled ? (
        <div className="launch-gate" role="status">
          <strong>Additional minting permanently locked</strong>
          <p>{TOKEN_CONFIG.mainnetMintBlocker} The separate owner-only metadata migration remains available because it cannot alter supply, balances or token authorities.</p>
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

      {chainState.phase === "metadata-migration" ? (
        <div className="launch-gate" role="status">
          <strong>Official-domain metadata update ready</strong>
          <p>The fixed supply and removed token authorities are verified. This owner-signed action publishes {TOKEN_CONFIG.name} / {TOKEN_CONFIG.symbol} with the official PactVerity.com metadata URL. It cannot alter supply, holder balances or token authorities.</p>
          <button className="button button-primary launch-button" type="button" onClick={() => void migrateMetadata()} disabled={busy || !ownerConnected}>
            {busy ? "Updating metadata…" : "Publish official metadata URL"}
          </button>
        </div>
      ) : null}

      {record && chainState.phase === "verified" ? (
        <div className="launch-success" role="status">
          <span>Verified from finalized Solana state</span>
          <strong>{record.mint}</strong>
          <small>Treasury token account: {chainState.treasuryAta}</small>
          <small>Metadata: {chainState.metadataMutable ? "canonical but still mutable" : "canonical and permanently immutable"}</small>
          <div>
            <a href={`${EXPLORER}/address/${record.mint}`} target="_blank" rel="noopener noreferrer">Open mint in Solana Explorer <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a>
            {record.finalizeSignature ? <a href={`${EXPLORER}/tx/${record.finalizeSignature}`} target="_blank" rel="noopener noreferrer">Open final transaction <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a> : null}
          </div>
          {chainState.metadataMutable ? <div className="launch-gate" style={{ marginTop: 24 }}>
            <strong>Permanent metadata finalisation available</strong>
            <p>This transaction preserves PactVerity / PVTY and the published PactVerity metadata URL, then permanently disables all future on-chain metadata changes. It cannot be reversed.</p>
            <label className="launch-confirm">
              <input type="checkbox" checked={immutabilityConfirmed} onChange={(event) => setImmutabilityConfirmed(event.target.checked)} />
              <span>I have verified the name, symbol and metadata URL and understand that metadata immutability is permanent.</span>
            </label>
            <button className="button button-primary launch-button" type="button" onClick={() => void finaliseMetadataImmutability()} disabled={busy || !ownerConnected || !immutabilityConfirmed}>
              {busy ? "Finalising metadata…" : "Make metadata permanently immutable"}
            </button>
          </div> : null}
        </div>
      ) : chainState.phase !== "metadata-migration" ? (
        <>
          <label className="launch-confirm">
            <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />
            <span>I understand that exactly 50,000,000 PVTY will be created and that removing token authorities is permanent.</span>
          </label>
          <div className="launch-recovery-actions">
            {chainState.phase === "ready" ? (
              <button className="button button-primary launch-button" type="button" onClick={() => void resumeFinalization()} disabled={busy || !confirmed || !ownerConnected || !TOKEN_CONFIG.mainnetMintEnabled}>
                {!TOKEN_CONFIG.mainnetMintEnabled ? "Mainnet signing locked—rehearsal pending" : busy ? "Finalising…" : "Mint 50M and permanently lock supply"}
              </button>
            ) : null}
            {chainState.phase === "missing" || chainState.phase === "prefunded" ? (
            <button className="button button-primary launch-button" type="button" onClick={() => void createMint()} disabled={busy || !ownerConnected || !confirmed || !TOKEN_CONFIG.mainnetMintEnabled || (balance ?? 0) < MINIMUM_LAUNCH_BALANCE}>
              {!TOKEN_CONFIG.mainnetMintEnabled ? "Mainnet signing locked—rehearsal pending" : busy ? "Creating PVTY…" : "Create 50,000,000 PVTY on mainnet"}
            </button>
            ) : null}
          </div>
        </>
      ) : null}

      <p className="launch-status" role="status" aria-live="polite">{displayedStatus}</p>
      <div className="launch-warning">
        <strong>This creates the token—not a sale.</strong>
        <p>This one-time console reads and broadcasts through PactVerity&apos;s restricted same-site Solana relay. Every request is limited to the published owner, mint, metadata and treasury accounts, and each signed transaction must cryptographically match the exact published mint ceremony before broadcast. The relay never receives a wallet secret. If final verification is unavailable or ambiguous, stop and use the recovery address to reconcile finalized state—never start a second mint. PVTY market buying uses independent DEX liquidity and the full verified mint must appear across every public purchase surface.</p>
      </div>
    </div>
  );
}

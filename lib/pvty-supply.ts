import { address, getAddressEncoder } from "@solana/kit";
import allocation from "../public/token/pvty-allocation-v1.json";

const RPC_URLS = [
  "https://mainnet-beta.solflare.network",
  "https://solana-rpc.publicnode.com",
  "https://api.mainnet-beta.solana.com",
] as const;

const LOCKED_ACCOUNTS = [
  {
    id: "founder-vesting",
    label: "Founder vesting escrow",
    address: allocation.categories[0].release.escrowTokenAccount,
  },
  {
    id: "development-security",
    label: "Development and security treasury",
    address: allocation.categories[1].tokenAccount,
  },
  {
    id: "ecosystem-builders",
    label: "Ecosystem and builders treasury",
    address: allocation.categories[2].tokenAccount,
  },
  {
    id: "community-incentives",
    label: "Community incentives treasury",
    address: allocation.categories[3].tokenAccount,
  },
  {
    id: "operations-reserve",
    label: "Operations and reserve treasury",
    address: allocation.categories[5].tokenAccount,
  },
] as const;

type RpcEnvelope = {
  jsonrpc: "2.0";
  id: number;
  result?: { value?: { data?: [string, "base64"]; owner?: string } | null };
  error?: { message?: string };
};

const TOKEN_PROGRAM = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";

function decodeBase64(value: string) {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function readU64LittleEndian(data: Uint8Array, offset: number) {
  let result = 0n;
  for (let index = 7; index >= 0; index -= 1) result = (result << 8n) | BigInt(data[offset + index]);
  return result;
}

function asDecimal(raw: bigint, decimals: number) {
  const base = 10n ** BigInt(decimals);
  const whole = raw / base;
  const fraction = (raw % base).toString().padStart(decimals, "0").replace(/0+$/, "");
  return Number(fraction ? `${whole}.${fraction}` : whole.toString());
}

async function fetchFinalizedBalances() {
  const requests = [
    {
      jsonrpc: "2.0",
      id: 1,
      method: "getAccountInfo",
      params: [allocation.mint, { encoding: "base64", commitment: "finalized" }],
    },
    ...LOCKED_ACCOUNTS.map((account, index) => ({
      jsonrpc: "2.0",
      id: index + 2,
      method: "getAccountInfo",
      params: [account.address, { encoding: "base64", commitment: "finalized" }],
    })),
  ];

  let lastError = "No Solana RPC endpoint returned the finalized supply state.";
  for (const endpoint of RPC_URLS) {
    try {
      const responses = await Promise.all(
        requests.map((request) =>
          fetch(endpoint, {
            method: "POST",
            headers: { accept: "application/json", "content-type": "application/json" },
            body: JSON.stringify(request),
          }),
        ),
      );
      const failed = responses.find((response) => !response.ok);
      if (failed) {
        lastError = `Solana RPC transport returned HTTP ${failed.status}.`;
        continue;
      }
      const body = (await Promise.all(responses.map((response) => response.json()))) as RpcEnvelope[];
      const ordered = new Map(body.map((entry) => [entry.id, entry]));
      const values = requests.map((request) => ordered.get(request.id)?.result?.value);
      if (values.some((value) => !value?.data?.[0] || value.owner !== TOKEN_PROGRAM)) {
        lastError = "Solana RPC returned an invalid PVTY account.";
        continue;
      }
      return values as Array<{ data: [string, "base64"]; owner: string }>;
    } catch {
      lastError = "Solana RPC transport was temporarily unavailable.";
    }
  }
  throw new Error(lastError);
}

export async function getPvtySupplySnapshot() {
  const values = await fetchFinalizedBalances();
  const mintData = decodeBase64(values[0].data[0]);
  if (mintData.length < 82 || mintData[44] !== allocation.decimals) throw new Error("The finalized PVTY mint account is invalid.");
  const totalRaw = readU64LittleEndian(mintData, 36);
  const mintBytes = getAddressEncoder().encode(address(allocation.mint));
  const lockedBalances = values.slice(1).map((value) => {
    const data = decodeBase64(value.data[0]);
    if (data.length < 165 || !mintBytes.every((byte, index) => data[index] === byte)) {
      throw new Error("A disclosed non-circulating account does not hold the canonical PVTY mint.");
    }
    return readU64LittleEndian(data, 64);
  });
  const lockedRaw = lockedBalances.reduce((sum, balance) => sum + balance, 0n);
  const circulatingRaw = totalRaw - lockedRaw;
  if (circulatingRaw < 0n) throw new Error("Locked PVTY balances exceed total supply.");

  return {
    schema: "pactverity.token-supply.v1",
    verified_at: new Date().toISOString(),
    verification: "solana-mainnet-finalized",
    network: allocation.network,
    mint: allocation.mint,
    decimals: allocation.decimals,
    max_supply: asDecimal(totalRaw, allocation.decimals),
    total_supply: asDecimal(totalRaw, allocation.decimals),
    circulating_supply: asDecimal(circulatingRaw, allocation.decimals),
    non_circulating_supply: asDecimal(lockedRaw, allocation.decimals),
    calculation: "total_supply minus the finalized balances of the five disclosed founder-vesting and treasury token accounts",
    locked_accounts: LOCKED_ACCOUNTS.map((account, index) => ({
      ...account,
      balance: asDecimal(lockedBalances[index], allocation.decimals),
      explorer_url: `https://solscan.io/account/${account.address}`,
    })),
    top_holders_url: `https://solscan.io/token/${allocation.mint}#holders`,
    allocation_schedule_url: "https://pactverity.com/token-allocation",
    allocation_manifest_url: "https://pactverity.com/token/pvty-allocation-v1.json",
  };
}

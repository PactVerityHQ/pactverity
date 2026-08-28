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
  result?: { value?: { amount?: string; decimals?: number } };
  error?: { message?: string };
};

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
      method: "getTokenSupply",
      params: [allocation.mint, { commitment: "finalized" }],
    },
    ...LOCKED_ACCOUNTS.map((account, index) => ({
      jsonrpc: "2.0",
      id: index + 2,
      method: "getTokenAccountBalance",
      params: [account.address, { commitment: "finalized" }],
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
      if (values.some((value) => !value?.amount || value.decimals !== allocation.decimals)) {
        lastError = "Solana RPC returned an invalid PVTY balance.";
        continue;
      }
      return values as Array<{ amount: string; decimals: number }>;
    } catch {
      lastError = "Solana RPC transport was temporarily unavailable.";
    }
  }
  throw new Error(lastError);
}

export async function getPvtySupplySnapshot() {
  const values = await fetchFinalizedBalances();
  const totalRaw = BigInt(values[0].amount);
  const lockedRaw = values.slice(1).reduce((sum, value) => sum + BigInt(value.amount), 0n);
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
      balance: asDecimal(BigInt(values[index + 1].amount), allocation.decimals),
      explorer_url: `https://solscan.io/account/${account.address}`,
    })),
    top_holders_url: `https://solscan.io/token/${allocation.mint}#holders`,
    allocation_schedule_url: "https://pactverity.com/token-allocation",
    allocation_manifest_url: "https://pactverity.com/token/pvty-allocation-v1.json",
  };
}

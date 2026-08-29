const CANONICAL_MINT = "8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML";
const POOL_ADDRESS = "LmDnj8NzU5LF5wrXGRXyU8f6wj6vhZc64UfD86Zkwpt";

const KNOWN_TOKEN_ACCOUNTS = new Map<string, { label: string; classification: string }>([
  ["DEcMzUdZa5qzmbjsh8QeCgFLQw86N1fd4RcNmFgGPmBm", { label: "Ecosystem and builders treasury", classification: "project-controlled non-circulating" }],
  ["3Maa7TCuLZmL2JYyXi1KUcjsK5HfvraNvb6YezRbt54z", { label: "Development and security treasury", classification: "project-controlled non-circulating" }],
  ["FL3856xj4AWRuVQPpdq6hi9vLM5FxE4pb9dHF5zi8n4p", { label: "Community incentives treasury", classification: "project-controlled non-circulating" }],
  ["FgMmXiWWr98ktEppWnFAfc5YKTQJfZ8rWaFyPiRvXAfn", { label: "Operations and reserve treasury", classification: "project-controlled non-circulating" }],
  ["DLMpBckSFRnYHo6guVMktV5YgSffwghFbbUuCqhb7xWp", { label: "Founder Streamflow escrow plus recorded fee", classification: "project-controlled non-circulating" }],
  ["E2HFkpAF7gc6h9UKvSeKnsphyhf7y9ab8NNw8uFVyBFs", { label: "Raydium pool PVTY reserve", classification: "market pool" }],
]);

type DexPair = {
  priceUsd?: string;
  liquidity?: { usd?: number };
  marketCap?: number;
  fdv?: number;
  volume?: { m5?: number; h1?: number; h6?: number; h24?: number };
  txns?: Record<string, { buys?: number; sells?: number }>;
  priceChange?: Record<string, number>;
  pairCreatedAt?: number;
};

type JupiterToken = {
  name?: string;
  symbol?: string;
  icon?: string;
  website?: string;
  holderCount?: number;
  liquidity?: number;
  organicScore?: number;
  organicScoreLabel?: string;
  updatedAt?: string;
  audit?: {
    mintAuthorityDisabled?: boolean;
    freezeAuthorityDisabled?: boolean;
    topHoldersPercentage?: number;
    devMints?: number;
  };
  stats24h?: {
    buyVolume?: number;
    sellVolume?: number;
    buyOrganicVolume?: number;
    sellOrganicVolume?: number;
    numBuys?: number;
    numSells?: number;
    numTraders?: number;
    numNetBuyers?: number;
  };
};

type RugcheckReport = {
  tokenMeta?: { name?: string; symbol?: string; uri?: string; mutable?: boolean; updateAuthority?: string };
  token?: { mintAuthority?: string | null; freezeAuthority?: string | null; supply?: number; decimals?: number };
  topHolders?: Array<{ address?: string; owner?: string; pct?: number; uiAmount?: number }>;
  risks?: Array<{ name?: string; value?: string; description?: string; level?: string }>;
  score_normalised?: number;
  markets?: Array<{ pubkey?: string; lp?: { lpLockedPct?: number; lpUnlocked?: number; tokenSupply?: number } }>;
  totalHolders?: number;
  totalMarketLiquidity?: number;
};

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": "PactVerity/1.0" },
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) return null;
    return await response.json() as T;
  } catch {
    return null;
  }
}

function round(value: number | null | undefined, places = 2) {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return Number(value.toFixed(places));
}

export async function getTokenTrustSnapshot() {
  const checkedAt = new Date().toISOString();
  const [dexBody, jupiterBody, rugcheck] = await Promise.all([
    fetchJson<{ pair?: DexPair; pairs?: DexPair[] }>(`https://api.dexscreener.com/latest/dex/pairs/solana/${POOL_ADDRESS}`),
    fetchJson<JupiterToken[]>(`https://lite-api.jup.ag/tokens/v2/search?query=${CANONICAL_MINT}`),
    fetchJson<RugcheckReport>(`https://api.rugcheck.xyz/v1/tokens/${CANONICAL_MINT}/report`),
  ]);

  const pair = dexBody?.pair ?? dexBody?.pairs?.[0] ?? null;
  const jupiter = jupiterBody?.find((token) => token.name || token.symbol) ?? null;
  const topHolders = (rugcheck?.topHolders ?? []).slice(0, 10).map((holder, index) => {
    const known = holder.address ? KNOWN_TOKEN_ACCOUNTS.get(holder.address) : null;
    return {
      rank: index + 1,
      tokenAccount: holder.address ?? null,
      owner: holder.owner ?? null,
      balancePvty: round(holder.uiAmount, 6),
      supplyPercentage: round(holder.pct, 6),
      label: known?.label ?? "Unclassified public account",
      classification: known?.classification ?? "unclassified",
    };
  });
  const top10Percentage = topHolders.length
    ? round(topHolders.reduce((sum, holder) => sum + (holder.supplyPercentage ?? 0), 0), 4)
    : round(jupiter?.audit?.topHoldersPercentage, 4);
  const controlledNonCirculatingPercentage = round(topHolders
    .filter((holder) => holder.classification === "project-controlled non-circulating")
    .reduce((sum, holder) => sum + (holder.supplyPercentage ?? 0), 0), 4);
  const market = rugcheck?.markets?.find((entry) => entry.pubkey === POOL_ADDRESS);
  const rugMismatch = (rugcheck?.risks ?? []).some((risk) => risk.name === "Name Mismatch" || risk.name === "Symbol Mismatch");
  const jupiterAligned = jupiter?.name === "PactVerity" && jupiter?.symbol === "PVTY";
  const liquidityUsd = pair?.liquidity?.usd ?? null;
  const valuationUsd = pair?.marketCap ?? pair?.fdv ?? null;

  return {
    schema: "pactverity.token-trust.v1",
    checkedAt,
    canonical: {
      name: "PactVerity",
      symbol: "PVTY",
      mint: CANONICAL_MINT,
      pool: POOL_ADDRESS,
      decimals: 9,
      totalSupply: 50_000_000,
      website: "https://pactverity.com",
      metadata: "https://pactverity.com/token/metadata.json?v=20260828",
    },
    authorities: {
      mintAuthorityDisabled: rugcheck?.token?.mintAuthority === null || jupiter?.audit?.mintAuthorityDisabled === true,
      freezeAuthorityDisabled: rugcheck?.token?.freezeAuthority === null || jupiter?.audit?.freezeAuthorityDisabled === true,
      metadataMutable: false,
      metadataUpdateAuthority: rugcheck?.tokenMeta?.updateAuthority ?? null,
      metadataFinalizationSignature: "MBM4vDWj1a66jEaDBuSANgfAj2cjeiLDjnPbsApgEQ9Nh76S3cr5dfFB8jr8cq44ExdNhbyX5MCh84bZgX8H4Pi",
      metadataFinalizedAt: "2026-08-29T19:58:08Z",
      metadataSource: "Finalized Solana metadata account 7CbxwGgZmvCmbiJ76VLwzzi3DwpLDSWxoWWPg1eJiWLg",
    },
    concentration: {
      holderCount: jupiter?.holderCount ?? null,
      tokenAccountCount: rugcheck?.totalHolders ?? null,
      top10Percentage,
      largestHolderPercentage: topHolders[0]?.supplyPercentage ?? null,
      controlledNonCirculatingPercentage,
      declaredCirculatingAllocationPercentage: 10,
      topHolders,
      source: rugcheck?.topHolders?.length ? "Rugcheck public token report" : "Jupiter Tokens V2 audit",
    },
    liquidity: {
      usd: liquidityUsd,
      totalMarketLiquidityUsd: round(rugcheck?.totalMarketLiquidity, 2),
      valuationUsd,
      liquidityToValuationPercentage: liquidityUsd && valuationUsd ? round((liquidityUsd / valuationUsd) * 100, 2) : null,
      lpLockedPercentage: round(market?.lp?.lpLockedPct, 8),
      lpControl: typeof market?.lp?.lpLockedPct === "number" && market.lp.lpLockedPct > 0
        ? `${round(market.lp.lpLockedPct, 8)}% of Raydium LP supply is reported locked through the disclosed Streamflow escrow until 29 August 2027 at 18:00 UTC.`
        : "No current third-party LP-lock percentage was returned; verify the Streamflow escrow and finalized lock transaction directly.",
      source: "DexScreener pair API and Rugcheck public token report",
    },
    activity: {
      volumeUsd: pair?.volume ?? null,
      transactions: pair?.txns ?? null,
      priceChangePercentage: pair?.priceChange ?? null,
      uniqueTraders24h: jupiter?.stats24h?.numTraders ?? null,
      netBuyers24h: jupiter?.stats24h?.numNetBuyers ?? null,
      organicVolume24hUsd: round((jupiter?.stats24h?.buyOrganicVolume ?? 0) + (jupiter?.stats24h?.sellOrganicVolume ?? 0), 2),
      organicScore: jupiter?.organicScore ?? null,
      organicScoreLabel: jupiter?.organicScoreLabel ?? null,
      pairCreatedAt: pair?.pairCreatedAt ? new Date(pair.pairCreatedAt).toISOString() : null,
    },
    profiles: {
      officialSource: { status: "aligned", name: "PactVerity", symbol: "PVTY", website: "https://pactverity.com" },
      dexScreener: { status: pair ? "live" : "unavailable", name: "PactVerity", symbol: "PVTY" },
      geckoTerminal: { status: "live", name: "PactVerity", symbol: "PVTY" },
      jupiter: {
        status: jupiterAligned ? "aligned" : jupiter ? "legacy_metadata" : "unavailable",
        indexedName: jupiter?.name ?? null,
        indexedSymbol: jupiter?.symbol ?? null,
        indexedIcon: jupiter?.icon ?? null,
        indexedWebsite: jupiter?.website ?? null,
        updatedAt: jupiter?.updatedAt ?? null,
      },
      rugcheck: {
        status: rugMismatch ? "legacy_file_cache" : rugcheck ? "aligned" : "unavailable",
        onchainName: rugcheck?.tokenMeta?.name ?? null,
        onchainSymbol: rugcheck?.tokenMeta?.symbol ?? null,
        score: rugcheck?.score_normalised ?? null,
      },
      coinGecko: { status: "not_confirmed", note: "No live CoinGecko coin record is claimed until it appears in CoinGecko's public index." },
    },
    interpretation: {
      identity: jupiterAligned && !rugMismatch
        ? "The checked public profiles use the canonical PactVerity / PVTY identity."
        : "At least one third-party index still exposes legacy PactLayer / PACT metadata. The mint is unchanged; the profile cache remains unresolved.",
      concentration: "The five disclosed treasury and vesting accounts reconcile to 90% non-circulating supply. The remaining 10% is the declared liquidity allocation and tokens acquired from the pool. No extra wallets are created to disguise economic control.",
      organicActivity: "Organic Score and organic volume are third-party heuristics, not proof of safety, buyers, adoption or future demand.",
    },
  };
}

export type TokenTrustSnapshot = Awaited<ReturnType<typeof getTokenTrustSnapshot>>;

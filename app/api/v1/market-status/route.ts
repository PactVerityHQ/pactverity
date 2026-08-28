import { apiJson, apiOptions } from "../../../../lib/api-response";

const SOL_MINT = "So11111111111111111111111111111111111111112";
const PVTY_MINT = "8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML";
const POOL_ADDRESS = "LmDnj8NzU5LF5wrXGRXyU8f6wj6vhZc64UfD86Zkwpt";
const TOTAL_SUPPLY_PVTY = 50_000_000;
const CIRCULATING_SUPPLY_PVTY = 5_000_000;
const QUOTE_INPUTS = [0.01, 0.1, 0.5, 1] as const;

type JupiterQuote = {
  inputMint?: string;
  outputMint?: string;
  outAmount?: string;
  priceImpactPct?: string;
  routePlan?: unknown[];
};

type DexScreenerPair = {
  priceUsd?: string;
  liquidity?: { usd?: number };
  fdv?: number;
  marketCap?: number;
  volume?: { h24?: number };
  txns?: { h24?: { buys?: number; sells?: number } };
  pairCreatedAt?: number;
  url?: string;
};

type GeckoTerminalPool = {
  data?: {
    attributes?: {
      base_token_price_usd?: string;
      reserve_in_usd?: string;
      fdv_usd?: string;
      volume_usd?: { h24?: string };
      transactions?: { h24?: { buys?: number; sells?: number } };
      pool_created_at?: string;
    };
  };
};

type RaydiumPool = {
  success?: boolean;
  data?: Array<{
    id?: string;
    mintA?: { address?: string };
    mintB?: { address?: string };
    mintAmountA?: number;
    mintAmountB?: number;
    tvl?: number;
    openTime?: string;
    day?: { volume?: number };
  }>;
};

function finiteNumber(value: string | number | undefined) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

async function getQuote(inputSol: number) {
  const quoteUrl = new URL("https://lite-api.jup.ag/swap/v1/quote");
  quoteUrl.searchParams.set("inputMint", SOL_MINT);
  quoteUrl.searchParams.set("outputMint", PVTY_MINT);
  quoteUrl.searchParams.set("amount", String(Math.round(inputSol * 1_000_000_000)));
  quoteUrl.searchParams.set("slippageBps", "100");
  quoteUrl.searchParams.set("restrictIntermediateTokens", "true");

  const response = await fetch(quoteUrl, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(8_000),
  });
  const quote = await response.json() as JupiterQuote;
  const valid = response.ok
    && quote.inputMint === SOL_MINT
    && quote.outputMint === PVTY_MINT
    && typeof quote.outAmount === "string"
    && BigInt(quote.outAmount) > 0n
    && Array.isArray(quote.routePlan)
    && quote.routePlan.length > 0;

  if (!valid) return null;
  const outputPvty = Number(quote.outAmount) / 1_000_000_000;
  return {
    inputSol,
    outputPvty,
    pvtyPerSol: outputPvty / inputSol,
    priceImpactPct: quote.priceImpactPct ?? null,
  };
}

async function getPool() {
  try {
    const response = await fetch(`https://api.dexscreener.com/latest/dex/pairs/solana/${POOL_ADDRESS}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8_000),
    });
    const body = await response.json() as { pair?: DexScreenerPair };
    const pair = body.pair;
    if (response.ok && pair) {
      const priceUsd = finiteNumber(pair.priceUsd);
      return {
        source: "DexScreener pair API",
        address: POOL_ADDRESS,
        dex: "Raydium CPMM",
        url: pair.url ?? `https://dexscreener.com/solana/${POOL_ADDRESS}`,
        priceUsd: pair.priceUsd ?? null,
        liquidityUsd: pair.liquidity?.usd ?? null,
        circulatingMarketCapUsd: priceUsd === null ? null : priceUsd * CIRCULATING_SUPPLY_PVTY,
        fullyDilutedValuationUsd: priceUsd === null ? null : priceUsd * TOTAL_SUPPLY_PVTY,
        externalValuationUsd: pair.marketCap ?? pair.fdv ?? null,
        valuationMethod: "live USD price multiplied by the disclosed circulating or fixed total supply",
        volume24hUsd: pair.volume?.h24 ?? null,
        transactions24h: {
          buys: pair.txns?.h24?.buys ?? null,
          sells: pair.txns?.h24?.sells ?? null,
        },
        pairCreatedAt: pair.pairCreatedAt ? new Date(pair.pairCreatedAt).toISOString() : null,
      };
    }
  } catch {
    // Fall through to the independent GeckoTerminal pool index.
  }

  try {
    const response = await fetch(`https://api.geckoterminal.com/api/v2/networks/solana/pools/${POOL_ADDRESS}`, {
      headers: { Accept: "application/json", "User-Agent": "PactVerity/1.0" },
      signal: AbortSignal.timeout(8_000),
    });
    const body = await response.json() as GeckoTerminalPool;
    const attributes = body.data?.attributes;
    if (response.ok && attributes) {
      const priceUsd = finiteNumber(attributes.base_token_price_usd);
      return {
        source: "GeckoTerminal pool API fallback",
        address: POOL_ADDRESS,
        dex: "Raydium CPMM",
        url: `https://www.geckoterminal.com/solana/pools/${POOL_ADDRESS}`,
        priceUsd: attributes.base_token_price_usd ?? null,
        liquidityUsd: finiteNumber(attributes.reserve_in_usd),
        circulatingMarketCapUsd: priceUsd === null ? null : priceUsd * CIRCULATING_SUPPLY_PVTY,
        fullyDilutedValuationUsd: priceUsd === null ? null : priceUsd * TOTAL_SUPPLY_PVTY,
        externalValuationUsd: finiteNumber(attributes.fdv_usd),
        valuationMethod: "live USD price multiplied by the disclosed circulating or fixed total supply",
        volume24hUsd: finiteNumber(attributes.volume_usd?.h24),
        transactions24h: {
          buys: attributes.transactions?.h24?.buys ?? null,
          sells: attributes.transactions?.h24?.sells ?? null,
        },
        pairCreatedAt: attributes.pool_created_at ?? null,
      };
    }
  } catch {
    // Fall through to Raydium's canonical pool endpoint.
  }

  try {
    const response = await fetch(`https://api-v3.raydium.io/pools/info/ids?ids=${POOL_ADDRESS}`, {
      headers: { Accept: "application/json", "User-Agent": "PactVerity/1.0" },
      signal: AbortSignal.timeout(8_000),
    });
    const body = await response.json() as RaydiumPool;
    const pool = body.data?.find((entry) => entry.id === POOL_ADDRESS);
    const validIdentity = pool?.mintA?.address === SOL_MINT && pool.mintB?.address === PVTY_MINT;
    const liquidityUsd = finiteNumber(pool?.tvl);
    const pvtyReserve = finiteNumber(pool?.mintAmountB);
    if (!response.ok || !body.success || !pool || !validIdentity || liquidityUsd === null || pvtyReserve === null || pvtyReserve === 0) return null;
    const priceUsd = liquidityUsd / 2 / pvtyReserve;
    return {
      source: "Raydium canonical pool API fallback",
      address: POOL_ADDRESS,
      dex: "Raydium CPMM",
      url: `https://raydium.io/liquidity-pools/?pool=${POOL_ADDRESS}`,
      priceUsd: priceUsd.toString(),
      liquidityUsd,
      circulatingMarketCapUsd: priceUsd * CIRCULATING_SUPPLY_PVTY,
      fullyDilutedValuationUsd: priceUsd * TOTAL_SUPPLY_PVTY,
      externalValuationUsd: null,
      valuationMethod: "Raydium pool TVL divided equally across CPMM sides, then multiplied by disclosed supply",
      volume24hUsd: finiteNumber(pool.day?.volume),
      transactions24h: { buys: null, sells: null },
      pairCreatedAt: pool.openTime ? new Date(Number(pool.openTime) * 1_000).toISOString() : null,
    };
  } catch {
    return null;
  }
}

export async function GET() {
  const checkedAt = new Date().toISOString();
  try {
    const [quotes, pool] = await Promise.all([
      Promise.all(QUOTE_INPUTS.map((inputSol) => getQuote(inputSol))),
      getPool(),
    ]);
    const validQuotes = quotes.filter((quote): quote is NonNullable<typeof quote> => quote !== null);
    const baseline = validQuotes.find((quote) => quote.inputSol === 0.01) ?? null;
    const routeAvailable = baseline !== null;
    const quoteLadder = validQuotes.map((quote) => ({
      inputSol: quote.inputSol.toString(),
      outputPvty: quote.outputPvty.toLocaleString("en-US", { maximumFractionDigits: 6 }),
      effectiveRateDeteriorationPct: baseline
        ? Math.max(0, ((baseline.pvtyPerSol - quote.pvtyPerSol) / baseline.pvtyPerSol) * 100).toFixed(2)
        : null,
      sourcePriceImpactPct: quote.priceImpactPct,
    }));

    return apiJson({
      schema: "pactverity.market-status.v3",
      status: routeAvailable ? "route_available" : "no_route",
      routeAvailable,
      checkedAt,
      source: "Jupiter quote API and DexScreener pair API",
      canonicalMint: PVTY_MINT,
      totalSupplyPvty: TOTAL_SUPPLY_PVTY.toString(),
      circulatingSupplyPvty: CIRCULATING_SUPPLY_PVTY.toString(),
      nonCirculatingSupplyPvty: (TOTAL_SUPPLY_PVTY - CIRCULATING_SUPPLY_PVTY).toString(),
      testQuote: baseline ? {
        inputSol: "0.01",
        outputPvty: baseline.outputPvty.toLocaleString("en-US", { maximumFractionDigits: 6 }),
        priceImpactPct: baseline.priceImpactPct,
      } : null,
      quoteLadder,
      pool,
      note: routeAvailable
        ? "A current SOL-to-PVTY route was returned. The buyer must obtain and review a fresh quote on the selected DEX."
        : "No current SOL-to-PVTY route was returned. Liquidity may be absent, too shallow, paused or temporarily unavailable.",
    }, 200, "public, max-age=20");
  } catch {
    return apiJson({
      schema: "pactverity.market-status.v3",
      status: "status_unavailable",
      routeAvailable: false,
      checkedAt,
      source: "Jupiter quote API and DexScreener pair API",
      canonicalMint: PVTY_MINT,
      totalSupplyPvty: TOTAL_SUPPLY_PVTY.toString(),
      circulatingSupplyPvty: CIRCULATING_SUPPLY_PVTY.toString(),
      nonCirculatingSupplyPvty: (TOTAL_SUPPLY_PVTY - CIRCULATING_SUPPLY_PVTY).toString(),
      testQuote: null,
      quoteLadder: [],
      pool: null,
      note: "The independent market check is temporarily unavailable. No public route should be assumed until current status can be verified.",
    }, 200, "no-store");
  }
}

export function OPTIONS() {
  return apiOptions();
}

import { apiJson, apiOptions } from "../../../../lib/api-response";

const SOL_MINT = "So11111111111111111111111111111111111111112";
const PVTY_MINT = "8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML";
const TEST_INPUT_LAMPORTS = "10000000";

type JupiterQuote = {
  inputMint?: string;
  outputMint?: string;
  inAmount?: string;
  outAmount?: string;
  priceImpactPct?: string;
  routePlan?: unknown[];
  error?: string;
  errorCode?: string;
};

export async function GET() {
  const checkedAt = new Date().toISOString();
  try {
    const quoteUrl = new URL("https://lite-api.jup.ag/swap/v1/quote");
    quoteUrl.searchParams.set("inputMint", SOL_MINT);
    quoteUrl.searchParams.set("outputMint", PVTY_MINT);
    quoteUrl.searchParams.set("amount", TEST_INPUT_LAMPORTS);
    quoteUrl.searchParams.set("slippageBps", "100");
    quoteUrl.searchParams.set("restrictIntermediateTokens", "true");

    const response = await fetch(quoteUrl, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8_000),
    });
    const quote = await response.json() as JupiterQuote;
    const routeAvailable = response.ok
      && quote.inputMint === SOL_MINT
      && quote.outputMint === PVTY_MINT
      && typeof quote.outAmount === "string"
      && BigInt(quote.outAmount) > 0n
      && Array.isArray(quote.routePlan)
      && quote.routePlan.length > 0;

    return apiJson({
      schema: "pactverity.market-status.v1",
      status: routeAvailable ? "route_available" : "no_route",
      routeAvailable,
      checkedAt,
      source: "Jupiter quote API",
      testQuote: routeAvailable ? {
        inputSol: "0.01",
        outputPvty: (Number(quote.outAmount) / 1_000_000_000).toLocaleString("en-US", { maximumFractionDigits: 6 }),
        priceImpactPct: quote.priceImpactPct ?? null,
      } : null,
      note: routeAvailable
        ? "A current SOL-to-PVTY route was returned. The buyer must obtain and review a fresh quote on the selected DEX."
        : "No current SOL-to-PVTY route was returned. Liquidity may be absent, too shallow, paused or temporarily unavailable.",
    }, 200, "public, max-age=20");
  } catch {
    return apiJson({
      schema: "pactverity.market-status.v1",
      status: "status_unavailable",
      routeAvailable: false,
      checkedAt,
      source: "Jupiter quote API",
      testQuote: null,
      note: "The independent Jupiter route check is temporarily unavailable. Jupiter access remains disabled, while buyers can still open Raydium and verify the official mint and pool directly.",
    }, 200, "no-store");
  }
}

export function OPTIONS() {
  return apiOptions();
}

import { getPvtySupplySnapshot } from "../../../../lib/pvty-supply";

const HEADERS = {
  "Cache-Control": "public, max-age=300, s-maxage=900, stale-while-revalidate=3600",
  "Content-Type": "application/json; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
};

export async function GET() {
  try {
    return Response.json(await getPvtySupplySnapshot(), { status: 200, headers: HEADERS });
  } catch (error) {
    return Response.json(
      {
        schema: "pactverity.token-supply.v1",
        error: error instanceof Error ? error.message : "Finalized PVTY supply verification is temporarily unavailable.",
      },
      { status: 503, headers: { ...HEADERS, "Cache-Control": "no-store" } },
    );
  }
}


import { getPvtySupplySnapshot } from "../../../../../lib/pvty-supply";

const HEADERS = {
  "Cache-Control": "public, max-age=300, s-maxage=900, stale-while-revalidate=3600",
  "Content-Type": "text/plain; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
};

export async function GET() {
  try {
    const snapshot = await getPvtySupplySnapshot();
    return new Response(String(snapshot.circulating_supply), { status: 200, headers: HEADERS });
  } catch {
    return new Response("Supply verification is temporarily unavailable.", {
      status: 503,
      headers: { ...HEADERS, "Cache-Control": "no-store" },
    });
  }
}

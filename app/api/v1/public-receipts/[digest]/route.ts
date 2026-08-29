import { apiError, apiJson, apiOptions } from "../../../../../lib/api-response";
import { getPublicReceiptByHash, normalizeReceiptDigest } from "../../../../../lib/public-receipts";

type RouteContext = { params: Promise<{ digest: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { digest: rawDigest } = await context.params;
  const digest = normalizeReceiptDigest(rawDigest);
  if (!digest) return apiJson({ ok: false, error: "Receipt digest must be a 64-character lowercase hexadecimal SHA-256 value." }, 400);

  try {
    const receipt = await getPublicReceiptByHash(digest);
    if (!receipt) return apiJson({ ok: false, error: "No voluntarily published receipt summary exists for this digest." }, 404);
    return apiJson({
      schema: "pactverity.public-receipt-summary.v1",
      ok: true,
      receipt,
      interpretation: {
        proves: "A valid PactVerity receipt with this digest was voluntarily published and its summary was recorded.",
        doesNotProve: "The omitted evidence was independently observed, complete or true; customer identity, revenue or on-chain settlement.",
      },
    }, 200, "public, max-age=60");
  } catch (error) {
    return apiError(error);
  }
}

export function OPTIONS() {
  return apiOptions();
}

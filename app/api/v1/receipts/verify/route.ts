import { apiError, apiJson, apiOptions, readBoundedJson } from "../../../../../lib/api-response";
import { verifyReceipt } from "../../../../../lib/proof-engine";

export async function POST(request: Request) {
  let input: unknown;
  try {
    input = await readBoundedJson(request, 100_000);
  } catch (error) {
    return apiError(error);
  }
  try {
    const verification = await verifyReceipt(input);
    return apiJson({
      schema: "pactverity.receipt-verification-response.v1",
      ok: verification.valid,
      verification: verification.valid ? verification : { ...verification, receipt: null },
    }, verification.valid ? 200 : 422);
  } catch (error) {
    return apiError(error);
  }
}

export function OPTIONS() {
  return apiOptions();
}

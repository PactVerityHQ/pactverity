import { apiError, apiJson, apiOptions, readBoundedJson } from "../../../../lib/api-response";
import { ProofInputError, createReceiptFromUnknown } from "../../../../lib/proof-engine";

export async function POST(request: Request) {
  let input: unknown;
  try {
    input = await readBoundedJson(request, 32_768);
  } catch (error) {
    return apiError(error);
  }
  try {
    const receipt = await createReceiptFromUnknown(input);
    return apiJson({
      schema: "pactverity.receipt-api-response.v1",
      ok: true,
      receipt,
      boundary: { evidenceSource: "caller_supplied", fundsMoved: false, onChain: false },
    });
  } catch (error) {
    if (error instanceof ProofInputError) {
      return apiJson({ ok: false, error: "Receipt request failed schema validation." }, 400);
    }
    return apiError(error);
  }
}

export function OPTIONS() {
  return apiOptions();
}

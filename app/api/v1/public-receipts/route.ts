import { apiError, apiJson, apiOptions, readBoundedJson } from "../../../../lib/api-response";
import { verifyReceipt } from "../../../../lib/proof-engine";
import { getPublicReceiptActivity, recordPublicReceipt } from "../../../../lib/public-receipts";

export async function GET() {
  try {
    const activity = await getPublicReceiptActivity();
    return apiJson({
      schema: "pactverity.public-receipt-activity.v1",
      ok: true,
      activity,
      interpretation: {
        unit: "hash-deduplicated voluntary receipt submissions",
        uniqueUsers: "not_measured",
        customers: "not_claimed",
        evidenceTruth: "not_proven",
      },
    }, 200, "public, max-age=15");
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  let input: unknown;
  try {
    input = await readBoundedJson(request, 100_000);
  } catch (error) {
    return apiError(error);
  }
  try {
    const verification = await verifyReceipt(input);
    if (!verification.valid || !verification.receipt || verification.signatureStatus === "invalid") {
      return apiJson({ ok: false, error: "Only a valid, self-consistent PactVerity receipt can be published." }, 422);
    }
    const publication = await recordPublicReceipt(verification.receipt, verification.signatureStatus);
    return apiJson({
      schema: "pactverity.public-receipt-publication.v1",
      ok: true,
      publication,
      storedFields: ["payloadHash", "outcome", "engineVersion", "checkCounts", "signatureStatus", "receiptIssuedAt", "submittedAt"],
      omittedFields: ["agreement", "service", "provider", "buyer", "criteria", "evidence", "walletAddress", "signature"],
    }, publication.stored ? 201 : 200);
  } catch (error) {
    return apiError(error);
  }
}

export function OPTIONS() {
  return apiOptions();
}

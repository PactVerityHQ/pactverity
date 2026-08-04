import { ENGINE_VERSION, RECEIPT_SCHEMA } from "../../../lib/proof-engine";
import { apiJson, apiOptions } from "../../../lib/api-response";

export function GET() {
  return apiJson({
    service: "PactVerity Receipt API",
    apiVersion: "v1",
    status: "operational",
    engineVersion: ENGINE_VERSION,
    receiptSchema: RECEIPT_SCHEMA,
    endpoints: {
      health: "/api/v1/health",
      createReceipt: "/api/v1/receipts",
      verifyReceipt: "/api/v1/receipts/verify",
      openApi: "/specs/pactverity-openapi-v1.json",
    },
    custody: "none",
    actualFundsMovedUsd: "0.00",
  }, 200, "public, max-age=60");
}

export function OPTIONS() {
  return apiOptions();
}

import { apiError, apiJson, apiOptions } from "../../../../lib/api-response";
import { getTokenTrustSnapshot } from "../../../../lib/token-trust";

export async function GET() {
  try {
    return apiJson(await getTokenTrustSnapshot(), 200, "public, max-age=30");
  } catch (error) {
    return apiError(error);
  }
}

export function OPTIONS() {
  return apiOptions();
}

import { apiError, apiJson, apiOptions, readBoundedJson } from "../../../../lib/api-response";
import { subscribeToUpdates } from "../../../../lib/growth-intake";

export async function POST(request: Request) {
  try {
    const input = await readBoundedJson(request, 4_000);
    const subscription = await subscribeToUpdates(input);
    return apiJson({ schema: "pactverity.newsletter-subscription.v1", ok: true, subscription }, 201);
  } catch (error) {
    return apiError(error);
  }
}

export function OPTIONS() {
  return apiOptions();
}

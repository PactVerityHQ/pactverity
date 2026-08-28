import { apiError, apiJson, apiOptions, readBoundedJson } from "../../../../lib/api-response";
import { createPartnershipInquiry } from "../../../../lib/growth-intake";

export async function POST(request: Request) {
  try {
    const input = await readBoundedJson(request, 16_000);
    const inquiry = await createPartnershipInquiry(input);
    return apiJson({ schema: "pactverity.partnership-inquiry.v1", ok: true, application: inquiry }, 201);
  } catch (error) {
    return apiError(error);
  }
}

export function OPTIONS() {
  return apiOptions();
}

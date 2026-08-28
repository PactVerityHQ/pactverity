import { apiError, apiJson, apiOptions, readBoundedJson } from "../../../../lib/api-response";
import { createDeveloperApplication } from "../../../../lib/growth-intake";

export async function POST(request: Request) {
  try {
    const input = await readBoundedJson(request, 20_000);
    const application = await createDeveloperApplication(input);
    return apiJson({ schema: "pactverity.developer-application.v1", ok: true, application }, 201);
  } catch (error) {
    return apiError(error);
  }
}

export function OPTIONS() {
  return apiOptions();
}

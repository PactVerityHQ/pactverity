import { apiError, apiJson, apiOptions } from "../../../../lib/api-response";
import { getProgrammeStatus } from "../../../../lib/programme-status";

export async function GET() {
  try {
    const programme = await getProgrammeStatus();
    return apiJson({
      schema: "pactverity.programme-status.v1",
      ok: true,
      checkedAt: new Date().toISOString(),
      programme,
      interpretation: {
        applications: "Intake records are not selections, integrations, customers, endorsements or partnerships.",
        distinctProposals: "Deduplicated by normalized project name and track; identity and quality are not implied.",
        verified: "Only a completed public evidence review may enter the verified count.",
        newsletter: "Subscriber records are not token holders, investors or customers.",
      },
    }, 200, "public, max-age=60");
  } catch (error) {
    return apiError(error);
  }
}

export function OPTIONS() {
  return apiOptions();
}

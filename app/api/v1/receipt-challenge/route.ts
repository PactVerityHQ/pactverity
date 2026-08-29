import { apiError, apiJson, apiOptions, readBoundedJson } from "../../../../lib/api-response";
import { getReceiptChallengeLeaderboard, submitReceiptChallenge } from "../../../../lib/receipt-challenge";

export async function GET() {
  try {
    const leaderboard = await getReceiptChallengeLeaderboard();
    return apiJson({
      schema: "pactverity.receipt-challenge.v1",
      ok: true,
      checkedAt: new Date().toISOString(),
      leaderboard,
      interpretation: "Only manually reproduced and approved public evidence appears in entries. A submission is not an integration, customer, audit or endorsement.",
    }, 200, "public, max-age=30");
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const input = await readBoundedJson(request, 20_000);
    const submission = await submitReceiptChallenge(input);
    return apiJson({ schema: "pactverity.receipt-challenge-submission.v1", ok: true, submission }, 201);
  } catch (error) {
    return apiError(error);
  }
}

export function OPTIONS() {
  return apiOptions();
}

import { PactVerityClient } from "../../sdk/javascript/index.mjs";

const client = new PactVerityClient({ baseUrl: process.env.PACTVERITY_BASE_URL });
const issuedAt = new Date().toISOString();
const input = {
  agreementId: `reference-js-${Date.now()}`,
  serviceName: "Reference API availability check",
  providerReference: "public-reference-example",
  issuedAt,
  criteria: { maxLatencyMs: 900, minUptimeBps: 9950, maxFreshnessSeconds: 120, expectedOutputSha256: "" },
  evidence: { measuredLatencyMs: 642, uptimeBps: 9988, freshnessSeconds: 42, observedOutputSha256: "", observedAt: issuedAt },
};

const created = await client.createReceipt(input);
const verified = await client.verifyReceipt(created.receipt);
console.log(JSON.stringify({ payloadHash: created.receipt.payloadHash, outcome: created.receipt.outcome, verified }, null, 2));

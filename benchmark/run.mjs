import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PactVerityClient } from "../sdk/javascript/index.mjs";

const scenarios = JSON.parse(await readFile(new URL("./scenarios.json", import.meta.url), "utf8"));
const execute = process.argv.includes("--execute");

if (!execute) {
  console.log(`PactVerity benchmark: ${scenarios.length} deterministic scenarios loaded.`);
  console.log("Dry run only. Add --execute to submit caller-supplied test evidence to the configured Receipt API.");
  for (const scenario of scenarios) console.log(`- ${scenario.id}: expected ${scenario.expectedOutcome}`);
  process.exit(0);
}

const baseUrl = process.env.PACTVERITY_BASE_URL || "https://pactverity.com";
const client = new PactVerityClient({ baseUrl });
const runId = Date.now();

for (const [index, scenario] of scenarios.entries()) {
  const issuedAt = new Date().toISOString();
  const created = await client.createReceipt({
    agreementId: `benchmark-${scenario.id}-${runId}-${index}`,
    serviceName: `PactVerity reference benchmark: ${scenario.id}`,
    providerReference: "pactverity-public-benchmark",
    issuedAt,
    criteria: scenario.criteria,
    evidence: { ...scenario.evidence, observedAt: issuedAt },
  });
  const statuses = created.receipt.checks.map((check) => check.status);
  assert.equal(created.receipt.outcome, scenario.expectedOutcome);
  assert.deepEqual(statuses, scenario.expectedCheckStatuses);
  const verification = await client.verifyReceipt(created.receipt);
  assert.equal(verification.ok, true);
  console.log(`PASS ${scenario.id} ${created.receipt.payloadHash}`);
}

console.log(`Verified ${scenarios.length}/${scenarios.length} scenarios against ${baseUrl}.`);

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { PactVerityClient } from "../sdk/javascript/index.mjs";

const scenarioSource = await readFile(new URL("./scenarios.json", import.meta.url), "utf8");
const runnerSource = await readFile(new URL("./run.mjs", import.meta.url), "utf8");
const scenarios = JSON.parse(scenarioSource);
const execute = process.argv.includes("--execute");
const jsonOutput = process.argv.includes("--json");
const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const scenarioSourceSha256 = sha256(scenarioSource);
const runnerSourceSha256 = sha256(runnerSource);

if (!execute) {
  if (jsonOutput) {
    console.log(JSON.stringify({
      schema: "pactverity.benchmark-inventory.v1",
      benchmarkVersion: "0.1",
      scenarioCount: scenarios.length,
      runnerSourceSha256,
      scenarioSourceSha256,
      scenarios: scenarios.map(({ id, expectedOutcome, expectedCheckStatuses }) => ({ id, expectedOutcome, expectedCheckStatuses })),
    }, null, 2));
    process.exit(0);
  }
  console.log(`PactVerity benchmark: ${scenarios.length} deterministic scenarios loaded.`);
  console.log("Dry run only. Add --execute to submit caller-supplied test evidence to the configured Receipt API.");
  for (const scenario of scenarios) console.log(`- ${scenario.id}: expected ${scenario.expectedOutcome}`);
  process.exit(0);
}

const baseUrl = process.env.PACTVERITY_BASE_URL || "https://pactverity.com";
const client = new PactVerityClient({ baseUrl });
const runId = Date.now();
const startedAt = new Date().toISOString();
const results = [];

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
  results.push({
    id: scenario.id,
    issuedAt,
    expectedOutcome: scenario.expectedOutcome,
    actualOutcome: created.receipt.outcome,
    expectedCheckStatuses: scenario.expectedCheckStatuses,
    actualCheckStatuses: statuses,
    receiptVerification: "pass",
    payloadHash: created.receipt.payloadHash,
  });
  if (!jsonOutput) console.log(`PASS ${scenario.id} ${created.receipt.payloadHash}`);
}

if (jsonOutput) {
  console.log(JSON.stringify({
    schema: "pactverity.benchmark-run.v1",
    benchmarkVersion: "0.1",
    target: baseUrl,
    startedAt,
    completedAt: new Date().toISOString(),
    operator: process.env.PACTVERITY_OPERATOR || "operator not declared",
    relationship: process.env.PACTVERITY_RELATIONSHIP || "not declared",
    sourceCommit: process.env.PACTVERITY_SOURCE_COMMIT || "not supplied",
    environment: { node: process.version, platform: process.platform, architecture: process.arch },
    runnerSourceSha256,
    scenarioSourceSha256,
    result: "pass",
    passed: results.length,
    total: scenarios.length,
    scenarios: results,
    limitations: [
      "The benchmark tests deterministic handling of supplied observations, not whether those observations are true.",
      "A first-party run is not an independent benchmark or security audit.",
      "The result does not establish customers, production adoption, settlement, liquidity or token value.",
    ],
  }, null, 2));
} else {
  console.log(`Verified ${scenarios.length}/${scenarios.length} scenarios against ${baseUrl}.`);
}

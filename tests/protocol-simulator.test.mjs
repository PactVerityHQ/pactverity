import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_SIMULATION_INPUT,
  runProtocolSimulation,
} from "../lib/protocol-simulator.ts";

test("reproduces the published $25 million synthetic scenario", async () => {
  const result = await runProtocolSimulation(DEFAULT_SIMULATION_INPUT);
  assert.equal(result.checksEvaluated, "1000000");
  assert.equal(result.passedAgreements, "139255");
  assert.equal(result.failedAgreements, "110745");
  assert.equal(result.latencyFailures, "40211");
  assert.equal(result.uptimeFailures, "41285");
  assert.equal(result.freshnessFailures, "50078");
  assert.equal(result.outputFailures, "1188");
  assert.equal(result.simulatedNominalUsdCents, "2500000000");
  assert.equal(result.actualFundsMovedUsdCents, "0");
  assert.equal(result.syntheticStreamHash, "42e1184e33de07c057147f799f5d354d0811b3483c032ba1720a306eff1ac1c1");
  assert.equal(result.scenarioHash, "eacd492eb4987aa6853286c85251b7d841d6aa3a6d07e05daae20b1d5979cce4");
});

test("is deterministic and conserves synthetic notional", async () => {
  const first = await runProtocolSimulation(DEFAULT_SIMULATION_INPUT);
  const second = await runProtocolSimulation({ ...DEFAULT_SIMULATION_INPUT });
  const changed = await runProtocolSimulation({ ...DEFAULT_SIMULATION_INPUT, seed: "PVTY-DEMO-2026-B" });
  assert.deepEqual(first, second);
  assert.notEqual(changed.syntheticStreamHash, first.syntheticStreamHash);
  assert.notEqual(changed.scenarioHash, first.scenarioHash);
  assert.equal(BigInt(first.passedAgreements) + BigInt(first.failedAgreements), BigInt(first.input.agreementCount));
  assert.equal(
    BigInt(first.simulatedPassingNominalUsdCents) + BigInt(first.simulatedFailingNominalUsdCents),
    BigInt(first.simulatedNominalUsdCents),
  );
});

test("rejects unbounded or ambiguous inputs", async () => {
  await assert.rejects(runProtocolSimulation({ ...DEFAULT_SIMULATION_INPUT, agreementCount: 500_001 }), /between 1 and 500000/i);
  await assert.rejects(runProtocolSimulation({ ...DEFAULT_SIMULATION_INPUT, averageNotionalUsdCents: 99 }), /between 100/i);
  await assert.rejects(runProtocolSimulation({ ...DEFAULT_SIMULATION_INPUT, seed: "x".repeat(65) }), /Seed must/i);
  await assert.rejects(runProtocolSimulation({ ...DEFAULT_SIMULATION_INPUT, extra: true }), /unsupported fields/i);
});

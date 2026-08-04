import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_SIMULATION_INPUT,
  runProtocolSimulation,
} from "../lib/protocol-simulator.ts";

test("reproduces the published $25 million synthetic scenario", async () => {
  const result = await runProtocolSimulation(DEFAULT_SIMULATION_INPUT);
  assert.equal(result.checksEvaluated, "1000000");
  assert.equal(result.passedAgreements, "139389");
  assert.equal(result.failedAgreements, "110611");
  assert.equal(result.latencyFailures, "41429");
  assert.equal(result.uptimeFailures, "40583");
  assert.equal(result.freshnessFailures, "49454");
  assert.equal(result.outputFailures, "1183");
  assert.equal(result.simulatedNominalUsdCents, "2500000000");
  assert.equal(result.actualFundsMovedUsdCents, "0");
  assert.equal(result.syntheticStreamHash, "936480cdeddf0c28eb4720b5930b5760979c4814a281d3d8965d2153de8dfece");
  assert.equal(result.scenarioHash, "cb6a56ae0165779ef325188d4230950c4defac868b5c564b5fe898ea1ddaf6db");
});

test("is deterministic and conserves synthetic notional", async () => {
  const first = await runProtocolSimulation(DEFAULT_SIMULATION_INPUT);
  const second = await runProtocolSimulation({ ...DEFAULT_SIMULATION_INPUT });
  const changed = await runProtocolSimulation({ ...DEFAULT_SIMULATION_INPUT, seed: "PACT-DEMO-2026-B" });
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

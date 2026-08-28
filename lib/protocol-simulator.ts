import { canonicalize, sha256Hex } from "./proof-engine.ts";

export const SIMULATOR_VERSION = "1.0.0";
export const SIMULATION_DOMAIN = "PVTY-LAYER/SYNTHETIC-STRESS/V1";
export const DEFAULT_SIMULATION_INPUT: SimulationInput = {
  agreementCount: 250_000,
  averageNotionalUsdCents: 10_000,
  seed: "PVTY-DEMO-2026",
};

export type SimulationInput = {
  agreementCount: number;
  averageNotionalUsdCents: number;
  seed: string;
};

export type SimulationProgress = {
  completed: number;
  total: number;
};

export type SimulationResult = {
  simulatorVersion: typeof SIMULATOR_VERSION;
  input: SimulationInput;
  criteria: {
    maxLatencyMs: 900;
    minUptimeBps: 9950;
    maxFreshnessSeconds: 120;
    requiredOutputMatch: true;
  };
  checksEvaluated: string;
  passedAgreements: string;
  failedAgreements: string;
  latencyFailures: string;
  uptimeFailures: string;
  freshnessFailures: string;
  outputFailures: string;
  simulatedNominalUsdCents: string;
  simulatedPassingNominalUsdCents: string;
  simulatedFailingNominalUsdCents: string;
  actualFundsMovedUsdCents: "0";
  syntheticStreamHash: string;
  scenarioHash: string;
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function boundedInteger(value: unknown, label: string, minimum: number, maximum: number) {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < minimum || value > maximum) {
    throw new Error(`${label} must be a whole number between ${minimum} and ${maximum}.`);
  }
  return value;
}

function normalizeInput(value: unknown): SimulationInput {
  if (!isPlainObject(value)) throw new Error("Simulation input must be an object.");
  const keys = Object.keys(value).sort();
  const expected = ["agreementCount", "averageNotionalUsdCents", "seed"].sort();
  if (keys.length !== expected.length || keys.some((key, index) => key !== expected[index])) {
    throw new Error("Simulation input contains missing or unsupported fields.");
  }
  if (typeof value.seed !== "string" || !/^[A-Za-z0-9._:-]{1,64}$/.test(value.seed)) {
    throw new Error("Seed must be 1–64 ASCII letters, numbers, dots, underscores, colons or hyphens.");
  }
  return {
    agreementCount: boundedInteger(value.agreementCount, "Agreement count", 1, 500_000),
    averageNotionalUsdCents: boundedInteger(value.averageNotionalUsdCents, "Average synthetic notional", 100, 100_000_000),
    seed: value.seed,
  };
}

function fnv1a(value: string) {
  let hash = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(value)) {
    hash ^= byte;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

function nextState(state: number) {
  return (Math.imul(1_664_525, state) + 1_013_904_223) >>> 0;
}

function writeUint32BigEndian(target: Uint8Array, offset: number, value: number) {
  target[offset] = value >>> 24;
  target[offset + 1] = value >>> 16;
  target[offset + 2] = value >>> 8;
  target[offset + 3] = value;
}

export async function runProtocolSimulation(
  value: SimulationInput,
  onProgress?: (progress: SimulationProgress) => void,
): Promise<SimulationResult> {
  const input = normalizeInput(value);
  const stream = new Uint8Array(input.agreementCount * 16);
  let state = fnv1a(input.seed);
  let passed = 0n;
  let latencyFailures = 0n;
  let uptimeFailures = 0n;
  let freshnessFailures = 0n;
  let outputFailures = 0n;

  for (let index = 0; index < input.agreementCount; index += 1) {
    const offset = index * 16;
    state = nextState(state);
    const latencyState = state;
    state = nextState(state);
    const uptimeState = state;
    state = nextState(state);
    const freshnessState = state;
    state = nextState(state);
    const outputState = state;
    writeUint32BigEndian(stream, offset, latencyState);
    writeUint32BigEndian(stream, offset + 4, uptimeState);
    writeUint32BigEndian(stream, offset + 8, freshnessState);
    writeUint32BigEndian(stream, offset + 12, outputState);

    const latencyPass = 400 + latencyState % 600 <= 900;
    const uptimePass = 9_940 + uptimeState % 61 >= 9_950;
    const freshnessPass = freshnessState % 151 <= 120;
    const outputPass = outputState % 10_000 < 9_950;
    if (!latencyPass) latencyFailures += 1n;
    if (!uptimePass) uptimeFailures += 1n;
    if (!freshnessPass) freshnessFailures += 1n;
    if (!outputPass) outputFailures += 1n;
    if (latencyPass && uptimePass && freshnessPass && outputPass) passed += 1n;

    if (onProgress && (index + 1) % 10_000 === 0 && index + 1 < input.agreementCount) {
      onProgress({ completed: index + 1, total: input.agreementCount });
      await new Promise<void>((resolve) => globalThis.setTimeout(resolve, 0));
    }
  }

  onProgress?.({ completed: input.agreementCount, total: input.agreementCount });
  const total = BigInt(input.agreementCount);
  const failed = total - passed;
  const averageNotional = BigInt(input.averageNotionalUsdCents);
  const simulatedNominal = total * averageNotional;
  const passingNominal = passed * averageNotional;
  const failingNominal = failed * averageNotional;
  if (passed + failed !== total || passingNominal + failingNominal !== simulatedNominal) {
    throw new Error("Simulation conservation invariant failed.");
  }

  const syntheticStreamHash = await sha256Hex(stream);
  const body = {
    simulatorVersion: SIMULATOR_VERSION,
    input,
    criteria: {
      maxLatencyMs: 900 as const,
      minUptimeBps: 9950 as const,
      maxFreshnessSeconds: 120 as const,
      requiredOutputMatch: true as const,
    },
    checksEvaluated: (total * 4n).toString(),
    passedAgreements: passed.toString(),
    failedAgreements: failed.toString(),
    latencyFailures: latencyFailures.toString(),
    uptimeFailures: uptimeFailures.toString(),
    freshnessFailures: freshnessFailures.toString(),
    outputFailures: outputFailures.toString(),
    simulatedNominalUsdCents: simulatedNominal.toString(),
    simulatedPassingNominalUsdCents: passingNominal.toString(),
    simulatedFailingNominalUsdCents: failingNominal.toString(),
    actualFundsMovedUsdCents: "0" as const,
    syntheticStreamHash,
  };

  return {
    ...body,
    scenarioHash: await sha256Hex(`${SIMULATION_DOMAIN}\n${canonicalize(body)}`),
  };
}

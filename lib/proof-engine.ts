import { verifyAsync as verifyEd25519Strict } from "@noble/ed25519";
import { address, getAddressEncoder } from "@solana/kit";

export const ENGINE_VERSION = "1.0.0";
export const RECEIPT_SCHEMA = "pactverity.assurance-receipt.v1";
export const SIGNATURE_DOMAIN = "PACTVERITY-RECEIPT-V1";
export const RECEIPT_HASH_DOMAIN = "PVTY-LAYER/VERIFICATION-RECEIPT/V1";

export type CheckStatus = "pass" | "fail" | "not_evaluated";

export type CheckResult = {
  key: "latency" | "uptime" | "freshness" | "output_hash";
  status: CheckStatus;
  operator: "lte" | "gte" | "eq";
  expected: number | string | null;
  actual: number | string | null;
};

export type AssuranceAgreement = {
  agreementId: string;
  serviceName: string;
  providerReference: string;
  buyerReference: string;
  criteria: {
    maxLatencyMs: number;
    minUptimeBps: number;
    maxFreshnessSeconds: number;
    expectedOutputSha256: string;
  };
};

export type AssuranceEvidence = {
  measuredLatencyMs: number;
  uptimeBps: number;
  freshnessSeconds: number;
  observedOutputSha256: string;
  observedAt: string;
};

export type ReceiptPayload = {
  schema: typeof RECEIPT_SCHEMA;
  engineVersion: typeof ENGINE_VERSION;
  issuedAt: string;
  agreement: AssuranceAgreement;
  evidence: AssuranceEvidence;
  checks: CheckResult[];
  outcome: "pass" | "fail";
};

export type WalletReceiptSignature = {
  algorithm: "Ed25519";
  chain: "solana";
  address: string;
  message: string;
  signatureBase64: string;
};

export type AssuranceReceipt = ReceiptPayload & {
  payloadHash: string;
  walletSignature?: WalletReceiptSignature;
};

export type CreateReceiptInput = {
  agreementId: string;
  serviceName: string;
  providerReference: string;
  buyerReference?: string;
  issuedAt?: string;
  criteria: AssuranceAgreement["criteria"];
  evidence: AssuranceEvidence;
};

export type ReceiptVerification = {
  valid: boolean;
  errors: string[];
  receipt: AssuranceReceipt | null;
  signatureStatus: "unsigned" | "valid" | "invalid";
};

export class ProofInputError extends Error {}

const CREATE_INPUT_KEYS = [
  "agreementId",
  "serviceName",
  "providerReference",
  "buyerReference",
  "issuedAt",
  "criteria",
  "evidence",
] as const;

const HASH_PATTERN = /^[0-9a-f]{64}$/;
const CANONICAL_UTC_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const addressEncoder = getAddressEncoder();

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function assertExactKeys(value: Record<string, unknown>, allowed: string[], label: string) {
  const actual = Object.keys(value).sort();
  const expected = [...allowed].sort();
  if (actual.length !== expected.length || actual.some((key, index) => key !== expected[index])) {
    throw new ProofInputError(`${label} contains missing or unsupported fields.`);
  }
}

function normalizeText(value: unknown, label: string, maxLength: number, allowEmpty = false) {
  if (typeof value !== "string") throw new ProofInputError(`${label} must be text.`);
  const normalized = value.normalize("NFC").trim();
  if (!allowEmpty && normalized.length === 0) throw new ProofInputError(`${label} is required.`);
  if (normalized.length > maxLength) throw new ProofInputError(`${label} is too long.`);
  if (/[\u0000-\u001f\u007f]/.test(normalized)) throw new ProofInputError(`${label} must be a single clean text value.`);
  return normalized;
}

function normalizeOpaqueText(value: unknown, label: string, maxLength: number) {
  if (typeof value !== "string" || value.length === 0 || value.length > maxLength) {
    throw new ProofInputError(`${label} is invalid.`);
  }
  return value;
}

function normalizeInteger(value: unknown, label: string, minimum: number, maximum: number) {
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new ProofInputError(`${label} must be a whole number.`);
  }
  if (value < minimum || value > maximum) {
    throw new ProofInputError(`${label} must be between ${minimum} and ${maximum}.`);
  }
  return value;
}

function normalizeHash(value: unknown, label: string, allowEmpty = false) {
  if (typeof value !== "string") throw new ProofInputError(`${label} must be text.`);
  const normalized = value.trim().toLowerCase();
  if (allowEmpty && normalized.length === 0) return "";
  if (!HASH_PATTERN.test(normalized)) throw new ProofInputError(`${label} must be a 64-character SHA-256 hexadecimal digest.`);
  return normalized;
}

function normalizeIsoTime(value: unknown, label: string) {
  if (typeof value !== "string" || !CANONICAL_UTC_TIMESTAMP.test(value)) {
    throw new ProofInputError(`${label} must use canonical UTC format YYYY-MM-DDTHH:mm:ss.sssZ.`);
  }
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== value) {
    throw new ProofInputError(`${label} must be a valid canonical UTC timestamp.`);
  }
  return value;
}

function normalizeAgreement(value: unknown): AssuranceAgreement {
  if (!isPlainObject(value)) throw new ProofInputError("Agreement must be an object.");
  assertExactKeys(value, ["agreementId", "serviceName", "providerReference", "buyerReference", "criteria"], "Agreement");
  const agreementId = normalizeText(value.agreementId, "Agreement ID", 64);
  if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{0,63}$/.test(agreementId)) {
    throw new ProofInputError("Agreement ID may use letters, numbers, dots, underscores, colons and hyphens.");
  }
  if (!isPlainObject(value.criteria)) throw new ProofInputError("Agreement criteria must be an object.");
  assertExactKeys(value.criteria, ["maxLatencyMs", "minUptimeBps", "maxFreshnessSeconds", "expectedOutputSha256"], "Agreement criteria");
  return {
    agreementId,
    serviceName: normalizeText(value.serviceName, "Service name", 120),
    providerReference: normalizeText(value.providerReference, "Provider reference", 120),
    buyerReference: normalizeText(value.buyerReference, "Buyer reference", 120, true),
    criteria: {
      maxLatencyMs: normalizeInteger(value.criteria.maxLatencyMs, "Maximum latency", 1, 10_000_000),
      minUptimeBps: normalizeInteger(value.criteria.minUptimeBps, "Minimum uptime", 0, 10_000),
      maxFreshnessSeconds: normalizeInteger(value.criteria.maxFreshnessSeconds, "Maximum freshness", 0, 31_536_000),
      expectedOutputSha256: normalizeHash(value.criteria.expectedOutputSha256, "Expected output hash", true),
    },
  };
}

function normalizeEvidence(value: unknown): AssuranceEvidence {
  if (!isPlainObject(value)) throw new ProofInputError("Evidence must be an object.");
  assertExactKeys(value, ["measuredLatencyMs", "uptimeBps", "freshnessSeconds", "observedOutputSha256", "observedAt"], "Evidence");
  return {
    measuredLatencyMs: normalizeInteger(value.measuredLatencyMs, "Measured latency", 0, 10_000_000),
    uptimeBps: normalizeInteger(value.uptimeBps, "Measured uptime", 0, 10_000),
    freshnessSeconds: normalizeInteger(value.freshnessSeconds, "Measured freshness", 0, 31_536_000),
    observedOutputSha256: normalizeHash(value.observedOutputSha256, "Observed output hash", true),
    observedAt: normalizeIsoTime(value.observedAt, "Evidence time"),
  };
}

function evaluateChecks(agreement: AssuranceAgreement, evidence: AssuranceEvidence): CheckResult[] {
  const checks: CheckResult[] = [
    {
      key: "latency",
      status: evidence.measuredLatencyMs <= agreement.criteria.maxLatencyMs ? "pass" : "fail",
      operator: "lte",
      expected: agreement.criteria.maxLatencyMs,
      actual: evidence.measuredLatencyMs,
    },
    {
      key: "uptime",
      status: evidence.uptimeBps >= agreement.criteria.minUptimeBps ? "pass" : "fail",
      operator: "gte",
      expected: agreement.criteria.minUptimeBps,
      actual: evidence.uptimeBps,
    },
    {
      key: "freshness",
      status: evidence.freshnessSeconds <= agreement.criteria.maxFreshnessSeconds ? "pass" : "fail",
      operator: "lte",
      expected: agreement.criteria.maxFreshnessSeconds,
      actual: evidence.freshnessSeconds,
    },
  ];
  const expectedHash = agreement.criteria.expectedOutputSha256;
  checks.push({
    key: "output_hash",
    status: expectedHash.length === 0
      ? "not_evaluated"
      : evidence.observedOutputSha256 === expectedHash
        ? "pass"
        : "fail",
    operator: "eq",
    expected: expectedHash || null,
    actual: evidence.observedOutputSha256 || null,
  });
  return checks;
}

function normalizeRecordedChecks(value: unknown): CheckResult[] {
  if (!Array.isArray(value) || value.length !== 4) {
    throw new ProofInputError("Recorded checks must contain exactly four ordered results.");
  }
  const definitions: Array<{ key: CheckResult["key"]; operator: CheckResult["operator"] }> = [
    { key: "latency", operator: "lte" },
    { key: "uptime", operator: "gte" },
    { key: "freshness", operator: "lte" },
    { key: "output_hash", operator: "eq" },
  ];
  return value.map((candidate, index) => {
    if (!isPlainObject(candidate)) throw new ProofInputError(`Recorded check ${index + 1} must be an object.`);
    assertExactKeys(candidate, ["key", "status", "operator", "expected", "actual"], `Recorded check ${index + 1}`);
    const definition = definitions[index];
    if (candidate.key !== definition.key || candidate.operator !== definition.operator) {
      throw new ProofInputError("Recorded checks use an unsupported key, order or operator.");
    }
    if (candidate.status !== "pass" && candidate.status !== "fail" && candidate.status !== "not_evaluated") {
      throw new ProofInputError("Recorded check status is not supported.");
    }
    let expected: CheckResult["expected"];
    let actual: CheckResult["actual"];
    if (definition.key === "latency") {
      expected = normalizeInteger(candidate.expected, "Recorded latency rule", 1, 10_000_000);
      actual = normalizeInteger(candidate.actual, "Recorded latency value", 0, 10_000_000);
    } else if (definition.key === "uptime") {
      expected = normalizeInteger(candidate.expected, "Recorded uptime rule", 0, 10_000);
      actual = normalizeInteger(candidate.actual, "Recorded uptime value", 0, 10_000);
    } else if (definition.key === "freshness") {
      expected = normalizeInteger(candidate.expected, "Recorded freshness rule", 0, 31_536_000);
      actual = normalizeInteger(candidate.actual, "Recorded freshness value", 0, 31_536_000);
    } else {
      expected = candidate.expected === null ? null : normalizeHash(candidate.expected, "Recorded expected output hash");
      actual = candidate.actual === null ? null : normalizeHash(candidate.actual, "Recorded observed output hash");
    }
    return {
      key: definition.key,
      status: candidate.status,
      operator: definition.operator,
      expected,
      actual,
    };
  });
}

function createPayload(input: CreateReceiptInput): ReceiptPayload {
  const agreement = normalizeAgreement({
    agreementId: input.agreementId,
    serviceName: input.serviceName,
    providerReference: input.providerReference,
    buyerReference: input.buyerReference ?? "",
    criteria: input.criteria,
  });
  const evidence = normalizeEvidence(input.evidence);
  const checks = evaluateChecks(agreement, evidence);
  const issuedAt = normalizeIsoTime(input.issuedAt ?? new Date().toISOString(), "Receipt issue time");
  if (evidence.observedAt > issuedAt) throw new ProofInputError("Evidence time cannot be later than the receipt issue time.");
  return {
    schema: RECEIPT_SCHEMA,
    engineVersion: ENGINE_VERSION,
    issuedAt,
    agreement,
    evidence,
    checks,
    outcome: checks.some((check) => check.status === "fail") ? "fail" : "pass",
  };
}

export function canonicalize(value: unknown): string {
  if (value === null || typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value)) throw new ProofInputError("Canonical receipt numbers must be safe integers.");
    return String(value);
  }
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(",")}]`;
  if (isPlainObject(value)) {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalize(value[key])}`).join(",")}}`;
  }
  throw new ProofInputError("Unsupported value in canonical receipt payload.");
}

export async function sha256Hex(value: string | Uint8Array) {
  const bytes = typeof value === "string" ? new TextEncoder().encode(value) : value;
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function createReceipt(input: CreateReceiptInput): Promise<AssuranceReceipt> {
  const payload = createPayload(input);
  return { ...payload, payloadHash: await sha256Hex(`${RECEIPT_HASH_DOMAIN}\n${canonicalize(payload)}`) };
}

export async function createReceiptFromUnknown(value: unknown): Promise<AssuranceReceipt> {
  if (!isPlainObject(value)) throw new ProofInputError("Receipt request must be a JSON object.");
  const required = ["agreementId", "serviceName", "providerReference", "issuedAt", "criteria", "evidence"];
  if (required.some((key) => !(key in value)) || Object.keys(value).some((key) => !CREATE_INPUT_KEYS.includes(key as typeof CREATE_INPUT_KEYS[number]))) {
    throw new ProofInputError("Receipt request contains missing or unsupported fields.");
  }
  const agreement = normalizeAgreement({
    agreementId: value.agreementId,
    serviceName: value.serviceName,
    providerReference: value.providerReference,
    buyerReference: value.buyerReference ?? "",
    criteria: value.criteria,
  });
  const evidence = normalizeEvidence(value.evidence);
  return createReceipt({
    ...agreement,
    evidence,
    issuedAt: normalizeIsoTime(value.issuedAt, "Receipt issue time"),
  });
}

export function receiptSigningMessage(payloadHash: string) {
  const normalized = normalizeHash(payloadHash, "Receipt payload hash");
  return `${SIGNATURE_DOMAIN}\n${normalized}`;
}

export function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  for (let index = 0; index < bytes.length; index += 1) binary += String.fromCharCode(bytes[index]);
  return btoa(binary);
}

function base64ToBytes(value: string) {
  if (value.length > 256 || !/^[A-Za-z0-9+/]+={0,2}$/.test(value)) throw new ProofInputError("Wallet signature is not valid base64.");
  let binary = "";
  try {
    binary = atob(value);
  } catch {
    throw new ProofInputError("Wallet signature is not valid base64.");
  }
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  if (bytes.length !== 64) throw new ProofInputError("Wallet signature must contain 64 bytes.");
  return bytes;
}

function normalizeSolanaAddress(value: string) {
  try {
    return String(address(value));
  } catch {
    throw new ProofInputError("Wallet address is not a valid Solana address.");
  }
}

export async function attachWalletSignature(
  receipt: AssuranceReceipt,
  walletAddress: string,
  signature: Uint8Array,
): Promise<AssuranceReceipt> {
  const current = await verifyReceipt(receipt);
  if (!current.valid || !current.receipt || current.signatureStatus !== "unsigned") {
    throw new ProofInputError("Only a valid unsigned receipt can receive a wallet signature.");
  }
  const normalizedAddress = normalizeSolanaAddress(walletAddress);
  if (signature.length !== 64) throw new ProofInputError("Wallet signature must contain 64 bytes.");
  return {
    ...current.receipt,
    walletSignature: {
      algorithm: "Ed25519",
      chain: "solana",
      address: normalizedAddress,
      message: receiptSigningMessage(receipt.payloadHash),
      signatureBase64: bytesToBase64(signature),
    },
  };
}

function extractPayload(value: Record<string, unknown>): ReceiptPayload {
  const agreement = normalizeAgreement(value.agreement);
  const evidence = normalizeEvidence(value.evidence);
  const issuedAt = normalizeIsoTime(value.issuedAt, "Receipt issue time");
  if (evidence.observedAt > issuedAt) throw new ProofInputError("Evidence time cannot be later than the receipt issue time.");
  const checks = evaluateChecks(agreement, evidence);
  return {
    schema: RECEIPT_SCHEMA,
    engineVersion: ENGINE_VERSION,
    issuedAt,
    agreement,
    evidence,
    checks,
    outcome: checks.some((check) => check.status === "fail") ? "fail" : "pass",
  };
}

async function verifySignature(signature: WalletReceiptSignature, payloadHash: string) {
  if (signature.algorithm !== "Ed25519" || signature.chain !== "solana") return false;
  if (signature.message !== receiptSigningMessage(payloadHash)) return false;
  const signatureBytes = base64ToBytes(signature.signatureBase64);
  const publicKeyBytes = addressEncoder.encode(address(normalizeSolanaAddress(signature.address)));
  try {
    return await verifyEd25519Strict(
      signatureBytes,
      new TextEncoder().encode(signature.message),
      publicKeyBytes,
      { zip215: false },
    );
  } catch {
    return false;
  }
}

export async function verifyReceipt(value: unknown): Promise<ReceiptVerification> {
  const errors: string[] = [];
  let receipt: AssuranceReceipt | null = null;
  let signatureStatus: ReceiptVerification["signatureStatus"] = "unsigned";
  try {
    if (!isPlainObject(value)) throw new ProofInputError("Receipt must be a JSON object.");
    const hasSignature = value.walletSignature !== undefined;
    assertExactKeys(
      value,
      ["schema", "engineVersion", "issuedAt", "agreement", "evidence", "checks", "outcome", "payloadHash", ...(hasSignature ? ["walletSignature"] : [])],
      "Receipt",
    );
    if (value.schema !== RECEIPT_SCHEMA) throw new ProofInputError("Receipt schema is not supported.");
    if (value.engineVersion !== ENGINE_VERSION) throw new ProofInputError("Receipt engine version is not supported.");
    const recordedChecks = normalizeRecordedChecks(value.checks);
    const payload = extractPayload(value);
    if (canonicalize(recordedChecks) !== canonicalize(payload.checks)) errors.push("Recorded checks do not match the deterministic rules.");
    if (value.outcome !== payload.outcome) errors.push("Recorded outcome does not match the deterministic checks.");
    const expectedHash = await sha256Hex(`${RECEIPT_HASH_DOMAIN}\n${canonicalize(payload)}`);
    let payloadHash = "";
    try {
      payloadHash = normalizeHash(value.payloadHash, "Receipt payload hash");
      if (payloadHash !== expectedHash) errors.push("Receipt payload hash does not match its contents.");
    } catch (error) {
      if (error instanceof ProofInputError) errors.push(error.message);
      else throw error;
    }
    let walletSignature: WalletReceiptSignature | undefined;
    if (hasSignature) {
      signatureStatus = "invalid";
      if (!isPlainObject(value.walletSignature)) {
        errors.push("Wallet signature must be an object.");
      } else {
        try {
          assertExactKeys(value.walletSignature, ["algorithm", "chain", "address", "message", "signatureBase64"], "Wallet signature");
          walletSignature = {
            algorithm: value.walletSignature.algorithm as "Ed25519",
            chain: value.walletSignature.chain as "solana",
            address: normalizeText(value.walletSignature.address, "Wallet address", 44),
            message: normalizeOpaqueText(value.walletSignature.message, "Wallet signature message", 160),
            signatureBase64: normalizeText(value.walletSignature.signatureBase64, "Wallet signature", 128),
          };
          if (payloadHash && await verifySignature(walletSignature, payloadHash)) {
            signatureStatus = "valid";
          } else {
            errors.push("Solana wallet signature is invalid.");
          }
        } catch (error) {
          if (error instanceof ProofInputError) errors.push(error.message);
          else throw error;
        }
      }
    }
    receipt = {
      ...payload,
      payloadHash: expectedHash,
      ...(walletSignature ? { walletSignature } : {}),
    };
  } catch (error) {
    if (error instanceof ProofInputError) errors.push(error.message);
    else throw error;
  }
  if (errors.length > 0) receipt = null;
  return { valid: errors.length === 0, errors, receipt, signatureStatus };
}

export async function verifyReceiptJson(json: string) {
  if (json.length > 100_000) {
    return { valid: false, errors: ["Receipt JSON exceeds the 100 KB limit."], receipt: null, signatureStatus: "unsigned" } satisfies ReceiptVerification;
  }
  let value: unknown;
  try {
    value = JSON.parse(json) as unknown;
  } catch {
    return { valid: false, errors: ["Receipt is not valid JSON."], receipt: null, signatureStatus: "unsigned" } satisfies ReceiptVerification;
  }
  try {
    return await verifyReceipt(value);
  } catch {
    return { valid: false, errors: ["Receipt verification could not be completed."], receipt: null, signatureStatus: "unsigned" } satisfies ReceiptVerification;
  }
}

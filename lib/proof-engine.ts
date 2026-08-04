import { address, getPublicKeyFromAddress } from "@solana/kit";

export const ENGINE_VERSION = "1.0.0";
export const RECEIPT_SCHEMA = "pactlayer.assurance-receipt.v1";
export const SIGNATURE_DOMAIN = "PACTLAYER-RECEIPT-V1";
export const RECEIPT_HASH_DOMAIN = "PACT-LAYER/VERIFICATION-RECEIPT/V1";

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

const HASH_PATTERN = /^[0-9a-f]{64}$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function assertExactKeys(value: Record<string, unknown>, allowed: string[], label: string) {
  const actual = Object.keys(value).sort();
  const expected = [...allowed].sort();
  if (actual.length !== expected.length || actual.some((key, index) => key !== expected[index])) {
    throw new Error(`${label} contains missing or unsupported fields.`);
  }
}

function normalizeText(value: unknown, label: string, maxLength: number, allowEmpty = false) {
  if (typeof value !== "string") throw new Error(`${label} must be text.`);
  const normalized = value.normalize("NFC").trim();
  if (!allowEmpty && normalized.length === 0) throw new Error(`${label} is required.`);
  if (normalized.length > maxLength) throw new Error(`${label} is too long.`);
  if (/[\u0000-\u001f\u007f]/.test(normalized)) throw new Error(`${label} must be a single clean text value.`);
  return normalized;
}

function normalizeOpaqueText(value: unknown, label: string, maxLength: number) {
  if (typeof value !== "string" || value.length === 0 || value.length > maxLength) {
    throw new Error(`${label} is invalid.`);
  }
  return value;
}

function normalizeInteger(value: unknown, label: string, minimum: number, maximum: number) {
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new Error(`${label} must be a whole number.`);
  }
  if (value < minimum || value > maximum) {
    throw new Error(`${label} must be between ${minimum} and ${maximum}.`);
  }
  return value;
}

function normalizeHash(value: unknown, label: string, allowEmpty = false) {
  if (typeof value !== "string") throw new Error(`${label} must be text.`);
  const normalized = value.trim().toLowerCase();
  if (allowEmpty && normalized.length === 0) return "";
  if (!HASH_PATTERN.test(normalized)) throw new Error(`${label} must be a 64-character SHA-256 hexadecimal digest.`);
  return normalized;
}

function normalizeIsoTime(value: unknown, label: string) {
  if (typeof value !== "string" || value.length > 64) throw new Error(`${label} must be an ISO timestamp.`);
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime())) throw new Error(`${label} must be a valid timestamp.`);
  return parsed.toISOString();
}

function normalizeAgreement(value: unknown): AssuranceAgreement {
  if (!isPlainObject(value)) throw new Error("Agreement must be an object.");
  assertExactKeys(value, ["agreementId", "serviceName", "providerReference", "buyerReference", "criteria"], "Agreement");
  const agreementId = normalizeText(value.agreementId, "Agreement ID", 64);
  if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{0,63}$/.test(agreementId)) {
    throw new Error("Agreement ID may use letters, numbers, dots, underscores, colons and hyphens.");
  }
  if (!isPlainObject(value.criteria)) throw new Error("Agreement criteria must be an object.");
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
  if (!isPlainObject(value)) throw new Error("Evidence must be an object.");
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
  return {
    schema: RECEIPT_SCHEMA,
    engineVersion: ENGINE_VERSION,
    issuedAt: normalizeIsoTime(input.issuedAt ?? new Date().toISOString(), "Receipt issue time"),
    agreement,
    evidence,
    checks,
    outcome: checks.some((check) => check.status === "fail") ? "fail" : "pass",
  };
}

export function canonicalize(value: unknown): string {
  if (value === null || typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value)) throw new Error("Canonical receipt numbers must be safe integers.");
    return String(value);
  }
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(",")}]`;
  if (isPlainObject(value)) {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalize(value[key])}`).join(",")}}`;
  }
  throw new Error("Unsupported value in canonical receipt payload.");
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
  if (value.length > 256 || !/^[A-Za-z0-9+/]+={0,2}$/.test(value)) throw new Error("Wallet signature is not valid base64.");
  const binary = atob(value);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  if (bytes.length !== 64) throw new Error("Wallet signature must contain 64 bytes.");
  return bytes;
}

export function attachWalletSignature(
  receipt: AssuranceReceipt,
  walletAddress: string,
  signature: Uint8Array,
): AssuranceReceipt {
  address(walletAddress);
  if (signature.length !== 64) throw new Error("Wallet signature must contain 64 bytes.");
  return {
    ...receipt,
    walletSignature: {
      algorithm: "Ed25519",
      chain: "solana",
      address: walletAddress,
      message: receiptSigningMessage(receipt.payloadHash),
      signatureBase64: bytesToBase64(signature),
    },
  };
}

function extractPayload(value: Record<string, unknown>): ReceiptPayload {
  const agreement = normalizeAgreement(value.agreement);
  const evidence = normalizeEvidence(value.evidence);
  const checks = evaluateChecks(agreement, evidence);
  return {
    schema: RECEIPT_SCHEMA,
    engineVersion: ENGINE_VERSION,
    issuedAt: normalizeIsoTime(value.issuedAt, "Receipt issue time"),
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
  const publicKey = await getPublicKeyFromAddress(address(signature.address));
  return crypto.subtle.verify(
    "Ed25519",
    publicKey,
    signatureBytes,
    new TextEncoder().encode(signature.message),
  );
}

export async function verifyReceipt(value: unknown): Promise<ReceiptVerification> {
  const errors: string[] = [];
  let receipt: AssuranceReceipt | null = null;
  let signatureStatus: ReceiptVerification["signatureStatus"] = "unsigned";
  try {
    if (!isPlainObject(value)) throw new Error("Receipt must be a JSON object.");
    const hasSignature = value.walletSignature !== undefined;
    assertExactKeys(
      value,
      ["schema", "engineVersion", "issuedAt", "agreement", "evidence", "checks", "outcome", "payloadHash", ...(hasSignature ? ["walletSignature"] : [])],
      "Receipt",
    );
    if (value.schema !== RECEIPT_SCHEMA) throw new Error("Receipt schema is not supported.");
    if (value.engineVersion !== ENGINE_VERSION) throw new Error("Receipt engine version is not supported.");
    const payload = extractPayload(value);
    if (canonicalize(value.checks) !== canonicalize(payload.checks)) errors.push("Recorded checks do not match the deterministic rules.");
    if (value.outcome !== payload.outcome) errors.push("Recorded outcome does not match the deterministic checks.");
    const expectedHash = await sha256Hex(`${RECEIPT_HASH_DOMAIN}\n${canonicalize(payload)}`);
    let payloadHash = "";
    try {
      payloadHash = normalizeHash(value.payloadHash, "Receipt payload hash");
      if (payloadHash !== expectedHash) errors.push("Receipt payload hash does not match its contents.");
    } catch (error) {
      errors.push(error instanceof Error ? error.message : "Receipt payload hash is invalid.");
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
          errors.push(error instanceof Error ? error.message : "Solana wallet signature is invalid.");
        }
      }
    }
    receipt = {
      ...payload,
      payloadHash: expectedHash,
      ...(walletSignature ? { walletSignature } : {}),
    };
  } catch (error) {
    errors.push(error instanceof Error ? error.message : "Receipt verification failed.");
  }
  return { valid: errors.length === 0, errors, receipt, signatureStatus };
}

export async function verifyReceiptJson(json: string) {
  if (json.length > 100_000) {
    return { valid: false, errors: ["Receipt JSON exceeds the 100 KB limit."], receipt: null, signatureStatus: "unsigned" } satisfies ReceiptVerification;
  }
  try {
    return await verifyReceipt(JSON.parse(json) as unknown);
  } catch {
    return { valid: false, errors: ["Receipt is not valid JSON."], receipt: null, signatureStatus: "unsigned" } satisfies ReceiptVerification;
  }
}

import assert from "node:assert/strict";
import test from "node:test";
import { getAddressFromPublicKey } from "@solana/kit";
import {
  attachWalletSignature,
  createReceipt,
  receiptSigningMessage,
  verifyReceipt,
  verifyReceiptJson,
} from "../lib/proof-engine.ts";

const passingInput = {
  agreementId: "JOB-API-2048",
  serviceName: "Fresh pricing API response",
  providerReference: "provider.example",
  buyerReference: "buyer-agent-17",
  issuedAt: "2026-08-04T12:00:00.000Z",
  criteria: {
    maxLatencyMs: 900,
    minUptimeBps: 9950,
    maxFreshnessSeconds: 120,
    expectedOutputSha256: "d8e8fca2dc0f896fd7cb4cb0031ba249",
  },
  evidence: {
    measuredLatencyMs: 620,
    uptimeBps: 9982,
    freshnessSeconds: 44,
    observedOutputSha256: "d8e8fca2dc0f896fd7cb4cb0031ba249",
    observedAt: "2026-08-04T11:59:58.000Z",
  },
};

// Expand the shortened fixture into a valid SHA-256 digest without obscuring the test values.
passingInput.criteria.expectedOutputSha256 = passingInput.criteria.expectedOutputSha256.padEnd(64, "0");
passingInput.evidence.observedOutputSha256 = passingInput.evidence.observedOutputSha256.padEnd(64, "0");

test("creates a deterministic passing receipt", async () => {
  const first = await createReceipt(passingInput);
  const second = await createReceipt(passingInput);
  assert.equal(first.outcome, "pass");
  assert.equal(first.payloadHash, second.payloadHash);
  assert.match(first.payloadHash, /^[0-9a-f]{64}$/);
  assert.deepEqual(first.checks.map((check) => check.status), ["pass", "pass", "pass", "pass"]);
  const verified = await verifyReceipt(first);
  assert.equal(verified.valid, true);
  assert.equal(verified.signatureStatus, "unsigned");
});

test("fails breached criteria and detects receipt tampering", async () => {
  const receipt = await createReceipt({
    ...passingInput,
    evidence: { ...passingInput.evidence, measuredLatencyMs: 1200 },
  });
  assert.equal(receipt.outcome, "fail");
  assert.equal(receipt.checks[0].status, "fail");

  const tampered = structuredClone(receipt);
  tampered.evidence.measuredLatencyMs = 300;
  const verified = await verifyReceipt(tampered);
  assert.equal(verified.valid, false);
  assert.ok(verified.errors.some((error) => /hash|checks|outcome/i.test(error)));
});

test("verifies an Ed25519 signature from a Solana-format address", async () => {
  const receipt = await createReceipt(passingInput);
  const keys = await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"]);
  const walletAddress = await getAddressFromPublicKey(keys.publicKey);
  const signature = new Uint8Array(await crypto.subtle.sign(
    "Ed25519",
    keys.privateKey,
    new TextEncoder().encode(receiptSigningMessage(receipt.payloadHash)),
  ));
  const signed = await attachWalletSignature(receipt, walletAddress, signature);
  const verified = await verifyReceipt(signed);
  assert.equal(verified.valid, true);
  assert.equal(verified.signatureStatus, "valid");

  const forged = structuredClone(signed);
  const forgedBytes = Buffer.from(forged.walletSignature.signatureBase64, "base64");
  forgedBytes[0] ^= 1;
  forged.walletSignature.signatureBase64 = forgedBytes.toString("base64");
  const forgedResult = await verifyReceipt(forged);
  assert.equal(forgedResult.valid, false);
  assert.equal(forgedResult.signatureStatus, "invalid");

  const malformed = structuredClone(signed);
  malformed.walletSignature.signatureBase64 = "A";
  const malformedResult = await verifyReceipt(malformed);
  assert.equal(malformedResult.valid, false);
  assert.equal(malformedResult.signatureStatus, "invalid");
  assert.match(malformedResult.errors.join(" "), /base64/i);

  const lowOrder = {
    ...receipt,
    walletSignature: {
      algorithm: "Ed25519",
      chain: "solana",
      address: "11111111111111111111111111111111",
      message: receiptSigningMessage(receipt.payloadHash),
      signatureBase64: Buffer.alloc(64).toString("base64"),
    },
  };
  const lowOrderResult = await verifyReceipt(lowOrder);
  assert.equal(lowOrderResult.valid, false);
  assert.equal(lowOrderResult.signatureStatus, "invalid");
  assert.equal(lowOrderResult.receipt, null);
});

test("rejects non-canonical timestamps and deeply structured check values", async () => {
  await assert.rejects(
    createReceipt({ ...passingInput, issuedAt: "2026-08-04 12:00:00Z" }),
    /canonical UTC format/i,
  );
  const receipt = await createReceipt(passingInput);
  const nested = structuredClone(receipt);
  nested.checks[0].expected = { nested: { value: 900 } };
  const result = await verifyReceipt(nested);
  assert.equal(result.valid, false);
  assert.equal(result.receipt, null);
  assert.match(result.errors.join(" "), /whole number/i);
});

test("rejects malformed, oversized and unsupported receipts", async () => {
  assert.equal((await verifyReceiptJson("not-json")).valid, false);
  assert.equal((await verifyReceiptJson("x".repeat(100_001))).valid, false);
  const receipt = await createReceipt(passingInput);
  const unsupported = { ...receipt, surprise: true };
  const result = await verifyReceipt(unsupported);
  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /unsupported fields/i);
});

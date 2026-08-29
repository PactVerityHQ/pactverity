import assert from "node:assert/strict";
import test from "node:test";
import { PactVerityApiError, PactVerityClient } from "../sdk/javascript/index.mjs";

test("reference client creates and verifies receipts through the documented routes", async () => {
  const calls = [];
  const client = new PactVerityClient({
    baseUrl: "https://example.test/",
    fetchImpl: async (url, options) => {
      calls.push({ url, options });
      const isVerify = url.endsWith("/verify");
      return new Response(JSON.stringify(isVerify ? { ok: true } : { receipt: { digest: "sha256:test" } }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    },
  });
  const created = await client.createReceipt({ agreementId: "test" });
  const verified = await client.verifyReceipt(created.receipt);
  assert.equal(created.receipt.digest, "sha256:test");
  assert.equal(verified.ok, true);
  assert.deepEqual(calls.map((call) => call.url), [
    "https://example.test/api/v1/receipts",
    "https://example.test/api/v1/receipts/verify",
  ]);
});

test("reference client exposes HTTP status and response body", async () => {
  const client = new PactVerityClient({
    fetchImpl: async () => new Response(JSON.stringify({ error: "invalid" }), { status: 400 }),
  });
  await assert.rejects(() => client.createReceipt({}), (error) => {
    assert.ok(error instanceof PactVerityApiError);
    assert.equal(error.status, 400);
    assert.deepEqual(error.body, { error: "invalid" });
    return true;
  });
});

test("reference client publishes and fetches privacy-minimised public receipts", async () => {
  const digest = "a".repeat(64);
  const calls = [];
  const client = new PactVerityClient({
    baseUrl: "https://example.test/",
    fetchImpl: async (url, options) => {
      calls.push({ url, options });
      return new Response(JSON.stringify({ digest, outcome: "pass" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    },
  });
  await client.publishReceipt({ digest });
  const summary = await client.getPublicReceipt(digest);
  assert.equal(summary.digest, digest);
  assert.deepEqual(calls.map((call) => [call.url, call.options?.method]), [
    ["https://example.test/api/v1/public-receipts", "POST"],
    [`https://example.test/api/v1/public-receipts/${digest}`, "GET"],
  ]);
});

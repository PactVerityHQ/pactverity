#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";

const baseUrl = (process.env.PACTVERITY_BASE_URL || "https://pactverity.com").replace(/\/$/, "");

async function api(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: options.body ? { "content-type": "application/json" } : undefined,
  });
  const body = await response.json();
  if (!response.ok) throw new Error(`PactVerity API returned HTTP ${response.status}: ${JSON.stringify(body)}`);
  return body;
}

function result(body) {
  return { content: [{ type: "text", text: JSON.stringify(body, null, 2) }], structuredContent: body };
}

const server = new McpServer({ name: "pactverity-receipts", version: "0.1.0" });

server.registerTool("pactverity_health", {
  description: "Run the PactVerity known-answer health check. This is not an uptime, adoption or independent-audit result.",
}, async () => result(await api("/api/v1/health")));

server.registerTool("pactverity_create_receipt", {
  description: "Create a deterministic PactVerity receipt from explicit caller-supplied terms and evidence.",
  inputSchema: z.object({ input: z.record(z.string(), z.unknown()) }),
}, async ({ input }) => result(await api("/api/v1/receipts", { method: "POST", body: JSON.stringify(input) })));

server.registerTool("pactverity_verify_receipt", {
  description: "Recompute and verify a complete PactVerity receipt. Validity does not prove that underlying measurements were independently true.",
  inputSchema: z.object({ receipt: z.record(z.string(), z.unknown()) }),
}, async ({ receipt }) => result(await api("/api/v1/receipts/verify", { method: "POST", body: JSON.stringify(receipt) })));

server.registerTool("pactverity_public_receipt", {
  description: "Fetch a privacy-minimised public receipt summary by SHA-256 digest.",
  inputSchema: z.object({ digest: z.string().regex(/^[a-f0-9]{64}$/i) }),
}, async ({ digest }) => result(await api(`/api/v1/public-receipts/${digest.toLowerCase()}`)));

await server.connect(new StdioServerTransport());

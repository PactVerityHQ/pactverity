import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const transport = new StdioClientTransport({
  command: process.execPath,
  args: [fileURLToPath(new URL("./server.mjs", import.meta.url))],
});
const client = new Client({ name: "pactverity-mcp-smoke-test", version: "0.1.0" });

try {
  await client.connect(transport);
  const listed = await client.listTools();
  assert.deepEqual(listed.tools.map((tool) => tool.name).sort(), [
    "pactverity_create_receipt",
    "pactverity_health",
    "pactverity_public_receipt",
    "pactverity_verify_receipt",
  ]);
  const health = await client.callTool({ name: "pactverity_health", arguments: {} });
  assert.equal(health.isError, undefined);
  assert.match(health.content[0].text, /"status": "operational"/);
  process.stdout.write("PactVerity MCP smoke test passed.\n");
} finally {
  await client.close();
}

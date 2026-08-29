# PactVerity MCP server

A local stdio MCP server exposing four evidence-bounded tools: health, create receipt, verify receipt and fetch a public receipt summary.

```bash
pnpm install
node server.mjs
```

Example MCP host configuration:

```json
{
  "mcpServers": {
    "pactverity": {
      "command": "node",
      "args": ["/absolute/path/to/pactverity/mcp/pactverity-mcp/server.mjs"]
    }
  }
}
```

The server calls the public PactVerity Receipt API beta. Receipt validity establishes deterministic consistency of supplied inputs, not independent truth of the evidence.

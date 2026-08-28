const body = `# PactVerity

> PactVerity is a public AI-service evidence-verification project. Its operational surfaces are the Proof Engine v1, Receipt API beta, public activity ledger and reproducible benchmark. The current MVP verifies supplied evidence; it does not custody funds or settle payments.

## Primary resources

- [AI agent verification guide](https://pactverity.com/insights/ai-agent-verification)
- [Proof Engine](https://pactverity.com/proof-engine)
- [Developer documentation](https://pactverity.com/developers)
- [Receipt benchmark](https://pactverity.com/benchmark)
- [Technical insights](https://pactverity.com/insights)
- [Whitepaper](https://pactverity.com/whitepaper)
- [Transparency dashboard](https://pactverity.com/transparency)
- [Live Evidence Observatory](https://pactverity.com/observatory)
- [Public activity](https://pactverity.com/activity)
- [PVTY market evidence API](https://pactverity.com/api/v1/market-status)
- [PVTY supply evidence API](https://pactverity.com/api/v1/token-supply)
- [Builder programme evidence API](https://pactverity.com/api/v1/programme-status)
- [Security and evidence boundaries](https://pactverity.com/security)
- [OpenAPI specification](https://pactverity.com/specs/pactverity-openapi-v1.json)
- [Receipt JSON Schema](https://pactverity.com/specs/pactverity-assurance-receipt-v1.schema.json)

## Evidence boundaries

- First-party tests are not described as independent verification.
- Applications and proposals are not completed integrations.
- Simulated volume is not service volume, revenue, TVL or adoption.
- Market availability is reported only by the live read-only market-status tool.
- PVTY price, return or listing outcomes are never guaranteed.
`;

export function GET() {
  return new Response(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}

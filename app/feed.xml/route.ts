const body = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>PactVerity Technical Insights</title>
  <id>https://pactverity.com/insights</id>
  <link href="https://pactverity.com/feed.xml" rel="self" />
  <link href="https://pactverity.com/insights" />
  <updated>2026-08-21T22:00:00Z</updated>
  <author><name>PactVerity</name></author>
  <entry>
    <title>AI agent verification: evidence, receipts and audit trails</title>
    <id>https://pactverity.com/insights/ai-agent-verification</id>
    <link href="https://pactverity.com/insights/ai-agent-verification" />
    <updated>2026-08-21T22:00:00Z</updated>
    <summary>A practical framework for separating AI-agent claims from evidence using explicit policies, deterministic checks and portable receipts.</summary>
  </entry>
  <entry>
    <title>AI Agent Evidence Benchmark 2026: baseline methodology</title>
    <id>https://pactverity.com/insights/ai-agent-evidence-benchmark-2026</id>
    <link href="https://pactverity.com/insights/ai-agent-evidence-benchmark-2026" />
    <updated>2026-08-21T22:00:00Z</updated>
    <summary>A transparent baseline for reproducing deterministic AI-agent service receipt outcomes.</summary>
  </entry>
</feed>`;

export function GET() {
  return new Response(body, {
    headers: {
      "content-type": "application/atom+xml; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}

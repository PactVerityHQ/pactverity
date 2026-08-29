import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "AI Evidence Verification API",
  description: "Build with PactVerity's Receipt API beta, Proof Engine v1, JSON receipt schema and deterministic verification tools for APIs and AI agents.",
  path: "/developers",
});

const createReceiptExample = `curl -sS -X POST https://pactverity.com/api/v1/receipts \\
  -H 'Content-Type: application/json' \\
  --data-binary '{
    "agreementId": "demo-2026-08-04",
    "serviceName": "Example API availability",
    "providerReference": "provider-demo",
    "buyerReference": "buyer-demo",
    "issuedAt": "2026-08-04T12:05:00.000Z",
    "criteria": {
      "maxLatencyMs": 900,
      "minUptimeBps": 9950,
      "maxFreshnessSeconds": 120,
      "expectedOutputSha256": ""
    },
    "evidence": {
      "measuredLatencyMs": 642,
      "uptimeBps": 9988,
      "freshnessSeconds": 42,
      "observedOutputSha256": "",
      "observedAt": "2026-08-04T12:04:30.000Z"
    }
  }' | jq '.receipt' > pactverity-receipt.json`;

const verifyReceiptExample = `curl -sS -X POST https://pactverity.com/api/v1/receipts/verify \\
  -H 'Content-Type: application/json' \\
  --data-binary @pactverity-receipt.json`;

export default function DevelopersPage() {
  return (
    <PageFrame>
      <PageHero
        index="06"
        label="Developers"
        title="Deterministic receipts over HTTP."
        intro="Proof Engine v1, the public stateless Receipt API beta and the deterministic scenario simulator are operational. The API evaluates caller-supplied evidence; it does not monitor services, store customer records or move funds."
        aside={<div className="page-hero-aside"><span>Receipt engine</span><strong>v1.0.0 operational</strong><i aria-hidden="true" /><span>Public API</span><strong>Beta operational</strong><i aria-hidden="true" /><span>Solana program</span><strong>Not deployed</strong></div>}
      />
      <StatusBanner tone="blue"><strong>Developer truth:</strong><span><code>/api/v1</code> creates and verifies receipts, reports public activity and checks PVTY DEX route availability. JavaScript, Python, CLI, GitHub Action and MCP release artifacts are public for evaluation; registry publication and production hardening remain separate evidence gates.</span></StatusBanner>

      <section className="content-section shell">
        <SectionTitle index="01 / Operating stack" title="Three inspectable execution surfaces." text="The browser engine and API use the same published receipt rules. The simulator is a separate deterministic synthetic workload and never submits a transaction." />
        <div className="content-grid-3">
          <article className="content-card highlight"><div className="card-kicker"><span>Proof Engine</span><span>v1</span></div><h3>Create and recheck</h3><p><code>pactverity.assurance-receipt.v1</code> records normalized terms, supplied evidence, four checks, outcome and a domain-separated SHA-256 digest.</p></article>
          <article className="content-card"><div className="card-kicker"><span>Receipt API</span><span>Beta</span></div><h3>Stateless HTTP evaluation</h3><p>POST strict JSON to create a receipt or independently verify an exported one. Public health and OpenAPI documents expose the service boundary.</p></article>
          <article className="content-card blue"><div className="card-kicker"><span>Scenario simulator</span><span>Live</span></div><h3>Deterministic stress model</h3><p>The default run models 250,000 synthetic agreements at $100 each and executes 1,000,000 checks: $25,000,000 simulated nominal, while service and escrow volume remains $0.</p></article>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 22, marginTop: 28 }}>
          <a className="text-link" href="/build">Integration Challenge <span aria-hidden="true">→</span></a>
          <a className="text-link" href="/benchmark">Public evidence benchmark <span aria-hidden="true">→</span></a>
          <a className="text-link" href="/media/pactverity-developer-kit-v0.1.zip" download>Download complete developer kit <span aria-hidden="true">↓</span></a>
          <a className="text-link" href="/integrations">Integration evidence register <span aria-hidden="true">→</span></a>
          <a className="text-link" href="/api/v1">API descriptor <span aria-hidden="true">→</span></a>
          <a className="text-link" href="/api/v1/health">Live health response <span aria-hidden="true">→</span></a>
          <a className="text-link" href="/api/v1/market-status">Live PVTY market status <span aria-hidden="true">→</span></a>
          <a className="text-link" href="/specs/pactverity-openapi-v1.json">OpenAPI 3.1 JSON <span aria-hidden="true">→</span></a>
          <a className="text-link" href="/technology">Run the simulator <span aria-hidden="true">→</span></a>
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="02 / Installable tooling" title="Use HTTP directly—or start from a versioned release artifact." text="The downloadable packages are generated from the public repository. They are evaluation releases, not claims of registry publication, independent audit or production suitability." />
        <div className="content-grid-3">
          <article className="content-card highlight"><div className="card-kicker"><span>JavaScript</span><span>v0.1.0</span></div><h3>SDK and CLI</h3><p>Zero-dependency ESM client with health, create, verify, publish and public-summary commands.</p><a className="text-link" href="/media/pactverity-sdk-0.1.0.tgz" download>Download npm artifact <span aria-hidden="true">↓</span></a></article>
          <article className="content-card blue"><div className="card-kicker"><span>Python</span><span>v0.1.0</span></div><h3>SDK and CLI</h3><p>Standard-library client packaged as a wheel with the same bounded Receipt API operations.</p><a className="text-link" href="/media/pactverity-0.1.0-py3-none-any.whl" download>Download Python wheel <span aria-hidden="true">↓</span></a></article>
          <article className="content-card"><div className="card-kicker"><span>MCP</span><span>v0.1.0</span></div><h3>Local stdio server</h3><p>Four MCP tools for health, receipt creation, receipt verification and public-summary lookup.</p><a className="text-link" href="/media/pactverity-mcp-server-0.1.0.tgz" download>Download MCP artifact <span aria-hidden="true">↓</span></a></article>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 22, marginTop: 28 }}>
          <a className="text-link" href="https://github.com/PactVerityHQ/pactverity/tree/sites-release-20260829/sdk/javascript" target="_blank" rel="noopener noreferrer">JavaScript source <span aria-hidden="true">↗</span></a>
          <a className="text-link" href="https://github.com/PactVerityHQ/pactverity/tree/sites-release-20260829/sdk/python" target="_blank" rel="noopener noreferrer">Python source <span aria-hidden="true">↗</span></a>
          <a className="text-link" href="https://github.com/PactVerityHQ/pactverity/tree/sites-release-20260829/.github/actions/pactverity-verify" target="_blank" rel="noopener noreferrer">GitHub Action <span aria-hidden="true">↗</span></a>
          <a className="text-link" href="https://github.com/PactVerityHQ/pactverity/tree/sites-release-20260829/mcp/pactverity-mcp" target="_blank" rel="noopener noreferrer">MCP source <span aria-hidden="true">↗</span></a>
          <a className="text-link" href="/media/developer-release-v0.1.0.json">Release checksums <span aria-hidden="true">→</span></a>
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="03 / Receipt API" title="Create, save, then verify." text="These calls use the operational public beta. The first command requires jq only to extract the receipt object from the response envelope into a file for the second command." />
        <h3>Create a receipt</h3>
        <pre className="code-block" aria-label="Curl example that creates a PactVerity receipt"><code>{createReceiptExample}</code></pre>
        <h3 style={{ marginTop: 28 }}>Verify the saved receipt</h3>
        <pre className="code-block" aria-label="Curl example that verifies a PactVerity receipt"><code>{verifyReceiptExample}</code></pre>
        <div className="callout" style={{ marginTop: 28 }}><h3>Caller-supplied evidence</h3><p>A valid response proves deterministic consistency of the submitted data and receipt. It does not prove that the measurements were independently observed, historically complete or true.</p></div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="04 / Deployment boundary" title="Operational off-chain. Pending on-chain." text="Status is stated per component so an API response cannot be mistaken for custody, settlement or network adoption." />
        <table className="data-table">
          <caption className="sr-only">PactVerity technical components, deployment status and responsibilities</caption>
          <thead><tr><th scope="col">Component</th><th scope="col">Status</th><th scope="col">Responsibility</th></tr></thead>
          <tbody>
            <tr><th scope="row">Proof Engine v1</th><td>Operational</td><td>Browser-based receipt creation, export, import, deterministic rechecking and optional off-chain wallet signature verification.</td></tr>
            <tr><th scope="row">Receipt API beta</th><td>Operational</td><td>Bounded, stateless receipt creation and verification plus a public known-answer health check.</td></tr>
            <tr><th scope="row">Scenario simulator</th><td>Operational</td><td>Runs reproducible synthetic workloads. Its nominal value is neither TVL nor customer or historical transaction volume.</td></tr>
            <tr><th scope="row">Solana programs</th><td>Not deployed</td><td>Planned job registry, escrow, provider bonds, verifier stake, challenges, settlement, refunds and fees.</td></tr>
            <tr><th scope="row">PVTY mint</th><td>Live on mainnet</td><td>50,000,000 fixed supply; mint and freeze authorities removed; current distribution is publicly visible on-chain.</td></tr>
            <tr><th scope="row">PVTY market-status tool</th><td>Operational</td><td>Read-only Jupiter route detection. It does not establish that a Raydium pool, executable route or public market currently exists.</td></tr>
            <tr><th scope="row">Developer release artifacts</th><td>Public v0.1.0</td><td>JavaScript, Python, CLI, GitHub Action and MCP evaluation releases. Registry publication, external review and production hardening remain pending.</td></tr>
            <tr><th scope="row">Workers and indexer</th><td>Planned</td><td>Future independent observations, evidence adapters and searchable on-chain views.</td></tr>
          </tbody>
        </table>
      </section>

      <section className="content-section shell">
        <SectionTitle index="05 / Planned architecture" title="On-chain rules. Off-chain evidence." text="If deployed after testing and audit, Solana programs would hold compact job state and assets while purpose-built workers would collect or attest service evidence." />
        <div className="content-grid-2">
          <article className="content-card blue"><div className="card-kicker"><span>Future Solana layer</span><i /></div><h3>Value and state</h3><p>Would provide stablecoin escrow, disclosed collateral, challenge state and deterministic settlement instructions. None of those capabilities is live today.</p></article>
          <article className="content-card highlight"><div className="card-kicker"><span>Operating evidence layer</span><span>+</span></div><h3>Receipts and reproducibility</h3><p>Applies measurable terms to supplied evidence now. Independent monitoring and trusted data collection remain separate future responsibilities.</p></article>
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="06 / Primary references" title="Build from official standards." />
        <div className="external-links"><a href="https://solana.com/docs" target="_blank" rel="noopener noreferrer">Solana documentation<span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a><a href="https://solana.com/docs/tokens" target="_blank" rel="noopener noreferrer">Solana token documentation<span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a><a href="https://docs.cdp.coinbase.com/x402/welcome" target="_blank" rel="noopener noreferrer">x402 documentation<span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a></div>
      </section>
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Build status</p><h2>Evidence stack operational. Solana value layer pending.</h2></div><span className="tag tag-current">API beta live</span></div></section>
    </PageFrame>
  );
}

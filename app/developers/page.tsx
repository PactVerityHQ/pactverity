import type { Metadata } from "next";
import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";

export const metadata: Metadata = { title: "Developers", description: "Planned PactLayer architecture and integration model for Solana developers." };

const example = `// Illustrative SDK shape — not a live package\nconst job = await pactlayer.jobs.create({\n  network: "solana:devnet",\n  settlementMint: "USDC",\n  service: "api-uptime",\n  budget: "25.00",\n  criteria: { availability: 0.999, maxLatencyMs: 500 },\n  evidenceWindowSeconds: 3600\n});\n\nawait job.fund();       // buyer stablecoin escrow\nawait job.acceptBond(); // provider performance collateral\nawait job.submit();     // evidence commitment\nawait job.settle();     // payment, refund or challenge`;

export default function DevelopersPage() {
  return (
    <PageFrame>
      <PageHero index="06" label="Developers" title="A measurable service agreement for software." intro="PactLayer is planned as a Solana program plus SDK, verification workers and evidence adapters. The interfaces below describe the intended architecture, not a live API." aside={<div className="page-hero-aside"><span>SDK</span><strong>Specification stage</strong><i aria-hidden="true" /><span>Program</span><strong>Not deployed</strong><i aria-hidden="true" /><span>Environment</span><strong>Devnet planned</strong></div>} />
      <StatusBanner tone="blue"><strong>Developer truth:</strong><span>No package, program ID, RPC endpoint or production API is represented as live.</span></StatusBanner>
      <section className="content-section shell">
        <SectionTitle index="01 / Architecture" title="On-chain rules. Off-chain evidence." text="Private or heavy data remains off-chain. Solana stores the job state, asset accounts, attestations and settlement outcome where appropriate." />
        <table className="data-table"><caption className="sr-only">Planned PactLayer technical layers and responsibilities</caption><thead><tr><th scope="col">Layer</th><th scope="col">Planned responsibility</th></tr></thead><tbody><tr><th scope="row">Solana program</th><td>Job registry, stablecoin escrow, provider bonds, verifier stake, attestations, challenges, settlement and fees.</td></tr><tr><th scope="row">SDK and API</th><td>Job creation, transaction building, status queries, evidence submission and integration helpers.</td></tr><tr><th scope="row">Verification workers</th><td>Execute agreed checks, sign outcome attestations and surface conflicts.</td></tr><tr><th scope="row">Evidence adapters</th><td>Normalise service-specific data such as uptime, latency, hashes and deterministic output.</td></tr><tr><th scope="row">Indexer</th><td>Build searchable job, provider and verifier views from on-chain state.</td></tr></tbody></table>
      </section>
      <section className="content-section shell">
        <SectionTitle index="02 / Intended SDK" title="Explicit terms before funds move." text="The final API will be versioned, audited and published with real program addresses. This code is deliberately labelled illustrative." />
        <pre className="code-block" aria-label="Illustrative PactLayer SDK example"><code>{example}</code></pre>
      </section>
      <section className="content-section shell">
        <SectionTitle index="03 / Solana and x402" title="Different rails for different jobs." text="x402 can support pay-per-request stablecoin transport. PactLayer must separately provide escrow, verification, disputes and slashing." />
        <div className="content-grid-2"><article className="content-card blue"><div className="card-kicker"><span>x402</span><i /></div><h3>Payment transport</h3><p>Lets an agent pay for an HTTP resource. It is not a quality oracle, token launcher, refund system or dispute resolver.</p></article><article className="content-card highlight"><div className="card-kicker"><span>PactLayer</span><span>+</span></div><h3>Performance assurance</h3><p>Adds measurable terms, stablecoin escrow, collateral, evidence checks and defined settlement consequences.</p></article></div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="04 / Primary references" title="Build from official standards." />
        <div className="external-links"><a href="https://solana.com/docs" target="_blank" rel="noopener noreferrer">Solana documentation<span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a><a href="https://solana.com/docs/tokens" target="_blank" rel="noopener noreferrer">Solana token documentation<span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a><a href="https://docs.cdp.coinbase.com/x402/welcome" target="_blank" rel="noopener noreferrer">x402 documentation<span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a></div>
      </section>
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Build status</p><h2>Specification now. Devnet next.</h2></div><span className="tag tag-planned">SDK not released</span></div></section>
    </PageFrame>
  );
}

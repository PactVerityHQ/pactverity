import type { Metadata } from "next";
import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { ProtocolSimulator } from "../../components/protocol-simulator";
import { TechnologyStatus } from "../../components/technology-status";

export const metadata: Metadata = {
  title: "Technology and system status",
  description: "Inspect PactLayer's operational Proof Engine, public receipt API beta, deterministic scale simulator and exact deployment boundaries.",
  openGraph: {
    title: "PactLayer technology — operational evidence stack",
    description: "Live receipt creation, verification and deterministic synthetic scale testing with explicit $0 actual funds moved.",
  },
};

export default function TechnologyPage() {
  return (
    <PageFrame>
      <PageHero
        index="01"
        label="Technology"
        title="Working system. Verifiable boundaries."
        intro="PactLayer's off-chain evidence stack is operational: a browser Proof Engine, a stateless public receipt API beta and a deterministic scale simulator. The Solana value layer is not deployed."
        aside={<div className="page-hero-aside"><span>Proof Engine</span><strong>Operational</strong><i aria-hidden="true" /><span>Receipt API</span><strong>Beta operational</strong><i aria-hidden="true" /><span>Solana settlement</span><strong>Not deployed</strong></div>}
      />
      <StatusBanner tone="dark"><strong>Metrics boundary:</strong><span>$25,000,000 is the default simulated nominal scenario. Actual PactLayer funds moved: $0. No TVL, revenue, customers, settlements or adoption are claimed.</span></StatusBanner>

      <section className="content-section shell">
        <SectionTitle index="01 / Live status" title="Check the technology now." text="The status panel calls the deployed health endpoint and runs known-answer receipt and simulation self-tests. It is a point-in-time check, not an uptime history or service-level promise." />
        <TechnologyStatus />
      </section>

      <section className="content-section shell" id="scale-simulator">
        <SectionTitle index="02 / Scale simulator" title="$25 million, simulated in full view." text="The default model evaluates 250,000 synthetic agreements and one million rule checks. Every input, result and digest is reproducible; no asset moves." />
        <ProtocolSimulator />
      </section>

      <section className="content-section shell">
        <SectionTitle index="03 / Operational surfaces" title="Four things anyone can inspect." text="These are deployed capabilities, not customer or adoption claims." />
        <div className="content-grid-2">
          <article className="content-card highlight"><div className="card-kicker"><span>01</span><span>Live</span></div><h3>Browser Proof Engine</h3><p>Create, export, sign and re-verify deterministic service-evidence receipts without uploading raw output text.</p><NextLink href="/proof-engine">Run the engine</NextLink></article>
          <article className="content-card blue"><div className="card-kicker"><span>02</span><span>API</span></div><h3>Receipt API beta</h3><p>Submit caller-supplied JSON to stateless creation and verification endpoints with strict input limits and no custody.</p><a className="text-link" href="/api/v1">Inspect API descriptor <span aria-hidden="true">→</span></a></article>
          <article className="content-card"><div className="card-kicker"><span>03</span><span>Schema</span></div><h3>Public specifications</h3><p>The receipt JSON Schema and OpenAPI description make the interface reviewable and integration-ready.</p><a className="text-link" href="/specs/pactlayer-openapi-v1.json">Open API specification <span aria-hidden="true">→</span></a></article>
          <article className="content-card"><div className="card-kicker"><span>04</span><span>Model</span></div><h3>Deterministic stress testing</h3><p>A seeded synthetic stream runs the same four rules at portfolio scale and publishes a scenario digest.</p><a className="text-link" href="#scale-simulator">Run the model <span aria-hidden="true">↑</span></a></article>
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="04 / Not deployed" title="The website does not pretend code is on-chain." text="The next layer requires a dedicated Solana RPC, funded deployment wallet, devnet rehearsal, public program IDs, independent security review and operator readiness." />
        <div className="content-grid-3">
          <article className="content-card"><div className="card-kicker"><span>Escrow</span><span>×</span></div><h3>No asset custody</h3><p>No PactLayer program currently receives buyer funds, provider bonds or settlement fees.</p></article>
          <article className="content-card"><div className="card-kicker"><span>PACT</span><span>×</span></div><h3>No official mint</h3><p>The 50 million fixed-supply configuration is prepared, but the mint has not been created.</p></article>
          <article className="content-card"><div className="card-kicker"><span>Sale</span><span>×</span></div><h3>No purchase function</h3><p>No buyer should send SOL. The sale remains disabled until a verified atomic program and full operator terms exist.</p></article>
        </div>
      </section>

      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Build from the live interface</p><h2>Integrate the receipt API beta.</h2></div><NextLink href="/developers">Developer documentation</NextLink></div></section>
    </PageFrame>
  );
}

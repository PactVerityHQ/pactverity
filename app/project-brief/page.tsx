import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { breadcrumbStructuredData, StructuredData } from "../../components/structured-data";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PactVerity Project Brief and Technical Diligence",
  description: "Review PactVerity's working Proof Engine, Receipt API beta, verified PVTY facts, public evidence, delivery roadmap and current limitations.",
  path: "/project-brief",
});

const operatingEvidence = [
  ["Working product", "Proof Engine v1 creates deterministic assurance receipts from supplied API and AI-service evidence, then independently rechecks their structure and digest."],
  ["Developer surface", "The public Receipt API beta, health endpoint, OpenAPI specification and GitHub resources provide a reproducible technical evaluation path."],
  ["Finalized token", "Exactly 50,000,000 PVTY exist on Solana. The canonical mint is published and its mint and freeze authorities are removed."],
] as const;

const openGates = [
  "Independent security assurance is pending; published internal testing is not an external audit.",
  "Automated service custody and settlement are not deployed to Solana devnet or mainnet.",
  "No customer, revenue, adoption or transaction-volume claim is made from the deterministic simulator.",
  "An executable public DEX route must be verified live; liquidity, price, resale access and future value are never guaranteed.",
  "A formal protocol-operating entity and complete allocation and vesting implementation remain to be published.",
] as const;

export default function ProjectBriefPage() {
  return (
    <PageFrame>
      <StructuredData data={breadcrumbStructuredData("Project brief", "/project-brief")} />
      <PageHero
        index="14"
        label="Project brief"
        title="Evaluate the working evidence—not a promise."
        intro="PactVerity is building verification infrastructure for APIs, AI agents and measurable digital services. This brief separates the operational product, independently checkable token facts and future protocol work so technical evaluators can examine the project without promotional ambiguity."
        aside={<div className="page-hero-aside"><span>Proof Engine</span><strong>Operational</strong><i aria-hidden="true" /><span>Receipt API</span><strong>Public beta</strong><i aria-hidden="true" /><span>Independent audit</span><strong>Pending</strong></div>}
      />
      <StatusBanner tone="blue"><strong>Evaluation boundary:</strong><span>This page is for technical and project diligence. It is not an invitation to buy PVTY, a promise of returns or evidence of customer adoption. Market status must be checked live.</span><NextLink href="/buy">Check current route status</NextLink></StatusBanner>

      <section className="content-section shell">
        <SectionTitle index="01 / Thesis" title="Autonomous services need portable evidence." text="An agent can call an API, buy data or complete a digital workflow without a person inspecting every step. The missing layer is a compact record of what was promised, which evidence was supplied, which checks ran and whether another system can reproduce the result." />
        <div className="content-grid-3">
          {operatingEvidence.map(([title, text], index) => <article className={index === 0 ? "content-card highlight" : index === 1 ? "content-card blue" : "content-card"} key={title}><div className="card-kicker"><span>0{index + 1}</span><i /></div><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="02 / Verify" title="Follow the public evidence trail." text="Each link below leads to a working product surface, source record or explicit risk boundary." />
        <div className="content-grid-3">
          <article className="content-card highlight"><div className="card-kicker"><span>Product</span><span>Live</span></div><h3>Create a receipt</h3><p>Run explicit latency, uptime, freshness and output-commitment checks in the public browser engine.</p><p><NextLink href="/proof-engine">Open Proof Engine</NextLink></p></article>
          <article className="content-card blue"><div className="card-kicker"><span>API</span><span>Beta</span></div><h3>Inspect the interface</h3><p>Review the health response, OpenAPI document, receipt schema and developer examples.</p><p><NextLink href="/developers">Developer resources</NextLink></p></article>
          <article className="content-card"><div className="card-kicker"><span>PVTY</span><span>Solana</span></div><h3>Verify token facts</h3><p>Check the complete canonical mint, fixed supply, treasury account and removed authorities.</p><p><NextLink href="/token">Token evidence</NextLink></p></article>
          <article className="content-card"><div className="card-kicker"><span>Source</span><i /></div><h3>Review the repository</h3><p>Inspect the official public code, specifications and quick-start material.</p><p><a className="text-link" href="https://github.com/PactVerityHQ/pactverity" target="_blank" rel="me noopener noreferrer">Open GitHub <span aria-hidden="true">↗</span></a></p></article>
          <article className="content-card"><div className="card-kicker"><span>Design</span><i /></div><h3>Read the protocol model</h3><p>Separate the operational evidence layer from proposed custody, settlement and challenge components.</p><p><NextLink href="/whitepaper">Read the whitepaper</NextLink></p></article>
          <article className="content-card"><div className="card-kicker"><span>Risk</span><i /></div><h3>Review the limitations</h3><p>Understand evidence quality, software, token, liquidity, regulatory and delivery risks.</p><p><NextLink href="/risks">Risk disclosure</NextLink></p></article>
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="03 / Open gates" title="What is not yet complete." text="Credible evaluation includes unresolved work. These items are not described as delivered, adopted or independently assured." />
        <ul className="check-list">{openGates.map((gate) => <li key={gate}>{gate}</li>)}</ul>
      </section>

      <section className="content-section shell">
        <SectionTitle index="04 / Engage" title="Evaluate, integrate or challenge the model." text="Technical reviewers, potential integration partners, researchers and responsible security specialists can request a focused discussion using the public project contact." />
        <div className="callout"><h3>Start with a specific diligence question.</h3><p>Describe the API, AI-agent workflow or project claim you want to evaluate and link to any public technical context. Do not send confidential customer data, credentials, private keys or wallet recovery phrases.</p><p><a className="text-link" href="mailto:contact@pactverity.com?subject=PactVerity%20project%20brief%20enquiry">contact@pactverity.com <span aria-hidden="true">→</span></a></p></div>
      </section>

      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Working product</p><h2>Create and independently recheck an assurance receipt.</h2></div><NextLink href="/proof-engine">Open Proof Engine</NextLink></div></section>
    </PageFrame>
  );
}

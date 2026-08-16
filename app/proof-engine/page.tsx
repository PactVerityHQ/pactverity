import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { ProofEngineLoader } from "../../components/proof-engine-loader";
import { StructuredData, breadcrumbStructuredData, proofEngineStructuredData } from "../../components/structured-data";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "SLA Proof Engine for APIs and AI Agents",
  description: "Run PactVerity's free deterministic SLA evidence verifier for APIs and AI agents, then export or recheck a portable SHA-256 receipt.",
  path: "/proof-engine",
});

export default function ProofEnginePage() {
  return (
    <PageFrame>
      <StructuredData data={proofEngineStructuredData} />
      <StructuredData data={breadcrumbStructuredData("Proof Engine", "/proof-engine")} />
      <PageHero
        index="01"
        label="Working technology"
        title="Evidence in. Verifiable receipt out."
        intro="PactVerity's operational browser engine applies published deterministic rules to measurable service evidence, creates a portable SHA-256 receipt and re-verifies imported receipts locally."
        aside={<div className="page-hero-aside"><span>Engine</span><strong>Working MVP</strong><i aria-hidden="true" /><span>Funds moved</span><strong>None</strong><i aria-hidden="true" /><span>Wallet proof</span><strong>Optional</strong></div>}
      />
      <StatusBanner><strong>Public MVP:</strong><span>The engine evaluates user-supplied evidence. It does not independently monitor a service, escrow funds, execute settlement, publish receipts on-chain or prove that supplied evidence is true.</span></StatusBanner>
      <section className="proof-engine-section shell">
        <ProofEngineLoader />
      </section>
      <section className="content-section shell">
        <SectionTitle index="04 / What it proves" title="Consistency and key control—within clear limits." text="The verifier exposes what can be recomputed and what still requires trusted evidence collection or on-chain enforcement." />
        <div className="content-grid-3">
          <article className="content-card highlight"><div className="card-kicker"><span>Proves</span><span>✓</span></div><h3>Deterministic result</h3><p>The normalized inputs reproduce the listed checks, outcome and domain-separated SHA-256 digest under engine version 1.0.0.</p></article>
          <article className="content-card blue"><div className="card-kicker"><span>Optional</span><span>⌁</span></div><h3>Wallet key control</h3><p>A valid Ed25519 signature proves that the corresponding Solana key signed that exact receipt digest. It does not prove a real-world identity, role or evidence source.</p></article>
          <article className="content-card"><div className="card-kicker"><span>Does not prove</span><span>×</span></div><h3>Evidence truth</h3><p>The MVP does not independently collect evidence, establish trusted time, confirm service delivery, move funds or execute a refund.</p></article>
        </div>
      </section>
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Implementation boundary</p><h2>See what is working and what comes next.</h2></div><NextLink href="/protocol">Protocol status</NextLink></div></section>
    </PageFrame>
  );
}

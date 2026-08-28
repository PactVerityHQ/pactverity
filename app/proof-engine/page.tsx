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
      <section className="content-section shell">
        <SectionTitle index="05 / How verification works" title="A four-stage, replayable evidence path." text="The engine keeps agreement terms, observations and decisions separate so another verifier can inspect each stage." />
        <div className="content-grid-2">
          <article className="content-card highlight"><div className="card-kicker"><span>01</span><span>Terms</span></div><h3>Define measurable conditions</h3><p>The receipt identifies the service and records explicit criteria: maximum latency, minimum uptime, maximum evidence age and an optional expected output commitment. Values use fixed units rather than ambiguous prose.</p></article>
          <article className="content-card"><div className="card-kicker"><span>02</span><span>Evidence</span></div><h3>Supply bounded observations</h3><p>The current MVP accepts caller-supplied measurements and an observation time. It validates field shape and limits, but it does not claim that PactVerity independently collected the measurements.</p></article>
          <article className="content-card blue"><div className="card-kicker"><span>03</span><span>Checks</span></div><h3>Evaluate every rule</h3><p>Engine v1 applies the published comparisons and preserves each individual result. A final outcome therefore remains explainable instead of hiding behind a single score.</p></article>
          <article className="content-card highlight"><div className="card-kicker"><span>04</span><span>Receipt</span></div><h3>Canonicalise and commit</h3><p>The engine normalises the record, applies domain separation and calculates a SHA-256 digest. Importing the receipt repeats the checks and commitment so later alteration becomes detectable.</p></article>
        </div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="06 / Where it fits" title="Verification for agents, APIs and measurable digital work." text="The model is most useful when service terms can be represented as objective conditions and the evidence source is disclosed." />
        <div className="article-copy">
          <p>An AI agent can retain a receipt after calling a paid API, requesting a data product or completing an automated workflow. A platform operator can attach the same structure to an incident review. A buyer and provider can compare the individual checks without relying on screenshots from either party.</p>
          <p>The receipt does not replace monitoring, identity, authorisation, contracts or dispute procedures. Those systems can strengthen the evidence boundary, but they remain separate responsibilities. PactVerity deliberately reports this distinction so a deterministic result is not mistaken for independent certification.</p>
        </div>
        <div className="content-grid-2">
          <article className="content-card"><h3>For API builders</h3><p>Expose measurable delivery evidence and let integrators retain a versioned, machine-readable result.</p><NextLink href="/insights/api-sla-verification">Read the API SLA guide</NextLink></article>
          <article className="content-card blue"><h3>For agent operators</h3><p>Preserve the policy, evidence and decision path surrounding consequential automated work.</p><NextLink href="/insights/ai-agent-audit-trail">Read the audit-trail guide</NextLink></article>
        </div>
      </section>
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Implementation boundary</p><h2>See what is working and what comes next.</h2></div><NextLink href="/protocol">Protocol status</NextLink></div></section>
    </PageFrame>
  );
}

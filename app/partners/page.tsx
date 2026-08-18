import { PartnershipInquiryForm } from "../../components/growth-forms";
import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PactVerity Design Partners for Verifiable AI Services",
  description: "Propose a bounded PactVerity pilot for an AI agent, API or measurable digital service using explicit evidence and reproducible acceptance criteria.",
  path: "/partners",
});

export default function PartnersPage() {
  return <PageFrame>
    <PageHero
      index="19"
      label="Design partners"
      title="Prove one service outcome in 30 days."
      intro="PactVerity is inviting a small number of technical teams to define, test and reproduce one measurable AI-agent or API outcome using the operational Receipt API beta."
      aside={<div className="page-hero-aside"><span>Working surface</span><strong>Receipt API beta</strong><i aria-hidden="true" /><span>Pilot length</span><strong>Up to 30 days</strong><i aria-hidden="true" /><span>Verified partners</span><strong>0</strong></div>}
    />
    <StatusBanner tone="blue"><strong>Evidence boundary:</strong><span>An enquiry or selected pilot is not a partnership announcement, customer claim or verified integration. A public case study appears only after reproducible evidence passes the published review gate.</span></StatusBanner>

    <section className="content-section shell">
      <SectionTitle index="01 / Best fit" title="Start with a narrow, observable decision." text="The strongest pilots have a real workflow, explicit service criteria and evidence another engineer can inspect without receiving credentials or private customer data." />
      <div className="content-grid-3">
        <article className="content-card highlight"><div className="card-kicker"><span>Agent</span><span>Outcome</span></div><h3>Autonomous workflow</h3><p>Record completion, latency, freshness and output-integrity evidence for a bounded agent task.</p></article>
        <article className="content-card blue"><div className="card-kicker"><span>API</span><span>SLA</span></div><h3>Service-level evidence</h3><p>Translate a published service promise into deterministic checks and a portable receipt.</p></article>
        <article className="content-card"><div className="card-kicker"><span>Tooling</span><span>Adapter</span></div><h3>Evidence pipeline</h3><p>Connect an existing test, monitoring or delivery system to the Receipt API beta with reproducible fixtures.</p></article>
      </div>
    </section>

    <section className="content-section shell">
      <SectionTitle index="02 / Pilot path" title="Five gates prevent a proposal becoming a false claim." />
      <ol className="numbered-list">
        <li><strong>Scope:</strong> define one observable service outcome and its evidence origin.</li>
        <li><strong>Baseline:</strong> publish or privately agree the expected inputs, thresholds and known limitations.</li>
        <li><strong>Implementation:</strong> create and verify a real receipt through the beta API.</li>
        <li><strong>Reproduction:</strong> a second engineer repeats the documented workflow.</li>
        <li><strong>Case study:</strong> publish only the facts both sides approve and the evidence actually supports.</li>
      </ol>
    </section>

    <section className="content-section shell">
      <SectionTitle index="03 / Enquiry" title="Request a design-partner review." text="This form captures enough technical context for an initial evidence assessment. It does not create commercial terms, exclusivity, confidentiality or an integration claim." />
      <PartnershipInquiryForm />
    </section>

    <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Prefer open source?</p><h2>Build against the public benchmark instead.</h2></div><NextLink href="/benchmark">Run the benchmark</NextLink></div></section>
  </PageFrame>;
}

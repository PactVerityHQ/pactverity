import { DeveloperApplicationForm, PartnershipInquiryForm } from "../../components/growth-forms";
import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { StructuredData, breadcrumbStructuredData } from "../../components/structured-data";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PactVerity Public Proof Programme",
  description: "A milestone-gated programme for independent integrations, reproducible review, security assurance, a flagship pilot and transparent PactVerity diligence.",
  path: "/proof-programme",
});

const milestones = [
  ["01", "Independent integrations", "0 / 3 verified", "Working public repositories, real API calls, sample receipts and second-engineer reproduction are required.", "/build"],
  ["02", "Security review", "Open; not audited", "A reviewer must publish scope, method, findings, limitations and remediation status before an audit claim appears.", "/reviews"],
  ["03", "Flagship pilot", "Open for proposals", "One bounded real workflow must produce measurable evidence without exposing credentials or customer data.", "/partners"],
  ["04", "Demand evidence", "No verified customers or revenue claimed", "Usage becomes traction only when repeat activity, identity boundaries and measurement methodology are disclosed.", "/activity"],
] as const;

export default function ProofProgrammePage() {
  return <PageFrame>
    <StructuredData data={breadcrumbStructuredData("Public Proof Programme", "/proof-programme")} />
    <PageHero index="24" label="Public proof programme" title="Four milestones. No credibility by announcement." intro="This programme converts PactVerity's remaining diligence gaps into public, reproducible work. Every milestone stays open until the stated evidence exists." aside={<div className="page-hero-aside"><span>Verified integrations</span><strong>0 / 3</strong><i aria-hidden="true" /><span>Independent audit</span><strong>Pending</strong><i aria-hidden="true" /><span>Verified customers</span><strong>0 claimed</strong></div>} />
    <StatusBanner tone="dark"><strong>Evidence gate:</strong><span>Applications, reviewer conversations, proposals and unpublished work are not integrations, audits, customers, partnerships or grant awards.</span></StatusBanner>

    <section className="content-section shell">
      <SectionTitle index="01 / Programme" title="Progress changes only when primary evidence passes." text="Each milestone links to its public process, current status and acceptance boundary." />
      <div className="content-grid-2">{milestones.map(([index, title, status, text, href]) => <article className="content-card" key={title}><div className="card-kicker"><span>{index}</span><span>{status}</span></div><h3>{title}</h3><p>{text}</p><p><NextLink href={href}>Open evidence route</NextLink></p></article>)}</div>
    </section>

    <section className="content-section shell">
      <SectionTitle index="02 / Working documents" title="Download the exact scopes before making contact." text="These are public working documents, not completed engagements or legal agreements." />
      <div className="content-grid-3">
        <article className="content-card highlight"><h3>Independent review scope</h3><p>Threat model, receipt-engine controls, API boundaries, reporting requirements and acceptance evidence.</p><p><a className="text-link" href="/media/pactverity-independent-review-scope-v0.1.md" download>Download scope ↓</a></p></article>
        <article className="content-card blue"><h3>Flagship pilot specification</h3><p>A 30-day measurable AI/API workflow with baseline, reproduction and case-study gates.</p><p><a className="text-link" href="/media/pactverity-flagship-pilot-v0.1.md" download>Download specification ↓</a></p></article>
        <article className="content-card"><h3>Investor diligence index</h3><p>A disclosure checklist separating available evidence, owner-supplied documents and unresolved items.</p><p><a className="text-link" href="/media/pactverity-investor-data-room-index-v0.1.md" download>Download index ↓</a></p></article>
      </div>
      <div className="callout" style={{ marginTop: 28 }}><h3>Solana grant working draft</h3><p>A milestone-based application draft is available for review. It is not submitted, endorsed or awarded and still requires the owner&apos;s legal identity, entity, budget and acceptance of the submission terms.</p><p><a className="text-link" href="/media/pactverity-solana-grant-draft-v0.1.md" download>Download grant draft ↓</a></p></div>
    </section>

    <section className="content-section shell">
      <SectionTitle index="03 / Build or review" title="Submit technical evidence through the existing registers." text="The two forms write to separate review queues. Submission creates no commercial commitment or public verification claim." />
      <div className="content-grid-2"><article className="content-card"><h3>Reference integration</h3><DeveloperApplicationForm /></article><article className="content-card"><h3>Flagship pilot</h3><PartnershipInquiryForm /></article></div>
    </section>

    <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Live proof</p><h2>Inspect the sources, not the pitch.</h2></div><NextLink href="/observatory">Open Evidence Observatory</NextLink></div></section>
  </PageFrame>;
}

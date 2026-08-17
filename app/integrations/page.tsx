import { NewsletterForm } from "../../components/growth-forms";
import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({ title: "PactVerity Verified Integrations and Case Studies", description: "Track PactVerity integration proposals, working pilots and independently reproducible Receipt API case studies without overstating adoption.", path: "/integrations" });

export default function IntegrationsPage() {
  return <PageFrame>
    <PageHero index="17" label="Integrations" title="Reference integrations will appear only after verification." intro="This register separates an application, a selected proposal, a working pilot and an accepted reference integration. No third-party integration is counted before its public evidence passes the challenge rubric." aside={<div className="page-hero-aside"><span>Verified integrations</span><strong>0</strong><i aria-hidden="true" /><span>Open reference slots</span><strong>3</strong><i aria-hidden="true" /><span>Independent audit</span><strong>Pending</strong></div>} />
    <StatusBanner><strong>Current evidence:</strong><span>The Receipt API beta and Proof Engine work publicly. Third-party integrations, customers and production settlement are not currently claimed.</span><NextLink href="/build">Apply to build</NextLink></StatusBanner>
    <section className="content-section shell"><SectionTitle index="01 / Evidence gates" title="Four stages, four different claims." /><div className="content-grid-2">
      <article className="content-card"><div className="card-kicker"><span>Stage 01</span><span>Private</span></div><h3>Application received</h3><p>A developer has proposed work. This is not an integration or endorsement.</p></article>
      <article className="content-card blue"><div className="card-kicker"><span>Stage 02</span><span>Selected</span></div><h3>Proposal accepted</h3><p>Scope and acceptance criteria are agreed. No working result is claimed.</p></article>
      <article className="content-card highlight"><div className="card-kicker"><span>Stage 03</span><span>Pilot</span></div><h3>Demonstration running</h3><p>A build exists, but reproducibility and security review may remain incomplete.</p></article>
      <article className="content-card"><div className="card-kicker"><span>Stage 04</span><span>Verified</span></div><h3>Reference integration</h3><p>Public code, receipt, demo and limitations have passed the published rubric.</p></article>
    </div></section>
    <section className="content-section shell"><SectionTitle index="02 / Case-study record" title="Every accepted integration will disclose the same facts." /><ul className="check-list"><li>Developer, project and public repository.</li><li>Real service or test environment and the problem being measured.</li><li>Exact PactVerity API surface used and a sample receipt.</li><li>Reproduction steps, result date and known limitations.</li><li>Challenge score, reviewer identity and material relationships.</li><li>What the case study does not prove: customers, revenue, audit assurance or token value.</li></ul><p style={{ marginTop: 24 }}><a className="text-link" href="https://github.com/PactVerityHQ/pactverity/blob/main/docs/case-study-template.md" target="_blank" rel="noopener noreferrer">Open the public case-study template <span aria-hidden="true">↗</span></a></p></section>
    <section className="content-section shell newsletter-panel"><div><p className="section-index">03 / Register updates</p><h2>Receive the weekly evidence record.</h2><p>Subscribers receive dated project and integration changes, not price targets or investment promotion.</p></div><NewsletterForm source="integration-register" /></section>
  </PageFrame>;
}

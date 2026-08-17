import { DeveloperApplicationForm, NewsletterForm } from "../../components/growth-forms";
import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PactVerity Developer Challenge and Integration Applications",
  description: "Apply to build a reproducible PactVerity Receipt API integration for an AI agent, API SLA or evidence adapter under public judging criteria.",
  path: "/build",
});

export default function BuildPage() {
  return <PageFrame>
    <PageHero index="16" label="Builder challenge" title="Build one integration another developer can verify." intro="The PactVerity Integration Challenge is accepting proposals for three independent reference integrations. Selection, implementation and acceptance are separate evidence gates." aside={<div className="page-hero-aside"><span>Applications</span><strong>Open</strong><i aria-hidden="true" /><span>Reference awards</span><strong>3 × 1,000 USDC</strong><i aria-hidden="true" /><span>Pool status</span><strong>Committed, not escrowed</strong></div>} />
    <StatusBanner tone="blue"><strong>Funding boundary:</strong><span>PactVerity has committed a 3,000 USDC maximum reward pool, subject to eligibility and written award terms. Funds are not yet publicly escrowed. No applicant should begin paid work until selected in writing.</span></StatusBanner>

    <section className="content-section shell">
      <SectionTitle index="01 / Challenge" title="Three useful integration tracks." text="Each entry must use a real public or test service, call the operational Receipt API beta and disclose where its evidence originates." />
      <div className="content-grid-3">
        <article className="content-card highlight"><div className="card-kicker"><span>Track 01</span><span>Agent</span></div><h3>AI-agent outcome receipt</h3><p>Capture measurable completion, latency, freshness and output-integrity evidence for an autonomous workflow.</p><p><a className="text-link" href="https://github.com/PactVerityHQ/pactverity/issues/1" target="_blank" rel="noreferrer">Read the public work specification <span aria-hidden="true">↗</span></a></p></article>
        <article className="content-card blue"><div className="card-kicker"><span>Track 02</span><span>API</span></div><h3>API or SLA verification</h3><p>Convert service observations into a deterministic receipt with thresholds another developer can reproduce.</p><p><a className="text-link" href="https://github.com/PactVerityHQ/pactverity/issues/2" target="_blank" rel="noreferrer">Read the public work specification <span aria-hidden="true">↗</span></a></p></article>
        <article className="content-card"><div className="card-kicker"><span>Track 03</span><span>Tooling</span></div><h3>Evidence adapter</h3><p>Build a small open-source adapter, SDK example or test harness that improves receipt reproducibility.</p><p><a className="text-link" href="https://github.com/PactVerityHQ/pactverity/issues/3" target="_blank" rel="noreferrer">Read the public work specification <span aria-hidden="true">↗</span></a></p></article>
      </div>
      <div className="callout" style={{ marginTop: 28 }}><h3>Public questions and independent review</h3><p>Use the GitHub work items for scope questions that benefit every applicant. Qualified security reviewers can also respond to the separate <a className="text-link" href="https://github.com/PactVerityHQ/pactverity/issues/4" target="_blank" rel="noreferrer">independent review request <span aria-hidden="true">↗</span></a>. Do not post secrets, private customer data or vulnerability details in a public issue.</p></div>
      <div className="callout" style={{ marginTop: 28 }}><h3>Reference developer kit</h3><p>Start with the <a className="text-link" href="/benchmark">three-scenario public benchmark <span aria-hidden="true">→</span></a>, then use the <a className="text-link" href="https://github.com/PactVerityHQ/pactverity/tree/main/sdk" target="_blank" rel="noopener noreferrer">JavaScript or Python source preview <span aria-hidden="true">↗</span></a>. These tools evaluate the beta API and are not production-package claims.</p></div>
    </section>

    <section className="content-section shell">
      <SectionTitle index="02 / Required deliverables" title="Acceptance requires working public evidence." />
      <ul className="check-list"><li>A public source repository with an open-source licence and setup instructions.</li><li>A working integration that calls the PactVerity Receipt API beta; a mock-up alone does not qualify.</li><li>A recorded demonstration and a machine-readable sample assurance receipt.</li><li>A reproducibility guide with test inputs, expected outputs and known limitations.</li><li>No secrets, customer data, misleading adoption claims or token-price promotion.</li><li>Disclosure of employment, investment, sponsorship or other material connection to PactVerity.</li></ul>
    </section>

    <section className="content-section shell">
      <SectionTitle index="03 / Public judging" title="A 100-point evidence rubric." text="Submissions must score at least 70 overall and cannot pass with a zero in technical correctness, reproducibility or security." />
      <table className="data-table"><caption className="sr-only">PactVerity Integration Challenge judging criteria</caption><thead><tr><th scope="col">Criterion</th><th scope="col">Points</th><th scope="col">What is evaluated</th></tr></thead><tbody>
        <tr><th scope="row">Technical correctness</th><td>30</td><td>Real API use, valid receipt construction and accurate status boundaries.</td></tr>
        <tr><th scope="row">Reproducibility</th><td>25</td><td>A second developer can run the project and obtain the documented result.</td></tr>
        <tr><th scope="row">Evidence quality</th><td>20</td><td>Measurements are relevant, traceable and not presented as independently true when caller-supplied.</td></tr>
        <tr><th scope="row">Security and privacy</th><td>15</td><td>No exposed secrets, unsafe wallet requests or unnecessary personal data.</td></tr>
        <tr><th scope="row">Clarity</th><td>10</td><td>Concise documentation, useful demo and explicit limitations.</td></tr>
      </tbody></table>
      <div className="callout" style={{ marginTop: 28 }}><h3>Reward terms</h3><p>Three accepted reference integrations may each earn 1,000 USDC. Payment becomes due only after the public repository, working demo, sample receipt and limitations pass the rubric and are accepted in writing. Payment is targeted within seven days of acceptance, subject to lawful eligibility and receipt details. No PVTY purchase, holding or promotion is required.</p></div>
    </section>

    <section className="content-section shell">
      <SectionTitle index="04 / Apply" title="Propose a reference integration." text="Applications are reviewed for fit before implementation. An application is not acceptance, endorsement, employment or a promise of payment." />
      <DeveloperApplicationForm />
    </section>

    <section className="content-section shell newsletter-panel">
      <div><p className="section-index">05 / Weekly evidence update</p><h2>Follow applications, integrations and release evidence.</h2><p>The update will report selected proposals, working demos, rejected claims, product changes, audit state and live route status separately.</p></div>
      <NewsletterForm source="builder-challenge" />
    </section>
  </PageFrame>;
}

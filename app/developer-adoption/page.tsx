import { DeveloperAdoptionDashboard } from "../../components/developer-adoption-dashboard";
import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PactVerity 30-Day Developer Adoption Sprint",
  description: "Track public developer proposals, submitted receipts and independently reproduced PactVerity Receipt Challenge entries without token incentives.",
  path: "/developer-adoption",
});

const targets = [
  ["Distinct public proposals", "4", "10", "D1-backed developer application register; duplicates normalized by project and track."],
  ["Published receipt hashes", "0", "20", "Valid, self-consistent receipts voluntarily published through the public API."],
  ["Receipt Challenge submissions", "0", "5", "Public repositories and exact reproduction commands received for review."],
  ["Independently reproduced entries", "0", "3", "Entries published only after the command, evidence and receipt digest are reproduced."],
] as const;

export default function DeveloperAdoptionPage() {
  return <PageFrame>
    <PageHero index="27" label="Developer adoption" title="Thirty days to produce evidence another developer can reproduce." intro="This public sprint measures proposals, receipt publication and independent reproductions. It does not measure token purchases, trading volume, impressions or paid engagement." aside={<div className="page-hero-aside"><span>Sprint</span><strong>29 Aug–28 Sep</strong><i aria-hidden="true" /><span>Entry fee</span><strong>None</strong><i aria-hidden="true" /><span>PVTY reward</span><strong>None</strong></div>} />
    <StatusBanner tone="blue"><strong>Adoption boundary:</strong><span>An application is not a selection. A submission is not an integration. Only an independently reproduced public entry moves the verified counter.</span></StatusBanner>

    <section className="content-section shell">
      <SectionTitle index="01 / Live baseline" title="Every count starts from the public register." text="Private contact details are excluded. Counts refresh from the same D1-backed APIs used by the public challenge and programme status pages." />
      <DeveloperAdoptionDashboard />
    </section>

    <section className="content-section shell">
      <SectionTitle index="02 / Thirty-day objectives" title="Four targets—clearly separated from achieved results." text="Targets are programme objectives, not current adoption claims or forecasts." />
      <table className="data-table responsive-data-table"><caption className="sr-only">PactVerity developer adoption sprint baseline and objectives</caption><thead><tr><th scope="col">Measure</th><th scope="col">Baseline</th><th scope="col">30-day objective</th><th scope="col">Counting rule</th></tr></thead><tbody>{targets.map(([measure, baseline, objective, rule]) => <tr key={measure}><th scope="row" data-label="Measure">{measure}</th><td data-label="Baseline">{baseline}</td><td data-label="30-day objective">{objective}</td><td data-label="Counting rule">{rule}</td></tr>)}</tbody></table>
    </section>

    <section className="content-section shell">
      <SectionTitle index="03 / Start here" title="Build, publish and invite reproduction." />
      <div className="content-grid-3">
        <article className="content-card highlight"><div className="card-kicker"><span>Step 01</span><span>Run</span></div><h3>Use the public Receipt API</h3><p>Create a known-answer or failure-path receipt with the documented HTTP endpoint and save its digest.</p><p><a className="text-link" href="/developers">Open the developer guide <span aria-hidden="true">→</span></a></p></article>
        <article className="content-card blue"><div className="card-kicker"><span>Step 02</span><span>Publish</span></div><h3>Expose the exact evidence</h3><p>Publish source, environment, command, expected result, observed result and limitations without credentials or private data.</p><p><a className="text-link" href="/benchmark">Reproduce the benchmark <span aria-hidden="true">→</span></a></p></article>
        <article className="content-card"><div className="card-kicker"><span>Step 03</span><span>Challenge</span></div><h3>Submit for independent review</h3><p>The public leaderboard changes only after PactVerity can reproduce the submitted package.</p><p><a className="text-link" href="/receipt-challenge">Submit a challenge entry <span aria-hidden="true">→</span></a></p></article>
      </div>
    </section>

    <section className="content-section shell">
      <SectionTitle index="04 / Excluded signals" title="Trading is not developer adoption." />
      <ul className="check-list"><li>No token purchase, wallet connection or PVTY holding is required.</li><li>No trading-volume, holder-count or price target appears in the sprint score.</li><li>No paid engagement, undisclosed sponsorship or manufactured submission is counted.</li><li>No first-party test is described as an independent integration or security audit.</li></ul>
    </section>

    <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Public work queue</p><h2>Choose a reproducible developer task.</h2></div><a className="button button-dark" href="https://github.com/PactVerityHQ/pactverity/issues" target="_blank" rel="noopener noreferrer">Open GitHub issues <span aria-hidden="true">↗</span></a></div></section>
  </PageFrame>;
}

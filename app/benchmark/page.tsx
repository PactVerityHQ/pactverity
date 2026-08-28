import Link from "next/link";
import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";
import { StructuredData, benchmarkDatasetStructuredData, breadcrumbStructuredData } from "../../components/structured-data";

export const metadata = metadataFor({
  title: "AI Agent Evidence Benchmark",
  description: "Run three public known-answer PactVerity Receipt API scenarios, reproduce the results and submit evidence for independent review.",
  path: "/benchmark",
});

const scenarios = [
  ["Healthy agent response", "Pass", "Latency, uptime and freshness pass; output hash is not evaluated."],
  ["Latency threshold breach", "Fail", "Latency exceeds the agreement while the remaining availability checks pass."],
  ["Output integrity mismatch", "Fail", "Availability checks pass but expected and observed SHA-256 values differ."],
] as const;

export default function BenchmarkPage() {
  return (
    <PageFrame>
      <StructuredData data={[benchmarkDatasetStructuredData, breadcrumbStructuredData("AI Agent Evidence Benchmark", "/benchmark")]} />
      <PageHero
        index="18"
        label="Public benchmark"
        title="Three receipts. One reproducible evidence test."
        intro="The PactVerity AI Agent Evidence Benchmark is a small, transparent known-answer suite for the operational Receipt API beta. It tests deterministic evaluation and receipt verification, not the truth of caller-supplied measurements."
        aside={<div className="page-hero-aside"><span>Reference scenarios</span><strong>3 public</strong><i aria-hidden="true" /><span>First-party live run</span><strong>3 / 3 pass</strong><i aria-hidden="true" /><span>Verified external runs</span><strong>0</strong></div>}
      />
      <StatusBanner tone="blue"><strong>Evidence boundary:</strong><span>A passing benchmark shows that the published inputs produce the documented receipt checks and that the exported receipt verifies. It does not prove independent monitoring, production adoption, revenue, settlement or audit assurance.</span></StatusBanner>

      <section className="content-section shell">
        <SectionTitle index="01 / Known answers" title="Inspect the expected result before running the code." text="Scenario data, expected outcomes and the runner are packaged in the first-party developer kit so every input remains inspectable." />
        <table className="data-table">
          <caption className="sr-only">PactVerity benchmark scenarios and expected results</caption>
          <thead><tr><th scope="col">Scenario</th><th scope="col">Expected</th><th scope="col">What it tests</th></tr></thead>
          <tbody>{scenarios.map(([name, outcome, detail]) => <tr key={name}><th scope="row">{name}</th><td>{outcome}</td><td>{detail}</td></tr>)}</tbody>
        </table>
      </section>

      <section className="content-section shell">
        <SectionTitle index="02 / Run it" title="Dry-run first. Submit labelled test receipts only when ready." text="The default command lists the scenarios without calling the API. The explicit execute flag runs them against the configured Receipt API endpoint." />
        <pre className="code-block" aria-label="Commands for the PactVerity public benchmark"><code>{`# After extracting pactverity-developer-kit-v0.1.zip\nnode benchmark/run.mjs\nnode benchmark/run.mjs --execute`}</code></pre>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 22, marginTop: 28 }}>
          <a className="text-link" href="/media/pactverity-developer-kit-v0.1.zip" download>Download the complete developer kit <span aria-hidden="true">&#8595;</span></a>
          <a className="text-link" href="/research/benchmark-run-2026-08-28.json">Inspect the 28 August live-run record <span aria-hidden="true">&#8594;</span></a>
          <a className="text-link" href="/research/benchmark-run-2026-08-22.json">Inspect the earlier reference run <span aria-hidden="true">&#8594;</span></a>
          <Link className="text-link" href="/research">Download the research dataset <span aria-hidden="true">&#8594;</span></Link>
          <Link className="text-link" href="/developers">Read developer guide <span aria-hidden="true">&#8594;</span></Link>
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="03 / Public register" title="No verified third-party benchmark runs yet." text="The register starts at zero. Results are added only after the linked command, environment, commit, outputs and receipt digests can be reproduced." />
        <table className="data-table">
          <caption className="sr-only">Verified PactVerity third-party benchmark submissions</caption>
          <thead><tr><th scope="col">Submission</th><th scope="col">Evidence</th><th scope="col">Status</th></tr></thead>
          <tbody><tr><th scope="row">No entries</th><td>No third-party reproduction evidence has been accepted.</td><td>Open for review</td></tr></tbody>
        </table>
      </section>

      <section className="content-section shell">
        <SectionTitle index="04 / Participate" title="Reproduce, disclose, then build." />
        <div className="content-grid-3">
          <article className="content-card highlight"><div className="card-kicker"><span>Step 01</span><span>Run</span></div><h3>Publish the evidence</h3><p>Share the commit, environment, timestamp, complete command output and three receipt digests. Disclose any modifications or failures.</p></article>
          <article className="content-card blue"><div className="card-kicker"><span>Step 02</span><span>Review</span></div><h3>Invite reproduction</h3><p>Use a public GitHub work item for questions and review. Never include credentials, private customer data or vulnerability details.</p><p><a className="text-link" href="/developer-kit/integration-evidence-checklist.md">Open evidence checklist <span aria-hidden="true">&#8594;</span></a></p></article>
          <article className="content-card"><div className="card-kicker"><span>Step 03</span><span>Build</span></div><h3>Propose an integration</h3><p>Apply to one of three reference tracks only after reading the public rubric and funding boundary.</p><p><Link className="text-link" href="/build">Open builder challenge <span aria-hidden="true">&#8594;</span></Link></p></article>
        </div>
      </section>
    </PageFrame>
  );
}

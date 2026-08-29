import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { StructuredData, breadcrumbStructuredData } from "../../components/structured-data";
import { absoluteUrl, metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "AI Agent Verification Research Dataset",
  description: "Download PactVerity's citation-ready AI agent evidence benchmark in JSON and CSV, inspect its methodology and reproduce the deterministic receipt scenarios.",
  path: "/research",
});

const dataset = {
  "@context": "https://schema.org",
  "@type": "Dataset",
  "@id": `${absoluteUrl("/research")}#dataset`,
  name: "PactVerity AI Agent Evidence Benchmark v0.1",
  description: "Three first-party known-answer scenarios for reproducible deterministic AI-service receipt evaluation.",
  url: absoluteUrl("/research"),
  creator: { "@id": `${absoluteUrl("/")}#organization` },
  datePublished: "2026-08-21",
  dateModified: "2026-08-28",
  version: "0.1",
  license: "https://creativecommons.org/licenses/by/4.0/",
  isAccessibleForFree: true,
  keywords: ["AI agent verification", "deterministic receipts", "API SLA verification", "evidence benchmark"],
  variableMeasured: ["latency", "uptime", "freshness", "output integrity", "receipt outcome"],
  distribution: [
    { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: absoluteUrl("/research/ai-agent-evidence-benchmark-v0.1.json") },
    { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: absoluteUrl("/research/ai-agent-evidence-benchmark-v0.1.csv") },
    { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: absoluteUrl("/research/benchmark-run-2026-08-22.json") },
    { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: absoluteUrl("/research/benchmark-run-2026-08-28.json") },
    { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: absoluteUrl("/research/datapackage.json") },
  ],
};

export default function ResearchPage() {
  return <PageFrame>
    <StructuredData data={[dataset, breadcrumbStructuredData("Research dataset", "/research")]} />
    <PageHero index="19" label="Open research" title="A citation-ready benchmark, with the limits attached." intro="Download the exact three-scenario baseline behind the PactVerity AI Agent Evidence Benchmark. The data is deliberately small, machine-readable and designed for independent reproduction rather than promotional scoring." aside={<div className="page-hero-aside"><span>Dataset version</span><strong>v0.1</strong><i aria-hidden="true" /><span>First-party live runs</span><strong>2 published</strong><i aria-hidden="true" /><span>Verified external runs</span><strong>0</strong></div>} />
    <StatusBanner tone="blue"><strong>Research boundary:</strong><span>These are first-party fixtures. They test deterministic evaluation of supplied observations; they do not prove that the observations are independently true or that PactVerity has customers, integrations or audit assurance.</span></StatusBanner>
    <section className="content-section shell">
      <SectionTitle index="01 / Downloads" title="Use the format that fits your review workflow." text="JSON preserves the complete criteria and evidence objects. CSV supports analysis and comparison. The citation file gives researchers and writers a stable attribution record." />
      <div className="content-grid-3">
        <article className="content-card highlight"><div className="card-kicker"><span>JSON</span><span>Machine-readable</span></div><h3>Complete benchmark record</h3><p>Scenario descriptions, expected check states, criteria, supplied observations and explicit limitations.</p><a className="text-link" href="/research/ai-agent-evidence-benchmark-v0.1.json" download>Download JSON <span aria-hidden="true">↓</span></a></article>
        <article className="content-card blue"><div className="card-kicker"><span>CSV</span><span>Analysis-ready</span></div><h3>Scenario comparison table</h3><p>A flat version for spreadsheets, notebooks, data catalogues and reproducibility reports.</p><a className="text-link" href="/research/ai-agent-evidence-benchmark-v0.1.csv" download>Download CSV <span aria-hidden="true">↓</span></a></article>
        <article className="content-card"><div className="card-kicker"><span>CFF + Data Package</span><span>Citation</span></div><h3>Stable attribution record</h3><p>Dataset title, version, release date, repository, licence, schema and file hashes in standard machine-readable formats.</p><a className="text-link" href="/research/CITATION.cff" download>Download citation file <span aria-hidden="true">↓</span></a><br /><a className="text-link" href="/research/datapackage.json">Inspect data package <span aria-hidden="true">→</span></a></article>
      </div>
    </section>
    <section className="content-section shell">
      <SectionTitle index="02 / Reproduce" title="A useful citation starts with an inspectable result." />
      <ol className="process-list"><li><span>01</span><div><h3>Inspect the fixtures</h3><p>Read the expected outcome and check states before executing anything.</p></div></li><li><span>02</span><div><h3>Run the public kit</h3><p>Record the source commit, runtime, command, timestamp, output and receipt digests.</p></div></li><li><span>03</span><div><h3>Publish failures too</h3><p>Disclose deviations, timeouts, schema mismatches and any relationship to PactVerity.</p></div></li></ol>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 22, marginTop: 28 }}><a className="text-link" href="/benchmark">Run the benchmark <span aria-hidden="true">→</span></a><a className="text-link" href="/research/benchmark-run-2026-08-28.json">Inspect the latest live run <span aria-hidden="true">→</span></a><a className="text-link" href="/insights/ai-agent-evidence-benchmark-2026">Read the methodology <span aria-hidden="true">→</span></a><a className="text-link" href="https://github.com/PactVerityHQ/pactverity/issues" target="_blank" rel="noopener noreferrer">Open a reproducibility issue <span aria-hidden="true">↗</span></a></div>
    </section>
  </PageFrame>;
}

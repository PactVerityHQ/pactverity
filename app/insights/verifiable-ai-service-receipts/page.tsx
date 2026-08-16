import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../../components/page-elements";
import { StructuredData, breadcrumbStructuredData } from "../../../components/structured-data";
import { absoluteUrl, metadataFor } from "../../../lib/seo";

export const metadata = metadataFor({
  title: "Why Autonomous AI Services Need Verifiable Receipts",
  description: "A technical guide to measurable AI-service agreements, caller-supplied evidence, deterministic checks and portable assurance receipts.",
  path: "/insights/verifiable-ai-service-receipts",
});

const articleData = {
  "@context": "https://schema.org",
  "@type": "TechArticle",
  headline: "Why Autonomous AI Services Need Verifiable Receipts",
  description: "A technical guide to measurable AI-service agreements, caller-supplied evidence, deterministic checks and portable assurance receipts.",
  datePublished: "2026-08-16",
  dateModified: "2026-08-16",
  author: { "@type": "Organization", name: "PactVerity", url: absoluteUrl("/") },
  publisher: { "@type": "Organization", name: "PactVerity", url: absoluteUrl("/") },
  mainEntityOfPage: absoluteUrl("/insights/verifiable-ai-service-receipts"),
};

export default function VerifiableReceiptsArticle() {
  return (
    <PageFrame>
      <StructuredData data={[articleData, breadcrumbStructuredData("Why autonomous AI services need verifiable receipts", "/insights/verifiable-ai-service-receipts", { name: "Insights", path: "/insights" })]} />
      <PageHero index="13.1" label="Technical insight" title="Why autonomous AI services need verifiable receipts." intro="Autonomous software can discover, purchase and use a service in seconds. Accountability must be able to travel at the same speed." />
      <StatusBanner tone="dark"><strong>Evidence boundary:</strong><span>A receipt can prove what inputs were supplied, which rules ran and what result followed. It does not prove that every supplied fact was true or that a service is universally trustworthy.</span></StatusBanner>

      <section className="content-section shell">
        <SectionTitle index="01 / The gap" title="A promise is not a machine-checkable outcome." />
        <div className="plain-language"><span>The problem</span><p>Traditional service agreements are written for people, interpreted after the event and supported by evidence scattered across dashboards, logs and emails. That model becomes fragile when software agents buy APIs, data, compute or specialised models without a person reviewing every transaction.</p><p>An autonomous buyer needs a narrower answer: what was promised, what evidence was produced, which checks ran and can another system reproduce the result? A marketing page or private dashboard cannot provide that answer on its own.</p></div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="02 / Agreement" title="Start with terms a computer can evaluate." text="The strongest verification begins before delivery, by expressing the relevant part of the agreement as explicit thresholds and identifiers." />
        <div className="content-grid-3">
          <article className="content-card highlight"><div className="card-kicker"><span>01</span><i /></div><h3>Define</h3><p>Record the service, measurement period, expected output and thresholds such as latency, uptime or freshness.</p></article>
          <article className="content-card blue"><div className="card-kicker"><span>02</span><i /></div><h3>Observe</h3><p>Supply evidence in a documented structure, including the measured values and any output commitment.</p></article>
          <article className="content-card"><div className="card-kicker"><span>03</span><i /></div><h3>Evaluate</h3><p>Run versioned deterministic rules so the same valid inputs produce the same conclusion.</p></article>
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="03 / Evidence" title="Preserve what was checked, not just the verdict." />
        <div className="plain-language"><span>Portable record</span><p>A useful assurance receipt should identify the agreement and evidence, record the checker version, list the rules and their individual outcomes, and bind the final record with a stable cryptographic hash. This makes the result portable: a buyer, provider, auditor or later service can inspect the same record without relying on the original interface.</p><p>That portability matters because dashboards change, accounts close and vendors disappear. A self-contained receipt does not eliminate every trust assumption, but it makes those assumptions visible and gives independent systems a common object to verify.</p></div>
        <ul className="check-list">
          <li>Canonical identifiers prevent one service or agreement being confused with another.</li>
          <li>Explicit rule versions show exactly which evaluation logic was used.</li>
          <li>Per-rule outcomes preserve why a final result passed or failed.</li>
          <li>Stable hashing exposes later modification of the receipt content.</li>
        </ul>
      </section>

      <section className="content-section shell">
        <SectionTitle index="04 / Rechecking" title="Independent verification is the point." text="A receipt is most valuable when it can be rechecked outside the system that created it." />
        <div className="plain-language"><span>Trust minimisation</span><p>The verifier should reconstruct the canonical payload, recompute its hash and compare the result with the recorded commitment. It should also repeat the rule evaluation where the evidence is available. If either step differs, the receipt has not survived independent verification.</p><p>This architecture separates the user interface from the assurance result. A project may provide a convenient browser tool and API, but the receipt format and verification process should remain inspectable. Public schemas, OpenAPI documentation and reproducible examples help integrators test that boundary.</p></div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="05 / Limits" title="Receipts improve accountability; they are not truth oracles." />
        <div className="content-grid-2">
          <article className="content-card blue"><div className="card-kicker"><span>They can show</span><i /></div><h3>Process integrity</h3><p>Which data was supplied, which documented rules executed, which checks passed and whether the portable record was later changed.</p></article>
          <article className="content-card"><div className="card-kicker"><span>They cannot alone show</span><i /></div><h3>Source truth</h3><p>Whether every external measurement was honest, whether omitted evidence existed or whether the service is suitable for every purpose.</p></article>
        </div>
        <p>Stronger deployments can reduce those remaining assumptions with authenticated measurement sources, signed observations, independent monitors and clear dispute procedures. Each additional layer should be described as deployed only when it is actually operational.</p>
      </section>

      <section className="content-section shell">
        <SectionTitle index="06 / PactVerity" title="A public implementation you can test now." />
        <p>PactVerity Proof Engine v1 accepts caller-supplied service terms and evidence, performs deterministic checks and produces a portable assurance receipt. The public Receipt API is a beta interface to the same bounded model. Planned settlement, custody and dispute components are separate future layers and are not represented as live.</p>
        <div className="content-grid-2">
          <article className="content-card highlight"><h3>Run a receipt</h3><p>Use the public browser interface to create, export and independently recheck a receipt.</p><NextLink href="/proof-engine">Open Proof Engine</NextLink></article>
          <article className="content-card blue"><h3>Inspect the implementation surface</h3><p>Review the API documentation, receipt schema and public developer repository.</p><a className="text-link" href="https://github.com/PactVerityHQ/pactverity" target="_blank" rel="noopener noreferrer">Open GitHub <span aria-hidden="true">↗</span></a></article>
        </div>
      </section>
    </PageFrame>
  );
}

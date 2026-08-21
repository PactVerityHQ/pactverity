import { NextLink, PageFrame, PageHero, SectionTitle } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PactVerity Insights on Verifiable AI Services",
  description: "Technical articles about measurable AI-service terms, caller-supplied evidence, deterministic checks and portable assurance receipts.",
  path: "/insights",
});

export default function InsightsPage() {
  return (
    <PageFrame>
      <PageHero index="13" label="Insights" title="Engineering trust into autonomous services." intro="Evidence-led explanations of how measurable service terms, deterministic checks and portable receipts can make machine-to-machine commerce easier to inspect." />
      <section className="content-section shell">
        <SectionTitle index="01 / Featured" title="Technical guides for verifiable agent services." text="Each guide connects a specific engineering question to explicit evidence boundaries, reproducible checks and a working public implementation." />
        <div className="content-grid-2">
          <article className="content-card blue"><div className="card-kicker"><span>21 August 2026</span><span>Pillar guide</span></div><h3>AI agent verification: what it proves and how it works</h3><p>A practical framework for separating agent claims, logs, supplied evidence, deterministic decisions and independently re-checkable receipts.</p><NextLink href="/insights/ai-agent-verification">Read the definitive guide</NextLink></article>
          <article className="content-card highlight"><div className="card-kicker"><span>16 August 2026</span><span>10 min</span></div><h3>Why autonomous AI services need verifiable receipts</h3><p>A practical model for turning promises, evidence and explicit checks into a portable result another system can independently recheck.</p><NextLink href="/insights/verifiable-ai-service-receipts">Read the article</NextLink></article>
          <article className="content-card blue"><div className="card-kicker"><span>Auditability</span><span>9 min</span></div><h3>AI agent audit trails</h3><p>What a defensible trail records, how it differs from self-reported logs and why replayable decisions matter.</p><NextLink href="/insights/ai-agent-audit-trail">Read the guide</NextLink></article>
          <article className="content-card"><div className="card-kicker"><span>API reliability</span><span>8 min</span></div><h3>API SLA verification</h3><p>Translate service promises into measurable terms, timestamped evidence and repeatable rule outcomes.</p><NextLink href="/insights/api-sla-verification">Read the guide</NextLink></article>
          <article className="content-card highlight"><div className="card-kicker"><span>Architecture</span><span>8 min</span></div><h3>Deterministic checks versus AI evaluation</h3><p>Compare reproducible rules with model judgement and design a hybrid pipeline without hiding uncertainty.</p><NextLink href="/insights/deterministic-vs-ai-evaluation">Read the comparison</NextLink></article>
          <article className="content-card blue"><div className="card-kicker"><span>Receipt format</span><span>9 min</span></div><h3>Anatomy of a cryptographic receipt</h3><p>Inspect the identifiers, criteria, evidence, check results and canonical commitment inside a portable record.</p><NextLink href="/insights/cryptographic-receipt-anatomy">Read the guide</NextLink></article>
          <article className="content-card highlight"><div className="card-kicker"><span>Benchmark 2026</span><span>Baseline</span></div><h3>AI agent evidence benchmark methodology</h3><p>Inspect the known-answer scenario design, reproduction record and deliberately zero-starting external verification register.</p><NextLink href="/insights/ai-agent-evidence-benchmark-2026">Read the methodology</NextLink></article>
          <article className="content-card"><div className="card-kicker"><span>Try it</span><span>Live MVP</span></div><h3>Test the model in a browser</h3><p>Create a deterministic receipt from supplied service evidence, export it and verify it again without trusting a dashboard.</p><NextLink href="/proof-engine">Open Proof Engine</NextLink></article>
        </div>
      </section>
    </PageFrame>
  );
}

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
        <SectionTitle index="01 / Featured" title="Technical perspective." />
        <div className="content-grid-2">
          <article className="content-card highlight"><div className="card-kicker"><span>16 August 2026</span><span>10 min</span></div><h3>Why autonomous AI services need verifiable receipts</h3><p>A practical model for turning promises, evidence and explicit checks into a portable result another system can independently recheck.</p><NextLink href="/insights/verifiable-ai-service-receipts">Read the article</NextLink></article>
          <article className="content-card blue"><div className="card-kicker"><span>Try it</span><span>Live MVP</span></div><h3>Test the model in a browser</h3><p>Create a deterministic receipt from supplied service evidence, export it and verify it again without trusting a dashboard.</p><NextLink href="/proof-engine">Open Proof Engine</NextLink></article>
        </div>
      </section>
    </PageFrame>
  );
}

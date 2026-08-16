import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { PublicActivity } from "../../components/public-activity";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "Public AI Service Verification Receipts",
  description: "Inspect voluntarily published PactVerity receipt summaries and cryptographic verification results without exposing private agreement or evidence data.",
  path: "/activity",
});

export default function ActivityPage() {
  return (
    <PageFrame>
      <PageHero
        index="02"
        label="Public evidence"
        title="Usage claims should be measurable."
        intro="This ledger reports genuine, voluntary publications from the working PactVerity Proof Engine. It stores anonymous receipt summaries—not customer names, agreement content or raw evidence."
        aside={<div className="page-hero-aside"><span>Source</span><strong>Live public API</strong><i aria-hidden="true" /><span>Identity tracking</span><strong>None</strong><i aria-hidden="true" /><span>Customer claim</span><strong>Only when evidenced</strong></div>}
      />
      <StatusBanner><strong>Important:</strong><span>A published receipt proves that the engine produced a self-consistent result from supplied inputs. Counts are not unique-user counts, revenue, customers, on-chain settlement or proof that the evidence was truthful.</span></StatusBanner>
      <section className="content-section shell">
        <SectionTitle index="01 / Live ledger" title="Public receipt activity—without inflated claims." text="Every displayed row is hash-deduplicated. A visitor must deliberately choose to publish it from the Proof Engine." />
        <PublicActivity />
      </section>
      <section className="content-section shell">
        <SectionTitle index="02 / What is stored" title="Minimum disclosure by design." text="The public record is intentionally narrow so that product usage can be evidenced without publishing commercially sensitive agreement data." />
        <div className="content-grid-2">
          <article className="content-card highlight"><div className="card-kicker"><span>Published</span><span>✓</span></div><h3>Cryptographic summary</h3><p>Receipt digest, pass/fail outcome, engine version, check counts, signature status and timestamps.</p></article>
          <article className="content-card"><div className="card-kicker"><span>Never stored here</span><span>×</span></div><h3>Private agreement data</h3><p>Service, provider, buyer, criteria, raw evidence, wallet address and signature are omitted from this public ledger.</p></article>
        </div>
      </section>
    </PageFrame>
  );
}

import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { PublicActivity } from "../../components/public-activity";
import { StructuredData, breadcrumbStructuredData, publicReceiptDatasetStructuredData } from "../../components/structured-data";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "Public AI Service Verification Receipts",
  description: "Inspect voluntarily published PactVerity receipt summaries and cryptographic verification results without exposing private agreement or evidence data.",
  path: "/activity",
});

export default function ActivityPage() {
  return (
    <PageFrame>
      <StructuredData data={[publicReceiptDatasetStructuredData, breadcrumbStructuredData("Public receipt activity", "/activity")]} />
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
      <section className="content-section shell">
        <SectionTitle index="03 / Methodology" title="How the public ledger should be interpreted." text="Publication is deliberate, privacy-minimised and separate from the private receipt used by the verifier." />
        <div className="article-copy">
          <p>A visitor first creates a receipt using the Proof Engine. The receipt remains local unless the visitor explicitly chooses to publish a summary. The public API records the digest and a narrow set of verification fields, then rejects duplicate publication of the same digest. This produces an inspectable activity record without turning private agreement terms into public content.</p>
          <p>The ledger is not an adoption counter. One person can create several receipts, and a receipt can represent a test rather than a commercial service. Counts therefore describe voluntary publications only. They must not be interpreted as customers, revenue, unique users, settled transactions or verified real-world delivery.</p>
          <p>Researchers and integrators can use the public JSON endpoint to inspect the same bounded records shown on this page. The dataset intentionally omits service names, counterparties, raw measurements, wallet addresses and signatures.</p>
        </div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="04 / Verification" title="A public summary is a pointer, not the whole proof." text="Independent verification requires the complete exported receipt, including the original criteria, evidence and check results." />
        <div className="content-grid-2">
          <article className="content-card highlight"><h3>What the digest protects</h3><p>If the complete receipt changes, recomputing its canonical SHA-256 commitment will no longer match the published digest. This helps expose altered records.</p></article>
          <article className="content-card blue"><h3>What remains private</h3><p>The public dataset cannot reconstruct omitted evidence or identify the parties. A reviewer needs the complete receipt from an authorised source to repeat every rule check.</p></article>
        </div>
      </section>
    </PageFrame>
  );
}

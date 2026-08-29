import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../../components/page-elements";
import { ReceiptShareActions } from "../../../components/receipt-share-actions";
import { StructuredData, breadcrumbStructuredData, publicReceiptStructuredData } from "../../../components/structured-data";
import { getPublicReceiptByHash, normalizeReceiptDigest } from "../../../lib/public-receipts";
import { absoluteUrl } from "../../../lib/seo";

type PageProps = { params: Promise<{ digest: string }> };

function shortDigest(digest: string) {
  return `${digest.slice(0, 14)}…${digest.slice(-12)}`;
}

async function loadReceipt(rawDigest: string) {
  const digest = normalizeReceiptDigest(rawDigest);
  if (!digest) return null;
  try {
    return await getPublicReceiptByHash(digest);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { digest } = await params;
  const receipt = await loadReceipt(digest);
  if (!receipt) return { title: "Receipt not found | PactVerity", robots: { index: false, follow: false } };

  const canonical = absoluteUrl(`/receipts/${receipt.payloadHash}`);
  const title = `Public receipt ${shortDigest(receipt.payloadHash)} | PactVerity`;
  const description = `Inspect the ${receipt.outcome.toUpperCase()} result, engine version, check counts and publication time for this privacy-minimised PactVerity receipt summary.`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: { title, description, url: canonical, type: "article", images: [] },
    twitter: { title, description, images: [] },
  };
}

export default async function PublicReceiptPage({ params }: PageProps) {
  const { digest } = await params;
  const receipt = await loadReceipt(digest);
  if (!receipt) notFound();

  return (
    <PageFrame>
      <StructuredData data={[
        publicReceiptStructuredData(receipt),
        breadcrumbStructuredData(`Receipt ${shortDigest(receipt.payloadHash)}`, `/receipts/${receipt.payloadHash}`, { name: "Public receipt activity", path: "/activity" }),
      ]} />
      <PageHero
        index="26"
        label="Public receipt summary"
        title="A permanent pointer to a voluntarily published receipt."
        intro="This page exposes only the privacy-minimised summary recorded by the public receipt ledger. It is designed for linking, citation and independent inspection without publishing private agreement terms or raw evidence."
        aside={<div className="page-hero-aside"><span>Outcome</span><strong>{receipt.outcome.toUpperCase()}</strong><i aria-hidden="true" /><span>Engine</span><strong>{receipt.engineVersion}</strong><i aria-hidden="true" /><span>Signature</span><strong>{receipt.signatureStatus === "valid" ? "Wallet signed" : "Unsigned"}</strong></div>}
      />
      <StatusBanner tone="blue"><strong>Evidence boundary:</strong><span>This record proves that a valid, self-consistent PactVerity receipt with this digest was voluntarily published. It does not prove that the omitted measurements were independently observed, complete or true.</span></StatusBanner>
      <section className="content-section shell">
        <SectionTitle index="01 / Summary" title="Open the record without inflating what it means." />
        <table className="data-table responsive-data-table"><caption className="sr-only">Public PactVerity receipt summary</caption><tbody>
          <tr><th scope="row" data-label="Field">SHA-256 receipt digest</th><td data-label="Value"><code className="wallet-value">{receipt.payloadHash}</code></td></tr>
          <tr><th scope="row" data-label="Field">Outcome</th><td data-label="Value"><span className={`activity-outcome activity-outcome-${receipt.outcome}`}>{receipt.outcome}</span></td></tr>
          <tr><th scope="row" data-label="Field">Checks</th><td data-label="Value">{receipt.checksPassed} passed / {receipt.checksFailed} failed</td></tr>
          <tr><th scope="row" data-label="Field">Engine version</th><td data-label="Value">{receipt.engineVersion}</td></tr>
          <tr><th scope="row" data-label="Field">Signature status</th><td data-label="Value">{receipt.signatureStatus === "valid" ? "Valid Solana wallet message signature was present on publication" : "Unsigned"}</td></tr>
          <tr><th scope="row" data-label="Field">Receipt issued</th><td data-label="Value"><time dateTime={receipt.receiptIssuedAt}>{new Date(receipt.receiptIssuedAt).toISOString()}</time></td></tr>
          <tr><th scope="row" data-label="Field">Summary published</th><td data-label="Value"><time dateTime={receipt.submittedAt}>{new Date(receipt.submittedAt).toISOString()}</time></td></tr>
        </tbody></table>
      </section>
      <section className="content-section shell">
        <SectionTitle index="02 / Inspect and share" title="Link to evidence, not a promotional claim." text="The JSON endpoint returns the same bounded fields and an explicit interpretation statement." />
        <ReceiptShareActions digest={receipt.payloadHash} />
        <p style={{ marginTop: 24 }}><a className="text-link" href={`/api/v1/public-receipts/${receipt.payloadHash}`}>Open machine-readable JSON <span aria-hidden="true">→</span></a></p>
      </section>
      <section className="content-section shell">
        <SectionTitle index="03 / Reproduce" title="The complete receipt remains necessary." text="A reviewer needs the authorised complete receipt to repeat its criteria, evidence checks and digest calculation." />
        <div className="content-grid-2">
          <article className="content-card highlight"><h3>What is public</h3><p>Digest, outcome, engine version, aggregate check counts, signature status and timestamps.</p></article>
          <article className="content-card"><h3>What is deliberately omitted</h3><p>Agreement identifiers, counterparties, raw measurements, criteria, wallet address, signature and commercially sensitive evidence.</p></article>
        </div>
      </section>
    </PageFrame>
  );
}

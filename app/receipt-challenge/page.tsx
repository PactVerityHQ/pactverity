import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { ReceiptChallenge } from "../../components/receipt-challenge";
import { StructuredData, breadcrumbStructuredData, receiptChallengeStructuredData } from "../../components/structured-data";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PactVerity Receipt Challenge and Public Leaderboard",
  description: "Reproduce PactVerity receipt benchmarks, submit public evidence and enter the leaderboard only after independent verification.",
  path: "/receipt-challenge",
});

export default function ReceiptChallengePage() {
  return <PageFrame>
    <StructuredData data={[receiptChallengeStructuredData, breadcrumbStructuredData("Receipt Challenge", "/receipt-challenge")]} />
    <PageHero index="23" label="Receipt Challenge" title="Reproduce it. Challenge it. Publish the evidence." intro="A free technical challenge for independent developers. There are no PVTY rewards, trading requirements or paid placements. Leaderboard entries are published only after the evidence can be reproduced." aside={<div className="page-hero-aside"><span>Entry fee</span><strong>Free</strong><i aria-hidden="true" /><span>Token reward</span><strong>None</strong><i aria-hidden="true" /><span>Verification</span><strong>Required</strong></div>} />
    <StatusBanner tone="blue"><strong>Evidence boundary:</strong><span>A submitted repository or receipt is not an integration, audit, customer or endorsement. Verification requires the exact environment, command, public evidence and matching receipt digest.</span></StatusBanner>
    <section className="content-section shell"><SectionTitle index="01 / Live programme" title="The public leaderboard begins at zero." text="Counts come from the live challenge register. Private contact details and unverified entries are never displayed." /><ReceiptChallenge /></section>
    <section className="content-section shell"><SectionTitle index="02 / Review rubric" title="Four gates prevent inflated claims." /><div className="content-grid-2"><article className="content-card highlight"><h3>1. Public inputs</h3><p>The repository, evidence and claimed result must be accessible without credentials or private customer material.</p></article><article className="content-card blue"><h3>2. Exact reproduction</h3><p>The submitted environment and command must execute without undocumented manual intervention.</p></article><article className="content-card"><h3>3. Matching commitment</h3><p>The reproduced receipt must match the disclosed SHA-256 commitment and expected pass or failure path.</p></article><article className="content-card"><h3>4. Limits disclosed</h3><p>The final entry records limitations and does not convert a test into a customer, revenue, audit or production-integration claim.</p></article></div></section>
    <section className="content-section shell"><SectionTitle index="03 / Seven-day activation" title="One technical proof each day—no trading incentive." text="This schedule is designed to create reproducible product evidence that developers can challenge publicly." /><div className="content-grid-3"><article className="content-card highlight"><h3>Days 1–2</h3><p>Publish the known-answer input, expected receipt and one deliberately tampered case. Invite reproduction, not investment.</p></article><article className="content-card blue"><h3>Days 3–5</h3><p>Show JavaScript, Python and edge-runtime reproductions with the exact environment and commands.</p></article><article className="content-card"><h3>Days 6–7</h3><p>Publish verified external entries, unresolved failures and a weekly evidence summary without converting submissions into integration claims.</p></article></div><p style={{ marginTop: 24 }}><a className="button button-dark" href="/media/pvty-seven-day-evidence-campaign-2026-08-29.md">Download campaign plan</a></p></section>
  </PageFrame>;
}

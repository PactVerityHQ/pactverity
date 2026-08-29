import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { ReceiptChallenge } from "../../components/receipt-challenge";
import { StructuredData, breadcrumbStructuredData } from "../../components/structured-data";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PactVerity Receipt Challenge and Public Leaderboard",
  description: "Reproduce PactVerity receipt benchmarks, submit public evidence and enter the leaderboard only after independent verification.",
  path: "/receipt-challenge",
});

export default function ReceiptChallengePage() {
  return <PageFrame>
    <StructuredData data={breadcrumbStructuredData("Receipt Challenge", "/receipt-challenge")} />
    <PageHero index="23" label="Receipt Challenge" title="Reproduce it. Challenge it. Publish the evidence." intro="A free technical challenge for independent developers. There are no PVTY rewards, trading requirements or paid placements. Leaderboard entries are published only after the evidence can be reproduced." aside={<div className="page-hero-aside"><span>Entry fee</span><strong>Free</strong><i aria-hidden="true" /><span>Token reward</span><strong>None</strong><i aria-hidden="true" /><span>Verification</span><strong>Required</strong></div>} />
    <StatusBanner tone="blue"><strong>Evidence boundary:</strong><span>A submitted repository or receipt is not an integration, audit, customer or endorsement. Verification requires the exact environment, command, public evidence and matching receipt digest.</span></StatusBanner>
    <section className="content-section shell"><SectionTitle index="01 / Live programme" title="The public leaderboard begins at zero." text="Counts come from the live challenge register. Private contact details and unverified entries are never displayed." /><ReceiptChallenge /></section>
    <section className="content-section shell"><SectionTitle index="02 / Review rubric" title="Four gates prevent inflated claims." /><div className="content-grid-2"><article className="content-card highlight"><h3>1. Public inputs</h3><p>The repository, evidence and claimed result must be accessible without credentials or private customer material.</p></article><article className="content-card blue"><h3>2. Exact reproduction</h3><p>The submitted environment and command must execute without undocumented manual intervention.</p></article><article className="content-card"><h3>3. Matching commitment</h3><p>The reproduced receipt must match the disclosed SHA-256 commitment and expected pass or failure path.</p></article><article className="content-card"><h3>4. Limits disclosed</h3><p>The final entry records limitations and does not convert a test into a customer, revenue, audit or production-integration claim.</p></article></div></section>
  </PageFrame>;
}

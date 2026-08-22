import { PageFrame, PageHero, StatusBanner } from "../../components/page-elements";
import { ReceiptRescueGame } from "../../components/receipt-rescue-game";
import { StructuredData, breadcrumbStructuredData, receiptRescueStructuredData } from "../../components/structured-data";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "Receipt Rescue — AI Evidence Verification Game",
  description: "Play PactVerity's free Receipt Rescue training game: inspect simulated AI-service receipts, spot SLA failures and detect tampering.",
  path: "/receipt-rescue",
});

export default function ReceiptRescuePage() {
  return (
    <PageFrame>
      <StructuredData data={[receiptRescueStructuredData, breadcrumbStructuredData("Receipt Rescue", "/receipt-rescue")]} />
      <PageHero className="rescue-page-hero" index="Play" label="Interactive training" title="Can you rescue the receipt?" intro="Inspect five simulated AI-service receipts. Separate a valid outcome from an SLA failure or a tampered commitment—then build your evidence instincts." aside={<div className="page-hero-aside"><span>Rounds</span><strong>5</strong><i aria-hidden="true" /><span>Wallet required</span><strong>No</strong><i aria-hidden="true" /><span>Rewards</span><strong>Points only</strong></div>} />
      <StatusBanner><strong>No token rewards:</strong><span>Receipt Rescue is a free educational simulation. It never requests a wallet, charges money or awards PVTY.</span></StatusBanner>
      <section className="proof-engine-section rescue-game-section shell"><ReceiptRescueGame /></section>
    </PageFrame>
  );
}

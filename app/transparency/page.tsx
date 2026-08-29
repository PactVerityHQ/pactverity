import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { PublicCampaignDashboard } from "../../components/public-campaign-dashboard";
import { TokenTrustDashboard } from "../../components/token-trust-dashboard";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({ title: "PactVerity Public Transparency Dashboard", description: "Review PactVerity's live product status, PVTY route availability, fixed supply and clearly separated deployment boundaries.", path: "/transparency" });

export default function TransparencyPage() {
  return <PageFrame>
    <PageHero index="15" label="Public transparency" title="Claims should have a status and a source." intro="This dashboard separates public product surfaces, token facts, market availability, simulation and future protocol work. The market tile refreshes from the live read-only route checker." />
    <StatusBanner tone="blue"><strong>Verification rule:</strong><span>A working API is not evidence of adoption. A fixed token is not evidence of liquidity. A passing health check is not an independent audit.</span></StatusBanner>
    <section className="content-section shell"><SectionTitle index="01 / Product status" title="Working surfaces and explicit boundaries." /><PublicCampaignDashboard /></section>
    <section className="content-section shell"><SectionTitle index="02 / Token trust" title="Live authorities, concentration, liquidity and activity." text="The token panel refreshes from public independent indexes and preserves unresolved legacy metadata as an action item." /><TokenTrustDashboard /></section>
    <section className="content-section shell"><SectionTitle index="03 / Primary evidence" title="Open the underlying public surfaces." /><ul className="check-list"><li><a className="text-link" href="/proof-engine">Proof Engine v1</a></li><li><a className="text-link" href="/api/v1/health">Known-answer API health check</a></li><li><a className="text-link" href="/api/v1/market-status">Live PVTY market-route status</a></li><li><a className="text-link" href="/api/v1/token-trust">Live PVTY trust JSON</a></li><li><a className="text-link" href="/activity">Public receipt activity</a></li><li><a className="text-link" href="/receipt-challenge">Receipt Challenge and verified leaderboard</a></li><li><a className="text-link" href="/phantom-readiness">Weekly Phantom-readiness report</a></li><li><a className="text-link" href="/token-verification">Token verification dossier</a></li><li><a className="text-link" href="/token-allocation">Implemented allocation, vesting, treasury and LP register</a></li><li><a className="text-link" href="/project-brief">Project brief and diligence boundaries</a></li><li><a className="text-link" href="https://explorer.solana.com/address/8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML" target="_blank" rel="noopener noreferrer">Canonical PVTY mint on Solana Explorer</a></li></ul></section>
  </PageFrame>;
}

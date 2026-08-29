import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { TokenTrustDashboard } from "../../components/token-trust-dashboard";
import { StructuredData, breadcrumbStructuredData, phantomReadinessStructuredData } from "../../components/structured-data";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PVTY Phantom Readiness Report",
  description: "Weekly evidence-led PVTY readiness report covering genuine activity, holder concentration, profile identity, liquidity and independent product evidence.",
  path: "/phantom-readiness",
});

const gates = [
  ["Canonical identity", "Action required", "Jupiter and Rugcheck still expose legacy identity in at least one indexed field."],
  ["Token authorities", "Pass", "Mint and freeze authorities are removed; canonical metadata is permanently immutable."],
  ["Holder distribution", "High risk", "The top 10 accounts hold most supply, including disclosed treasuries, vesting and pool accounts."],
  ["Liquidity", "High risk", "Founder-funded liquidity remains shallow. RugCheck now reports 99.4976% of LP supply locked until 29 August 2027."],
  ["Organic activity", "Action required", "Jupiter's Organic Score was 0/low at the baseline snapshot."],
  ["External product evidence", "Action required", "The public challenge starts with zero independently verified runs."],
] as const;

export default function PhantomReadinessPage() {
  return <PageFrame>
    <StructuredData data={[phantomReadinessStructuredData, breadcrumbStructuredData("PVTY Phantom Readiness Report", "/phantom-readiness")]} />
    <PageHero index="25" label="Phantom readiness" title="Measure genuine activity—not manufactured momentum." intro="This weekly report tracks the public signals relevant to wallet discovery and investor diligence. It does not reverse-engineer or promise Phantom ranking." aside={<div className="page-hero-aside"><span>Report cadence</span><strong>Weekly</strong><i aria-hidden="true" /><span>Paid activity</span><strong>Excluded</strong><i aria-hidden="true" /><span>Ranking promise</span><strong>None</strong></div>} />
    <StatusBanner tone="dark"><strong>Market-conduct rule:</strong><span>No wash trading, coordinated timed buys, founder self-trading, undisclosed incentives, fake holders or purchased engagement are counted as readiness.</span></StatusBanner>
    <section className="content-section shell"><SectionTitle index="01 / Live evidence" title="The current signal panel." text="Market and index values refresh from public sources. The dated downloadable report preserves the weekly baseline." /><TokenTrustDashboard /><p style={{ marginTop: 24 }}><a className="button button-dark" href="/media/phantom-readiness-report-2026-08-29.md">Download this week&apos;s report</a></p></section>
    <section className="content-section shell"><SectionTitle index="02 / Readiness gates" title="Six gates replace a vanity ranking target." /><table className="data-table responsive-data-table"><caption className="sr-only">PVTY Phantom readiness gates</caption><thead><tr><th>Gate</th><th>Status</th><th>Evidence boundary</th></tr></thead><tbody>{gates.map(([gate, status, evidence]) => <tr key={gate}><th scope="row" data-label="Gate">{gate}</th><td data-label="Status">{status}</td><td data-label="Evidence boundary">{evidence}</td></tr>)}</tbody></table></section>
    <section className="content-section shell"><SectionTitle index="03 / Weekly measures" title="The report will compare durable demand, not a single spike." /><div className="content-grid-3"><article className="content-card highlight"><h3>Market quality</h3><p>Unique traders, net buyers, organic volume, buy/sell balance, liquidity-to-valuation ratio and seven-day retention.</p></article><article className="content-card blue"><h3>Distribution quality</h3><p>Holder count, top-10 concentration, largest account, disclosed treasury balances and unexplained connected-wallet movements.</p></article><article className="content-card"><h3>Product evidence</h3><p>Published receipts, independently reproduced challenge runs, verified integrations, security review and unresolved blockers.</p></article></div></section>
    <section className="content-section shell"><SectionTitle index="04 / Action register" title="Completed controls and remaining external gates." /><table className="data-table responsive-data-table"><caption className="sr-only">PVTY readiness action register</caption><thead><tr><th>Action</th><th>Current boundary</th><th>Next evidence</th></tr></thead><tbody><tr><th scope="row" data-label="Action">Jupiter profile correction</th><td data-label="Current boundary">Public correction packet ready</td><td data-label="Next evidence">Jupiter publicly returns PactVerity / PVTY</td></tr><tr><th scope="row" data-label="Action">Phantom reclassification</th><td data-label="Current boundary">Automated; no manual outcome promised</td><td data-label="Next evidence">Warning removed or verification displayed</td></tr><tr><th scope="row" data-label="Action">Metadata immutability</th><td data-label="Current boundary">Finalized on Solana at 19:58:08 UTC on 29 August 2026</td><td data-label="Next evidence"><a href="https://explorer.solana.com/tx/MBM4vDWj1a66jEaDBuSANgfAj2cjeiLDjnPbsApgEQ9Nh76S3cr5dfFB8jr8cq44ExdNhbyX5MCh84bZgX8H4Pi" target="_blank" rel="noopener noreferrer">Verify transaction</a></td></tr><tr><th scope="row" data-label="Action">LP assurance</th><td data-label="Current boundary">4,337 LP locked until 29 August 2027</td><td data-label="Next evidence">Third-party wallet and scanner caches recognise the finalized lock</td></tr><tr><th scope="row" data-label="Action">Organic activity</th><td data-label="Current boundary">No manufactured trading</td><td data-label="Next evidence">Independent users, repeat traders and verified challenge runs</td></tr></tbody></table></section>
  </PageFrame>;
}

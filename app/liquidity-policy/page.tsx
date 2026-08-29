import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { TokenTrustDashboard } from "../../components/token-trust-dashboard";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PVTY Liquidity Decision and LP Control Policy",
  description: "Review PactVerity's current liquidity decision, live pool evidence, disclosed LP custody and measurable gates for any future deposit.",
  path: "/liquidity-policy",
});

const gates = [
  ["Canonical identity", "Jupiter publicly returns PactVerity / PVTY for the unchanged mint."],
  ["Organic activity", "Two consecutive weekly snapshots move above Jupiter's low Organic Score label without paid, coordinated or self-trading activity."],
  ["Product evidence", "At least three external Receipt Challenge entries are independently reproduced and published."],
  ["Transaction disclosure", "Any proposed deposit states the exact assets, post-deposit ownership, withdrawal control and LP-custody effect before signing."],
] as const;

export default function LiquidityPolicyPage() {
  return <PageFrame>
    <PageHero index="26" label="Liquidity policy" title="Do not deepen liquidity to manufacture movement." intro="The current decision is to preserve the disclosed LP position and reassess only after metadata, organic activity and product-evidence gates improve. This is a market-quality decision, not a price forecast." aside={<div className="page-hero-aside"><span>Decision</span><strong>Do not add now</strong><i aria-hidden="true" /><span>Next review</span><strong>After 5 September</strong><i aria-hidden="true" /><span>Wallet action</span><strong>None authorised</strong></div>} />
    <StatusBanner tone="dark"><strong>Decision boundary:</strong><span>No liquidity is being added to move price, defend market capitalisation, absorb sellers or influence ranking. Any future deposit requires a separate disclosed proposal and the existing 2-of-3 vault approvals.</span></StatusBanner>

    <section className="content-section shell">
      <SectionTitle index="01 / Current evidence" title="The pool is live, founder-funded and shallow." text="Values below refresh from public market and token sources. They can change after the page is loaded." />
      <TokenTrustDashboard />
    </section>

    <section className="content-section shell">
      <SectionTitle index="02 / Decision" title="Additional founder liquidity is deferred." text="More liquidity may reduce slippage, but it cannot create product demand, independent users or an organic market. Adding capital before those signals improve would expose more founder funds without resolving the core readiness gaps." />
      <div className="content-grid-3">
        <article className="content-card highlight"><div className="card-kicker"><span>Capital</span><span>Preserved</span></div><h3>No deposit now</h3><p>The existing position remains under the disclosed Liquidity Squads vault. No new wallet approval is implied by this policy.</p></article>
        <article className="content-card blue"><div className="card-kicker"><span>LP custody</span><span>99.4976%</span></div><h3>Time lock executed</h3><p>A net 4,337 Raydium LP tokens are locked through Streamflow until 29 August 2027 at 18:00 UTC. The lock cannot be cancelled, transferred or topped up.</p></article>
        <article className="content-card"><div className="card-kicker"><span>Purpose</span><span>Quality</span></div><h3>Demand before depth</h3><p>Metadata correction, reproducible developer evidence and organic activity come before any reassessment.</p></article>
      </div>
    </section>

    <section className="content-section shell">
      <SectionTitle index="03 / Reassessment gates" title="Four public conditions must be checked first." />
      <table className="data-table responsive-data-table"><caption className="sr-only">PVTY liquidity reassessment gates</caption><thead><tr><th scope="col">Gate</th><th scope="col">Required evidence</th></tr></thead><tbody>{gates.map(([gate, evidence]) => <tr key={gate}><th scope="row" data-label="Gate">{gate}</th><td data-label="Required evidence">{evidence}</td></tr>)}</tbody></table>
      <p style={{ marginTop: 24 }}><a className="text-link" href="/token/pvty-liquidity-policy-v1.json">Open the machine-readable policy <span aria-hidden="true">→</span></a> · <a className="text-link" href="/token/pvty-control-register-2026-08-29.json">Inspect LP ownership and the control register <span aria-hidden="true">→</span></a></p>
    </section>

    <section className="content-section shell">
      <SectionTitle index="04 / Prohibited purpose" title="Liquidity will not be used as a price-control tool." />
      <ul className="check-list"><li>No deposit whose stated purpose is to move price or market capitalisation.</li><li>No founder self-trading, wash volume or coordinated timed purchases.</li><li>No undisclosed intervention to absorb sales or imply independent demand.</li><li>No claim that 100% of LP supply is locked: the Streamflow fee and residual vault balance remain separately disclosed.</li></ul>
    </section>
  </PageFrame>;
}

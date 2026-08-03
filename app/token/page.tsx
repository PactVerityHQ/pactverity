import type { Metadata } from "next";
import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";

export const metadata: Metadata = {
  title: "Token",
  description: "Proposed PactLayer token utility, draft economics, launch status and safety disclosures.",
  openGraph: { title: "PactLayer token — not issued", description: "Proposed utility, illustrative economics and the truthful pre-launch status." },
  twitter: { card: "summary", title: "PactLayer token — not issued", description: "No mint, sale, price or official token exists today." },
};

const allocations = [
  ["45%", "Network work rewards", "Illustratively released over 10 years after utility activation, within annual caps and for verified work—not passive holding."],
  ["20%", "Integrations and ecosystem", "Milestone-based grants with transparent vesting and unused grants returned to the protocol treasury."],
  ["15%", "Core contributors", "Illustrative 12-month cliff followed by 48 months linear vesting: 60 months total from grant date."],
  ["10%", "Protocol treasury", "Time-locked, publicly disclosed wallets with multisignature controls."],
  ["5%", "Security and audits", "Reserved for reviews, monitoring, research and responsible disclosure."],
  ["5%", "Community and liquidity", "Only after live utility; no promise of a price floor or exchange listing."],
];

export default function TokenPage() {
  return (
    <PageFrame>
      <PageHero
        index="02"
        label="Token"
        title="Collateral for work—not a payment tax."
        intro="The proposed PactLayer token would give providers and verifiers something valuable to lose if they act dishonestly. Customers would continue paying for services in stablecoins."
        aside={<div className="page-hero-aside"><span>Status</span><strong>Not issued</strong><i /><span>Symbol</span><strong>To be announced</strong><i /><span>Official mint</span><strong>None</strong></div>}
      />
      <StatusBanner><strong>Pre-launch:</strong><span>No official PactLayer token is available. Do not send funds or trust private sale links.</span></StatusBanner>
      <section className="content-section shell">
        <SectionTitle index="01 / Utility" title="The token secures behaviour." text="The network token is designed as working collateral. It is not intended to replace the stablecoin used for ordinary service payments." />
        <div className="content-grid-3">
          <article className="content-card blue"><div className="card-kicker"><span>Providers</span><i /></div><h3>Stake to accept work</h3><p>Providers lock network tokens for eligibility and post a separate stablecoin performance bond for each protected exposure.</p></article>
          <article className="content-card"><div className="card-kicker"><span>Verifiers</span><i /></div><h3>Stake to verify</h3><p>Verifiers lock tokens before receiving paid assignments. Dishonest or collusive attestations can be challenged and slashed.</p></article>
          <article className="content-card highlight"><div className="card-kicker"><span>Network</span><span>✓</span></div><h3>Govern after utility</h3><p>Only after the protocol matures may holders vote on selected parameters such as verifier requirements and treasury grants.</p></article>
        </div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="02 / Two-asset model" title="Stable protection. Slashable coordination." text="Using separate assets reduces direct dependence on network-token volatility. It cannot guarantee a refund or remove stablecoin, collateral and contract risk." />
        <table className="data-table">
          <caption className="sr-only">Separate roles for stablecoins and the proposed PactLayer network token</caption>
          <thead><tr><th>Asset</th><th>Purpose</th><th>Why</th></tr></thead>
          <tbody>
            <tr><th>Stablecoin</th><td>Buyer service payment plus a separate provider performance bond.</td><td>Unused payment escrow returns first. Defined compensation can then use the provider&apos;s stablecoin bond, up to the disclosed cap and subject to contract risk.</td></tr>
            <tr><th>Network token</th><td>Provider eligibility stake, verifier staking, slashing and later governance.</td><td>Creates an additional consequence for provable misconduct. Token slashing does not promise customer repayment or replace stablecoin claims.</td></tr>
          </tbody>
        </table>
        <div className="callout" style={{ marginTop: 28 }}><h3>Slashing destination is not final.</h3><p>The approved rules must state whether slashed stake is retired, rewards a successful challenger or supports network security. Token slashing is not customer insurance, and every decision needs a challenge window before finality.</p></div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="03 / Draft economics" title="Illustrative—not final." text="This 100 million fixed-cap model is a design proposal only. No supply, allocation, valuation, sale or vesting has been approved." />
        <p className="token-scenario-note">Illustrative scenario only · allocations confer no equity, revenue entitlement, redemption or guaranteed value · any release period would begin only after approved token utility activates</p>
        <div className="allocation-strip" aria-label="Illustrative token allocation">
          <span style={{ flex: 45 }}>45%</span><span style={{ flex: 20 }}>20%</span><span style={{ flex: 15 }}>15%</span><span style={{ flex: 10 }}>10%</span><span style={{ flex: 5 }}>5%</span><span style={{ flex: 5 }}>5%</span>
        </div>
        <div className="content-grid-3 allocation-cards">
          {allocations.map(([amount, title, text]) => <article className="allocation-card" key={title}><strong>{amount}</strong><div><h3>{title}</h3><p>{text}</p></div></article>)}
        </div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="04 / Availability" title="There is nothing legitimate to buy yet." text="A genuine purchase flow can only open after the mint, authorities, audit status and liquidity are publicly verified." />
        <div className="content-grid-2">
          <div className="token-status-card"><div className="status-line"><span className="status-dot" aria-hidden="true" />Current token facts</div><dl><div><dt>Blockchain</dt><dd>Solana planned</dd></div><div><dt>Mint address</dt><dd>Not deployed</dd></div><div><dt>Price</dt><dd>Not established</dd></div><div><dt>Public sale</dt><dd>Not open</dd></div><div><dt>Audit</dt><dd>No completed audit</dd></div></dl><p className="status-note">Any token claiming to be PactLayer today should be treated as unaffiliated.</p></div>
          <div><h3 className="large-card-title">How purchase may work after launch</h3><p className="large-copy">The verified mint address would appear on this website. Subject to route availability and eligibility, users may be linked to a disclosed non-custodial Solana aggregator to review and approve a swap in their own wallet.</p><NextLink href="/buy">Read the purchase-safety guide</NextLink></div>
        </div>
      </section>
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">No hidden sale</p><h2>Utility must exist before liquidity.</h2></div><NextLink href="/roadmap">View launch gates</NextLink></div></section>
    </PageFrame>
  );
}

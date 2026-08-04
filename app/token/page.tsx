import type { Metadata } from "next";
import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";

export const metadata: Metadata = {
  title: "Token",
  description: "PACT utility, selected 50 million fixed-supply specification, creation status and safety disclosures.",
  openGraph: { title: "PACT token — creation pending", description: "The selected Solana specification, proposed utility and truthful pre-launch status." },
  twitter: { card: "summary", title: "PACT token — creation pending", description: "50 million fixed supply selected. No mint or sale is live yet." },
};

const allocations = [
  ["45% · 22.5M", "Network work rewards", "Proposed release over 10 years after utility activation, within annual caps and for verified work—not passive holding."],
  ["20% · 10M", "Integrations and ecosystem", "Proposed milestone-based grants with transparent vesting and unused grants returned to the protocol treasury."],
  ["15% · 7.5M", "Core contributors", "Proposed 12-month cliff followed by 48 months linear vesting: 60 months total from grant date."],
  ["10% · 5M", "Protocol treasury", "Proposed time-locking with publicly disclosed wallets and multisignature controls."],
  ["5% · 2.5M", "Security and audits", "Proposed reserve for reviews, monitoring, research and responsible disclosure."],
  ["5% · 2.5M", "Community and liquidity", "Only after live utility; no promise of a price floor, resale market or exchange listing."],
];

export default function TokenPage() {
  return (
    <PageFrame>
      <PageHero
        index="02"
        label="Token"
        title="Fixed supply. Working collateral."
        intro="PactLayer's Proof Engine v1 is working and public. PACT is specified as future slashable network collateral for providers and verifiers, but the owner-signed Solana mint has not been created and no public sale is active."
        aside={<div className="page-hero-aside"><span>Status</span><strong>Creation pending</strong><i aria-hidden="true" /><span>Symbol</span><strong>PACT</strong><i aria-hidden="true" /><span>Official mint</span><strong>Not published</strong></div>}
      />
      <StatusBanner><strong>Product live; token pending:</strong><span>Use the Proof Engine now. No official PACT mint or purchase contract is live, so do not send SOL or trust private sale links.</span><NextLink href="/proof-engine">Open Proof Engine</NextLink></StatusBanner>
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
          <thead><tr><th scope="col">Asset</th><th scope="col">Purpose</th><th scope="col">Why</th></tr></thead>
          <tbody>
            <tr><th scope="row">Stablecoin</th><td>Buyer service payment plus a separate provider performance bond.</td><td>Unused payment escrow returns first. Defined compensation can then use the provider&apos;s stablecoin bond, up to the disclosed cap and subject to contract risk.</td></tr>
            <tr><th scope="row">Network token</th><td>Provider eligibility stake, verifier staking, slashing and later governance.</td><td>Creates an additional consequence for provable misconduct. Token slashing does not promise customer repayment or replace stablecoin claims.</td></tr>
          </tbody>
        </table>
        <div className="callout" style={{ marginTop: 28 }}><h3>Slashing destination is not final.</h3><p>The approved rules must state whether slashed stake is retired, rewards a successful challenger or supports network security. Token slashing is not customer insurance, and every decision needs a challenge window before finality.</p></div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="03 / Supply and distribution" title="50 million fixed cap selected." text="The owner-signed flow is configured for exactly 50,000,000 PACT with 9 decimals and no freeze authority. It mints the full supply to the associated token account controlled by the published owner wallet and permanently removes mint authority. The allocation policy below remains proposed until wallets and vesting are implemented on-chain." />
        <p className="token-scenario-note">Proposed distribution · allocations confer no equity, revenue entitlement, redemption or guaranteed value · treasury transfers and locks must be published before any sale</p>
        <div className="allocation-strip" aria-hidden="true">
          <span style={{ flex: 45 }}>45%</span><span style={{ flex: 20 }}>20%</span><span style={{ flex: 15 }}>15%</span><span style={{ flex: 10 }}>10%</span><span style={{ flex: 5 }}>5%</span><span style={{ flex: 5 }}>5%</span>
        </div>
        <div className="content-grid-3 allocation-cards">
          {allocations.map(([amount, title, text]) => <article className="allocation-card" key={title}><strong>{amount}</strong><div><h3>{title}</h3><p>{text}</p></div></article>)}
        </div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="04 / Availability" title="The purchase function is locked." text="A genuine SOL purchase can only open after the mint, fixed supply, sale program, inventory, operator terms and exact rate are publicly verified." />
        <div className="content-grid-2">
          <div className="token-status-card"><div className="status-line"><span className="status-dot" aria-hidden="true" />Current token facts</div><dl><div><dt>Blockchain</dt><dd>Solana mainnet configured</dd></div><div><dt>Symbol / decimals</dt><dd>PACT / 9</dd></div><div><dt>Maximum supply</dt><dd>50,000,000</dd></div><div><dt>Mint address</dt><dd>Not deployed</dd></div><div><dt>Owner / proposed SOL treasury</dt><dd className="wallet-value">6bEMS52m1Ue4wb3feKx8b8hSnvijracVN2ad1tA5mpck</dd></div><div><dt>PACT treasury token account</dt><dd>Created with the mint and published after verification</dd></div><div><dt>Public sale</dt><dd>Not open</dd></div><div><dt>Reference</dt><dd>$0.01 at launch snapshot only</dd></div></dl><p className="status-note">Any token claiming to be PACT before the full mint appears here should be treated as unaffiliated.</p></div>
          <div><h3 className="large-card-title">How the planned SOL purchase works</h3><p className="large-copy">A buyer would approve one atomic Solana transaction: the verified sale program transfers PACT to the buyer and routes the agreed SOL to the disclosed treasury. The exact PACT-per-SOL rate, all fees and the full mint must be shown before signing. Because SOL moves against USD, $0.01 is only a launch-time reference—not a permanent dollar price.</p><NextLink href="/buy">Read the purchase-safety guide</NextLink></div>
        </div>
        <div className="callout" style={{ marginTop: 28 }}><h3>Two separate flows.</h3><p>SOL is the planned asset for buying PACT. Supported stablecoins are planned for paying for PactLayer-protected services.</p></div>
      </section>
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">No hidden sale</p><h2>Mint first. Verify everything. Then sell.</h2></div><NextLink href="/roadmap">View launch gates</NextLink></div></section>
    </PageFrame>
  );
}

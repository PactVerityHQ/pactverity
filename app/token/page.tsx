import type { Metadata } from "next";
import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";

export const metadata: Metadata = {
  title: "Token",
  description: "PACT's selected 50 million fixed-supply specification, planned collateral utility, undeployed status and safety disclosures.",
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
        title="Fixed supply specified. Collateral utility planned."
        intro="PACT's owner-signed mainnet creation flow is enabled for exactly 50,000,000 tokens. No official mint exists until both wallet approvals reach finalized Solana state and the result is independently verified and published; no public sale is active."
        aside={<div className="page-hero-aside"><span>Status</span><strong>Owner signature pending</strong><i aria-hidden="true" /><span>Symbol</span><strong>PACT</strong><i aria-hidden="true" /><span>Official mint</span><strong>Not published</strong></div>}
      />
      <StatusBanner><strong>Mainnet creation enabled; owner approval pending:</strong><span>The restricted launch console can now create and permanently cap the supply. Until a finalized mint is published here, no official PACT mint or purchase contract is live—do not send SOL or trust private sale links.</span><NextLink href="/technology/solana">Inspect the Solana build</NextLink></StatusBanner>
      <section className="content-section shell">
        <SectionTitle index="01 / Planned utility" title="How PACT is intended to secure behaviour." text="If the Solana protocol is built and approved for launch, PACT could serve as working collateral. It would not replace the stablecoin proposed for ordinary service payments." />
        <div className="content-grid-3">
          <article className="content-card blue"><div className="card-kicker"><span>Providers</span><i /></div><h3>Potential eligibility stake</h3><p>Under the proposed model, providers would lock PACT for eligibility and post a separate stablecoin performance bond for each protected exposure.</p></article>
          <article className="content-card"><div className="card-kicker"><span>Verifiers</span><i /></div><h3>Potential verifier stake</h3><p>Future verifiers would lock PACT before receiving assignments. Any challenge or slashing mechanism would require deployed, reviewed rules.</p></article>
          <article className="content-card highlight"><div className="card-kicker"><span>Network</span><span>?</span></div><h3>Possible later governance</h3><p>Only if the protocol matures might holders vote on selected parameters such as verifier requirements and treasury grants.</p></article>
        </div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="02 / Proposed two-asset model" title="Planned stable-value protection. Planned slashable coordination." text="If deployed, separate assets could reduce direct dependence on network-token volatility. They could not guarantee a refund or remove stablecoin, collateral and contract risk." />
        <table className="data-table">
          <caption className="sr-only">Separate roles for stablecoins and the proposed PactLayer network token</caption>
          <thead><tr><th scope="col">Asset</th><th scope="col">Purpose</th><th scope="col">Why</th></tr></thead>
          <tbody>
            <tr><th scope="row">Proposed stablecoin</th><td>Would fund buyer service payment plus a separate provider performance bond.</td><td>The intended rules would return unused payment escrow first, then could use the provider&apos;s stablecoin bond for defined compensation up to a disclosed cap and subject to contract risk.</td></tr>
            <tr><th scope="row">PACT — not created</th><td>Specified for provider eligibility stake, verifier staking, slashing and possible later governance.</td><td>Could create an additional consequence for provable misconduct. Token slashing would not promise customer repayment or replace stablecoin claims.</td></tr>
          </tbody>
        </table>
        <div className="callout" style={{ marginTop: 28 }}><h3>Slashing destination is not final.</h3><p>The approved rules must state whether slashed stake is retired, rewards a successful challenger or supports network security. Token slashing is not customer insurance, and every decision needs a challenge window before finality.</p></div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="03 / Supply and distribution" title="50 million fixed cap configured." text="The enabled owner-signed launch flow creates exactly 50,000,000 PACT with 9 decimals and no freeze authority, mints the full supply to the associated token account controlled by the published owner wallet and permanently removes mint authority. No mint exists until that action is finalized; the allocation policy below remains proposed until wallets and vesting are implemented on-chain." />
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
          <div className="token-status-card"><div className="status-line"><span className="status-dot" aria-hidden="true" />Current token facts</div><dl><div><dt>Target network</dt><dd>Solana mainnet; account creation pending</dd></div><div><dt>Specified symbol / decimals</dt><dd>PACT / 9</dd></div><div><dt>Specified maximum supply</dt><dd>50,000,000</dd></div><div><dt>Reserved canonical address</dt><dd className="wallet-value">8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML</dd></div><div><dt>On-chain mint status</dt><dd>Not created; owner signature pending</dd></div><div><dt>Owner / proposed SOL treasury</dt><dd className="wallet-value">6bEMS52m1Ue4wb3feKx8b8hSnvijracVN2ad1tA5mpck</dd></div><div><dt>PACT treasury token account</dt><dd>Not created</dd></div><div><dt>Public sale</dt><dd>Not open</dd></div><div><dt>Illustrative reference</dt><dd>$0.01; no active price</dd></div></dl><p className="status-note">The reserved address is not a token until its SPL mint account and fixed supply are finalized. Any other token claiming to be PACT should be treated as unaffiliated.</p></div>
          <div><h3 className="large-card-title">How a future SOL purchase would work</h3><p className="large-copy">A buyer would approve one atomic Solana transaction: a verified sale program would transfer PACT to the buyer and route the agreed SOL to the disclosed treasury. The exact PACT-per-SOL rate, all fees and the full mint would need to be shown before signing. Because SOL moves against USD, $0.01 is only an illustrative launch reference—not a current or permanent dollar price.</p><NextLink href="/buy">Read the purchase-safety guide</NextLink></div>
        </div>
        <div className="callout" style={{ marginTop: 28 }}><h3>Two proposed future flows.</h3><p>SOL is the proposed asset for a possible PACT sale. Supported stablecoins are proposed for paying for services if the PactLayer value layer is deployed. Neither flow is active.</p></div>
      </section>
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">No hidden sale</p><h2>Mint first. Verify everything. Then sell.</h2></div><NextLink href="/roadmap">View launch gates</NextLink></div></section>
    </PageFrame>
  );
}

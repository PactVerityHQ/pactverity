import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PVTY Token on Solana - Supply, Mint and Utility",
  description: "Verify PVTY's fixed 50 million Solana supply, official mint address, removed authorities, treasury concentration and planned collateral utility.",
  path: "/token",
});

const allocations = [
  ["12.5% · 6.25M", "Founder", "Adopted 12-month cliff followed by 36 months of monthly linear vesting; implementation remains pending until the public contract is funded."],
  ["22.5% · 11.25M", "Development and security", "Product engineering, infrastructure, independent review and remediation under disclosed treasury control."],
  ["25% · 12.5M", "Ecosystem and builders", "Milestone-based grants, integrations and reproducible developer work; unused awards remain in treasury."],
  ["15% · 7.5M", "Community incentives", "Documented participation programmes without paid holders, artificial activity or undisclosed promotion."],
  ["10% · 5M", "Liquidity", "Pool seeding and future depth; pool transactions, LP ownership and any lock must be published."],
  ["15% · 7.5M", "Operations and reserve", "Legal, administration, continuity and contingency costs under disclosed treasury control."],
];

export default function TokenPage() {
  return (
    <PageFrame>
      <PageHero
        index="02"
        label="Token"
        title="Fixed supply live. Collateral utility planned."
        intro="Exactly 50,000,000 PVTY are finalized on Solana mainnet. Mint and freeze authorities are permanently removed, and the official mint address and treasury token account are published for independent verification."
        aside={<div className="page-hero-aside"><span>Status</span><strong>Mint finalized</strong><i aria-hidden="true" /><span>Symbol</span><strong>PVTY</strong><i aria-hidden="true" /><span>Network</span><strong>Solana mainnet</strong></div>}
      />
      <StatusBanner><strong>Official mint finalized:</strong><span>The fixed supply and removed authorities can be verified directly from Solana. Always match the complete mint address before interacting with PVTY.</span><a href="https://explorer.solana.com/address/8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML" target="_blank" rel="noopener noreferrer">Verify on Solana Explorer</a></StatusBanner>
      <section className="content-section shell">
        <SectionTitle index="Verified authority status" title="The supply cannot be increased or frozen." text="Finalized Solana state is authoritative. The mint-authority and freeze-authority option fields are both zero. Wallet or scanner labels can lag behind the chain after a new token is created." />
        <div className="content-grid-3">
          <article className="content-card highlight"><div className="card-kicker"><span>Mint authority</span><span>✓</span></div><h3>Permanently removed</h3><p>No wallet can create additional PVTY. The finalized supply is exactly 50,000,000.</p></article>
          <article className="content-card highlight"><div className="card-kicker"><span>Freeze authority</span><span>✓</span></div><h3>Permanently removed</h3><p>No issuer authority can freeze a holder’s standard SPL token account.</p></article>
          <article className="content-card"><div className="card-kicker"><span>Metadata</span><span>Updated</span></div><h3>PactVerity / PVTY is official</h3><p>On-chain metadata now publishes PactVerity, PVTY, pactverity.com and the official token image. Third-party indexes may temporarily retain the former PactLayer / PACT label while their manual review completes. The mint address is unchanged.</p></article>
        </div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="01 / Planned utility" title="How PVTY is intended to secure behaviour." text="If the Solana protocol is built and approved for launch, PVTY could serve as working collateral. It would not replace the stablecoin proposed for ordinary service payments." />
        <div className="content-grid-3">
          <article className="content-card blue"><div className="card-kicker"><span>Providers</span><i /></div><h3>Potential eligibility stake</h3><p>Under the proposed model, providers would lock PVTY for eligibility and post a separate stablecoin performance bond for each protected exposure.</p></article>
          <article className="content-card"><div className="card-kicker"><span>Verifiers</span><i /></div><h3>Potential verifier stake</h3><p>Future verifiers would lock PVTY before receiving assignments. Any challenge or slashing mechanism would require deployed, reviewed rules.</p></article>
          <article className="content-card highlight"><div className="card-kicker"><span>Network</span><span>?</span></div><h3>Possible later governance</h3><p>Only if the protocol matures might holders vote on selected parameters such as verifier requirements and treasury grants.</p></article>
        </div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="02 / Proposed two-asset model" title="Planned stable-value protection. Planned slashable coordination." text="If deployed, separate assets could reduce direct dependence on network-token volatility. They could not guarantee a refund or remove stablecoin, collateral and contract risk." />
        <table className="data-table">
          <caption className="sr-only">Separate roles for stablecoins and the proposed PactVerity network token</caption>
          <thead><tr><th scope="col">Asset</th><th scope="col">Purpose</th><th scope="col">Why</th></tr></thead>
          <tbody>
            <tr><th scope="row">Proposed stablecoin</th><td>Would fund buyer service payment plus a separate provider performance bond.</td><td>The intended rules would return unused payment escrow first, then could use the provider&apos;s stablecoin bond for defined compensation up to a disclosed cap and subject to contract risk.</td></tr>
            <tr><th scope="row">PVTY — fixed supply live</th><td>Intended for future provider eligibility stake, verifier staking, slashing and possible later governance.</td><td>Could create an additional consequence for provable misconduct after reviewed programs are deployed. Token slashing would not promise customer repayment or replace stablecoin claims.</td></tr>
          </tbody>
        </table>
        <div className="callout" style={{ marginTop: 28 }}><h3>Slashing destination is not final.</h3><p>The approved rules must state whether slashed stake is retired, rewards a successful challenger or supports network security. Token slashing is not customer insurance, and every decision needs a challenge window before finality.</p></div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="03 / Supply and distribution" title="50 million fixed cap finalized." text="Exactly 50,000,000 PVTY with 9 decimals were minted to the associated token account controlled by the published owner wallet. Mint and freeze authorities are permanently removed. The pre-liquidity allocation policy is adopted, but transfers and vesting remain pending until their public transactions exist." />
        <p className="token-scenario-note">Adopted pre-liquidity policy · not yet transferred or vested · allocations confer no equity, revenue entitlement, redemption or guaranteed value</p>
        <div className="allocation-strip" aria-hidden="true">
          <span style={{ flex: 12.5 }}>12.5%</span><span style={{ flex: 22.5 }}>22.5%</span><span style={{ flex: 25 }}>25%</span><span style={{ flex: 15 }}>15%</span><span style={{ flex: 10 }}>10%</span><span style={{ flex: 15 }}>15%</span>
        </div>
        <div className="content-grid-3 allocation-cards">
          {allocations.map(([amount, title, text]) => <article className="allocation-card" key={title}><strong>{amount}</strong><div><h3>{title}</h3><p>{text}</p></div></article>)}
        </div>
        <p style={{ marginTop: 24 }}><NextLink href="/token-allocation">Read the full allocation, vesting and liquidity policy</NextLink></p>
      </section>
      <section className="content-section shell">
        <SectionTitle index="04 / Availability" title="PVTY is live. A market route is not assumed." text="The official page performs a read-only Jupiter route check. PactVerity does not operate a public sale, and no Raydium pool or executable Jupiter route should be assumed unless independently visible at the time of a proposed transaction." />
        <div className="content-grid-2">
          <div className="token-status-card"><div className="status-line"><span className="status-dot" aria-hidden="true" />Verified token facts</div><dl><div><dt>Network</dt><dd>Solana mainnet</dd></div><div><dt>Symbol / decimals</dt><dd>PVTY / 9</dd></div><div><dt>Finalized supply</dt><dd>50,000,000</dd></div><div><dt>Official mint</dt><dd className="wallet-value">8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML</dd></div><div><dt>Mint authority</dt><dd>Permanently removed</dd></div><div><dt>Freeze authority</dt><dd>None</dd></div><div><dt>Owner wallet</dt><dd className="wallet-value">6bEMS52m1Ue4wb3feKx8b8hSnvijracVN2ad1tA5mpck</dd></div><div><dt>PVTY treasury token account</dt><dd className="wallet-value">B9RmyGL2Q4YdknWbuJTq6RnbVaLzB9gxxEtmETWc4PgD</dd></div><div><dt>Buying method</dt><dd>Independent DEX</dd></div><div><dt>Price</dt><dd>Live market quote</dd></div></dl><p className="status-note">Only the complete mint address identifies official PVTY. Route availability and price depend on current independent liquidity.</p></div>
          <div><h3 className="large-card-title">Check PVTY market status</h3><p className="large-copy">The official page checks whether Jupiter currently detects a SOL-to-PVTY route. A negative result means there is no verified route through that check. If third-party liquidity later becomes available, always paste and compare the full canonical mint before considering a transaction.</p><NextLink href="/buy">Open market status</NextLink></div>
        </div>
        <div className="callout" style={{ marginTop: 28 }}><h3>No public sale is active.</h3><p>PactVerity does not sell PVTY through this website. Any future independent market liquidity would be separate from the proposed stablecoin service-payment and settlement model. Token existence does not mean the service-settlement layer is live.</p></div>
      </section>
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Market status</p><h2>Verify the mint. Check whether a route exists.</h2></div><NextLink href="/buy">Check route status</NextLink></div></section>
    </PageFrame>
  );
}

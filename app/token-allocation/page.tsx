import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PVTY Allocation and Vesting",
  description: "PactVerity's adopted pre-liquidity PVTY allocation schedule, founder vesting terms, treasury controls, market-conduct policy and launch disclosures.",
  path: "/token-allocation",
});

const allocations = [
  ["Founder", "12.5%", "6,250,000", "12-month cliff, then monthly linear vesting over 36 months; no launch unlock."],
  ["Development and security", "22.5%", "11,250,000", "Product engineering, infrastructure, independent review and remediation; treasury-controlled and disclosed."],
  ["Ecosystem and builders", "25%", "12,500,000", "Milestone-based grants, integrations and reproducible developer work; unused awards remain in treasury."],
  ["Community incentives", "15%", "7,500,000", "Documented participation programmes; no paid holders, artificial activity or undisclosed promotion."],
  ["Liquidity", "10%", "5,000,000", "Pool seeding and future depth; deployment, LP ownership and locking evidence must be published."],
  ["Operations and reserve", "15%", "7,500,000", "Legal, administration, continuity and contingency costs under disclosed treasury control."],
] as const;

export default function TokenAllocationPage() {
  return <PageFrame>
    <PageHero index="20" label="Pre-liquidity policy" title="Allocation first. Evidence before trading." intro="This adopted schedule defines the intended destination of all 50,000,000 PVTY before liquidity is created. It does not pretend that transfers, vesting contracts or LP locks already exist: each becomes effective only when its public on-chain transaction is linked here." aside={<div className="page-hero-aside"><span>Fixed supply</span><strong>50,000,000</strong><i aria-hidden="true" /><span>Founder allocation</span><strong>12.5%</strong><i aria-hidden="true" /><span>On-chain implementation</span><strong>Pending</strong></div>} />
    <StatusBanner tone="blue"><strong>Implementation status:</strong><span>The policy is published. Separate treasury addresses, token transfers and founder vesting remain pending and must be completed before public liquidity. Until then, the present holder concentration remains a material risk.</span></StatusBanner>

    <section className="content-section shell">
      <SectionTitle index="01 / Allocation" title="Every token has a declared purpose." text="Percentages total 100%. No category represents equity, guaranteed returns, redemption rights or a promise of future value." />
      <p style={{ marginBottom: 24 }}><a className="text-link" href="/token/pvty-allocation-v1.json">Inspect the machine-readable allocation manifest <span aria-hidden="true">→</span></a></p>
      <table className="data-table responsive-data-table">
        <caption className="sr-only">PVTY pre-liquidity token allocation schedule</caption>
        <thead><tr><th scope="col">Category</th><th scope="col">Share</th><th scope="col">Tokens</th><th scope="col">Control and release</th></tr></thead>
        <tbody>{allocations.map(([category, share, tokens, control]) => <tr key={category}><th scope="row" data-label="Category">{category}</th><td data-label="Share">{share}</td><td data-label="Tokens">{tokens}</td><td data-label="Control and release">{control}</td></tr>)}</tbody>
      </table>
    </section>

    <section className="content-section shell">
      <SectionTitle index="02 / Treasury register" title="Addresses will be published before they are described as allocated." text="No address is invented or labelled in advance. Each row changes from pending only after the relevant Solana address and transfer signature are independently visible." />
      <table className="data-table responsive-data-table">
        <caption className="sr-only">PVTY treasury address implementation register</caption>
        <thead><tr><th scope="col">Wallet or control</th><th scope="col">Required evidence</th><th scope="col">Current status</th></tr></thead>
        <tbody>
          <tr><th scope="row" data-label="Wallet or control">Founder vesting</th><td data-label="Required evidence">Vesting contract, beneficiary, start, cliff, cadence, end and funding transaction.</td><td data-label="Current status">Pending — not locked</td></tr>
          <tr><th scope="row" data-label="Wallet or control">Development and security treasury</th><td data-label="Required evidence">Public address, control model and initial transfer.</td><td data-label="Current status">Pending — not transferred</td></tr>
          <tr><th scope="row" data-label="Wallet or control">Ecosystem and builder treasury</th><td data-label="Required evidence">Public address, grant controls and initial transfer.</td><td data-label="Current status">Pending — not transferred</td></tr>
          <tr><th scope="row" data-label="Wallet or control">Community incentives treasury</th><td data-label="Required evidence">Public address, programme rules and initial transfer.</td><td data-label="Current status">Pending — not transferred</td></tr>
          <tr><th scope="row" data-label="Wallet or control">Liquidity wallet</th><td data-label="Required evidence">Public address, pool transaction, LP owner and lock evidence.</td><td data-label="Current status">Pending — no pool claimed</td></tr>
          <tr><th scope="row" data-label="Wallet or control">Operations and reserve treasury</th><td data-label="Required evidence">Public address, control model and initial transfer.</td><td data-label="Current status">Pending — not transferred</td></tr>
        </tbody>
      </table>
    </section>

    <section className="content-section shell">
      <SectionTitle index="03 / Founder vesting" title="No founder liquidity at launch." text="The adopted founder schedule is a 12-month cliff followed by 36 equal monthly releases. The target implementation is non-cancellable and non-accelerating; the final contract terms and address must be verified before this is described as active." />
      <div className="content-grid-3">
        <article className="content-card highlight"><div className="card-kicker"><span>Months 0–12</span><span>0%</span></div><h3>Cliff</h3><p>No founder tokens are scheduled to unlock during the first twelve months.</p></article>
        <article className="content-card blue"><div className="card-kicker"><span>Months 13–48</span><span>Monthly</span></div><h3>Linear release</h3><p>6,250,000 PVTY divided across 36 monthly releases after the cliff.</p></article>
        <article className="content-card"><div className="card-kicker"><span>Proof</span><span>Required</span></div><h3>On-chain record</h3><p>Until the vesting contract is funded and published, the founder allocation is not described as vested or locked.</p></article>
      </div>
    </section>

    <section className="content-section shell">
      <SectionTitle index="04 / Launch parameters" title="A modest target, not a promise of market value." />
      <div className="content-grid-2">
        <article className="content-card blue"><div className="card-kicker"><span>Target opening reference</span><span>Pre-pool</span></div><h3>$0.0002 per PVTY</h3><p>This corresponds to a $10,000 fully diluted reference for 50,000,000 tokens. The actual opening ratio will depend on the exact SOL value and PVTY deposited when the pool is created.</p></article>
        <article className="content-card"><div className="card-kicker"><span>Founder funded</span><span>Shallow</span></div><h3>Initial liquidity will be limited</h3><p>The exact deposit will not be published as a plan. After pool creation, the actual on-chain amounts, pool address, LP ownership and locking status will be disclosed from the completed transactions. No route or liquidity is claimed before those transactions exist.</p></article>
      </div>
    </section>

    <section className="content-section shell">
      <SectionTitle index="05 / Market conduct" title="No manufactured market activity." />
      <ul className="check-list"><li>No founder self-trading or coordinated wash trading.</li><li>No fake, paid or undisclosed holders and no purchased engagement.</li><li>No guaranteed return, price target or risk-free language.</li><li>No undisclosed treasury or founder sales.</li><li>No liquidity-lock claim without public, independently checkable on-chain proof.</li><li>No application, proposal or first-party test presented as a verified integration, independent benchmark or audit.</li></ul>
    </section>

    <section className="content-section shell">
      <SectionTitle index="06 / Evidence gates" title="External assurance still has to be earned." />
      <table className="data-table responsive-data-table"><caption className="sr-only">PactVerity independent evidence status</caption><thead><tr><th scope="col">Evidence</th><th scope="col">Current status</th><th scope="col">Required before claim changes</th></tr></thead><tbody><tr><th scope="row" data-label="Evidence">Independent benchmark runs</th><td data-label="Current status">0 verified</td><td data-label="Required before claim changes">Third-party environment, command, outputs and digests reproduced.</td></tr><tr><th scope="row" data-label="Evidence">Verified integrations</th><td data-label="Current status">0 verified</td><td data-label="Required before claim changes">Public code, working demo, sample receipt, limitations and repeatable review.</td></tr><tr><th scope="row" data-label="Evidence">Independent security audit</th><td data-label="Current status">Pending</td><td data-label="Required before claim changes">Named independent reviewer, defined scope, dated report, findings and remediation status.</td></tr></tbody></table>
    </section>

    <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Next gate</p><h2>Create and fund the public controls before liquidity.</h2></div><NextLink href="/transparency">Review project evidence</NextLink></div></section>
  </PageFrame>;
}

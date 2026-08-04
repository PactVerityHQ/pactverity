import type { Metadata } from "next";
import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";

export const metadata: Metadata = {
  title: "Protocol",
  description: "PactLayer's working evidence-verification MVP and planned Solana settlement protocol.",
};

const roles = [
  ["01", "Buyer agent", "Defines or accepts the job terms and funds the stablecoin escrow."],
  ["02", "Service provider", "Accepts measurable conditions, posts collateral and delivers the service."],
  ["03", "Verifier", "Checks the agreed evidence and signs an outcome. This is separate from a Solana network validator."],
  ["04", "Evidence adapter", "Turns uptime, latency, hashes or compute results into a standard machine-readable format."],
  ["05", "Integrator", "Connects an application or agent to PactLayer through an SDK, API or x402 gateway."],
  ["06", "Challenge panel", "Reviews conflicting evidence that cannot be settled automatically."],
];

const lifecycle = [
  ["Define", "Service, price, deadline, evidence, refund conditions and collateral are recorded."],
  ["Bond", "The provider accepts the job and commits the required performance collateral."],
  ["Fund", "The buyer places the service payment and disclosed fee into stablecoin escrow."],
  ["Deliver", "The provider performs the job and submits evidence or a cryptographic evidence commitment."],
  ["Verify", "Independent verifiers test the pre-agreed, measurable conditions."],
  ["Settle", "The program releases payment, refunds within the rules or opens a challenge window."],
];

export default function ProtocolPage() {
  return (
    <PageFrame>
      <PageHero
        index="01"
        label="Protocol"
        title="A checkout with a referee."
        intro="PactLayer now has a working browser-based evidence layer. A separate Solana protocol for stablecoin escrow, provider collateral, challenges and settlement remains in development."
      />
      <StatusBanner><strong>Operational today:</strong><span>The Proof Engine applies published rules to user-supplied latency, uptime, freshness and output-hash evidence, then creates a receipt that can be independently rechecked.</span><NextLink href="/proof-engine">Open engine</NextLink></StatusBanner>
      <div className="content-section shell">
        <div className="plain-language">
          <span>In plain English</span>
          <p>The working engine can define and verify measurable service evidence now. Future Solana programs are intended to connect that evidence to funds, bonds, challenges and settlement.</p>
        </div>
      </div>
      <section className="content-section shell">
        <SectionTitle index="02 / Planned participants" title="Clear roles. Clear responsibilities." text="These roles describe the broader Solana protocol design. They are not represented as a live network of participants." />
        <div className="content-grid-3">
          {roles.map(([index, title, text]) => (
            <article className="content-card" key={title}>
              <div className="card-kicker"><span>{index}</span><i aria-hidden="true" /></div>
              <h3>{title}</h3><p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="03 / Target lifecycle" title="Define → bond → verify → settle." text="Define and verify are partially implemented in the public Proof Engine. Bonding, funding, challenges and settlement require undeployed Solana programs." />
        <table className="data-table">
          <caption className="sr-only">The planned PactLayer service transaction lifecycle</caption>
          <tbody>
            {lifecycle.map(([stage, detail], index) => (
              <tr key={stage}><th scope="row">{String(index + 1).padStart(2, "0")} / {stage}</th><td>{detail}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="content-section shell">
        <SectionTitle index="04 / Boundaries" title="Start with what machines can recompute." text="The current engine proves receipt consistency, not the honesty or completeness of user-supplied measurements." />
        <div className="content-grid-2">
          <article className="content-card highlight">
            <div className="card-kicker"><span>Suitable first</span><span>✓</span></div>
            <h3>Objective digital services</h3>
            <p>API uptime, response latency, data freshness, file hashes, deterministic compute and signed delivery events.</p>
          </article>
          <article className="content-card">
            <div className="card-kicker"><span>Out of initial scope</span><span>×</span></div>
            <h3>Subjective or high-stakes judgement</h3>
            <p>Creative quality, medical conclusions, legal advice, physical delivery and claims whose correctness cannot be measured reliably.</p>
          </article>
        </div>
        <div className="callout" style={{ marginTop: 28 }}>
          <h3>Assurance is not a guarantee or insurance.</h3>
          <p>A refund is limited to the assets available under the transaction&apos;s escrow and collateral rules. Smart-contract, verifier and network risks remain.</p>
        </div>
      </section>
      <StatusBanner tone="blue"><span>Next: understand the token&apos;s working role</span><NextLink href="/token">Token utility</NextLink></StatusBanner>
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Technical detail</p><h2>Read the full protocol thesis.</h2></div><NextLink href="/whitepaper">Open whitepaper</NextLink></div></section>
    </PageFrame>
  );
}

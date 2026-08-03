import type { Metadata } from "next";
import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";

export const metadata: Metadata = {
  title: "Protocol",
  description: "How PactLayer proposes to protect payments between autonomous software agents on Solana.",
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
        intro="PactLayer is a proposed Solana protocol for conditional AI-service payments. It combines stablecoin escrow, provider collateral and independent evidence checks."
      />
      <div className="content-section shell">
        <div className="plain-language">
          <span>In plain English</span>
          <p>The buyer&apos;s payment is intended to remain in stablecoin escrow while the seller does the work. A verifier checks the agreed proof, then settlement follows the recorded rules.</p>
        </div>
      </div>
      <section className="content-section shell">
        <SectionTitle index="02 / Participants" title="Clear roles. Clear responsibilities." text="The protocol separates payment, delivery and verification to reduce reliance on any single participant." />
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
        <SectionTitle index="03 / Lifecycle" title="Define → bond → verify → settle." text="Every job starts with explicit terms. The blockchain enforces the result supplied by the evidence process; it cannot understand arbitrary work by itself." />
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
        <SectionTitle index="04 / Boundaries" title="Start with what machines can prove." text="PactLayer is strongest when success can be tested consistently and independently." />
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

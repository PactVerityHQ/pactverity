import type { Metadata } from "next";
import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";

export const metadata: Metadata = {
  title: "About",
  description: "PactVerity's operational off-chain evidence stack, project principles and explicit Solana deployment boundary.",
};

export default function AboutPage() {
  return (
    <PageFrame>
      <PageHero
        index="09"
        label="About"
        title="Make machine commerce answerable."
        intro="PactVerity is building an open evidence and settlement layer for measurable digital services. Proof Engine v1, a public stateless Receipt API beta and a deterministic scenario simulator are operational today; the Solana value layer is not deployed."
      />
      <StatusBanner><strong>Current facts:</strong><span>The browser engine, Receipt API beta, activity ledger, scenario simulator and liquidity-gated PVTY buying gateway are operational. The fixed 50,000,000 PVTY supply is finalized on Solana. The simulator&apos;s default $25,000,000 is synthetic nominal volume; service and escrow volume is $0. No Solana escrow, collateral, slashing or settlement program, independent audit, legal entity, public team roster, investor, customer or partner is represented as confirmed.</span></StatusBanner>
      <section className="content-section shell">
        <SectionTitle index="01 / Mission" title="Open rules for unfamiliar counterparties." text="The working engine, API and simulator make evidence rules, receipt calculations and synthetic scenario results inspectable today. On-chain enforcement remains a future layer requiring implementation, testing and independent review." />
        <div className="plain-language"><span>Working thesis</span><p>Autonomous payments need a neutral way to turn measurable promises into reproducible evidence before they can have enforceable consequences.</p></div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="02 / Principles" title="The product must earn trust." />
        <div className="content-grid-3">
          <article className="content-card blue"><div className="card-kicker"><span>01</span><i /></div><h3>Evidence before claims</h3><p>Deployment, audits, users, partners and performance should only be stated when they can be independently checked.</p></article>
          <article className="content-card"><div className="card-kicker"><span>02</span><i /></div><h3>Utility before a market</h3><p>Specifying or creating a fixed-supply token does not justify a public market. Any sale or liquidity decision would follow working protocol demand, security testing and legal readiness.</p></article>
          <article className="content-card highlight"><div className="card-kicker"><span>03</span><span>✓</span></div><h3>Limits before scale</h3><p>Start with objective services, controlled exposure and challengeable evidence, then expand only after measured reliability.</p></article>
        </div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="03 / Public proof" title="What must appear before participation opens." text="A production release needs attributable people and entities, verifiable technical evidence and working support channels." />
        <ul className="check-list">
          <li>Responsible legal entity, project operators and official communication channels.</li>
          <li>Public program IDs, token authorities, treasury controls and release history.</li>
          <li>Independent audit reports, vulnerability reporting and incident response.</li>
          <li>Clear fees, refund limits, dispute rules and jurisdictional access conditions.</li>
          <li>Evidence for any named investor, partner, customer or usage claim.</li>
        </ul>
      </section>
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Inspect the evidence</p><h2>Check the operational stack and its limits.</h2></div><NextLink href="/technology">Open technology status</NextLink></div></section>
    </PageFrame>
  );
}

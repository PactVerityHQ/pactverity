import type { Metadata } from "next";
import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";

export const metadata: Metadata = {
  title: "About",
  description: "PactVerity is a live public evidence-verification project with an operational product stack and finalized PVTY token on Solana.",
};

export default function AboutPage() {
  return (
    <PageFrame>
      <PageHero
        index="09"
        label="About"
        title="Make machine commerce answerable."
        intro="PactVerity is a live public project building open evidence and settlement infrastructure for measurable digital services. Proof Engine v1, a public Receipt API beta, an activity ledger and a deterministic simulator are operational today."
      />
      <StatusBanner><strong>Live project status:</strong><span>The website, Proof Engine, Receipt API beta, activity ledger, scenario simulator and PVTY buying gateway are operational. The fixed 50,000,000 PVTY supply is finalized on Solana. Settlement custody and independent security assurance remain separate development milestones and are never implied by the token or DEX gateway.</span></StatusBanner>
      <section className="content-section shell">
        <SectionTitle index="01 / Mission" title="Open rules for unfamiliar counterparties." text="The working engine, API and simulator make evidence rules, receipt calculations and synthetic scenario results inspectable today. On-chain enforcement remains a future layer requiring implementation, testing and independent review." />
        <div className="plain-language"><span>Working thesis</span><p>Autonomous payments need a neutral way to turn measurable promises into reproducible evidence before they can have enforceable consequences.</p></div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="02 / Principles" title="The product must earn trust." />
        <div className="content-grid-3">
          <article className="content-card blue"><div className="card-kicker"><span>01</span><i /></div><h3>Evidence before claims</h3><p>Deployment, audits, users, partners and performance should only be stated when they can be independently checked.</p></article>
          <article className="content-card"><div className="card-kicker"><span>02</span><i /></div><h3>Markets without false promises</h3><p>PVTY market access is independent from the planned settlement protocol. The project publishes the exact mint, live route status and risks without promising price, liquidity, adoption or returns.</p></article>
          <article className="content-card highlight"><div className="card-kicker"><span>03</span><span>✓</span></div><h3>Limits before scale</h3><p>Start with objective services, controlled exposure and challengeable evidence, then expand only after measured reliability.</p></article>
        </div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="03 / Public proof" title="What participants can verify now—and what remains open." text="A live project should distinguish completed public evidence from outstanding organisational, security and settlement milestones." />
        <ul className="check-list">
          <li>Official domain, canonical PVTY mint, fixed supply and removed token authorities.</li>
          <li>Operational Proof Engine, Receipt API beta, public activity and reproducible simulator.</li>
          <li>Independent audit reports, vulnerability reporting and incident response as they are completed.</li>
          <li>Clear fees, refund limits, dispute rules and jurisdictional access conditions.</li>
          <li>Evidence for any named investor, partner, customer or usage claim.</li>
        </ul>
      </section>
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Inspect the evidence</p><h2>Check the operational stack and its limits.</h2></div><NextLink href="/technology">Open technology status</NextLink></div></section>
    </PageFrame>
  );
}

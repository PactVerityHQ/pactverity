import type { Metadata } from "next";
import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";

export const metadata: Metadata = {
  title: "About",
  description: "PactLayer's mission, project principles and current public status.",
};

export default function AboutPage() {
  return (
    <PageFrame>
      <PageHero
        index="09"
        label="About"
        title="Make machine commerce answerable."
        intro="PactLayer is an early project exploring how autonomous software can buy measurable services without relying only on a provider's promise or a closed marketplace's reputation score."
      />
      <StatusBanner><strong>Transparency:</strong><span>This is a concept-stage project. No legal entity, public team roster, investors or partners are represented on this website.</span></StatusBanner>
      <section className="content-section shell">
        <SectionTitle index="01 / Mission" title="Open rules for unfamiliar counterparties." text="The aim is to let a buyer understand the service terms, evidence, collateral, fees and possible outcomes before funds move." />
        <div className="plain-language"><span>Project thesis</span><p>Autonomous payments need a neutral way to turn measurable promises into enforceable consequences.</p></div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="02 / Principles" title="The product must earn trust." />
        <div className="content-grid-3">
          <article className="content-card blue"><div className="card-kicker"><span>01</span><i /></div><h3>Evidence before claims</h3><p>Deployment, audits, users, partners and performance should only be stated when they can be independently checked.</p></article>
          <article className="content-card"><div className="card-kicker"><span>02</span><i /></div><h3>Utility before a market</h3><p>Creating a fixed-supply token does not justify a public market. Any sale or liquidity decision follows working protocol demand, security testing and legal readiness.</p></article>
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
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Follow the evidence</p><h2>Progress is measured by launch gates.</h2></div><NextLink href="/roadmap">View roadmap</NextLink></div></section>
    </PageFrame>
  );
}

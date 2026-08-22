import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { StructuredData } from "../../components/structured-data";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "About PactVerity",
  description: "Learn about PactVerity's mission, live AI-service evidence tools, project status and clearly stated organisational boundaries.",
  path: "/about",
});

const founderStructuredData = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": "https://pactverity.com/about#jonathan-koh",
  name: "Jonathan Koh",
  jobTitle: "Founder of PactVerity",
  image: "https://pactverity.com/founder/jonathan-koh.jpeg",
  homeLocation: { "@type": "Place", name: "Singapore" },
  alumniOf: { "@type": "EducationalOrganization", name: "Mathematics and Science degree programme; institution not publicly supplied" },
  worksFor: { "@id": "https://pactverity.com/#organization" },
  url: "https://pactverity.com/about",
};

export default function AboutPage() {
  return (
    <PageFrame>
      <StructuredData data={founderStructuredData} />
      <PageHero
        index="09"
        label="About"
        title="Make machine commerce answerable."
        intro="PactVerity is a live public project building open evidence and settlement infrastructure for measurable digital services. Proof Engine v1, a public Receipt API beta, an activity ledger and a deterministic simulator are operational today."
      />
      <StatusBanner><strong>Live project status:</strong><span>The website, Proof Engine, Receipt API beta, activity ledger and scenario simulator are operational. The fixed 50,000,000 PVTY supply is finalized on Solana. No public liquidity route, settlement custody, customer deployment or independent security assurance is implied by the token.</span></StatusBanner>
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
        <SectionTitle index="03 / Founder" title="Jonathan Koh — founder of PactVerity." text="Jonathan Koh is 33 at the time of publication, is based in Singapore and has supplied a degree background in Mathematics and Science." />
        <div className="founder-profile">
          <figure>
            <img src="/founder/jonathan-koh.jpeg" width="1118" height="1490" alt="Jonathan Koh, founder of PactVerity, in Singapore" />
            <figcaption>Jonathan Koh · Founder · Singapore</figcaption>
          </figure>
          <div className="founder-biography">
            <p className="section-index">Founder biography</p>
            <h2>Building evidence before asking markets for trust.</h2>
            <p>Jonathan Koh founded PactVerity around a direct problem: autonomous software can initiate work and payment, but the evidence needed to prove whether a digital service met an agreement is often fragmented across private logs, dashboards and counterparties. PactVerity began as an attempt to make that evidence portable, reproducible and open to independent review.</p>
            <p>His background in Mathematics and Science informs the project&apos;s emphasis on explicit definitions, measurable thresholds and deterministic calculations. Instead of asking a reviewer to accept an opaque score, the working Proof Engine records the supplied evidence, applies a versioned rule set and produces a receipt whose result and integrity digest can be recomputed.</p>
            <p>Jonathan&apos;s approach has been to build the evidence layer first. PactVerity therefore operates a public Proof Engine, Receipt API beta, known-answer health check, benchmark and evidence surfaces before claiming that custody, settlement, collateral utility or adoption exists. The longer-term thesis is that reviewed settlement programs could consume these receipts when objective service conditions have real contractual consequences.</p>
            <p>As founder, Jonathan is responsible for PactVerity&apos;s product direction, public roadmap and evidence-first standard. His stated objective is to develop an accountable verification layer for AI agents, APIs and measurable digital services while publishing the project&apos;s limitations, token concentration, market status and unresolved milestones alongside its working technology.</p>
            <p className="founder-verification-note"><strong>Verification boundary:</strong> name, age, location, photograph and education description were supplied by Jonathan Koh. The awarding institution, graduation year and documentary credential evidence have not yet been published.</p>
          </div>
        </div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="04 / Organisation" title="Legal structure still to be confirmed." text="No PactVerity legal operating entity has yet been supplied for public disclosure. The project must not imply incorporation, registered status or investor protections that have not been documented." />
        <div className="callout"><h3>Current legal boundary</h3><p>PactVerity is presented as a founder-led project. Before accepting investment or entering commercial contracts, the project expects to document an appropriate legal entity, ownership, intellectual-property assignment, treasury controls and counsel-reviewed financing terms.</p></div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="05 / Public proof" title="What participants can verify now—and what remains open." text="A live project should distinguish completed public evidence from outstanding organisational, security and settlement milestones." />
        <ul className="check-list">
          <li>Official domain, canonical PVTY mint, fixed supply and removed token authorities.</li>
          <li>Operational Proof Engine, Receipt API beta, public activity and reproducible simulator.</li>
          <li>Independent audit reports, vulnerability reporting and incident response as they are completed.</li>
          <li>Clear fees, refund limits, dispute rules and jurisdictional access conditions.</li>
          <li>Evidence for any named investor, partner, customer or usage claim.</li>
        </ul>
      </section>
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Community access</p><h2>Review how public participation can develop.</h2></div><NextLink href="/community">Open community overview</NextLink></div></section>
    </PageFrame>
  );
}

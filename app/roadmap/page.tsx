import type { Metadata } from "next";
import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";

export const metadata: Metadata = { title: "Roadmap", description: "PactLayer development roadmap and evidence-based launch gates." };

const phases = [
  {
    year: "2026", phase: "Phase 01", title: "Design and development", status: "Current",
    items: ["Completed: launch deterministic Proof Engine v1 with export and re-verification", "Completed: add optional off-chain Solana-wallet receipt signatures", "Publish protocol specification", "Create and verify the fixed-supply PACT mainnet mint", "Publish treasury, supply and authority records", "Build Solana devnet proof of concept", "Implement escrow, bonding and basic settlement", "Complete threat modelling and economic simulation", "Keep public purchase disabled until the sale and operator gates pass"],
  },
  {
    year: "2027", phase: "Phase 02", title: "Controlled network testing", status: "Planned",
    items: ["Conduct independent program audits", "Pilot with selected buyers and providers", "Introduce multiple-verifier support", "Add challenge and dispute workflows", "Publish verifiable pilot results", "Implement disclosed PACT vesting and treasury controls", "Consider a restricted SOL primary sale and mainnet beta only if every gate passes"],
  },
  {
    year: "2028", phase: "Phase 03", title: "Expansion and decentralisation", status: "Planned",
    items: ["Expand independent verifier participation", "Add service categories and evidence adapters", "Prototype x402 and agent integrations", "Introduce public governance in stages", "Increase limits only after measured reliability", "Develop ecosystem grants and tooling", "Consider secondary-market liquidity only after measured utility and legal readiness"],
  },
];

export default function RoadmapPage() {
  return (
    <PageFrame>
      <PageHero index="04" label="Roadmap" title="Milestones before markets." intro="PactLayer&apos;s roadmap is organised around technical evidence, security and product use—not token-price targets, countdowns or promised exchange listings." />
      <StatusBanner><strong>Current phase:</strong><span>Proof Engine v1 is complete and public. The 50 million PACT mint configuration is ready for the owner&apos;s signature, but no Solana settlement program or public sale is represented as live.</span></StatusBanner>
      <section className="content-section shell">
        <SectionTitle index="01 / Sequence" title="Build. Test. Prove. Then expand." text="Dates are targets, not guarantees. A later phase cannot begin simply because a calendar date arrives; its launch gates must be satisfied." />
        <div className="roadmap-list">
          {phases.map((phase, index) => (
            <article className="roadmap-phase" key={phase.year}>
              <div className="roadmap-year"><span>{phase.phase}</span><strong>{phase.year}</strong><i className={index === 0 ? "current" : ""} /></div>
              <div className="roadmap-body">
                <div className="roadmap-title"><h2>{phase.title}</h2><span className={index === 0 ? "tag tag-current" : "tag tag-planned"}>{phase.status}</span></div>
                <ul>{phase.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="02 / Mainnet gate" title="No mainnet by announcement alone." text="Before meaningful value is accepted, the following work must be complete and publicly evidenced." />
        <ul className="check-list"><li>Core program tests cover normal, adversarial and failure cases.</li><li>Independent audit reports are published and material findings resolved.</li><li>Sensitive authorities are disclosed and protected by appropriate multisignature controls.</li><li>Transaction and collateral limits are defined for the initial release.</li><li>Verifier monitoring, challenge windows and incident response are operational.</li><li>User-facing fees, refund rules and remaining risks are clearly documented.</li></ul>
      </section>
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Roadmap rule</p><h2>No public sale date is promised.</h2></div><span className="tag tag-current">Evidence first</span></div></section>
    </PageFrame>
  );
}

import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PactVerity Development Roadmap",
  description: "Track PactVerity's evidence-based roadmap for the live Proof Engine, developer tools, security review and future Solana settlement protocol.",
  path: "/roadmap",
});

const phases = [
  {
    year: "2026", phase: "Phase 01", title: "Off-chain MVP and specifications", status: "Current",
    items: ["Completed: launch deterministic Proof Engine v1 with export and independent re-verification", "Completed: launch the bounded Receipt API beta, health self-tests, public activity ledger and deterministic simulator", "Completed: publish selected Solana escrow and historical sale-candidate Rust source, threat model, reserved identities and SBF artifact hashes", "Completed: create and independently verify the fixed 50,000,000 PVTY mainnet mint, initial treasury account and authority removal", "Completed: launch read-only Jupiter route detection without claiming public liquidity", "Current: prepare transparent community access and independently verifiable market references", "Pending: deploy the frozen settlement programs to devnet and execute full multi-wallet lifecycle tests", "Pending: commission an independent audit and resolve material findings"],
  },
  {
    year: "2027", phase: "Phase 02", title: "Devnet and controlled testing", status: "Planned",
    items: ["Deploy Solana programs to devnet after internal adversarial tests", "Conduct independent program audits and resolve material findings", "Test multiple-verifier, challenge and dispute workflows", "Run controlled pilots only with identified participants and explicit limits", "Publish verifiable pilot methodology and results without inflating synthetic metrics", "Implement disclosed PVTY vesting and treasury controls", "Consider a restricted mainnet beta and SOL primary sale only if every gate passes"],
  },
  {
    year: "2028", phase: "Phase 03", title: "Expansion and decentralisation", status: "Planned",
    items: ["Expand independent verifier participation", "Add service categories and evidence adapters", "Prototype x402 and agent integrations", "Introduce public governance in stages", "Increase limits only after measured reliability", "Develop ecosystem grants and tooling", "Expand market infrastructure only after measured utility, security evidence and legal readiness"],
  },
];

export default function RoadmapPage() {
  return (
    <PageFrame>
      <PageHero index="04" label="Roadmap" title="Live foundations. Measured expansion." intro="PactVerity&apos;s roadmap grows a live public MVP around technical evidence, security and product use—not token-price targets, countdowns or promised exchange listings." />
      <StatusBanner><strong>Current phase:</strong><span>The public project, evidence stack, fixed 50 million PVTY supply, public PVTY/SOL Raydium CPMM pool and read-only route checker are operational. Legal readiness, settlement custody and independent audit remain separate milestones.</span></StatusBanner>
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
        <SectionTitle index="02 / Current evidence" title="A live stack with a stated boundary." text="The default scenario executes 1,000,000 checks across 250,000 synthetic agreements at $100 each: $25,000,000 simulated nominal protected volume and $0 service and escrow volume." />
        <div className="content-grid-2"><article className="content-card highlight"><div className="card-kicker"><span>Operational</span><span>✓</span></div><h3>Evidence computation</h3><p>Receipt creation, strict verification, optional signature checking, API health self-tests and deterministic synthetic scenarios are public and inspectable.</p></article><article className="content-card"><div className="card-kicker"><span>Not evidence of</span><span>×</span></div><h3>Market or transaction activity</h3><p>The synthetic total is not TVL, revenue, customer funds, adoption, historical transaction volume or assets secured by PactVerity.</p></article></div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="03 / Mainnet gate" title="No mainnet by announcement alone." text="Before meaningful value is accepted, the following work must be complete and publicly evidenced." />
        <ul className="check-list"><li>Core program tests cover normal, adversarial and failure cases.</li><li>Independent audit reports are published and material findings resolved.</li><li>Sensitive authorities are disclosed and protected by appropriate multisignature controls.</li><li>Transaction and collateral limits are defined for the initial release.</li><li>Verifier monitoring, challenge windows and incident response are operational.</li><li>User-facing fees, refund rules and remaining risks are clearly documented.</li></ul>
      </section>
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Release rule</p><h2>Evidence must exist before a status claim.</h2></div><span className="tag tag-current">Verify first</span></div></section>
    </PageFrame>
  );
}

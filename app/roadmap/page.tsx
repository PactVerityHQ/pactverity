import type { Metadata } from "next";
import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";

export const metadata: Metadata = { title: "Roadmap", description: "PactVerity development roadmap and evidence-based launch gates." };

const phases = [
  {
    year: "2026", phase: "Phase 01", title: "Off-chain MVP and specifications", status: "Current",
    items: ["Completed: launch deterministic Proof Engine v1 with export and independent re-verification", "Completed: launch the bounded, stateless Receipt API beta, health self-tests and deterministic scenario simulator", "Completed: publish selected Solana sale and escrow Rust source, threat model, reserved identities and SBF artifact hashes", "Completed: load both SBF programs on an isolated local validator; execute the sale's atomic purchase and rollback paths; and exercise the escrow bootstrap as an unsigned account-meta simulation with RPC signature verification disabled", "Completed: create and independently verify the fixed 50,000,000 PVTY mainnet mint, treasury account and authority removal", "Pending: deploy the frozen Solana programs to devnet and execute full multi-wallet lifecycle tests", "Pending: commission an independent audit and resolve material findings", "Keep public purchase disabled until technical, security, operator and sale gates pass"],
  },
  {
    year: "2027", phase: "Phase 02", title: "Devnet and controlled testing", status: "Planned",
    items: ["Deploy Solana programs to devnet after internal adversarial tests", "Conduct independent program audits and resolve material findings", "Test multiple-verifier, challenge and dispute workflows", "Run controlled pilots only with identified participants and explicit limits", "Publish verifiable pilot methodology and results without inflating synthetic metrics", "Implement disclosed PVTY vesting and treasury controls", "Consider a restricted mainnet beta and SOL primary sale only if every gate passes"],
  },
  {
    year: "2028", phase: "Phase 03", title: "Expansion and decentralisation", status: "Planned",
    items: ["Expand independent verifier participation", "Add service categories and evidence adapters", "Prototype x402 and agent integrations", "Introduce public governance in stages", "Increase limits only after measured reliability", "Develop ecosystem grants and tooling", "Consider secondary-market liquidity only after measured utility and legal readiness"],
  },
];

export default function RoadmapPage() {
  return (
    <PageFrame>
      <PageHero index="04" label="Roadmap" title="Milestones before markets." intro="PactVerity&apos;s roadmap is organised around technical evidence, security and product use—not token-price targets, countdowns or promised exchange listings." />
      <StatusBanner><strong>Current phase:</strong><span>The off-chain stack and fixed 50 million PVTY mainnet supply are operational. Selected Solana program source and local checks are published; public-network sale and escrow programs, independent audit and token sale remain pending.</span></StatusBanner>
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
        <SectionTitle index="02 / Current evidence" title="A working stack with a stated boundary." text="The default scenario executes 1,000,000 checks across 250,000 synthetic agreements at $100 each: $25,000,000 simulated nominal protected volume and $0 service and escrow volume." />
        <div className="content-grid-2"><article className="content-card highlight"><div className="card-kicker"><span>Operational</span><span>✓</span></div><h3>Evidence computation</h3><p>Receipt creation, strict verification, optional signature checking, API health self-tests and deterministic synthetic scenarios are public and inspectable.</p></article><article className="content-card"><div className="card-kicker"><span>Not evidence of</span><span>×</span></div><h3>Market or transaction activity</h3><p>The synthetic total is not TVL, revenue, customer funds, adoption, historical transaction volume or assets secured by PactVerity.</p></article></div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="03 / Mainnet gate" title="No mainnet by announcement alone." text="Before meaningful value is accepted, the following work must be complete and publicly evidenced." />
        <ul className="check-list"><li>Core program tests cover normal, adversarial and failure cases.</li><li>Independent audit reports are published and material findings resolved.</li><li>Sensitive authorities are disclosed and protected by appropriate multisignature controls.</li><li>Transaction and collateral limits are defined for the initial release.</li><li>Verifier monitoring, challenge windows and incident response are operational.</li><li>User-facing fees, refund rules and remaining risks are clearly documented.</li></ul>
      </section>
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Roadmap rule</p><h2>No public sale date is promised.</h2></div><span className="tag tag-current">Evidence first</span></div></section>
    </PageFrame>
  );
}

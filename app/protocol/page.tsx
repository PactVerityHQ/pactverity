import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "AI Agent Service Verification Protocol",
  description: "Explore PactVerity's working evidence-verification stack and the planned Solana escrow, collateral, challenge and settlement protocol.",
  path: "/protocol",
});

const roles = [
  ["01", "Buyer agent", "Would define or accept the job terms and fund stablecoin escrow after the Solana programs are deployed."],
  ["02", "Service provider", "Would accept measurable conditions, post the required collateral and deliver the service."],
  ["03", "Verifier", "Would check agreed evidence and sign an outcome. This role is separate from a Solana network validator."],
  ["04", "Evidence adapter", "Would turn uptime, latency, hashes or compute results into the machine-readable input accepted by the evidence layer."],
  ["05", "Integrator", "Can call the Receipt API beta today; a future SDK or x402 integration could connect the broader protocol."],
  ["06", "Challenge panel", "Would review conflicting evidence that the planned automated settlement rules cannot resolve."],
];

const lifecycle = [
  ["Define", "The operational engine and API can record measurable criteria with caller-supplied evidence; they do not create an on-chain job."],
  ["Bond", "A future Solana program would let the provider commit the required performance collateral."],
  ["Fund", "A future Solana program would let the buyer place the service payment and disclosed fee into stablecoin escrow."],
  ["Deliver", "A future job flow would accept evidence or a cryptographic evidence commitment after service delivery."],
  ["Verify", "Proof Engine v1 and the Receipt API beta can apply the four published checks and produce a portable receipt now."],
  ["Settle", "A future audited program would release payment, apply the recorded refund rules or open a challenge window."],
];

export default function ProtocolPage() {
  return (
    <PageFrame>
      <PageHero
        index="01"
        label="Protocol"
        title="A checkout with a referee."
        intro="PactVerity's off-chain evidence stack is operational: Proof Engine v1, a public stateless Receipt API beta and a deterministic scenario simulator. Solana escrow, bonding, custody, disputes and settlement are not deployed."
      />
      <StatusBanner><strong>Operational today:</strong><span>The engine and API apply published rules to caller-supplied latency, uptime, freshness and output-hash evidence, then create a receipt that can be independently rechecked.</span><NextLink href="/technology">Inspect system status</NextLink></StatusBanner>
      <div className="content-section shell">
        <div className="plain-language">
          <span>In plain English</span>
          <p>The working evidence layer can compute and recheck a result now. It has moved $0 and holds no customer assets. Future Solana programs would be required before receipts could affect funds, bonds, challenges or settlement.</p>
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
        <SectionTitle index="03 / Target lifecycle" title="Define → bond → verify → settle." text="Receipt creation and deterministic verification are operational off-chain. Bonding, funding, custody, challenges and settlement require Solana programs that have not been deployed." />
        <table className="data-table">
          <caption className="sr-only">The planned PactVerity service transaction lifecycle</caption>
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
          <h3>Evidence is not a guarantee or insurance.</h3>
          <p>The current stack neither holds funds nor issues refunds. If a future settlement system launches, any refund would be limited to assets available under its published escrow and collateral rules, with smart-contract, verifier and network risks remaining.</p>
        </div>
      </section>
      <StatusBanner tone="blue"><span>Next: review the token&apos;s planned role and current deployment status</span><NextLink href="/token">Token specification</NextLink></StatusBanner>
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Technical detail</p><h2>Read the full protocol thesis.</h2></div><NextLink href="/whitepaper">Open whitepaper</NextLink></div></section>
    </PageFrame>
  );
}

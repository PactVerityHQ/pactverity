import type { Metadata } from "next";
import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";

export const metadata: Metadata = {
  title: "Use cases",
  description: "Initial machine-verifiable service categories proposed for PactLayer on Solana.",
};

const cases = [
  ["01", "API reliability", "Protect a paid API job with agreed uptime, response-time and error-rate thresholds measured over a fixed window."],
  ["02", "Fresh data delivery", "Verify that a signed dataset or feed arrived before a deadline, matches a declared schema and meets a freshness rule."],
  ["03", "Deterministic compute", "Re-run a defined workload and compare output commitments, execution parameters and completion evidence."],
  ["04", "Digital artifact delivery", "Confirm delivery time, file integrity and a pre-agreed machine-readable specification without placing the private file on-chain."],
  ["05", "Webhook fulfilment", "Check whether signed events were delivered to the expected endpoint within an agreed time and retry policy."],
  ["06", "Agent tool calls", "Give an autonomous buyer a bounded payment and refund path when purchasing a measurable tool result from an unfamiliar provider."],
];

export default function UseCasesPage() {
  return (
    <PageFrame>
      <PageHero
        index="02"
        label="Use cases"
        title="Protect what software can measure."
        intro="PactLayer starts with digital services whose success conditions can be written before payment and checked independently after delivery."
      />
      <StatusBanner tone="blue"><strong>Design boundary:</strong><span>These are proposed launch categories, not live products or evidence of adoption.</span></StatusBanner>
      <section className="content-section shell">
        <SectionTitle index="01 / Initial categories" title="Objective signals first." text="Each job needs an explicit deadline, evidence source, threshold, challenge window and maximum financial exposure." />
        <div className="content-grid-3">
          {cases.map(([index, title, text]) => (
            <article className="content-card" key={title}>
              <div className="card-kicker"><span>{index}</span><i aria-hidden="true" /></div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="02 / Example" title="A protected API job, in plain English." text="The example shows the intended logic. No PactLayer program is deployed today." />
        <table className="data-table">
          <caption className="sr-only">Illustrative protected API job terms and outcomes</caption>
          <tbody>
            <tr><th scope="row">Buyer asks</th><td>Process 10,000 records by 14:00 UTC with a maximum error rate of 0.5%.</td></tr>
            <tr><th scope="row">Provider commits</th><td>Accept the terms and lock the disclosed performance bond.</td></tr>
            <tr><th scope="row">Buyer funds</th><td>Place the service price and transparent protocol fee in stablecoin escrow.</td></tr>
            <tr><th scope="row">Evidence checks</th><td>Signed request logs, completion time, output hash and deterministic sample re-execution.</td></tr>
            <tr><th scope="row">Possible outcome</th><td>Release payment, apply the agreed refund and bond consequence, or open a challenge window.</td></tr>
          </tbody>
        </table>
      </section>
      <section className="content-section shell">
        <SectionTitle index="03 / Not suitable first" title="Some outcomes cannot be reduced to a clean proof." text="PactLayer should not imply certainty where evidence remains subjective, incomplete or high stakes." />
        <div className="content-grid-2">
          <article className="content-card highlight"><div className="card-kicker"><span>Good fit</span><span>✓</span></div><h3>Pre-agreed machine tests</h3><p>Latency, availability, timestamps, signatures, hashes, schemas and deterministic output with bounded exposure.</p></article>
          <article className="content-card"><div className="card-kicker"><span>Not an initial fit</span><span>×</span></div><h3>Subjective or safety-critical judgement</h3><p>Creative quality, medical or legal conclusions, physical delivery and open-ended claims of factual truth.</p></article>
        </div>
      </section>
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Next</p><h2>See how each job settles.</h2></div><NextLink href="/protocol">Protocol lifecycle</NextLink></div></section>
    </PageFrame>
  );
}

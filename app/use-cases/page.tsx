import type { Metadata } from "next";
import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";

export const metadata: Metadata = {
  title: "Use cases",
  description: "Working PactLayer Proof Engine checks and future machine-verifiable service categories.",
};

const cases = [
  ["01", "Latency threshold", "Working now: compare supplied service latency against an explicit maximum measured in whole milliseconds."],
  ["02", "Uptime threshold", "Working now: convert supplied uptime percentages into integer basis points and compare them with the agreed minimum."],
  ["03", "Freshness threshold", "Working now: test supplied data age against the maximum number of seconds allowed by the agreement."],
  ["04", "Output integrity", "Working now: hash expected and observed output text locally, then compare only their SHA-256 commitments."],
  ["05", "Portable receipts", "Working now: export a versioned JSON receipt and re-run its checks and domain-separated digest after import."],
  ["06", "Wallet authorship", "Working now when a compatible wallet supports message signing: attach and verify an off-chain Solana Ed25519 signature."],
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
      <StatusBanner tone="blue"><strong>Working technology:</strong><span>The public Proof Engine performs deterministic checks for maximum latency, minimum uptime, maximum data freshness and an optional SHA-256 output hash. It creates portable receipts and verifies their digest and optional Solana-wallet signature. This is a functional MVP, not evidence of customers, integrations or adoption.</span></StatusBanner>
      <section className="content-section shell">
        <SectionTitle index="01 / Live capabilities" title="Objective signals first." text="Each receipt exposes its agreement, supplied evidence, individual check results, overall outcome and verification digest." />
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
        <SectionTitle index="02 / Example" title="A measurable API receipt, in plain English." text="This logic is implemented in the public Proof Engine. It evaluates user-supplied evidence; it does not independently collect measurements or move funds." />
        <table className="data-table">
          <caption className="sr-only">Working PactLayer API evidence receipt inputs and outputs</caption>
          <tbody>
            <tr><th scope="row">Agreement records</th><td>Maximum latency, minimum uptime, maximum data age and an optional expected-output digest.</td></tr>
            <tr><th scope="row">Evidence supplies</th><td>Measured latency, measured uptime, data age, evidence timestamp and optional observed output.</td></tr>
            <tr><th scope="row">Engine calculates</th><td>One deterministic status per rule plus an overall PASS or FAIL outcome.</td></tr>
            <tr><th scope="row">Receipt commits</th><td>Normalized inputs and results under a domain-separated SHA-256 payload digest.</td></tr>
            <tr><th scope="row">Verifier confirms</th><td>Receipt structure, recomputed checks, digest integrity and any optional Solana-wallet signature.</td></tr>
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
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Try it now</p><h2>Run the working engine yourself.</h2></div><NextLink href="/proof-engine">Open Proof Engine</NextLink></div></section>
    </PageFrame>
  );
}

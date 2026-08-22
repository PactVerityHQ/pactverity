import { TechnicalInsight } from "../../../components/technical-insight";
import { metadataFor } from "../../../lib/seo";
import { verificationHubStructuredData } from "../../../components/structured-data";

export const metadata = metadataFor({
  title: "AI Agent Verification: Evidence, Receipts and Audit Trails",
  description: "Learn how AI agent verification separates claims from evidence using explicit policies, deterministic checks, integrity digests and portable receipts.",
  path: "/insights/ai-agent-verification",
});

export default function AiAgentVerificationPage() {
  return <TechnicalInsight
    slug="ai-agent-verification"
    index="19"
    title="AI agent verification: evidence, receipts and audit trails"
    description="A practical framework for verifying AI-agent outcomes with explicit policies, supplied evidence, deterministic checks and portable receipts."
    intro="AI agent verification asks a narrower and more useful question than whether an agent sounds confident: what action or service outcome is being claimed, which evidence supports it, which rule evaluated it and can another system reproduce the decision?"
    boundary="A valid receipt can show that specific inputs produced a specific deterministic result and that the record has not changed. It does not automatically prove that upstream measurements were truthful, that the agent was authorised, that the task was commercially valuable or that an independent auditor approved the system."
    datePublished="2026-08-21"
    dateModified="2026-08-21"
    structuredData={verificationHubStructuredData}
    sections={[
      {
        index: "01 / Direct answer",
        title: "What is AI agent verification?",
        paragraphs: [
          "AI agent verification is the process of testing a concrete claim about an agent's action or service outcome against explicit evidence and a known evaluation policy. A useful verification record identifies the claim, the evidence supplied, the rule version, the result, the time of evaluation and an integrity commitment.",
          "This differs from accepting a chat response, screenshot or mutable application log as proof. Those artefacts may help operators investigate an event, but they do not by themselves make the decision portable or independently re-checkable.",
        ],
      },
      {
        index: "02 / Verification chain",
        title: "Five layers turn a claim into reviewable evidence.",
        paragraphs: [
          "A defensible workflow starts with a bounded claim, such as an API responding within a stated threshold or an output matching a committed digest. It then records the acceptance terms before evaluation, preserves the observed measurements, applies deterministic checks and emits a receipt that can be verified again.",
          "Each layer should remain visible. Hiding policy logic behind a confidence score makes it difficult to distinguish a failed measurement, an unevaluated rule and a model judgement.",
        ],
        bullets: [
          "Claim: the exact action or service outcome being asserted.",
          "Terms: measurable thresholds and the versioned policy in force.",
          "Evidence: observations, timestamps and optional content commitments.",
          "Decision: explicit pass, fail or unevaluated results for every rule.",
          "Receipt: a portable record with an integrity digest another system can recompute.",
        ],
      },
      {
        index: "03 / Logs versus receipts",
        title: "Observability explains a system; verification challenges a claim.",
        paragraphs: [
          "Logs are essential for debugging, monitoring and incident response. Their weakness is not that they are useless, but that a verifier may need to trust the same system that created and stores them. A receipt narrows the evidence into a stable, canonical record and exposes the evaluation contract.",
          "Strong implementations bind receipts to external measurements, independently controlled signing keys or third-party attestations. First-party receipts remain useful engineering evidence, but should not be described as independent verification without that separation.",
        ],
      },
      {
        index: "04 / Common failure modes",
        title: "Verification fails when evidence boundaries are vague.",
        paragraphs: [
          "A cryptographic digest can detect modification of a receipt, but it cannot make a false input true. Likewise, a deterministic rule can reproduce a decision while still applying the wrong policy. Verification systems need explicit provenance, clock assumptions, missing-evidence handling and versioned canonicalisation.",
        ],
        bullets: [
          "Self-attestation presented as independent evidence.",
          "A pass/fail label without the evaluated inputs and rule version.",
          "Mutable logs without a stable commitment or replay path.",
          "Missing, stale or unauthorised evidence silently treated as a pass.",
          "Cryptographic integrity described as proof of real-world truth.",
        ],
      },
      {
        index: "05 / Working example",
        title: "Test a deterministic evidence receipt in the browser.",
        paragraphs: [
          "PactVerity's public Proof Engine accepts explicit latency, uptime, freshness and optional output-integrity criteria, evaluates supplied observations and exports a portable receipt. The same receipt can be imported and checked again against the documented engine behaviour.",
          "The current MVP does not custody funds or settle payments. Its purpose is to make the evidence and decision boundary inspectable before broader protocol functions are claimed.",
        ],
      },
    ]}
    related={[
      { href: "/insights/ai-agent-audit-trail", title: "AI agent audit trails", description: "Design a reviewable record of actions, authority, evidence, policies and replayable decisions." },
      { href: "/insights/verifiable-ai-service-receipts", title: "Verifiable service receipts", description: "Understand how terms, observations and deterministic outcomes travel between systems." },
      { href: "/insights/api-sla-verification", title: "API SLA verification", description: "Translate latency, uptime and freshness promises into explicit machine-checkable conditions." },
      { href: "/insights/cryptographic-receipt-anatomy", title: "Receipt anatomy", description: "Inspect the identifiers, evidence, rule results and canonical integrity commitment." },
      { href: "/benchmark", title: "Public evidence benchmark", description: "Run the three known-answer scenarios and publish complete results—including failures." },
      { href: "/receipt-rescue", title: "Receipt Rescue", description: "Practise classifying simulated valid, failed and tampered receipts in a five-round game." },
    ]}
    next={{ href: "/proof-engine", label: "Run the Proof Engine" }}
  />;
}

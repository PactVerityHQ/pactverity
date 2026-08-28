import { TechnicalInsight } from "../../../components/technical-insight";
import { metadataFor } from "../../../lib/seo";

const title = "AI Agent Audit Trails: From Logs to Verifiable Evidence";
const metadataTitle = "AI Agent Audit Trails";
const description = "Learn what an AI agent audit trail should record, why ordinary logs are insufficient and how portable receipts make agent actions independently reviewable.";

export const metadata = metadataFor({ title: metadataTitle, description, path: "/insights/ai-agent-audit-trail" });

export default function AiAgentAuditTrailPage() {
  return (
    <TechnicalInsight
      slug="ai-agent-audit-trail"
      index="13.2"
      title={title}
      description={description}
      intro="An AI agent audit trail should explain the action, the governing terms, the evidence checked and the decision reached - without asking reviewers to trust the agent's own narrative."
      boundary="An audit trail improves reviewability. It does not automatically make an action lawful, correct or authorised, and it cannot recover evidence that was never collected."
      sections={[
        {
          index: "01 / Definition",
          title: "An audit trail is more than a chronological log.",
          paragraphs: [
            "A conventional application log records events emitted by the same system that performed the work. That is useful for debugging, but it leaves an important trust question unanswered: if the agent, its host or its logging configuration was wrong, why should a reviewer treat the log as complete? An AI agent audit trail should therefore preserve not only what the agent reported, but also the policy, evidence and verification process surrounding the action.",
            "For consequential workflows, the useful unit is a reviewable decision record. It should identify the requested action, the authority or agreement under which it was attempted, the observable evidence, the checks performed and the resulting status. A portable receipt packages those elements so they can be retained outside the original dashboard and rechecked later.",
          ],
          bullets: [
            "Identify the agent, service, action and agreement without relying on display names alone.",
            "Record the policy or rule version in force when the decision was made.",
            "Preserve individual check results, not only an overall pass or fail label.",
            "Bind the record to a stable digest so later edits become detectable.",
          ],
        },
        {
          index: "02 / Trust boundary",
          title: "Decide who is allowed to write the evidence.",
          text: "Audit quality depends on where observations originate and who can alter them.",
          paragraphs: [
            "Self-reported evidence is the weakest boundary: the agent supplies the facts and the verdict. Independent monitoring is stronger because a separate component observes service behaviour. Signed provider responses, payment confirmations or system-of-record checks can strengthen particular claims further. These sources can coexist, but each receipt should state which source was used rather than presenting all observations as equally trustworthy.",
            "A good design also records missing evidence explicitly. Silence should not become a pass. If the expected observation is absent, stale, malformed or outside the measurement window, the decision should show that limitation. This makes the audit trail useful during incident review because reviewers can distinguish a failed service from a failed evidence pipeline.",
          ],
        },
        {
          index: "03 / Replay",
          title: "A reviewer should be able to reproduce the decision.",
          paragraphs: [
            "Replay does not mean rerunning the original agent. It means applying the documented rule set to the preserved inputs and confirming that the same result follows. Deterministic checks make this practical for measurable conditions such as latency ceilings, uptime thresholds, data freshness or output commitments.",
            "The receipt should include or reference the normalised values used by the checker, because equivalent-looking input can produce different hashes if canonicalisation is undefined. A verifier recomputes the checks and digest, then rejects a record when either differs. This converts an audit trail from a screenshot into a testable artefact.",
          ],
        },
        {
          index: "04 / Operations",
          title: "Design the trail for incidents, audits and automation.",
          paragraphs: [
            "Human reviewers need readable summaries and clear failure reasons. Automated systems need stable schemas, bounded fields and unambiguous statuses. Both audiences benefit when raw customer data is separated from the portable receipt: the receipt can commit to sensitive evidence without exposing the evidence itself publicly.",
            "PactVerity's current Proof Engine demonstrates this bounded model with caller-supplied evidence. It creates a deterministic receipt that can be exported and rechecked. It does not independently observe an agent, establish a person's identity or prove that every supplied measurement is true. Those limitations are part of the audit trail rather than hidden outside it.",
          ],
        },
      ]}
      next={{ href: "/proof-engine", label: "Create a test receipt" }}
    />
  );
}

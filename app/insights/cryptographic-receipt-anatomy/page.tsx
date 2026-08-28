import { TechnicalInsight } from "../../../components/technical-insight";
import { metadataFor } from "../../../lib/seo";

const title = "Anatomy of a Cryptographic Receipt for AI Services";
const metadataTitle = "Cryptographic Receipt Anatomy";
const description = "Understand the identifiers, evidence, rule results, canonical payload and cryptographic commitments inside a portable AI-service assurance receipt.";

export const metadata = metadataFor({ title: metadataTitle, description, path: "/insights/cryptographic-receipt-anatomy" });

export default function CryptographicReceiptAnatomyPage() {
  return (
    <TechnicalInsight
      slug="cryptographic-receipt-anatomy"
      index="13.5"
      title={title}
      description={description}
      intro="A useful cryptographic receipt is a portable, machine-readable record of what was claimed, what evidence was supplied and how the result was derived."
      boundary="A hash proves content integrity relative to the recorded digest. It does not prove who collected the evidence or whether the underlying real-world claim was true."
      sections={[
        {
          index: "01 / Identity",
          title: "Bind the record to the correct service and agreement.",
          paragraphs: [
            "The receipt begins with stable identifiers: schema version, agreement reference, service name, provider reference, buyer reference and issuance time. These fields prevent a technically valid measurement from being detached from its original context and reused for a different service.",
            "Display names alone are insufficient because they can change or collide. References should follow a documented format and be normalised before hashing. Where privacy matters, a system can use pseudonymous identifiers or commitments while retaining the underlying mapping in an authorised system of record.",
          ],
        },
        {
          index: "02 / Terms and evidence",
          title: "Keep expected conditions separate from observations.",
          paragraphs: [
            "Criteria describe what should happen: maximum latency, minimum uptime, maximum evidence age or an expected output hash. Evidence describes what was observed. Separating those objects makes the comparison inspectable and prevents a result from hiding which side of the agreement changed.",
            "Units and precision must be explicit. Milliseconds, basis points and seconds are easier to compare reliably than formatted percentages or natural-language durations. Optional fields need defined absence semantics so two implementations do not construct different payloads from the same apparent record.",
          ],
          bullets: [
            "Record observation timestamps and freshness limits.",
            "Use fixed units and bounded numeric ranges.",
            "State whether evidence is caller supplied, independently observed or signed by a source.",
            "Commit large or sensitive outputs by hash instead of publishing them when appropriate.",
          ],
        },
        {
          index: "03 / Checks",
          title: "Preserve the reasons behind the outcome.",
          paragraphs: [
            "A final PASS or FAIL label is not enough. Each check should name the rule, expected condition, observed value and individual result. The engine version belongs beside those checks because a later software release may apply different validation or canonicalisation rules.",
            "This structure lets an auditor explain whether a failure came from latency, uptime, freshness or an output mismatch. It also supports partial automation: a workflow can route particular failed checks differently without parsing a free-text explanation.",
          ],
        },
        {
          index: "04 / Commitment",
          title: "Canonicalise first, then calculate the digest.",
          paragraphs: [
            "Hashing arbitrary JSON is unsafe because insignificant formatting and key order can change the byte sequence. The receipt format needs a canonical representation that fixes field order, number handling, optional values and domain separation. The verifier reconstructs those bytes and calculates the digest again.",
            "An optional digital signature can prove that a particular private key signed the digest. It still does not establish the human identity or organisational authority behind that key unless a separate identity process makes that connection. PactVerity's current browser engine reflects this distinction: digest verification is deterministic, while wallet signature verification proves key control only.",
          ],
        },
        {
          index: "05 / Portability",
          title: "Make the receipt useful outside the issuing interface.",
          paragraphs: [
            "A portable receipt should have a public schema, bounded validation rules and a verifier that rejects alteration. It should remain readable without an account and should not require the issuing dashboard merely to understand its structure. OpenAPI documents and known-answer examples help independent implementers test compatibility.",
            "The PactVerity Receipt API beta exposes creation and verification endpoints for the current assurance-receipt schema. The format describes a deterministic result from supplied inputs; it is not a payment receipt, legal certificate or proof of independent monitoring.",
          ],
        },
      ]}
      next={{ href: "/developers", label: "Inspect the receipt API" }}
    />
  );
}

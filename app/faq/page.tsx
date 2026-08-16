import { PageFrame, PageHero, SectionTitle } from "../../components/page-elements";
import { StructuredData, breadcrumbStructuredData } from "../../components/structured-data";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PactVerity FAQ - AI Verification, PVTY and Solana",
  description: "Get clear answers about PactVerity's live Proof Engine, evidence receipts, PVTY token, market status and planned Solana settlement layer.",
  path: "/faq",
});

const questions = [
  ["01", "What is PactVerity in simple terms?", "PactVerity is a live public evidence-verification project for AI software and digital services. Proof Engine v1 tests supplied service evidence against explicit rules, the public Receipt API beta creates and verifies the same receipts, and the deterministic simulator runs reproducible scenarios. Automated custody and settlement are later protocol layers."],
  ["02", "Is PactVerity live?", "The public website, Proof Engine v1, Receipt API beta, deterministic simulator, activity ledger and fixed 50 million PVTY mainnet supply are live. Automated escrow, collateral, slashing, service settlement and verified public liquidity are not represented as live."],
  ["03", "Can I buy PVTY now?", "PactVerity does not operate a public sale. The market-status page checks whether Jupiter currently detects an executable SOL-to-PVTY route; a route should not be assumed. If independent liquidity later exists, always verify the complete mint and third-party quote."],
  ["04", "Why might the project use a token?", "If the Solana protocol is built and approved for launch, PVTY is specified to act as provider eligibility stake and verifier stake—separate from a provider's stablecoin performance bond. That utility is planned, not deployed, and would not make PVTY the required currency for every service."],
  ["05", "What would buyers and providers fund?", "The proposed model would use a stablecoin such as USDC for buyer service payments and a separate provider performance bond. Any available refund would be limited by the recorded terms and deployed assets. No such escrow or bond currently exists."],
  ["06", "Does PactVerity guarantee a refund?", "No. Any refund would be limited to the assets and rules of the relevant escrow and provider bond. Smart-contract, verifier, stablecoin and network failures can still cause loss."],
  ["07", "What does the $25 million figure mean?", "It is a deterministic synthetic stress scenario: 250,000 model agreements multiplied by $100 of nominal value, with four checks per agreement for 1,000,000 checks. It is not historical volume, TVL, revenue, customer funds, adoption or assets secured. Service and escrow volume is $0."],
  ["08", "What can the Proof Engine and Receipt API verify?", "They deterministically check supplied latency, uptime, data freshness and optional SHA-256 output commitments. They recheck receipt structure, results, digest and an optional Solana-wallet signature. They do not independently measure a service or prove that supplied evidence is true."],
  ["09", "Is a PactVerity verifier the same as a Solana validator?", "No. Solana validators secure the blockchain. Future PactVerity verifiers would assess service evidence under rules that are not yet deployed on-chain."],
  ["10", "Will PactVerity use x402?", "Potentially for future agent-to-agent stablecoin payment transport. x402 does not itself provide escrow, quality checks, disputes, refunds or slashing, so those functions would require separate implementation and review."],
  ["11", "Will there be guaranteed returns or passive yield?", "No. The project does not promise token appreciation, dividends, a price floor, liquidity or passive income. Any future rewards would need to relate to completed network work, not simply holding a token."],
  ["12", "How is the PVTY price determined?", "PVTY has no guaranteed or fixed price. Once liquidity is active, the live pool balance and buyer or seller activity determine the DEX quote. Shallow liquidity can cause high price impact and rapid price changes."],
];

const faqStructuredData = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: questions.map(([, question, answer]) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

export default function FAQPage() {
  return (
    <PageFrame>
      <StructuredData data={faqStructuredData} />
      <StructuredData data={breadcrumbStructuredData("FAQ", "/faq")} />
      <PageHero index="08" label="FAQ" title="Straight answers. Verifiable status." intro="These answers distinguish the live PactVerity project, finalized PVTY token and operational evidence stack from the developing Solana settlement layer." />
      <section className="content-section shell">
        <SectionTitle index="01 / Questions" title="What you should know before using the project." />
        <div className="faq-list">
          {questions.map(([number, question, answer]) => (
            <details key={number}>
              <summary><span>{number}</span><span>{question}</span><span aria-hidden="true">+</span></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </PageFrame>
  );
}

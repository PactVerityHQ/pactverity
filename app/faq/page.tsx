import type { Metadata } from "next";
import { PageFrame, PageHero, SectionTitle } from "../../components/page-elements";

export const metadata: Metadata = { title: "FAQ", description: "Plain-language answers about PactLayer's working Proof Engine, planned token, Solana and project status." };

const questions = [
  ["01", "What is PactLayer in simple terms?", "PactLayer is building a checkout and referee for AI software. Its working Proof Engine already tests user-supplied service evidence against explicit rules and creates a receipt that can be rechecked. The checkout, escrow and settlement layer is not deployed yet."],
  ["02", "Is PactLayer live?", "Partly. Proof Engine v1 is a working public browser MVP. No devnet or mainnet settlement program, production SDK, independent audit, PACT mint, public sale or active customer volume is represented as live."],
  ["03", "Can I buy PACT now?", "No. The 50 million fixed-supply PACT configuration is prepared, but the owner has not created the mainnet mint and no verified sale contract is active. Any purchase link or mint claiming to be official today should be treated as unaffiliated."],
  ["04", "Why does the project need a token?", "The proposed token would act as provider eligibility stake and verifier stake—separate from a provider's stablecoin performance bond. It is intended for working accountability and later governance, not as the currency buyers must use for every service."],
  ["05", "What do customers and providers fund?", "The proposed model uses a stablecoin such as USDC for buyer service payments and a separate provider performance bond. Available refunds are limited by the recorded terms and assets. Exact supported assets will follow technical and legal review."],
  ["06", "Does PactLayer guarantee a refund?", "No. Any refund would be limited to the assets and rules of the relevant escrow and provider bond. Smart-contract, verifier, stablecoin and network failures can still cause loss."],
  ["07", "What can the Proof Engine verify?", "The current engine deterministically checks supplied latency, uptime, data freshness and optional SHA-256 output commitments. It rechecks receipt structure, results, digest and an optional Solana-wallet signature. It does not independently measure a service or prove that supplied evidence is true."],
  ["08", "Is a PactLayer verifier the same as a Solana validator?", "No. Solana validators secure the blockchain. PactLayer verifiers would assess service evidence under the PactLayer rules. The different name avoids confusing those roles."],
  ["09", "Will PactLayer use x402?", "Potentially for agent-to-agent stablecoin payment transport. x402 does not itself provide escrow, quality checks, disputes, refunds or slashing, so PactLayer would add those separate functions."],
  ["10", "Will there be guaranteed returns or passive yield?", "No. The project does not promise token appreciation, dividends, a price floor, liquidity or passive income. Proposed rewards relate to completed network work, not simply holding a token."],
  ["11", "Why is $0.01 only a reference?", "The planned primary sale is quoted in SOL. A fixed PACT-per-SOL rate can equal about $0.01 at the chosen launch snapshot, but its dollar equivalent changes whenever SOL moves. PACT may also have no resale market or liquidity."],
];

export default function FAQPage() {
  return <PageFrame><PageHero index="08" label="FAQ" title="Straight answers. No token theatre." intro="These answers distinguish the working Proof Engine from the planned Solana protocol and token launch." /><section className="content-section shell"><SectionTitle index="01 / Questions" title="What you should know before following the project." /><div className="faq-list">{questions.map(([number, question, answer]) => <details key={number}><summary><span>{number}</span><span>{question}</span><span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div></section></PageFrame>;
}

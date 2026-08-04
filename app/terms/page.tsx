import type { Metadata } from "next";
import { PageFrame, PageHero } from "../../components/page-elements";

export const metadata: Metadata = { title: "Terms", description: "Terms for PactLayer's operational off-chain evidence tools, synthetic simulator and undeployed Solana and token concepts." };

export default function TermsPage() {
  return (
    <PageFrame>
      <PageHero index="11" label="Terms" title="Terms for an early product website." intro="This website includes Proof Engine v1, a public stateless Receipt API beta and a deterministic scenario simulator. The broader Solana value layer, PACT mint and token sale are not live." />
      <article className="content-section shell legal-copy">
        <p><strong>Last updated: 4 August 2026.</strong></p>
        <h2>Informational purpose</h2>
        <p>The website includes an operational browser Proof Engine, public stateless Receipt API beta and deterministic scenario simulator. It also describes broader concepts, selected technical parameters and non-final plans. It does not create an obligation to build, launch, sell or support any future feature or token.</p>
        <h2>Proof Engine and Receipt API boundary</h2>
        <p>The Proof Engine and Receipt API apply deterministic rules to user-supplied data and create or verify receipts whose checks, digest and optional wallet signature can be rechecked. They are not independent monitoring services, oracles, trusted timestamps, audits, escrow, insurance or guarantees that evidence or a service is truthful, complete or delivered. Users are responsible for the content they submit, enter and export.</p>
        <h2>Simulation boundary</h2>
        <p>The Technology page&apos;s default $25,000,000 is synthetic nominal volume calculated from 250,000 model agreements at $100 each with 1,000,000 deterministic checks. It is not historical transaction volume, total value locked, revenue, customer funds, adoption, audited capacity or assets secured. The simulator moves no assets, and actual funds moved by PactLayer are $0.</p>
        <h2>No financial service or offer</h2>
        <p>Nothing on this website is financial, investment, legal or tax advice, an offer, a solicitation or a guarantee of availability, performance, value, liquidity or return.</p>
        <h2>No live sale</h2>
        <p>PACT has a selected 50 million fixed-supply specification, but PactLayer has not created or published an official mainnet mint or activated a sale. The owner launch console builds transactions only for the published owner wallet; it does not ask buyers for funds. The site will not ask for private keys, recovery phrases or payment through private messages.</p>
        <h2>Permitted use</h2>
        <p>You may use the website for lawful informational purposes. You must not impersonate PactLayer, create misleading token listings, interfere with the service, attempt unauthorised access or use content to deceive others.</p>
        <h2>External services</h2>
        <p>External links are provided for context. PactLayer does not control third-party wallets, blockchain networks, RPC providers, exchanges, aggregators or documentation sites.</p>
        <h2>Availability and changes</h2>
        <p>The website may change or become unavailable without notice. Any future production product or sale will require separate operator details, eligibility rules, product terms and jurisdiction-specific review.</p>
        <h2>Limitation</h2>
        <p>To the extent permitted by applicable law, the site is provided without warranties. You are responsible for independent research and professional advice before acting on digital-asset information.</p>
      </article>
    </PageFrame>
  );
}

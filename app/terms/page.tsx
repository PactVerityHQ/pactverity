import type { Metadata } from "next";
import { PageFrame, PageHero } from "../../components/page-elements";

export const metadata: Metadata = { title: "Terms", description: "PactLayer informational website terms." };

export default function TermsPage() {
  return (
    <PageFrame>
      <PageHero index="11" label="Terms" title="Terms for an early product website." intro="This website includes a working evidence-receipt MVP. The broader Solana protocol and token sale are not live." />
      <article className="content-section shell legal-copy">
        <p><strong>Last updated: 4 August 2026.</strong></p>
        <h2>Informational purpose</h2>
        <p>The website includes a working browser Proof Engine and describes broader concepts, selected technical parameters and non-final plans. It does not create an obligation to build, launch, sell or support any future feature or token.</p>
        <h2>Proof Engine boundary</h2>
        <p>The Proof Engine applies deterministic rules to user-supplied data and creates a receipt whose checks, digest and optional wallet signature can be reverified. It is not an independent monitoring service, oracle, trusted timestamp, audit, escrow, insurance policy or guarantee that the evidence or service is truthful, complete or delivered. Users are responsible for the content they enter and export.</p>
        <h2>No financial service or offer</h2>
        <p>Nothing on this website is financial, investment, legal or tax advice, an offer, a solicitation or a guarantee of availability, performance, value, liquidity or return.</p>
        <h2>No live sale</h2>
        <p>PACT is configured with a 50 million fixed cap, but PactLayer has not published an official mainnet mint or activated a sale. The owner launch console builds transactions only for the published owner wallet; it does not ask buyers for funds. The site will not ask for private keys, recovery phrases or payment through private messages.</p>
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

import { PageFrame, PageHero } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "Terms",
  description: "Terms for the PactVerity website, Proof Engine, Receipt API beta, deterministic simulator, PVTY token information and independent DEX access.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <PageFrame>
      <PageHero index="11" label="Terms" title="Terms for the PactVerity project." intro="This public website includes Proof Engine v1, a Receipt API beta, a deterministic simulator, the finalized fixed-supply PVTY mint, a public PVTY/SOL Raydium CPMM pool and a read-only market-status tool. Automated custody and settlement are not represented as live." />
      <article className="content-section shell legal-copy">
        <p><strong>Last updated: 28 August 2026.</strong></p>
        <h2>Informational purpose</h2>
        <p>The website includes an operational browser Proof Engine, public stateless Receipt API beta and deterministic scenario simulator. It also describes broader concepts, selected technical parameters and non-final plans. It does not create an obligation to build, launch, sell or support any future feature or token.</p>
        <h2>Proof Engine and Receipt API boundary</h2>
        <p>The Proof Engine and Receipt API apply deterministic rules to user-supplied data and create or verify receipts whose checks, digest and optional wallet signature can be rechecked. They are not independent monitoring services, oracles, trusted timestamps, audits, escrow, insurance or guarantees that evidence or a service is truthful, complete or delivered. Users are responsible for the content they submit, enter and export.</p>
        <h2>Simulation boundary</h2>
        <p>The Technology page&apos;s default $25,000,000 is synthetic nominal volume calculated from 250,000 model agreements at $100 each with 1,000,000 deterministic checks. It is not historical transaction volume, total value locked, revenue, customer funds, adoption, audited capacity or assets secured. The simulator moves no assets, and service and escrow volume is $0.</p>
        <h2>No financial service or offer</h2>
        <p>Nothing on this website is financial, investment, legal or tax advice, an offer, a solicitation or a guarantee of availability, performance, value, liquidity or return.</p>
        <h2>Independent DEX buying</h2>
        <p>PVTY has a finalized 50 million fixed supply at the official mainnet mint. PactVerity does not offer private or manual token sales. The Buy PVTY page checks independent route availability and links to third-party DEX interfaces; PactVerity does not control their quotes, execution, eligibility or availability. The site will never ask for private keys, recovery phrases or payment through private messages.</p>
        <h2>Permitted use</h2>
        <p>You may use the website for lawful informational purposes. You must not impersonate PactVerity, create misleading token listings, interfere with the service, attempt unauthorised access or use content to deceive others.</p>
        <h2>Integration Challenge</h2>
        <p>Submitting an application does not create employment, partnership, endorsement, confidentiality, exclusivity or an automatic right to compensation. The challenge advertises up to three 1,000 USDC awards from a maximum 3,000 USDC project commitment, but the pool is not represented as publicly escrowed. A reward becomes payable only when a selected applicant has written award terms and its accepted deliverables pass the published rubric. Applicants must own or have permission to submit their work, disclose material relationships and avoid secrets or third-party personal data.</p>
        <h2>External services</h2>
        <p>External links are provided for context. PactVerity does not control third-party wallets, blockchain networks, RPC providers, exchanges, aggregators or documentation sites.</p>
        <h2>Availability and changes</h2>
        <p>The website, route checker and external DEX access may change or become unavailable without notice. Any future production settlement product will require separate operator details, eligibility rules, product terms and jurisdiction-specific review.</p>
        <h2>Limitation</h2>
        <p>To the extent permitted by applicable law, the site is provided without warranties. You are responsible for independent research and professional advice before acting on digital-asset information.</p>
      </article>
    </PageFrame>
  );
}

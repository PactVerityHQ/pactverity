import type { Metadata } from "next";
import { PageFrame, PageHero, StatusBanner } from "../../components/page-elements";
import { PrintButton } from "../../components/print-button";

export const metadata: Metadata = {
  title: "Whitepaper",
  description: "PactLayer whitepaper v0.1 — proposed assurance and settlement infrastructure for autonomous services on Solana.",
  openGraph: { title: "PactLayer whitepaper v0.1", description: "The proposed protocol, collateral model, fee design, security gates, risks and roadmap." },
  twitter: { card: "summary", title: "PactLayer whitepaper v0.1", description: "A design paper for accountable autonomous commerce on Solana." },
};

const toc = [
  ["01", "Executive summary", "summary"], ["02", "Problem", "problem"], ["03", "Protocol", "protocol-model"], ["04", "Architecture", "architecture"], ["05", "Token and fees", "token-design"], ["06", "Governance", "governance"], ["07", "Security", "security-model"], ["08", "Risks", "limitations"], ["09", "Roadmap", "paper-roadmap"], ["10", "Version history", "version-history"],
];

export default function WhitepaperPage() {
  return (
    <PageFrame>
      <PageHero index="05" label="Whitepaper v0.1" title="Assurance for autonomous commerce." intro="A design paper for stablecoin escrow, performance collateral and independent verification between software agents on Solana. Published 3 August 2026." aside={<div className="page-hero-aside"><span>Version</span><strong>0.1 / Draft</strong><i /><span>Publication</span><strong>3 August 2026</strong><i /><span>Status</span><strong>Design document</strong></div>} />
      <StatusBanner><strong>Not an offer:</strong><span>This paper describes a proposed technology project. No token has been issued and no sale is open.</span></StatusBanner>
      <div className="shell whitepaper-layout">
        <aside className="whitepaper-toc">
          <p className="section-index">Contents</p>
          <nav aria-label="Whitepaper contents">{toc.map(([index, label, id]) => <a href={`#${id}`} key={id}><span>{index}</span>{label}</a>)}</nav>
          <div className="whitepaper-actions"><PrintButton /></div>
        </aside>
        <article className="whitepaper-copy">
          <section id="summary">
            <p className="paper-index">01 / Executive summary</p>
            <h2>Payment does not prove delivery.</h2>
            <p className="paper-lede">PactLayer is a proposed assurance and settlement protocol for software agents and online service providers.</p>
            <p>An agent can increasingly discover a service and initiate a payment without human involvement. Payment alone, however, does not prove that the requested service was delivered correctly. PactLayer combines machine-readable service terms, stablecoin payment escrow, a separate provider stablecoin performance bond and independent verification.</p>
            <p>The first version is intended for services that can be measured objectively: API availability, response time, data freshness, file integrity and deterministic compute. It is not intended to determine whether subjective work is “good” or whether complex information is universally true.</p>
            <div className="paper-highlight">Simple version: PactLayer is a checkout with a referee for software agents.</div>
          </section>
          <section id="problem">
            <p className="paper-index">02 / Problem</p><h2>Autonomous payments create autonomous disputes.</h2>
            <p>Software agents can discover APIs, data and compute, then pay programmatically. They still face practical trust failures: a provider may not deliver, a service may arrive outside the agreed specification, evidence may be incomplete, and a new provider may have no portable reputation.</p>
            <ul><li>Traditional disputes are too slow for machine-speed transactions.</li><li>Escrow can hold money, but escrow alone cannot decide if work succeeded.</li><li>One central marketplace can become the only source of identity and reputation.</li><li>A volatile network token is a poor unit for customer refunds.</li></ul>
          </section>
          <section id="protocol-model">
            <p className="paper-index">03 / Protocol model</p><h2>Define → Bond → Fund → Verify → Settle.</h2>
            <p>Before payment, buyer and provider agree measurable conditions. The provider posts a stablecoin performance bond and, if a network token is eventually used, a separate eligibility stake. The buyer funds stablecoin escrow. After delivery, independent verifiers submit signed evidence. The Solana program releases payment, applies the recorded refund path, or opens a defined challenge process.</p>
            <h3>Transaction lifecycle</h3>
            <ol><li><strong>Terms:</strong> service, price, deadline, evidence rules, refund conditions and collateral are recorded.</li><li><strong>Acceptance:</strong> the provider accepts and posts the required stablecoin performance bond.</li><li><strong>Funding:</strong> the buyer places stablecoin payment into escrow.</li><li><strong>Delivery:</strong> the provider performs the work and commits the evidence.</li><li><strong>Attestation:</strong> selected verifiers independently assess the agreed signals.</li><li><strong>Settlement:</strong> a threshold releases payment or applies the defined refund path.</li><li><strong>Challenge:</strong> conflicting evidence enters a time-bound dispute process.</li></ol>
            <p>On a defined failure, unused buyer payment escrow returns first. Agreed compensation may then be paid from the provider&apos;s stablecoin bond, up to the stated cap. Any network-token slashing is an additional participation consequence; it does not guarantee customer repayment.</p>
            <p>PactLayer does not remove trust entirely. It makes responsibilities, evidence and financial consequences explicit.</p>
          </section>
          <section id="architecture">
            <p className="paper-index">04 / Architecture</p><h2>Compact on-chain state. Purpose-built off-chain checks.</h2>
            <h3>Planned on Solana</h3><p>Job and terms registry, stablecoin escrow accounts, provider bonds, verifier stake, attestations, settlement and refund logic, challenge state and fee accounting.</p>
            <h3>Planned off-chain</h3><p>Developer SDK and API, monitoring workers, evidence adapters, encrypted evidence storage, indexing and operational dashboards.</p>
            <p>Sensitive or heavy data should remain off-chain. Solana records transaction state, signatures and cryptographic commitments where appropriate. The blockchain cannot independently understand arbitrary work; it executes the rules using supplied evidence and attestations.</p>
            <h3>Identity and reputation</h3><p>A proposed reputation layer would reference public keys and finalised outcomes rather than publish raw private evidence. Records remain provisional during the challenge window. Appeals and corrections would be appended so integrators can see the full history. Key compromise, Sybil identities, linkability and privacy remain material design risks.</p>
            <h3>Why Solana</h3><p>Automated services may produce frequent, low-value transactions. Solana offers fast settlement, generally low fees, stablecoin support, token tooling and a broad wallet ecosystem. This choice does not eliminate network interruption, congestion, program or wallet risk.</p>
          </section>
          <section id="token-design">
            <p className="paper-index">05 / Token and fee design</p><h2>Economic collateral, not default payment.</h2>
            <p>The proposed PactLayer token would support provider bonding, verifier staking, penalties and later governance. Buyers would settle services in stablecoins rather than accepting network-token volatility.</p>
            <ul><li><strong>Provider eligibility:</strong> lock network tokens before accepting protected work, separately from the stablecoin performance bond.</li><li><strong>Verifier staking:</strong> stake before submitting outcome attestations.</li><li><strong>Slashing:</strong> lose voluntarily deposited stake for provable dishonest behaviour under published rules.</li><li><strong>Active rewards:</strong> earn for completed verification work—not passive holding.</li><li><strong>Governance:</strong> consider selected parameter voting only after operational utility exists.</li></ul>
            <p>Slashing destinations are not final. The approved specification must disclose whether stake is retired, assigned to a successful challenger or placed in a security reserve, plus the evidence threshold and appeal window. Slashing is not a promise of customer compensation.</p>
            <p>The token would not represent equity, ownership, guaranteed income, redemption, a price floor or an automatic right to protocol revenue.</p>
            <h3>Illustrative token scenario</h3><p>A preliminary design uses a 100 million fixed maximum with 45% for network work rewards, 20% for integrations and ecosystem, 15% for contributors, 10% for treasury, 5% for security and 5% for community and liquidity. This is not final tokenomics or an offer. Supply, vesting, valuation and launch may change or never proceed. Allocations would confer no equity, revenue entitlement, redemption or guaranteed value.</p>
            <h3>Illustrative fee path</h3><p>Rates are not set. A job&apos;s stablecoin-denominated service price, assurance fee, verifier compensation, dispute fee and refund treatment would need to be visible in its terms before funding. One design scenario allocates collected assurance fees 60% to active verifiers and monitors, 20% to a segregated safety reserve and 20% to protocol operations. This split is illustrative, can change and is not a token-holder distribution. A failed job may still incur a pre-disclosed evidence or dispute cost; unused amounts follow the recorded refund rules.</p>
          </section>
          <section id="governance">
            <p className="paper-index">06 / Governance</p><h2>Decentralise only what the network can operate safely.</h2>
            <p>Early upgrade and emergency permissions may require a disclosed multisignature arrangement. Later governance could cover fee ranges, verifier eligibility, collateral requirements, evidence adapters, treasury grants and program upgrades.</p>
            <p>Material changes should use public proposals, voting thresholds and time delays. Governance should not rewrite active job terms or arbitrarily remove user assets. Authorities, signers and emergency powers must be disclosed before mainnet.</p>
          </section>
          <section id="security-model">
            <p className="paper-index">07 / Security</p><h2>Limits first. Audits before meaningful value.</h2>
            <p>The planned approach includes independent program audits, adversarial testing, early transaction limits, multisignature permissions, upgrade delays, continuous monitoring, multiple independent verifiers, challenge and appeal windows, and responsible disclosure.</p>
            <p>No audit or security status should be assumed until a completed report is published. Audits reduce risk; they cannot guarantee that software is free from vulnerabilities.</p>
          </section>
          <section id="limitations">
            <p className="paper-index">08 / Risks and limitations</p><h2>Assurance is not certainty.</h2>
            <p>PactLayer may face smart-contract vulnerabilities, compromised admin keys, incorrect or manipulated evidence, verifier collusion, false slashing, ambiguous terms, data-source and licensing failures, Solana interruption, stablecoin depeg or issuer freezing, insufficient collateral, identity and reputation errors, public-chain privacy loss, governance capture, token volatility and legal uncertainty.</p>
            <p>It should not initially be used for subjective creative work, medical decisions, legal conclusions, physical delivery or other high-stakes services where correctness cannot be measured reliably. PactLayer is not a bank, insurer or guarantee of performance.</p>
          </section>
          <section id="paper-roadmap">
            <p className="paper-index">09 / Roadmap</p><h2>Utility before a token decision.</h2>
            <p><strong>2026:</strong> specification, Solana devnet proof of concept, escrow and bonding, initial evidence adapters, SDK design, threat modelling and legal/security review using test assets.</p>
            <p><strong>2027:</strong> independent audits, controlled pilots, multiple-verifier support, challenge workflows, published pilot evidence and a restricted mainnet decision only if the launch gates pass.</p>
            <p><strong>2028:</strong> verifier expansion, additional evidence adapters, improved agent-payment integrations, staged governance and token consideration only if genuine utility and legal readiness are established.</p>
            <div className="paper-highlight">No token launch date, adoption result, revenue outcome or exchange listing is promised.</div>
          </section>
          <section id="version-history">
            <p className="paper-index">10 / Version history</p><h2>A design document with visible changes.</h2>
            <table className="data-table"><caption className="sr-only">PactLayer whitepaper version history</caption><tbody><tr><th>Version 0.1</th><td>3 August 2026 · Initial public design: protocol model, two-asset collateral concept, illustrative token and fee scenarios, security gates, risks and roadmap.</td></tr></tbody></table>
          </section>
          <section>
            <p className="paper-index">Disclaimer</p><h2>Information, not financial advice.</h2>
            <p>This paper describes a proposed technology project and is provided for general information only. It is not financial, investment, legal or tax advice, nor an offer or solicitation to purchase any token, security or financial product.</p>
            <p>PactLayer is under development. Its features, architecture, token design, roadmap and commercial model may change or may not be completed. Digital assets, smart contracts, stablecoins and blockchain networks involve substantial risk, including possible total loss.</p>
          </section>
        </article>
      </div>
    </PageFrame>
  );
}

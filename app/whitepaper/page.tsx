import type { Metadata } from "next";
import { PageFrame, PageHero, StatusBanner } from "../../components/page-elements";
import { PrintButton } from "../../components/print-button";

export const metadata: Metadata = {
  title: "Whitepaper",
  description: "PactLayer whitepaper v0.3 — the working Proof Engine, planned assurance infrastructure and selected 50 million PACT specification on Solana.",
  openGraph: { title: "PactLayer whitepaper v0.3", description: "The working evidence engine, proposed Solana protocol, selected PACT supply, security gates, risks and roadmap." },
  twitter: { card: "summary", title: "PactLayer whitepaper v0.3", description: "Working evidence verification and a design paper for accountable autonomous commerce on Solana." },
};

const toc = [
  ["01", "Executive summary", "summary"], ["02", "Working implementation", "working-implementation"], ["03", "Problem", "problem"], ["04", "Protocol", "protocol-model"], ["05", "Architecture", "architecture"], ["06", "Token and fees", "token-design"], ["07", "Governance", "governance"], ["08", "Security", "security-model"], ["09", "Risks", "limitations"], ["10", "Roadmap", "paper-roadmap"], ["11", "Version history", "version-history"],
];

export default function WhitepaperPage() {
  return (
    <PageFrame>
      <PageHero index="05" label="Whitepaper v0.3" title="Assurance for autonomous commerce." intro="A technical record of PactLayer's working Proof Engine and the planned stablecoin escrow, performance collateral and settlement protocol on Solana. Updated 4 August 2026." aside={<div className="page-hero-aside"><span>Version</span><strong>0.3 / Public</strong><i aria-hidden="true" /><span>Publication</span><strong>4 August 2026</strong><i aria-hidden="true" /><span>Status</span><strong>MVP + design</strong></div>} />
      <StatusBanner><strong>Working technology, no sale:</strong><span>Proof Engine v1 is operational. PACT is configured but not yet minted, and no public sale or purchase contract is open.</span></StatusBanner>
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
            <p className="paper-lede">PactLayer is a working evidence-verification MVP and a proposed assurance and settlement protocol for software agents and online service providers.</p>
            <p>An agent can increasingly discover a service and initiate a payment without human involvement. Payment alone, however, does not prove that the requested service was delivered correctly. PactLayer combines machine-readable service terms, stablecoin payment escrow, a separate provider stablecoin performance bond and independent verification.</p>
            <p>The first version is intended for services that can be measured objectively: API availability, response time, data freshness, file integrity and deterministic compute. It is not intended to determine whether subjective work is “good” or whether complex information is universally true.</p>
            <div className="paper-highlight">Simple version: PactLayer is a checkout with a referee for software agents.</div>
          </section>
          <section id="working-implementation">
            <p className="paper-index">02 / Working implementation</p><h2>Proof Engine v1 is operational.</h2>
            <p>The public browser engine accepts explicit service thresholds and user-supplied evidence, then evaluates maximum latency, minimum uptime, maximum data freshness and an optional SHA-256 output commitment. Every result is represented as a versioned, portable JSON receipt.</p>
            <p>The engine normalises percentage values into integer basis points, applies deterministic comparisons, records each check and creates a domain-separated SHA-256 payload digest. An imported receipt is strict-parsed, its checks are rerun and its digest is recomputed. A compatible Solana wallet may optionally sign the digest off-chain with Ed25519; this requires no SOL and submits no blockchain transaction.</p>
            <p>A self-consistent receipt proves that the recorded inputs reproduce the recorded result and digest. A valid wallet signature additionally proves that the corresponding key signed that exact digest. Neither proves that the underlying measurements were honestly or completely collected. The MVP does not independently monitor services, establish trusted time, move funds, provide escrow, execute settlement or publish receipts on-chain.</p>
            <div className="paper-highlight">Public capability: create, export, import and independently re-check PactLayer assurance receipts under engine version 1.0.0.</div>
          </section>
          <section id="problem">
            <p className="paper-index">03 / Problem</p><h2>Autonomous payments create autonomous disputes.</h2>
            <p>Software agents can discover APIs, data and compute, then pay programmatically. They still face practical trust failures: a provider may not deliver, a service may arrive outside the agreed specification, evidence may be incomplete, and a new provider may have no portable reputation.</p>
            <ul><li>Traditional disputes are too slow for machine-speed transactions.</li><li>Escrow can hold money, but escrow alone cannot decide if work succeeded.</li><li>One central marketplace can become the only source of identity and reputation.</li><li>A volatile network token is a poor unit for customer refunds.</li></ul>
          </section>
          <section id="protocol-model">
            <p className="paper-index">04 / Protocol model</p><h2>Define → Bond → Fund → Verify → Settle.</h2>
            <p>Before payment, buyer and provider agree measurable conditions. The provider posts a stablecoin performance bond and a separate PACT eligibility stake once that utility is active. The buyer funds stablecoin escrow. After delivery, independent verifiers submit signed evidence. The Solana program releases payment, applies the recorded refund path, or opens a defined challenge process.</p>
            <h3>Transaction lifecycle</h3>
            <ol><li><strong>Terms:</strong> service, price, deadline, evidence rules, refund conditions and collateral are recorded.</li><li><strong>Acceptance:</strong> the provider accepts and posts the required stablecoin performance bond.</li><li><strong>Funding:</strong> the buyer places stablecoin payment into escrow.</li><li><strong>Delivery:</strong> the provider performs the work and commits the evidence.</li><li><strong>Attestation:</strong> selected verifiers independently assess the agreed signals.</li><li><strong>Settlement:</strong> a threshold releases payment or applies the defined refund path.</li><li><strong>Challenge:</strong> conflicting evidence enters a time-bound dispute process.</li></ol>
            <p>On a defined failure, unused buyer payment escrow returns first. Agreed compensation may then be paid from the provider&apos;s stablecoin bond, up to the stated cap. Any network-token slashing is an additional participation consequence; it does not guarantee customer repayment.</p>
            <p>PactLayer does not remove trust entirely. It makes responsibilities, evidence and financial consequences explicit.</p>
          </section>
          <section id="architecture">
            <p className="paper-index">05 / Architecture</p><h2>Compact on-chain state. Purpose-built off-chain checks.</h2>
            <h3>Planned on Solana</h3><p>Job and terms registry, stablecoin escrow accounts, provider bonds, verifier stake, attestations, settlement and refund logic, challenge state and fee accounting.</p>
            <h3>Planned off-chain</h3><p>Developer SDK and API, monitoring workers, evidence adapters, encrypted evidence storage, indexing and operational dashboards.</p>
            <p>Sensitive or heavy data should remain off-chain. Solana records transaction state, signatures and cryptographic commitments where appropriate. The blockchain cannot independently understand arbitrary work; it executes the rules using supplied evidence and attestations.</p>
            <h3>Identity and reputation</h3><p>A proposed reputation layer would reference public keys and finalised outcomes rather than publish raw private evidence. Records remain provisional during the challenge window. Appeals and corrections would be appended so integrators can see the full history. Key compromise, Sybil identities, linkability and privacy remain material design risks.</p>
            <h3>Why Solana</h3><p>Automated services may produce frequent, low-value transactions. Solana offers fast settlement, generally low fees, stablecoin support, token tooling and a broad wallet ecosystem. This choice does not eliminate network interruption, congestion, program or wallet risk.</p>
          </section>
          <section id="token-design">
            <p className="paper-index">06 / Token and fee design</p><h2>Economic collateral, not default payment.</h2>
            <p>PACT is specified to support provider bonding, verifier staking, penalties and later governance. Buyers would settle protocol services in stablecoins rather than accepting network-token volatility.</p>
            <ul><li><strong>Provider eligibility:</strong> lock network tokens before accepting protected work, separately from the stablecoin performance bond.</li><li><strong>Verifier staking:</strong> stake before submitting outcome attestations.</li><li><strong>Slashing:</strong> lose voluntarily deposited stake for provable dishonest behaviour under published rules.</li><li><strong>Active rewards:</strong> earn for completed verification work—not passive holding.</li><li><strong>Governance:</strong> consider selected parameter voting only after operational utility exists.</li></ul>
            <p>Slashing destinations are not final. The approved specification must disclose whether stake is retired, assigned to a successful challenger or placed in a security reserve, plus the evidence threshold and appeal window. Slashing is not a promise of customer compensation.</p>
            <p>PACT would not represent equity, ownership, guaranteed income, redemption, a price floor or an automatic right to protocol revenue.</p>
            <h3>Selected issuance specification</h3><p>The selected configuration is 50,000,000 PACT on Solana mainnet using the original SPL Token Program and 9 decimals. The owner-signed flow creates the mint without freeze authority and adds standard Metaplex metadata, then atomically mints exactly that supply to the associated token account controlled by the published owner wallet and permanently removes mint authority. The metadata update authority remains the published owner wallet for disclosed corrections. At this publication, the transactions have not been signed and no official mint address exists.</p>
            <h3>Proposed distribution</h3><p>The working model assigns 45% (22.5 million) to network work rewards, 20% (10 million) to integrations and ecosystem, 15% (7.5 million) to contributors, 10% (5 million) to treasury, 5% (2.5 million) to security and 5% (2.5 million) to community and liquidity. These transfers, vesting contracts and wallets are not yet implemented. They must be published on-chain before a sale. Allocations confer no equity, revenue entitlement, redemption or guaranteed value.</p>
            <h3>Planned SOL purchase</h3><p>The intended primary purchase is atomic: a buyer signs one Solana transaction that transfers the quoted PACT from a sale vault and routes the agreed SOL to the disclosed treasury. The sale program, inventory and operator terms are not yet final or live. The starting reference of $0.01 means only that the fixed PACT-per-SOL rate would be calculated from a public SOL/USD snapshot immediately before launch. Its dollar equivalent changes with SOL, and it does not guarantee a resale price, liquidity or value.</p>
            <h3>Illustrative fee path</h3><p>Rates are not set. A job&apos;s stablecoin-denominated service price, assurance fee, verifier compensation, dispute fee and refund treatment would need to be visible in its terms before funding. One design scenario allocates collected assurance fees 60% to active verifiers and monitors, 20% to a segregated safety reserve and 20% to protocol operations. This split is illustrative, can change and is not a token-holder distribution. A failed job may still incur a pre-disclosed evidence or dispute cost; unused amounts follow the recorded refund rules.</p>
          </section>
          <section id="governance">
            <p className="paper-index">07 / Governance</p><h2>Decentralise only what the network can operate safely.</h2>
            <p>Early upgrade and emergency permissions may require a disclosed multisignature arrangement. Later governance could cover fee ranges, verifier eligibility, collateral requirements, evidence adapters, treasury grants and program upgrades.</p>
            <p>Material changes should use public proposals, voting thresholds and time delays. Governance should not rewrite active job terms or arbitrarily remove user assets. Authorities, signers and emergency powers must be disclosed before mainnet.</p>
          </section>
          <section id="security-model">
            <p className="paper-index">08 / Security</p><h2>Limits first. Audits before meaningful value.</h2>
            <p>The planned approach includes independent program audits, adversarial testing, early transaction limits, multisignature permissions, upgrade delays, continuous monitoring, multiple independent verifiers, challenge and appeal windows, and responsible disclosure.</p>
            <p>No audit or security status should be assumed until a completed report is published. Audits reduce risk; they cannot guarantee that software is free from vulnerabilities.</p>
          </section>
          <section id="limitations">
            <p className="paper-index">09 / Risks and limitations</p><h2>Assurance is not certainty.</h2>
            <p>PactLayer may face smart-contract vulnerabilities, compromised admin keys, incorrect or manipulated evidence, verifier collusion, false slashing, ambiguous terms, data-source and licensing failures, Solana interruption, stablecoin depeg or issuer freezing, insufficient collateral, identity and reputation errors, public-chain privacy loss, governance capture, token volatility and legal uncertainty.</p>
            <p>It should not initially be used for subjective creative work, medical decisions, legal conclusions, physical delivery or other high-stakes services where correctness cannot be measured reliably. PactLayer is not a bank, insurer or guarantee of performance.</p>
          </section>
          <section id="paper-roadmap">
            <p className="paper-index">10 / Roadmap</p><h2>Utility and safeguards before any public market.</h2>
            <p><strong>2026:</strong> Proof Engine v1 launched; next publish the full specification, create and independently verify the fixed-supply PACT mint, publish treasury, supply and authority records, build the Solana devnet proof of concept, complete threat modelling and legal/security review, and keep public purchase disabled.</p>
            <p><strong>2027:</strong> independent audits, controlled pilots, multiple-verifier support, challenge workflows, published pilot evidence and a restricted mainnet decision only if the launch gates pass.</p>
            <p><strong>2028:</strong> verifier expansion, additional evidence adapters, improved agent-payment integrations, staged governance, and any broader token distribution or secondary-market liquidity only after genuine utility, security evidence and legal readiness.</p>
            <div className="paper-highlight">No public sale date, adoption result, revenue outcome or exchange listing is promised.</div>
          </section>
          <section id="version-history">
            <p className="paper-index">11 / Version history</p><h2>A technical record with visible changes.</h2>
            <table className="data-table"><caption className="sr-only">PactLayer whitepaper version history</caption><tbody><tr><th scope="row">Version 0.3</th><td>4 August 2026 · Added the operational Proof Engine v1, deterministic receipt design, optional wallet-signature verification and exact limitations.</td></tr><tr><th scope="row">Version 0.2</th><td>4 August 2026 · Selected PACT name, 50 million fixed-supply configuration and planned SOL purchase model; clarified that creation and sale remain pending.</td></tr><tr><th scope="row">Version 0.1</th><td>3 August 2026 · Initial public design: protocol model, two-asset collateral concept, illustrative token and fee scenarios, security gates, risks and roadmap.</td></tr></tbody></table>
          </section>
          <section>
            <p className="paper-index">Disclaimer</p><h2>Information, not financial advice.</h2>
            <p>This paper describes one working MVP and a broader proposed technology project. It is provided for general information only and is not financial, investment, legal or tax advice, nor an offer or solicitation to purchase any token, security or financial product.</p>
            <p>The broader PactLayer system remains under development. Its future features, architecture, token design, roadmap and commercial model may change or may not be completed. Digital assets, smart contracts, stablecoins and blockchain networks involve substantial risk, including possible total loss.</p>
          </section>
        </article>
      </div>
    </PageFrame>
  );
}

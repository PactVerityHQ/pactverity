import type { Metadata } from "next";
import { PageFrame, PageHero, StatusBanner } from "../../components/page-elements";
import { PrintButton } from "../../components/print-button";

export const metadata: Metadata = {
  title: "Whitepaper",
  description: "PactLayer whitepaper v0.4 — the operational evidence stack, transparent synthetic metrics and planned Solana assurance protocol.",
  openGraph: { title: "PactLayer whitepaper v0.4", description: "The operational Proof Engine and Receipt API, deterministic simulator, proposed Solana protocol, PACT specification, security gates and risks." },
  twitter: { card: "summary", title: "PactLayer whitepaper v0.4", description: "Operational evidence verification and a design paper for accountable autonomous commerce on Solana." },
};

const toc = [
  ["01", "Executive summary", "summary"], ["02", "Operating stack and metrics", "working-implementation"], ["03", "Problem", "problem"], ["04", "Protocol", "protocol-model"], ["05", "Architecture", "architecture"], ["06", "Token and fees", "token-design"], ["07", "Governance", "governance"], ["08", "Security", "security-model"], ["09", "Risks", "limitations"], ["10", "Roadmap", "paper-roadmap"], ["11", "Version history", "version-history"],
];

export default function WhitepaperPage() {
  return (
    <PageFrame>
      <PageHero index="05" label="Whitepaper v0.4" title="Assurance for autonomous commerce." intro="A technical record of PactLayer's operational off-chain evidence stack and the planned stablecoin escrow, performance collateral and settlement protocol on Solana. Updated 4 August 2026." aside={<div className="page-hero-aside"><span>Version</span><strong>0.4 / Public</strong><i aria-hidden="true" /><span>Publication</span><strong>4 August 2026</strong><i aria-hidden="true" /><span>Status</span><strong>Off-chain beta + design</strong></div>} />
      <StatusBanner><strong>Operating stack, no value layer:</strong><span>Proof Engine v1, the public stateless Receipt API beta and deterministic simulator are operational. Solana settlement programs, the PACT mint and any token sale are not deployed.</span></StatusBanner>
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
            <p className="paper-lede">PactLayer is an operational off-chain evidence-verification release and a proposed assurance and settlement protocol for software agents and online service providers.</p>
            <p>An agent can increasingly discover a service and initiate a payment without human involvement. Payment alone, however, does not prove that the requested service was delivered correctly. The operating release evaluates machine-readable terms against caller-supplied evidence. A future Solana protocol would add stablecoin payment escrow, a separate provider stablecoin performance bond, challenges and settlement if it passes its launch gates.</p>
            <p>The first version is intended for services that can be measured objectively: API availability, response time, data freshness, file integrity and deterministic compute. It is not intended to determine whether subjective work is “good” or whether complex information is universally true.</p>
            <div className="paper-highlight">Simple version: the operating evidence layer is the referee component of a proposed checkout for software agents; the checkout and value layer are not deployed.</div>
          </section>
          <section id="working-implementation">
            <p className="paper-index">02 / Operating stack and metrics</p><h2>Three inspectable off-chain surfaces are operational.</h2>
            <p>Proof Engine v1 is a public browser interface. The stateless Receipt API beta at <code>/api/v1</code> exposes bounded receipt creation and verification requests, a known-answer health check and an OpenAPI 3.1 document. The technology page also runs a deterministic synthetic scenario simulator in the browser. None of these components requires or submits a blockchain transaction.</p>
            <p>The engine and API accept explicit service thresholds and caller-supplied evidence, then evaluate maximum latency, minimum uptime, maximum data freshness and an optional SHA-256 output commitment. Every result is represented as a versioned, portable JSON receipt.</p>
            <p>The engine normalises percentage values into integer basis points, applies deterministic comparisons, records each check and creates a domain-separated SHA-256 payload digest. An imported receipt is strict-parsed, its checks are rerun and its digest is recomputed. A compatible Solana wallet may optionally sign the digest off-chain with Ed25519; this requires no SOL and submits no blockchain transaction.</p>
            <p>A self-consistent receipt proves that the recorded inputs reproduce the recorded result and digest. A valid wallet signature additionally proves that the corresponding key signed that exact digest. Neither proves that the underlying measurements were honestly or completely collected. The MVP does not independently monitor services, establish trusted time, move funds, provide escrow, execute settlement or publish receipts on-chain.</p>
            <h3>Metrics taxonomy</h3>
            <ul><li><strong>Simulated nominal protected volume:</strong> the sum of synthetic agreement notionals supplied to the deterministic model. The default scenario is 250,000 synthetic agreements × $100 = $25,000,000 simulated nominal.</li><li><strong>Synthetic checks:</strong> generated rule evaluations, not customer transactions. The default scenario runs four checks per agreement, or 1,000,000 checks.</li><li><strong>Actual funds moved by PactLayer:</strong> assets transferred, custodied or settled by deployed PactLayer systems. The current value is $0.</li><li><strong>Health self-test:</strong> a current known-answer execution check. It is not an uptime history, security audit, usage measure or adoption claim.</li></ul>
            <p>The $25,000,000 synthetic total is not TVL, revenue, customer funds, assets secured, adoption or historical transaction volume. The model exists to make performance and reproducibility testable without presenting fictional activity as fact.</p>
            <div className="paper-highlight">Public capability: create and independently re-check v1 receipts through the browser or API, and run a reproducible synthetic workload. Actual funds moved: $0.</div>
          </section>
          <section id="problem">
            <p className="paper-index">03 / Problem</p><h2>Autonomous payments create autonomous disputes.</h2>
            <p>Software agents can discover APIs, data and compute, then pay programmatically. They still face practical trust failures: a provider may not deliver, a service may arrive outside the agreed specification, evidence may be incomplete, and a new provider may have no portable reputation.</p>
            <ul><li>Traditional disputes are too slow for machine-speed transactions.</li><li>Escrow can hold money, but escrow alone cannot decide if work succeeded.</li><li>One central marketplace can become the only source of identity and reputation.</li><li>A volatile network token is a poor unit for customer refunds.</li></ul>
          </section>
          <section id="protocol-model">
            <p className="paper-index">04 / Planned protocol model</p><h2>Define → Bond → Fund → Verify → Settle.</h2>
            <p>This lifecycle is a target design, not a deployed value system. If the Solana programs are implemented, tested and launched, a buyer and provider would agree measurable conditions; the provider would post a stablecoin performance bond and, only after that utility exists, a separate PACT eligibility stake. The buyer would fund stablecoin escrow. Independent verifiers would submit attestations, and program rules would release payment, apply the recorded refund path or open a challenge process.</p>
            <h3>Target transaction lifecycle</h3>
            <ol><li><strong>Terms:</strong> service, price, deadline, evidence rules, refund conditions and collateral would be recorded.</li><li><strong>Acceptance:</strong> the provider would accept and post the required stablecoin performance bond.</li><li><strong>Funding:</strong> the buyer would place stablecoin payment into escrow.</li><li><strong>Delivery:</strong> the provider would perform the work and commit the evidence.</li><li><strong>Attestation:</strong> selected verifiers would independently assess the agreed signals.</li><li><strong>Settlement:</strong> a defined threshold would release payment or apply the recorded refund path.</li><li><strong>Challenge:</strong> conflicting evidence would enter a time-bound dispute process.</li></ol>
            <p>Under the proposed failure path, unused buyer payment escrow would return first. Agreed compensation could then be paid from the provider&apos;s stablecoin bond, up to the stated cap. Any future network-token slashing would be an additional participation consequence; it would not guarantee customer repayment.</p>
            <p>PactLayer does not remove trust entirely. It makes responsibilities, evidence and financial consequences explicit.</p>
          </section>
          <section id="architecture">
            <p className="paper-index">05 / Architecture</p><h2>Compact on-chain state. Purpose-built off-chain checks.</h2>
            <h3>Operational off-chain</h3><p>Proof Engine v1, the stateless Receipt API beta and the deterministic scenario simulator create reproducible evidence computations. They provide no custody, persistence, independent monitoring or on-chain settlement.</p>
            <h3>Planned on Solana</h3><p>Job and terms registry, stablecoin escrow accounts, provider bonds, verifier stake, attestations, settlement and refund logic, challenge state and fee accounting. None is deployed.</p>
            <h3>Additional planned services</h3><p>A developer SDK, independent monitoring workers, evidence adapters, encrypted evidence storage, indexing and operational dashboards would support the future network. No SDK package is represented as available today.</p>
            <p>Sensitive or heavy data should remain off-chain. A future Solana implementation would record transaction state, signatures and cryptographic commitments where appropriate. A blockchain cannot independently understand arbitrary work; it can execute published rules only using supplied evidence and attestations.</p>
            <h3>Identity and reputation</h3><p>A proposed reputation layer would reference public keys and finalised outcomes rather than publish raw private evidence. Records remain provisional during the challenge window. Appeals and corrections would be appended so integrators can see the full history. Key compromise, Sybil identities, linkability and privacy remain material design risks.</p>
            <h3>Why Solana</h3><p>Automated services may produce frequent, low-value transactions. Solana offers fast settlement, generally low fees, stablecoin support, token tooling and a broad wallet ecosystem. This choice does not eliminate network interruption, congestion, program or wallet risk.</p>
          </section>
          <section id="token-design">
            <p className="paper-index">06 / Planned token and fee design</p><h2>Economic collateral, not default payment.</h2>
            <p>PACT is specified for possible future provider bonding, verifier staking, penalties and later governance. The token has not been minted and none of these utilities is active. Buyers would settle protocol services in stablecoins rather than accepting network-token volatility.</p>
            <ul><li><strong>Provider eligibility:</strong> participants could be required to lock network tokens before accepting protected work, separately from the stablecoin performance bond.</li><li><strong>Verifier staking:</strong> verifiers could be required to stake before submitting outcome attestations.</li><li><strong>Slashing:</strong> voluntarily deposited stake could be lost for provable dishonest behaviour under published rules.</li><li><strong>Active rewards:</strong> a future network could reward completed verification work—not passive holding.</li><li><strong>Governance:</strong> selected parameter voting would be considered only after operational utility exists.</li></ul>
            <p>Slashing destinations are not final. The approved specification must disclose whether stake is retired, assigned to a successful challenger or placed in a security reserve, plus the evidence threshold and appeal window. Slashing is not a promise of customer compensation.</p>
            <p>PACT would not represent equity, ownership, guaranteed income, redemption, a price floor or an automatic right to protocol revenue.</p>
            <h3>Selected issuance specification</h3><p>The selected configuration is 50,000,000 PACT on Solana mainnet using the original SPL Token Program and 9 decimals. The owner-signed flow creates the mint without freeze authority and adds standard Metaplex metadata, then atomically mints exactly that supply to the associated token account controlled by the published owner wallet and permanently removes mint authority. The metadata update authority remains the published owner wallet for disclosed corrections. A fixed public seed reserves one canonical address for this owner-controlled flow, but the transactions have not been signed and no on-chain PACT mint exists at this publication.</p>
            <h3>Proposed distribution</h3><p>The working model assigns 45% (22.5 million) to network work rewards, 20% (10 million) to integrations and ecosystem, 15% (7.5 million) to contributors, 10% (5 million) to treasury, 5% (2.5 million) to security and 5% (2.5 million) to community and liquidity. These transfers, vesting contracts and wallets are not yet implemented. They must be published on-chain before a sale. Allocations confer no equity, revenue entitlement, redemption or guaranteed value.</p>
            <h3>Planned SOL purchase</h3><p>If an authorised sale is later launched, the intended primary purchase would be atomic: a buyer would sign one Solana transaction that transfers the quoted PACT from a sale vault and routes the agreed SOL to a disclosed treasury. The sale program, inventory and operator terms are not final or live. The proposed starting reference of $0.01 means only that a PACT-per-SOL quote could be calculated from a public SOL/USD snapshot immediately before a transaction. It would not guarantee a resale price, liquidity or value.</p>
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
            <p><strong>2026:</strong> Proof Engine v1, the Receipt API beta, its public health and OpenAPI surfaces, and the deterministic scenario simulator launched. Selected Solana sale and escrow source files, the threat model, reserved program identities, SBF artifact hashes and a summary of isolated local-validator checks are now published. Next, publish a reproducible runtime bundle; create and independently verify the fixed-supply PACT mint and publish its treasury, supply and authority records; deploy the frozen programs to devnet for full multi-wallet lifecycle testing; complete legal and independent security review; and keep public purchase disabled.</p>
            <p><strong>2027:</strong> devnet program testing, independent audits, controlled pilots, multiple-verifier support, challenge workflows, published pilot evidence and a restricted mainnet decision only if the launch gates pass.</p>
            <p><strong>2028:</strong> verifier expansion, additional evidence adapters, improved agent-payment integrations, staged governance, and any broader token distribution or secondary-market liquidity only after genuine utility, security evidence and legal readiness.</p>
            <div className="paper-highlight">No public sale date, adoption result, revenue outcome or exchange listing is promised.</div>
          </section>
          <section id="version-history">
            <p className="paper-index">11 / Version history</p><h2>A technical record with visible changes.</h2>
            <table className="data-table"><caption className="sr-only">PactLayer whitepaper version history</caption><tbody><tr><th scope="row">Version 0.4</th><td>4 August 2026 · Added the operational stateless Receipt API beta, public health and OpenAPI surfaces, deterministic scenario simulator, deployment boundary and metrics taxonomy. Disclosed $25,000,000 simulated nominal and $0 actual funds moved.</td></tr><tr><th scope="row">Version 0.3</th><td>4 August 2026 · Added the operational Proof Engine v1, deterministic receipt design, optional wallet-signature verification and exact limitations.</td></tr><tr><th scope="row">Version 0.2</th><td>4 August 2026 · Selected PACT name, 50 million fixed-supply configuration and planned SOL purchase model; clarified that creation and sale remain pending.</td></tr><tr><th scope="row">Version 0.1</th><td>3 August 2026 · Initial public design: protocol model, two-asset collateral concept, illustrative token and fee scenarios, security gates, risks and roadmap.</td></tr></tbody></table>
          </section>
          <section>
            <p className="paper-index">Disclaimer</p><h2>Information, not financial advice.</h2>
            <p>This paper describes an operational off-chain evidence beta and a broader proposed technology project. It is provided for general information only and is not financial, investment, legal or tax advice, nor an offer or solicitation to purchase any token, security or financial product.</p>
            <p>The Solana value layer, token mint, sale and broader PactLayer network remain undeployed. Future features, architecture, token design, roadmap and commercial model may change or may not be completed. Digital assets, smart contracts, stablecoins and blockchain networks involve substantial risk, including possible total loss.</p>
          </section>
        </article>
      </div>
    </PageFrame>
  );
}

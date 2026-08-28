import { PageFrame, PageHero, StatusBanner } from "../../components/page-elements";
import { PrintButton } from "../../components/print-button";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PactVerity Whitepaper",
  description: "Read the PactVerity whitepaper covering the live evidence-verification MVP, Receipt API, PVTY token design and planned Solana settlement protocol.",
  path: "/whitepaper",
});

const toc = [
  ["01", "Executive summary", "summary"], ["02", "Operating stack and metrics", "working-implementation"], ["03", "Problem", "problem"], ["04", "Protocol", "protocol-model"], ["05", "Architecture", "architecture"], ["06", "Token and fees", "token-design"], ["07", "Governance", "governance"], ["08", "Security", "security-model"], ["09", "Risks", "limitations"], ["10", "Roadmap", "paper-roadmap"], ["11", "Version history", "version-history"],
];

export default function WhitepaperPage() {
  return (
    <PageFrame>
      <PageHero index="05" label="Whitepaper v0.9" title="Assurance for autonomous commerce." intro="A technical record of the PactVerity public MVP, operational evidence stack, finalized PVTY token, read-only market-status tooling and developing stablecoin settlement protocol. Updated 28 August 2026." aside={<div className="page-hero-aside"><span>Version</span><strong>0.9 / Public</strong><i aria-hidden="true" /><span>Publication</span><strong>28 August 2026</strong><i aria-hidden="true" /><span>Status</span><strong>Project + PVTY live</strong></div>} />
      <StatusBanner><strong>Product, fixed supply and public pool live:</strong><span>Proof Engine v1, the Receipt API beta, simulator, fixed 50 million PVTY mint, public PVTY/SOL Raydium CPMM pool and read-only route checker are operational. Automated service custody and settlement are not represented as live.</span></StatusBanner>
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
            <p className="paper-lede">PactVerity is a live public evidence-verification project and a developing assurance and settlement protocol for software agents and online service providers.</p>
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
            <ul><li><strong>Simulated nominal protected volume:</strong> the sum of synthetic agreement notionals supplied to the deterministic model. The default scenario is 250,000 synthetic agreements × $100 = $25,000,000 simulated nominal.</li><li><strong>Synthetic checks:</strong> generated rule evaluations, not customer transactions. The default scenario runs four checks per agreement, or 1,000,000 checks.</li><li><strong>Service and escrow volume:</strong> assets transferred, custodied or settled by deployed PactVerity service systems. The current value is $0.</li><li><strong>Health self-test:</strong> a current known-answer execution check. It is not an uptime history, security audit, usage measure or adoption claim.</li></ul>
            <p>The $25,000,000 synthetic total is not TVL, revenue, customer funds, assets secured, adoption or historical transaction volume. The model exists to make performance and reproducibility testable without presenting fictional activity as fact.</p>
            <div className="paper-highlight">Public capability: create and independently re-check v1 receipts through the browser or API, run a reproducible synthetic workload and verify the fixed-supply PVTY mint. Service and escrow volume: $0.</div>
          </section>
          <section id="problem">
            <p className="paper-index">03 / Problem</p><h2>Autonomous payments create autonomous disputes.</h2>
            <p>Software agents can discover APIs, data and compute, then pay programmatically. They still face practical trust failures: a provider may not deliver, a service may arrive outside the agreed specification, evidence may be incomplete, and a new provider may have no portable reputation.</p>
            <ul><li>Traditional disputes are too slow for machine-speed transactions.</li><li>Escrow can hold money, but escrow alone cannot decide if work succeeded.</li><li>One central marketplace can become the only source of identity and reputation.</li><li>A volatile network token is a poor unit for customer refunds.</li></ul>
          </section>
          <section id="protocol-model">
            <p className="paper-index">04 / Planned protocol model</p><h2>Define → Bond → Fund → Verify → Settle.</h2>
            <p>This lifecycle is a target design, not a deployed value system. If the Solana programs are implemented, tested and launched, a buyer and provider would agree measurable conditions; the provider would post a stablecoin performance bond and, only after that utility exists, a separate PVTY eligibility stake. The buyer would fund stablecoin escrow. Independent verifiers would submit attestations, and program rules would release payment, apply the recorded refund path or open a challenge process.</p>
            <h3>Target transaction lifecycle</h3>
            <ol><li><strong>Terms:</strong> service, price, deadline, evidence rules, refund conditions and collateral would be recorded.</li><li><strong>Acceptance:</strong> the provider would accept and post the required stablecoin performance bond.</li><li><strong>Funding:</strong> the buyer would place stablecoin payment into escrow.</li><li><strong>Delivery:</strong> the provider would perform the work and commit the evidence.</li><li><strong>Attestation:</strong> selected verifiers would independently assess the agreed signals.</li><li><strong>Settlement:</strong> a defined threshold would release payment or apply the recorded refund path.</li><li><strong>Challenge:</strong> conflicting evidence would enter a time-bound dispute process.</li></ol>
            <p>Under the proposed failure path, unused buyer payment escrow would return first. Agreed compensation could then be paid from the provider&apos;s stablecoin bond, up to the stated cap. Any future network-token slashing would be an additional participation consequence; it would not guarantee customer repayment.</p>
            <p>PactVerity does not remove trust entirely. It makes responsibilities, evidence and financial consequences explicit.</p>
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
            <p className="paper-index">06 / PVTY and planned fee design</p><h2>Live token. Developing collateral utility.</h2>
            <p>PVTY has a finalized fixed supply and is intended for possible future provider bonding, verifier staking, penalties and later governance. None of those utilities is active. Buyers would settle protocol services in stablecoins rather than accepting network-token volatility.</p>
            <ul><li><strong>Provider eligibility:</strong> participants could be required to lock network tokens before accepting protected work, separately from the stablecoin performance bond.</li><li><strong>Verifier staking:</strong> verifiers could be required to stake before submitting outcome attestations.</li><li><strong>Slashing:</strong> voluntarily deposited stake could be lost for provable dishonest behaviour under published rules.</li><li><strong>Active rewards:</strong> a future network could reward completed verification work—not passive holding.</li><li><strong>Governance:</strong> selected parameter voting would be considered only after operational utility exists.</li></ul>
            <p>Slashing destinations are not final. The approved specification must disclose whether stake is retired, assigned to a successful challenger or placed in a security reserve, plus the evidence threshold and appeal window. Slashing is not a promise of customer compensation.</p>
            <p>PVTY would not represent equity, ownership, guaranteed income, redemption, a price floor or an automatic right to protocol revenue.</p>
            <h3>Finalized issuance record</h3><p>Exactly 50,000,000 PVTY were finalized on Solana mainnet on 4 August 2026 using the original SPL Token Program and 9 decimals. The initial supply was delivered to the associated token account controlled by the published owner wallet. Mint and freeze authorities are removed; current balances are public on-chain, while the metadata update authority remains available for disclosed corrections. Official mint: <code>8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML</code>.</p>
            <h3>Implemented distribution and vesting</h3><p>The implemented allocation assigns 12.5% (6.25 million) to the founder, 22.5% (11.25 million) to development and security, 25% (12.5 million) to ecosystem and builders, 15% (7.5 million) to community incentives, 10% (5 million) to liquidity and 15% (7.5 million) to operations and reserve. The founder allocation has no launch unlock and is funded in an immutable Streamflow contract with a 12-month cliff followed by 36 monthly linear releases. The five treasuries use separate 2-of-3 Squads vaults. Wallets, token accounts, multisigs, transfer signatures, vesting evidence and pool evidence are published in the on-chain allocation register. Allocations confer no equity, revenue entitlement, redemption or guaranteed value.</p>
            <h3>Independent market status</h3><p>PactVerity does not operate a public token sale. A public PVTY/SOL Raydium CPMM pool exists, and the market-status page performs a live, read-only Jupiter test quote. The LP position is held by the 2-of-3 Liquidity Squads vault and is not time-locked. Liquidity is founder-funded and shallow. PactVerity does not guarantee price, liquidity, execution, resale access or value.</p>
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
            <p>PactVerity may face smart-contract vulnerabilities, compromised admin keys, incorrect or manipulated evidence, verifier collusion, false slashing, ambiguous terms, data-source and licensing failures, Solana interruption, stablecoin depeg or issuer freezing, insufficient collateral, identity and reputation errors, public-chain privacy loss, governance capture, token volatility and legal uncertainty.</p>
            <p>It should not initially be used for subjective creative work, medical decisions, legal conclusions, physical delivery or other high-stakes services where correctness cannot be measured reliably. PactVerity is not a bank, insurer or guarantee of performance.</p>
          </section>
          <section id="paper-roadmap">
            <p className="paper-index">10 / Roadmap</p><h2>Live foundations with measured expansion.</h2>
            <p><strong>2026:</strong> PactVerity&apos;s public MVP, Proof Engine v1, Receipt API beta, activity ledger, health and OpenAPI surfaces, deterministic simulator, verified fixed-supply PVTY mint and read-only route checker launched. Current work covers legal and founder diligence, devnet settlement testing and independent security review.</p>
            <p><strong>2027:</strong> devnet program testing, independent audits, controlled pilots, multiple-verifier support, challenge workflows, published pilot evidence and a restricted mainnet decision only if the launch gates pass.</p>
            <p><strong>2028:</strong> verifier expansion, additional evidence adapters, improved agent-payment integrations, staged governance, and broader distribution or market infrastructure only after genuine utility, security evidence and legal readiness.</p>
            <div className="paper-highlight">DEX access does not promise liquidity depth, adoption, revenue, exchange listing or price appreciation.</div>
          </section>
          <section id="version-history">
            <p className="paper-index">11 / Version history</p><h2>A technical record with visible changes.</h2>
            <table className="data-table"><caption className="sr-only">PactVerity whitepaper version history</caption><tbody><tr><th scope="row">Version 0.9</th><td>28 August 2026 · Recorded the implemented treasury distribution, funded founder vesting contract, public Raydium pool and 2-of-3 LP control boundary.</td></tr><tr><th scope="row">Version 0.8</th><td>27 August 2026 · Replaced the earlier working distribution model with the adopted pre-liquidity allocation and founder vesting schedule published on the token-allocation page.</td></tr><tr><th scope="row">Version 0.7</th><td>5 August 2026 · Standardised live-project, finalized-token and independently verified DEX-market status across all public materials.</td></tr><tr><th scope="row">Version 0.6</th><td>5 August 2026 · Added the public activity ledger, security review package and liquidity-gated Jupiter/Raydium buying gateway.</td></tr><tr><th scope="row">Version 0.5</th><td>4 August 2026 · Published the finalized 50,000,000 PVTY mainnet mint, treasury token account and permanent removal of mint and freeze authorities.</td></tr><tr><th scope="row">Version 0.4</th><td>4 August 2026 · Added the operational Receipt API beta, public health and OpenAPI surfaces, simulator, deployment boundary and metrics taxonomy.</td></tr><tr><th scope="row">Version 0.3</th><td>4 August 2026 · Added Proof Engine v1, deterministic receipt design, optional wallet-signature verification and exact limitations.</td></tr><tr><th scope="row">Version 0.2</th><td>4 August 2026 · Selected PVTY name and 50 million fixed-supply configuration.</td></tr><tr><th scope="row">Version 0.1</th><td>3 August 2026 · Initial public design: protocol model, two-asset collateral concept, illustrative token and fee scenarios, security gates, risks and roadmap.</td></tr></tbody></table>
          </section>
          <section>
            <p className="paper-index">Disclaimer</p><h2>Information, not financial advice.</h2>
            <p>This paper describes an operational off-chain evidence beta and a broader proposed technology project. It is provided for general information only and is not financial, investment, legal or tax advice, nor an offer or solicitation to purchase any token, security or financial product.</p>
            <p>The fixed PVTY mint, implemented allocation, founder vesting, public Raydium pool and read-only route checker are live. Liquidity is founder-funded and shallow, the LP is not time-locked, and the Solana settlement layer and broader PactVerity network remain undeployed. Future features, architecture, roadmap and commercial model may change or may not be completed. Digital assets, liquidity pools, smart contracts, stablecoins and blockchain networks involve substantial risk, including possible total loss.</p>
          </section>
        </article>
      </div>
    </PageFrame>
  );
}

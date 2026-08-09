import type { Metadata } from "next";
import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../../components/page-elements";

export const metadata: Metadata = {
  title: "Solana settlement development",
  description: "Inspect PactVerity's historical direct-sale candidate and developing service-escrow source, reserved identities, SBF hashes and isolated local-validator checks.",
  openGraph: {
    title: "PactVerity Solana settlement development",
    description: "Two compiled Solana programs with selected public source and a published summary of local-validator checks. Devnet, audit and mainnet deployment remain pending.",
  },
};

const saleSource = [
  ["Build manifest", "/solana-source/v0.1/pactverity-sale/Cargo.toml"],
  ["Program", "/solana-source/v0.1/pactverity-sale/lib.rs"],
  ["Checked arithmetic", "/solana-source/v0.1/pactverity-sale/math.rs"],
  ["Model tests", "/solana-source/v0.1/pactverity-sale/model.test.mjs"],
  ["Security notes", "/solana-source/v0.1/pactverity-sale/SECURITY.md"],
];

const escrowSource = [
  ["Build manifest", "/solana-source/v0.1/pactverity-escrow/Cargo.toml"],
  ["Program", "/solana-source/v0.1/pactverity-escrow/lib.rs"],
  ["Constants", "/solana-source/v0.1/pactverity-escrow/constants.rs"],
  ["Errors", "/solana-source/v0.1/pactverity-escrow/errors.rs"],
  ["State types", "/solana-source/v0.1/pactverity-escrow/state.rs"],
  ["Events", "/solana-source/v0.1/pactverity-escrow/events.rs"],
  ["Threat model", "/solana-source/v0.1/pactverity-escrow/THREAT_MODEL.md"],
  ["Model tests", "/solana-source/v0.1/pactverity-escrow/state-machine.spec.mjs"],
];

export default function SolanaTechnologyPage() {
  return (
    <PageFrame>
      <PageHero
        index="01.4"
        label="Solana development"
        title="Public source with exact boundaries."
        intro="PactVerity has published selected Rust source for a historical fixed-inventory direct-sale candidate and a developing stablecoin service escrow. The direct-sale candidate is not deployed or used for purchases, and public PVTY liquidity is not assumed."
        aside={<div className="page-hero-aside"><span>Branded rebuild</span><strong>Pending</strong><i aria-hidden="true" /><span>Prior local runtime</span><strong>Passed</strong><i aria-hidden="true" /><span>Independent audit</span><strong>Pending</strong></div>}
      />
      <StatusBanner tone="dark"><strong>Exact boundary:</strong><span>The fixed PVTY mint and read-only route checker are live. Public liquidity is not assumed. The historical sale candidate and planned escrow program remain local-validator release candidates—not devnet or mainnet deployments. Service and escrow volume remains $0.</span><a href="/solana-source/v0.1/manifest.json">Open machine-readable manifest</a></StatusBanner>

      <section className="content-section shell">
        <SectionTitle index="01 / Historical direct-sale candidate" title="Retained as technical evidence—not a buying route." text="This local candidate never minted PVTY and is not deployed. PactVerity does not operate a public sale; any future market access would depend on independently verifiable third-party liquidity." />
        <div className="content-grid-3">
          <article className="content-card highlight"><div className="card-kicker"><span>Atomic path</span><span>✓</span></div><h3>One transaction</h3><p>A successful instruction transfers buyer SOL directly to the immutable treasury and PVTY from the program vault to the buyer. Any later failure reverses the complete transaction.</p></article>
          <article className="content-card blue"><div className="card-kicker"><span>Buyer limits</span><span>✓</span></div><h3>Minimum output and caps</h3><p>Checked integer arithmetic, buyer-selected minimum output, per-wallet limits, a total inventory ceiling and explicit start/end times constrain the release.</p></article>
          <article className="content-card"><div className="card-kicker"><span>Canary</span><span>1M</span></div><h3>Small first allocation</h3><p>The recommended first inventory is 1,000,000 PVTY, or 2% of supply. The code hard-caps any configured sale at 2,500,000 PVTY. Neither allocation is active today.</p></article>
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="02 / Escrow program" title="A complete agreement state machine, not a marketing diagram." text="The escrow candidate isolates each service payment and provider bond in agreement-specific token vaults. It accepts only administrator-allowlisted legacy SPL stablecoin mints." />
        <div className="content-grid-3">
          <article className="content-card blue"><div className="card-kicker"><span>Vaults</span><span>PDA</span></div><h3>Per-agreement custody</h3><p>Payment and bond balances are held in separate program-derived token accounts with strict mint, owner and PDA checks.</p></article>
          <article className="content-card"><div className="card-kicker"><span>Evidence</span><span>SHA-256</span></div><h3>Immutable commitments</h3><p>Terms, evidence, challenge and resolution digests are committed into ordered states with replay-resistant buyer sequence numbers.</p></article>
          <article className="content-card highlight"><div className="card-kicker"><span>Exits</span><span>✓</span></div><h3>Timeout-safe outcomes</h3><p>Funding, activation, service, review and resolver timeouts define deterministic refunds or settlement paths. Pausing new risk does not disable valid exits.</p></article>
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="03 / Verification record" title="Exact identities and artifact hashes." text="Reserved identities bind this reviewed snapshot before any network deployment. They are not live addresses on devnet or mainnet." />
        <div className="table-wrap">
          <table className="data-table">
            <caption className="sr-only">Local Solana audit-candidate build record</caption>
            <thead><tr><th scope="col">Artifact</th><th scope="col">Reserved identity / SHA-256</th><th scope="col">Observed local result</th></tr></thead>
            <tbody>
              <tr><th scope="row">PVTY mint ceremony</th><td><code className="technical-hash">8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML</code><br /><small>Immutable legacy seed</small><br /><code>pactlayer-pact-v1</code></td><td>Finalized on Solana mainnet on 4 August 2026: 50,000,000 PVTY, 9 decimals, initial delivery to the published treasury token account, and permanent removal of mint and freeze authorities.</td></tr>
              <tr><th scope="row">PVTY sale</th><td><code className="technical-hash">CeMivF2Rn4mNuXDVFu9FRFMLcT4st4QXZsigXFGoQs3V</code><br /><code>Renamed source rebuild pending</code></td><td>The prior-brand 378,976-byte SBF candidate passed 16/16 model checks and local-validator purchase and rollback tests. That binary is not represented as the current PactVerity build.</td></tr>
              <tr><th scope="row">Service escrow</th><td><code className="technical-hash">94w1hmUSaDyJYNb2EJyA5wGcccEvpF2nfqVqaBAKqiLU</code><br /><code>Renamed source rebuild pending</code></td><td>The prior-brand 559,248-byte SBF candidate passed 9/9 state-model checks and loaded locally. The bootstrap account metadata was simulated without a valid owner signature.</td></tr>
            </tbody>
          </table>
        </div>
        <div className="callout" style={{ marginTop: 28 }}><h3>Executed test—not transaction volume.</h3><p>The sale runtime used local test SOL and a local test mint: 0.25 test SOL produced exactly 3,750 test PVTY at the configured rate. A quote one base unit above the deterministic output failed and left both tracked asset balances unchanged. This is functional test evidence, not funds moved, TVL, revenue, a customer or an investor.</p></div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="04 / Public source" title="Read the selected audit-candidate files." text="Every linked program file is part of the reviewed public snapshot and has a SHA-256 value in the manifest. The links alone are not a reproducible build bundle: compiled binaries, the runtime harness, raw execution logs and deployer or program secret keys are not published." />
        <div className="content-grid-2">
          <article className="content-card"><div className="card-kicker"><span>pactverity-sale</span><span>Rust</span></div><h3>Fixed-inventory sale</h3><ul>{saleSource.map(([label, href]) => <li key={href}><a className="text-link" href={href}>{label} <span aria-hidden="true">→</span></a></li>)}</ul></article>
          <article className="content-card blue"><div className="card-kicker"><span>pactverity-escrow</span><span>Rust</span></div><h3>Stablecoin service escrow</h3><ul>{escrowSource.map(([label, href]) => <li key={href}><a className="text-link" href={href}>{label} <span aria-hidden="true">→</span></a></li>)}</ul></article>
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="05 / Remaining gates" title="Local execution is the start of release engineering." text="PactVerity will not relabel this candidate as production merely because it compiled." />
        <ul className="check-list"><li>Deploy the frozen snapshot to Solana devnet and publish Explorer links.</li><li>Execute the full escrow lifecycle with independent buyer, provider and resolver wallets.</li><li>Run property, adversarial, access-control and economic-invariant tests.</li><li>Commission a named independent audit and publish both findings and remediation.</li><li>Set multisignature program and treasury authorities, transaction caps and incident controls.</li><li>Deploy to mainnet only after those facts exist and the operator and participation terms are complete.</li></ul>
      </section>

      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Current release</p><h2>Selected source public. Local checks summarised. Mainnet locked.</h2></div><NextLink href="/roadmap">Review the launch gates</NextLink></div></section>
    </PageFrame>
  );
}

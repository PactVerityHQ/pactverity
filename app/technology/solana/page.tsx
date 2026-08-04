import type { Metadata } from "next";
import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../../components/page-elements";

export const metadata: Metadata = {
  title: "Solana audit candidate",
  description: "Inspect PactLayer's selected Solana sale and service-escrow source files, reserved program identities, SBF hashes and published summary of isolated local-validator checks.",
  openGraph: {
    title: "PactLayer Solana audit candidate",
    description: "Two compiled Solana programs with selected public source and a published summary of local-validator checks. Devnet, audit and mainnet deployment remain pending.",
  },
};

const saleSource = [
  ["Build manifest", "/solana-source/v0.1/pact-sale/Cargo.toml"],
  ["Program", "/solana-source/v0.1/pact-sale/lib.rs"],
  ["Checked arithmetic", "/solana-source/v0.1/pact-sale/math.rs"],
  ["Model tests", "/solana-source/v0.1/pact-sale/model.test.mjs"],
  ["Security notes", "/solana-source/v0.1/pact-sale/SECURITY.md"],
];

const escrowSource = [
  ["Build manifest", "/solana-source/v0.1/pact-escrow/Cargo.toml"],
  ["Program", "/solana-source/v0.1/pact-escrow/lib.rs"],
  ["Constants", "/solana-source/v0.1/pact-escrow/constants.rs"],
  ["Errors", "/solana-source/v0.1/pact-escrow/errors.rs"],
  ["State types", "/solana-source/v0.1/pact-escrow/state.rs"],
  ["Events", "/solana-source/v0.1/pact-escrow/events.rs"],
  ["Threat model", "/solana-source/v0.1/pact-escrow/THREAT_MODEL.md"],
  ["Model tests", "/solana-source/v0.1/pact-escrow/state-machine.spec.mjs"],
];

export default function SolanaTechnologyPage() {
  return (
    <PageFrame>
      <PageHero
        index="01.4"
        label="Solana build"
        title="Two programs. Built and checked locally."
        intro="PactLayer has published selected Rust source files for an atomic fixed-inventory PACT-for-SOL sale and a stablecoin service escrow. Both programs compile to Solana SBF and loaded on an isolated Agave validator. The sale's success and rollback paths executed end to end; the escrow bootstrap was exercised only through an unsigned account-meta simulation with RPC signature verification disabled."
        aside={<div className="page-hero-aside"><span>SBF build</span><strong>Passed</strong><i aria-hidden="true" /><span>Local runtime</span><strong>Passed</strong><i aria-hidden="true" /><span>Independent audit</span><strong>Pending</strong></div>}
      />
      <StatusBanner tone="dark"><strong>Exact boundary:</strong><span>This is an unaudited local-validator release candidate—not a devnet or mainnet program deployment. Actual PactLayer funds moved remain $0, and the public token sale remains disabled.</span><a href="/solana-source/v0.1/manifest.json">Open machine-readable manifest</a></StatusBanner>

      <section className="content-section shell">
        <SectionTitle index="01 / Sale program" title="Atomic SOL in. PACT out—or everything rolls back." text="The sale program never mints. It can release only fixed PACT inventory deposited into its PDA vault after verifying the selected 50 million supply, 9 decimals and removed token authorities." />
        <div className="content-grid-3">
          <article className="content-card highlight"><div className="card-kicker"><span>Atomic path</span><span>✓</span></div><h3>One transaction</h3><p>A successful instruction transfers buyer SOL directly to the immutable treasury and PACT from the program vault to the buyer. Any later failure reverses the complete transaction.</p></article>
          <article className="content-card blue"><div className="card-kicker"><span>Buyer limits</span><span>✓</span></div><h3>Minimum output and caps</h3><p>Checked integer arithmetic, buyer-selected minimum output, per-wallet limits, a total inventory ceiling and explicit start/end times constrain the release.</p></article>
          <article className="content-card"><div className="card-kicker"><span>Canary</span><span>1M</span></div><h3>Small first allocation</h3><p>The recommended first inventory is 1,000,000 PACT, or 2% of supply. The code hard-caps any configured sale at 2,500,000 PACT. Neither allocation is active today.</p></article>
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
              <tr><th scope="row">PACT mint ceremony</th><td><code className="technical-hash">8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML</code><br /><code>pactlayer-pact-v1</code></td><td>The production address derivation matches the Agave CLI and an independent unit derivation. Using an ephemeral test owner, the exact create, Metaplex metadata, 50M mint, authority-removal, prefunded-address recovery and duplicate-finalization paths passed on an isolated validator. The production owner has not signed yet.</td></tr>
              <tr><th scope="row">PACT sale</th><td><code className="technical-hash">CeMivF2Rn4mNuXDVFu9FRFMLcT4st4QXZsigXFGoQs3V</code><br /><code className="technical-hash">183c64239bc58dc6d26a160eaa56a889c40ee5e51e886a97aa7c7de6f4025f93</code></td><td>378,976-byte SBF program; 16/16 model checks passed; deployment, fixed-supply mint validation, atomic purchase and slippage rollback passed.</td></tr>
              <tr><th scope="row">Service escrow</th><td><code className="technical-hash">94w1hmUSaDyJYNb2EJyA5wGcccEvpF2nfqVqaBAKqiLU</code><br /><code className="technical-hash">61cca1a779ce317fd56f7045be7595e6fa7467940ab0afc8a8f171d28f2d49bc</code></td><td>559,248-byte SBF program; 9/9 state-model checks and the SBF stack-frame gate passed; the program loaded locally; an unsigned bootstrap account-meta simulation executed successfully with RPC signature verification disabled. No owner signature was exercised.</td></tr>
            </tbody>
          </table>
        </div>
        <div className="callout" style={{ marginTop: 28 }}><h3>Executed test—not transaction volume.</h3><p>The sale runtime used local test SOL and a local test mint: 0.25 test SOL produced exactly 3,750 test PACT at the configured rate. A quote one base unit above the deterministic output failed and left both tracked asset balances unchanged. This is functional test evidence, not funds moved, TVL, revenue, a customer or an investor.</p></div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="04 / Public source" title="Read the selected audit-candidate files." text="Every linked program file is part of the reviewed public snapshot and has a SHA-256 value in the manifest. The links alone are not a reproducible build bundle: compiled binaries, the runtime harness, raw execution logs and deployer or program secret keys are not published." />
        <div className="content-grid-2">
          <article className="content-card"><div className="card-kicker"><span>pact-sale</span><span>Rust</span></div><h3>Fixed-inventory sale</h3><ul>{saleSource.map(([label, href]) => <li key={href}><a className="text-link" href={href}>{label} <span aria-hidden="true">→</span></a></li>)}</ul></article>
          <article className="content-card blue"><div className="card-kicker"><span>pactlayer-escrow</span><span>Rust</span></div><h3>Stablecoin service escrow</h3><ul>{escrowSource.map(([label, href]) => <li key={href}><a className="text-link" href={href}>{label} <span aria-hidden="true">→</span></a></li>)}</ul></article>
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="05 / Remaining gates" title="Local execution is the start of release engineering." text="PactLayer will not relabel this candidate as production merely because it compiled." />
        <ul className="check-list"><li>Deploy the frozen snapshot to Solana devnet and publish Explorer links.</li><li>Execute the full escrow lifecycle with independent buyer, provider and resolver wallets.</li><li>Run property, adversarial, access-control and economic-invariant tests.</li><li>Commission a named independent audit and publish both findings and remediation.</li><li>Set multisignature program and treasury authorities, transaction caps and incident controls.</li><li>Deploy to mainnet only after those facts exist and the operator and participation terms are complete.</li></ul>
      </section>

      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Current release</p><h2>Selected source public. Local checks summarised. Mainnet locked.</h2></div><NextLink href="/roadmap">Review the launch gates</NextLink></div></section>
    </PageFrame>
  );
}

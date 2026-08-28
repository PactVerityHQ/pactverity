import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PactVerity Security and Verification Boundaries",
  description: "Review the security model for PactVerity's Proof Engine, Receipt API and simulator, plus the audit gates for any future Solana deployment.",
  path: "/security",
});

export default function SecurityPage() {
  return (
    <PageFrame>
      <PageHero
        index="07"
        label="Security"
        title="Trust requires evidence here too."
        intro="Proof Engine v1, a public Receipt API beta and a deterministic scenario simulator are operational. An internal security review and external-audit package are published; independent assurance remains pending and will never be implied before an external report exists."
        aside={<div className="page-hero-aside"><span>Internal review</span><strong>Published</strong><i aria-hidden="true" /><span>Independent audit</span><strong>Pending</strong><i aria-hidden="true" /><span>Mainnet protocol</span><strong>Not deployed</strong></div>}
      />
      <StatusBanner tone="dark"><strong>Current status:</strong><span>The public project includes the fixed 50 million PVTY supply, public PVTY/SOL Raydium CPMM pool, read-only market-status tool, browser engine, API beta and simulator. The pool is separate from the unaudited settlement candidates, which are not deployed to devnet or mainnet.</span></StatusBanner>

      <section className="content-section shell">
        <SectionTitle index="00 / Review evidence" title="Review what was tested—and who tested it." text="The internal review documents the current controls and known limitations. The audit request defines the exact work an independent firm must complete." />
        <div className="content-grid-2">
          <article className="content-card highlight"><div className="card-kicker"><span>Published</span><span>✓</span></div><h3>Internal security review</h3><p>Review scope, automated verification, limitations and outstanding risks are published without presenting team work as independent assurance.</p><p><a className="text-link" href="/security/internal-review-v1.md">Read internal review <span aria-hidden="true">→</span></a></p></article>
          <article className="content-card blue"><div className="card-kicker"><span>Audit-ready</span><span>RFP</span></div><h3>Independent audit package</h3><p>The requested scope covers the web verification stack, API, data minimisation and all value-bearing Solana candidates before deployment.</p><p><a className="text-link" href="/security/independent-audit-rfp.md">Read audit request <span aria-hidden="true">→</span></a></p></article>
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="00 / Live off-chain boundary" title="Receipt integrity is not evidence truth." text="The browser engine and Receipt API beta strict-parse receipt data, re-run the checks, recompute the digest and validate an optional wallet signature. The API processes submitted JSON through hosting infrastructure; it does not turn supplied evidence into an independent measurement." />
        <div className="content-grid-3">
          <article className="content-card highlight"><div className="card-kicker"><span>Off-chain</span><span>✓</span></div><h3>No funds or transaction</h3><p>Browser receipt work stays local unless a user chooses the API. API evaluation and optional wallet message signing are also off-chain and do not spend SOL or settle value.</p></article>
          <article className="content-card"><div className="card-kicker"><span>Integrity</span><span>SHA-256</span></div><h3>Recomputable receipt</h3><p>The digest protects the recorded payload from undetected change under the published engine version. Receipts contain user-supplied data.</p></article>
          <article className="content-card blue"><div className="card-kicker"><span>Limit</span><span>!</span></div><h3>No trusted oracle yet</h3><p>The engine cannot prove honest collection, completeness, trusted time or real-world delivery. Independent evidence collection is a future layer.</p></article>
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="01 / Simulation boundary" title="Scale tests are not financial history." text="The deterministic simulator's default $25,000,000 is synthetic nominal volume from 250,000 model agreements at $100 and 1,000,000 checks. Service and escrow volume is $0." />
        <div className="callout"><h3>No TVL, customer volume or assets secured.</h3><p>The model stress-tests deterministic computation. Its output does not establish revenue, adoption, settlement capacity, audited performance or protection of real funds.</p></div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="02 / Threat model" title="Assume every layer can fail." text="Security work must cover smart contracts, economic incentives, evidence systems, wallets, infrastructure and governance." />
        <div className="content-grid-3">
          <article className="content-card"><div className="card-kicker"><span>Programs</span><i /></div><h3>Code and authority risk</h3><p>Any future Solana programs could expose assets to logic flaws, unsafe upgrades, account validation errors, authority misuse and integration bugs.</p></article>
          <article className="content-card blue"><div className="card-kicker"><span>Evidence</span><i /></div><h3>Verifier and oracle risk</h3><p>Any future verifier layer could produce incorrect outcomes through bad data, collusion, bribery, Sybil identities or unavailable workers.</p></article>
          <article className="content-card highlight"><div className="card-kicker"><span>Economics</span><span>!</span></div><h3>Collateral and market risk</h3><p>If deployed, volatile stake value, insufficient stablecoin bonds or concentrated holdings could weaken the intended incentives.</p></article>
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="03 / Before value" title="Required before meaningful funds are accepted." />
        <ul className="check-list">
          <li>Independent program audits with published reports and remediation status.</li>
          <li>Unit, integration, simulation and adversarial testing for normal and failure paths.</li>
          <li>Transaction, provider and collateral caps during controlled releases.</li>
          <li>Disclosed multisignature signers, upgrade authority and emergency powers.</li>
          <li>Multiple independent verifiers plus challenge and appeal windows.</li>
          <li>Monitoring, incident response and responsible disclosure procedures.</li>
          <li>Publish the full verified PVTY mint address, metadata authority, owner wallet and treasury token account alongside every Solana program ID and release history.</li>
        </ul>
      </section>

      <section className="content-section shell">
        <SectionTitle index="04 / Token authorities" title="No hidden supply switches." text="PVTY has a finalized fixed supply. Mint and freeze authorities are removed; the retained metadata update authority and any future protocol or sale-program authorities are separate disclosures." />
        <table className="data-table">
          <caption className="sr-only">Selected disclosure and control of PactVerity token authorities</caption>
          <tbody>
            <tr><th scope="row">Mint authority</th><td>Permanently removed after exactly 50,000,000 PVTY were minted to the published treasury token account.</td></tr>
            <tr><th scope="row">Freeze authority</th><td>None. Token accounts cannot be frozen by a PVTY freeze authority.</td></tr>
            <tr><th scope="row">Metadata authority</th><td>The selected specification would leave the published owner wallet as update authority for disclosed metadata corrections. That authority would not change a finalised fixed supply or freeze holder accounts.</td></tr>
            <tr><th scope="row">Slashing</th><td>Any future slashing must apply only to tokens voluntarily deposited into PactVerity collateral accounts—not to ordinary holder wallets.</td></tr>
            <tr><th scope="row">Upgrade authority</th><td>Any future PactVerity protocol or sale-program upgrade authority must be disclosed, protected by appropriate controls and constrained by published delays.</td></tr>
          </tbody>
        </table>
        <div className="callout" style={{ marginTop: 28 }}><h3>Public candidate source; reporting channel pending.</h3><p>The historical sale candidate, escrow candidate and local validation manifest are public for review. An authenticated vulnerability-reporting channel, response target and disclosure policy must still be published before PactVerity settlement custody or protocol value goes live. DEX swaps occur through independent third-party pools. Never include private keys or seed phrases in a report.</p></div>
      </section>

      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Security principle</p><h2>Audits reduce risk. They never create certainty.</h2></div><span className="tag tag-planned">Pre-audit</span></div></section>
    </PageFrame>
  );
}

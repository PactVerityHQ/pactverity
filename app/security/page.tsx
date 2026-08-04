import type { Metadata } from "next";
import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";

export const metadata: Metadata = {
  title: "Security",
  description: "PactLayer Proof Engine security boundary, planned protocol security model, PACT authority disclosures and launch requirements.",
};

export default function SecurityPage() {
  return (
    <PageFrame>
      <PageHero
        index="07"
        label="Security"
        title="Trust requires evidence here too."
        intro="Proof Engine v1 is operational but unaudited. PactLayer will not call its Solana protocol audited, decentralised or production-ready until those claims can be linked to public evidence."
        aside={<div className="page-hero-aside"><span>Audit</span><strong>No completed audit</strong><i aria-hidden="true" /><span>Bug bounty</span><strong>Not open</strong><i aria-hidden="true" /><span>Mainnet protocol</span><strong>Not deployed</strong></div>}
      />
      <StatusBanner tone="dark"><strong>Current status:</strong><span>The stateless browser engine moves no funds and stores no receipt database. It has not received an independent security audit. The PACT mint is not created, and no settlement or sale program exists.</span></StatusBanner>

      <section className="content-section shell">
        <SectionTitle index="00 / Live MVP boundary" title="Receipt integrity is not evidence truth." text="The engine strict-parses imported receipts, re-runs the checks, recomputes the digest and validates an optional wallet signature." />
        <div className="content-grid-3">
          <article className="content-card highlight"><div className="card-kicker"><span>Local</span><span>✓</span></div><h3>No funds or transaction</h3><p>Creating and verifying a receipt happens in the browser. Optional wallet signing is an off-chain message signature and costs no SOL.</p></article>
          <article className="content-card"><div className="card-kicker"><span>Integrity</span><span>SHA-256</span></div><h3>Recomputable receipt</h3><p>The digest protects the recorded payload from undetected change under the published engine version. Receipts contain user-supplied data.</p></article>
          <article className="content-card blue"><div className="card-kicker"><span>Limit</span><span>!</span></div><h3>No trusted oracle yet</h3><p>The engine cannot prove honest collection, completeness, trusted time or real-world delivery. Independent evidence collection is a future layer.</p></article>
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="01 / Threat model" title="Assume every layer can fail." text="Security work must cover smart contracts, economic incentives, evidence systems, wallets, infrastructure and governance." />
        <div className="content-grid-3">
          <article className="content-card"><div className="card-kicker"><span>Programs</span><i /></div><h3>Code and authority risk</h3><p>Logic flaws, upgrades, account validation errors, unsafe authorities and integration bugs can put assets at risk.</p></article>
          <article className="content-card blue"><div className="card-kicker"><span>Evidence</span><i /></div><h3>Verifier and oracle risk</h3><p>Bad data, collusion, bribery, Sybil identities and unavailable workers can produce incorrect outcomes.</p></article>
          <article className="content-card highlight"><div className="card-kicker"><span>Economics</span><span>!</span></div><h3>Collateral and market risk</h3><p>Volatile stake value, insufficient stablecoin bonds or concentrated holdings can weaken the intended incentives.</p></article>
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="02 / Before value" title="Required before meaningful funds are accepted." />
        <ul className="check-list">
          <li>Independent program audits with published reports and remediation status.</li>
          <li>Unit, integration, simulation and adversarial testing for normal and failure paths.</li>
          <li>Transaction, provider and collateral caps during controlled releases.</li>
          <li>Disclosed multisignature signers, upgrade authority and emergency powers.</li>
          <li>Multiple independent verifiers plus challenge and appeal windows.</li>
          <li>Monitoring, incident response and responsible disclosure procedures.</li>
          <li>Publish the full verified PACT mint address, metadata authority, owner wallet and treasury token account alongside every Solana program ID and release history.</li>
        </ul>
      </section>

      <section className="content-section shell">
        <SectionTitle index="03 / Token authorities" title="No hidden control switches." text="PACT has a selected fixed-supply configuration. This page must disclose every material token authority and whether it is active or permanently removed; future protocol and sale-program authorities are separate disclosures." />
        <table className="data-table">
          <caption className="sr-only">Selected disclosure and control of PactLayer token authorities</caption>
          <tbody>
            <tr><th scope="row">Mint authority</th><td>Exactly 50,000,000 PACT will be minted once to the associated token account controlled by the published owner wallet, then mint authority will be permanently revoked in the same supply-lock transaction.</td></tr>
            <tr><th scope="row">Freeze authority</th><td>None from mint creation. The selected PACT mint cannot freeze ordinary holder token accounts.</td></tr>
            <tr><th scope="row">Metadata authority</th><td>The published owner wallet remains the update authority for disclosed metadata corrections. It cannot change the fixed token supply or freeze holder accounts after finalisation.</td></tr>
            <tr><th scope="row">Slashing</th><td>Any future slashing must apply only to tokens voluntarily deposited into PactLayer collateral accounts—not to ordinary holder wallets.</td></tr>
            <tr><th scope="row">Upgrade authority</th><td>Any future PactLayer protocol or sale-program upgrade authority must be disclosed, protected by appropriate controls and constrained by published delays.</td></tr>
          </tbody>
        </table>
        <div className="callout" style={{ marginTop: 28 }}><h3>Reporting channel not yet published.</h3><p>No public protocol code release exists today. An authenticated vulnerability-reporting channel, response target and disclosure policy must be published before any buyer funds or protocol value go live. Never include private keys or seed phrases in a report.</p></div>
      </section>

      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Security principle</p><h2>Audits reduce risk. They never create certainty.</h2></div><span className="tag tag-planned">Pre-audit</span></div></section>
    </PageFrame>
  );
}

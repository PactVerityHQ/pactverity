import type { Metadata } from "next";
import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";

export const metadata: Metadata = {
  title: "Security",
  description: "Security boundaries for PactLayer's operational off-chain engine, stateless Receipt API beta and simulator, plus requirements for any future Solana launch.",
};

export default function SecurityPage() {
  return (
    <PageFrame>
      <PageHero
        index="07"
        label="Security"
        title="Trust requires evidence here too."
        intro="Proof Engine v1, a public stateless Receipt API beta and a deterministic scenario simulator are operational but unaudited. PactLayer will not call a Solana protocol audited, decentralised or production-ready until it is deployed and those claims can be linked to public evidence."
        aside={<div className="page-hero-aside"><span>Audit</span><strong>No completed audit</strong><i aria-hidden="true" /><span>Bug bounty</span><strong>Not open</strong><i aria-hidden="true" /><span>Mainnet protocol</span><strong>Not deployed</strong></div>}
      />
      <StatusBanner tone="dark"><strong>Current status:</strong><span>The browser engine, stateless Receipt API beta and deterministic simulator move no funds and have not received an independent security audit. Public unaudited Solana sale and escrow candidates compile to SBF and passed isolated local execution, but they are not deployed to devnet or mainnet. The PACT mint is not created until the owner-signed launch confirms.</span></StatusBanner>

      <section className="content-section shell">
        <SectionTitle index="00 / Live off-chain boundary" title="Receipt integrity is not evidence truth." text="The browser engine and Receipt API beta strict-parse receipt data, re-run the checks, recompute the digest and validate an optional wallet signature. The API processes submitted JSON through hosting infrastructure; it does not turn supplied evidence into an independent measurement." />
        <div className="content-grid-3">
          <article className="content-card highlight"><div className="card-kicker"><span>Off-chain</span><span>✓</span></div><h3>No funds or transaction</h3><p>Browser receipt work stays local unless a user chooses the API. API evaluation and optional wallet message signing are also off-chain and do not spend SOL or settle value.</p></article>
          <article className="content-card"><div className="card-kicker"><span>Integrity</span><span>SHA-256</span></div><h3>Recomputable receipt</h3><p>The digest protects the recorded payload from undetected change under the published engine version. Receipts contain user-supplied data.</p></article>
          <article className="content-card blue"><div className="card-kicker"><span>Limit</span><span>!</span></div><h3>No trusted oracle yet</h3><p>The engine cannot prove honest collection, completeness, trusted time or real-world delivery. Independent evidence collection is a future layer.</p></article>
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="01 / Simulation boundary" title="Scale tests are not financial history." text="The deterministic simulator's default $25,000,000 is synthetic nominal volume from 250,000 model agreements at $100 and 1,000,000 checks. Actual funds moved by PactLayer are $0." />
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
          <li>Publish the full verified PACT mint address, metadata authority, owner wallet and treasury token account alongside every Solana program ID and release history.</li>
        </ul>
      </section>

      <section className="content-section shell">
        <SectionTitle index="04 / Token authorities" title="No hidden control switches." text="PACT has a selected fixed-supply specification, but no mint exists. Any launch must disclose every material token authority and whether it is active or permanently removed; future protocol and sale-program authorities would be separate disclosures." />
        <table className="data-table">
          <caption className="sr-only">Selected disclosure and control of PactLayer token authorities</caption>
          <tbody>
            <tr><th scope="row">Mint authority</th><td>The selected launch flow would mint exactly 50,000,000 PACT once to the associated token account controlled by the published owner wallet, then permanently revoke mint authority in the same supply-lock transaction. This has not occurred.</td></tr>
            <tr><th scope="row">Freeze authority</th><td>The selected specification would create no freeze authority. No PACT mint currently exists.</td></tr>
            <tr><th scope="row">Metadata authority</th><td>The selected specification would leave the published owner wallet as update authority for disclosed metadata corrections. That authority would not change a finalised fixed supply or freeze holder accounts.</td></tr>
            <tr><th scope="row">Slashing</th><td>Any future slashing must apply only to tokens voluntarily deposited into PactLayer collateral accounts—not to ordinary holder wallets.</td></tr>
            <tr><th scope="row">Upgrade authority</th><td>Any future PactLayer protocol or sale-program upgrade authority must be disclosed, protected by appropriate controls and constrained by published delays.</td></tr>
          </tbody>
        </table>
        <div className="callout" style={{ marginTop: 28 }}><h3>Public candidate source; reporting channel pending.</h3><p>The sale and escrow audit-candidate source and local validation manifest are public for review. An authenticated vulnerability-reporting channel, response target and disclosure policy must still be published before any buyer funds or protocol value go live. Never include private keys or seed phrases in a report.</p></div>
      </section>

      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Security principle</p><h2>Audits reduce risk. They never create certainty.</h2></div><span className="tag tag-planned">Pre-audit</span></div></section>
    </PageFrame>
  );
}

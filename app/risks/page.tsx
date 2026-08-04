import type { Metadata } from "next";
import { PageFrame, PageHero } from "../../components/page-elements";

export const metadata: Metadata = {
  title: "Risk disclosure",
  description: "Risk disclosure for the working PactLayer Proof Engine and proposed protocol and token.",
};

export default function RisksPage() {
  return (
    <PageFrame>
      <PageHero
        index="09"
        label="Risk disclosure"
        title="Future participation could result in total loss."
        intro="Proof Engine v1 is operational, but the broader PactLayer system is under development. PACT is not minted, and the protocol, sale design and roadmap may change or never launch."
      />
      <article className="content-section shell legal-copy">
        <h2>Proof Engine limitation</h2>
        <p>A valid receipt proves internal consistency under the listed engine version and, when present, control of a signing wallet. It does not prove honest measurements, completeness, trusted time, service delivery or legal identity. The unaudited browser MVP may contain implementation or interface defects.</p>
        <h2>Technology risk</h2>
        <p>Smart contracts, wallets, interfaces, evidence adapters, verification workers and integrations can contain bugs or vulnerabilities. Transactions on a blockchain may be irreversible. Admin, treasury or signing keys may also be lost or compromised.</p>
        <h2>Verification and slashing risk</h2>
        <p>Evidence may be incorrect, incomplete, delayed, unavailable, unlicensed or manipulated. Verifiers may fail, collude or disagree. Objective criteria can still be specified badly, leading to a false settlement or slashing decision. An appeal may be unavailable, delayed or unsuccessful.</p>
        <h2>Collateral and refund risk</h2>
        <p>“Assurance” does not mean insurance or a guarantee. Any refund is limited by the active transaction terms and available assets. Stablecoins can depeg, be frozen or blacklisted by an issuer, provider collateral can be insufficient, and a token price can move sharply.</p>
        <h2>Identity, reputation and privacy risk</h2>
        <p>Public wallet activity and finalised outcome records may be linkable across applications. Records can be incomplete, misinterpreted or attached to compromised identities. A correction may remain publicly visible alongside the original event.</p>
        <h2>Solana and third-party risk</h2>
        <p>Network congestion, interruption, program changes, RPC failures, wallet vulnerabilities, exchanges, aggregators and other third parties may affect access or settlement. PactLayer does not control those systems.</p>
        <h2>Token, SOL and market risk</h2>
        <p>The PACT mint and sale are not live today. If created, PACT may have no value, buyer demand, liquidity or resale market. A fixed PACT-per-SOL primary-sale rate does not keep PACT at a fixed dollar value because SOL/USD changes. There is no guarantee of adoption, listing, price appreciation, revenue, yield, redemption or continued market access.</p>
        <h2>Primary-sale risk</h2>
        <p>A sale contract can fail, be exploited or route assets incorrectly. A buyer may approve the wrong mint, price or recipient. No purchase should activate until the exact program, inventory, fees, treasury and transaction effects are independently reviewed and displayed before signing.</p>
        <h2>Governance and control risk</h2>
        <p>Early systems may rely on a development team, multisignature permissions or upgrade authorities. Token ownership and voting can become concentrated. Emergency actions may be delayed, ineffective or misused.</p>
        <h2>Legal and tax uncertainty</h2>
        <p>Rules differ by country and can change. Future access may be restricted. Users are responsible for obtaining professional advice appropriate to their own jurisdiction.</p>
        <h2>No advice or offer</h2>
        <p>This website is general information, not financial, investment, legal or tax advice and not an offer or solicitation to purchase an asset.</p>
      </article>
    </PageFrame>
  );
}

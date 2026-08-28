import { PageFrame, PageHero } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PactVerity and PVTY Risk Disclosure",
  description: "Read the risks and limitations of PactVerity's evidence tools, fixed-supply PVTY token, independent DEX liquidity and planned Solana protocol.",
  path: "/risks",
});

export default function RisksPage() {
  return (
    <PageFrame>
      <PageHero
        index="09"
        label="Risk disclosure"
        title="Participation can result in total loss."
        intro="The PactVerity public MVP, Proof Engine v1, Receipt API beta, simulator, fixed-supply PVTY mint, public PVTY/SOL Raydium CPMM pool and read-only market-status tool are live. Automated service custody and settlement are not represented as live."
      />
      <article className="content-section shell legal-copy">
        <h2>Proof Engine and API limitation</h2>
        <p>A valid receipt from the browser engine or Receipt API beta proves internal consistency under the listed engine version and, when present, control of a signing wallet. It does not prove honest measurements, completeness, trusted time, service delivery or legal identity. The unaudited off-chain software and hosted API may contain implementation, interface, availability or infrastructure defects.</p>
        <h2>Synthetic simulation limitation</h2>
        <p>The default $25,000,000 shown by the deterministic simulator is synthetic nominal volume: 250,000 model agreements at $100 each with 1,000,000 checks. It is not historical activity, total value locked, revenue, customer funds, adoption, settlement capacity, audited performance or assets secured. The simulator moves no assets, and service and escrow volume remains $0.</p>
        <h2>Technology risk</h2>
        <p>The current browser software, API, hosting, wallets and interfaces can contain bugs or vulnerabilities or become unavailable. If future smart contracts, evidence adapters, verification workers or integrations are deployed, they would add further risk. Blockchain transactions may be irreversible, and admin, treasury or signing keys may be lost or compromised.</p>
        <h2>Verification and slashing risk</h2>
        <p>Evidence may be incorrect, incomplete, delayed, unavailable, unlicensed or manipulated. Any future verifiers may fail, collude or disagree. Objective criteria can still be specified badly. If settlement or slashing is later deployed, those failures could produce a false decision, and an appeal might be unavailable, delayed or unsuccessful.</p>
        <h2>Collateral and refund risk</h2>
        <p>“Assurance” does not mean insurance or a guarantee. No collateral or refund system is live. If one is deployed, any refund would be limited by the transaction terms and available assets. Stablecoins can depeg, be frozen or blacklisted by an issuer, provider collateral can be insufficient, and a token price can move sharply.</p>
        <h2>Identity, reputation and privacy risk</h2>
        <p>Submitted receipts can contain identifying or confidential information, and API submissions transit hosting infrastructure. Future public wallet activity and any on-chain outcome records may be linkable across applications. Records can be incomplete, misinterpreted or attached to compromised identities.</p>
        <h2>Solana and third-party risk</h2>
        <p>No PactVerity settlement program is deployed. If Solana functionality later launches, network congestion, interruption, program changes, RPC failures, wallet vulnerabilities, exchanges, aggregators and other third parties may affect access or settlement. PactVerity does not control those systems.</p>
        <h2>Token, SOL and market risk</h2>
        <p>PVTY may have no value, sustainable buyer demand or lasting resale market. Independent liquidity can be shallow, volatile, manipulated, paused or removed. There is no guarantee of adoption, listing, price appreciation, revenue, yield, redemption or continued market access.</p>
        <h2>DEX trading risk</h2>
        <p>Jupiter and Raydium are independent third parties. Quotes can change before execution; price impact, slippage, pool fees, network fees, routing errors, malicious copied tokens or liquidity removal can cause loss. A route-detection result is not a guarantee that a later transaction will execute at the same price.</p>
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

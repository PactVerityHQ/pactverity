import type { Metadata } from "next";
import { DexPurchaseGateway } from "../../components/dex-purchase-gateway";
import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { TokenReadiness } from "../../components/token-readiness";

export const metadata: Metadata = {
  title: "PVTY market status",
  description: "Verify the canonical PVTY mint and check whether Jupiter currently detects an independent SOL-to-PVTY route.",
  openGraph: {
    title: "PVTY market status — PactVerity",
    description: "Canonical mint verification and read-only Jupiter route detection.",
  },
  twitter: {
    card: "summary",
    title: "PVTY market status — PactVerity",
    description: "Verify the full mint and check whether a DEX route is currently detected.",
  },
};

const buyingSteps = [
  ["01", "Prepare a Solana wallet", "Use Phantom or another compatible wallet installed from its official source. Keep enough SOL for the intended swap and network fees. Never reveal a recovery phrase."],
  ["02", "Confirm route availability", "Use the read-only status check to see whether Jupiter currently returns a route. A negative or unavailable result means no public route should be assumed."],
  ["03", "Copy the full PVTY mint", "Token names and tickers can be copied. Paste the complete canonical mint into the DEX and compare every character before continuing."],
  ["04", "Open only a detected route", "Any transaction would take place through an independent decentralised exchange. PactVerity does not receive your wallet credentials or construct a hidden transfer."],
  ["05", "Review the fresh quote", "Check PVTY received, minimum received, price impact, trading fees and network fees. Small liquidity can cause large price movement and poor execution."],
  ["06", "Approve and verify", "Approve only if the wallet simulation shows the expected SOL decrease and PVTY increase. After confirmation, verify the transaction in a Solana explorer."],
];

export default function BuyPage() {
  return (
    <PageFrame>
      <PageHero
        index="03"
        label="PVTY market status"
        title="Verify the mint. Check the route."
        intro="The official 50,000,000 PVTY supply is finalized on Solana. PactVerity does not operate a public sale. This page only checks whether Jupiter currently detects an independent SOL-to-PVTY route."
        aside={<div className="page-hero-aside"><span>Network</span><strong>Solana mainnet</strong><i aria-hidden="true" /><span>Public sale</span><strong>None</strong><i aria-hidden="true" /><span>Website custody</span><strong>None</strong></div>}
      />
      <StatusBanner tone="blue"><strong>Read-only market check:</strong><span>No public liquidity route is assumed. If Jupiter detects a route, verify the full mint and review the independent quote before considering any signature.</span></StatusBanner>

      <section className="content-section shell buy-gateway-section">
        <DexPurchaseGateway />
      </section>

      <section className="content-section shell">
        <SectionTitle index="01 / Market process" title="Six checks before one signature." text="PactVerity does not operate a direct primary sale on this page. Proceed only if an independent route is actually detected and you understand the risks." />
        <div className="buy-steps">
          {buyingSteps.map(([number, title, text]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="02 / Wallet check" title="Check your browser without connecting." text="This read-only check looks for a common wallet provider. It does not request access, a signature or a transaction." />
        <TokenReadiness />
      </section>

      <section className="content-section shell">
        <SectionTitle index="03 / Buyer protection" title="What a genuine purchase must show." text="Do not continue when any of these checks fail." />
        <div className="content-grid-3">
          <article className="content-card highlight"><div className="card-kicker"><span>Identity</span><span>✓</span></div><h3>Exact mint match</h3><p>The output token must be <span className="wallet-value">8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML</span>. A matching name or logo is not enough.</p></article>
          <article className="content-card"><div className="card-kicker"><span>Quote</span><span>✓</span></div><h3>Minimum received</h3><p>The DEX must display the current output, minimum received, fees, slippage and price impact before the wallet is asked to sign.</p></article>
          <article className="content-card blue"><div className="card-kicker"><span>Wallet</span><span>✓</span></div><h3>Expected balance changes</h3><p>The simulation should show only the intended SOL spend, fees and PVTY receipt. Reject unexpected transfers or permissions.</p></article>
        </div>
        <div className="callout buy-risk-callout">
          <h3>Buying PVTY can result in total loss.</h3>
          <p>Liquidity may be shallow or disappear. Price impact, slippage, volatility, smart-contract risk, wallet errors and third-party DEX failures can cause losses. A detected route does not mean PVTY is suitable for you or likely to rise in value.</p>
          <NextLink href="/risks">Read the full risk disclosure</NextLink>
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="04 / Scam protection" title="The website never needs your recovery phrase." text="A legitimate swap requires approval of a specific transaction in your wallet—not disclosure of private keys." />
        <ul className="check-list">
          <li>Use only the official domains <strong>pactverity.com</strong>, <strong>jup.ag</strong> and <strong>raydium.io</strong>.</li>
          <li>Ignore private messages offering a guaranteed price, private allocation or manual token delivery.</li>
          <li>Never send SOL directly to the project owner wallet in exchange for promised PVTY.</li>
          <li>Never approve a transaction that does not display the expected PVTY receipt.</li>
          <li>Start with a small test swap and confirm the token arrived before considering a larger amount.</li>
        </ul>
      </section>

      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Official status</p><h2>No route should be assumed without evidence.</h2></div><NextLink href="/token">Verify PVTY token details</NextLink></div></section>
    </PageFrame>
  );
}

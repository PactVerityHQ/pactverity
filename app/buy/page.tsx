import type { Metadata } from "next";
import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { TokenReadiness } from "../../components/token-readiness";

export const metadata: Metadata = {
  title: "How to buy",
  description: "The future purchase-safety process for the proposed PactLayer token on Solana.",
  openGraph: { title: "PactLayer purchase status — unavailable", description: "Learn the future verification steps. No PactLayer token, mint or sale exists today." },
  twitter: { card: "summary", title: "PactLayer purchase status — unavailable", description: "Education is live. Trading is not." },
};

const steps = [
  ["01", "Use a compatible Solana wallet", "Install a wallet from its official source. Never share its recovery phrase or private key with PactLayer, a website or a support account."],
  ["02", "Fund the wallet", "After launch, you will need a small amount of SOL for network fees and SOL or a supported stablecoin for the swap."],
  ["03", "Return through the official website", "Use the purchase link published on this domain. Ignore private messages, unofficial advertisements and copied websites."],
  ["04", "Verify the full mint address", "Compare the entire on-chain mint address—not just the token name or symbol—with the address published here."],
  ["05", "Review the route", "Check the quoted amount, fees, price impact, slippage and minimum received before approving anything."],
  ["06", "Approve in your wallet", "The wallet should show the swap transaction. After confirmation, check the transaction and token account in Solana Explorer."],
];

export default function BuyPage() {
  return (
    <PageFrame>
      <PageHero index="03" label="How to buy" title="Learn the process. Do not buy yet." intro="The PactLayer token has not been issued. This page explains the intended Solana purchase process and will only activate a swap after strict launch checks are complete." aside={<div className="page-hero-aside"><span>Purchase status</span><strong>Disabled</strong><i /><span>Reason</span><strong>No token mint</strong></div>} />
      <StatusBanner tone="dark"><strong>Important:</strong><span>There is no presale, active private sale, mint address, contract address or official exchange listing.</span></StatusBanner>
      <section className="content-section shell">
        <SectionTitle index="01 / Future process" title="Six checks before one signature." text="If a token launches and an eligible route exists, this website may link to a disclosed non-custodial Jupiter swap route rather than taking custody of user funds." />
        <div className="buy-steps">
          {steps.map(([number, title, text]) => <article key={number}><span>{number}</span><div><h3>{title}</h3><p>{text}</p></div></article>)}
        </div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="02 / Readiness" title="Check without connecting." text="A wallet is not required to read PactLayer information. This basic read-only check does not request account access." />
        <TokenReadiness />
      </section>
      <section className="content-section shell">
        <SectionTitle index="03 / Launch gate" title="The swap remains locked until every check passes." />
        <ul className="check-list">
          <li>Mainnet token mint is deployed and owned by the disclosed Solana token program.</li>
          <li>Name, symbol, decimals and metadata match the published specification.</li>
          <li>Mint, freeze, metadata and treasury authorities match public disclosures.</li>
          <li>Independent security work is complete and real reports are linked.</li>
          <li>A functioning route exists with disclosed liquidity, price-impact and slippage risks.</li>
          <li>The complete mint address appears beside every purchase action.</li>
        </ul>
        <button className="button purchase-disabled" disabled type="button" aria-describedby="purchase-reason">Swap on Jupiter — unavailable</button>
        <p id="purchase-reason" className="disabled-reason">Disabled because the PactLayer token does not yet exist.</p>
        <div className="callout buy-risk-callout">
          <h3>A future swap could result in total loss.</h3>
          <p>Token volatility, limited liquidity, slippage, smart-contract failure, wallet risk, third-party services and access restrictions can all affect a transaction. Availability in one place does not mean you are eligible to participate.</p>
          <NextLink href="/risks">Read the risk disclosure</NextLink>
        </div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="04 / Scam protection" title="No one needs your recovery phrase." text="A legitimate wallet transaction can be approved without revealing private keys or seed words." />
        <div className="content-grid-3">
          <article className="content-card highlight"><div className="card-kicker"><span>Always</span><span>✓</span></div><h3>Verify the full mint</h3><p>Names and tickers can be copied. The mint address is the unique on-chain identity.</p></article>
          <article className="content-card"><div className="card-kicker"><span>Never</span><span>×</span></div><h3>Send funds privately</h3><p>PactLayer will not ask for payment to a wallet through direct messages or support chats.</p></article>
          <article className="content-card blue"><div className="card-kicker"><span>Never</span><span>×</span></div><h3>Share wallet secrets</h3><p>No team member, exchange or real support representative needs a seed phrase or private key.</p></article>
        </div>
      </section>
      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Current status</p><h2>Education is live. Trading is not.</h2></div><span className="tag tag-blocked">Purchase disabled</span></div></section>
    </PageFrame>
  );
}

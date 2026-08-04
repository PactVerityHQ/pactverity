import type { Metadata } from "next";
import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { TokenReadiness } from "../../components/token-readiness";

export const metadata: Metadata = {
  title: "How to buy",
  description: "The planned SOL-to-PACT purchase flow, current launch gate and buyer safety checks.",
  openGraph: { title: "Buy PACT with SOL — unavailable", description: "The 50 million PACT specification is ready, but no mint or verified sale is live yet." },
  twitter: { card: "summary", title: "PactLayer purchase status — unavailable", description: "Education is live. Trading is not." },
};

const steps = [
  ["01", "Use a compatible Solana wallet", "Install a wallet from its official source. Never share its recovery phrase or private key with PactLayer, a website or a support account."],
  ["02", "Fund it with SOL", "You will need SOL for the purchase plus a small remaining balance for network and account-creation fees. The interface must never wrap or spend your maximum balance."],
  ["03", "Return through this domain", "Use only the purchase function published on this website. Ignore private messages, unofficial advertisements and copied websites."],
  ["04", "Verify the complete mint", "Compare the entire on-chain PACT mint address—not just the token name or symbol—with the address published beside the purchase button."],
  ["05", "Review the exact exchange", "Check SOL paid, PACT received, program fees, the treasury recipient and the fixed on-chain SOL rate. A displayed USD amount is only an estimate."],
  ["06", "Approve the atomic transaction", "The intended transaction transfers PACT to you and routes SOL to the disclosed treasury as one on-chain operation. After confirmation, verify both transfers in Solana Explorer."],
];

export default function BuyPage() {
  return (
    <PageFrame>
      <PageHero index="03" label="How to buy" title="SOL in. PACT out. Not live yet." intro="The selected supply is 50,000,000 PACT. This page documents the intended direct SOL purchase, but it cannot activate until the owner creates the mint and a production-ready atomic sale is independently verified." aside={<div className="page-hero-aside"><span>Purchase status</span><strong>Disabled</strong><i aria-hidden="true" /><span>Reason</span><strong>Mint + sale pending</strong></div>} />
      <StatusBanner tone="dark"><strong>Important:</strong><span>There is no official PACT mint, public sale or purchase contract today. Do not send SOL to anyone claiming otherwise.</span></StatusBanner>
      <div className="shell"><div className="callout" style={{ marginTop: 34 }}><h2>The product proof is live; trading is not.</h2><p>Investors and users can run PactLayer&apos;s operational Proof Engine and recheck its receipts now. That working browser technology is separate from the uncreated PACT mint and undeployed purchase contract.</p><NextLink href="/proof-engine">Open the working engine</NextLink></div></div>
      <div className="shell"><div className="callout buy-price-callout"><h2>Opening reference: $0.01 per PACT.</h2><p>The launch interface would convert that reference into a fixed PACT-per-SOL rate using a named public SOL/USD price immediately before launch. Its dollar equivalent then moves with SOL; it is not a guaranteed price, value or resale quote.</p></div></div>
      <section className="content-section shell">
        <SectionTitle index="01 / Planned process" title="Six checks before one signature." text="The intended purchase is a non-custodial, atomic Solana exchange. The website builds the transaction; the buyer reviews and signs in their own wallet; the on-chain program enforces delivery." />
        <div className="buy-steps">
          {steps.map(([number, title, text]) => <article key={number}><span>{number}</span><div><h3>{title}</h3><p>{text}</p></div></article>)}
        </div>
      </section>
      <section className="content-section shell">
        <SectionTitle index="02 / Readiness" title="Check without connecting." text="A wallet is not required to read PactLayer information. This basic read-only check does not request account access." />
        <TokenReadiness />
      </section>
      <section className="content-section shell">
        <SectionTitle index="03 / Launch gate" title="The purchase remains locked until every check passes." />
        <ul className="check-list">
          <li>The mainnet mint shows exactly 50,000,000 PACT, 9 decimals and the original SPL Token Program.</li>
          <li>Mint and freeze authorities are removed; metadata authority and treasury wallets match public disclosures.</li>
          <li>A production-ready atomic sale program is selected, independently reviewed and tested end to end.</li>
          <li>The sale vault contains the disclosed PACT inventory and sends buyer SOL only to the disclosed treasury.</li>
          <li>The operator identity, country, eligibility rules, terms, fees and risk disclosures are published.</li>
          <li>Owner wallet / proposed SOL treasury: <span className="wallet-value">6bEMS52m1Ue4wb3feKx8b8hSnvijracVN2ad1tA5mpck</span>.</li>
          <li>The deterministic PACT treasury token account is created with the mint and published after final verification.</li>
          <li>A small mainnet test purchase succeeds and the full mint and sale addresses appear beside every action.</li>
        </ul>
        <button className="button purchase-disabled" disabled type="button" aria-describedby="purchase-reason">Buy PACT with SOL — unavailable</button>
        <p id="purchase-reason" className="disabled-reason">Disabled because the mint has not been created and no verified atomic sale offer exists.</p>
        <div className="callout buy-risk-callout">
          <h3>A future SOL purchase could result in total loss.</h3>
          <p>PACT may have no resale market or value. SOL volatility, smart-contract failure, wallet risk, third-party services and access restrictions can all affect a transaction. Availability in one place does not mean you are eligible to participate.</p>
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

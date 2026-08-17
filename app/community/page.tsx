import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PactVerity Community and Public Participation",
  description: "Test PactVerity's live evidence tools, verify public PVTY token facts and follow transparent product and protocol launch gates.",
  path: "/community",
});

const participation = [
  ["Use", "Test the Proof Engine, export receipts and independently recheck how supplied evidence is evaluated."],
  ["Verify", "Inspect the PVTY mint, fixed supply, removed authorities, treasury account and current route status directly."],
  ["Build", "Use the public Receipt API beta and published technical specifications to explore integrations."],
];

export default function CommunityPage() {
  return (
    <PageFrame>
      <PageHero
        index="10"
        label="Community"
        title="Public participation, built on evidence."
        intro="PactVerity is intended to develop through broad public use and transparent technical progress rather than private promises. The product can be tested today; public PVTY market access depends on independent liquidity and applicable law."
        aside={<div className="page-hero-aside"><span>Product access</span><strong>Public</strong><i aria-hidden="true" /><span>Public token sale</span><strong>None</strong><i aria-hidden="true" /><span>Market route</span><strong>Live status check</strong></div>}
      />
      <StatusBanner tone="dark"><strong>Current market boundary:</strong><span>PactVerity does not operate a token sale and does not promise liquidity, price, returns or resale access. The market-status page opens an independent route only when one is actually detected.</span><a className="text-link" href="https://t.me/PactVerityCommunity" target="_blank" rel="me noopener noreferrer">Official Telegram · PactVerity Community <span aria-hidden="true">↗</span></a><a className="text-link" href="https://www.reddit.com/user/PactVerityHQ/" target="_blank" rel="me noopener noreferrer">Official Reddit · u/PactVerityHQ <span aria-hidden="true">↗</span></a><a className="text-link" href="https://x.com/PactVerityHQ" target="_blank" rel="me noopener noreferrer">Official X · @PactVerityHQ <span aria-hidden="true">↗</span></a><a className="text-link" href="https://www.instagram.com/pactverityhq/" target="_blank" rel="me noopener noreferrer">Official Instagram · @pactverityhq <span aria-hidden="true">↗</span></a><a className="text-link" href="https://www.facebook.com/profile.php?id=61593334054073" target="_blank" rel="me noopener noreferrer">Official Facebook · PactVerity <span aria-hidden="true">↗</span></a></StatusBanner>
      <div className="shell"><p><a className="text-link" href="https://github.com/PactVerityHQ/pactverity" target="_blank" rel="me noopener noreferrer">Inspect the official developer repository <span aria-hidden="true">↗</span></a></p></div>

      <section className="content-section shell">
        <SectionTitle index="01 / Participate" title="Start with the working project." text="Community participation does not require buying a token. The operational evidence tools and public technical record are available for inspection now." />
        <div className="content-grid-3">
          {participation.map(([title, text], index) => <article className={index === 0 ? "content-card highlight" : index === 1 ? "content-card blue" : "content-card"} key={title}><div className="card-kicker"><span>0{index + 1}</span><i /></div><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="02 / PVTY" title="A fixed token does not guarantee a market." text="Exactly 50,000,000 PVTY exist on Solana and the mint and freeze authorities are removed. The supply remains concentrated in the published treasury account until independently verifiable transfers or allocations occur." />
        <div className="callout"><h3>No public sale is active.</h3><p>A website button cannot create tradability. A purchase requires genuine third-party liquidity and an executable quote. Availability may also be restricted by the laws that apply to a participant or offer.</p></div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="03 / Market access" title="The route checker is the source of truth." text="When no Jupiter route is detected, the purchase control stays disabled. If a route later appears, users still need to verify the mint, quote, price impact, fees and wallet simulation independently." />
        <ul className="check-list">
          <li>No private-message sales, manual token delivery or recovery-phrase requests.</li>
          <li>No guaranteed return, price floor, listing, liquidity or future value.</li>
          <li>No claim that a synthetic simulator figure represents customers, revenue or funds secured.</li>
          <li>No assumption that access is lawful or suitable in every jurisdiction.</li>
        </ul>
      </section>

      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Live status</p><h2>Verify the mint and check whether a route exists.</h2></div><NextLink href="/buy">Open market status</NextLink></div></section>
    </PageFrame>
  );
}

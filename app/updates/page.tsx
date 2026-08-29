import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PactVerity Project Updates and Changelog",
  description: "Follow dated PactVerity product, website, API, community and PVTY verification updates without promotional ambiguity.",
  path: "/updates",
});

const updates = [
  ["29 August 2026", "Developer discovery release", "Published versioned JavaScript, Python and MCP evaluation artifacts, a reusable GitHub verification action, permanent public-receipt summary URLs and machine-readable release checksums. Registry publication, independent review and production hardening remain pending and are not represented as completed."],
  ["29 August 2026", "Raydium LP time lock finalized", "Placed a net 4,337 Raydium LP tokens into a non-cancellable, non-transferable Streamflow lock until 29 August 2027 at 18:00 UTC. The finalized Solana transaction and Streamflow account are published in the allocation register. RugCheck reports 99.4976% of LP supply locked. Liquidity remains founder-funded and shallow, and the lock does not guarantee price, depth, demand or exit capacity."],
  ["29 August 2026", "Control register, liquidity decision and developer adoption sprint", "Rechecked every disclosed treasury balance, Squads multisig owner, founder Streamflow contract, transfer signature, Raydium pool and LP token account against Solana mainnet. Published a dated machine-readable control register, reconciled 90% project-controlled non-circulating supply, deferred additional founder liquidity and launched a 30-day adoption scoreboard based on proposals, public receipts and independently reproduced challenge entries."],
  ["29 August 2026", "PVTY verification and Phantom-readiness programme", "Published a live token-trust audit, canonical profile-correction packet, Phantom-readiness gates and a no-reward Receipt Challenge. Canonical PactVerity / PVTY metadata is now permanently immutable. The current record still discloses legacy third-party caches, high concentration, shallow founder-funded liquidity and zero verified external challenge runs."],
  ["28 August 2026", "On-chain allocation and PVTY/SOL market", "Funded the founder vesting contract, distributed the fixed supply across five 2-of-3 Squads treasury vaults and created the public Raydium CPMM pool. Wallets, transfer signatures, vesting evidence, pool address and LP control status are published in the allocation register. Liquidity is founder-funded and shallow."],
  ["18 August 2026", "Design-partner and benchmark research programme", "Published a qualified design-partner enquiry route and the AI Agent Evidence Benchmark 2026 baseline methodology. The research register still starts at zero verified third-party runs; enquiries and applications are not counted as integrations."],
  ["17 August 2026", "Public builder work board", "Published three GitHub work specifications for the AI-agent receipt, API or SLA verification and evidence-tooling tracks, plus a separate independent security and evidence-model review request. Applications still require the official form and written selection before paid work begins."],
  ["17 August 2026", "Official Telegram community", "Opened the public PactVerity Community group with pinned safety rules, Shieldy verification and evidence-first moderation; connected the group to the official website and channel metadata."],
  ["16 August 2026", "Integration Challenge opened", "Opened public applications for three independent Receipt API reference integrations with a 100-point judging rubric and a project-committed maximum pool of 3,000 USDC. The pool is not represented as publicly escrowed."],
  ["16 August 2026", "Product Hunt scheduled", "Scheduled the PactVerity Proof Engine launch on Product Hunt for 17 August with public product facts, source links, technical categories and a first-comment evidence boundary."],
  ["16 August 2026", "Developer resources", "Opened the official public GitHub repository with quick-start examples, OpenAPI specification, assurance-receipt schema and evidence boundaries."],
  ["16 August 2026", "Official channels", "Opened and connected the official Telegram, Reddit, GitHub and YouTube channels and linked them from the website."],
  ["16 August 2026", "Discovery", "Published a media kit, partnership contact route and public changelog; registered a Google Search Console verification method for the canonical website."],
  ["9 August 2026", "Public participation", "Replaced investor-style participation language with a public community route and kept purchase access gated by independent Jupiter route detection."],
  ["5 August 2026", "PVTY verification", "Published the finalized 50,000,000 PVTY Solana mint, treasury token account and removal of mint and freeze authorities."],
  ["4 August 2026", "Developer release", "Released Proof Engine v1, Receipt API beta, public health checks, OpenAPI specification and deterministic simulator."],
] as const;

export default function UpdatesPage() {
  return (
    <PageFrame>
      <PageHero
        index="11"
        label="Updates"
        title="Progress recorded with dates and boundaries."
        intro="This changelog records public product and project changes. It is not a substitute for independent verification and does not convert simulations or proposals into adoption evidence."
      />
      <StatusBanner><strong>Live status:</strong><span>Working software, token allocation, founder vesting and pool facts are published now. Route availability is checked live rather than guaranteed. Settlement, custody, customer deployment and independent audit assurance remain separate gates.</span><NextLink href="/technology">Check system status</NextLink></StatusBanner>

      <section className="content-section shell">
        <SectionTitle index="01 / Changelog" title="Dated public milestones." />
        <div className="content-grid-2">
          {updates.map(([date, title, text], index) => (
            <article className={index === 0 ? "content-card highlight" : index === 1 ? "content-card blue" : "content-card"} key={`${date}-${title}`}>
              <div className="card-kicker"><span>{date}</span><i /></div><h3>{title}</h3><p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Try the product</p><h2>Create and independently recheck an assurance receipt.</h2></div><NextLink href="/proof-engine">Open Proof Engine</NextLink></div></section>
    </PageFrame>
  );
}

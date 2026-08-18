import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { SocialIcon } from "../../components/social-icon";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PactVerity Media Kit and Official Project Facts",
  description: "Download PactVerity brand assets and reference verified project, product, API and PVTY token facts for accurate coverage.",
  path: "/media",
});

const CANONICAL_MINT = "8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML";

export default function MediaPage() {
  return (
    <PageFrame>
      <PageHero
        index="12"
        label="Media kit"
        title="Official assets and evidence-bounded facts."
        intro="Use these materials when covering PactVerity. Product, token, market and adoption claims should remain separate so readers can distinguish working software from future plans."
      />
      <StatusBanner tone="dark"><strong>Official source:</strong><span>PactVerity facts should be checked against this domain, the published Solana mint and the live market-status endpoint. Simulations are demonstrations, not customer, revenue or transaction volume.</span></StatusBanner>

      <section className="content-section shell">
        <SectionTitle index="01 / Boilerplate" title="Approved project description." text="This paragraph may be reused in articles, directories and partner materials." />
        <div className="plain-language"><span>About PactVerity</span><p>PactVerity is a public AI-service evidence-verification project for APIs, software agents and measurable digital services. Its operational Proof Engine v1 and Receipt API beta turn caller-supplied service evidence into deterministic, portable assurance receipts. Planned custody, settlement and dispute layers are not yet deployed.</p></div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="02 / Fast facts" title="Facts that can be independently checked." />
        <div className="content-grid-3">
          <article className="content-card highlight"><div className="card-kicker"><span>Product</span><span>Live</span></div><h3>Proof Engine v1</h3><p>Public browser verification, receipt export and deterministic rechecking are operational.</p></article>
          <article className="content-card blue"><div className="card-kicker"><span>API</span><span>Beta</span></div><h3>Receipt API</h3><p>Bounded receipt creation, verification, health and OpenAPI endpoints are publicly inspectable.</p></article>
          <article className="content-card"><div className="card-kicker"><span>PVTY</span><span>Solana</span></div><h3>Fixed token</h3><p>Exactly 50,000,000 PVTY exist; mint and freeze authorities are removed. Market access depends on independently available liquidity.</p></article>
        </div>
        <div className="callout"><h3>Canonical mint</h3><p><code>{CANONICAL_MINT}</code></p></div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="03 / Downloads" title="Brand and technical assets." text="Use the full project name PactVerity and token symbol PVTY. Do not imply endorsements, guaranteed availability or financial returns." />
        <ul className="check-list">
          <li><a className="text-link" href="/media/pactverity-proof-engine-demo.mp4" download>Download the Proof Engine demonstration video <span aria-hidden="true">↓</span></a></li>
          <li><a className="text-link" href="/og-seo-2026.png" download>Download landscape project artwork <span aria-hidden="true">↓</span></a></li>
          <li><a className="text-link" href="/token/pactverity-token.png" download>Download square PVTY token artwork <span aria-hidden="true">↓</span></a></li>
          <li><a className="text-link" href="/favicon.svg" download>Download PactVerity vector mark <span aria-hidden="true">↓</span></a></li>
          <li><a className="text-link" href="/specs/pactverity-openapi-v1.json">Open the API specification <span aria-hidden="true">→</span></a></li>
          <li><a className="text-link" href="/developer-kit/press-kit.md">Open technical press notes <span aria-hidden="true">→</span></a></li>
          <li><a className="text-link" href="/media/pactverity-developer-kit-v0.1.zip" download>Download the complete developer kit <span aria-hidden="true">↓</span></a></li>
          <li><a className="text-link" href="/benchmark">Open the public benchmark <span aria-hidden="true">→</span></a></li>
          <li><a className="text-link" href="/whitepaper">Read the current whitepaper <span aria-hidden="true">→</span></a></li>
        </ul>
      </section>

      <section className="content-section shell">
        <SectionTitle index="04 / Official channels" title="Confirm announcements at the source." />
        <ul className="check-list">
          <li><a className="text-link social-link" href="https://www.youtube.com/@PactVerityHQ" target="_blank" rel="me noopener noreferrer"><SocialIcon platform="youtube" /> YouTube &middot; @PactVerityHQ <span aria-hidden="true">&#8599;</span></a></li>
          <li><a className="text-link social-link" href="https://t.me/PactVerityCommunity" target="_blank" rel="me noopener noreferrer"><SocialIcon platform="telegram" /> Telegram &middot; PactVerity Community <span aria-hidden="true">&#8599;</span></a></li>
          <li><a className="text-link social-link" href="https://www.reddit.com/user/PactVerityHQ/" target="_blank" rel="me noopener noreferrer"><SocialIcon platform="reddit" /> Reddit &middot; u/PactVerityHQ <span aria-hidden="true">&#8599;</span></a></li>
          <li><a className="text-link social-link" href="https://x.com/PactVerityHQ" target="_blank" rel="me noopener noreferrer"><SocialIcon platform="x" /> X · @PactVerityHQ <span aria-hidden="true">↗</span></a></li>
          <li><a className="text-link social-link" href="https://www.instagram.com/pactverityhq/" target="_blank" rel="me noopener noreferrer"><SocialIcon platform="instagram" /> Instagram · @pactverityhq <span aria-hidden="true">↗</span></a></li>
          <li><a className="text-link social-link" href="https://www.facebook.com/profile.php?id=61593334054073" target="_blank" rel="me noopener noreferrer"><SocialIcon platform="facebook" /> Facebook · PactVerity <span aria-hidden="true">↗</span></a></li>
          <li><a className="text-link social-link" href="https://github.com/PactVerityHQ/pactverity" target="_blank" rel="me noopener noreferrer"><SocialIcon platform="github" /> GitHub · developer repository <span aria-hidden="true">↗</span></a></li>
          <li><a className="text-link social-link" href="https://www.producthunt.com/products/pactverity" target="_blank" rel="me noopener noreferrer"><SocialIcon platform="product-hunt" /> Product Hunt · PactVerity <span aria-hidden="true">↗</span></a></li>
          <li><a className="text-link" href="mailto:contact@pactverity.com?subject=PactVerity%20media%20enquiry">Media enquiries · contact@pactverity.com <span aria-hidden="true">→</span></a></li>
        </ul>
      </section>
    </PageFrame>
  );
}

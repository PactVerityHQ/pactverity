import Link from "next/link";
import { SocialIcon } from "./social-icon";
import { MobileNavigation } from "./mobile-navigation";

const CANONICAL_MINT = "8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML";
const OFFICIAL_X_PROFILE = "https://x.com/PactVerityHQ";
const OFFICIAL_INSTAGRAM_PROFILE = "https://www.instagram.com/pactverityhq/";
const OFFICIAL_FACEBOOK_PAGE = "https://www.facebook.com/profile.php?id=61593334054073";
const OFFICIAL_YOUTUBE_CHANNEL = "https://www.youtube.com/@PactVerityHQ";
const OFFICIAL_TELEGRAM_COMMUNITY = "https://t.me/PactVerityCommunity";
const OFFICIAL_REDDIT_PROFILE = "https://www.reddit.com/user/PactVerityHQ/";
const OFFICIAL_GITHUB_PROFILE = "https://github.com/PactVerityHQ";
const OFFICIAL_PRODUCT_HUNT = "https://www.producthunt.com/products/pactverity";

const mobileNavItems = [
  ["Protocol", "/protocol"],
  ["Technology", "/technology"],
  ["Proof Engine", "/proof-engine"],
  ["Evidence Observatory", "/observatory"],
  ["Integration Lab", "/lab"],
  ["Proof Programme", "/proof-programme"],
  ["Verification hub", "/insights/ai-agent-verification"],
  ["Receipt Rescue", "/receipt-rescue"],
  ["Public activity", "/activity"],
  ["Use cases", "/use-cases"],
  ["Token", "/token"],
  ["Token allocation", "/token-allocation"],
  ["How to buy", "/buy"],
  ["Roadmap", "/roadmap"],
  ["Project brief", "/project-brief"],
  ["Whitepaper", "/whitepaper"],
  ["Developers", "/developers"],
  ["Benchmark", "/benchmark"],
  ["Research dataset", "/research"],
  ["Build", "/build"],
  ["Integrations", "/integrations"],
  ["Design partners", "/partners"],
  ["Community", "/community"],
  ["Watch", "/watch"],
  ["Transparency", "/transparency"],
  ["Insights", "/insights"],
  ["Updates", "/updates"],
  ["Media", "/media"],
  ["Contact", "/contact"],
  ["About", "/about"],
];

export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="PactVerity home">
      <span className="brand-mark" aria-hidden="true"><i /></span>
      <span>PACTVERITY</span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <div className="shell header-inner">
          <Brand />
          <nav className="desktop-nav" aria-label="Primary navigation">
            <Link href="/protocol">Protocol</Link>
            <Link href="/technology">Technology</Link>
            <Link href="/proof-engine">Proof Engine</Link>
            <Link href="/observatory">Observatory</Link>
            <Link href="/proof-programme">Proof Programme</Link>
            <Link href="/insights/ai-agent-verification">Verification hub</Link>
            <Link href="/receipt-rescue">Receipt Rescue</Link>
            <Link href="/activity">Public activity</Link>
            <div className="nav-group">
              <Link href="/token">Token</Link>
              <div className="nav-dropdown">
                <Link href="/token"><span>01</span>Token overview</Link>
                <Link href="/token-allocation"><span>02</span>Allocation and vesting</Link>
                <Link href="/buy"><span>03</span>How to buy</Link>
                <Link href="/security"><span>04</span>Contract safety</Link>
              </div>
            </div>
            <Link href="/roadmap">Roadmap</Link>
            <Link href="/project-brief">Project brief</Link>
            <Link href="/whitepaper">Whitepaper</Link>
            <Link href="/community">Community</Link>
            <Link href="/watch">Watch</Link>
            <Link href="/transparency">Transparency</Link>
            <Link href="/insights">Insights</Link>
          </nav>
          <Link className="header-cta" href="/technology">System status <span aria-hidden="true">↗</span></Link>
          <MobileNavigation items={mobileNavItems} />
        </div>
      </header>
      <aside className="identity-notice" aria-label="Official PVTY token identity">
        <div className="shell identity-notice-inner">
          <strong>Official token identity</strong>
          <p>
            PactVerity / PVTY replaces the former PactLayer / PACT branding. No new token was created: this is the same Solana token and the canonical mint has not changed. On-chain metadata is updated; some third-party indexes may temporarily show the former name.
          </p>
          <a href={`https://explorer.solana.com/address/${CANONICAL_MINT}`} target="_blank" rel="noopener noreferrer">
            Verify the unchanged mint <span aria-hidden="true">↗</span>
          </a>
        </div>
      </aside>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-main">
        <div>
          <Brand />
          <p>A live AI-service evidence-verification project with an operational Proof Engine, Receipt API beta, public activity ledger and finalized PVTY token on Solana.</p>
        </div>
        <div className="footer-nav">
          <div>
            <p>Protocol</p>
            <Link href="/protocol">How it works</Link>
            <Link href="/technology">System status</Link>
            <Link href="/token">Token</Link>
            <Link href="/token-allocation">Allocation and vesting</Link>
            <Link href="/buy">How to buy</Link>
            <Link href="/roadmap">Roadmap</Link>
            <Link href="/project-brief">Project brief</Link>
          </div>
          <div>
            <p>Resources</p>
            <Link href="/proof-engine">Proof Engine</Link>
            <Link href="/observatory">Evidence Observatory</Link>
            <Link href="/lab">Integration Lab</Link>
            <Link href="/reviews">Independent results</Link>
            <Link href="/diligence">Due diligence</Link>
            <Link href="/proof-programme">Proof Programme</Link>
            <Link href="/receipt-rescue">Receipt Rescue game</Link>
            <Link href="/activity">Public activity</Link>
            <Link href="/use-cases">Use cases</Link>
            <Link href="/whitepaper">Whitepaper</Link>
            <Link href="/developers">Developers</Link>
            <Link href="/benchmark">Public benchmark</Link>
            <Link href="/research">Research dataset</Link>
            <Link href="/build">Builder challenge</Link>
            <Link href="/integrations">Integrations</Link>
            <Link href="/partners">Design partners</Link>
            <Link href="/security">Security</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/about">About</Link>
            <Link href="/community">Community</Link>
            <Link href="/watch">Watch</Link>
            <Link href="/transparency">Transparency</Link>
            <Link href="/updates">Updates</Link>
            <Link href="/media">Media kit</Link>
            <Link href="/contact">Contact</Link>
          </div>
          <div>
            <p>Legal</p>
            <Link href="/risks">Risk disclosure</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </div>
          <div>
            <p>Official channels</p>
            <a className="social-link" href={OFFICIAL_X_PROFILE} target="_blank" rel="me noopener noreferrer">
              <SocialIcon platform="x" /> X · @PactVerityHQ <span aria-hidden="true">↗</span>
            </a>
            <a className="social-link" href={OFFICIAL_INSTAGRAM_PROFILE} target="_blank" rel="me noopener noreferrer">
              <SocialIcon platform="instagram" /> Instagram · @pactverityhq <span aria-hidden="true">↗</span>
            </a>
            <a className="social-link" href={OFFICIAL_FACEBOOK_PAGE} target="_blank" rel="me noopener noreferrer">
              <SocialIcon platform="facebook" /> Facebook · PactVerity <span aria-hidden="true">↗</span>
            </a>
            <a className="social-link" href={OFFICIAL_YOUTUBE_CHANNEL} target="_blank" rel="me noopener noreferrer">
              <SocialIcon platform="youtube" /> YouTube &middot; @PactVerityHQ <span aria-hidden="true">&#8599;</span>
            </a>
            <a className="social-link" href={OFFICIAL_TELEGRAM_COMMUNITY} target="_blank" rel="me noopener noreferrer">
              <SocialIcon platform="telegram" /> Telegram &middot; PactVerity Community <span aria-hidden="true">&#8599;</span>
            </a>
            <a className="social-link" href={OFFICIAL_REDDIT_PROFILE} target="_blank" rel="me noopener noreferrer">
              <SocialIcon platform="reddit" /> Reddit &middot; u/PactVerityHQ <span aria-hidden="true">&#8599;</span>
            </a>
            <a className="social-link" href={OFFICIAL_GITHUB_PROFILE} target="_blank" rel="me noopener noreferrer">
              <SocialIcon platform="github" /> GitHub · PactVerityHQ <span aria-hidden="true">↗</span>
            </a>
            <a className="social-link" href={OFFICIAL_PRODUCT_HUNT} target="_blank" rel="me noopener noreferrer">
              <SocialIcon platform="product-hunt" /> Product Hunt · PactVerity <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
      <div className="shell footer-bottom">
        <span>© 2026 PactVerity. Live public MVP and operational evidence stack.</span>
        <span>PVTY is live on Solana. The market-status page reports whether an independent route is currently detected.</span>
      </div>
    </footer>
  );
}

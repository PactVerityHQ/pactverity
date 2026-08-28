import Link from "next/link";
import { AssuranceFlow } from "../components/assurance-flow";
import { NewsletterForm } from "../components/growth-forms";
import { SiteFooter, SiteHeader } from "../components/site-shell";

const protocolSteps = [
  {
    number: "01",
    title: "Define the agreement",
    text: "Set an agreement ID, service reference and explicit thresholds for latency, uptime, freshness and optional output integrity.",
  },
  {
    number: "02",
    title: "Supply the evidence",
    text: "Enter the measured values and optional output text. The raw output remains in the browser; only its SHA-256 digest enters the receipt.",
  },
  {
    number: "03",
    title: "Run the engine",
    text: "PactVerity applies versioned, deterministic rules and exposes every pass, failure and unevaluated check.",
  },
  {
    number: "04",
    title: "Export and re-check",
    text: "Download the receipt, optionally sign its digest with a Solana wallet, then import it anywhere the same engine is available.",
  },
];

const layers = [
  {
    index: "A",
    label: "Inputs",
    title: "Explicit evidence",
    text: "Every verdict begins with visible thresholds and user-supplied measurements, including optional commitments to output content.",
  },
  {
    index: "B",
    label: "Engine",
    title: "Deterministic checks",
    text: "Integer-based rules test latency, uptime, data freshness and SHA-256 output integrity without hidden scoring or randomness.",
  },
  {
    index: "C",
    label: "Receipt",
    title: "Portable verification",
    text: "A domain-separated digest protects receipt integrity; an optional Solana-wallet signature proves control of that key when signing the exact digest.",
  },
];

export default function Home() {
  return (
    <div className="site-frame">
      <SiteHeader />
      <main id="main-content">
        <div className="home-status" role="note">
          <span>Verification MVP live</span>
          <p>PactVerity&apos;s public MVP, Proof Engine v1, receipt API beta and simulator are operational. The 50,000,000 fixed PVTY supply is finalized on Solana. A public PVTY/SOL Raydium CPMM pool exists; the market-status tool reports whether an independent route is currently detected.</p>
          <Link href="/technology">View system status <span aria-hidden="true">→</span></Link>
        </div>
        <section className="hero shell" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="eyebrow-row">
              <span className="eyebrow-signal" aria-hidden="true" />
              <p className="eyebrow">The trust layer for autonomous commerce</p>
              <span className="eyebrow-rule" aria-hidden="true" />
            </div>
            <h1 id="hero-title">
              AI agents can pay. PactVerity makes delivery accountable.
            </h1>
            <p className="hero-lede">
              Live AI-service evidence verification for APIs, software agents and measurable digital services,
              designed to connect to a future Solana escrow, collateral and settlement layer.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/proof-engine">
                Open the Proof Engine <span aria-hidden="true">↗</span>
              </Link>
              <Link className="button button-secondary" href="/whitepaper">
                Read whitepaper
              </Link>
            </div>
            <div className="proof-chips" aria-label="Product status">
              <span><i aria-hidden="true" />Proof Engine live</span>
              <span><i aria-hidden="true" />Receipt API beta live</span>
              <span><i aria-hidden="true" />Public receipt ledger live</span>
              <span><i aria-hidden="true" />Scale simulator live</span>
            </div>
          </div>
          <AssuranceFlow />
        </section>

        <section className="operational-metrics shell" aria-label="PactVerity operating and simulation metrics">
          <article className="metric-simulated"><span>Simulated nominal protected volume</span><strong>$25.0M</strong><small>250,000 synthetic agreements × $100</small></article>
          <article className="metric-actual"><span>Actual service / escrow volume</span><strong>$0</strong><small>No live custody or settlement program</small></article>
          <article><span>Default deterministic checks</span><strong>1.0M</strong><small>Four rules per synthetic agreement</small></article>
          <article><span>Public execution surfaces</span><strong>4</strong><small>Browser engine · API beta · activity ledger · simulator</small></article>
          <p><strong>Simulation only.</strong> $25.0M is reproducible model input—not TVL, revenue, customer activity, adoption, funds secured or historical funds moved.</p>
        </section>

        <section className="section shell campaign-home" aria-labelledby="campaign-video-title">
          <div className="section-heading">
            <p className="section-index">02 / #ProofNotPromises</p>
            <h2 id="campaign-video-title">Watch PactVerity explained without the hype.</h2>
            <p>Ten narrated episodes cover the live Proof Engine, Receipt API beta, AI-agent verification model, PVTY token facts, concentration risk, market boundaries and roadmap gates.</p>
          </div>
          <div className="campaign-home-grid">
            <div className="campaign-feature-video"><iframe src="https://www.youtube-nocookie.com/embed/vY4mjRUiwP0" title="What Is PactVerity?" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div>
            <div className="campaign-home-copy"><span>10 episodes · 50 minutes</span><h3>Start with evidence.</h3><p>Each video distinguishes operational software, proposed protocol functions and token-market facts. No episode promises price, liquidity or returns.</p><Link className="button button-primary" href="/watch">Watch the full series</Link><Link className="text-link" href="/transparency">Open transparency dashboard <span aria-hidden="true">&#8594;</span></Link></div>
          </div>
        </section>

        <section className="section shell" id="how-it-works" aria-labelledby="how-title">
          <div className="section-heading">
            <p className="section-index">03 / How it works</p>
            <h2 id="how-title">A working verification path today.</h2>
            <p>
              The public engine turns explicit service terms and supplied evidence
              into a portable receipt whose result and digest can be recomputed.
            </p>
          </div>
          <div className="process-grid">
            {protocolSteps.map((step) => (
              <article className="process-card" key={step.number}>
                <span className="card-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section section-blue" aria-labelledby="stack-title">
          <div className="shell">
            <div className="section-heading section-heading-inverse">
              <p className="section-index">04 / Verification stack</p>
              <h2 id="stack-title">Inspect the inputs. Recompute the outcome.</h2>
              <p>
                The live MVP does not move funds. It exposes a deterministic evidence
                layer that future escrow and settlement programs can consume.
              </p>
            </div>
            <div className="layer-grid">
              {layers.map((layer) => (
                <article className="layer-card" key={layer.index}>
                  <div className="layer-topline">
                    <span>{layer.index}</span>
                    <span>{layer.label}</span>
                  </div>
                  <h3>{layer.title}</h3>
                  <p>{layer.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section shell token-preview" aria-labelledby="token-title">
          <div className="token-preview-copy">
            <p className="section-index">05 / Network token</p>
            <h2 id="token-title">A live token with developing utility.</h2>
            <p>
              The PactVerity token is intended to become slashable working collateral
              for providers and verifiers—not as the payment customers are
              forced to use. PVTY now has a verified 50 million fixed supply on Solana;
              the public market-status tool can report whether an independent DEX route is currently detectable.
            </p>
            <p>No public sale is operated by PactVerity. Any exchange takes place through an independent third-party DEX route when available. Supported stablecoins remain planned for paying for PactVerity-protected services. These are separate flows.</p>
            <Link className="text-link" href="/token">
              View token utility and launch status <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="token-status-card">
            <div className="status-line">
              <span className="status-dot" aria-hidden="true" />
              <span>Mint and public pool live · verify the current route</span>
            </div>
            <dl>
              <div><dt>Network</dt><dd>Solana mainnet</dd></div>
              <div><dt>Symbol / supply</dt><dd>PVTY / 50M</dd></div>
              <div><dt>Mint address</dt><dd className="wallet-value">8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML</dd></div>
              <div><dt>Public sale</dt><dd>None operated by PactVerity</dd></div>
              <div><dt>Market status</dt><dd>Read-only route check</dd></div>
            </dl>
            <p className="status-note">
              PactVerity will never ask you to send funds to an unpublished wallet.
            </p>
          </div>
        </section>

        <section className="content-section shell newsletter-panel" aria-labelledby="evidence-update-title">
          <div>
            <p className="section-index">06 / Evidence update</p>
            <h2 id="evidence-update-title">Follow what can be verified.</h2>
            <p>Receive one concise weekly record of product releases, benchmark results, selected integration scopes, verified pilots, audit state and current route status. Applications and proposals are never presented as completed integrations.</p>
            <p><Link className="text-link" href="/partners">Propose a 30-day design-partner pilot <span aria-hidden="true">&#8594;</span></Link></p>
          </div>
          <NewsletterForm source="home-evidence-update" />
        </section>

        <section className="closing-band">
          <div className="shell closing-inner">
            <p className="section-index">Test the working technology</p>
            <h2>Create a verifiable service receipt now.</h2>
            <div className="closing-actions">
              <Link className="button button-lime" href="/proof-engine">Open Proof Engine</Link>
              <Link className="button button-dark" href="/activity">View public activity</Link>
              <Link className="button button-dark" href="/developers">Developer overview</Link>
              <Link className="button button-dark" href="/benchmark">Run public benchmark</Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

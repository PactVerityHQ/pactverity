import Link from "next/link";
import { AssuranceFlow } from "../components/assurance-flow";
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
    text: "PactLayer applies versioned, deterministic rules and exposes every pass, failure and unevaluated check.",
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
    text: "A domain-separated digest protects receipt integrity; an optional Solana-wallet signature can prove authorship of that exact digest.",
  },
];

export default function Home() {
  return (
    <div className="site-frame">
      <SiteHeader />
      <main id="main-content">
        <div className="home-status" role="note">
          <span>Working MVP live</span>
          <p>Deterministic evidence checks and cryptographic receipt verification are operational. The PACT mint, Solana settlement programs and public sale remain pending.</p>
          <Link href="/proof-engine">Open Proof Engine <span aria-hidden="true">→</span></Link>
        </div>
        <section className="hero shell" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="eyebrow-row">
              <span className="eyebrow-signal" aria-hidden="true" />
              <p className="eyebrow">The trust layer for autonomous commerce</p>
              <span className="eyebrow-rule" aria-hidden="true" />
            </div>
            <h1 id="hero-title">
              AI agents can pay. PactLayer makes delivery accountable.
            </h1>
            <p className="hero-lede">
              A working evidence-verification MVP for measurable digital services,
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
              <span><i aria-hidden="true" />Portable receipts</span>
              <span><i aria-hidden="true" />Solana settlement planned</span>
            </div>
          </div>
          <AssuranceFlow />
        </section>

        <section className="section shell" id="how-it-works" aria-labelledby="how-title">
          <div className="section-heading">
            <p className="section-index">02 / How it works</p>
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
              <p className="section-index">03 / Verification stack</p>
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
            <p className="section-index">04 / Network token</p>
            <h2 id="token-title">Utility before liquidity.</h2>
            <p>
              The PactLayer token is designed as slashable working collateral
              for providers and verifiers—not as the payment customers are
              forced to use. PACT is configured with a 50 million fixed cap;
              the mainnet mint and purchase function are not yet active.
            </p>
            <p>SOL is planned for buying PACT; supported stablecoins are planned for paying for PactLayer-protected services. These are separate flows.</p>
            <Link className="text-link" href="/token">
              View token utility and launch status <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="token-status-card">
            <div className="status-line">
              <span className="status-dot" aria-hidden="true" />
              <span>Pre-launch</span>
            </div>
            <dl>
              <div><dt>Network</dt><dd>Solana mainnet</dd></div>
              <div><dt>Symbol / supply</dt><dd>PACT / 50M</dd></div>
              <div><dt>Mint address</dt><dd>Creation pending</dd></div>
              <div><dt>Public sale</dt><dd>Not open</dd></div>
              <div><dt>Purchase asset</dt><dd>SOL planned</dd></div>
            </dl>
            <p className="status-note">
              PactLayer will never ask you to send funds to an unpublished wallet.
            </p>
          </div>
        </section>

        <section className="closing-band">
          <div className="shell closing-inner">
            <p className="section-index">Test the working technology</p>
            <h2>Create a verifiable service receipt now.</h2>
            <div className="closing-actions">
              <Link className="button button-lime" href="/proof-engine">Open Proof Engine</Link>
              <Link className="button button-dark" href="/developers">Developer overview</Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

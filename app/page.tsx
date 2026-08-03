import Link from "next/link";
import { AssuranceFlow } from "../components/assurance-flow";
import { SiteFooter, SiteHeader } from "../components/site-shell";

const protocolSteps = [
  {
    number: "01",
    title: "Agree the job",
    text: "A buyer agent requests a measurable digital service and funds the job in a supported stablecoin.",
  },
  {
    number: "02",
    title: "Bond the promise",
    text: "The provider commits performance collateral and accepts an objective service-level agreement.",
  },
  {
    number: "03",
    title: "Verify delivery",
    text: "Independent verifiers check signed evidence such as uptime, response time and output integrity.",
  },
  {
    number: "04",
    title: "Settle fairly",
    text: "Successful work is paid. Failed work can trigger a defined refund, collateral loss and a challengeable reputation record.",
  },
];

const layers = [
  {
    index: "A",
    label: "Payments",
    title: "Stablecoin settlement",
    text: "Buyers pay in stablecoins so service pricing and defined compensation do not depend directly on the network token price.",
  },
  {
    index: "B",
    label: "Assurance",
    title: "Objective verification",
    text: "Verifier rules focus on evidence machines can check: latency, availability, data freshness and deterministic output.",
  },
  {
    index: "C",
    label: "Trust",
    title: "Challenge-aware reputation",
    text: "Finalised outcomes can be referenced across applications, while challenges and corrections remain visible in the record.",
  },
];

export default function Home() {
  return (
    <div className="site-frame">
      <SiteHeader />
      <main id="main-content">
        <div className="home-status" role="note">
          <span>Development status</span>
          <p>50,000,000 PACT configuration ready. Owner-signed mint creation and public sale are not live.</p>
          <Link href="/roadmap">See launch gates <span aria-hidden="true">→</span></Link>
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
              A proposed Solana protocol for performance bonds, objective
              verification and challenge-aware reputation in AI-to-AI services.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/protocol">
                Explore the protocol <span aria-hidden="true">↗</span>
              </Link>
              <Link className="button button-secondary" href="/whitepaper">
                Read whitepaper
              </Link>
            </div>
            <div className="proof-chips" aria-label="Protocol attributes">
              <span><i aria-hidden="true" />Planned for Solana</span>
              <span><i aria-hidden="true" />x402 integration planned</span>
              <span><i aria-hidden="true" />Objective assurance</span>
            </div>
          </div>
          <AssuranceFlow />
        </section>

        <section className="section shell" id="how-it-works" aria-labelledby="how-title">
          <div className="section-heading">
            <p className="section-index">02 / How it works</p>
            <h2 id="how-title">A defined path for every supported job.</h2>
            <p>
              PactLayer turns a promise between autonomous services into a
              verifiable agreement with defined evidence and consequences.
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
              <p className="section-index">03 / Protocol stack</p>
              <h2 id="stack-title">Payments move value. Assurance creates trust.</h2>
              <p>
                The system separates customer funds from the network token, so
                protection stays stable while participants remain accountable.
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
            <p className="section-index">Build with confidence</p>
            <h2>Give autonomous commerce consequences.</h2>
            <div className="closing-actions">
              <Link className="button button-lime" href="/developers">Developer overview</Link>
              <Link className="button button-dark" href="/roadmap">View the roadmap</Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({ title: "Watch PactVerity: AI Verification and PVTY Explained", description: "Watch PactVerity's ten-part narrated video series covering AI-agent evidence receipts, the Proof Engine, Receipt API beta and PVTY boundaries.", path: "/watch" });

const videos = [
  ["vY4mjRUiwP0", "What Is PactVerity?", "A clear introduction to the working evidence-verification tools and current boundaries."],
  ["xQsHvDnLA-4", "Why AI Agents Need Verifiable Receipts", "Why screenshots and private dashboards are weak evidence for autonomous workflows."],
  ["xebVY9Oqpyg", "How the Proof Engine Works", "Terms, evidence, deterministic checks and portable receipt verification."],
  ["w4fBLgPRmsw", "Verifying APIs", "Latency, uptime, freshness and integrity as measurable service claims."],
  ["4tkED-JdEdc", "The AI Agent Trust Stack", "Identity, authority, evidence and receipts in accountable systems."],
  ["QNmTtSBNA9w", "Receipt API Beta Walkthrough", "A developer-oriented introduction to the public API and known-answer health test."],
  ["DwgCzFtgS1M", "PVTY Facts and Boundaries", "Verified token facts separated from proposed utility and market speculation."],
  ["GjZnsCwct3k", "Roadmap, Risks and Gates", "What is operational, experimental and still subject to independent review."],
  ["ysvmbTLErJc", "Evaluate an AI Agent Claim", "A practical framework for turning promises into reviewable evidence."],
  ["1nGEv1kE2u8", "Accountable Agentic Commerce", "How measurable terms and receipts could support multi-agent services."],
];

export default function WatchPage() {
  return <PageFrame>
    <PageHero index="14" label="#ProofNotPromises" title="Watch the evidence, not the hype." intro="Ten narrated explainers separate PactVerity's working product, developing protocol and PVTY token facts. Every episode states the limits beside the claims." />
    <StatusBanner tone="dark"><strong>Series boundary:</strong><span>These videos are project education, not financial advice or an invitation to buy PVTY. No price, liquidity, return or resale access is promised.</span></StatusBanner>
    <section className="content-section shell"><div className="campaign-feature-video"><iframe src="https://www.youtube-nocookie.com/embed/videoseries?list=PLR07y8Yk3WGg" title="PactVerity: AI Verification and PVTY Explained" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div><p className="campaign-channel-link"><a className="button button-primary" href="https://www.youtube.com/@PactVerityHQ" target="_blank" rel="me noopener noreferrer">Subscribe on YouTube <span aria-hidden="true">&#8599;</span></a></p></section>
    <section className="content-section shell"><SectionTitle index="01 / Full series" title="Ten focused technical explainers." text="Start with the project overview, then follow the evidence path through APIs, agent trust, token facts and accountable commerce." /><div className="video-series-grid">{videos.map(([id, title, description], index) => <article className="content-card" key={id}><div className="card-kicker"><span>{String(index + 1).padStart(2, "0")}</span><span>5 min</span></div><h3>{title}</h3><p>{description}</p><a className="text-link" href={`https://youtu.be/${id}`} target="_blank" rel="noopener noreferrer">Watch episode <span aria-hidden="true">&#8599;</span></a></article>)}</div></section>
  </PageFrame>;
}

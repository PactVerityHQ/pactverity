import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { TokenTrustDashboard } from "../../components/token-trust-dashboard";
import { StructuredData, breadcrumbStructuredData, tokenVerificationStructuredData } from "../../components/structured-data";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PVTY Token Verification Dossier",
  description: "Canonical PVTY identity, profile alignment, token authorities, holder concentration and market evidence for independent reviewers.",
  path: "/token-verification",
});

const profiles = [
  ["Official website", "Canonical source", "PactVerity / PVTY", "Aligned"],
  ["DexScreener", "Public market index", "PactVerity / PVTY", "Live and aligned"],
  ["GeckoTerminal", "Public market index", "PactVerity / PVTY", "Live and aligned"],
  ["Jupiter", "Token and route index", "Legacy PactLayer / PACT observed", "Refresh required"],
  ["Rugcheck", "Risk index", "On-chain PVTY; legacy file cache observed", "Refresh required"],
  ["CoinGecko", "Coin directory", "No public coin record confirmed", "Pending external review"],
  ["CoinMarketCap", "Coin directory", "No public coin record confirmed", "Pending external review"],
  ["Phantom", "Wallet discovery", "Verification not confirmed", "Depends on upstream evidence"],
] as const;

export default function TokenVerificationPage() {
  return <PageFrame>
    <StructuredData data={[tokenVerificationStructuredData, breadcrumbStructuredData("PVTY Token Verification Dossier", "/token-verification")]} />
    <PageHero index="24" label="Token verification" title="One mint. One identity. Every mismatch disclosed." intro="This dossier gives wallets, indexes and reviewers the same canonical PVTY fields, while the live panel exposes unresolved third-party metadata, concentration and liquidity risks." aside={<div className="page-hero-aside"><span>Canonical name</span><strong>PactVerity</strong><i aria-hidden="true" /><span>Symbol</span><strong>PVTY</strong><i aria-hidden="true" /><span>Network</span><strong>Solana</strong></div>} />
    <StatusBanner tone="blue"><strong>Current priority:</strong><span>Jupiter and Rugcheck still expose legacy PactLayer / PACT information in at least one indexed field. This page does not call those profiles corrected until their public results actually change.</span></StatusBanner>
    <section className="content-section shell"><SectionTitle index="01 / Live trust audit" title="Current market, authority and concentration evidence." text="The panel refreshes from public DexScreener, Jupiter and Rugcheck endpoints. Temporary source failure is shown as unavailable rather than replaced with a claim." /><TokenTrustDashboard /></section>
    <section className="content-section shell"><SectionTitle index="02 / Canonical profile" title="Use exactly these fields in every index." /><table className="data-table responsive-data-table"><caption className="sr-only">Canonical PactVerity token identity</caption><tbody><tr><th scope="row" data-label="Field">Name / symbol</th><td data-label="Value">PactVerity / PVTY</td></tr><tr><th scope="row" data-label="Field">Mint</th><td data-label="Value"><code className="wallet-value">8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML</code></td></tr><tr><th scope="row" data-label="Field">Website</th><td data-label="Value">https://pactverity.com</td></tr><tr><th scope="row" data-label="Field">Logo</th><td data-label="Value">https://pactverity.com/token/pactverity-token.png</td></tr><tr><th scope="row" data-label="Field">Description</th><td data-label="Value">PactVerity builds deterministic, portable evidence receipts for AI-agent and API-service outcomes. PVTY is its fixed-supply Solana token; planned settlement utility is not yet deployed.</td></tr><tr><th scope="row" data-label="Field">Official channels</th><td data-label="Value">Telegram, Reddit, GitHub, YouTube and Product Hunt links are listed in the machine-readable dossier.</td></tr></tbody></table><p style={{ marginTop: 24 }}><a className="button button-dark" href="/media/pvty-verification-dossier-2026-08-29.json">Download verification dossier</a></p></section>
    <section className="content-section shell"><SectionTitle index="03 / Profile register" title="Publication and approval are different states." /><table className="data-table responsive-data-table"><caption className="sr-only">PVTY external profile register</caption><thead><tr><th>Profile</th><th>Role</th><th>Public identity observed</th><th>Status</th></tr></thead><tbody>{profiles.map(([profile, role, identity, status]) => <tr key={profile}><th scope="row" data-label="Profile">{profile}</th><td data-label="Role">{role}</td><td data-label="Public identity observed">{identity}</td><td data-label="Status">{status}</td></tr>)}</tbody></table></section>
    <section className="content-section shell"><SectionTitle index="04 / Review links" title="Verify the mint and market without trusting this website." text="These links resolve to independent public services. Their current results, not a submitted form, determine the external status." /><div className="content-grid-3"><article className="content-card highlight"><h3>Solscan</h3><p>Inspect the canonical mint, token accounts, authority state and transactions.</p><a className="text-link" href="https://solscan.io/token/8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML" target="_blank" rel="noopener noreferrer">Open Solscan</a></article><article className="content-card blue"><h3>DEX Screener</h3><p>Inspect the live Raydium pair, liquidity, transactions and displayed valuation.</p><a className="text-link" href="https://dexscreener.com/solana/LmDnj8NzU5LF5wrXGRXyU8f6wj6vhZc64UfD86Zkwpt" target="_blank" rel="noopener noreferrer">Open pair</a></article><article className="content-card"><h3>Correction packet</h3><p>Use the same machine-readable facts for Jupiter, Phantom and directory reviews.</p><a className="text-link" href="/media/pvty-platform-correction-packet-2026-08-29.json">Download packet</a></article></div></section>
  </PageFrame>;
}

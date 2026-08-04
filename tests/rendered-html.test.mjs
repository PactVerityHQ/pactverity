import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const developmentPreviewMeta =
  /<meta(?=[^>]*\bname=["']codex-preview["'])(?=[^>]*\bcontent=["']development["'])[^>]*>/i;

const workerUrl = new URL("../dist/server/index.js", import.meta.url);
workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
const { default: worker } = await import(workerUrl.href);

const env = {
  ASSETS: {
    fetch: async () => new Response("Not found", { status: 404 }),
  },
};

const ctx = {
  waitUntil(promise) {
    void Promise.resolve(promise).catch(() => {});
  },
  passThroughOnException() {},
};

function fetchRoute(path) {
  return worker.fetch(
    new Request(`http://localhost${path}`, {
      headers: { accept: "text/html" },
    }),
    env,
    ctx,
  );
}

test("renders development preview metadata and security headers", async () => {
  const response = await fetchRoute("/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  assert.match(response.headers.get("content-security-policy") ?? "", /frame-ancestors 'none'/);
  assert.match(response.headers.get("content-security-policy") ?? "", /connect-src[^;]*api\.mainnet-beta\.solana\.com/);
  assert.match(await response.text(), developmentPreviewMeta);
});

test("renders every public content route", async () => {
  const routes = [
    "/", "/about", "/buy", "/developers", "/faq", "/privacy", "/protocol",
    "/proof-engine", "/risks", "/roadmap", "/security", "/terms", "/token", "/use-cases",
    "/whitepaper",
  ];

  for (const route of routes) {
    const response = await fetchRoute(route);
    assert.equal(response.status, 200, `${route} should render`);
    assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  }
});

test("publishes the working Proof Engine without overstating the protocol", async () => {
  const [homeResponse, engineResponse, casesResponse, roadmapResponse] = await Promise.all([
    fetchRoute("/"),
    fetchRoute("/proof-engine"),
    fetchRoute("/use-cases"),
    fetchRoute("/roadmap"),
  ]);
  const [homeHtml, engineHtml, casesHtml, roadmapHtml] = await Promise.all([
    homeResponse.text(), engineResponse.text(), casesResponse.text(), roadmapResponse.text(),
  ]);

  assert.match(homeHtml, /Working MVP live/i);
  assert.match(homeHtml, /Proof Engine live/i);
  assert.match(engineHtml, /Evidence in\. Verifiable receipt out\./i);
  assert.match(engineHtml, /does not independently monitor a service/i);
  assert.match(casesHtml, /Working technology:/i);
  assert.match(casesHtml, /functional MVP, not evidence of customers, integrations or adoption/i);
  assert.match(roadmapHtml, /Proof Engine v1 is complete and public/i);
  assert.match(`${homeHtml}${engineHtml}`, /PACT mint, Solana settlement programs and public sale remain pending/i);
});

test("keeps token purchase disabled and disclosures visible", async () => {
  const buyResponse = await fetchRoute("/buy");
  const buyHtml = await buyResponse.text();
  assert.match(buyHtml, /Buy PACT with SOL — unavailable/i);
  assert.match(buyHtml, /mint has not been created/i);
  assert.match(buyHtml, /future SOL purchase could result in total loss/i);

  const tokenResponse = await fetchRoute("/token");
  const tokenHtml = await tokenResponse.text();
  assert.match(tokenHtml, /No official PACT mint or purchase contract is live/i);
  assert.match(tokenHtml, /Official mint[^<]*<\/span><strong>Not published/i);
  assert.match(tokenHtml, /50,000,000/);

  const whitepaperResponse = await fetchRoute("/whitepaper");
  const whitepaperHtml = await whitepaperResponse.text();
  assert.doesNotMatch(`${buyHtml}${tokenHtml}${whitepaperHtml}`, /Jupiter|100 million/i);
});

test("renders the no-index owner console without exposing wallet secrets", async () => {
  const response = await fetchRoute("/owner/launch");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /PACT mainnet launch console/i);
  assert.match(html, /name=["']robots["'][^>]*content=["'][^"']*noindex/i);
  assert.match(html, /50,000,000/);
  assert.doesNotMatch(html, /seed phrase[^<]*(input|textarea)/i);
});

test("pins the irreversible mint and recovery invariants in source", async () => {
  const [ownerSource, configSource, packageSource] = await Promise.all([
    readFile(new URL("../components/owner-token-launch.tsx", import.meta.url), "utf8"),
    readFile(new URL("../lib/token-config.ts", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);
  const packageJson = JSON.parse(packageSource);

  assert.match(configSource, /totalSupplyRaw:\s*"50000000000000000"/);
  assert.match(configSource, /mainnetMintEnabled:\s*false/);
  assert.match(ownerSource, /freezeAuthority:\s*null/);
  assert.match(ownerSource, /amount:\s*TOTAL_SUPPLY_RAW/);
  assert.match(ownerSource, /authorityType:\s*AuthorityType\.MintTokens/);
  assert.match(ownerSource, /downloadRecoveryRecord\(prepared\)/);
  assert.match(ownerSource, /async function importRecoveryAddress/);
  assert.match(ownerSource, /const fresh = await inspectMint\(client, record\.mint\)/);
  assert.equal(packageJson.dependencies.react, "19.2.8");
  assert.equal(packageJson.dependencies["react-dom"], "19.2.8");
  assert.equal(packageJson.devDependencies["react-server-dom-webpack"], "19.2.8");
});

test("serves discovery files and a custom 404", async () => {
  const robots = await fetchRoute("/robots.txt");
  assert.equal(robots.status, 200);
  const robotsText = await robots.text();
  assert.match(robotsText, /Disallow: \/owner\//i);
  assert.match(robotsText, /Sitemap: https:\/\/pactlayer\.satoshishibatoken\.chatgpt\.site\/sitemap\.xml/i);

  const sitemap = await fetchRoute("/sitemap.xml");
  assert.equal(sitemap.status, 200);
  const sitemapText = await sitemap.text();
  assert.match(sitemapText, /<loc>https:\/\/pactlayer\.satoshishibatoken\.chatgpt\.site\/whitepaper<\/loc>/i);
  assert.match(sitemapText, /<loc>https:\/\/pactlayer\.satoshishibatoken\.chatgpt\.site\/proof-engine<\/loc>/i);

  const missing = await fetchRoute("/this-route-does-not-exist");
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /This path did not settle/i);
});

import assert from "node:assert/strict";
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
  waitUntil() {},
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
  assert.match(await response.text(), developmentPreviewMeta);
});

test("renders every public content route", async () => {
  const routes = [
    "/", "/about", "/buy", "/developers", "/faq", "/privacy", "/protocol",
    "/risks", "/roadmap", "/security", "/terms", "/token", "/use-cases",
    "/whitepaper",
  ];

  for (const route of routes) {
    const response = await fetchRoute(route);
    assert.equal(response.status, 200, `${route} should render`);
    assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  }
});

test("keeps token purchase disabled and disclosures visible", async () => {
  const buyResponse = await fetchRoute("/buy");
  const buyHtml = await buyResponse.text();
  assert.match(buyHtml, /Swap on Jupiter — unavailable/i);
  assert.match(buyHtml, /token has not been issued/i);
  assert.match(buyHtml, /future swap could result in total loss/i);

  const tokenResponse = await fetchRoute("/token");
  const tokenHtml = await tokenResponse.text();
  assert.match(tokenHtml, /No official PactLayer token is available/i);
  assert.match(tokenHtml, /Official mint[^<]*<\/span><strong>None/i);
});

test("serves discovery files and a custom 404", async () => {
  const robots = await fetchRoute("/robots.txt");
  assert.equal(robots.status, 200);
  assert.match(await robots.text(), /Sitemap: https:\/\/pactlayer\.satoshishibatoken\.chatgpt\.site\/sitemap\.xml/i);

  const sitemap = await fetchRoute("/sitemap.xml");
  assert.equal(sitemap.status, 200);
  assert.match(await sitemap.text(), /<loc>https:\/\/pactlayer\.satoshishibatoken\.chatgpt\.site\/whitepaper<\/loc>/i);

  const missing = await fetchRoute("/this-route-does-not-exist");
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /This path did not settle/i);
});

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  AccountRole,
  address,
  appendTransactionMessageInstructions,
  blockhash,
  createAddressWithSeed,
  createNoopSigner,
  createTransactionMessage,
  generateKeyPairSigner,
  getAddressDecoder,
  getAddressEncoder,
  getBase64EncodedWireTransaction,
  getProgramDerivedAddress,
  getUtf8Encoder,
  pipe,
  setTransactionMessageComputeUnitLimit,
  setTransactionMessageComputeUnitPrice,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signTransactionMessageWithSigners,
} from "@solana/kit";
import { getCreateAccountWithSeedInstruction, parseCreateAccountWithSeedInstruction } from "@solana-program/system";
import {
  AuthorityType,
  TOKEN_PROGRAM_ADDRESS,
  findAssociatedTokenPda,
  getCreateAssociatedTokenIdempotentInstruction,
  getInitializeMint2Instruction,
  getMintToCheckedInstruction,
  getSetAuthorityInstruction,
  parseInitializeMint2Instruction,
} from "@solana-program/token";
import {
  getCreateMetadataAccountV3InstructionDataSerializer,
  getUpdateMetadataAccountV2InstructionDataSerializer,
} from "@metaplex-foundation/mpl-token-metadata";
import { isRecoverablePrefundedSystemAccount } from "../lib/solana-account-safety.ts";
import {
  OwnerRpcInputError,
  assertOwnerMintTransaction,
  parseOwnerRpcEnvelope,
} from "../lib/solana-rpc-relay.ts";
import { TOKEN_CONFIG } from "../lib/token-config.ts";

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

function fetchApi(path, init = {}) {
  return worker.fetch(new Request(`http://localhost${path}`, init), env, ctx);
}

async function makeSignedCeremony(options = {}) {
  const signer = await generateKeyPairSigner();
  const seed = "pactlayer-pact-v1";
  const mint = await createAddressWithSeed({
    baseAddress: signer.address,
    seed,
    programAddress: TOKEN_PROGRAM_ADDRESS,
  });
  const [treasuryAta] = await findAssociatedTokenPda({
    owner: signer.address,
    mint,
    tokenProgram: TOKEN_PROGRAM_ADDRESS,
  });
  const metadataProgram = address("metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s");
  const [metadata] = await getProgramDerivedAddress({
    programAddress: metadataProgram,
    seeds: [
      getUtf8Encoder().encode("metadata"),
      getAddressEncoder().encode(metadataProgram),
      getAddressEncoder().encode(mint),
    ],
  });
  const spec = {
    owner: String(signer.address),
    mint: String(mint),
    treasuryAta: String(treasuryAta),
    metadata: String(metadata),
    systemProgram: "11111111111111111111111111111111",
    tokenProgram: String(TOKEN_PROGRAM_ADDRESS),
    associatedTokenProgram: "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL",
    metadataProgram: String(metadataProgram),
    computeBudgetProgram: "ComputeBudget111111111111111111111111111111",
    lighthouseProgram: "L2TExMFKdjpN9kozasaurPirfHy9P8sbXoAN1qA3S95",
  };
  const create = getCreateAccountWithSeedInstruction({
    payer: signer,
    newAccount: mint,
    baseAccount: signer,
    base: signer.address,
    seed,
    amount: 1_461_600n,
    space: 82n,
    programAddress: TOKEN_PROGRAM_ADDRESS,
  });
  const initialize = getInitializeMint2Instruction({
    mint,
    decimals: options.decimals ?? 9,
    mintAuthority: signer.address,
    freezeAuthority: null,
  });
  const metadataInstruction = {
    programAddress: metadataProgram,
    accounts: [
      { address: metadata, role: AccountRole.WRITABLE },
      { address: mint, role: AccountRole.READONLY },
      { address: signer.address, role: AccountRole.READONLY_SIGNER, signer },
      { address: signer.address, role: AccountRole.WRITABLE_SIGNER, signer },
      { address: signer.address, role: AccountRole.READONLY },
      { address: address(spec.systemProgram), role: AccountRole.READONLY },
    ],
    data: getCreateMetadataAccountV3InstructionDataSerializer().serialize({
      data: {
        name: "PactVerity",
        symbol: "PVTY",
        uri: options.metadataUri ?? "https://pactverity.com/token/metadata.json?v=20260828",
        sellerFeeBasisPoints: 0,
        creators: null,
        collection: null,
        uses: null,
      },
      isMutable: true,
      collectionDetails: null,
    }),
  };
  const createInstructions = [create, initialize, metadataInstruction];
  const metadataUpdateInstructions = [{
    programAddress: metadataProgram,
    accounts: [
      { address: metadata, role: AccountRole.WRITABLE },
      { address: signer.address, role: AccountRole.READONLY_SIGNER, signer },
    ],
    data: getUpdateMetadataAccountV2InstructionDataSerializer().serialize({
      data: {
        name: options.updatedName ?? "PactVerity",
        symbol: "PVTY",
        uri: "https://pactverity.com/token/metadata.json?v=20260828",
        sellerFeeBasisPoints: 0,
        creators: null,
        collection: null,
        uses: null,
      },
      newUpdateAuthority: null,
      primarySaleHappened: null,
      isMutable: options.metadataMutable ?? true,
    }),
  }];
  const finalInstructions = [
    getCreateAssociatedTokenIdempotentInstruction({
      payer: signer,
      ata: treasuryAta,
      owner: signer.address,
      mint,
      tokenProgram: TOKEN_PROGRAM_ADDRESS,
    }),
    getMintToCheckedInstruction({
      mint,
      token: treasuryAta,
      mintAuthority: signer,
      amount: options.amount ?? 50_000_000_000_000_000n,
      decimals: 9,
    }),
    getSetAuthorityInstruction({
      owned: mint,
      owner: signer,
      authorityType: AuthorityType.MintTokens,
      newAuthority: null,
    }),
  ];
  function lighthouseInstruction(target, data) {
    return {
      programAddress: address(spec.lighthouseProgram),
      accounts: [{ address: target, role: AccountRole.READONLY }],
      data,
    };
  }

  function payerGuard() {
    const data = new Uint8Array(26);
    data.set([6, 5, 3, 0], 0);
    new DataView(data.buffer).setBigUint64(4, 50_000_000n, true);
    data.set([4, 3, 0, 0, 1], 12);
    return lighthouseInstruction(signer.address, data);
  }

  function emptyAccountGuard(target) {
    return lighthouseInstruction(target, new Uint8Array([6, 4, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]));
  }

  function singleEmptyAccountGuard(target) {
    return lighthouseInstruction(target, new Uint8Array([5, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]));
  }

  function mintGuard() {
    return lighthouseInstruction(
      mint,
      new Uint8Array([8, 4, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 9, 0, 3, 1, 0]),
    );
  }

  function singleMintGuard() {
    return lighthouseInstruction(
      mint,
      new Uint8Array([7, 4, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
    );
  }

  function tokenGuard() {
    const data = new Uint8Array(16);
    data.set([10, 4, 2, 2], 0);
    new DataView(data.buffer).setBigUint64(4, 50_000_000_000_000_000n, true);
    data.set([0, 4, 1, 0], 12);
    return lighthouseInstruction(treasuryAta, data);
  }

  function singleTokenGuard() {
    const data = new Uint8Array(12);
    data.set([9, 4, 2], 0);
    new DataView(data.buffer).setBigUint64(3, 50_000_000_000_000_000n, true);
    data[11] = 0;
    return lighthouseInstruction(treasuryAta, data);
  }

  function clockGuard() {
    const data = new Uint8Array(12);
    data.set([15, 0, 0], 0);
    new DataView(data.buffer).setBigUint64(3, 1n, true);
    data[11] = 4;
    return { programAddress: address(spec.lighthouseProgram), accounts: [], data };
  }

  async function signInstructions(instructions, phase) {
    let ceremonyInstructions = [...instructions];
    const guard = payerGuard();
    if (options.lighthouseMode === "multi-valid") {
      const before = phase === "create"
        ? [singleEmptyAccountGuard(mint), emptyAccountGuard(metadata)]
        : [emptyAccountGuard(treasuryAta)];
      const after = phase === "create"
        ? [singleMintGuard(), mintGuard(), clockGuard(), payerGuard()]
        : [mintGuard(), tokenGuard(), singleTokenGuard(), clockGuard(), payerGuard()];
      ceremonyInstructions = [...before, ...ceremonyInstructions, ...after];
    } else if (options.lighthouseMode === "interleaved") {
      ceremonyInstructions.splice(1, 0, guard);
    } else if (options.lighthouseMode === "too-many") {
      ceremonyInstructions.push(...Array.from({ length: 9 }, () => payerGuard()));
    } else if (options.lighthouseMode === "malformed-clock") {
      const malformed = clockGuard();
      malformed.data = new Uint8Array([...malformed.data, 0]);
      ceremonyInstructions.push(malformed);
    } else if (options.lighthouseMode) {
      if (options.lighthouseMode === "wrong-target") guard.accounts[0].address = address(spec.systemProgram);
      if (options.lighthouseMode === "wrong-discriminator") guard.data[0] = 1;
      if (options.lighthouseMode === "wrong-account-count") {
        guard.accounts.push({ address: mint, role: AccountRole.READONLY });
      }
      if (options.lighthouseMode === "trailing-data") {
        guard.data = new Uint8Array([...guard.data, 0]);
      }
      ceremonyInstructions.push(guard);
    }

    let message = pipe(
      createTransactionMessage({ version: "legacy" }),
      (transaction) => setTransactionMessageFeePayerSigner(signer, transaction),
      (transaction) => setTransactionMessageLifetimeUsingBlockhash({
        blockhash: blockhash("11111111111111111111111111111111"),
        lastValidBlockHeight: 1n,
      }, transaction),
    );

    if (options.computeBudgetMode === "suffix") {
      message = appendTransactionMessageInstructions(ceremonyInstructions, message);
    }

    if (options.computeBudgetMode !== "none") {
      const limit = options.computeBudgetMode === "wrong-limit"
        ? TOKEN_CONFIG.computeUnitLimit + 1
        : TOKEN_CONFIG.computeUnitLimit;
      const price = options.computeBudgetMode === "wrong-price"
        ? BigInt(TOKEN_CONFIG.computeUnitPriceMicroLamports) + 1n
        : BigInt(TOKEN_CONFIG.computeUnitPriceMicroLamports);
      if (options.computeBudgetMode === "reversed") {
        message = setTransactionMessageComputeUnitPrice(price, message);
        message = setTransactionMessageComputeUnitLimit(limit, message);
      } else {
        message = setTransactionMessageComputeUnitLimit(limit, message);
        if (options.computeBudgetMode !== "limit-only") {
          message = setTransactionMessageComputeUnitPrice(price, message);
        }
      }
    }

    if (options.computeBudgetMode !== "suffix") {
      message = appendTransactionMessageInstructions(ceremonyInstructions, message);
    }
    return getBase64EncodedWireTransaction(await signTransactionMessageWithSigners(message));
  }
  return {
    spec,
    create: await signInstructions(createInstructions, "create"),
    finalise: await signInstructions(finalInstructions, "finalise"),
    metadataUpdate: await signInstructions(metadataUpdateInstructions, "metadata"),
  };
}

test("renders production SEO metadata and security headers", async () => {
  const response = await fetchRoute("/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  assert.equal(response.headers.get("strict-transport-security"), "max-age=31536000; includeSubDomains");
  assert.match(response.headers.get("content-security-policy") ?? "", /frame-ancestors 'none'/);
  assert.match(response.headers.get("content-security-policy") ?? "", /frame-src https:\/\/www\.youtube-nocookie\.com/);
  assert.match(response.headers.get("content-security-policy") ?? "", /connect-src 'self'/);
  assert.doesNotMatch(response.headers.get("content-security-policy") ?? "", /solana-rpc\.publicnode\.com/);
  assert.doesNotMatch(response.headers.get("content-security-policy") ?? "", /api\.mainnet-beta\.solana\.com/);
  const html = await response.text();
  assert.doesNotMatch(html, /name=["']codex-preview["']/i);
  assert.match(html, /<title>PactVerity - AI Service Verification<\/title>/i);
  assert.match(html, /<link rel=["']canonical["'] href=["']https:\/\/pactverity\.com\/["']/i);
  assert.match(html, /property=["']og:image["'] content=["']https:\/\/pactverity\.com\/proof-not-promises\.png["']/i);
  assert.match(html, /"@type":"WebSite"/i);
  assert.doesNotMatch(html, /https:\/\/x\.com\//i);
  assert.doesNotMatch(html, /name=["']twitter:(?:site|creator)["']/i);
  assert.doesNotMatch(html, /\/workspace\/sites\/.*\.woff2/i);
});

test("redirects the www hostname to the canonical origin", async () => {
  const response = await worker.fetch(
    new Request("https://www.pactverity.com/proof-engine?source=search"),
    env,
    ctx,
  );
  assert.equal(response.status, 308);
  assert.equal(response.headers.get("location"), "https://pactverity.com/proof-engine?source=search");
});

test("renders every public content route", async () => {
  const routes = [
    "/", "/about", "/build", "/buy", "/developers", "/faq", "/integrations", "/partners", "/privacy", "/protocol",
    "/proof-engine", "/project-brief", "/risks", "/roadmap", "/security", "/technology", "/terms", "/token", "/use-cases",
    "/whitepaper", "/insights", "/insights/verifiable-ai-service-receipts",
    "/insights/ai-agent-audit-trail", "/insights/api-sla-verification",
    "/insights/deterministic-vs-ai-evaluation", "/insights/cryptographic-receipt-anatomy",
    "/insights/ai-agent-evidence-benchmark-2026",
  ];

  for (const route of routes) {
    const response = await fetchRoute(route);
    assert.equal(response.status, 200, `${route} should render`);
    assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  }
});

test("keeps navigation, notices and long identifiers inside narrow viewports", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /@media \(max-width: 1240px\)/);
  assert.match(css, /\.desktop-nav, \.header-cta \{ display: none; \}/);
  assert.match(css, /\.identity-notice-inner \{ grid-template-columns: minmax\(0, 1fr\)/);
  assert.match(css, /\.mobile-menu nav \{[^}]*max-height: calc\(100vh - 110px\)[^}]*overflow-y: auto/s);
  assert.match(css, /\.wallet-value, \.technical-hash, code, pre, dd, td, th \{[^}]*overflow-wrap: anywhere/s);
});

test("publishes the verification hub, benchmark schema and shareable receipt game", async () => {
  const [hub, benchmark, game] = await Promise.all([
    fetchRoute("/insights/ai-agent-verification"),
    fetchRoute("/benchmark"),
    fetchRoute("/receipt-rescue?challenge=hash-mismatch"),
  ]);
  const [hubHtml, benchmarkHtml, gameHtml] = await Promise.all([hub.text(), benchmark.text(), game.text()]);
  assert.match(hubHtml, /AI Agent Verification Resource Hub/i);
  assert.match(hubHtml, /Continue through the verification stack/i);
  assert.match(benchmarkHtml, /PactVerity AI Agent Evidence Benchmark v0\.1/i);
  assert.match(benchmarkHtml, /creativecommons\.org\/licenses\/by\/4\.0/i);
  assert.match(gameHtml, /PactVerity Receipt Rescue/i);
  assert.match(gameHtml, /Copy this challenge link/i);
  assert.match(gameHtml, /GameApplication/i);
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

  assert.match(homeHtml, /Verification MVP live/i);
  assert.match(homeHtml, /Proof Engine live/i);
  assert.match(engineHtml, /Evidence in\. Verifiable receipt out\./i);
  assert.match(engineHtml, /does not independently monitor a service/i);
  assert.match(casesHtml, /Working technology:/i);
  assert.match(casesHtml, /not evidence of customers, integrations, revenue or adoption/i);
  assert.match(roadmapHtml, /Proof Engine v1/i);
  assert.match(`${homeHtml}${engineHtml}`, /PVTY (?:mint|supply)/i);
  assert.match(`${homeHtml}${engineHtml}`, /No live custody or settlement program|future Solana escrow/i);
});

test("publishes the evidence observatory, integration lab and diligence register", async () => {
  const [observatory, lab, reviews, diligence] = await Promise.all([
    fetchRoute("/observatory"),
    fetchRoute("/lab"),
    fetchRoute("/reviews"),
    fetchRoute("/diligence"),
  ]);
  const [observatoryHtml, labHtml, reviewsHtml, diligenceHtml] = await Promise.all([
    observatory.text(), lab.text(), reviews.text(), diligence.text(),
  ]);
  assert.match(observatoryHtml, /Evidence Observatory/);
  assert.match(observatoryHtml, /Challenge a project claim/);
  assert.match(observatoryHtml, /Route, depth and valuation JSON/);
  assert.match(observatoryHtml, /Aggregate programme JSON/);
  assert.match(observatoryHtml, /api\/v1\/programme-status/);
  assert.match(observatoryHtml, /WebApplication/);
  assert.match(labHtml, /Run the receipt API before reading the pitch/);
  assert.match(labHtml, /Run live test/);
  assert.match(reviewsHtml, /No accepted third-party results yet/);
  assert.match(diligenceHtml, /The unanswered questions belong in the room/);
});

test("runs the public receipt API and its known-answer health check", async () => {
  const health = await fetchApi("/api/v1/health", { headers: { accept: "application/json" } });
  assert.equal(health.status, 200);
  assert.equal(health.headers.get("access-control-allow-origin"), "*");
  const healthBody = await health.json();
  assert.equal(healthBody.status, "operational");
  assert.equal(healthBody.selfTest.receiptChecksPassed, 4);
  assert.equal(healthBody.capabilities.movesFunds, false);
  assert.equal(healthBody.deployment.solanaSettlement, "not_deployed");

  const input = {
    agreementId: "api-test-001",
    serviceName: "Test API response",
    providerReference: "provider.test",
    buyerReference: "buyer.test",
    issuedAt: "2026-08-04T12:00:00.000Z",
    criteria: { maxLatencyMs: 900, minUptimeBps: 9950, maxFreshnessSeconds: 120, expectedOutputSha256: "0".repeat(64) },
    evidence: { measuredLatencyMs: 620, uptimeBps: 9982, freshnessSeconds: 44, observedOutputSha256: "0".repeat(64), observedAt: "2026-08-04T11:59:58.000Z" },
  };
  const created = await fetchApi("/api/v1/receipts", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  assert.equal(created.status, 200);
  const createdBody = await created.json();
  assert.equal(createdBody.ok, true);
  assert.equal(createdBody.boundary.fundsMoved, false);
  assert.match(createdBody.receipt.payloadHash, /^[0-9a-f]{64}$/);

  const verified = await fetchApi("/api/v1/receipts/verify", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(createdBody.receipt),
  });
  assert.equal(verified.status, 200);
  assert.equal((await verified.json()).verification.valid, true);

  createdBody.receipt.evidence.measuredLatencyMs = 1;
  const tampered = await fetchApi("/api/v1/receipts/verify", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(createdBody.receipt),
  });
  assert.equal(tampered.status, 422);
  const tamperedBody = await tampered.json();
  assert.equal(tamperedBody.verification.valid, false);
  assert.equal(tamperedBody.verification.receipt, null);
});

test("enforces API media type, JSON and body limits", async () => {
  const wrongType = await fetchApi("/api/v1/receipts", { method: "POST", headers: { "content-type": "text/plain" }, body: "{}" });
  assert.equal(wrongType.status, 415);
  const malformed = await fetchApi("/api/v1/receipts", { method: "POST", headers: { "content-type": "application/json" }, body: "{" });
  assert.equal(malformed.status, 400);
  const oversized = await fetchApi("/api/v1/receipts", { method: "POST", headers: { "content-type": "application/json" }, body: `"${"x".repeat(33_000)}"` });
  assert.equal(oversized.status, 413);
});

test("labels the multi-million figure as synthetic beside verifiable working technology", async () => {
  const [home, technology] = await Promise.all([fetchRoute("/"), fetchRoute("/technology")]);
  const combined = `${await home.text()}${await technology.text()}`;
  assert.match(combined, /simulated nominal protected volume/i);
  assert.match(combined, /\$25(?:\.0)?M|\$25,000,000/i);
  assert.match(combined, /Working technology/i);
  assert.match(combined, /Receipt integrity/i);
  assert.match(combined, /SHA-256/i);
  assert.doesNotMatch(combined, /(?:actual|historical|customer) funds moved[^<]{0,80}\$25/i);
});

test("publishes the liquidity-gated DEX buying gateway and disclosures", async () => {
  const buyResponse = await fetchRoute("/buy");
  const buyHtml = await buyResponse.text();
  assert.match(buyHtml, /Verify the mint\. Check the route\./i);
  assert.match(buyHtml, /Read-only market check/i);
  assert.match(buyHtml, /No verified public route/i);
  assert.match(buyHtml, /official 50,000,000 PVTY supply is finalized/i);
  assert.match(buyHtml, /Buying PVTY can result in total loss/i);
  assert.match(buyHtml, /Jupiter|Raydium/i);

  const tokenResponse = await fetchRoute("/token");
  const tokenHtml = await tokenResponse.text();
  assert.match(tokenHtml, /Exactly 50,000,000 PVTY are finalized/i);
  assert.match(tokenHtml, /8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML/);
  assert.match(tokenHtml, /50,000,000/);

  const whitepaperResponse = await fetchRoute("/whitepaper");
  const whitepaperHtml = await whitepaperResponse.text();
  assert.match(`${buyHtml}${tokenHtml}${whitepaperHtml}`, /Jupiter/i);
  assert.doesNotMatch(`${buyHtml}${tokenHtml}${whitepaperHtml}`, /100 million/i);
});

test("renders the no-index owner console without exposing wallet secrets", async () => {
  const response = await fetchRoute("/owner/launch");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /PVTY mainnet mint verification/i);
  assert.match(html, /name=["']robots["'][^>]*content=["'][^"']*noindex/i);
  assert.match(html, /50,000,000/);
  assert.doesNotMatch(html, /seed phrase[^<]*(input|textarea)/i);
});

test("derives one canonical PVTY mint address from the owner, seed and token program", () => {
  const encoder = getAddressEncoder();
  const owner = encoder.encode(address("6bEMS52m1Ue4wb3feKx8b8hSnvijracVN2ad1tA5mpck"));
  const seed = new TextEncoder().encode("pactlayer-pact-v1");
  const tokenProgram = encoder.encode(address("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"));
  const input = new Uint8Array(owner.length + seed.length + tokenProgram.length);
  input.set(owner, 0);
  input.set(seed, owner.length);
  input.set(tokenProgram, owner.length + seed.length);
  const derived = getAddressDecoder().decode(createHash("sha256").update(input).digest());
  assert.equal(derived, "8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML");

  const ownerSigner = createNoopSigner(address("6bEMS52m1Ue4wb3feKx8b8hSnvijracVN2ad1tA5mpck"));
  const createInstruction = getCreateAccountWithSeedInstruction({
    payer: ownerSigner,
    newAccount: address(derived),
    baseAccount: ownerSigner,
    base: ownerSigner.address,
    seed: "pactlayer-pact-v1",
    amount: 1_461_600n,
    space: 82n,
    programAddress: TOKEN_PROGRAM_ADDRESS,
  });
  const parsedCreate = parseCreateAccountWithSeedInstruction(createInstruction);
  assert.equal(parsedCreate.accounts.newAccount.address, derived);
  assert.equal(parsedCreate.data.base, ownerSigner.address);
  assert.equal(parsedCreate.data.seed, "pactlayer-pact-v1");
  assert.equal(parsedCreate.data.programAddress, TOKEN_PROGRAM_ADDRESS);
  assert.equal(parsedCreate.data.space, 82n);

  const initializeInstruction = getInitializeMint2Instruction({
    mint: address(derived),
    decimals: 9,
    mintAuthority: ownerSigner.address,
    freezeAuthority: null,
  });
  const parsedInitialize = parseInitializeMint2Instruction(initializeInstruction);
  assert.equal(parsedInitialize.accounts.mint.address, derived);
  assert.equal(parsedInitialize.data.decimals, 9);
  assert.equal(parsedInitialize.data.mintAuthority, ownerSigner.address);
  assert.equal(parsedInitialize.data.freezeAuthority.__option, "None");

  const metadataData = getCreateMetadataAccountV3InstructionDataSerializer().serialize({
    data: {
      name: "PactVerity",
      symbol: "PVTY",
      uri: "https://pactverity.com/token/metadata.json?v=20260828",
      sellerFeeBasisPoints: 0,
      creators: null,
      collection: null,
      uses: null,
    },
    isMutable: true,
    collectionDetails: null,
  });
  assert.equal(metadataData[0], 33, "Metaplex CreateMetadataAccountV3 discriminator");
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
  assert.match(configSource, /canonicalMintSeed:\s*"pactlayer-pact-v1"/);
  assert.match(configSource, /canonicalMint:\s*"8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML"/);
  assert.match(ownerSource, /freezeAuthority:\s*null/);
  assert.match(ownerSource, /getCreateAccountWithSeedInstruction/);
  assert.match(ownerSource, /getAllocateWithSeedInstruction/);
  assert.match(ownerSource, /getAssignWithSeedInstruction/);
  assert.match(ownerSource, /getInitializeMint2Instruction/);
  assert.match(ownerSource, /amount:\s*TOTAL_SUPPLY_RAW/);
  assert.match(ownerSource, /authorityType:\s*AuthorityType\.MintTokens/);
  assert.match(ownerSource, /downloadRecoveryRecord\(prepared\)/);
  assert.doesNotMatch(ownerSource, /generateKeyPairSigner|async function importRecoveryAddress/);
  assert.match(ownerSource, /const existing = await inspectMint\(client, CANONICAL_MINT\)/);
  assert.match(ownerSource, /data\.state === AccountState\.Initialized/);
  assert.match(ownerSource, /!isSome\(data\.delegate\)/);
  assert.match(ownerSource, /!isSome\(data\.closeAuthority\)/);
  assert.match(ownerSource, /getLatestBlockhash/);
  assert.match(ownerSource, /getSignatureStatuses/);
  assert.match(ownerSource, /isBlockhashValid/);
  assert.match(ownerSource, /lastValidBlockHeight/);
  assert.match(ownerSource, /isRecoverablePrefundedSystemAccount/);
  assert.match(ownerSource, /Make metadata permanently immutable/);
  assert.match(ownerSource, /isMutable:\s*false/);
  assert.equal(packageJson.dependencies.react, "19.2.8");
  assert.equal(packageJson.dependencies["react-dom"], "19.2.8");
  assert.equal(packageJson.devDependencies["react-server-dom-webpack"], "19.2.8");
});

test("allows only the narrow recoverable prefunded System-account state", () => {
  const systemProgram = "11111111111111111111111111111111";
  assert.equal(
    isRecoverablePrefundedSystemAccount(
      { owner: systemProgram, space: 0n, executable: false },
      systemProgram,
    ),
    true,
  );
  assert.equal(
    isRecoverablePrefundedSystemAccount(
      { owner: systemProgram, space: 1n, executable: false },
      systemProgram,
    ),
    false,
  );
  assert.equal(
    isRecoverablePrefundedSystemAccount(
      { owner: systemProgram, space: 0n, executable: true },
      systemProgram,
    ),
    false,
  );
  assert.equal(
    isRecoverablePrefundedSystemAccount(
      { owner: TOKEN_PROGRAM_ADDRESS, space: 0n, executable: false },
      systemProgram,
    ),
    false,
  );
});

test("allows only bounded RPC methods needed by the owner mint ceremony", () => {
  assert.deepEqual(
    parseOwnerRpcEnvelope({
      jsonrpc: "2.0",
      id: 1,
      method: "getBalance",
      params: ["6bEMS52m1Ue4wb3feKx8b8hSnvijracVN2ad1tA5mpck", { commitment: "confirmed" }],
    }),
    {
      jsonrpc: "2.0",
      id: 1,
      method: "getBalance",
      params: ["6bEMS52m1Ue4wb3feKx8b8hSnvijracVN2ad1tA5mpck", { commitment: "confirmed" }],
    },
  );
  assert.throws(
    () => parseOwnerRpcEnvelope({ jsonrpc: "2.0", id: 2, method: "requestAirdrop", params: [] }),
    OwnerRpcInputError,
  );
  assert.throws(
    () => parseOwnerRpcEnvelope([{ jsonrpc: "2.0", id: 3, method: "getBalance", params: [] }]),
    OwnerRpcInputError,
  );
  assert.throws(
    () => parseOwnerRpcEnvelope({ jsonrpc: "2.0", id: 4, method: "sendTransaction", params: ["short"] }),
    OwnerRpcInputError,
  );
});

test("cryptographically permits only the exact signed PVTY mint ceremony", async () => {
  const valid = await makeSignedCeremony();
  await assert.doesNotReject(assertOwnerMintTransaction(valid.create, valid.spec));
  await assert.doesNotReject(assertOwnerMintTransaction(valid.finalise, valid.spec));
  await assert.doesNotReject(assertOwnerMintTransaction(valid.metadataUpdate, valid.spec));

  const immutableMetadata = await makeSignedCeremony({ metadataMutable: false });
  await assert.doesNotReject(assertOwnerMintTransaction(immutableMetadata.metadataUpdate, immutableMetadata.spec));

  const wrongBrand = await makeSignedCeremony({ updatedName: "Impostor Token" });
  await assert.rejects(
    assertOwnerMintTransaction(wrongBrand.metadataUpdate, wrongBrand.spec),
    OwnerRpcInputError,
  );

  const phantomGuarded = await makeSignedCeremony({ lighthouseMode: "valid" });
  await assert.doesNotReject(assertOwnerMintTransaction(phantomGuarded.create, phantomGuarded.spec));
  await assert.doesNotReject(assertOwnerMintTransaction(phantomGuarded.finalise, phantomGuarded.spec));

  const phantomMultiGuarded = await makeSignedCeremony({ lighthouseMode: "multi-valid" });
  await assert.doesNotReject(assertOwnerMintTransaction(phantomMultiGuarded.create, phantomMultiGuarded.spec));
  await assert.doesNotReject(assertOwnerMintTransaction(phantomMultiGuarded.finalise, phantomMultiGuarded.spec));

  const wrongMetadata = await makeSignedCeremony({ metadataUri: "https://attacker.invalid/token.json" });
  await assert.rejects(
    assertOwnerMintTransaction(wrongMetadata.create, wrongMetadata.spec),
    OwnerRpcInputError,
  );

  const wrongAmount = await makeSignedCeremony({ amount: 49_999_999_000_000_000n });
  await assert.rejects(
    assertOwnerMintTransaction(wrongAmount.finalise, wrongAmount.spec),
    OwnerRpcInputError,
  );

  for (const computeBudgetMode of [
    "none",
    "wrong-limit",
    "wrong-price",
    "reversed",
    "limit-only",
    "suffix",
  ]) {
    const alteredBudget = await makeSignedCeremony({ computeBudgetMode });
    await assert.rejects(
      assertOwnerMintTransaction(alteredBudget.create, alteredBudget.spec),
      OwnerRpcInputError,
      `${computeBudgetMode} compute-budget shape must be rejected`,
    );
  }

  for (const lighthouseMode of [
    "wrong-target",
    "wrong-discriminator",
    "wrong-account-count",
    "interleaved",
    "too-many",
    "trailing-data",
    "malformed-clock",
  ]) {
    const alteredGuard = await makeSignedCeremony({ lighthouseMode });
    await assert.rejects(
      assertOwnerMintTransaction(alteredGuard.create, alteredGuard.spec),
      OwnerRpcInputError,
      `${lighthouseMode} Lighthouse guard must be rejected`,
    );
  }

  const tamperedBytes = Uint8Array.from(atob(valid.create), (character) => character.charCodeAt(0));
  tamperedBytes[1] ^= 1;
  const tamperedSignature = btoa(String.fromCharCode(...tamperedBytes));
  await assert.rejects(
    assertOwnerMintTransaction(tamperedSignature, valid.spec),
    OwnerRpcInputError,
  );

  const trailingBytes = new Uint8Array(tamperedBytes.length + 1);
  const originalBytes = Uint8Array.from(atob(valid.create), (character) => character.charCodeAt(0));
  trailingBytes.set(originalBytes);
  trailingBytes[trailingBytes.length - 1] = 1;
  await assert.rejects(
    assertOwnerMintTransaction(btoa(String.fromCharCode(...trailingBytes)), valid.spec),
    OwnerRpcInputError,
  );
});

test("rejects cross-origin access to the owner Solana relay", async () => {
  const response = await fetchApi("/api/v1/solana-rpc", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "https://attacker.invalid",
      "sec-fetch-site": "cross-site",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getBalance", params: [] }),
  });
  assert.equal(response.status, 403);
  assert.match(response.headers.get("x-robots-tag") ?? "", /noindex/i);
  assert.match(await response.text(), /same-origin/i);
});

test("relays only validated same-origin PVTY RPC requests", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (url === "https://solana-rpc.publicnode.com") {
      const envelope = JSON.parse(String(init?.body));
      assert.equal(envelope.method, "getBalance");
      return Response.json({ jsonrpc: "2.0", id: envelope.id, result: { value: 995000000 } });
    }
    return originalFetch(input, init);
  };
  try {
    const response = await fetchApi("/api/v1/solana-rpc", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "http://localhost",
        "sec-fetch-site": "same-origin",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "getBalance",
        params: ["6bEMS52m1Ue4wb3feKx8b8hSnvijracVN2ad1tA5mpck", { commitment: "confirmed" }],
      }),
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { jsonrpc: "2.0", id: 1, result: { value: 995000000 } });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("serves discovery files and a custom 404", async () => {
  const robots = await fetchRoute("/robots.txt");
  assert.equal(robots.status, 200);
  const robotsText = await robots.text();
  assert.match(robotsText, /Disallow: \/owner\//i);
  assert.match(robotsText, /Sitemap: https:\/\/pactverity\.com\/sitemap\.xml/i);

  const sitemap = await fetchRoute("/sitemap.xml");
  assert.equal(sitemap.status, 200);
  const sitemapText = await sitemap.text();
  assert.match(sitemapText, /<loc>https:\/\/pactverity\.com\/whitepaper<\/loc>/i);
  assert.match(sitemapText, /<loc>https:\/\/pactverity\.com\/proof-engine<\/loc>/i);
  assert.match(sitemapText, /<loc>https:\/\/pactverity\.com\/technology<\/loc>/i);
  assert.match(sitemapText, /<loc>https:\/\/pactverity\.com\/insights\/ai-agent-audit-trail<\/loc>/i);
  assert.match(sitemapText, /<loc>https:\/\/pactverity\.com\/partners<\/loc>/i);
  assert.match(sitemapText, /<loc>https:\/\/pactverity\.com\/insights\/ai-agent-evidence-benchmark-2026<\/loc>/i);

  const missing = await fetchRoute("/this-route-does-not-exist");
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /This path did not settle/i);
});

test("publishes mint-scoped Phantom token shortcuts and approved social links", async () => {
  const [metadataSource, shortcutsSource] = await Promise.all([
    readFile(new URL("../public/token/metadata.json", import.meta.url), "utf8"),
    readFile(new URL("../public/shortcuts.json", import.meta.url), "utf8"),
  ]);
  const metadata = JSON.parse(metadataSource);
  const shortcuts = JSON.parse(shortcutsSource);
  assert.equal(metadata.external_url, "https://pactverity.com");
  assert.equal(metadata.links.twitter, undefined);
  assert.equal(metadata.links.facebook, undefined);
  assert.equal(metadata.links.telegram, "https://t.me/PactVerityCommunity");
  assert.equal(shortcuts.version, 2);
  assert.equal(shortcuts.shortcuts.length, 4);
  assert.ok(shortcuts.shortcuts.every((item) => item.type === "fungible"));
  assert.ok(shortcuts.shortcuts.every((item) => item.prefersExternalTarget === true));
  assert.ok(shortcuts.shortcuts.every((item) => item.platform === "all"));
  assert.ok(shortcuts.shortcuts.every((item) => (
    item.limitToTokenAddresses.length === 1
    && item.limitToTokenAddresses[0] === "8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML"
  )));
  assert.deepEqual(shortcuts.shortcuts.map((item) => item.uri), [
    "https://www.reddit.com/user/PactVerityHQ/",
    "https://github.com/PactVerityHQ",
    "https://www.youtube.com/@PactVerityHQ",
    "https://t.me/PactVerityCommunity",
  ]);
});

test("publishes the evidence-gated public Proof Programme and working documents", async () => {
  const programme = await fetchRoute("/proof-programme");
  assert.equal(programme.status, 200);
  const html = await programme.text();
  assert.match(html, /Four milestones\. No credibility by announcement\./);
  assert.match(html, /0 \/ 3 verified/);
  assert.match(html, /No verified customers or revenue claimed/);
  const documents = await Promise.all([
    "pactverity-independent-review-scope-v0.1.md",
    "pactverity-flagship-pilot-v0.1.md",
    "pactverity-investor-data-room-index-v0.1.md",
    "pactverity-solana-grant-draft-v0.1.md",
  ].map((name) => readFile(new URL(`../public/media/${name}`, import.meta.url), "utf8")));
  assert.match(documents[0], /no audit claimed/i);
  assert.match(documents[1], /no flagship pilot or customer claimed/i);
  assert.match(documents[2], /ultimate-beneficial-owner identities/i);
  assert.match(documents[3], /not submitted, endorsed, selected or funded/i);
});

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

test("publishes one complete implemented PVTY allocation policy", async () => {
  const manifest = JSON.parse(await readFile(new URL("public/token/pvty-allocation-v1.json", root), "utf8"));

  assert.equal(manifest.schema, "pactverity.token-allocation.v1");
  assert.equal(manifest.mint, "8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML");
  assert.equal(manifest.totalSupplyPvty, "50000000");
  assert.equal(manifest.circulatingSupplyPvty, "5000000");
  assert.equal(manifest.nonCirculatingSupplyPvty, "45000000");
  assert.equal(manifest.implementationStatus, "implemented");
  assert.equal(manifest.categories.reduce((sum, row) => sum + Number(row.sharePercent), 0), 100);
  assert.equal(manifest.categories.reduce((sum, row) => sum + BigInt(row.tokensPvty), 0n), 50_000_000n);
  assert.ok(manifest.categories.every((row) => row.status !== "pending"));
  assert.ok(manifest.categories.filter((row) => row.id !== "founder").every((row) => row.walletAddress && row.transferSignature));

  const founder = manifest.categories.find((row) => row.id === "founder");
  assert.equal(founder.tokensPvty, "6250000");
  assert.equal(founder.release.cliffMonths, 12);
  assert.equal(founder.release.vestingMonths, 36);
  assert.equal(founder.release.launchUnlockPvty, "0");
  assert.equal(founder.release.cancelable, false);
  assert.ok(founder.release.vestingContractAddress);
  assert.ok(founder.release.fundingSignature);
});

test("keeps every published Solana source digest reproducible", async () => {
  const manifest = JSON.parse(await readFile(new URL("public/solana-source/v0.1/manifest.json", root), "utf8"));

  for (const program of manifest.programs) {
    for (const [file, expected] of Object.entries(program.source)) {
      const bytes = await readFile(new URL(`public/solana-source/v0.1/${program.name}/${file}`, root));
      const actual = createHash("sha256").update(bytes).digest("hex");
      assert.equal(actual, expected, `${program.name}/${file}`);
    }
  }
});

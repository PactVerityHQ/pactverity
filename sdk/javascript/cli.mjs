#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import { PactVerityClient } from "./index.mjs";

function usage() {
  return `PactVerity Receipt CLI

Usage:
  pactverity health
  pactverity create <input.json>
  pactverity verify <receipt.json>
  pactverity publish <receipt.json>
  pactverity public <sha256-digest>

Set PACTVERITY_BASE_URL to use a non-default compatible endpoint.`;
}

async function readJson(path) {
  if (!path) throw new Error("A JSON file path is required.");
  return JSON.parse(await readFile(path, "utf8"));
}

async function main() {
  const [command, argument] = process.argv.slice(2);
  if (!command || command === "help" || command === "--help" || command === "-h") {
    process.stdout.write(`${usage()}\n`);
    return;
  }

  const client = new PactVerityClient({ baseUrl: process.env.PACTVERITY_BASE_URL });
  let result;
  if (command === "health") result = await client.health();
  else if (command === "create") result = await client.createReceipt(await readJson(argument));
  else if (command === "verify") result = await client.verifyReceipt(await readJson(argument));
  else if (command === "publish") result = await client.publishReceipt(await readJson(argument));
  else if (command === "public") result = await client.getPublicReceipt(argument ?? "");
  else throw new Error(`Unknown command: ${command}\n\n${usage()}`);

  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});

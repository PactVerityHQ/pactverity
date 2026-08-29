import { readFile } from "node:fs/promises";
import process from "node:process";

const receiptPath = process.env.PACTVERITY_RECEIPT_PATH;
const baseUrl = (process.env.PACTVERITY_BASE_URL || "https://pactverity.com").replace(/\/$/, "");
if (!receiptPath) throw new Error("receipt-path input is required.");

const receipt = JSON.parse(await readFile(receiptPath, "utf8"));
const response = await fetch(`${baseUrl}/api/v1/receipts/verify`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify(receipt),
});
const body = await response.json();
if (!response.ok || !body.valid) {
  process.stderr.write(`${JSON.stringify(body, null, 2)}\n`);
  process.exit(1);
}
process.stdout.write(`${JSON.stringify(body, null, 2)}\n`);

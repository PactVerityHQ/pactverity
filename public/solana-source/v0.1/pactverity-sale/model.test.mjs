import assert from "node:assert/strict";
import test from "node:test";

const PVTY = 1_000_000_000n;
const SOL = 1_000_000_000n;
const U64_MAX = (1n << 64n) - 1n;
const TOTAL_SUPPLY = 50_000_000n * PVTY;
const DEFAULT_CANARY = 1_000_000n * PVTY;
const MAX_INVENTORY = 2_500_000n * PVTY;

function checkedU64(value) {
  if (value < 0n || value > U64_MAX) throw new Error("ArithmeticOverflow");
  return value;
}

class SaleModel {
  constructor({ inventoryCap, perWalletCap, now = 1_000, start = 2_000, end = 10_000 }) {
    if (start <= now) throw new Error("StartMustBeFuture");
    if (end <= start) throw new Error("InvalidTimeWindow");
    if (end - start < 3_600) throw new Error("SaleDurationTooShort");
    if (end - start > 90 * 24 * 3_600) throw new Error("SaleDurationTooLong");
    if (inventoryCap <= 0n || inventoryCap > MAX_INVENTORY) {
      throw new Error("InvalidInventoryCap");
    }
    if (perWalletCap <= 0n || perWalletCap > inventoryCap) {
      throw new Error("InvalidWalletCap");
    }

    this.inventoryCap = inventoryCap;
    this.perWalletCap = perWalletCap;
    this.start = start;
    this.end = end;
    this.rate = 0n;
    this.vault = 0n;
    this.totalSold = 0n;
    this.treasuryLamports = 0n;
    this.activated = false;
    this.paused = true;
    this.buyers = new Map();
  }

  fund(amount) {
    if (this.activated) throw new Error("AlreadyActivated");
    if (amount <= 0n) throw new Error("InvalidAmount");
    const next = checkedU64(this.vault + amount);
    if (next > this.inventoryCap) throw new Error("InventoryCapExceeded");
    this.vault = next;
  }

  activate(rate, now) {
    if (this.activated) throw new Error("AlreadyActivated");
    if (now >= this.end) throw new Error("SaleEnded");
    if (rate <= 0n || rate > this.inventoryCap) throw new Error("InvalidPrice");
    if (this.vault < this.inventoryCap) throw new Error("SaleNotFullyFunded");
    this.rate = rate;
    this.activated = true;
    this.paused = false;
  }

  setPaused(paused) {
    if (!this.activated && !paused) throw new Error("NotActivated");
    if (paused === this.paused) throw new Error("PauseStateUnchanged");
    this.paused = paused;
  }

  quote(lamports) {
    if (lamports <= 0n) throw new Error("InvalidAmount");
    if (this.rate <= 0n) throw new Error("InvalidPrice");
    return checkedU64(lamports * this.rate);
  }

  buy({ buyer, lamports, minOut, now }) {
    if (!this.activated) throw new Error("NotActivated");
    if (this.paused) throw new Error("SalePaused");
    if (now < this.start) throw new Error("SaleNotStarted");
    if (now >= this.end) throw new Error("SaleEnded");
    if (minOut <= 0n) throw new Error("InvalidMinimumOutput");

    // Every check is deliberately completed before the simulated asset moves.
    const output = this.quote(lamports);
    if (output < minOut) throw new Error("SlippageExceeded");
    const nextTotal = checkedU64(this.totalSold + output);
    if (nextTotal > this.inventoryCap) throw new Error("TotalCapExceeded");
    if (this.vault < output) throw new Error("InsufficientInventory");
    const priorBuyer = this.buyers.get(buyer) ?? { tokens: 0n, lamports: 0n };
    const nextBuyerTokens = checkedU64(priorBuyer.tokens + output);
    if (nextBuyerTokens > this.perWalletCap) throw new Error("WalletCapExceeded");
    const nextTreasury = checkedU64(this.treasuryLamports + lamports);
    const nextBuyerLamports = checkedU64(priorBuyer.lamports + lamports);

    this.treasuryLamports = nextTreasury;
    this.vault -= output;
    this.totalSold = nextTotal;
    this.buyers.set(buyer, { tokens: nextBuyerTokens, lamports: nextBuyerLamports });
    return output;
  }

  withdrawUnsold(now) {
    if (now < this.end) throw new Error("SaleNotEnded");
    if (this.vault === 0n) throw new Error("NothingToWithdraw");
    const amount = this.vault;
    this.vault = 0n;
    return amount;
  }
}

function canary(overrides = {}) {
  return new SaleModel({
    inventoryCap: DEFAULT_CANARY,
    perWalletCap: 10_000n * PVTY,
    ...overrides,
  });
}

function activeCanary(rate = 15_000n) {
  const sale = canary();
  sale.fund(DEFAULT_CANARY);
  sale.activate(rate, 1_500);
  return sale;
}

test("supply and proposed canary constants are exact", () => {
  assert.equal(TOTAL_SUPPLY, 50_000_000_000_000_000n);
  assert.equal(DEFAULT_CANARY, TOTAL_SUPPLY / 50n);
  assert.equal(MAX_INVENTORY, TOTAL_SUPPLY / 20n);
});

test("inventory is configurable up to the 2.5M PVTY hard ceiling", () => {
  assert.equal(canary().inventoryCap, DEFAULT_CANARY);
  assert.equal(canary({ inventoryCap: MAX_INVENTORY }).inventoryCap, MAX_INVENTORY);
  assert.throws(
    () => canary({ inventoryCap: MAX_INVENTORY + 1n }),
    /InvalidInventoryCap/,
  );
});

test("rejects invalid time windows and wallet caps", () => {
  assert.throws(() => canary({ start: 1_000 }), /StartMustBeFuture/);
  assert.throws(() => canary({ end: 5_000 }), /SaleDurationTooShort/);
  assert.throws(() => canary({ perWalletCap: DEFAULT_CANARY + 1n }), /InvalidWalletCap/);
});

test("activation requires fully funded inventory", () => {
  const sale = canary();
  sale.fund(DEFAULT_CANARY - 1n);
  assert.throws(() => sale.activate(15_000n, 1_500), /SaleNotFullyFunded/);
  sale.fund(1n);
  sale.activate(15_000n, 1_500);
  assert.equal(sale.activated, true);
  assert.equal(sale.paused, false);
});

test("permissionless excess vault deposits do not raise the sale cap", () => {
  const sale = canary({ perWalletCap: DEFAULT_CANARY });
  sale.fund(DEFAULT_CANARY);
  sale.vault += 50n * PVTY; // Models a direct SPL transfer, outside fund_sale.
  sale.activate(1_000_000n, 1_500);
  sale.buy({ buyer: "A", lamports: SOL, minOut: DEFAULT_CANARY, now: 2_000 });
  assert.equal(sale.totalSold, DEFAULT_CANARY);
  assert.equal(sale.vault, 50n * PVTY);
  assert.throws(
    () => sale.buy({ buyer: "B", lamports: 1n, minOut: 1n, now: 2_001 }),
    /TotalCapExceeded/,
  );
});

test("funding cannot exceed its configured cap or continue after activation", () => {
  const sale = activeCanary();
  assert.throws(() => sale.fund(1n), /AlreadyActivated/);
  const unfunded = canary();
  assert.throws(() => unfunded.fund(DEFAULT_CANARY + 1n), /InventoryCapExceeded/);
});

test("rate is committed at activation and one SOL receives that exact base-unit rate", () => {
  const rate = 15_000n;
  const sale = activeCanary(rate);
  assert.equal(sale.rate, rate);
  assert.equal(sale.quote(SOL), 15_000n * PVTY);
  assert.throws(() => sale.activate(20_000n, 1_600), /AlreadyActivated/);
});

test("integer rate maps each lamport to an exact number of PVTY base units", () => {
  const sale = activeCanary(1n);
  assert.equal(sale.quote(1n), 1n);
  assert.equal(sale.quote(SOL), PVTY);
});

test("buy is rejected before start and at the end boundary", () => {
  const sale = activeCanary();
  assert.throws(
    () => sale.buy({ buyer: "A", lamports: SOL, minOut: 1n, now: 1_999 }),
    /SaleNotStarted/,
  );
  assert.throws(
    () => sale.buy({ buyer: "A", lamports: SOL, minOut: 1n, now: 10_000 }),
    /SaleEnded/,
  );
});

test("happy path moves exact SOL and PVTY atomically in model", () => {
  const sale = activeCanary();
  const halfSol = SOL / 2n;
  const out = sale.buy({ buyer: "A", lamports: halfSol, minOut: 7_500n * PVTY, now: 2_000 });
  assert.equal(out, 7_500n * PVTY);
  assert.equal(sale.treasuryLamports, halfSol);
  assert.equal(sale.vault, DEFAULT_CANARY - out);
  assert.deepEqual(sale.buyers.get("A"), { tokens: out, lamports: halfSol });
});

test("slippage failure leaves every tracked balance unchanged", () => {
  const sale = activeCanary();
  const before = {
    treasury: sale.treasuryLamports,
    vault: sale.vault,
    sold: sale.totalSold,
    buyers: sale.buyers.size,
  };
  assert.throws(
    () => sale.buy({ buyer: "A", lamports: SOL, minOut: 15_001n * PVTY, now: 2_000 }),
    /SlippageExceeded/,
  );
  assert.deepEqual(
    { treasury: sale.treasuryLamports, vault: sale.vault, sold: sale.totalSold, buyers: sale.buyers.size },
    before,
  );
});

test("per-wallet cap persists across transactions but not across wallets", () => {
  const sale = activeCanary(5_000n);
  sale.buy({ buyer: "A", lamports: SOL, minOut: 5_000n * PVTY, now: 2_000 });
  sale.buy({ buyer: "A", lamports: SOL, minOut: 5_000n * PVTY, now: 2_001 });
  assert.throws(
    () => sale.buy({ buyer: "A", lamports: 1n, minOut: 1n, now: 2_002 }),
    /WalletCapExceeded/,
  );
  assert.doesNotThrow(() =>
    sale.buy({ buyer: "B", lamports: SOL, minOut: 5_000n * PVTY, now: 2_002 }),
  );
});

test("total inventory cap cannot be oversold", () => {
  const sale = canary({ perWalletCap: DEFAULT_CANARY });
  sale.fund(DEFAULT_CANARY);
  sale.activate(1_000_000n, 1_500);
  sale.buy({ buyer: "A", lamports: SOL, minOut: DEFAULT_CANARY, now: 2_000 });
  assert.equal(sale.vault, 0n);
  assert.throws(
    () => sale.buy({ buyer: "B", lamports: 1n, minOut: 1n, now: 2_001 }),
    /TotalCapExceeded/,
  );
});

test("pause circuit breaker blocks buys and can be released", () => {
  const sale = activeCanary();
  sale.setPaused(true);
  assert.throws(
    () => sale.buy({ buyer: "A", lamports: SOL, minOut: 1n, now: 2_000 }),
    /SalePaused/,
  );
  sale.setPaused(false);
  assert.doesNotThrow(() =>
    sale.buy({ buyer: "A", lamports: 1_000_000n, minOut: 1n, now: 2_001 }),
  );
});

test("unsold inventory is locked until end and then recoverable", () => {
  const sale = activeCanary();
  assert.throws(() => sale.withdrawUnsold(9_999), /SaleNotEnded/);
  assert.equal(sale.withdrawUnsold(10_000), DEFAULT_CANARY);
  assert.throws(() => sale.withdrawUnsold(10_001), /NothingToWithdraw/);
});

test("u64 accounting overflow is rejected before mutation", () => {
  const sale = activeCanary(1n);
  sale.treasuryLamports = U64_MAX;
  assert.throws(
    () => sale.buy({ buyer: "A", lamports: SOL, minOut: 1n, now: 2_000 }),
    /ArithmeticOverflow/,
  );
  assert.equal(sale.vault, DEFAULT_CANARY);
  assert.equal(sale.totalSold, 0n);
});

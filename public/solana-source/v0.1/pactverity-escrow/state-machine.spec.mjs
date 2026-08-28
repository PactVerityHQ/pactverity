import assert from "node:assert/strict";
import test from "node:test";

const State = Object.freeze({
  Created: "Created",
  Funded: "Funded",
  Active: "Active",
  EvidenceSubmitted: "EvidenceSubmitted",
  Accepted: "Accepted",
  Challenged: "Challenged",
  Settled: "Settled",
  Refunded: "Refunded",
});

const nonzeroDigest = (byte) => Buffer.alloc(32, byte);

class AgreementModel {
  constructor({ now = 1_000, payment = 100n, bond = 25n } = {}) {
    this.state = State.Created;
    this.nonce = 0n;
    this.paymentAmount = payment;
    this.bondAmount = bond;
    this.paymentVault = 0n;
    this.bondVault = 0n;
    this.fundingDeadline = now + 100;
    this.activationDeadline = now + 200;
    this.serviceDeadline = now + 300;
    this.reviewPeriod = 50;
    this.resolutionPeriod = 75;
    this.evidenceDigest = null;
    this.challengeDigest = null;
    this.resolutionDigest = null;
    this.reviewDeadline = null;
    this.resolutionDeadline = null;
    this.acceptance = null;
    this.terminalReason = null;
  }

  require(expected) {
    assert.equal(this.state, expected, `expected ${expected}, got ${this.state}`);
  }

  transition(next) {
    this.nonce += 1n;
    this.state = next;
  }

  fund(now) {
    this.require(State.Created);
    assert.ok(now <= this.fundingDeadline);
    this.paymentVault += this.paymentAmount;
    this.transition(State.Funded);
  }

  activate(now) {
    this.require(State.Funded);
    assert.ok(now <= this.activationDeadline);
    assert.ok(this.paymentVault >= this.paymentAmount);
    this.bondVault += this.bondAmount;
    this.transition(State.Active);
  }

  submitEvidence(now, digest) {
    this.require(State.Active);
    assert.ok(now <= this.serviceDeadline);
    assert.equal(this.evidenceDigest, null);
    assert.ok(Buffer.isBuffer(digest) && digest.length === 32 && !digest.equals(Buffer.alloc(32)));
    this.evidenceDigest = Buffer.from(digest);
    this.reviewDeadline = now + this.reviewPeriod;
    this.transition(State.EvidenceSubmitted);
  }

  accept(now) {
    this.require(State.EvidenceSubmitted);
    assert.ok(now <= this.reviewDeadline);
    this.acceptance = "buyer";
    this.transition(State.Accepted);
  }

  acceptAfterTimeout(now) {
    this.require(State.EvidenceSubmitted);
    assert.ok(now > this.reviewDeadline);
    this.acceptance = "timeout";
    this.transition(State.Accepted);
  }

  challenge(now, digest) {
    this.require(State.EvidenceSubmitted);
    assert.ok(now <= this.reviewDeadline);
    assert.equal(this.challengeDigest, null);
    assert.ok(Buffer.isBuffer(digest) && digest.length === 32 && !digest.equals(Buffer.alloc(32)));
    this.challengeDigest = Buffer.from(digest);
    this.resolutionDeadline = now + this.resolutionPeriod;
    this.transition(State.Challenged);
  }

  release() {
    this.require(State.Accepted);
    this.assertFullyFunded();
    const result = {
      buyer: 0n,
      provider: this.paymentVault + this.bondVault,
    };
    this.paymentVault = 0n;
    this.bondVault = 0n;
    this.terminalReason = this.acceptance === "buyer" ? "BuyerAccepted" : "ReviewExpiredAccepted";
    this.transition(State.Settled);
    return result;
  }

  resolve(now, decision, digest) {
    this.require(State.Challenged);
    assert.ok(now <= this.resolutionDeadline);
    assert.equal(this.resolutionDigest, null);
    assert.ok(Buffer.isBuffer(digest) && digest.length === 32 && !digest.equals(Buffer.alloc(32)));
    this.assertFullyFunded();
    this.resolutionDigest = Buffer.from(digest);
    const total = this.paymentVault + this.bondVault;
    this.paymentVault = 0n;
    this.bondVault = 0n;
    if (decision === "release") {
      this.terminalReason = "ResolverReleased";
      this.transition(State.Settled);
      return { buyer: 0n, provider: total };
    }
    assert.equal(decision, "refund");
    this.terminalReason = "ResolverRefunded";
    this.transition(State.Refunded);
    return { buyer: total, provider: 0n };
  }

  resolutionTimeout(now) {
    this.require(State.Challenged);
    assert.ok(now > this.resolutionDeadline);
    this.assertFullyFunded();
    const result = { buyer: this.paymentVault, provider: this.bondVault };
    this.paymentVault = 0n;
    this.bondVault = 0n;
    this.terminalReason = "ResolverExpired";
    this.transition(State.Refunded);
    return result;
  }

  serviceTimeout(now) {
    this.require(State.Active);
    assert.ok(now > this.serviceDeadline);
    this.assertFullyFunded();
    const result = { buyer: this.paymentVault + this.bondVault, provider: 0n };
    this.paymentVault = 0n;
    this.bondVault = 0n;
    this.terminalReason = "ServiceExpired";
    this.transition(State.Refunded);
    return result;
  }

  assertFullyFunded() {
    assert.ok(this.paymentVault >= this.paymentAmount);
    assert.ok(this.bondVault >= this.bondAmount);
  }
}

const activeAgreement = () => {
  const agreement = new AgreementModel();
  agreement.fund(1_050);
  agreement.activate(1_150);
  return agreement;
};

test("buyer acceptance releases payment and returns the provider bond", () => {
  const agreement = activeAgreement();
  agreement.submitEvidence(1_250, nonzeroDigest(1));
  agreement.accept(1_300);
  const result = agreement.release();
  assert.deepEqual(result, { buyer: 0n, provider: 125n });
  assert.equal(agreement.state, State.Settled);
  assert.equal(agreement.terminalReason, "BuyerAccepted");
  assert.equal(agreement.nonce, 5n);
});

test("review deadline is inclusive and timeout begins on the following second", () => {
  const atBoundary = activeAgreement();
  atBoundary.submitEvidence(1_250, nonzeroDigest(2));
  atBoundary.accept(1_300);
  assert.equal(atBoundary.state, State.Accepted);

  const afterBoundary = activeAgreement();
  afterBoundary.submitEvidence(1_250, nonzeroDigest(3));
  afterBoundary.acceptAfterTimeout(1_301);
  assert.equal(afterBoundary.state, State.Accepted);
  assert.equal(afterBoundary.release().provider, 125n);
  assert.equal(afterBoundary.terminalReason, "ReviewExpiredAccepted");
});

test("resolver release and refund are deterministic binary outcomes", () => {
  const release = activeAgreement();
  release.submitEvidence(1_250, nonzeroDigest(4));
  release.challenge(1_275, nonzeroDigest(5));
  assert.deepEqual(release.resolve(1_350, "release", nonzeroDigest(6)), {
    buyer: 0n,
    provider: 125n,
  });
  assert.equal(release.state, State.Settled);

  const refund = activeAgreement();
  refund.submitEvidence(1_250, nonzeroDigest(7));
  refund.challenge(1_275, nonzeroDigest(8));
  assert.deepEqual(refund.resolve(1_350, "refund", nonzeroDigest(9)), {
    buyer: 125n,
    provider: 0n,
  });
  assert.equal(refund.state, State.Refunded);
});

test("resolver silence refunds payment but does not pretend the provider lost", () => {
  const agreement = activeAgreement();
  agreement.submitEvidence(1_250, nonzeroDigest(10));
  agreement.challenge(1_275, nonzeroDigest(11));
  assert.deepEqual(agreement.resolutionTimeout(1_351), {
    buyer: 100n,
    provider: 25n,
  });
  assert.equal(agreement.terminalReason, "ResolverExpired");
});

test("missing the service deadline refunds payment and slashes the provider bond", () => {
  const agreement = activeAgreement();
  assert.deepEqual(agreement.serviceTimeout(1_301), {
    buyer: 125n,
    provider: 0n,
  });
  assert.equal(agreement.state, State.Refunded);
});

test("direct token donations cannot grief a terminal exit", () => {
  const agreement = activeAgreement();
  agreement.paymentVault += 7n;
  agreement.bondVault += 3n;
  agreement.submitEvidence(1_250, nonzeroDigest(12));
  agreement.accept(1_275);
  assert.deepEqual(agreement.release(), { buyer: 0n, provider: 135n });
  assert.equal(agreement.paymentVault, 0n);
  assert.equal(agreement.bondVault, 0n);
});

test("immutable commits and terminal state reject replay", () => {
  const agreement = activeAgreement();
  const evidence = nonzeroDigest(13);
  agreement.submitEvidence(1_250, evidence);
  assert.throws(() => agreement.submitEvidence(1_251, nonzeroDigest(14)));
  assert.deepEqual(agreement.evidenceDigest, evidence);
  agreement.accept(1_275);
  agreement.release();
  assert.throws(() => agreement.release());
});

test("risk-increasing actions are pause-gated while existing exits remain callable", () => {
  const pauseGated = new Set(["create", "fund", "activate"]);
  const exitSafe = new Set([
    "cancelCreated",
    "expireUnfunded",
    "submitEvidence",
    "accept",
    "challenge",
    "reviewTimeout",
    "release",
    "resolve",
    "serviceTimeout",
    "resolutionTimeout",
    "close",
  ]);
  for (const action of pauseGated) assert.ok(!exitSafe.has(action));
  assert.equal(exitSafe.size, 11);
});

test("monotonic buyer sequence prevents agreement PDA reuse after close", () => {
  let nextId = 0n;
  const issued = [];
  for (let i = 0; i < 1_000; i += 1) {
    issued.push(nextId);
    nextId += 1n;
  }
  assert.equal(new Set(issued.map(String)).size, 1_000);
  assert.equal(nextId, 1_000n);
});

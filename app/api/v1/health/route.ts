import { ENGINE_VERSION, RECEIPT_SCHEMA, createReceiptFromUnknown, verifyReceipt } from "../../../../lib/proof-engine";
import { SIMULATOR_VERSION, runProtocolSimulation } from "../../../../lib/protocol-simulator";
import { apiJson, apiOptions } from "../../../../lib/api-response";

export async function GET() {
  try {
    const outputHash = "0".repeat(64);
    const receipt = await createReceiptFromUnknown({
      agreementId: "health-self-test-v1",
      serviceName: "PactVerity known-answer test",
      providerReference: "pactverity.health",
      buyerReference: "public-health-endpoint",
      issuedAt: "2026-08-04T00:00:00.000Z",
      criteria: { maxLatencyMs: 100, minUptimeBps: 9900, maxFreshnessSeconds: 60, expectedOutputSha256: outputHash },
      evidence: { measuredLatencyMs: 42, uptimeBps: 9999, freshnessSeconds: 10, observedOutputSha256: outputHash, observedAt: "2026-08-04T00:00:00.000Z" },
    });
    const verification = await verifyReceipt(receipt);
    const simulation = await runProtocolSimulation({ agreementCount: 1_000, averageNotionalUsdCents: 10_000, seed: "PVTY-HEALTH-V1" });
    const checksPassed = receipt.checks.filter((check) => check.status === "pass").length;
    const healthy = verification.valid && checksPassed === 4 && simulation.checksEvaluated === "4000";
    return apiJson({
      schema: "pactverity.health.v1",
      status: healthy ? "operational" : "degraded",
      service: "PactVerity Technology Layer",
      apiVersion: "v1",
      engineVersion: ENGINE_VERSION,
      simulatorVersion: SIMULATOR_VERSION,
      receiptSchema: RECEIPT_SCHEMA,
      checkedAt: new Date().toISOString(),
      selfTest: {
        status: healthy ? "pass" : "fail",
        receiptChecksPassed: checksPassed,
        receiptVerification: verification.valid ? "pass" : "fail",
        simulationChecksEvaluated: simulation.checksEvaluated,
        receiptHash: receipt.payloadHash,
        simulationHash: simulation.scenarioHash,
      },
      capabilities: {
        browserProofEngine: true,
        createReceipts: true,
        verifyReceipts: true,
        verifySolanaMessageSignatures: true,
        deterministicScaleSimulation: true,
        movesFunds: false,
        onChainSettlement: false,
        onSiteCustodialPurchase: false,
        independentDexRouteGateway: true,
      },
      deployment: {
        solanaAuditCandidate: {
          status: "local_validation_passed",
          manifest: "/solana-source/v0.1/manifest.json",
          independentAudit: "pending",
          devnet: "not_deployed",
          mainnetPrograms: "not_deployed",
        },
        solanaSettlement: "not_deployed",
        pvtyMint: "finalized_fixed_supply",
        pvtyCanonicalMint: "8a9P2My6dUhKYJacztYv6bSjKJ1XZwTYY3qz5VwgcGML",
        mintAndFreezeAuthorities: "removed",
        ownerMintSigning: "permanently_disabled",
        metadataMigrationSigning: "owner_only",
        primarySale: "not_offered",
        dexMarketGateway: "live_with_route_detection",
      },
      custody: "none",
      actualFundsMovedUsd: "0.00",
      statement: "Current known-answer self-test, not an uptime history or SLA. No customer activity, adoption or transaction volume is claimed.",
    }, healthy ? 200 : 503, "public, max-age=30");
  } catch {
    return apiJson({
      schema: "pactverity.health.v1",
      status: "unavailable",
      service: "PactVerity Technology Layer",
      statement: "Known-answer self-test did not complete.",
    }, 503, "no-store");
  }
}

export function OPTIONS() {
  return apiOptions();
}

from datetime import datetime, timezone
import json
import time

from pactverity import PactVerityClient

client = PactVerityClient()
issued_at = datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")
receipt_input = {
    "agreementId": f"reference-python-{int(time.time() * 1000)}",
    "serviceName": "Reference API availability check",
    "providerReference": "public-reference-example",
    "issuedAt": issued_at,
    "criteria": {"maxLatencyMs": 900, "minUptimeBps": 9950, "maxFreshnessSeconds": 120, "expectedOutputSha256": ""},
    "evidence": {"measuredLatencyMs": 642, "uptimeBps": 9988, "freshnessSeconds": 42, "observedOutputSha256": "", "observedAt": issued_at},
}

created = client.create_receipt(receipt_input)
verified = client.verify_receipt(created["receipt"])
print(json.dumps({"payloadHash": created["receipt"]["payloadHash"], "outcome": created["receipt"]["outcome"], "verified": verified}, indent=2))

# PactVerity JavaScript SDK

A zero-dependency ESM client and CLI for the public PactVerity Receipt API beta. Version 0.1.0 is release-ready in the public repository; registry publication remains separately verifiable and must not be inferred from this source tree.

```js
import { PactVerityClient } from "@pactverity/sdk";

const client = new PactVerityClient();
const created = await client.createReceipt(input);
const verified = await client.verifyReceipt(created.receipt);
```

Methods: `health()`, `createReceipt(input)`, `verifyReceipt(receipt)`, `publishReceipt(receipt)`, and `getPublicReceipt(digest)`. Configure a different endpoint with `new PactVerityClient({ baseUrl, timeoutMs })`.

CLI usage from this checkout:

```bash
node sdk/javascript/cli.mjs health
node sdk/javascript/cli.mjs create examples/receipt-input.json
node sdk/javascript/cli.mjs verify pactverity-receipt.json
node sdk/javascript/cli.mjs public <sha256-digest>
```

The API evaluates caller-supplied evidence deterministically. A valid receipt does not establish that the measurements were independently observed or true.

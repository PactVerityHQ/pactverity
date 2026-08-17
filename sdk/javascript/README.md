# PactVerity JavaScript reference SDK preview

A zero-dependency ESM client for the public PactVerity Receipt API beta. It is source-available for evaluation and reference integration work; it is not published to npm and is not represented as a production-hardened package.

```js
import { PactVerityClient } from "./sdk/javascript/index.mjs";

const client = new PactVerityClient();
const created = await client.createReceipt(input);
const verified = await client.verifyReceipt(created.receipt);
```

Methods: `health()`, `createReceipt(input)`, and `verifyReceipt(receipt)`. Configure a different endpoint with `new PactVerityClient({ baseUrl, timeoutMs })`.

The API evaluates caller-supplied evidence deterministically. A valid receipt does not establish that the measurements were independently observed or true.

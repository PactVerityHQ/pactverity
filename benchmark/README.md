# PactVerity AI Agent Evidence Benchmark v0.1

Three transparent known-answer scenarios for the operational Receipt API beta. They test deterministic receipt creation and verification—not whether the caller-supplied measurements are historically complete or true.

```bash
node benchmark/run.mjs
node benchmark/run.mjs --execute
```

The first command is a dry run. `--execute` submits three clearly labelled test receipts to `https://pactverity.com`; set `PACTVERITY_BASE_URL` to use another deployment.

## Public submission requirements

1. Fork or clone this repository and preserve the original scenario IDs.
2. Publish the command, environment, timestamp and complete output.
3. Include the three receipt digests and a reproducible repository or commit.
4. Disclose modifications, failures and any material relationship to PactVerity.
5. Open a GitHub discussion or challenge issue with the evidence. Do not include secrets or personal data.

The public leaderboard begins with zero verified third-party submissions. An entry is added only after its commands and outputs can be reproduced.

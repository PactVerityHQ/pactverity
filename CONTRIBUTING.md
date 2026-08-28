# Contributing to PactVerity

PactVerity accepts reproducible technical contributions, benchmark reports and integration proposals. Promotional posts, token-price content and unverifiable adoption claims are not technical contributions.

## Before opening an issue

1. Identify the exact source revision and deployment tested.
2. Remove credentials, private data and wallet secrets.
3. Include complete reproduction steps and expected output.
4. Disclose modifications, failures and any material relationship to PactVerity.
5. State what the evidence does not establish.

## Benchmark reproductions

Run `node benchmark/run.mjs --execute --json` and attach or link the complete JSON output. A result is not accepted as independent until reviewer identity, relationship disclosure, environment, source hashes and receipt digests can be checked.

## Integration proposals

Use a real public or test workflow, publish source under an open-source licence, include a machine-readable sample receipt, and document evidence provenance and limitations. An application or demonstration is not automatically a verified integration.

## Security reports

Do not open a public issue for an exploitable vulnerability. Follow [SECURITY.md](SECURITY.md).

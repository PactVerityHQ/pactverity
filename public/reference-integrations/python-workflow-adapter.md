# Python workflow receipt adapter

Status: first-party reference implementation. This is not a verified third-party integration.

Use `sdk/python` and `examples/python/create_and_verify.py` from the PactVerity developer kit to create and verify a receipt from a Python automation or agent workflow.

## Acceptance evidence

1. Install the local preview SDK in an isolated environment.
2. Record the Python version, source commit and command.
3. Run the example against `https://pactverity.com`.
4. Preserve the resulting receipt `payloadHash` and verification response.
5. Disclose any changes to criteria, observations or error handling.

## Boundary

The preview SDK is not a registry-published production package. It processes caller-supplied observations and does not provide independent monitoring, identity, custody or settlement.

# PactVerity receipt verification action

```yaml
- uses: PactVerityHQ/pactverity/.github/actions/pactverity-verify@sites-release-20260829
  with:
    receipt-path: pactverity-receipt.json
```

The action sends the complete receipt to the public deterministic verification endpoint. It does not independently establish that the receipt's underlying measurements were honestly observed.

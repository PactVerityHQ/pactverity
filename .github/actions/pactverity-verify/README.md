# PactVerity receipt verification action

```yaml
- uses: PactVerityHQ/pactverity/.github/actions/pactverity-verify@main
  with:
    receipt-path: pactverity-receipt.json
```

The action sends the complete receipt to the public deterministic verification endpoint. It does not independently establish that the receipt's underlying measurements were honestly observed.

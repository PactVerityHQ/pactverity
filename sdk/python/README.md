# PactVerity Python reference SDK preview

A standard-library client for the public Receipt API beta. It is a source preview for evaluation and challenge entries, not a package published to PyPI or a production-hardening claim.

```python
from pactverity import PactVerityClient

client = PactVerityClient()
created = client.create_receipt(receipt_input)
verified = client.verify_receipt(created["receipt"])
```

For a local checkout, set `PYTHONPATH=sdk/python/src`. The API evaluates caller-supplied evidence and does not independently monitor the service described by that evidence.

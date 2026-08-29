"""Standard-library reference client for the PactVerity Receipt API beta."""

from __future__ import annotations

import json
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


class PactVerityApiError(RuntimeError):
    def __init__(self, message: str, status: int = 0, body: Any = None) -> None:
        super().__init__(message)
        self.status = status
        self.body = body


class PactVerityClient:
    def __init__(self, base_url: str = "https://pactverity.com", timeout: float = 10.0) -> None:
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout

    def _request(self, path: str, payload: dict[str, Any] | None = None) -> Any:
        data = None if payload is None else json.dumps(payload).encode("utf-8")
        request = Request(
            f"{self.base_url}{path}",
            data=data,
            method="GET" if payload is None else "POST",
            headers={
                "Accept": "application/json",
                "User-Agent": "pactverity-python/0.1.0",
                **({} if data is None else {"Content-Type": "application/json"}),
            },
        )
        try:
            with urlopen(request, timeout=self.timeout) as response:
                return json.loads(response.read().decode("utf-8"))
        except HTTPError as error:
            raw = error.read().decode("utf-8", errors="replace")
            try:
                body: Any = json.loads(raw)
            except json.JSONDecodeError:
                body = raw
            raise PactVerityApiError(
                f"PactVerity API returned HTTP {error.code}.", error.code, body
            ) from error
        except URLError as error:
            raise PactVerityApiError(f"PactVerity API request failed: {error.reason}") from error

    def health(self) -> Any:
        return self._request("/api/v1/health")

    def create_receipt(self, receipt_input: dict[str, Any]) -> Any:
        return self._request("/api/v1/receipts", receipt_input)

    def verify_receipt(self, receipt: dict[str, Any]) -> Any:
        return self._request("/api/v1/receipts/verify", receipt)

    def publish_receipt(self, receipt: dict[str, Any]) -> Any:
        return self._request("/api/v1/public-receipts", receipt)

    def get_public_receipt(self, digest: str) -> Any:
        normalized = digest.strip().lower()
        if len(normalized) != 64 or any(character not in "0123456789abcdef" for character in normalized):
            raise ValueError("Receipt digest must be a 64-character hexadecimal SHA-256 value.")
        return self._request(f"/api/v1/public-receipts/{normalized}")

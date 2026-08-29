"""Command-line interface for the PactVerity Receipt API beta."""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
from typing import Any

from .client import PactVerityClient


def _read_json(path: str) -> dict[str, Any]:
    value = json.loads(Path(path).read_text(encoding="utf-8"))
    if not isinstance(value, dict):
        raise ValueError("The JSON document must be an object.")
    return value


def main() -> None:
    parser = argparse.ArgumentParser(prog="pactverity", description="Create, verify and inspect PactVerity receipt records.")
    parser.add_argument("--base-url", default=os.environ.get("PACTVERITY_BASE_URL", "https://pactverity.com"))
    subparsers = parser.add_subparsers(dest="command", required=True)
    subparsers.add_parser("health", help="Run the public known-answer health check.")
    for command in ("create", "verify", "publish"):
        command_parser = subparsers.add_parser(command)
        command_parser.add_argument("json_file")
    public_parser = subparsers.add_parser("public", help="Fetch a privacy-minimised public receipt summary.")
    public_parser.add_argument("digest")
    args = parser.parse_args()

    client = PactVerityClient(base_url=args.base_url)
    if args.command == "health":
        result = client.health()
    elif args.command == "create":
        result = client.create_receipt(_read_json(args.json_file))
    elif args.command == "verify":
        result = client.verify_receipt(_read_json(args.json_file))
    elif args.command == "publish":
        result = client.publish_receipt(_read_json(args.json_file))
    else:
        result = client.get_public_receipt(args.digest)
    print(json.dumps(result, indent=2, sort_keys=True))


if __name__ == "__main__":
    main()

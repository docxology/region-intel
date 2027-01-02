"""Build or check docs/api/index.md using Python 3.11+ and PyYAML."""

import argparse
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def main() -> int:
    sys.path.insert(0, str(ROOT / "src"))
    from openapi_docs import build_index

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Report drift without writing")
    args = parser.parse_args()
    if not build_index(ROOT, check=args.check):
        print("docs/api/index.md is stale or missing. Run python scripts/build_api_docs.py", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

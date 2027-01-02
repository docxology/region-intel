#!/usr/bin/env python3.15
"""Run the repository-standard API check through the native Bun inventory."""

import argparse
import os
from pathlib import Path


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Report drift without writing files")
    args = parser.parse_args()
    os.chdir(Path(__file__).resolve().parents[1])
    os.execvp("bun", ["bun", "run", "docs:check" if args.check else "docs:generate"])


if __name__ == "__main__":
    main()

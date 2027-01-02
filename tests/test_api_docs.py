"""Exercise the API index command and the calendar-to-npm version contract."""

import json
import re
import shutil
import subprocess
import sys
import tomllib
from datetime import datetime
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]


def test_version_mapping() -> None:
    version = tomllib.loads((ROOT / "pyproject.toml").read_text())["project"]["version"]
    day = datetime.strptime(version, "%Y.%m.%d")
    assert version == day.strftime("%Y.%m.%d")
    package_version = f"{day.year}.{day.month}.{day.day}"
    assert json.loads((ROOT / "package.json").read_text())["version"] == package_version
    assert yaml.safe_load((ROOT / "openapi.yaml").read_text())["info"]["version"] == package_version
    assert json.loads((ROOT / "codemeta.json").read_text())["version"] == version
    citation = yaml.safe_load((ROOT / "CITATION.cff").read_text())
    manuscript = yaml.safe_load((ROOT / "docs/manuscript/config.yaml").read_text())
    assert citation["version"] == manuscript["paper"]["version"] == version
    first = re.search(r"^## \[(\d[^\]]*)\](.*)$", (ROOT / "CHANGELOG.md").read_text(), re.M)
    assert first and first[1] == version
    if first[2] == " (planned)":
        assert "date-released" not in citation
        assert manuscript["publication"]["release_status"] == "unreleased"
    else:
        assert citation.get("date-released")


def test_api_index_cli(tmp_path: Path) -> None:
    for relative in ("scripts/build_api_docs.py", "src/openapi_docs.py"):
        target = tmp_path / relative
        target.parent.mkdir()
        shutil.copyfile(ROOT / relative, target)

    def run(*args: str) -> int:
        return subprocess.run(
            [sys.executable, "-B", "scripts/build_api_docs.py", *args],
            cwd=tmp_path, timeout=15, check=False,
        ).returncode

    target = tmp_path / "docs/api/index.md"
    schema = tmp_path / "openapi.yaml"
    basic = {
        "openapi": "3.0.3",
        "info": {"title": "Example", "version": "2027.1.2"},
        "paths": {"/z": {"post": {}, "get": {}, "parameters": []}, "/a": {"trace": {}}},
    }
    schema.write_text(json.dumps(basic))
    assert run("--check") == 1 and not target.exists()
    assert run() == 0
    generated = target.read_bytes()
    assert [row for row in generated.decode().splitlines() if " | `/" in row] == [
        "| TRACE | `/a` |", "| GET | `/z` |", "| POST | `/z` |",
    ]
    schema.write_text(yaml.safe_dump(basic))
    assert run("--check") == 0
    target.write_bytes(generated + b"stale\n")
    assert run("--check") == 1 and target.read_bytes() == generated + b"stale\n"
    assert run() == 0 and target.read_bytes() == generated
    basic["info"]["version"] = "2027.1.3"
    schema.write_text(json.dumps(basic))
    assert run("--check") == 1 and target.read_bytes() == generated
    basic["paths"]["/a"] = {"$ref": "./other.yaml"}
    schema.write_text(json.dumps(basic))
    assert run() != 0 and target.read_bytes() == generated

"""Generate the REST endpoint index from the shared OpenAPI document."""

from pathlib import Path

import yaml

METHODS = ("get", "head", "post", "put", "patch", "delete", "options", "trace")


def _label(value: object) -> str:
    if not isinstance(value, str) or not value.strip() or any(c in value for c in "\r\n`|"):
        raise ValueError(f"Expected a single-line Markdown label, got {value!r}")
    return value


def endpoint_index(source: str) -> str:
    """List explicit operations only. Ignore path parameters and extension fields."""
    spec = yaml.safe_load(source)
    if not isinstance(spec, dict) or not isinstance(spec.get("info"), dict):
        raise ValueError("OpenAPI document needs an info mapping")
    info = spec["info"]
    title = _label(info.get("title"))
    version = _label(info.get("version"))
    standard = _label(spec.get("openapi"))
    paths = spec.get("paths")
    if not isinstance(paths, dict) or not paths:
        raise ValueError("OpenAPI document needs a non-empty paths mapping")

    rows = []
    for path in sorted(_label(key) for key in paths):
        if path.startswith("x-"):
            continue
        item = paths[path]
        if not path.startswith("/") or not isinstance(item, dict) or "$ref" in item:
            raise ValueError(f"Expected a local OpenAPI path item at {path}")
        for method in METHODS:
            if method not in item:
                continue
            if not isinstance(item[method], dict):
                raise ValueError(f"Invalid {method.upper()} operation at {path}")
            rows.append(f"| {method.upper()} | `{path}` |")
    if not rows:
        raise ValueError("OpenAPI paths declare no HTTP operations")

    return "\n".join([
        "# API reference — region-intel",
        "",
        f"HTTP route authority: [`openapi.yaml`](../../openapi.yaml) (OpenAPI {standard}, version {version}).",
        f"Title: {title}.",
        "",
        "This index lists the explicit REST operations. Selected TypeScript exports are documented "
        "in [`../api-reference.md`](../api-reference.md) and module guides under [`../modules/`](../modules/README.md).",
        "",
        "## REST endpoints",
        "",
        "| Method | Path |",
        "| --- | --- |",
        *rows,
        "",
        "## Other machine-readable documentation",
        "",
        "- [OpenAPI specification](../../openapi.yaml)",
        "- [Selected module exports](../api-reference.md)",
        "- [Generated inventories](../generated/README.md)",
        "",
    ])


def build_index(root: Path, *, check: bool) -> bool:
    """Verify without writing, or replace only the generated endpoint index."""
    content = endpoint_index((root / "openapi.yaml").read_text(encoding="utf-8")).encode()
    target = root / "docs/api/index.md"
    if check:
        return target.is_file() and target.read_bytes() == content
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(content)
    return True

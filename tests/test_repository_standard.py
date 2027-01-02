"""Repository-standard sanity tests for region-intel."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_required_docs_exist() -> None:
    for rel in (
        "docs/README.md",
        "docs/repository-standard.md",
        "docs/documentation-index.md",
        "docs/verification.md",
        "docs/manuscript/config.yaml",
        "docs/manuscript/references.bib",
        "docs/api/README.md",
    ):
        assert (ROOT / rel).is_file(), rel


def test_manuscript_sections_exist() -> None:
    text = (ROOT / "docs" / "manuscript" / "config.yaml").read_text(encoding="utf-8")
    assert "files:" in text


def test_methods_figure_resolves_in_source_and_template() -> None:
    manuscript = ROOT / "docs" / "manuscript"
    target = "figures/method-architecture.png"
    section = (manuscript / "02_methods.md").read_text(encoding="utf-8")
    assert (manuscript / target).is_file()
    assert f"]({target}){{#fig:method-architecture}}" in section

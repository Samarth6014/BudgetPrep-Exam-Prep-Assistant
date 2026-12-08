"""Phase 1 (Data collection): build and verify data/raw/manifest.json."""

from __future__ import annotations

import hashlib
import json
from dataclasses import asdict, dataclass
from datetime import date
from pathlib import Path
from typing import Optional

SPEECH_SPECS = [
    ("2016-17", "Full", "bs201617.pdf", "https://www.indiabudget.gov.in/budget2016-2017/ub2016-17/bs/bs.pdf", "available"),
    ("2017-18", "Full", "bs201718.pdf", "https://www.indiabudget.gov.in/budget2017-2018/ub2017-18/bs/bs.pdf", "available"),
    ("2018-19", "Full", "bs201819.pdf", "https://www.indiabudget.gov.in/budget2018-2019/ub2018-19/bs/bs.pdf", "available"),
    ("2019-20", "Interim", "bs201920(I).pdf", "https://www.indiabudget.gov.in/budget2019-20(I)/ub2019-20/bs/bs.pdf", "available"),
    ("2019-20", "Full", "bs201920.pdf", "https://www.indiabudget.gov.in/budget2019-20/ub2019-20/bs/bs.pdf", "available"),
    ("2020-21", "Full", "bs202021.pdf", "https://www.indiabudget.gov.in/budget2020-21/doc/Budget_Speech.pdf", "available"),
    ("2021-22", "Full", "bs202122.pdf", "https://www.indiabudget.gov.in/budget2021-22/doc/Budget_Speech.pdf", "available"),
    ("2022-23", "Full", "bs202223.pdf", "https://www.indiabudget.gov.in/budget2022-23/doc/Budget_Speech.pdf", "available"),
    ("2023-24", "Full", "bs2023_24.pdf", "https://www.indiabudget.gov.in/budget2023-24/doc/Budget_Speech.pdf", "available"),
    ("2024-25", "Interim", "bs2024_25(I).pdf", "https://www.indiabudget.gov.in/budget2024-25(I)/doc/Budget_Speech.pdf", "available"),
    ("2024-25", "Full", "bs2024_25.pdf", "https://www.indiabudget.gov.in/doc/Budget_Speech.pdf", "available"),
    ("2025-26", "Full", "bs2025_26.pdf", "https://www.indiabudget.gov.in/doc/Budget_Speech.pdf", "available"),
    ("2026-27", "Full", None, "https://www.indiabudget.gov.in/doc/Budget_Speech.pdf", "pending"),
]


@dataclass
class ManifestEntry:
    speech_id: str
    budget_year: str
    speech_type: str
    filename: Optional[str]
    official_url: str
    sha256: Optional[str]
    status: str
    recorded_date: str


def compute_sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def make_speech_id(budget_year: str, speech_type: str) -> str:
    return f"{budget_year}_{speech_type.lower()}"


def build_manifest(raw_dir: Path, manifest_path: Optional[Path] = None) -> list[ManifestEntry]:
    """Build manifest entries for all known speeches and write manifest.json."""
    today = date.today().isoformat()
    entries: list[ManifestEntry] = []
    seen_keys: set[tuple[str, str]] = set()
    known_files: set[str] = set()

    for year, stype, filename, url, status in SPEECH_SPECS:
        key = (year, stype)
        if key in seen_keys:
            raise ValueError(f"Duplicate manifest entry for {key}")
        seen_keys.add(key)

        sha: Optional[str] = None
        if status == "available":
            if not filename:
                raise ValueError(f"Missing filename for available speech {key}")
            pdf_path = raw_dir / filename
            if not pdf_path.exists():
                raise FileNotFoundError(f"Manifest file missing on disk: {pdf_path}")
            sha = compute_sha256(pdf_path)
            known_files.add(filename)

        entries.append(
            ManifestEntry(
                speech_id=make_speech_id(year, stype),
                budget_year=year,
                speech_type=stype,
                filename=filename,
                official_url=url,
                sha256=sha,
                status=status,
                recorded_date=today,
            )
        )

    # Warn about any PDFs on disk that are not in the manifest (EC-ING-05)
    for pdf in sorted(raw_dir.glob("*.pdf")):
        if pdf.name not in known_files:
            print(f"[WARN] Unlisted PDF in {raw_dir}: {pdf.name} (skipped)")

    if manifest_path is not None:
        manifest_path.parent.mkdir(parents=True, exist_ok=True)
        payload = {"speeches": [asdict(e) for e in entries]}
        manifest_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    return entries


if __name__ == "__main__":
    raw = Path("data/raw")
    out = raw / "manifest.json"
    items = build_manifest(raw, out)
    print(f"Wrote {len(items)} manifest entries to {out}")

"""Phase 1: PyMuPDF extraction, text cleaning, garbled-verse flagging, and paragraph-level records."""

from __future__ import annotations

import json
import re
from collections import Counter
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Optional

import pymupdf

from ingestion.manifest import build_manifest

LIGATURES = {
    "\ufb00": "ff",
    "\ufb01": "fi",
    "\ufb02": "fl",
    "\ufb03": "ffi",
    "\ufb04": "ffl",
    "\ufb05": "ft",
    "\ufb06": "st",
}

PUA_BULLETS = ("\uf0b7", "\uf076", "\uf0a7", "\uf0d8", "\uf0a8")

# Legacy-encoded Hindi/Tamil (e.g. Kruti Dev / Chanakya / Bamini) produces
# clusters of Latin-1/extended characters like àÉVÉ, xÉÉMÉ, ᾱ, ᾔ.
GARBLED_LATIN_RE = re.compile(r"[\u00c0-\u024f\u1e00-\u1eff]{2,}")
INDIC_SCRIPT_RE = re.compile(r"[\u0900-\u097f\u0b80-\u0bff]")

STANDALONE_PAGE_NUM_RE = re.compile(r"^\s*(?:\(?[ivxlcdmIVXLCDM]{1,6}\)?|-?\s*\d{1,3}\s*-?)\s*$")
PARA_START_RE = re.compile(r"^(\d{1,3})\.(?:\s+(.*))?$")
PART_RE = re.compile(r"^(PART\s*[-–—]?\s*[AB])\b", re.IGNORECASE)
ANNEX_HEADING_RE = re.compile(r"^(?:ANNEX|ANNEXURE)(?:\s*[-–—:]?\s*[I1IVX]+)?\b", re.IGNORECASE)
CLOSING_RE = re.compile(r"I commend the Budget|Jai Hind", re.IGNORECASE)


@dataclass
class ParagraphRecord:
    speech_id: str
    budget_year: str
    speech_type: str
    paragraph_number: str
    page_number: int
    page_end: int
    part: str
    heading: str
    official_url: str
    text: str
    raw_text: str
    has_garbled_verse: bool
    is_unnumbered: bool


def is_garbled_verse_line(line: str) -> bool:
    """Detect legacy-font garbled Hindi/Tamil lines (kept unchanged when flagged)."""
    if len(GARBLED_LATIN_RE.findall(line)) >= 2:
        return True
    # High density of non-ASCII Latin-extended characters in a single line
    non_ascii_latin = sum(1 for ch in line if 0x00C0 <= ord(ch) <= 0x024F or 0x1E00 <= ord(ch) <= 0x1EFF)
    if non_ascii_latin >= 4:
        return True
    return False


def clean_text_block(raw: str) -> tuple[str, bool]:
    """Clean a block of text while leaving flagged garbled verse lines intact."""
    lines = raw.splitlines()
    out_lines: list[str] = []
    has_garbled = False

    for line in lines:
        if is_garbled_verse_line(line):
            has_garbled = True
            out_lines.append(line.strip())
            continue

        s = line
        for lig, repl in LIGATURES.items():
            s = s.replace(lig, repl)
        for bullet in PUA_BULLETS:
            s = s.replace(bullet, "- ")

        # Fix backtick used as rupee symbol
        s = re.sub(r"`\s*", "₹", s)
        # Normalize spaces around ₹
        s = re.sub(r"₹\s+", "₹", s)
        # Normalize non-breaking spaces
        s = s.replace("\xa0", " ")
        out_lines.append(s.rstrip())

    joined = "\n".join(out_lines)
    # Fix line-end hyphenation only when next line starts with a lowercase letter
    # (preserves real hyphens like "Interim-\nBudget" or "2024-\n25").
    joined = re.sub(r"([A-Za-z])-\n\s*([a-z][A-Za-z]*)", r"\1\2", joined)
    # Collapse internal newlines to spaces for clean paragraph prose
    cleaned_lines = [ln.strip() for ln in joined.splitlines() if ln.strip()]
    cleaned = re.sub(r"\s{2,}", " ", " ".join(cleaned_lines)).strip()
    return cleaned, has_garbled


def detect_repeated_headers_footers(pages_lines: list[list[str]]) -> set[str]:
    """Find top/bottom lines that repeat across >= 3 pages of the same speech."""
    edge_counts: Counter[str] = Counter()
    for lines in pages_lines:
        non_empty = [ln.strip() for ln in lines if ln.strip()]
        if not non_empty:
            continue
        candidates = set(non_empty[:2] + non_empty[-2:])
        for c in candidates:
            if len(c) >= 3 and not PARA_START_RE.match(c):
                edge_counts[c] += 1
    return {line for line, count in edge_counts.items() if count >= 3}


def strip_page_chrome(lines: list[str], repeated_chrome: set[str]) -> list[str]:
    """Remove repeated headers/footers and standalone top/bottom page numbers."""
    non_empty = [ln.strip() for ln in lines if ln.strip()]
    if not non_empty:
        return []

    # Strip top standalone page number
    if non_empty and STANDALONE_PAGE_NUM_RE.match(non_empty[0]) and not non_empty[0].endswith("."):
        non_empty = non_empty[1:]
    # Strip bottom standalone page number
    if non_empty and STANDALONE_PAGE_NUM_RE.match(non_empty[-1]) and not non_empty[-1].endswith("."):
        non_empty = non_empty[:-1]

    return [ln for ln in non_empty if ln not in repeated_chrome]


def find_speech_start_page(pages_text: list[str]) -> int:
    """Return 0-based index of the first page of the actual speech body."""
    for idx, txt in enumerate(pages_text):
        upper = txt.upper()
        # Skip cover / contents pages in the first 6 pages
        if idx < 6 and ("CONTENTS" in upper or "PAGE NO." in upper):
            continue
        if idx < 5 and "SPEECH" in upper and "OF" in upper and len(txt.splitlines()) < 15:
            continue
        if not txt.strip():
            continue
        return idx
    return 0


def is_likely_heading(line: str) -> bool:
    """Heuristic for section headings inside the speech."""
    if len(line) < 3 or len(line) > 90:
        return False
    if line.endswith((".", ",", ";", ":")):
        return False
    if PARA_START_RE.match(line):
        return False
    # Headings usually start with a capital letter and don't look like a sentence fragment
    return line[0].isupper() and sum(1 for c in line if c.isalpha()) >= 3


def extract_speech_paragraphs(
    pdf_path: Path,
    speech_id: str,
    budget_year: str,
    speech_type: str,
    official_url: str,
) -> tuple[list[ParagraphRecord], dict]:
    """Extract, clean, and segment one Budget speech PDF into paragraph records."""
    doc = pymupdf.open(pdf_path)
    pages_raw = [page.get_text("text") for page in doc]
    start_idx = find_speech_start_page(pages_raw)

    body_pages_lines = [pages_raw[i].splitlines() for i in range(start_idx, len(pages_raw))]
    repeated_chrome = detect_repeated_headers_footers(body_pages_lines)

    records: list[ParagraphRecord] = []
    garbled_pages: list[int] = []
    skipped_numbers: list[int] = []

    current_part = "Part A"
    current_heading = "Introduction"

    # Active paragraph buffer
    cur_para_num: Optional[int] = None
    cur_start_page: int = start_idx + 1
    cur_end_page: int = start_idx + 1
    cur_part: str = current_part
    cur_heading: str = current_heading
    cur_raw_lines: list[str] = []
    cur_unnumbered = False

    opening_lines: list[str] = []
    opening_start_page: Optional[int] = None
    seen_first_numbered = False
    seen_closing = False
    max_para_num = 0

    def flush_current() -> None:
        nonlocal cur_para_num, cur_raw_lines, cur_unnumbered
        if cur_para_num is None or not cur_raw_lines:
            return
        raw_joined = "\n".join(cur_raw_lines)
        cleaned, has_garbled = clean_text_block(raw_joined)
        if has_garbled:
            garbled_pages.append(cur_start_page)
        if cleaned:
            records.append(
                ParagraphRecord(
                    speech_id=speech_id,
                    budget_year=budget_year,
                    speech_type=speech_type,
                    paragraph_number=str(cur_para_num),
                    page_number=cur_start_page,
                    page_end=cur_end_page,
                    part=cur_part,
                    heading=cur_heading,
                    official_url=official_url,
                    text=cleaned,
                    raw_text=raw_joined,
                    has_garbled_verse=has_garbled,
                    is_unnumbered=cur_unnumbered,
                )
            )
        cur_para_num = None
        cur_raw_lines = []
        cur_unnumbered = False

    for rel_idx, raw_lines in enumerate(body_pages_lines):
        pdf_page = start_idx + rel_idx + 1
        lines = strip_page_chrome(raw_lines, repeated_chrome)

        # Stop before Annexes once the speech closing has appeared
        if seen_closing and lines and any(ANNEX_HEADING_RE.match(ln) for ln in lines[:3]):
            break

        for line in lines:
            part_m = PART_RE.match(line)
            if part_m and len(line) < 20:
                current_part = "Part B" if "B" in part_m.group(1).upper() else "Part A"
                continue

            if CLOSING_RE.search(line):
                seen_closing = True

            m = PARA_START_RE.match(line)
            if m:
                num = int(m.group(1))
                rest = (m.group(2) or "").strip()

                # Top-level speech paragraph sequence check:
                # Accept expected_next, or +1/+2 gap (e.g. 2020-21 skipped para),
                # and reject small numbers (1, 2, 3...) appearing inside late paragraphs or annexes.
                is_valid_next = (
                    (not seen_first_numbered and num in (1, 2))
                    or (seen_first_numbered and max_para_num < num <= max_para_num + 3)
                )

                if is_valid_next:
                    # If speech starts with `2.`, flush the unnumbered opening paragraph as para `1`
                    if not seen_first_numbered and num == 2 and opening_lines:
                        raw_open = "\n".join(opening_lines)
                        cleaned_open, has_garbled_open = clean_text_block(raw_open)
                        if cleaned_open:
                            records.append(
                                ParagraphRecord(
                                    speech_id=speech_id,
                                    budget_year=budget_year,
                                    speech_type=speech_type,
                                    paragraph_number="1",
                                    page_number=opening_start_page or pdf_page,
                                    page_end=pdf_page,
                                    part=current_part,
                                    heading=current_heading,
                                    official_url=official_url,
                                    text=cleaned_open,
                                    raw_text=raw_open,
                                    has_garbled_verse=has_garbled_open,
                                    is_unnumbered=True,
                                )
                            )
                    if seen_first_numbered and num > max_para_num + 1:
                        for skipped in range(max_para_num + 1, num):
                            skipped_numbers.append(skipped)

                    flush_current()
                    seen_first_numbered = True
                    max_para_num = num
                    cur_para_num = num
                    cur_start_page = pdf_page
                    cur_end_page = pdf_page
                    cur_part = current_part
                    cur_heading = current_heading
                    cur_unnumbered = False
                    if rest:
                        cur_raw_lines.append(rest)
                    continue

            if not seen_first_numbered:
                # Collect opening salutation/paragraph before `2.` (skip title banner lines)
                if any(
                    kw in line
                    for kw in ("Speaker", "I rise to present", "Budget for the year", "auspicious day")
                ) or opening_lines:
                    if opening_start_page is None:
                        opening_start_page = pdf_page
                    opening_lines.append(line)
                continue

            # Check if a short standalone line is a new section heading
            if cur_para_num is not None and cur_raw_lines and is_likely_heading(line):
                # Only treat as heading if previous line ended a sentence
                prev = cur_raw_lines[-1].strip()
                if prev.endswith((".", "!", "?", "”", '"')):
                    current_heading = line
                    continue

            if cur_para_num is not None:
                cur_raw_lines.append(line)
                cur_end_page = pdf_page

    flush_current()

    stats = {
        "speech_id": speech_id,
        "budget_year": budget_year,
        "speech_type": speech_type,
        "pdf_pages": len(doc),
        "body_start_page": start_idx + 1,
        "paragraph_count": len(records),
        "max_paragraph_number": max_para_num,
        "skipped_paragraph_numbers": skipped_numbers,
        "garbled_verse_pages": sorted(set(garbled_pages)),
    }
    return records, stats


def run_phase1(raw_dir: Path, processed_dir: Path) -> dict:
    """Run Phase 1 over all available PDFs in data/raw/ and write data/processed/."""
    manifest_path = raw_dir / "manifest.json"
    entries = build_manifest(raw_dir, manifest_path)

    processed_dir.mkdir(parents=True, exist_ok=True)
    all_records: list[ParagraphRecord] = []
    speech_reports: list[dict] = []

    for entry in entries:
        if entry.status != "available" or not entry.filename:
            continue
        pdf_path = raw_dir / entry.filename
        records, stats = extract_speech_paragraphs(
            pdf_path=pdf_path,
            speech_id=entry.speech_id,
            budget_year=entry.budget_year,
            speech_type=entry.speech_type,
            official_url=entry.official_url,
        )
        all_records.extend(records)
        speech_reports.append(stats)

        out_file = processed_dir / f"{entry.speech_id}.jsonl"
        with out_file.open("w", encoding="utf-8") as f:
            for rec in records:
                f.write(json.dumps(asdict(rec), ensure_ascii=False) + "\n")

    combined_file = processed_dir / "all_paragraphs.jsonl"
    with combined_file.open("w", encoding="utf-8") as f:
        for rec in all_records:
            f.write(json.dumps(asdict(rec), ensure_ascii=False) + "\n")

    report = {
        "total_speeches_processed": len(speech_reports),
        "total_paragraphs": len(all_records),
        "speeches": speech_reports,
    }
    (processed_dir / "phase1_report.json").write_text(
        json.dumps(report, indent=2), encoding="utf-8"
    )
    return report


if __name__ == "__main__":
    summary = run_phase1(Path("data/raw"), Path("data/processed"))
    print(f"Processed {summary['total_speeches_processed']} speeches, {summary['total_paragraphs']} paragraphs total.")
    for s in summary["speeches"]:
        print(
            f"  {s['speech_id']:18s} paras={s['paragraph_count']:3d} "
            f"max={s['max_paragraph_number']:3d} skipped={s['skipped_paragraph_numbers']} "
            f"garbled_pages={s['garbled_verse_pages']}"
        )

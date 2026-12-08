"""Phase 2: Atomic paragraph chunking, heading sanitization, contextual embed_text, and quality report."""

from __future__ import annotations

import json
import re
from dataclasses import asdict, dataclass
from pathlib import Path

from ingestion.clean_and_parse import is_garbled_verse_line

MIN_RETRIEVABLE_WORDS = 15
MAX_TOKENS_WITHOUT_SPLIT = 1500
DOCUMENTED_SKIPPED_PARAS: dict[str, set[int]] = {
    "2020-21_full": {50, 60, 70},
}


@dataclass
class ChunkRecord:
    chunk_id: str
    speech_id: str
    budget_year: str
    speech_type: str
    part: str
    heading: str
    para_no: str
    page: int
    page_end: int
    official_url: str
    text: str
    raw_text: str
    embed_text: str
    word_count: int
    char_count: int
    est_tokens: int
    is_retrievable: bool
    has_garbled_verse: bool
    is_unnumbered: bool


def estimate_tokens(text: str) -> int:
    """Approximate token count (~1.35 tokens per whitespace word for English Budget prose)."""
    return max(1, round(len(text.split()) * 1.35))


def is_clean_heading(heading: str) -> bool:
    """Reject garbled, sentence-like, or overly long headings."""
    h = heading.strip()
    if not h or len(h) > 70:
        return False
    if is_garbled_verse_line(h):
        return False
    # Reject non-ASCII script headings that are likely garbled quote lines
    if any(ord(c) > 127 and c not in "‘’“”–—₹" for c in h):
        return False
    # Reject sentence-like clauses (e.g. "Before, I move to elaborate...")
    if re.search(r"\b(I move|I wish|I propose|I shall|we have)\b", h, re.IGNORECASE):
        return False
    return True


def build_embed_text(budget_year: str, speech_type: str, part: str, heading: str, text: str) -> str:
    """Prepend structural context for vector embedding without altering verbatim text."""
    return f"{budget_year} {speech_type} | {part} | {heading}\n{text}"


def chunk_speech_records(records: list[dict]) -> tuple[list[ChunkRecord], dict]:
    """Convert one speech's Phase 1 paragraph records into atomic Phase 2 chunks."""
    if not records:
        raise ValueError("Cannot chunk an empty speech record list.")

    speech_id = records[0]["speech_id"]
    last_valid_heading = "Introduction"
    seen_para_nos: set[str] = set()
    chunks: list[ChunkRecord] = []

    for rec in records:
        para_no = str(rec["paragraph_number"]).strip()
        if not para_no:
            raise ValueError(f"Empty paragraph_number in {speech_id}")
        if para_no in seen_para_nos:
            raise ValueError(f"Duplicate paragraph_number {para_no!r} in {speech_id}")
        seen_para_nos.add(para_no)

        raw_heading = str(rec.get("heading") or "").strip()
        if is_clean_heading(raw_heading):
            last_valid_heading = raw_heading
        heading = last_valid_heading

        text = str(rec["text"]).strip()
        word_count = len(text.split())
        char_count = len(text)
        est_tokens = estimate_tokens(text)

        if est_tokens > MAX_TOKENS_WITHOUT_SPLIT:
            raise ValueError(
                f"{speech_id} para {para_no} exceeds {MAX_TOKENS_WITHOUT_SPLIT} est_tokens ({est_tokens}); "
                "sentence-level sub-chunking required."
            )

        chunk = ChunkRecord(
            chunk_id=f"{speech_id}__p{para_no}",
            speech_id=speech_id,
            budget_year=rec["budget_year"],
            speech_type=rec["speech_type"],
            part=rec["part"],
            heading=heading,
            para_no=para_no,
            page=int(rec["page_number"]),
            page_end=int(rec["page_end"]),
            official_url=rec["official_url"],
            text=text,
            raw_text=rec["raw_text"],
            embed_text=build_embed_text(
                rec["budget_year"], rec["speech_type"], rec["part"], heading, text
            ),
            word_count=word_count,
            char_count=char_count,
            est_tokens=est_tokens,
            is_retrievable=word_count >= MIN_RETRIEVABLE_WORDS,
            has_garbled_verse=bool(rec["has_garbled_verse"]),
            is_unnumbered=bool(rec["is_unnumbered"]),
        )
        chunks.append(chunk)

    # Sequence continuity check
    numeric_paras = sorted(int(c.para_no) for c in chunks if c.para_no.isdigit())
    expected_set = set(range(1, numeric_paras[-1] + 1)) if numeric_paras else set()
    actual_set = set(numeric_paras)
    missing = sorted(expected_set - actual_set)
    allowed = DOCUMENTED_SKIPPED_PARAS.get(speech_id, set())
    undocumented_gaps = [p for p in missing if p not in allowed]
    if undocumented_gaps:
        raise ValueError(f"Undocumented paragraph gaps in {speech_id}: {undocumented_gaps}")

    longest = max(chunks, key=lambda c: c.word_count)
    shortest = min(chunks, key=lambda c: c.word_count)
    stats = {
        "speech_id": speech_id,
        "chunk_count": len(chunks),
        "retrievable_count": sum(1 for c in chunks if c.is_retrievable),
        "non_retrievable_count": sum(1 for c in chunks if not c.is_retrievable),
        "max_para_no": numeric_paras[-1] if numeric_paras else 0,
        "documented_gaps": missing,
        "longest_chunk": {"chunk_id": longest.chunk_id, "words": longest.word_count, "est_tokens": longest.est_tokens},
        "shortest_chunk": {"chunk_id": shortest.chunk_id, "words": shortest.word_count, "text": shortest.text},
    }
    return chunks, stats


def run_phase2(processed_dir: Path) -> dict:
    """Read Phase 1 all_paragraphs.jsonl and emit Phase 2 chunks + quality report."""
    in_path = processed_dir / "all_paragraphs.jsonl"
    if not in_path.exists():
        raise FileNotFoundError(f"Phase 1 output not found: {in_path}")

    by_speech: dict[str, list[dict]] = {}
    with in_path.open("r", encoding="utf-8") as f:
        for line in f:
            if not line.strip():
                continue
            rec = json.loads(line)
            by_speech.setdefault(rec["speech_id"], []).append(rec)

    chunks_dir = processed_dir / "chunks"
    chunks_dir.mkdir(parents=True, exist_ok=True)

    all_chunks: list[ChunkRecord] = []
    speech_reports: list[dict] = []

    for speech_id, records in by_speech.items():
        chunks, stats = chunk_speech_records(records)
        all_chunks.extend(chunks)
        speech_reports.append(stats)

        per_speech_path = chunks_dir / f"{speech_id}.jsonl"
        with per_speech_path.open("w", encoding="utf-8") as f:
            for ch in chunks:
                f.write(json.dumps(asdict(ch), ensure_ascii=False) + "\n")

    all_chunks_path = processed_dir / "all_chunks.jsonl"
    with all_chunks_path.open("w", encoding="utf-8") as f:
        for ch in all_chunks:
            f.write(json.dumps(asdict(ch), ensure_ascii=False) + "\n")

    report = {
        "total_speeches": len(speech_reports),
        "total_chunks": len(all_chunks),
        "total_retrievable": sum(1 for c in all_chunks if c.is_retrievable),
        "total_non_retrievable": sum(1 for c in all_chunks if not c.is_retrievable),
        "max_est_tokens": max(c.est_tokens for c in all_chunks),
        "speeches": speech_reports,
    }
    (processed_dir / "phase2_quality_report.json").write_text(
        json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    return report


if __name__ == "__main__":
    summary = run_phase2(Path("data/processed"))
    print(
        f"Phase 2 complete: {summary['total_chunks']} chunks across {summary['total_speeches']} speeches "
        f"({summary['total_retrievable']} retrievable, {summary['total_non_retrievable']} non-retrievable, "
        f"max est_tokens={summary['max_est_tokens']})."
    )
    for s in summary["speeches"]:
        print(
            f"  {s['speech_id']:18s} chunks={s['chunk_count']:3d} "
            f"retrievable={s['retrievable_count']:3d} gaps={s['documented_gaps']} "
            f"max_words={s['longest_chunk']['words']:3d}"
        )

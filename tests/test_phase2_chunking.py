"""Phase 2 unit tests: atomic paragraph chunking, metadata completeness, and quality report."""

import json
from pathlib import Path

from ingestion.chunker import build_embed_text, is_clean_heading


def test_heading_sanitizer_rejects_garbled_and_sentence_headings():
    assert is_clean_heading("Enhanced Credit through KCC") is True
    assert is_clean_heading("Before, I move to elaborate on each of the three themes, I wish to") is False
    assert is_clean_heading("ŮजानामेवभूȑथōसताɷोबिलमŤहीत्।") is False


def test_embed_text_includes_context_without_mutating_text():
    out = build_embed_text("2025-26", "Full", "Part A", "Agriculture", "KCC limit enhanced.")
    assert out == "2025-26 Full | Part A | Agriculture\nKCC limit enhanced."


def test_phase2_chunks_and_quality_report():
    report_path = Path("data/processed/phase2_quality_report.json")
    assert report_path.exists()
    report = json.loads(report_path.read_text(encoding="utf-8"))
    assert report["total_speeches"] == 12
    assert report["total_chunks"] == 1851
    assert report["max_est_tokens"] <= 1500

    all_chunks = [
        json.loads(line)
        for line in Path("data/processed/all_chunks.jsonl").read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]
    assert len(all_chunks) == 1851

    seen_keys = set()
    speech_ids = set()
    for ch in all_chunks:
        key = (ch["speech_id"], ch["para_no"])
        assert key not in seen_keys
        seen_keys.add(key)
        speech_ids.add(ch["speech_id"])
        for required in ("chunk_id", "budget_year", "speech_type", "part", "heading", "para_no", "page", "text", "embed_text"):
            assert ch[required] not in (None, "")

    # 2019-20 and 2024-25 Interim and Full speeches are distinct speech_ids (EC-CHK-11)
    assert {"2019-20_interim", "2019-20_full", "2024-25_interim", "2024-25_full"}.issubset(speech_ids)

"""Phase 1 unit tests: text cleaning, garbled-verse flagging, and processed output."""

import json
from pathlib import Path

from ingestion.clean_and_parse import clean_text_block, is_garbled_verse_line


def test_backtick_rupee_and_ligatures():
    raw = "An outlay of ` 35,984 crore for ﬁnancial ﬂows."
    cleaned, garbled = clean_text_block(raw)
    assert garbled is False
    assert "₹35,984 crore" in cleaned
    assert "financial flows." in cleaned


def test_line_end_hyphenation_preserves_real_hyphens():
    raw = "This infra-\nstructure push in 2024-\n25 is historic."
    cleaned, _ = clean_text_block(raw)
    assert "infrastructure" in cleaned
    assert "2024- 25" in cleaned or "2024-25" in cleaned


def test_garbled_verse_flagged_and_kept_unchanged():
    raw = "Our objective is àÉVÉ¤ÉÚiÉ nä¶É BÉäE ÉÊãÉA àÉVÉ¤ÉÚiÉ xÉÉMÉÉÊ®BÉE*."
    assert is_garbled_verse_line(raw) is True
    cleaned, garbled = clean_text_block(raw)
    assert garbled is True
    assert "àÉVÉ¤ÉÚiÉ" in cleaned


def test_processed_records_schema_and_counts():
    report_path = Path("data/processed/phase1_report.json")
    assert report_path.exists()
    report = json.loads(report_path.read_text(encoding="utf-8"))
    assert report["total_speeches_processed"] == 12
    assert report["total_paragraphs"] == 1851

    all_path = Path("data/processed/all_paragraphs.jsonl")
    first = json.loads(all_path.read_text(encoding="utf-8").splitlines()[0])
    for key in ("speech_id", "budget_year", "speech_type", "paragraph_number", "page_number", "text", "raw_text"):
        assert key in first

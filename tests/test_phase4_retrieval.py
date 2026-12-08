"""Phase 4 unit tests: speech isolation, query sanitization, caching, deduplication, and evidence gate."""

from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest

from retrieval import (
    EMBED_DIM,
    deduplicate_chunks,
    retrieve_for_topic,
    sanitize_topic,
)


def _make_fake_supabase(available: bool = True, rpc_rows: list[dict] | None = None) -> MagicMock:
    sb = MagicMock()
    # speeches table chain
    chain = sb.table.return_value.select.return_value
    chain.eq.return_value = chain
    chain.limit.return_value = chain
    chain.execute.return_value = SimpleNamespace(
        data=[{"speech_id": "2025-26_full", "status": "available"}] if available else []
    )
    sb.rpc.return_value.execute.return_value = SimpleNamespace(data=rpc_rows or [])
    return sb


def _make_fake_gemini() -> MagicMock:
    gm = MagicMock()
    gm.models.embed_content.return_value = SimpleNamespace(
        embeddings=[SimpleNamespace(values=[1.0] * EMBED_DIM)]
    )
    return gm


def test_sanitize_topic_rejects_empty_or_oversized():
    with pytest.raises(ValueError):
        sanitize_topic(" ")
    with pytest.raises(ValueError):
        sanitize_topic("x" * 121)
    assert sanitize_topic("  Infrastructure   development ") == "Infrastructure development"


def test_unavailable_speech_stops_before_embedding():
    sb = _make_fake_supabase(available=False)
    gm = _make_fake_gemini()

    res = retrieve_for_topic(sb, gm, "2026-27", "Full", "Infrastructure")
    assert res.status == "speech_unavailable"
    assert res.chunks == []
    gm.models.embed_content.assert_not_called()
    sb.rpc.assert_not_called()


def test_insufficient_evidence_returns_explicit_signal_no_fallback():
    # Only 1 chunk meets min_similarity=0.55 (and min_evidence_chunks=2)
    rows = [
        {
            "chunk_id": "2025-26_full__p45",
            "budget_year": "2025-26",
            "speech_type": "Full",
            "para_no": "45",
            "page": 14,
            "text": "Infrastructure investment paragraph.",
            "similarity": 0.72,
        }
    ]
    sb = _make_fake_supabase(available=True, rpc_rows=rows)
    gm = _make_fake_gemini()

    res = retrieve_for_topic(sb, gm, "2025-26", "Full", "Cryptocurrency")
    assert res.status == "insufficient_source_material"
    assert res.chunks == []


def test_deduplication_and_cache_and_speech_filter():
    rows = [
        {
            "chunk_id": "2025-26_full__p10",
            "budget_year": "2025-26",
            "speech_type": "Full",
            "para_no": "10",
            "page": 5,
            "text": "Capital expenditure on infrastructure is raised.",
            "similarity": 0.84,
        },
        {
            "chunk_id": "2025-26_full__p11",
            "budget_year": "2025-26",
            "speech_type": "Full",
            "para_no": "11",
            "page": 6,
            "text": "Capital expenditure on infrastructure is raised.",  # duplicate text
            "similarity": 0.80,
        },
        {
            "chunk_id": "2025-26_full__p12",
            "budget_year": "2025-26",
            "speech_type": "Full",
            "para_no": "12",
            "page": 6,
            "text": "Maritime and rail corridors will receive support.",
            "similarity": 0.76,
        },
    ]
    assert len(deduplicate_chunks(rows)) == 2

    sb = _make_fake_supabase(available=True, rpc_rows=rows)
    gm = _make_fake_gemini()
    cache: dict[str, list[float]] = {}

    res1 = retrieve_for_topic(sb, gm, "2025-26", "Full", "Infrastructure", query_cache=cache)
    res2 = retrieve_for_topic(sb, gm, "2025-26", "Full", "infrastructure", query_cache=cache)

    assert res1.status == "ok"
    assert len(res1.chunks) == 2
    assert res2.status == "ok"
    # Second call used cached query embedding
    assert gm.models.embed_content.call_count == 1
    rpc_name, rpc_args = sb.rpc.call_args.args
    assert rpc_name == "match_chunks_by_speech"
    assert rpc_args["p_budget_year"] == "2025-26"
    assert rpc_args["p_speech_type"] == "Full"

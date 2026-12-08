"""Phase 3 unit tests: embedding validation, normalization, resumable backup, and mocked search."""

import json
import math
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest

from ingestion.embed_and_store import (
    EMBED_DIM,
    embed_chunks_to_backup,
    l2_normalize,
    search_topic,
    validate_embedding,
)


def test_validate_embedding_rejects_wrong_dimension():
    with pytest.raises(ValueError, match="Expected 768-dim"):
        validate_embedding([0.1, 0.2, 0.3])


def test_l2_normalize_produces_unit_vector():
    unit = l2_normalize([3.0, 4.0])
    assert math.isclose(math.sqrt(sum(x * x for x in unit)), 1.0, rel_tol=1e-6)


def test_embed_chunks_resumes_from_backup(tmp_path: Path):
    chunks_path = tmp_path / "chunks.jsonl"
    backup_path = tmp_path / "embeddings_768.jsonl"

    c1 = {"chunk_id": "s1__p1", "embed_text": "hello", "est_tokens": 5}
    c2 = {"chunk_id": "s1__p2", "embed_text": "world", "est_tokens": 5}
    chunks_path.write_text(json.dumps(c1) + "\n" + json.dumps(c2) + "\n", encoding="utf-8")

    # Pre-populate c1 in backup
    vec1 = l2_normalize([1.0] * EMBED_DIM)
    backup_path.write_text(json.dumps({**c1, "embedding": vec1}) + "\n", encoding="utf-8")

    fake_client = MagicMock()
    fake_client.models.embed_content.return_value = SimpleNamespace(
        embeddings=[SimpleNamespace(values=[2.0] * EMBED_DIM)]
    )

    rows = embed_chunks_to_backup(chunks_path, backup_path, fake_client)
    assert len(rows) == 2
    # Only c2 should have been sent to Gemini
    fake_client.models.embed_content.assert_called_once()
    call_kwargs = fake_client.models.embed_content.call_args.kwargs
    assert call_kwargs["contents"] == ["world"]


def test_search_topic_passes_speech_filter_to_rpc():
    fake_gemini = MagicMock()
    fake_gemini.models.embed_content.return_value = SimpleNamespace(
        embeddings=[SimpleNamespace(values=[1.0] * EMBED_DIM)]
    )
    fake_supabase = MagicMock()
    fake_supabase.rpc.return_value.execute.return_value = SimpleNamespace(
        data=[{"chunk_id": "2025-26_full__p45", "para_no": "45", "page": 14, "similarity": 0.81, "text": "Infra..."}]
    )

    hits = search_topic(fake_supabase, fake_gemini, speech_id="2025-26_full", query="Infrastructure", top_k=5)
    assert len(hits) == 1
    rpc_name, rpc_params = fake_supabase.rpc.call_args.args
    assert rpc_name == "match_chunks"
    assert rpc_params["p_speech_id"] == "2025-26_full"
    assert len(rpc_params["p_query_embedding"]) == EMBED_DIM

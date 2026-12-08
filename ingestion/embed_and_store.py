"""Phase 3: Embed chunks with gemini-embedding-001 (768-dim), save local backup, and store in Supabase pgvector."""

from __future__ import annotations

import json
import math
import os
import time
from pathlib import Path
from typing import Any, Optional

from dotenv import load_dotenv
from google import genai
from google.genai import types
from supabase import Client, create_client

EMBED_MODEL = "gemini-embedding-001"
EMBED_DIM = 768
BATCH_SIZE = 50
MAX_TOKENS_PER_MIN = 25000  # stay safely under 30,000 TPM free-tier cap
UPSERT_BATCH_SIZE = 200


def l2_normalize(vec: list[float]) -> list[float]:
    norm = math.sqrt(sum(v * v for v in vec))
    if norm == 0.0:
        raise ValueError("Cannot normalize a zero-norm embedding vector.")
    return [v / norm for v in vec]


def validate_embedding(vec: list[float], expected_dim: int = EMBED_DIM) -> list[float]:
    if len(vec) != expected_dim:
        raise ValueError(f"Expected {expected_dim}-dim vector, got {len(vec)}")
    return l2_normalize(vec)


def load_existing_backup(backup_path: Path) -> dict[str, dict]:
    """Load already-embedded chunks from local JSONL backup for resumable runs."""
    existing: dict[str, dict] = {}
    if not backup_path.exists():
        return existing
    with backup_path.open("r", encoding="utf-8") as f:
        for line in f:
            if not line.strip():
                continue
            row = json.loads(line)
            if len(row.get("embedding", [])) == EMBED_DIM:
                existing[row["chunk_id"]] = row
    return existing


def embed_batch_with_retry(
    client: Any,
    texts: list[str],
    task_type: str = "RETRIEVAL_DOCUMENT",
    max_retries: int = 5,
) -> list[list[float]]:
    """Call Gemini embedding API with exponential backoff on rate limits."""
    delay = 5.0
    for attempt in range(max_retries):
        try:
            resp = client.models.embed_content(
                model=EMBED_MODEL,
                contents=texts,
                config=types.EmbedContentConfig(
                    task_type=task_type,
                    output_dimensionality=EMBED_DIM,
                ),
            )
            return [validate_embedding(list(item.values)) for item in resp.embeddings]
        except Exception as exc:
            msg = str(exc)
            is_rate_limit = "429" in msg or "RESOURCE_EXHAUSTED" in msg or "quota" in msg.lower()
            if not is_rate_limit or attempt == max_retries - 1:
                raise
            print(f"[RATE LIMIT] Retrying in {delay:.1f}s (attempt {attempt + 1}/{max_retries})...")
            time.sleep(delay)
            delay = min(delay * 2, 60.0)
    raise RuntimeError("Unreachable retry state")


def embed_chunks_to_backup(
    chunks_path: Path,
    backup_path: Path,
    gemini_client: Any,
) -> list[dict]:
    """Embed all chunks from Phase 2 and append incrementally to local backup."""
    chunks = [
        json.loads(line)
        for line in chunks_path.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]
    existing = load_existing_backup(backup_path)
    pending = [ch for ch in chunks if ch["chunk_id"] not in existing]
    print(f"Loaded {len(chunks)} chunks ({len(existing)} already in backup, {len(pending)} to embed).")

    backup_path.parent.mkdir(parents=True, exist_ok=True)
    tokens_this_min = 0
    window_start = time.monotonic()

    with backup_path.open("a", encoding="utf-8") as out_f:
        for i in range(0, len(pending), BATCH_SIZE):
            batch = pending[i : i + BATCH_SIZE]
            batch_tokens = sum(int(c.get("est_tokens", 100)) for c in batch)

            elapsed = time.monotonic() - window_start
            if tokens_this_min + batch_tokens > MAX_TOKENS_PER_MIN and elapsed < 60.0:
                wait_s = 60.5 - elapsed
                print(f"[THROTTLE] Waiting {wait_s:.1f}s to stay under {MAX_TOKENS_PER_MIN} TPM...")
                time.sleep(wait_s)
                tokens_this_min = 0
                window_start = time.monotonic()

            vectors = embed_batch_with_retry(
                gemini_client,
                [c["embed_text"] for c in batch],
                task_type="RETRIEVAL_DOCUMENT",
            )
            tokens_this_min += batch_tokens

            for chunk, vec in zip(batch, vectors):
                row = {
                    **chunk,
                    "embed_model": EMBED_MODEL,
                    "dim": EMBED_DIM,
                    "embedding": vec,
                }
                existing[chunk["chunk_id"]] = row
                out_f.write(json.dumps(row, ensure_ascii=False) + "\n")
            out_f.flush()
            print(f"  Embedded {min(i + len(batch), len(pending))}/{len(pending)} pending chunks.")

    return [existing[c["chunk_id"]] for c in chunks]


def upsert_to_supabase(
    supabase: Client,
    manifest_path: Path,
    embedded_rows: list[dict],
) -> None:
    """Upsert speeches and 768-dim chunks into Supabase pgvector."""
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    speeches = manifest["speeches"]
    supabase.table("speeches").upsert(speeches, on_conflict="speech_id").execute()
    print(f"Upserted {len(speeches)} speeches.")

    for i in range(0, len(embedded_rows), UPSERT_BATCH_SIZE):
        batch = embedded_rows[i : i + UPSERT_BATCH_SIZE]
        payload = [
            {
                "chunk_id": r["chunk_id"],
                "speech_id": r["speech_id"],
                "budget_year": r["budget_year"],
                "speech_type": r["speech_type"],
                "part": r["part"],
                "heading": r["heading"],
                "para_no": r["para_no"],
                "page": r["page"],
                "page_end": r["page_end"],
                "official_url": r["official_url"],
                "text": r["text"],
                "raw_text": r["raw_text"],
                "word_count": r["word_count"],
                "est_tokens": r["est_tokens"],
                "is_retrievable": r["is_retrievable"],
                "has_garbled_verse": r["has_garbled_verse"],
                "is_unnumbered": r["is_unnumbered"],
                "embed_model": r["embed_model"],
                "dim": r["dim"],
                "embedding": r["embedding"],
            }
            for r in batch
        ]
        supabase.table("chunks").upsert(payload, on_conflict="speech_id,para_no").execute()
        print(f"  Upserted {min(i + len(batch), len(embedded_rows))}/{len(embedded_rows)} chunks.")


def search_topic(
    supabase: Client,
    gemini_client: Any,
    speech_id: str,
    query: str,
    top_k: int = 5,
    min_similarity: float = 0.35,
) -> list[dict]:
    """Embed a topic query and run speech-filtered semantic retrieval via match_chunks."""
    q_vec = embed_batch_with_retry(gemini_client, [query], task_type="RETRIEVAL_QUERY")[0]
    resp = supabase.rpc(
        "match_chunks",
        {
            "p_speech_id": speech_id,
            "p_query_embedding": q_vec,
            "p_match_count": top_k,
            "p_min_similarity": min_similarity,
        },
    ).execute()
    return resp.data or []


def require_env() -> tuple[str, str, str]:
    load_dotenv("backend/.env")
    load_dotenv(".env")
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    supa_url = os.getenv("SUPABASE_URL", "").strip()
    supa_key = os.getenv("SUPABASE_SERVICE_KEY", "").strip()
    missing = [
        name
        for name, val in [
            ("GEMINI_API_KEY", gemini_key),
            ("SUPABASE_URL", supa_url),
            ("SUPABASE_SERVICE_KEY", supa_key),
        ]
        if not val
    ]
    if missing:
        raise EnvironmentError(
            f"Missing required environment variables in backend/.env: {', '.join(missing)}"
        )
    return gemini_key, supa_url, supa_key


def main() -> None:
    gemini_key, supa_url, supa_key = require_env()
    gemini_client = genai.Client(api_key=gemini_key)
    supabase = create_client(supa_url, supa_key)

    embedded_rows = embed_chunks_to_backup(
        chunks_path=Path("data/processed/all_chunks.jsonl"),
        backup_path=Path("data/processed/embeddings_768.jsonl"),
        gemini_client=gemini_client,
    )
    upsert_to_supabase(
        supabase=supabase,
        manifest_path=Path("data/raw/manifest.json"),
        embedded_rows=embedded_rows,
    )

    print("\n--- Test query: 'Infrastructure' in 2025-26_full ---")
    hits = search_topic(supabase, gemini_client, speech_id="2025-26_full", query="Infrastructure", top_k=5)
    for idx, h in enumerate(hits, 1):
        print(
            f"{idx}. [Para {h['para_no']} | Page {h['page']} | sim={h['similarity']:.3f}] "
            f"{h['text'][:200]}..."
        )


if __name__ == "__main__":
    main()

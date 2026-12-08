-- Phase 4: Speech-filtered retrieval RPC with metadata filters and HNSW ef_search tuning
-- Run this in Supabase SQL Editor after 001_phase3_pgvector.sql.

create or replace function match_chunks_by_speech(
    p_budget_year text,
    p_speech_type text,
    p_query_embedding vector(768),
    p_match_count integer default 8,
    p_min_similarity double precision default 0.55
)
returns table (
    chunk_id text,
    speech_id text,
    budget_year text,
    speech_type text,
    part text,
    heading text,
    para_no text,
    page integer,
    page_end integer,
    official_url text,
    text text,
    similarity double precision
)
language plpgsql
stable
as $$
begin
    -- Raise ef_search so HNSW post-filtering by speech doesn't under-return top-k
    perform set_config('hnsw.ef_search', '100', true);

    return query
    select
        c.chunk_id,
        c.speech_id,
        c.budget_year,
        c.speech_type,
        c.part,
        c.heading,
        c.para_no,
        c.page,
        c.page_end,
        c.official_url,
        c.text,
        1 - (c.embedding <=> p_query_embedding) as similarity
    from chunks c
    where c.budget_year = p_budget_year
      and c.speech_type = p_speech_type
      and c.is_retrievable = true
      and 1 - (c.embedding <=> p_query_embedding) >= p_min_similarity
    order by c.embedding <=> p_query_embedding asc
    limit p_match_count;
end;
$$;

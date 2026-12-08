-- Phase 3: Supabase PostgreSQL + pgvector schema for BudgetPrep
-- Run this in Supabase SQL Editor before running ingestion/embed_and_store.py.

create extension if not exists vector;

create table if not exists speeches (
    speech_id text primary key,
    budget_year text not null,
    speech_type text not null check (speech_type in ('Interim', 'Full')),
    filename text,
    sha256 text,
    official_url text not null,
    status text not null,
    recorded_date text
);

create table if not exists chunks (
    chunk_id text primary key,
    speech_id text not null references speeches(speech_id) on delete cascade,
    budget_year text not null,
    speech_type text not null check (speech_type in ('Interim', 'Full')),
    part text not null,
    heading text not null,
    para_no text not null,
    page integer not null,
    page_end integer not null,
    official_url text not null,
    text text not null,
    raw_text text not null,
    word_count integer not null,
    est_tokens integer not null,
    is_retrievable boolean not null default true,
    has_garbled_verse boolean not null default false,
    is_unnumbered boolean not null default false,
    embed_model text not null default 'gemini-embedding-001',
    dim integer not null default 768 check (dim = 768),
    embedding vector(768) not null,
    unique (speech_id, para_no)
);

create index if not exists idx_chunks_speech_id on chunks (speech_id);
create index if not exists idx_chunks_embedding_hnsw
    on chunks using hnsw (embedding vector_cosine_ops);

create table if not exists topics (
    id bigserial primary key,
    canonical_name text unique not null,
    query_text text not null,
    query_embedding vector(768)
);

create table if not exists speech_topics (
    speech_id text not null references speeches(speech_id) on delete cascade,
    topic_id bigint not null references topics(id) on delete cascade,
    chunk_count integer not null default 0,
    primary key (speech_id, topic_id)
);

create or replace function match_chunks(
    p_speech_id text,
    p_query_embedding vector(768),
    p_match_count integer default 8,
    p_min_similarity double precision default 0.35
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
language sql
stable
as $$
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
    where c.speech_id = p_speech_id
      and c.is_retrievable = true
      and 1 - (c.embedding <=> p_query_embedding) >= p_min_similarity
    order by c.embedding <=> p_query_embedding asc
    limit p_match_count;
$$;

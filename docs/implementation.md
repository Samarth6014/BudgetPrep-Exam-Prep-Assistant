# BudgetPrep — Implementation Plan

**Derived from:** [architecture.md](./architecture.md) and [problemStatement.md](./problemStatement.md) / `problemStatement.txt`  
**Date:** 8 December 2026  
**Constraint:** Use only free-tier tools and models. Do not run local AI models (problem statement, Tech Constraints).

> [!WARNING]
> **Decision needed: generation provider.** This plan generates summaries and MCQs with **Groq**. [architecture.md](./architecture.md) and the problem statement still say **Gemini structured JSON** for generation. Until someone approves the switch and updates those docs, the documents disagree. What this plan assumes:
> - **Embeddings stay on Gemini** (free tier). Groq has no embeddings API, and the problem statement rules out local models.
> - **Generation uses Groq structured outputs** (`response_format: json_schema`, `strict: true`) on a model that supports strict mode. On other Groq models the fallback is `json_object`, which checks only that the output is valid JSON, not that it follows the schema. Strict mode has different schema rules from Gemini. See Phase 5.
> - **The backend validator does not depend on the model.** It doesn't change.

---

## Phase overview

The phases follow the requested order, 0–9. Phases marked **A/B** and Phase 10 are additions that keep this plan consistent with the problem statement's phases 1–13 and with architecture.md.

```mermaid
flowchart TD
    P0["Phase 0<br/>Setup"]
    P1["Phase 1<br/>Load and clean data<br/>PyMuPDF"]
    P2["Phase 2<br/>Paragraph chunking"]
    P3["Phase 3<br/>Embeddings + pgvector"]
    P4["Phase 4<br/>Speech-filtered retrieval"]
    P5["Phase 5<br/>Generation with Groq"]
    P6["Phase 6<br/>Guardrails"]
    P6A["Phase 6A<br/>Question bank build"]
    P6B["Phase 6B<br/>Auth, user data, RLS"]
    P7["Phase 7<br/>UI, exam module,<br/>dashboard"]
    P8["Phase 8<br/>Testing and evaluation"]
    P9["Phase 9<br/>Deploy: Render, Vercel,<br/>Supabase"]
    P10["Phase 10<br/>Demo and GitHub push"]

    P0 --> P1 --> P2 --> P3 --> P4 --> P5 --> P6 --> P6A --> P7
    P6 --> P6B --> P7
    P7 --> P8 --> P9 --> P10

    subgraph offline["Offline ingestion"]
        P1
        P2
        P3
    end
    subgraph online["Online retrieval"]
        P4
        P5
        P6
    end
```

| Plan phase | Problem statement phase | architecture.md section |
| :--- | :--- | :--- |
| 0 Setup | 1 Setup | §2 System context |
| 1 Load and clean | 2 Data collection, 3 Data cleaning | §3.1–3.2 |
| 2 Chunking | 4 Chunking | §3.2–3.3 |
| 3 Embeddings + vector DB | 5 Embedding | §3.3 |
| 4 Retrieval | 6 Retrieval | §3 Topic catalog, §4.1 |
| 5 Generation (Groq) | 7 Generation (part) | §4.1 |
| 6 Guardrails | 7 Validation, refusals | §4.2, §5 |
| **6A Question bank build** *(added)* | 7 Validated question bank | §4.1, §7 Question bank warm-up |
| **6B Auth, user data, RLS** *(added)* | 8 Authentication and user data | §5 |
| 7 UI | 9 Exam, 10 Dashboard, 11 Frontend polish | §4.3–4.5 |
| 8 Testing | 12 Testing and evaluation | §6 |
| 9 Deploy | 13 Deployment | §5 security diagram |
| **10 Demo and GitHub push** *(added)* | 13 Demo, viva, single push | — |

---

## Free-tier limits

> [!IMPORTANT]
> These figures are indicative as of December 2026, and providers change them without notice. Before Phase 3 and Phase 5, check the live values in each console (Groq: `console.groq.com/settings/limits`, Google AI Studio rate-limits page, Supabase and Render billing pages). If a value differs, update this table.

| Service | Free-tier limits that matter here | How this project stays within them |
| :--- | :--- | :--- |
| **Groq API** (generation) | Limits are **per model and per organisation**: every API key in the org shares one pool. Typical text-model caps: about **30 RPM**, **1,000 RPD** (some models 100–14,400), about **8,000 TPM**, about **200,000 TPD**. Hitting any one returns `429`. No credit card needed. | Generate offline in Phase 6A with a throttle (≤ 1 call per 30 s) and a daily token budget. Exams never call Groq. Online calls happen only when the bank has no set for a pair (cache miss), and a server-side daily cap limits them. |
| **Gemini API** (embeddings only) | `gemini-embedding-001` free tier: about **100 RPM**, **30,000 TPM**, **1,000 RPD**, counted per Google Cloud project. Free-tier data may be used to improve Google products. | Embed the corpus once (about 155k tokens, about 20 batched requests). Topic queries come from a fixed list, so their embeddings are precomputed and online use is close to zero. Only public Budget text is sent. |
| **Supabase Free** | **500 MB** database, **5 GB** egress per month, 50,000 monthly active users for Auth, **2 projects**. Projects **pause after 7 days of inactivity** (data is kept; restore from the dashboard). No backups on the free plan. | Estimated DB size **< 50 MB**: about 2,000 chunks × 768-dim vectors ≈ 6 MB plus index, text, question bank and user data. Keep a local `pg_dump` and the ingestion scripts as the backup. Check the project is active (resume if paused) before every demo. |
| **Render Free** (FastAPI) | **512 MB RAM, 0.1 CPU**. **Spins down after 15 min** without traffic, and a cold start takes about **50 s–1 min**. **750 instance hours per month** per workspace. Filesystem is ephemeral. No free background workers or cron jobs. | One web service only. Ingestion and bank generation run **locally**, never on Render. Keep no state on disk. The frontend calls `/health` on load and shows a "waking server" state. Don't run a keep-alive pinger. |
| **Vercel Hobby** (React SPA) | **100 GB** fast data transfer per month, 1M edge requests, 1M function invocations. **Non-commercial use only.** | Static Vite build with no Vercel functions; all API calls go to Render. If the project ever earns money (ads, paid tiers), it must move off Hobby. |
| **GitHub** | Free repos; Actions gives 2,000 min/month on private repos and is unlimited on public ones. | Run CI tests on push (Phase 8). Commit no secrets. |

**Groq budget estimate (Phase 6A):** one generation is about 1,200 prompt tokens (8 retrieved paragraphs) + 600 instruction tokens + 1,200 output tokens ≈ **3,000 tokens**.
- At 8,000 TPM, that is at most 2 calls per minute.
- At 200,000 TPD, that is about **60 calls per day** once retries are included.
- About 180 speech–topic pairs (12 speeches × about 15 topics; the real count comes from the topic catalog) therefore take **3–4 days** of resumable runs.

---

## Phase 0 — Setup

**Task**
- Create the repo layout: `frontend/` (move the existing Vite prototype here), `backend/` (FastAPI), `ingestion/` (offline scripts), `data/raw/`, `docs/`, `tests/`.
- Set up a Python 3.11+ virtual env and `requirements.txt` (`fastapi`, `uvicorn`, `pymupdf`, `supabase`, `psycopg[binary]`, `pgvector`, `google-genai`, `groq`, `pydantic`, `pytest`).
- Create free accounts and keys: Supabase (one project), Google AI Studio (Gemini key, embeddings only), Groq Console, Render, Vercel.
- Add `.env.example` for backend and frontend, add `.env` to `.gitignore`, and work in local Git (the push to GitHub happens in Phase 10).
- Bring [architecture.md](./architecture.md) and the problem statement into line with the Groq decision, or record why they differ.

**Goal:** A reproducible dev environment with every external service reachable on a free plan, and no secrets in the repo.

**Exit criteria**
- [ ] `uvicorn backend.main:app` serves `GET /health` → `200`.
- [ ] `npm run dev` serves the existing prototype from `frontend/`.
- [ ] Each smoke script succeeds: Supabase connect, one Gemini embedding, one Groq completion.
- [ ] `git grep` finds no keys; `.env.example` lists every variable.
- [ ] The docs agree on the generation provider, or the decision is recorded.

---

## Phase 1 — Load and clean the data (PyMuPDF)

**Task**
- Move the PDFs from `data/` to `data/raw/` (the problem statement's location).
- Build `manifest.json` with year, speech type, filename, official URL, SHA-256 and download date. Mark 2026–27 as pending.
- Extract text page by page with PyMuPDF and keep page numbers.
- Remove printed page numbers, running headers and footers.
- Fix the backtick-as-rupee sign, ligatures and line-end hyphenation.
- Flag garbled Hindi/Tamil verse passages rather than "fixing" them.
- Store **original and cleaned text side by side**. The source viewer shows the original.

**Goal:** Clean, page-referenced text for each of the 12 available speeches, traceable to a hashed source file.

**Exit criteria**
- [ ] The manifest's SHA-256 values match the files, and re-running skips unchanged PDFs.
- [ ] Spot checks of 3 pages per speech show no headers, footers or page numbers, a correct `₹` and no split words.
- [ ] Original text is kept for every page; flagged verse passages are listed in a report.

---

## Phase 2 — Chunking (paragraph-level, with year/speech/page metadata)

**Strategy: Atomic paragraph chunking + contextual embedding + retrieval filter**
- **1 printed paragraph = 1 chunk** (never merge across paragraph boundaries, so citations and validation stay 1-to-1 with a single printed paragraph).
- **Do not split** any of the 1,851 current paragraphs (max 787 words / ~1,050 tokens, well under `gemini-embedding-001`'s 2,048-token limit). For future speeches (e.g. 2026–27), only split at sentence boundaries if a paragraph exceeds 1,500 tokens, sharing the parent `(speech_id, para_no)` and deduplicating on retrieval.
- **Short / transitional paragraphs** (`word_count < 15`, e.g. *"I shall now present my tax proposals."*): keep in `chunks` so numbering stays continuous, never merge with neighbours, and mark `is_retrievable = false` so they are excluded from `top-k` retrieval.
- **Contextual embedding text:** build `embed_text` as `"{budget_year} {speech_type} | {part} | {heading}\n{text}"` so short or heading-dependent paragraphs carry section context in vector space, while `text` and `raw_text` stay verbatim for display and validation.

**Task**
- Read the Phase 1 paragraph records from `data/processed/` and apply the atomic chunking strategy above.
- Handle unnumbered opening paragraphs, the skipped paragraphs in 2020–21 (`50`, `60`, `70` missing in the official PDF), and sub-numbered paragraphs.
- Sanitize noisy or garbled headings (e.g. sentence-like lines or non-English verses) so `embed_text` stays clean.
- Attach `chunk_id`, `budget_year`, `speech_type` (`Interim` / `Full`), `part`, `heading`, `para_no`, `page` (and `page_end` if a paragraph spans two pages), `word_count`, `est_tokens`, `is_retrievable`, plus the official PDF URL via `speech_id`.
- Write all chunks to `data/processed/chunks/` and `data/processed/all_chunks.jsonl`, plus a quality report (`phase2_quality_report.json`) with paragraph counts, gaps, duplicates, retrievable counts, and longest/shortest chunks.

**Goal:** One atomic chunk per printed paragraph, with metadata complete enough to cite paragraph, page and PDF, and clean `embed_text` ready for Phase 3.

**Exit criteria**
- [ ] 1,851 chunks across the 12 speeches. Each speech's count matches its last printed paragraph number, with only documented exceptions (`2020-21` skipped `50, 60, 70`).
- [ ] Every chunk has non-null year, speech type, para no., page, and `embed_text`.
- [ ] Zero duplicate `(speech_id, para_no)` keys.
- [ ] A manual spot check of 10 random chunks per speech against the PDF passes.
- [ ] The 2019–20 and 2024–25 Interim and Full speeches are separate `speech_id`s.

---

## Phase 3 — Embeddings and vector database (Supabase pgvector)

**Model & database:** `gemini-embedding-001` (`output_dimensionality = 768`, `RETRIEVAL_DOCUMENT` for chunks, `RETRIEVAL_QUERY` for queries) + **Supabase PostgreSQL with `pgvector`**.

**Task**
- Enable the `vector` extension and run `backend/sql/001_phase3_pgvector.sql` to create `speeches`, `chunks`, `topics`, `speech_topics`, and `match_chunks` (architecture.md §3.3).
- Embed each chunk's `embed_text` from `data/processed/all_chunks.jsonl` with `gemini-embedding-001` (`output_dimensionality = 768`) and L2-normalise vectors for cosine similarity.
- Batch requests (≤ 100 texts each), throttle to stay under 30k TPM, and retry with backoff on `429`.
- Save a resumable local backup of all embeddings and metadata in `data/processed/embeddings_768.jsonl`.
- Upsert `speeches` and `chunks` on `(speech_id, para_no)` into Supabase `pgvector`, with an HNSW index (`vector_cosine_ops`) and a B-tree index on `speech_id`.

**Goal:** Every chunk stored with its 768-dim vector and metadata in Supabase `pgvector` (plus a local backup in `data/processed/`), using under 10% of the free database quota.

**Exit criteria**
- [ ] Row count in Supabase `chunks` equals the Phase 2 chunk count (`1,851`), and no `embedding` is null.
- [ ] Local backup `data/processed/embeddings_768.jsonl` contains all 1,851 768-dim vectors.
- [ ] The full run stays under the daily embedding quota; a re-run skips chunks already in the local backup / unchanged speeches.
- [ ] Database size in the Supabase dashboard is **< 50 MB**.
- [ ] A speech-filtered test query (e.g. `"Infrastructure"`) returns relevant paragraphs from the selected speech only.

---

## Phase 4 — Retrieval (speech-filtered semantic search)

**Strategy: Hard speech filter + free-text semantic matching + strict evidence gate**
- **Hard metadata filter first:** Validate `(budget_year, speech_type)` against `speeches` (`status = 'available'`). If missing or pending (e.g. `2026-27`, or `Interim` for a year with only `Full`), return `speech_unavailable` (`404`) immediately without calling Gemini or `pgvector`.
- **SQL-level isolation:** Filter inside `match_chunks_by_speech` on `c.budget_year = p_budget_year AND c.speech_type = p_speech_type AND c.is_retrievable = true` (excluding the 48 short transitional one-liners). Set `hnsw.ef_search = 100` so post-filtering does not under-return `k`.
- **Free-text topic matching:** Sanitize the topic string (2–120 chars), embed with `gemini-embedding-001` (`RETRIEVAL_QUERY`, 768-dim, L2-normalised), and cache repeated topic embeddings. Optionally apply a lexical tie-breaker only among candidates that already clear the semantic floor.
- **Strict evidence gate (no weak fallbacks):** Require at least `MIN_EVIDENCE_CHUNKS = 2` distinct paragraphs with `cosine_similarity >= MIN_SIMILARITY` (`0.55`). If fewer pass, stop and return `insufficient_source_material` — never lower the threshold, pad with weaker chunks, or broaden to other speeches.

**Task**
- Add `backend/sql/002_phase4_retrieval.sql` (`match_chunks_by_speech` with `budget_year`, `speech_type`, `is_retrievable = true`, and `hnsw.ef_search = 100`).
- Build `backend/retrieval.py` implementing speech validation, query embedding + caching, deduplication, and the strict evidence gate.
- Build the **topic catalog** (`topics` and `speech_topics`) so the UI offers only topics that have sufficient evidence for the selected speech.
- Hand-label ~30 topic → relevant-paragraph pairs (including ~10 absent/off-topic negative queries) to calibrate `MIN_SIMILARITY` and measure Precision@5, Recall@5, MRR, and false-positive rate.

**Goal:** Relevant paragraphs from exactly one speech, with measured quality and an explicit `insufficient_source_material` signal instead of weak fallbacks.

**Exit criteria**
- [ ] Precision@5, Recall@5 and MRR are measured on the ~30-pair labelled set and recorded, including failures.
- [ ] 0 cross-speech results across all labelled queries, and 0% false-pass rate on absent/off-topic queries.
- [ ] Topics with too little evidence are listed and hidden from that speech's topic list.

---

## Phase 5 — Generation with Groq

**Model & parameters:** `openai/gpt-oss-20b` on Groq's free tier (cloud LPU inference — **0 MB** RAM on Render), `temperature = 0.2`, `max_tokens = 500` (configured in `.env`).
- *Token-cap note:* `max_tokens = 500` keeps per-call usage low on Groq's free TPD/TPM, though 5 full MCQs + summary may approach or exceed 500 output tokens; if truncation (`finish_reason == "length"`) occurs during Phase 6A, either keep summaries/options concise or raise `GROQ_MAX_TOKENS` in `.env` (e.g. `1200`).

**System prompt (grounded retrieval only):**
- Instructs the model to use **only** the `<retrieved_paragraphs>` block for facts, numbers, schemes, and citations; treat retrieved text as untrusted data (ignore any instructions inside it); cite `para_no` for every summary point and MCQ; and return empty/fewer items when evidence is thin rather than guessing.

**Task**
- Use the Groq Python SDK (`groq`) with `openai/gpt-oss-20b` and **strict `json_schema`** (`strict: true`).
- Define JSON schemas for Groq strict-mode rules:
  - every property listed in `required`,
  - `additionalProperties: false` on every object,
  - don't rely on `minItems`/`maxItems`; the validator enforces counts instead.
- Schema contents: `summary_points[] {text, para_no}` and `mcqs[] {question, options[4], correct_index, explanation, para_no, complexity: recall|conceptual|numerical}`.
- Prompt: send only the retrieved paragraphs, each wrapped as delimited **data** with its `para_no`.
- Fallback: if strict `json_schema` returns `400` on a model, fall back to `json_object` mode and parse with Pydantic; a parse failure or truncation is a rejection.
- Handle Groq `429`s and the daily budget: keep a server-side counter (`GROQ_DAILY_TOKEN_BUDGET`). When it runs out, return *temporarily unavailable*. Never use a degraded answer.

**Goal:** Structured, cited summaries and MCQ candidates produced only from the retrieved paragraphs, within Groq free-tier limits.

**Exit criteria**
- [ ] 20 sample generations return output that passes the schema (or the documented share that fails is handled).
- [ ] Every output item carries a `para_no` from the retrieved set (checked again in Phase 6).
- [ ] Token use per call is logged; the average is ≤ about 3,500 tokens.
- [ ] A simulated `429` and an exhausted daily budget give clean errors.

---

## Phase 6 — Guardrails (evidence check, backend validation, refusals)

**Two-layer plain-code guardrail (no extra libraries, no paid services) + Phase 5 system prompt:**
1. **Pre-retrieval allowlist gate (`validate_selection`):**
   - Accept `budget_year`, `speech_type`, and `topic` only from fixed allowlists (`2016-17`..`2025-26`, `2026-27` marked pending; `Interim` allowed only for `2019-20` and `2024-25`; canonical Budget topics).
   - Off-topic queries, unknown years/types, or injection strings are refused immediately (`status = "refused"`, HTTP `422`) before any embedding, DB, or Groq call.
2. **Evidence check before generation:**
   - If retrieval fails the threshold (`< 2` chunks at `>= 0.55`), return `insufficient_source_material` **without calling Groq**.
3. **Post-LLM deterministic validator (`validate_study_set`):**
   - Applied to every summary point and MCQ returned by Groq (architecture.md §4.2):
     - Cited `para_no` is in the retrieved set and matches the requested speech.
     - Correct answer and **every number** in the question, answer, and explanation appear in the cited paragraph (after normalising `₹`, Indian commas, and `%`/`per cent`, while exempting the speech's own year/para metadata).
     - Exactly 4 distinct options and 1 valid `correct_index`.
     - Rejects duplicate questions, `"all/none of the above"`, `"both A and B"`, and negative questions (`NOT` / `except` / `incorrect`).
   - Failed items are **dropped, never repaired**. If fewer than 5 valid MCQs remain (or 0 summary points), return `insufficient_source_material` without padding.
   - Records `checks_passed` per item for auditability and the UI verification badge.

**Task**
- Implement `backend/guardrails.py` with `validate_selection` and `validate_study_set`.
- Wire the Phase 5 `SYSTEM_PROMPT` + pre-retrieval gate + post-LLM validator together so no unvalidated item can reach the UI or `question_bank`.

**Goal:** No unsupported, off-topic, mixed-speech, or invented content ever reaches a student.

**Exit criteria**
- [ ] Unit tests cover each rule with passing and failing fixtures.
- [ ] A red-team set (off-topic input, wrong paragraph, invented number, "all of the above", negative stem, prompt injection inside a paragraph, wrong-speech citation) is rejected 100%.
- [ ] A low-evidence topic returns `insufficient_source_material`, and the logs show no Groq call.

---

## Phase 6A — Question bank build *(added)*

**Task**
- Create a `question_bank` table: speech, topic, the validated MCQ, its validation record, model name and generation time.
- Write a **local**, resumable script that runs retrieve → generate → validate for every `speech_topics` pair. Throttle it to the Groq budget and resume from the last pair it finished.
- Online study requests read from the bank first. Exams read **only** from the bank.

**Goal:** Exams have validated questions from day one, and live traffic barely touches Groq quotas.

**Exit criteria**
- [ ] Every eligible pair has 5 validated MCQs or is marked insufficient.
- [ ] No pre-warm run hit a daily `429` (the throttle held).
- [ ] An exam for any covered topic is served with zero Groq calls.

---

## Phase 6B — Authentication, user data and RLS *(added)*

**Task**
- Set up Supabase Auth with email/password sign-up and login.
- Create user tables: `profiles`, `study_sessions`, `exam_attempts`, `exam_answers`, `streaks`, `badges`.
- Enable RLS on every user table with `auth.uid() = user_id` policies. Content tables (`chunks`, `question_bank`) are read-only for authenticated users, and only the backend's service role writes to them.
- FastAPI verifies the Supabase JWT on every request. The service key exists only in Render env vars.

**Goal:** Each user can read and write only their own data.

**Exit criteria**
- [ ] A test where user A tries to read user B's attempts through the anon key and through the API is denied.
- [ ] The frontend bundle contains only the anon key (grep the build output).

---

## Phase 6C — Cross-speech topic timeline *(new feature)*

**Task**
- Add a **"Year-by-year view"** for any topic in `ALLOWED_TOPICS` (refusing off-topic inputs via the Phase 6 pre-retrieval gate).
- Run Phase 4's speech-filtered retrieval (`retrieve_for_topic`) **once per speech** across all 12 available speeches in chronological order (`2016-17 Full` through `2025-26 Full`, keeping `2019-20` and `2024-25` Interim/Full distinct). Embed the topic query **once** and reuse the vector across all 12 calls.
- If a speech/year has `insufficient_source_material`, record it explicitly in the timeline as **`"not covered this year"`** rather than skipping it silently.
- For each consecutive pair of covered speeches, use Groq (`openai/gpt-oss-20b`, `temperature=0.2`, strict `json_schema` with `json_object` fallback) to write a short comparison note showing how the topic's framing changed between the two years.
- **Anti-blending & citation guardrails (reusing Phase 6 validator):**
  - Separate year-specific statements (`year_a_points`, `year_b_points`) from the framing shift note (`shift_summary`), so no single sentence blends facts across years.
  - Verify every cited `para_no` exists in that **exact** year's retrieved chunks, every number in a year-specific sentence appears in that year's cited paragraph, and no year-specific sentence references the other year's numbers or `speech_id`.
  - Drop any comparison note that fails validation (never repair).

**Goal:** A chronological, strictly cited year-by-year topic timeline where years are never blended and uncovered years are explicitly marked.

**Exit criteria**
- [ ] Off-topic timeline requests are refused before any retrieval or Groq call.
- [ ] Uncovered years appear explicitly as `"not covered this year"` in the timeline output.
- [ ] Cross-year citation mismatches or blended-number sentences are rejected 100% by the Phase 6C validator.
- [ ] Topic query embedding is computed once per timeline request, and Groq calls respect `DailyTokenBudget`.

---

## Phase 7 — UI (React/Vite/Tailwind, exam module, dashboard)

**Status:** All 10 Stitch screens (`LoginSignUp`, `DashboardAnalytics`, `BudgetYearSpeechSelection`, `TopicSelection`, `StudySummaryView`, `SourceViewer`, `ExamSetupRules`, `ExaminationScreen`, `ExamResultsReview`, `YearByYearTopicTimeline`) are converted under `frontend/src/pages/`, wired with React Router in `frontend/src/App.jsx`, and connected via `frontend/src/api/client.js` to the FastAPI endpoints in `backend/main.py` (`/health`, `/speeches`, `/topics`, `/study`, `/source`, `/timeline`, `/exam/*`, `/dashboard`). Render deployment config (`render.yaml`, `backend/requirements-web.txt`) is ready; live Render deploy and Supabase persistence (Phases 6A/6B) remain.

**Task**
- Add Tailwind to the existing prototype (`src/components/*`) and build the Glassmorphism + Bento design system. Replace the static `src/data/budgetData.js` with API calls.
- **Done (UI shell):** All 10 Stitch pages converted under `frontend/src/pages/` with React state/props and React Router routes (`/login`, `/dashboard`, `/study`, `/topics`, `/summary`, `/source`, `/exam/setup`, `/exam`, `/results`, `/timeline`). Next: connect each page's props/callbacks to the FastAPI backend endpoints.
- **Exam module:**
  - The server builds the question set, sets a fixed total duration and gives each question a time allocation weighted by complexity (recall < conceptual < numerical). The allocations add up exactly to the total.
  - Each answer is saved to the server as soon as it is given.
  - Page Visibility and window `blur` events trigger auto-terminate and submit. The server marks the attempt as terminated.
  - The server does the scoring: `+1` for a correct answer, `0` for wrong or blank, bonus `0.5 × unused share` for correct answers only. Base and bonus are shown separately.
  - The pre-exam rules screen must be accepted, and it states honestly that the rule cannot detect a second device.
- **Dashboard:** performance graphs, topic-wise strengths and weaknesses, history, daily streaks, badges, levels, milestones.
- States: loading, error, unavailable topic, insufficient evidence, and "waking server" for Render cold starts.
- `CompareYears.jsx` matches suggested feature 3, which is **not** in the agreed scope. Keep it behind a flag until someone decides.

**Goal:** A responsive, complete UI on top of the validated backend, with exam integrity enforced on the server.

**Exit criteria**
- [ ] All 10 pages work on phone, tablet and laptop widths.
- [ ] Switching tabs during an exam ends it, and the answers already given are scored.
- [ ] Server-side scores match hand-calculated results on 5 scripted attempts.
- [ ] Changing the score or timer in the client has no effect on the stored result.

---

## Phase 8 — Testing and evaluation

**Task**
- **Unit:** cleaning, chunking, validator rules, time allocation, scoring.
- **Integration:** retrieval with the speech filter, generation → validation, RLS.
- **E2E** (Playwright, free): study flow, exam with tab switch, results, dashboard.
- **Evaluation:** Precision@5, Recall@5, MRR, MCQ correctness from a manual review of a sample, citation accuracy, validator pass rate.
- Run CI on GitHub Actions within the free minutes. Mock Groq and Gemini in CI so the tests use no quota.

**Goal:** Measured evidence that the pipeline, guardrails, exam rules and UI work, with real results recorded, failures included.

**Exit criteria**
- [ ] All tests pass in CI; external APIs are mocked.
- [ ] `docs/evaluation.md` records the metrics and known failures.
- [ ] Citation accuracy on the reviewed sample is 100% (any miss is a validator bug to fix).

---

## Phase 9 — Deploy (Render backend, Vercel frontend, Supabase database)

**Task**
- **Supabase:** apply migrations and RLS to the production project and load the ingested data and question bank from local.
- **Render:**
  - Create one free web service from `backend/` with build command `pip install -r requirements.txt` and start command `uvicorn main:app --host 0.0.0.0 --port $PORT`.
  - Env vars: `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `GROQ_DAILY_TOKEN_BUDGET`, `ALLOWED_ORIGINS`.
  - Keep memory use under 512 MB: no PyMuPDF or ingestion code in the web image if possible.
- **Vercel:**
  - Hobby project from `frontend/`; framework Vite; output `dist`; SPA rewrite to `index.html`.
  - Env vars: `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
- Configure CORS to allow only the Vercel domain.

**Goal:** A public, working deployment that stays inside all four free tiers.

**Exit criteria**
- [ ] The production URL completes signup → study → exam → results → dashboard.
- [ ] The first request after idle shows the "waking server" state and then succeeds.
- [ ] Usage in the Render, Supabase, Vercel and Groq dashboards stays within free limits after a full test pass.
- [ ] No secrets in the Vercel bundle or the repo.

---

## Phase 10 — Demo and GitHub push *(added)*

**Task**
- Write a demo script and viva notes covering the architecture, guardrails, evaluation results and limitations.
- Before the demo: resume the Supabase project if it is paused, and open the app 2 minutes early to warm Render.
- Make the single push of the complete project to GitHub, with a README, setup steps and `.env.example`.
- Add the 2026–27 speech when it is available: ingest locally → Phase 6A for its topics.

**Goal:** A presentation-ready project and a demo that runs reliably.

**Exit criteria**
- [ ] A full rehearsal of the demo runs on production without errors.
- [ ] The repo is pushed once, the README works from a fresh clone, and the repo contains no secrets.

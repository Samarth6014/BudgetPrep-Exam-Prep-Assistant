# BudgetPrep — System Architecture

**Derived from:** [problemStatement.md](./problemStatement.md) (Version 7, 8 December 2026)  
**Status:** Proposed architecture. The React UI prototype exists; the FastAPI backend, RAG pipeline and Supabase integration are not built yet.

---

## 1. Purpose and scope

BudgetPrep turns India's official Union Budget speeches (2016–17 to 2026–27) into topic summaries and validated MCQs, and every item cites its source paragraph. This document splits the system into two pipelines that share one data store:

| Pipeline | When it runs | Trigger | Main output |
| :--- | :--- | :--- | :--- |
| **Offline ingestion** | Batch, ahead of time | Developer or CI job when a PDF is added or changed | Clean, embedded paragraph chunks and a per-speech topic catalog in Supabase |
| **Online retrieval** | Per user request | Student picks year → speech → topic, or starts an exam | Summary, 5 validated MCQs, exams, dashboard data |

The two pipelines share only the **Supabase PostgreSQL + `pgvector`** database. The online path never reads PDFs and never fetches anything from external websites when it answers.

---

## 2. System context

```mermaid
flowchart LR
    student["Student<br/>UPSC / Banking / SSC"]
    fe["React + Vite + Tailwind SPA<br/>hosted on Vercel"]
    api["FastAPI backend<br/>hosted on Render"]
    db[("Supabase PostgreSQL<br/>+ pgvector")]
    auth["Supabase Auth<br/>JWT + RLS"]
    gemini["Gemini API<br/>embeddings + structured JSON"]
    pdfs[("data/<br/>official Budget speech PDFs")]
    ingest["Offline ingestion jobs<br/>Python + PyMuPDF"]

    student -->|"uses"| fe
    fe -->|"sign in"| auth
    fe -->|"HTTPS + JWT"| api
    api -->|"SQL + vector search"| db
    api -->|"embed query,<br/>generate JSON"| gemini
    auth -->|"identity for RLS"| db
    ingest -->|"read"| pdfs
    ingest -->|"embed chunks"| gemini
    ingest -->|"upsert chunks + topics"| db
```

---

## 3. Offline ingestion

Offline ingestion covers implementation phases 2–5 and the topic catalog. It is idempotent: if a PDF's SHA-256 matches `manifest.json`, the job skips that PDF.

### 3.1 Pipeline

```mermaid
flowchart TD
    subgraph collect["Phase 2: Data collection"]
        A["Official PDFs in data/<br/>12 of 13 speeches available"]
        B["manifest.json<br/>year, speech type, filename,<br/>SHA-256, official URL"]
        A --> B
    end

    subgraph clean["Phase 3: Extraction and cleaning"]
        C["PyMuPDF text extraction<br/>with page numbers"]
        D["Remove headers and footers"]
        E["Normalise rupee symbol,<br/>ligatures, hyphenation"]
        C --> D --> E
    end

    subgraph chunk["Phase 4: Chunking"]
        F["Detect printed paragraph numbers"]
        G["One chunk per paragraph<br/>year, speech type, part,<br/>heading, para no., page"]
        H{"Paragraph count and<br/>sequence checks pass?"}
        F --> G --> H
    end

    subgraph embed["Phase 5: Embedding and storage"]
        I["Gemini embeddings<br/>batched, retried"]
        J[("Supabase<br/>speeches, chunks + vector")]
        I --> J
    end

    subgraph topics["Topic catalog"]
        K["Map each speech's headings<br/>to canonical topics"]
        L[("speech_topics<br/>topic available per speech")]
        K --> L
    end

    B --> C
    E --> F
    H -->|"yes"| I
    H -->|"no"| X["Fail the job<br/>manual review"]
    J --> K
```

### 3.2 Steps

| Step | Input | Processing | Output / checks |
| :--- | :--- | :--- | :--- |
| Collect | PDFs in `data/` | Compute SHA-256 and record the official `indiabudget.gov.in` URL as metadata only | `manifest.json`. The problem statement names `data/raw/` as the target folder; the PDFs are in `data/` today. |
| Extract | PDF | PyMuPDF reads text page by page | Raw text with page numbers |
| Clean | Raw text | Strip running headers/footers; fix `₹`, ligatures and broken hyphenation | Clean text. Stored source text stays verbatim apart from these encoding fixes. |
| Chunk | Clean text | Split on printed paragraph numbers and carry part and heading forward | 1 chunk = 1 numbered paragraph (about 1,853 chunks across 12 speeches) |
| Validate chunks | Chunks | Paragraph numbers must be continuous with no gaps or duplicates; page numbers must fall in range | Fail fast if a check fails |
| Embed | Chunk text | Gemini embedding model, batched | Vector for each chunk |
| Store | Chunks + vectors | Upsert keyed by `(speech_id, para_no)` | `chunks` table with a `pgvector` index |
| Topic catalog | Headings + chunks | Map inconsistent yearly headings to canonical topics | `speech_topics`, so the UI only offers topics that the selected speech actually covers |

### 3.3 Data model written by ingestion

```mermaid
flowchart LR
    speeches["speeches<br/>id, budget_year, speech_type,<br/>filename, sha256, official_url,<br/>pages, status"]
    chunks["chunks<br/>id, speech_id, para_no, page,<br/>part, heading, text,<br/>embedding vector"]
    topics["topics<br/>id, canonical_name"]
    speech_topics["speech_topics<br/>speech_id, topic_id,<br/>chunk_count"]

    speeches -->|"1 to many"| chunks
    speeches -->|"1 to many"| speech_topics
    topics -->|"1 to many"| speech_topics
```

`speech_type` is `Interim` or `Full`. The 2019–20 and 2024–25 speech pairs are separate rows, so they can never mix.

---

## 4. Online retrieval

Online retrieval covers phases 6–10. Every request is scoped to **exactly one speech** (`budget_year` + `speech_type`).

### 4.1 Study request: summary and 5 MCQs

```mermaid
flowchart TD
    U["Student selects year,<br/>Interim / Full, topic"]
    FE["React SPA"]
    API["FastAPI<br/>verify Supabase JWT"]
    CACHE{"Validated set already<br/>in question bank?"}
    QE["Embed topic query<br/>Gemini embeddings"]
    RET["pgvector search<br/>WHERE speech_id = selected<br/>top-k + similarity threshold"]
    EV{"Enough evidence<br/>above threshold?"}
    GEN["Gemini structured JSON<br/>summary + 5 MCQs<br/>from retrieved paragraphs only"]
    VAL["Backend validator"]
    OK{"5 valid MCQs?"}
    BANK[("question_bank<br/>per speech, per topic")]
    RESP["Response<br/>summary, MCQs, citations:<br/>para no., page, PDF link"]
    INS["Insufficient source material"]

    U --> FE --> API --> CACHE
    CACHE -->|"yes"| RESP
    CACHE -->|"no"| QE --> RET --> EV
    EV -->|"no"| INS
    EV -->|"yes"| GEN --> VAL --> OK
    OK -->|"yes"| BANK --> RESP
    OK -->|"no, after retry"| INS
    RESP --> FE
    INS --> FE
```

### 4.2 Validation rules

The validator runs on the backend. If any rule fails, it rejects the item. It never patches an item to reach 5 questions.

```mermaid
flowchart LR
    Q["Generated MCQ"]
    R1{"Cited paragraph is<br/>in retrieved set?"}
    R2{"Answer and all numbers<br/>appear in cited paragraph?"}
    R3{"Exactly 4 distinct<br/>options?"}
    R4{"Not ambiguous, not<br/>all of the above,<br/>not negative?"}
    R5{"Same speech as<br/>request?"}
    PASS["Accept"]
    FAIL["Reject"]

    Q --> R1
    R1 -->|"yes"| R2
    R2 -->|"yes"| R3
    R3 -->|"yes"| R4
    R4 -->|"yes"| R5
    R5 -->|"yes"| PASS
    R1 -->|"no"| FAIL
    R2 -->|"no"| FAIL
    R3 -->|"no"| FAIL
    R4 -->|"no"| FAIL
    R5 -->|"no"| FAIL
```

### 4.3 Source viewer

```mermaid
flowchart LR
    C["Student clicks citation"]
    API["GET chunk by<br/>speech_id + para_no"]
    DB[("chunks")]
    V["SourceModal<br/>verbatim text, para no., page"]
    PDF["Official PDF link<br/>from speeches.official_url"]

    C --> API --> DB --> V
    V --> PDF
```

### 4.4 Examination module

Exams draw questions **only** from `question_bank`. The exam path never calls Gemini.

```mermaid
flowchart TD
    S["Choose speech, topic,<br/>size: 5 / 10 / 15 / 20"]
    RULES["Accept anti-cheating rules"]
    DRAW["Draw validated items<br/>from question_bank"]
    RUN["Exam in progress<br/>total countdown +<br/>per-question time by complexity"]
    WATCH{"Page Visibility or<br/>window blur detected?"}
    SUB["Submit recorded answers"]
    SCORE["Score on backend<br/>+1 correct, 0 wrong or blank<br/>bonus = 0.5 x unused time share<br/>correct answers only"]
    RES["Results<br/>base and bonus shown separately"]
    HIST[("exam_attempts<br/>RLS: owner only")]

    S --> RULES --> DRAW --> RUN --> WATCH
    WATCH -->|"yes: auto-terminate"| SUB
    WATCH -->|"no, timer ends or<br/>student submits"| SUB
    SUB --> SCORE --> RES
    SCORE --> HIST
```

The backend recomputes scores from server-side timestamps. It does not trust a score sent by the client.

### 4.5 Dashboard and gamification

```mermaid
flowchart LR
    HIST[("exam_attempts<br/>study_sessions")]
    AGG["Aggregation API<br/>scoped to auth.uid"]
    G1["Performance graphs"]
    G2["Topic strengths<br/>and weaknesses"]
    G3["Streaks, badges, levels"]
    G4["Exam history"]

    HIST --> AGG
    AGG --> G1
    AGG --> G2
    AGG --> G3
    AGG --> G4
```

---

## 5. Security and guardrails

| Guardrail | Enforcement point |
| :--- | :--- |
| No hallucination | The prompt allows only retrieved paragraphs, and the validator checks answers and numbers against the cited text |
| No cross-speech mixing | Retrieval filters on `speech_id`, and the validator checks the speech |
| No forced questions | Return *insufficient source material* instead of padding to 5 |
| Verbatim sources | The source viewer reads `chunks.text` directly, with no LLM rewriting |
| No unvalidated exam items | The exam draws only from `question_bank` |
| Secrets | Gemini and Supabase service keys live only in Render env vars. The frontend holds only the Supabase anon key. |
| Cross-user access | Supabase RLS on all user tables (`auth.uid() = user_id`) |

```mermaid
flowchart LR
    B["Browser<br/>anon key + user JWT"]
    V["Vercel<br/>static assets only"]
    R["Render FastAPI<br/>GEMINI_API_KEY,<br/>SUPABASE_SERVICE_KEY"]
    S[("Supabase<br/>RLS enforced")]
    G["Gemini API"]

    B -->|"load SPA"| V
    B -->|"JWT"| R
    B -->|"user-scoped reads"| S
    R -->|"service role,<br/>server only"| S
    R -->|"API key,<br/>server only"| G
```

---

## 6. Evaluation

| Area | Metric | Pipeline |
| :--- | :--- | :--- |
| Chunking | Paragraph count and sequence match the printed speech | Offline |
| Retrieval | Precision@5, Recall@5, MRR against a labelled topic → paragraph set | Online |
| Generation | Validator pass rate; rate of *insufficient source material* responses | Online |
| Citation accuracy | Share of MCQs whose answer appears verbatim in the cited paragraph | Online |
| End-to-end | Unit, integration and E2E tests (phase 12) | Both |

---

## 7. Open items

- **2026–27 speech pending.** Add it to `data/` and re-run ingestion. The manifest hash check limits the work to the new speech.
- **Folder layout.** The problem statement specifies `data/raw/`. The PDFs are in `data/` today.
- **Question bank warm-up.** Sets are generated on the first request and then cached. An offline pre-warm job could fill `question_bank` for all speech–topic pairs, so exams have items from day one.

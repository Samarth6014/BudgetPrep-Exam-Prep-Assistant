# BudgetPrep — Union Budget Exam Prep Assistant

BudgetPrep is a retrieval-augmented generation (RAG) study and timed-exam web application for UPSC, Banking (IBPS/SBI/RBI), and SSC aspirants. Every summary point, MCQ, and cross-year timeline note traces directly to a printed Union Budget speech paragraph (`2016–17` to `2025–26`, with `2019–20` and `2024–25` Interim/Full speeches kept separate).

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router (`frontend/`)
- **Backend:** Python 3.11+, FastAPI, Uvicorn (`backend/`)
- **Database & Vector Search:** Supabase PostgreSQL + `pgvector` (`768`-dim cosine HNSW)
- **AI Models (Free Tier):**
  - Embeddings: Google Gemini `gemini-embedding-001` (`output_dimensionality=768`)
  - Generation: Groq `openai/gpt-oss-20b` (`temperature=0.2`, strict `json_schema`)
- **PDF Ingestion:** PyMuPDF (`ingestion/`)

---

## Project Structure

```text
├── backend/
│   ├── main.py                 # FastAPI entrypoint (/study, /source, /timeline, /exam/*, /dashboard)
│   ├── retrieval.py            # Speech-filtered pgvector search + strict evidence gate
│   ├── generation.py           # Groq grounded generation + daily token budget
│   ├── guardrails.py           # Pre-retrieval allowlist + post-LLM deterministic validator
│   ├── timeline.py             # Phase 6C cross-speech year-by-year topic timeline
│   ├── sql/                    # Supabase pgvector schema & RPC migrations
│   ├── requirements.txt        # Full dev + ingestion dependencies
│   └── requirements-web.txt    # Lean Render web dependencies (no PyMuPDF)
├── frontend/
│   ├── src/pages/              # 10 Stitch-designed React pages
│   ├── src/components/         # Shared Navbar
│   └── src/api/client.js       # Fetch API client
├── ingestion/
│   ├── manifest.py             # SHA-256 manifest builder (data/raw/manifest.json)
│   ├── clean_and_parse.py      # Phase 1 PyMuPDF extractor, cleaner & garbled-verse flagger
│   ├── chunker.py              # Phase 2 atomic paragraph chunker (1,851 chunks)
│   └── embed_and_store.py      # Phase 3 Gemini embedder + Supabase pgvector upsert
├── docs/
│   ├── problemStatement.md     # Product scope & guardrails
│   ├── architecture.md         # Offline ingestion & online retrieval architecture
│   ├── implementation.md       # Phased implementation plan (Phases 0–10)
│   ├── edgecases.md            # 197 edge cases with test IDs (EC-*)
│   └── evaluation.md           # Phase 8 test & evaluation report
├── tests/                      # Pytest suite (Phases 0–8)
└── render.yaml                 # Render Blueprint (API web service + static frontend)
```

---

## Data Pipeline (Excluded Large Files)

Raw official PDFs (`data/raw/*.pdf`, 12 speeches) and generated outputs (`data/processed/`) are excluded from Git via `.gitignore` due to size. [data/raw/manifest.json](data/raw/manifest.json) lists the exact filenames, SHA-256 hashes, and official `indiabudget.gov.in` URLs.

To regenerate locally after placing the 12 PDFs in `data/raw/`:

```powershell
# Phase 1: Extract & clean (writes data/processed/all_paragraphs.jsonl)
backend\.venv\Scripts\python.exe -m ingestion.clean_and_parse

# Phase 2: Atomic paragraph chunking (writes data/processed/all_chunks.jsonl)
backend\.venv\Scripts\python.exe -m ingestion.chunker

# Phase 3: Embed with Gemini (768-dim) & upsert to Supabase pgvector
backend\.venv\Scripts\python.exe -m ingestion.embed_and_store
```

---

## Running Locally

### 1. Environment Variables
Copy `.env.example` to `.env` (and/or `backend/.env`) and fill in:
- `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`
- `GEMINI_API_KEY`
- `GROQ_API_KEY` (`GROQ_MODEL=openai/gpt-oss-20b`, `GROQ_TEMPERATURE=0.2`, `GROQ_MAX_TOKENS=500`)

Apply [001_phase3_pgvector.sql](backend/sql/001_phase3_pgvector.sql) and [002_phase4_retrieval.sql](backend/sql/002_phase4_retrieval.sql) in the Supabase SQL Editor.

### 2. Backend (FastAPI)
```powershell
python -m venv backend\.venv
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
cd backend
.\.venv\Scripts\uvicorn.exe main:app --reload --port 8000
```

### 3. Frontend (React + Vite)
```powershell
cd frontend
npm install
npm run dev
```

### 4. Tests
```powershell
backend\.venv\Scripts\python.exe -m pytest -v
cd frontend; npm run build
```

---

## Production Deployment (Render + Supabase)

[render.yaml](render.yaml) defines two free-tier Render services:
1. **`budgetprep-api`** (Python Web Service, `rootDir: backend`, `requirements-web.txt`, `uvicorn main:app --host 0.0.0.0 --port $PORT`)
2. **`budgetprep-web`** (Static Site, `rootDir: frontend`, `npm install && npm run build`, SPA rewrite `/* -> /index.html`)

Set `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `ALLOWED_ORIGINS` (on `budgetprep-api`), and `VITE_API_URL` (on `budgetprep-web`) in the Render Dashboard.

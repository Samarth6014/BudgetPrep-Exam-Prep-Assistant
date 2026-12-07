# Implementation Plan

**Status:** Plan only. No application code has been written. Each milestone becomes one pull request with run instructions and test steps, and a milestone is marked done only after its checks have actually passed.

Related documents: [dataset.md](dataset.md) · [problem_statement.md](problem_statement.md) · [architecture.md](architecture.md) · [edgecase.md](edgecase.md)

---

## 1. Milestones at a glance

| # | Milestone | Estimated time | Main output | Done when |
| --- | --- | --- | --- | --- |
| M0 | Repository setup | Week 1, day 1 | Folder layout, Python environment, `.gitignore`, `.env.example` | A fresh clone installs and runs `pytest` on Windows |
| M1 | Source pipeline | Week 1 | Checked paragraph chunks (JSONL) for six speeches | No unexplained paragraph gaps; 60 random paragraphs match the PDFs |
| M2 | Embeddings and retrieval | Week 2 | Chunks in Supabase pgvector; search filtered by year | Precision@5 and MRR measured on about 30 hand-labelled queries |
| M3 | Topics and evidence check | Week 2 | Fixed topic list with per-year availability | Every listed topic has enough cited paragraphs for five questions |
| M4 | Grounded summary and MCQs | Week 3 | `/api/study` with validation | Invalid output rejected; edge cases EC-21 to EC-43 pass |
| M5 | Frontend and quiz | Week 4 | React app: select, summary, quiz, score, sources | Full flow works locally against the backend |
| M6 | Testing and evaluation | Week 5 | Executed test table, evaluation results | Actual results recorded, failures included |
| M7 | Deploy and demo | Week 6 | Public URL, demo script, viva notes | Demo sequence runs end to end on the deployed app |

Week numbers are estimates and can move around exams and college deadlines.

## 2. Final folder structure (target)

```text
BudgetPrep-Exam-Prep-Assistant/
├── README.md
├── docs/
│   ├── dataset.md
│   ├── problem_statement.md
│   ├── problem_statement.txt
│   ├── architecture.md
│   ├── edgecase.md
│   ├── implementation.md
│   └── extraction_check.md        (M1)
├── backend/
│   ├── requirements.txt
│   ├── .env.example
│   ├── ingestion/                 (M1, M2)
│   │   ├── sources.json
│   │   ├── download.py
│   │   ├── extract.py
│   │   ├── chunk.py
│   │   ├── report.py
│   │   └── embed_load.py
│   ├── app/                       (M2 to M4)
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── db.py
│   │   ├── topics.py
│   │   ├── retrieval/
│   │   ├── generation/
│   │   │   └── prompts/
│   │   └── validation/
│   ├── sql/                       (M2)
│   │   └── schema.sql
│   ├── data/
│   │   ├── raw/                   official PDFs
│   │   └── processed/             chunks_<year>.jsonl
│   ├── evaluation/                (M2, M6)
│   │   ├── retrieval_queries.json
│   │   ├── retrieval_eval.py
│   │   └── results/
│   └── tests/
└── frontend/                      (M5)
    ├── package.json
    └── src/
```

## 3. Tools to install (Windows)

| Tool | Needed from | Get it from | Check |
| --- | --- | --- | --- |
| Python 3.12 | M0 | https://www.python.org/downloads/windows/ (tick "Add python.exe to PATH") | `py -3.12 --version` |
| Git for Windows | M0 | https://git-scm.com/download/win | `git --version` |
| VS Code (optional) | M0 | https://code.visualstudio.com/ | |
| Google AI Studio API key | M2 | https://aistudio.google.com/ | Key stored in `.env` only |
| Supabase account and project | M2 | https://supabase.com/ | Project dashboard opens |
| Node.js LTS | M5 | https://nodejs.org/ | `node --version` |
| Vercel and Render accounts | M7 | https://vercel.com/ and https://render.com/ | Linked to GitHub |

All commands below are for **PowerShell**. Each block states the folder it must be run in.

---

## M0. Repository setup

**Goal:** a clean, reproducible project skeleton.

Run in the folder where you keep projects, for example `C:\Projects`:

```powershell
git clone https://github.com/Samarth6014/BudgetPrep-Exam-Prep-Assistant.git
cd BudgetPrep-Exam-Prep-Assistant
mkdir backend\ingestion, backend\data\raw, backend\data\processed, backend\tests
```

Run in `C:\Projects\BudgetPrep-Exam-Prep-Assistant\backend`:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
```

If PowerShell blocks `Activate.ps1`, run once: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`. The prompt shows `(.venv)` when the environment is active.

**Files added in this milestone:** `.gitignore` (ignores `.venv/`, `.env`, `__pycache__/`, `node_modules/`), `backend/requirements.txt`, `backend/.env.example`, `README.md`.

`.env.example` (names only, never real values):

```text
GEMINI_API_KEY=
DATABASE_URL=
ALLOWED_ORIGINS=http://localhost:5173
```

**Test:** `pytest` runs (with zero or one placeholder test) without errors.

---

## M1. Source pipeline

**Goal:** turn the six official PDFs into checked, paragraph-level chunks with full metadata. No embeddings or database yet, so extraction problems are found while the data is still easy to read.

**Install** (in `backend`, with `.venv` active):

```powershell
pip install pymupdf requests pytest
python -c "import pymupdf; print(pymupdf.__doc__)"
```

The last line should print a PyMuPDF version string.

**Files:**

| File | Purpose |
| --- | --- |
| `ingestion/sources.json` | One entry per speech: `doc_id`, year, type, official URL |
| `ingestion/download.py` | Download each PDF to `data/raw/`, record SHA-256 and date in `data/raw/manifest.json` |
| `ingestion/extract.py` | Page-by-page text with page numbers; remove headers, footers and page numbers; rejoin hyphenated words |
| `ingestion/chunk.py` | Split at printed paragraph numbers; attach heading and Part A/B; split long paragraphs; write `data/processed/chunks_<year>.jsonl` |
| `ingestion/report.py` | Quality report: paragraph gaps or repeats, empty pages, chunk length outliers |
| `tests/test_chunk.py` | Unit tests for paragraph splitting, using small text samples |
| `docs/extraction_check.md` | Manual spot-check results (10 paragraphs per document) |

**Run** (in `backend`):

```powershell
python -m ingestion.download
python -m ingestion.extract
python -m ingestion.chunk
python -m ingestion.report
pytest
```

**Expected output:** six PDFs in `data/raw/`, six JSONL files in `data/processed/`, and a report listing paragraph counts per document plus any problems.

**Tests:** EC-08 to EC-20 in [edgecase.md](edgecase.md).

**Done when:**

- All six PDFs downloaded with hashes recorded.
- No unexplained gaps in paragraph numbers.
- 10 random paragraphs per document match the PDF word for word.
- The statistics table in [dataset.md](dataset.md) is filled with measured values.

---

## M2. Embeddings and retrieval

**Goal:** search the chunks by meaning, always filtered by year.

**Setup:**

1. Create a Supabase project. In its SQL editor, enable pgvector and run `sql/schema.sql` (tables from [architecture.md](architecture.md), Section 5).
2. Create a Gemini API key in Google AI Studio.
3. Copy `.env.example` to `.env` and fill in `GEMINI_API_KEY` and `DATABASE_URL`. Never commit `.env`.

**Install** (in `backend`): the Google Gen AI SDK for Python, a PostgreSQL driver and `python-dotenv`. Exact package names and versions will be checked against current documentation and pinned in `requirements.txt` when this milestone starts.

**Files:** `ingestion/embed_load.py` (embed every chunk once and load it), `app/db.py`, `app/retrieval/search.py`, `evaluation/retrieval_eval.py`, `evaluation/retrieval_queries.json` (about 30 hand-written queries, each with the paragraph IDs a human judged relevant).

**Run** (in `backend`):

```powershell
python -m ingestion.embed_load
python -m evaluation.retrieval_eval
```

**Metrics** (explained so they can be defended in the viva):

- **Precision@5:** of the top 5 results, the fraction that are relevant. Average over all queries.
- **Recall@5:** of all relevant paragraphs for a query, the fraction found in the top 5.
- **MRR (Mean Reciprocal Rank):** for each query, 1 divided by the rank of the first relevant result; averaged over queries.
- **Latency:** time per search, measured.

**Done when:** metrics are computed from the labelled set and saved in `evaluation/results/`, and wrong-year leakage (EC-21) is impossible by construction and tested.

---

## M3. Topics and evidence check

**Goal:** offer only topics the speech can support for each year.

**Proposed topic list** (to be confirmed): Agriculture and Rural Development; Infrastructure; Taxation (Direct and Indirect); MSMEs and Industry; Health; Education and Skilling; Energy and Climate; Defence; Financial Sector; Social Welfare; Fiscal Policy and Deficit; Employment.

Each topic gets a plain-language description used as its search query.

**Files:** `app/topics.py`, a script that computes `topic_availability` for every (year, topic) pair.

**Done when:** the threshold is chosen using the labelled set, and every topic shown for a year has at least about five distinct supporting paragraphs (EC-04, EC-22 to EC-24).

---

## M4. Grounded summary and MCQs

**Goal:** the main `/api/study` endpoint, with validation in code.

**Install** (in `backend`): FastAPI and Uvicorn (versions checked and pinned at this milestone).

**Files:**

| File | Purpose |
| --- | --- |
| `app/main.py` | FastAPI app, endpoints, CORS, error handling |
| `app/config.py` | Loads environment variables; fails fast if one is missing (EC-50) |
| `app/generation/prompts/study_v1.txt` | Versioned prompt |
| `app/generation/generate.py` | Builds the prompt from retrieved chunks; calls Gemini with a JSON schema |
| `app/validation/checks.py` | Citation, option, answer, number, distractor and duplicate checks |
| `tests/test_validation.py` | Tests using hand-made good and bad MCQs (no API calls) |

**Run locally** (in `backend`):

```powershell
uvicorn app.main:app --reload
```

Open http://127.0.0.1:8000/docs to try the endpoints in the browser.

**Done when:** validation tests pass, edge cases EC-21 to EC-43 behave as specified, and results for a few (year, topic) pairs are checked by hand against the source paragraphs.

---

## M5. Frontend and quiz

**Goal:** a clean interface for students.

**Create the app** (in the repository root):

```powershell
npm create vite@latest frontend -- --template react
cd frontend
npm install
```

Tailwind CSS is then added following its current Vite setup guide (checked at this milestone).

**Screens:**

1. Choose a Budget year (and speech, for 2024-25).
2. Choose a topic from the available list.
3. Summary with a "View source" link on each point.
4. Quiz: five questions, select answers, submit.
5. Results: score, correct answers, explanations, "View source" for each question.

**Run** (in `frontend`, with the backend running):

```powershell
npm run dev
```

Open http://localhost:5173.

**Done when:** the full flow works locally, including loading, error and insufficient-evidence states (EC-48, EC-51 to EC-55).

---

## M6. Testing and evaluation

**Goal:** honest, measured results for the report and viva.

- Run every case in [edgecase.md](edgecase.md) and record actual results.
- **MCQ review:** for a sample of generated questions, a human marks each for correctness, single clear answer, explanation faithfulness and citation accuracy. Report the counts and percentages actually observed.
- **Summary review:** each summary point checked against its cited paragraph.
- **System:** response time and error rate measured over a set number of requests.

Only metrics with real test data are reported. Failures are reported too.

---

## M7. Deployment and demo

**Goal:** a public, working demo.

1. Deploy the backend to Render from GitHub; set environment variables in Render's dashboard.
2. Deploy the frontend to Vercel; set the backend URL as an environment variable.
3. Set `ALLOWED_ORIGINS` to the Vercel URL.
4. Write a demo script using only features that work, with a backup plan (cached results) if the network or LLM quota fails.
5. Prepare viva notes on RAG, embeddings, chunking, vector search, validation and limitations.

**Before every demo:** open `/api/health` and the Supabase dashboard a few minutes early to wake both services.

---

## 4. Ways of working

- One branch and pull request per milestone, with run steps and test results in the description.
- No API keys in code or Git. `.env` stays local.
- Model output is always treated as untrusted until validated.
- Working features are preserved; changes are small and tested.
- Documentation is updated when the implementation changes, so diagrams and the report match the code.

## 5. Decisions needed before coding

1. Approve the technology stack in [architecture.md](architecture.md), Section 12.
2. Approve the six speeches in [dataset.md](dataset.md).
3. Approve or edit the topic list in M3.
4. Choose the behaviour for fewer than five valid questions ([edgecase.md](edgecase.md), Section 8).

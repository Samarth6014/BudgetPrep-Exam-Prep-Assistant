# BudgetPrep — Exam Prep Assistant

**Version:** 7 (8 December 2026)  
**Domain:** EdTech / Competitive Exam Preparation  
**Status:** Proposed system (UI prototype implemented; full backend RAG & Supabase integration in progress)

---

## 1. Overview

**BudgetPrep** is a responsive web application designed for UPSC, Banking, SSC, and other competitive-exam aspirants to study India's Union Budget directly from the official Budget speeches.

A student selects:
1. A **Budget year** (2016–17 to 2026–27).
2. **Interim or Full** speech (for years with two speeches: `2019-20` and `2024-25`).
3. A **Topic** available for that specific speech.

Using a retrieval-augmented generation (RAG) pipeline, BudgetPrep retrieves relevant paragraphs from the selected speech, generates a concise topic summary, and produces **exactly five multiple-choice questions (MCQs)**—each linked to its original source paragraph, paragraph number, page number, and official PDF reference. Students can also take timed examinations with anti-cheating rules, review detailed results, and track progress on a personal dashboard with streaks, badges, and levels.

### Problems Solved
- **Speech length:** 22 to 77 pages and 97 to 191 numbered paragraphs per speech (1,853 paragraphs / ~117,000 words across the 12 measured speeches).
- **Inconsistent headings:** The same subject appears under different headings each year, making cross-year tracking via contents pages difficult.
- **Interim vs. Full confusion:** `2019-20` and `2024-25` each have both an Interim and a Full speech.
- **Unverified coaching notes & AI hallucinations:** Coaching notes rarely cite paragraph numbers, and general AI chatbots mix up years or invent figures.

---

## 2. Target Users

- UPSC Civil Services aspirants
- Banking examination aspirants (IBPS, SBI, RBI)
- SSC aspirants
- Candidates for other government competitive examinations
- Learners seeking primary-source understanding of the Union Budget

---

## 3. Dataset Inventory (`data/`)

All Budget facts are sourced **exclusively** from `data/` (never fetched live from external websites during answering). Official `indiabudget.gov.in` URLs are stored only as metadata for re-downloading missing files and linking citations to the official PDF.

### Current PDFs in `data/` (12 of 13 speeches)
| Budget Year | Speech Type | Filename in `data/` | Status |
| :--- | :--- | :--- | :--- |
| 2016–17 | Full | `bs201617.pdf` | Available |
| 2017–18 | Full | `bs201718.pdf` | Available |
| 2018–19 | Full | `bs201819.pdf` | Available |
| 2019–20 | Interim | `bs201920(I).pdf` | Available |
| 2019–20 | Full | `bs201920.pdf` | Available |
| 2020–21 | Full | `bs202021.pdf` | Available |
| 2021–22 | Full | `bs202122.pdf` | Available |
| 2022–23 | Full | `bs202223.pdf` | Available |
| 2023–24 | Full | `bs2023_24.pdf` | Available |
| 2024–25 | Interim | `bs2024_25(I).pdf` | Available |
| 2024–25 | Full | `bs2024_25.pdf` | Available |
| 2025–26 | Full | `bs2025_26.pdf` | Available |
| 2026–27 | Full | *(pending)* | Pending |

Each paragraph chunk stores:
- Budget year & speech type (`Interim` / `Full`)
- Printed paragraph number & page number
- Official PDF reference URL

---

## 4. Core Requirements

### A. Study & RAG Pipeline
- Year, speech type (Interim/Full), and per-speech topic selection.
- Gemini embeddings + speech-filtered semantic retrieval (`pgvector`).
- Gemini structured JSON generation for topic summaries and 5 MCQs.
- Strict backend validation (every cited paragraph must be retrieved; answers and numbers must appear in the cited paragraph; 4 distinct options; reject ambiguous/"all of the above"/negative questions).
- Validated per-speech, per-topic question bank.

### B. Examination Module
- Configurable question sets (e.g., 5, 10, 15, 20) drawn only from the validated question bank.
- Fixed total duration with countdown timer and complexity-scaled per-question time allocations.
- **Scoring:** `+1` base mark per correct answer; `0` for wrong/unanswered; time bonus (`0.5 × unused share`) for correct answers only. Base and bonus shown separately.
- **Anti-cheating:** Pre-exam rules acceptance; Page Visibility & window-focus detection auto-terminates and submits recorded answers on tab switch/minimization.

### C. Dashboard & Gamification
- Performance graphs, topic-wise strengths/weaknesses, improvement tracking, exam history, streaks, badges, and levels.

### D. Accounts & Reliability
- Supabase Auth with Row Level Security (RLS).
- Clear loading, error, unavailable-topic, and insufficient-evidence states.

---

## 5. Guardrails (Must Not Do)

- **No hallucination:** Never use external/general model knowledge to complete facts, questions, or explanations.
- **No cross-speech mixing:** Never mix different years or Interim/Full speeches within one summary or question.
- **No forced questions:** Never create weak/unsupported questions just to reach 5; return *"insufficient source material"* when evidence is lacking.
- **Verbatim sources:** Never alter or reword official text in the source viewer.
- **No unvalidated exam items:** Never display unvalidated questions in an exam.
- **Security:** Never expose API keys in the frontend/repo or allow cross-user data access.

---

## 6. Tech Stack & Architecture

- **Frontend:** React + Vite + Tailwind CSS (Glassmorphism + Bento UI, responsive) — deployed on Vercel
- **Backend:** Python + FastAPI — deployed on Render
- **Database & Vector Search:** Supabase PostgreSQL with `pgvector`
- **Auth:** Supabase Auth with Row Level Security
- **AI & PDF:** Gemini embeddings & structured JSON output; PyMuPDF for PDF extraction

---

## 7. Implementation Phases (1–13)

1. **Setup:** Project structure, Python env, Git, Supabase & Gemini accounts.
2. **Data Collection:** Collect 13 official PDFs into `data/raw/` with SHA-256 `manifest.json`.
3. **Data Cleaning:** PyMuPDF extraction, header/footer removal, rupee/ligature/hyphen fixes.
4. **Chunking:** Paragraph-level chunks with year, speech, part, heading, paragraph number, and page.
5. **Embedding:** Gemini embeddings stored in Supabase `pgvector`.
6. **Retrieval:** Speech-filtered semantic search, similarity threshold, Precision@5 / Recall@5 / MRR.
7. **Generation & Validation:** Structured JSON summaries & 5 MCQs, backend validation, question bank.
8. **Auth & User Data:** Supabase Auth, user tables, RLS.
9. **Examination Module:** Timers, time-bonus scoring, tab-switch auto-submit, results.
10. **Dashboard & Gamification:** Graphs, streaks, badges, levels.
11. **Frontend Polish:** Glassmorphism + Bento UI, responsive design, state handling.
12. **Testing & Evaluation:** Unit, integration, E2E tests, retrieval & citation accuracy metrics.
13. **Deployment & Demo:** Vercel + Render + Supabase deployment, demo & viva prep.

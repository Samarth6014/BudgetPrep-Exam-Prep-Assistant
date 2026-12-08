# BudgetPrep — Phase 8 Testing & Evaluation Report

**Date:** 8 December 2026  
**Checklist:** [edgecases.md](./edgecases.md) (`EC-SEC`, `EC-VAL`, and Phases 1–7)

---

## 1. Automated Test Suite Summary

Ran `backend\.venv\Scripts\python.exe -m pytest -v`:
- **Total:** **40 passed, 0 failed** in **3.16s** (external APIs—Supabase, Gemini, Groq—are mocked in unit/API tests).

| Test File | Scope | Passed | Failed |
| :--- | :--- | :---: | :---: |
| [test_health.py](../tests/test_health.py) | Phase 0 FastAPI `TestClient` & core imports | 3 | 0 |
| [test_phase1_cleaning.py](../tests/test_phase1_cleaning.py) | Phase 1 PyMuPDF cleaning, rupee/ligatures/hyphens, garbled verse | 4 | 0 |
| [test_phase2_chunking.py](../tests/test_phase2_chunking.py) | Phase 2 atomic chunks (`1,851` total), heading sanitizer, `speech_id` isolation | 3 | 0 |
| [test_phase3_embeddings.py](../tests/test_phase3_embeddings.py) | Phase 3 768-dim validation, L2 norm, resumable backup, mocked search | 4 | 0 |
| [test_phase4_retrieval.py](../tests/test_phase4_retrieval.py) | Phase 4 speech filter, topic sanitization, caching, deduplication, evidence gate | 4 | 0 |
| [test_phase5_generation.py](../tests/test_phase5_generation.py) | Phase 5 `openai/gpt-oss-20b` config, strict `json_schema`, fallback, budget/truncation | 3 | 0 |
| [test_phase6_guardrails.py](../tests/test_phase6_guardrails.py) | Phase 6 allowlist refusals, red-team rejections, no-padding | 4 | 0 |
| [test_phase6c_timeline.py](../tests/test_phase6c_timeline.py) | Phase 6C cross-speech timeline, `"not covered this year"`, anti-blending | 3 | 0 |
| [test_phase7_api.py](../tests/test_phase7_api.py) | Phase 7 FastAPI endpoints & exam lifecycle | 3 | 0 |
| [test_phase8_security_and_validation.py](../tests/test_phase8_security_and_validation.py) | Phase 8 `EC-SEC`, `EC-VAL`, and P7.2 frontend-to-backend route contract | 9 | 0 |

---

## 2. Live HTTP Server Probe (P7.2 Confirmation)

Started `uvicorn main:app` from `backend/` on port `8011` and probed endpoints over HTTP:
- Initial probe caught a real bug: `GET /source` used a relative `Path("data/processed/all_chunks.jsonl")`, which returned `404` when `uvicorn` ran with `cwd=backend`. Fixed to resolve relative to `backend/main.py`'s repo root.
- Re-probe results:
  - `GET /health` → `200`
  - `GET /speeches` → `200`
  - `GET /topics?year=2025-26&speech=Full` → `200`
  - `GET /source?year=2025-26&speech=Full&para=22` → `200`
  - `GET /dashboard` → `200`
  - `POST /exam/setup` → `200`
- **Frontend build:** `cd frontend; npm run build` — **43 modules transformed**, built in **3.62s**.

---

## 3. Priority Checklist (`EC-SEC` & `EC-VAL`)

### `EC-SEC` (Security)
- `EC-SEC-01` (No secrets in `frontend/dist/`): **Passed**
- `EC-SEC-03` (CORS restricted to configured origins, no `*`): **Passed**
- `EC-SEC-04` / `EC-EXS-07` (`POST /exam/setup` strips `correct_index` and `explanation`): **Passed**
- `EC-SEC-06` (Error responses omit tracebacks and env keys): **Passed**
- `EC-SEC-02`, `EC-SEC-05`, `EC-SEC-07`, Supabase RLS (`EC-AUTH-06`–`09`): **Not yet tested against live Supabase** (blocked on live `.env` credentials)

### `EC-VAL` (Validation)
- `EC-VAL-01` / `EC-VAL-02` (Unretrieved / cross-speech citations rejected): **Passed**
- `EC-VAL-03` (Answer text not in cited paragraph rejected): **Passed**
- `EC-VAL-05` / `EC-VAL-06` / `EC-VAL-13` (Number grounding, Indian grouping `1,50,000`, `%`/`per cent`, metadata year/para exemption): **Passed**
- `EC-VAL-07` / `EC-VAL-08` / `EC-VAL-09` / `EC-VAL-10` / `EC-VAL-15` (Negative stems, "all of the above", duplicate options, option count != 4, no padding below 5): **Passed**

---

## 4. Open Gaps / Not Yet Measured
- **Live retrieval & generation metrics (Precision@5, Recall@5, MRR, citation accuracy on live Groq outputs):** Pending live `GEMINI_API_KEY`, `GROQ_API_KEY`, and `SUPABASE_URL`/`SUPABASE_SERVICE_KEY` in `.env`.
- **Browser E2E tests (Playwright):** Not yet installed or run (e.g. live browser `visibilitychange` tab-switch termination flow).

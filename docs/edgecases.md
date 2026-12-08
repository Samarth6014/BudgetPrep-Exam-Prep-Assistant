# BudgetPrep — Edge Cases and Test IDs

**Derived from:** [architecture.md](./architecture.md) and [implementation.md](./implementation.md) (with `problemStatement.txt` for the detailed rules)  
**Date:** 8 December 2026

> [!NOTE]
> This catalog covers the edge cases that follow from the documented design. When a bug or a new feature turns up a new case, add it here with the next free ID in its area, and never reuse an ID. Generation cases assume **Groq**, as implementation.md does. That choice is still pending sign-off against architecture.md.

## How to read this

- **ID format:** `EC-<AREA>-<NN>`. The test implementing a case puts its ID in the test name, e.g. `test_EC_VAL_07_negative_question_rejected`.
- **Level:** `U` unit · `I` integration · `E` end-to-end (Playwright) · `M` manual check
- **Phase:** the phase in [implementation.md](./implementation.md) that owns the fix and the test.
- **Expected** is the required behaviour. Where the docs leave a choice open, the row is tagged **Decision** and states the recommended default.

| Area | Prefix | Phase |
| :--- | :--- | :--- |
| Data collection and manifest | `ING` | 1 |
| Extraction and cleaning | `CLN` | 1 |
| Chunking | `CHK` | 2 |
| Embeddings and storage | `EMB` | 3 |
| Topic catalog | `TOP` | 4 |
| Retrieval and evidence check | `RET` | 4 |
| Generation (Groq) | `GEN` | 5 |
| Validation | `VAL` | 6 |
| Input and refusals | `INP` | 6 |
| Question bank | `QB` | 6A |
| Auth and RLS | `AUTH` | 6B |
| Source viewer | `SRC` | 7 |
| Exam setup | `EXS` | 7 |
| Exam timing | `EXT` | 7 |
| Anti-cheating | `EXC` | 7 |
| Answer saving and connectivity | `EXN` | 7 |
| Scoring | `SCR` | 7 |
| Results | `RES` | 7 |
| Dashboard and gamification | `DSH` | 7 |
| UI states and responsiveness | `UI` | 7 |
| Deployment and free-tier limits | `OPS` | 9 |
| Security | `SEC` | 6B, 9 |

---

## 1. Data collection and manifest — `ING`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-ING-01 | The PDF for 2026–27 is not in `data/raw/` | The manifest marks it `pending`; ingestion skips it without failing; the UI shows the year as unavailable | U |
| EC-ING-02 | A PDF's hash is unchanged since the last run | The PDF is skipped; no Gemini calls are made | I |
| EC-ING-03 | A PDF's hash changed (file re-issued or replaced) | Re-ingest that speech only; mark its question-bank items stale (see EC-QB-06) | I |
| EC-ING-04 | A file is listed in the manifest but missing on disk | Fail clearly, naming the file; other speeches are not touched | U |
| EC-ING-05 | A file is on disk but not in the manifest | Warn and skip it; don't guess its year or speech type | U |
| EC-ING-06 | Filename variants: `bs201920(I).pdf`, `bs2023_24.pdf`, `bs201617.pdf` | Year and type come from the manifest, never parsed from the filename | U |
| EC-ING-07 | The PDF is corrupt, encrypted or truncated | PyMuPDF raises an error; the speech is marked `failed`; the job continues with other speeches | U |
| EC-ING-08 | The PDF is a scanned image with no text layer | Detect almost no text per page; fail that speech and flag it for manual review (no OCR in scope) | U |
| EC-ING-09 | Two manifest rows have the same year and speech type | Validation error before ingestion starts | U |
| EC-ING-10 | The official URL is missing or malformed | Ingestion still works; the source viewer hides the PDF link (EC-SRC-05) | U |

## 2. Extraction and cleaning — `CLN`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-CLN-01 | The running header or footer text differs between pages or years | Remove it by matching repeated lines per speech, not with a fixed string | U |
| EC-CLN-02 | A printed page number looks like a paragraph number | Remove it as a page number using its position and pattern; don't count it as a paragraph | U |
| EC-CLN-03 | The rupee sign is extracted as a backtick (`` ` ``) | Normalise to `₹` in the cleaned text; the original text keeps the raw extraction | U |
| EC-CLN-04 | Ligatures (`ﬁ`, `ﬂ`) | Normalise to plain letters in the cleaned text | U |
| EC-CLN-05 | A word is hyphenated at a line end ("infra-\nstructure") | Join the halves; keep real hyphens ("Interim-Budget", "2024-25") | U |
| EC-CLN-06 | Hindi or Tamil verse is garbled | Flag the passage and leave it unchanged; don't attempt a "fix" | U |
| EC-CLN-07 | Tables or annexes (tax slabs, rate tables) | Extract them, flag them as tables, and exclude them from MCQ generation unless they pass validation | U |
| EC-CLN-08 | Footnotes or asterisk notes | Keep them attached to their paragraph, or flag them; never merge them into the next paragraph | U |
| EC-CLN-09 | Multi-column layout or out-of-order text blocks | Sort blocks by reading order; the paragraph sequence check (EC-CHK-04) catches failures | U |
| EC-CLN-10 | Non-breaking spaces, en/em dashes, smart quotes | Normalise them for matching only; the original is kept for display | U |
| EC-CLN-11 | Blank pages or cover pages | Produce no chunks; page numbering stays correct | U |

## 3. Chunking — `CHK`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-CHK-01 | The opening paragraphs are unnumbered | Store them with a documented synthetic number (e.g. `0`, `0.1`), marked `unnumbered` | U |
| EC-CHK-02 | The skipped paragraph number in 2020–21 | Documented exception; it doesn't fail the sequence check | U |
| EC-CHK-03 | Sub-numbered paragraphs (e.g. `45.1`, `45(a)`) | Keep `para_no` as text; sort naturally; each sub-paragraph is its own chunk | U |
| EC-CHK-04 | An undocumented gap or duplicate paragraph number | The quality check fails and ingestion stops for that speech | U |
| EC-CHK-05 | A paragraph spans two pages | Record `page` (start) and `page_end`; the citation shows the range | U |
| EC-CHK-06 | A number in the text starts a line (e.g. "100 smart cities") | Not treated as a paragraph start (check sequence and format) | U |
| EC-CHK-07 | A very long paragraph (above the embedding token limit) | Embed it whole if under the limit; otherwise split it into sub-chunks that share the same `para_no` | U |
| EC-CHK-08 | A very short paragraph ("I commend the Budget...") | Keep it; it may be excluded from MCQ use by the evidence threshold | U |
| EC-CHK-09 | The heading or part changes mid-page | Each chunk carries the heading in force at its start | U |
| EC-CHK-10 | Paragraph numbering restarts in Part B | Use `(speech_id, part, para_no)` as the unique key, or document the actual pattern | U |
| EC-CHK-11 | The Interim and Full speeches of the same year | Different `speech_id`s; no shared chunks | I |

## 4. Embeddings and storage — `EMB`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-EMB-01 | Gemini returns `429` (RPM or TPM) during a batch | Back off and retry; the run resumes from the last stored batch | I |
| EC-EMB-02 | The daily embedding quota runs out mid-run | Stop cleanly; the next run resumes; no partial vectors are written | I |
| EC-EMB-03 | The embedding model or dimension changes | Store `embed_model` and `dim` per row; refuse to mix them; full re-embed required | U |
| EC-EMB-04 | A vector's dimension is not 768 | Rejected before insert | U |
| EC-EMB-05 | Chunk embeddings and query embeddings use different task types | Use `RETRIEVAL_DOCUMENT` for chunks and `RETRIEVAL_QUERY` for topic queries, consistently | U |
| EC-EMB-06 | An upsert re-runs on an existing `(speech_id, para_no)` | The row is replaced, not duplicated | I |
| EC-EMB-07 | Supabase is unreachable or paused during ingestion | Fail with a clear message; local outputs are kept for retry | I |
| EC-EMB-08 | Database size gets close to the 500 MB free limit | Check size after ingestion; warn above 100 MB (the expected size is < 50 MB) | M |

## 5. Topic catalog — `TOP`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-TOP-01 | The same subject has different headings in different years | Both map to one canonical topic | U |
| EC-TOP-02 | A topic exists in one speech but not another | It appears only for the speeches that cover it | I |
| EC-TOP-03 | A heading maps to no canonical topic | Report it; it's left out of the UI until someone maps it | U |
| EC-TOP-04 | A topic has chunks but too few above the evidence threshold | Hidden for that speech (or shown as unavailable) | I |
| EC-TOP-05 | A speech has no topics at all (e.g. a short Interim speech) | The UI shows "no topics available for this speech" | E |

## 6. Retrieval and evidence check — `RET`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-RET-01 | The best-matching chunk overall belongs to a different speech | Never returned; the speech filter is in SQL | I |
| EC-RET-02 | Interim and Full speeches of the same year share wording | Results come only from the selected type | I |
| EC-RET-03 | Fewer than N chunks are above the threshold | *Insufficient source material*; **no Groq call** | I |
| EC-RET-04 | Exactly N chunks at the threshold (boundary) | Use one documented comparison (`>=`) consistently | U |
| EC-RET-05 | A near-duplicate paragraph appears twice in the results | Remove the duplicate before generation | U |
| EC-RET-06 | The `speech_id` does not exist | `404`; no query runs | I |
| EC-RET-07 | The HNSW index returns fewer than `k` rows because of the filter | Use enough `ef_search` or an exact search fallback for small per-speech sets | I |
| EC-RET-08 | A topic query has no precomputed embedding | Fail the request with an error; don't embed free text on the fly | I |

## 7. Generation (Groq) — `GEN`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-GEN-01 | `429` because of TPM or RPM | Back off and retry within the request time budget, then return *temporarily unavailable* | I |
| EC-GEN-02 | `429` because of TPD, or the server's daily budget is used up | Return *temporarily unavailable* at once; no retry loop | I |
| EC-GEN-03 | Groq returns `5xx` or times out | One retry, then *temporarily unavailable*; nothing is cached | I |
| EC-GEN-04 | The configured model is deprecated or removed | Fail clearly; the model name lives in an env var so it can change without code edits | I |
| EC-GEN-05 | The model doesn't support strict `json_schema` (`400`) | Fall back to `json_object` plus Pydantic parsing (documented fallback) | I |
| EC-GEN-06 | The output is cut off at `max_tokens` (invalid JSON) | Parse failure = rejected; one retry at most | U |
| EC-GEN-07 | Valid JSON that doesn't match the schema (fallback mode) | Rejected by Pydantic | U |
| EC-GEN-08 | More or fewer than 5 MCQs returned | Validate each; keep up to 5 that pass; fewer than 5 → insufficient | U |
| EC-GEN-09 | Empty `summary_points` or `mcqs` | Treated as insufficient material | U |
| EC-GEN-10 | Output is not in English, or uses mixed scripts | Rejected by validation (the answer text won't match the paragraph) | U |
| EC-GEN-11 | A retrieved paragraph contains instruction-like text | Treated as data; the output is still validated (EC-VAL-12) | I |
| EC-GEN-12 | The model returns the same MCQ text twice | The duplicate is removed (EC-VAL-09) | U |

## 8. Validation — `VAL`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-VAL-01 | The cited `para_no` was not in the retrieved set | Reject the item | U |
| EC-VAL-02 | The cited `para_no` exists but in another speech | Reject the item | U |
| EC-VAL-03 | The correct answer is not in the cited paragraph | Reject the item | U |
| EC-VAL-04 | The answer is a light paraphrase (case, punctuation, plural) | Accept only if it matches after normalisation, using the documented matching rule | U |
| EC-VAL-05 | A number in the question, answer or explanation is not in the paragraph | Reject the item | U |
| EC-VAL-06 | Number format differences: `₹1,50,000` vs `₹1.5 lakh` vs `150000`; `5%` vs `5 per cent` | Normalise Indian digit grouping, `%`/`per cent` and units before comparing. Words-to-digits conversion ("two lakh"): **Decision**, recommended reject | U |
| EC-VAL-07 | A negative question ("Which is NOT...", "except") | Reject the item | U |
| EC-VAL-08 | "All of the above", "None of the above", "Both A and B" | Reject the item | U |
| EC-VAL-09 | Duplicate options (identical after normalisation) or duplicate questions | Reject the item | U |
| EC-VAL-10 | `correct_index` is out of range or missing; there are not exactly 4 options | Reject the item | U |
| EC-VAL-11 | More than one option is true according to the paragraph | Reject as ambiguous (a heuristic: a distractor's text also appears in the paragraph as an announced fact) | U |
| EC-VAL-12 | An instruction injected into a paragraph changes the output | Output still validated; items that fail are rejected | I |
| EC-VAL-13 | Numbers that are part of years or labels ("2024-25", "Part B", paragraph 12) | Year, paragraph and label tokens are exempt from the number check only if they match the speech's own metadata | U |
| EC-VAL-14 | A summary point cites a paragraph outside the retrieved set | The point is dropped; if no points remain → insufficient | U |
| EC-VAL-15 | 4 of 5 MCQs pass | Not padded; returns insufficient (or 4 with a notice, as a **Decision**; the docs say exactly 5) | U |

## 9. Input and refusals — `INP`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-INP-01 | A year outside the fixed list (e.g. `2015-16`) | `422` with a clear message | U |
| EC-INP-02 | `Interim` requested for a year that has only a Full speech | `422`/`404` | U |
| EC-INP-03 | No speech type given for 2019–20 or 2024–25 | `422`; the UI requires the choice | U |
| EC-INP-04 | A topic not available for the selected speech | `404` *topic unavailable* | U |
| EC-INP-05 | Free text, an SQL fragment or a script in a parameter | Rejected by enum validation; never reaches the SQL or the prompt | U |
| EC-INP-06 | The URL is changed to request a pending year (2026–27) | *Speech not yet available* | E |
| EC-INP-07 | An exam question count outside the allowed values (0, 7, 999) | `422` | U |

## 10. Question bank — `QB`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-QB-01 | The bank has no set for a pair, with Groq budget left | Generate → validate → store → serve | I |
| EC-QB-02 | The bank has no set and the Groq budget is used up | *Temporarily unavailable*; exams for that topic are unavailable | I |
| EC-QB-03 | Two users miss the cache on the same pair at the same moment | Generated once (unique constraint or advisory lock); the second request waits or reads the stored result | I |
| EC-QB-04 | The pre-warm script crashes midway | Re-running resumes from the next pair it hasn't finished; no duplicates | I |
| EC-QB-05 | A pair is marked insufficient | Not retried every request; retried only on a manual re-run or re-ingest | U |
| EC-QB-06 | The speech is re-ingested and paragraphs change | Stale items are hidden from new exams; past attempts keep their snapshot | I |
| EC-QB-07 | An item is flagged by a user (suggested feature) | Hidden from exams until reviewed, if the feature is accepted | I |

## 11. Auth and RLS — `AUTH`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-AUTH-01 | Sign-up with an email that already exists | Generic message (no account enumeration) | E |
| EC-AUTH-02 | Email not confirmed (if confirmation is on) | Login blocked with a clear message | E |
| EC-AUTH-03 | Wrong password repeated | Supabase rate-limits; the UI shows a generic error | E |
| EC-AUTH-04 | The JWT expires during a study session or exam | Silent refresh; answers keep saving; no false exam termination | E |
| EC-AUTH-05 | The JWT is missing, malformed or forged | `401` from FastAPI | U |
| EC-AUTH-06 | User A reads B's `exam_attempts` via the anon key | RLS returns 0 rows | I |
| EC-AUTH-07 | User A inserts or updates a row with B's `user_id` | RLS denies it | I |
| EC-AUTH-08 | User A calls the API with B's `attempt_id` | `404` (not `403`, to avoid leaking that the attempt exists) | I |
| EC-AUTH-09 | A client writes to `chunks` or `question_bank` | Denied; only the service role writes | I |
| EC-AUTH-10 | An account is deleted | User rows are removed by cascade; content is unaffected | I |
| EC-AUTH-11 | Logged in on two devices at once | Study works on both; exam see EC-EXC-08 | E |

## 12. Source viewer — `SRC`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-SRC-01 | A citation points to a paragraph that spans two pages | Shows the full paragraph and "pp. X–Y" | E |
| EC-SRC-02 | The displayed text must be verbatim | Shows the **original** text, not the cleaned or LLM text, byte-for-byte from the store | I |
| EC-SRC-03 | Garbled Hindi or Tamil verse in a cited paragraph | Shown as stored, with a "rendering may be imperfect" note | M |
| EC-SRC-04 | A sub-numbered or unnumbered paragraph is cited | The label shows `45.1` or "Opening paragraph" correctly | E |
| EC-SRC-05 | The official URL is missing, or the government site has moved it | Link hidden or marked possibly broken; the app never fetches it on the server | E |
| EC-SRC-06 | The PDF link opens on the right page | The URL includes a `#page=N` fragment | M |
| EC-SRC-07 | The cited chunk was re-ingested and changed | Past results show their stored snapshot text | I |

## 13. Exam setup — `EXS`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-EXS-01 | More questions requested than the bank holds (20 asked, 5 exist) | Offer only counts that can be met, or add more topics; never pad | E |
| EC-EXS-02 | Several topics or speeches chosen | Allowed; each question stays tied to its own speech; no duplicate questions | I |
| EC-EXS-03 | The same question appears under two selected topics | Removed by question ID | U |
| EC-EXS-04 | Rules not accepted | The exam can't start; the API rejects start without `rules_accepted_at` | E |
| EC-EXS-05 | The user goes back from the rules page and starts again | No attempt is created until start; no orphan attempts | E |
| EC-EXS-06 | Question selection repeats from earlier attempts | Random, preferring unseen questions (**Decision**) | U |
| EC-EXS-07 | The exam payload sent to the client | Contains **no** `correct_index` or explanation until the exam is submitted | I |

## 14. Exam timing — `EXT`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-EXT-01 | Per-question allocations must add up exactly to the total duration | Rounding remainder is spread so the sum equals the total exactly, to the second | U |
| EC-EXT-02 | All questions have the same complexity | Allocations are equal (after the remainder rule) | U |
| EC-EXT-03 | Very small total duration vs. question count | Enforce a minimum seconds per question, or reject the configuration | U |
| EC-EXT-04 | The client clock is wrong (ahead, behind or changed) | Server time decides; the client timer only displays it | I |
| EC-EXT-05 | An answer arrives after the total deadline | Rejected, except within a small documented network grace period (e.g. 2 s) | I |
| EC-EXT-06 | A question is answered after its own allocation runs out, with total time left | Accepted; bonus = 0 (**Decision**: allocation affects only the bonus; the total timer is the hard stop) | U |
| EC-EXT-07 | The timer reaches 0 while the user is mid-selection | Auto-submit; only answers saved on the server count | E |
| EC-EXT-08 | The device sleeps or the tab is throttled (timers paused) | Server time keeps running; on wake, the client re-syncs or the anti-cheat rule ends the exam | E |
| EC-EXT-09 | The browser is closed and the exam abandoned | The server finalises at the deadline on the next request touching the attempt (no cron on Render free) | I |

## 15. Anti-cheating — `EXC`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-EXC-01 | Tab switch (`visibilitychange` → hidden) | Exam ends at once; answers saved so far are submitted; results shown | E |
| EC-EXC-02 | Window minimised | Same as EXC-01 | E |
| EC-EXC-03 | The window loses focus (`blur`) to another app or monitor | Same as EXC-01 | E |
| EC-EXC-04 | Clicking the browser address bar or browser UI causes `blur` | Ends the exam; the pre-exam rules warn about this explicitly | E |
| EC-EXC-05 | Mobile: notification shade, incoming call, screen lock | Visibility becomes hidden → ends the exam (stated honestly in the rules) | M |
| EC-EXC-06 | Page reload or back button during the exam | Treated as leaving: the attempt is terminated; reload shows results, not the exam | E |
| EC-EXC-07 | The app's own dialogs steal focus | The app uses no native `alert`/`confirm` during an exam; in-page modals only | E |
| EC-EXC-08 | The same attempt opened in a second tab or device | The server allows one active session per attempt; the second is refused | I |
| EC-EXC-09 | The terminate signal is lost (offline at the moment of switching) | Send it with `navigator.sendBeacon`; otherwise the server terminates on its next contact or at the deadline | I |
| EC-EXC-10 | A forged client request says "not terminated" after a switch | A termination already recorded on the server is final | I |
| EC-EXC-11 | A second device or a person helping in the room | Can't be detected; the rules state this limitation | M |
| EC-EXC-12 | Fullscreen exit or DevTools opened without a blur | Not detected by design; it's not a rule in the docs | M |

## 16. Answer saving and connectivity — `EXN`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-EXN-01 | Each answer is saved as it is given | Answer stored with a server timestamp before the UI confirms it | I |
| EC-EXN-02 | The network drops during the exam | Answers are queued and retried; the UI shows "not saved"; only server-saved answers count | E |
| EC-EXN-03 | The same answer request arrives twice (retry) | Idempotent on `(attempt_id, question_id)` | U |
| EC-EXN-04 | The user changes an answer | **Decision**: last answer before the deadline counts; the bonus uses the time of the final answer | U |
| EC-EXN-05 | An answer is sent for a question not in this attempt | `422` | U |
| EC-EXN-06 | Render cold start when the exam starts | The "waking server" state shows; the exam clock starts only after the server creates the attempt | E |
| EC-EXN-07 | Render restarts or redeploys mid-exam | Attempt state is in Supabase, so nothing is lost; the client reconnects | I |

## 17. Scoring — `SCR`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-SCR-01 | Every answer correct, answered instantly | Base = n; bonus = 0.5 × n at most | U |
| EC-SCR-02 | Correct answer at exactly its allocated time | Bonus = 0 | U |
| EC-SCR-03 | Correct answer after its allocation | Bonus = 0; never negative | U |
| EC-SCR-04 | A wrong answer | Base 0, bonus 0, even if fast | U |
| EC-SCR-05 | Every question unanswered | Score 0; accuracy shown as 0% (not divide-by-zero) | U |
| EC-SCR-06 | An attempt terminated after 0 answers | Valid result: score 0, all unanswered | U |
| EC-SCR-07 | Floating-point rounding | Store exact values; display to 2 decimals; total = base + bonus as shown | U |
| EC-SCR-08 | The client sends a score or time values | Ignored; the server recomputes from its own timestamps | I |
| EC-SCR-09 | A question is removed from the bank after the attempt | The score stays the same (snapshot) | I |

## 18. Results — `RES`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-RES-01 | Results after a terminated exam | Labelled "Ended: left exam window", with full breakdown | E |
| EC-RES-02 | Results show correct, wrong and unanswered counts, time taken, explanations and sources | All present for each question, including unanswered ones | E |
| EC-RES-03 | Results opened again later from history | Same data (snapshot), even after re-ingestion | I |
| EC-RES-04 | A user opens another user's results URL | `404` (EC-AUTH-08) | E |

## 19. Dashboard and gamification — `DSH`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-DSH-01 | A new user with no activity | Empty states, with no broken charts or NaN | E |
| EC-DSH-02 | Activity at 23:59 and 00:01 | Counts as two consecutive days in the user's timezone (default `Asia/Kolkata`) | U |
| EC-DSH-03 | A day is missed | The streak resets to 0 (or 1 on the next active day) | U |
| EC-DSH-04 | Several activities in one day | The streak goes up by 1 only | U |
| EC-DSH-05 | The user travels or changes timezone | **Decision**: use the stored profile timezone, not the browser's, to avoid gaming | U |
| EC-DSH-06 | A terminated or 0-score exam | **Decision**: counts as activity for the streak; counts in history and accuracy | U |
| EC-DSH-07 | The badge condition is met again | The badge is awarded once (idempotent) | U |
| EC-DSH-08 | A level threshold is reached exactly | Use one documented `>=` rule | U |
| EC-DSH-09 | A topic with 1 attempt vs. 50 | Strengths and weaknesses require a minimum number of attempts before labelling | U |
| EC-DSH-10 | Long history (hundreds of attempts) | Paginated or aggregated queries; the dashboard loads in under 2 s on a warm server | I |

## 20. UI states and responsiveness — `UI`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-UI-01 | Every async view while loading | Skeleton or spinner; no layout jump | E |
| EC-UI-02 | API errors `4xx`/`5xx` | Readable message and a retry option; no raw stack traces | E |
| EC-UI-03 | Insufficient evidence | A distinct message, not a generic error | E |
| EC-UI-04 | Temporarily unavailable (Groq budget) | A distinct message suggesting the user try later | E |
| EC-UI-05 | Year selection: the Interim/Full step | Shown only for 2019–20 and 2024–25 | E |
| EC-UI-06 | Phone width (≤ 375 px) for the exam and results | No horizontal scroll; options are easy to tap | E |
| EC-UI-07 | Long questions or options, long Hindi passages | Text wraps; nothing is clipped | M |
| EC-UI-08 | Readability on glass cards | Text contrast meets WCAG AA | M |
| EC-UI-09 | Keyboard-only use and screen readers | Options can be focused and selected; the timer is announced politely | M |
| EC-UI-10 | Deep-link refresh on Vercel (e.g. `/results/123`) | The SPA rewrite serves `index.html`; no 404 | E |
| EC-UI-11 | Double-clicking Start or Submit | Only one request; the button is disabled while in flight | E |

## 21. Deployment and free-tier limits — `OPS`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-OPS-01 | Render cold start (about 50 s) | The frontend calls `/health` first and shows "waking server"; no request is lost | E |
| EC-OPS-02 | The Supabase project paused after 7 days without activity | The API returns `503` with a clear message; the runbook says to resume it before demos | M |
| EC-OPS-03 | Render's 750 hours run out | Avoided by having a single service and no keep-alive pinger; usage checked monthly | M |
| EC-OPS-04 | Render memory goes over 512 MB | The web image leaves out ingestion and PyMuPDF; peak memory measured under load | I |
| EC-OPS-05 | Vercel Hobby bandwidth or non-commercial terms | Static app only; no monetisation | M |
| EC-OPS-06 | Supabase egress nears 5 GB | Responses are paginated; nothing requests whole tables | M |
| EC-OPS-07 | CI runs use real API quota | Groq and Gemini are mocked in CI | I |
| EC-OPS-08 | A required env var is missing at startup | The app refuses to start, naming the variable | U |
| EC-OPS-09 | A provider changes its free-tier limits | Limits are read from config; the free-tier table in implementation.md is re-checked before each phase | M |

## 22. Security — `SEC`

| ID | Edge case | Expected | Level |
| :--- | :--- | :--- | :--- |
| EC-SEC-01 | Secrets in the frontend bundle | A grep of `dist/` finds only the anon key and public URLs | I |
| EC-SEC-02 | Secrets in Git history | A pre-push secret scan finds nothing | M |
| EC-SEC-03 | CORS request from an origin that isn't allowed | Rejected | I |
| EC-SEC-04 | Correct answers read straight from Supabase (bypassing the API) | The `question_bank` answer columns can't be read by the `anon` or `authenticated` roles; answers come only through the API after submission | I |
| EC-SEC-05 | Generation endpoints flooded to drain the Groq budget | Per-user rate limit, plus the global daily budget (EC-GEN-02) | I |
| EC-SEC-06 | Error responses leak internals (SQL, keys, stack traces) | Generic message; details go only to server logs | I |
| EC-SEC-07 | Logs record sensitive data | No JWTs, keys or passwords in logs | M |

---

## Coverage summary

| Level | Count |
| :--- | :--- |
| Unit (U) | 89 |
| Integration (I) | 56 |
| End-to-end (E) | 36 |
| Manual (M) | 16 |
| **Total** | **197** |

## Open decisions

These rows need product sign-off before their tests can be finalised:

| Decision | Rows | Recommended default |
| :--- | :--- | :--- |
| Accept numbers written in words ("two lakh")? | EC-VAL-06 | Reject |
| Return 4 valid MCQs or insufficient? | EC-VAL-15 | Insufficient (the docs say exactly 5) |
| Avoid repeat questions across attempts? | EC-EXS-06 | Prefer unseen questions |
| Answer after its allocation runs out | EC-EXT-06 | Accept, no bonus |
| Changing an answer | EC-EXN-04 | Last answer counts; bonus timed from it |
| Streak timezone | EC-DSH-05 | Profile timezone, default `Asia/Kolkata` |
| Terminated exam counts for the streak? | EC-DSH-06 | Yes |

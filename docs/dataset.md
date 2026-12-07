# Dataset: Official Union Budget Speeches

**Status:** Proposed. The documents below have been identified on the official portal. They have not yet been downloaded, extracted or measured by project code. Figures marked *preliminary* come from an automated read of the PDFs on 7 December 2026 and must be confirmed in Milestone 1.

---

## 1. Purpose

BudgetPrep answers every question only from the text of official Union Budget speeches. This dataset is therefore the **only factual source** for summaries, MCQs, answers, explanations and citations. Nothing in the app may come from the language model's own general knowledge.

## 2. Source

| Item | Value |
| --- | --- |
| Publisher | Ministry of Finance, Government of India |
| Portal | https://www.indiabudget.gov.in/ |
| Speech archive | https://www.indiabudget.gov.in/bspeech.php (lists speeches from 1947-48 to 2025-26) |
| Current speech | Linked from the portal home page, not yet from the archive page |
| Format | PDF with a text layer (to be confirmed per file) |
| Language | English (Hindi versions are out of scope for version 1) |

## 3. Documents selected (version 1)

Six speeches covering the five most recent Budget years. 2024-25 has two speeches because 2024 was a general-election year (an interim Budget in February and a full Budget in July).

| # | `doc_id` | Budget year | Speech type | Official URL |
| --- | --- | --- | --- | --- |
| 1 | `bs2026_27` | 2026-27 | Full | https://www.indiabudget.gov.in/doc/Budget_Speech.pdf |
| 2 | `bs2025_26` | 2025-26 | Full | https://www.indiabudget.gov.in/doc/bspeech/bs2025_26.pdf |
| 3 | `bs2024_25` | 2024-25 | Full (July 2024) | https://www.indiabudget.gov.in/doc/bspeech/bs2024_25.pdf |
| 4 | `bs2024_25_interim` | 2024-25 | Interim (February 2024) | https://www.indiabudget.gov.in/doc/bspeech/bs2024_25(I).pdf |
| 5 | `bs2023_24` | 2023-24 | Full | https://www.indiabudget.gov.in/doc/bspeech/bs2023_24.pdf |
| 6 | `bs2022_23` | 2022-23 | Full | https://www.indiabudget.gov.in/doc/bspeech/bs202223.pdf |

**Important:** the 2026-27 file uses a generic name (`Budget_Speech.pdf`) that the portal is likely to reuse for next year's speech. The project therefore stores its own copy of every PDF and records a SHA-256 hash, so citations always point to the exact file used.

### Why these six

- Recent Budgets are what competitive-exam aspirants study most.
- All six are text PDFs from the same publisher with a consistent layout, which keeps extraction manageable.
- Speeches from 2008-09 to 2010-11 are published as HTML pages, and very old speeches may be scanned images needing OCR. These are left for future work.
- More years can be added later by adding one entry to `backend/ingestion/sources.json`.

### Size

Six documents is a **small, well-defined collection**, not a large dataset. Exact page, paragraph and word counts will be measured in Milestone 1 and recorded in Section 8.

## 4. Preliminary observations

From an automated read of two PDFs on 7 December 2026 (to be confirmed by inspection):

| Observation | 2025-26 | 2026-27 |
| --- | --- | --- |
| Text layer present | Yes | Yes |
| Delivered (as printed) | 1 February 2025 | 1 February 2026 |
| Pages | About 56 | At least 60 |
| Speech paragraphs numbered | Yes, 1 to 161 | Yes, 1 to 177 |
| Part A / Part B marked | Part B heading before paragraph 115 | Part A after paragraph 4, Part B from page 20 |
| Annexures | Yes | Annexure to Part A and Annexure to Part B |

What this means for the design:

1. **Paragraph numbers are printed in the speech.** BudgetPrep uses these printed numbers as citations, so no reference is ever invented.
2. **Section headings differ every year** (for example, 2025-26 uses "Agriculture as the 1st engine", while 2026-27 uses "First kartavya: to accelerate and sustain economic growth"). Topics shown to students therefore come from a fixed topic list matched by retrieval, not from the headings directly. Headings are still kept on every chunk as context.
3. **Annexures contain tables** (mainly tax rate changes). They have no paragraph numbers and need separate handling (Section 6.4).
4. **Joined words** (for example, two words merged at a line break) were seen in the automated read. Extraction must be checked for this.

## 5. What is in and out of scope

| In scope | Out of scope (version 1) |
| --- | --- |
| English Budget speech, Part A and Part B | Hindi speech |
| Annexures to the speech (tables) | Budget at a Glance, Annual Financial Statement, Finance Bill, Demands for Grants |
| Section headings as context | Economic Survey |
| | News articles, coaching notes, any secondary summary |

Because the speech is not the full Budget, some figures students may expect (for example, ministry-wise allocations) are not in the dataset. The app must say so rather than answer from memory.

## 6. Processing pipeline

### 6.1 Document-level metadata (one record per PDF)

| Field | Example | Notes |
| --- | --- | --- |
| `doc_id` | `bs2025_26` | Stable internal ID |
| `budget_year` | `2025-26` | Used for filtering |
| `speech_type` | `full` / `interim` | |
| `title` | As printed on the cover | Read from the PDF, not typed by hand |
| `delivered_on` | As printed on the cover | |
| `source_url` | Official URL | |
| `downloaded_at` | ISO date-time | |
| `sha256` | Hash of the stored PDF | Detects changed or replaced files |
| `page_count` | Measured | |

### 6.2 Chunk-level record (one record per speech paragraph)

```json
{
  "chunk_id": "2025-26_p045",
  "doc_id": "bs2025_26",
  "budget_year": "2025-26",
  "speech_type": "full",
  "part": "A",
  "heading": "<section heading as printed>",
  "para_no": 45,
  "sub_part": null,
  "page_start": 12,
  "page_end": 12,
  "chunk_type": "paragraph",
  "text": "<paragraph text exactly as extracted>",
  "source_url": "https://www.indiabudget.gov.in/doc/bspeech/bs2025_26.pdf",
  "sha256": "<hash of the PDF>"
}
```

The values shown are placeholders that illustrate the shape only.

### 6.3 Steps

1. **Download** each PDF to `backend/data/raw/` and record its hash.
2. **Extract** text page by page with PyMuPDF, keeping the page number on every text block.
3. **Clean** without changing meaning: remove page numbers and repeated headers/footers, rejoin words split by a line-end hyphen, normalise whitespace. Wording is never rewritten or summarised.
4. **Split** at printed paragraph numbers. Lettered sub-points such as a), b), c) stay with their parent paragraph. A paragraph longer than about 350 words is split into parts that keep the same `para_no` with `sub_part` 1, 2, and so on.
5. **Attach headings**: the most recent heading above each paragraph is stored in `heading`; Part A or Part B is stored in `part`.
6. **Save** one JSONL file per year in `backend/data/processed/`.
7. **Check** quality (Section 7) before anything is embedded.

### 6.4 Annexures

Annexure tables are stored as `chunk_type: "annexure"` with `para_no: null`, cited by annexure name and page. Table extraction is checked by hand. If a table cannot be extracted reliably, it is excluded from question generation and this is noted in Section 8.

## 7. Quality checks

| Check | How | Pass condition |
| --- | --- | --- |
| Text layer | Characters extracted per page | No page with zero text, unless it is a known blank or image page |
| Paragraph sequence | Compare printed numbers per document | No gaps or repeats, or each one explained in `docs/extraction_check.md` |
| Word fidelity | 10 random paragraphs per document compared by eye with the PDF | Wording matches |
| Joined or split words | Search for long tokens and hyphen fragments | Fixed, or listed as known issues |
| Chunk length | Word count per chunk | Very short or very long chunks reviewed |
| Metadata | Every chunk has year, `doc_id`, page and `source_url` | 100% |

## 8. Dataset statistics

To be filled in after Milestone 1, using measured values only.

| `doc_id` | Pages | Speech paragraphs | Annexure chunks | Total chunks | Words | Known issues |
| --- | --- | --- | --- | --- | --- | --- |
| `bs2026_27` | | | | | | |
| `bs2025_26` | | | | | | |
| `bs2024_25` | | | | | | |
| `bs2024_25_interim` | | | | | | |
| `bs2023_24` | | | | | | |
| `bs2022_23` | | | | | | |

## 9. Limitations

- Six documents, English only.
- The speech covers announcements, not the full Budget figures.
- The interim 2024-25 speech is short, so some topics may lack enough evidence for five questions.
- Extraction may introduce errors such as joined words or broken tables. Each one found is logged.
- The portal may change URLs or replace files. Stored copies and hashes guard against this.

## 10. Usage note

The speeches are public documents published by the Government of India on its official portal. BudgetPrep keeps unmodified copies for traceability, always shows the official source URL, and does not present the text as its own.

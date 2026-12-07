# Problem Statement

**Project:** BudgetPrep – Exam Prep Assistant
**Domain:** EdTech / Competitive Exam Preparation
**Status:** Proposed system. Nothing described here is implemented yet.

---

## 1. Background

The Union Budget is a regular part of the syllabus for UPSC, Banking, SSC and other government competitive examinations. Aspirants are expected to know its main announcements, schemes, targets and policy themes, usually for the most recent few years.

The primary source is the Budget speech that the Finance Minister reads in Parliament. It is published on the official portal, https://www.indiabudget.gov.in/. The two most recent speeches each run to more than 50 pages and more than 150 numbered paragraphs (see [dataset.md](dataset.md)).

## 2. The problem

Aspirants who want to study the Budget for an exam face four practical difficulties:

1. **Length and structure.** A single speech is long, and its section headings change every year. Finding everything said about one topic, such as infrastructure, means reading the whole document.
2. **Reliance on secondary sources.** Summaries in coaching material and news articles are convenient, but they are interpretations. A reader usually cannot check which paragraph of the speech a statement came from.
3. **Unreliable AI answers.** General-purpose AI chatbots can produce fluent answers and quiz questions about the Budget, but they may mix up years, invent figures or schemes, and rarely point to the exact source paragraph. For exam preparation, a confident wrong fact is harmful.
4. **Little practice material tied to the source.** Students need question practice, but questions that cannot be traced back to the official text cannot be trusted.

## 3. Problem statement

> Competitive-exam aspirants need a way to study the Union Budget topic by topic and practise exam-style questions, where every statement and every question can be verified against the official Budget speech. Reading full speeches is slow, secondary summaries are not traceable, and general AI chatbots can produce unsupported or invented facts. BudgetPrep addresses this by building a retrieval-augmented system that, for a selected Budget year and topic, retrieves the relevant paragraphs of the official speech, generates a short summary and five multiple-choice questions only from those paragraphs, validates them in code, shows the source paragraph for every item, and clearly declines when the source does not contain enough information or the request is outside the Budget speeches.

## 4. Objectives

1. Build a source pipeline that downloads the official speech PDFs and extracts their text with year, page and printed paragraph number preserved.
2. Retrieve the paragraphs relevant to a chosen year and topic using semantic search filtered by year.
3. Generate a concise topic summary in which every point cites its source paragraph.
4. Generate exactly five MCQs, each with four options, one correct answer, a short explanation and a cited source paragraph, when the retrieved evidence supports five good questions.
5. Validate every generated item in application code before it is shown, and drop any item that is not supported by its cited text.
6. Provide an interactive quiz with scoring and a view of the original source paragraph.
7. Decline out-of-scope requests and state clearly when evidence is insufficient or a year or topic is not available.
8. Evaluate retrieval quality, MCQ correctness and citation accuracy using measured results.

## 5. Scope

### In scope

- English Union Budget speeches for the years listed in [dataset.md](dataset.md) (2022-23 to 2026-27, six speeches).
- A fixed list of exam-relevant topics, shown for a year only when enough evidence is found.
- Topic summaries, five-question quizzes, explanations, scores and source viewing.
- A web application with a frontend, a backend API and a cloud database.

### Out of scope (version 1)

- Other Budget documents (Economic Survey, Finance Bill, Annual Financial Statement, Demands for Grants).
- Hindi or other languages.
- Open-ended chat about general economics or current affairs.
- User accounts, progress history and leaderboards.
- Predictions, opinions or analysis that the speech text does not state.

## 6. Users

- UPSC, Banking and SSC aspirants.
- Students preparing for other government competitive examinations.
- Learners who want to understand the Union Budget from the primary source.

## 7. Constraints

- **Factual grounding:** only retrieved speech text may be used as a factual basis. No general model knowledge, no invented schemes, figures, dates or paragraph references.
- **Cost:** free tiers of cloud services where possible.
- **Hardware:** development on a Windows laptop with limited resources, so heavy models run in the cloud, not locally.
- **Time:** an academic mini-project timeline of about six weeks of development.

## 8. Expected outcomes and success criteria

These are targets for evaluation, not results. Actual values will be measured and reported honestly, including failures.

| Area | Criterion |
| --- | --- |
| Traceability | Every summary point and MCQ shows a source paragraph that exists in the stored speech |
| Grounding | No displayed MCQ whose correct answer is unsupported by its cited paragraph (checked by code and by manual review of a sample) |
| Format | Each quiz has five questions with four distinct options and one correct answer, or a clear insufficient-evidence message |
| Retrieval | Precision@5 and MRR measured on a hand-labelled query set |
| Refusals | Out-of-scope and unavailable-year requests are declined without calling the language model |
| Usability | A student can choose a year and topic, take the quiz and view sources without instructions |

## 9. Assumptions

- The official PDFs contain a usable text layer (to be confirmed in Milestone 1).
- Printed paragraph numbers can be recovered reliably from the extracted text.
- The free tiers of the chosen cloud services remain available during development and the demo.

## 10. Note on related work

A separate literature survey covers retrieval-augmented generation, grounded question generation and hallucination reduction. BudgetPrep does not claim to be the first system of its kind; its contribution is a carefully grounded and validated application to Union Budget speeches for exam preparation.

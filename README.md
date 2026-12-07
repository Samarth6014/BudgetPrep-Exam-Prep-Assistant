# BudgetPrep – Exam Prep Assistant

BudgetPrep helps UPSC, Banking, SSC and other competitive-exam aspirants study India's Union Budget. A student picks a Budget year and topic (for example, Budget 2025-26 → Infrastructure) and gets a short summary and five multiple-choice questions. Every item is generated only from the official Union Budget speech and linked to its source paragraph.

**Status:** planning and documentation. No application code has been written yet.

## Guardrails

- Summaries, questions, answers and explanations come only from retrieved official speech text, never from the AI model's general knowledge.
- Every item shows its source paragraph (year, page, paragraph number, link to the official PDF).
- Generated content is validated in code before it is shown.
- When the speech does not contain enough information, the app says so. Topics outside the Budget speeches are declined.

## Documents

| Document | Contents |
| --- | --- |
| [docs/dataset.md](docs/dataset.md) | Official speeches used, metadata, processing and quality checks |
| [docs/problem_statement.md](docs/problem_statement.md) | Problem, objectives, scope, constraints and success criteria |
| [docs/problem_statement.txt](docs/problem_statement.txt) | Plain-text version of the problem statement |
| [docs/architecture.md](docs/architecture.md) | Components, request flow, data model, API, retrieval, generation and validation design |
| [docs/edgecase.md](docs/edgecase.md) | Planned edge cases and test cases |
| [docs/implementation.md](docs/implementation.md) | Milestone plan with Windows setup and run commands |

## Source

Official Union Budget speeches from https://www.indiabudget.gov.in/.

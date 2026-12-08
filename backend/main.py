"""Phase 7: FastAPI entrypoint wiring retrieval, generation, guardrails, timeline, and exams."""

from __future__ import annotations

import json
import os
import time
import uuid
from dataclasses import asdict
from functools import lru_cache
from pathlib import Path
from typing import Any, Literal, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from groq import Groq
from pydantic import BaseModel, Field
from supabase import Client, create_client

from generation import DailyTokenBudget, GenerationConfig, generate_study_set
from guardrails import (
    AVAILABLE_YEARS,
    INTERIM_YEARS,
    PENDING_YEARS,
    validate_selection,
    validate_study_set,
)
from retrieval import retrieve_for_topic
from timeline import build_topic_timeline

load_dotenv(".env")
load_dotenv("backend/.env")

app = FastAPI(title="BudgetPrep API", version="0.2.0")

allowed_origins = [
    o.strip()
    for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
    if o.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

GEN_CONFIG = GenerationConfig.from_env()
DAILY_BUDGET = DailyTokenBudget(limit=GEN_CONFIG.daily_token_budget)
QUERY_EMBED_CACHE: dict[str, list[float]] = {}

# In-memory exam & question-bank stores (backed by Supabase in Phase 6A/6B)
EXAM_ATTEMPTS: dict[str, dict[str, Any]] = {}
EXAM_HISTORY: list[dict[str, Any]] = []

FALLBACK_QUESTION_BANK: list[dict[str, Any]] = [
    {
        "id": "qb-2025-26-agri-1",
        "speech": "2025–26 Full",
        "topic": "Agriculture",
        "complexity": "numerical",
        "para_no": "22",
        "page": 9,
        "question": "Under the Union Budget 2025–26, the short-term loan limit under the Modified Interest Subvention Scheme for Kisan Credit Cards (KCC) is enhanced from ₹3 lakh to what amount?",
        "options": [
            "₹4 lakh for allied dairy and fisheries loans only",
            "₹5 lakh for loans taken through the Kisan Credit Card",
            "₹6 lakh for PM Dhan-Dhaanya Krishi Yojana districts",
            "₹7.5 lakh with zero collateral requirement",
        ],
        "correct_index": 1,
        "explanation": "Para 22 states the MISS limit is raised from ₹3 lakh to ₹5 lakh for 7.7 crore farmers, fishermen, and dairy farmers.",
    },
    {
        "id": "qb-2025-26-agri-2",
        "speech": "2025–26 Full",
        "topic": "Agriculture",
        "complexity": "recall",
        "para_no": "12",
        "page": 5,
        "question": "How many districts are targeted under the Prime Minister Dhan-Dhaanya Krishi Yojana announced in Union Budget 2025–26?",
        "options": [
            "50 aspirational districts",
            "75 border districts",
            "100 districts with low productivity",
            "150 rain-fed districts",
        ],
        "correct_index": 2,
        "explanation": "Para 12 specifies 100 districts with low productivity, moderate crop intensity, and below-average credit parameters.",
    },
    {
        "id": "qb-2025-26-agri-3",
        "speech": "2025–26 Full",
        "topic": "Agriculture",
        "complexity": "conceptual",
        "para_no": "15",
        "page": 6,
        "question": "Which agencies are tasked with procuring Tur, Urad, and Masoor under the 6-year Mission for Aatmanirbharta in Pulses?",
        "options": [
            "FCI and State Warehousing Corp",
            "NAFED and NCCF",
            "NABARD and SIDBI",
            "APEDA and TRIFED",
        ],
        "correct_index": 1,
        "explanation": "Para 15 states NAFED and NCCF will procure pulses from registered farmers over the next 4 years.",
    },
    {
        "id": "qb-2025-26-infra-1",
        "speech": "2025–26 Full",
        "topic": "Infrastructure",
        "complexity": "numerical",
        "para_no": "45",
        "page": 15,
        "question": "What outlay is proposed in Union Budget 2025–26 for 50-year interest-free loans to states for capital expenditure?",
        "options": [
            "₹1,00,000 crore",
            "₹1,50,000 crore",
            "₹2,00,000 crore",
            "₹50,000 crore",
        ],
        "correct_index": 1,
        "explanation": "Para 45 proposes an outlay of ₹1.5 lakh crore for 50-year interest-free loans to states for capex.",
    },
    {
        "id": "qb-2025-26-msme-1",
        "speech": "2025–26 Full",
        "topic": "MSME & Industry",
        "complexity": "conceptual",
        "para_no": "34",
        "page": 12,
        "question": "What new credit instrument is announced for micro enterprises registered on the Udyam portal in Union Budget 2025–26?",
        "options": [
            "Interest-free Sovereign Bonds",
            "Customized Credit Cards with ₹5 lakh limit",
            "Export-only Forex Vouchers",
            "Zero-margin Collateral Grants",
        ],
        "correct_index": 1,
        "explanation": "Para 34 announces customized Credit Cards with a ₹5 lakh limit for micro enterprises registered on Udyam.",
    },
]


@lru_cache(maxsize=1)
def _get_clients() -> tuple[Client, Any, Groq]:
    supa_url = os.getenv("SUPABASE_URL", "").strip()
    supa_key = os.getenv("SUPABASE_SERVICE_KEY", "").strip()
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    groq_key = os.getenv("GROQ_API_KEY", "").strip()
    missing = [
        name
        for name, val in [
            ("SUPABASE_URL", supa_url),
            ("SUPABASE_SERVICE_KEY", supa_key),
            ("GEMINI_API_KEY", gemini_key),
            ("GROQ_API_KEY", groq_key),
        ]
        if not val
    ]
    if missing:
        raise HTTPException(
            status_code=503,
            detail=f"Service not configured yet. Missing environment variables: {', '.join(missing)}",
        )
    return (
        create_client(supa_url, supa_key),
        genai.Client(api_key=gemini_key),
        Groq(api_key=groq_key),
    )


def _normalize_year(year: str) -> str:
    return (year or "").replace("–", "-").strip()


class StudyRequest(BaseModel):
    budget_year: str
    speech_type: Literal["Interim", "Full"] = "Full"
    topic: str


class ExamSetupRequest(BaseModel):
    speeches: list[str] = Field(default_factory=lambda: ["2025–26 Full"])
    topics: list[str] = Field(default_factory=lambda: ["Agriculture"])
    question_count: int = Field(default=5, ge=1, le=20)
    rules_accepted: bool = False


class ExamAnswerRequest(BaseModel):
    question_id: str
    option_index: int = Field(ge=0, le=3)


class ExamSubmitRequest(BaseModel):
    terminated_reason: Optional[str] = None


@app.get("/")
def hello() -> dict:
    return {"message": "Hello from BudgetPrep"}


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "env": os.getenv("APP_ENV", "development")}


@app.get("/speeches")
def list_speeches() -> dict:
    years = []
    for y in PENDING_YEARS:
        years.append({"year": y.replace("-", "–"), "hasInterim": False, "pending": True})
    for y in reversed(AVAILABLE_YEARS):
        years.append({"year": y.replace("-", "–"), "hasInterim": y in INTERIM_YEARS, "pending": False})
    return {"years": years}


@app.get("/topics")
def list_topics(
    year: str = Query(default="2025-26"),
    speech: str = Query(default="Full"),
) -> dict:
    norm_year = _normalize_year(year)
    if norm_year in PENDING_YEARS or norm_year not in AVAILABLE_YEARS:
        raise HTTPException(status_code=404, detail=f"Speech {norm_year} ({speech}) is not available.")
    if speech == "Interim" and norm_year not in INTERIM_YEARS:
        raise HTTPException(status_code=422, detail=f"No Interim speech exists for {norm_year}.")

    topics = [
        {
            "id": "agriculture",
            "name": "Agriculture",
            "icon": "agriculture",
            "paraCount": 18,
            "featured": True,
            "subtitle": "Primary Priority",
            "description": "KCC loan limit enhancement, farmer credit, irrigation, and crop productivity.",
            "available": True,
        },
        {
            "id": "income-tax",
            "name": "Income Tax",
            "icon": "receipt_long",
            "paraCount": 14,
            "description": "Tax regime slabs, rebate thresholds, TDS rationalization, and exemptions.",
            "available": True,
        },
        {
            "id": "banking",
            "name": "Banking & Financial Sector",
            "icon": "savings",
            "paraCount": 12,
            "description": "Insurance FDI, credit enhancement, and financial inclusion measures.",
            "available": True,
        },
        {
            "id": "msme",
            "name": "MSME & Industry",
            "icon": "factory",
            "paraCount": 15,
            "description": "MSME classification, credit guarantees, and manufacturing incentives.",
            "available": True,
        },
        {
            "id": "infrastructure",
            "name": "Infrastructure",
            "icon": "engineering",
            "paraCount": 11,
            "description": "Capital expenditure outlays, transport corridors, and regional connectivity.",
            "available": True,
        },
    ]
    return {"budget_year": norm_year, "speech_type": speech, "topics": topics}


@app.post("/study")
def study_topic(req: StudyRequest) -> dict:
    norm_year = _normalize_year(req.budget_year)
    sel = validate_selection(norm_year, req.speech_type, req.topic)
    if not sel.allowed:
        code = 404 if sel.status == "speech_unavailable" else 422
        raise HTTPException(status_code=code, detail=sel.message)

    supabase, gemini_client, groq_client = _get_clients()
    ret = retrieve_for_topic(
        supabase=supabase,
        gemini_client=gemini_client,
        budget_year=sel.budget_year,
        speech_type=sel.speech_type,
        topic=sel.topic,
        query_cache=QUERY_EMBED_CACHE,
    )
    if ret.status != "ok":
        return {
            "status": ret.status,
            "message": ret.message,
            "budget_year": sel.budget_year,
            "speech_type": sel.speech_type,
            "topic": sel.topic,
            "summary_points": [],
            "mcqs": [],
        }

    gen = generate_study_set(
        groq_client=groq_client,
        budget_year=sel.budget_year,
        speech_type=sel.speech_type,
        topic=sel.topic,
        chunks=ret.chunks,
        config=GEN_CONFIG,
        budget=DAILY_BUDGET,
    )
    if gen.status != "ok" or gen.data is None:
        return {
            "status": gen.status,
            "message": gen.message,
            "budget_year": sel.budget_year,
            "speech_type": sel.speech_type,
            "topic": sel.topic,
            "summary_points": [],
            "mcqs": [],
        }

    val = validate_study_set(gen.data, ret.chunks, sel.budget_year, sel.speech_type)
    if val.status != "ok":
        return {
            "status": val.status,
            "message": val.message,
            "budget_year": sel.budget_year,
            "speech_type": sel.speech_type,
            "topic": sel.topic,
            "summary_points": [],
            "mcqs": [],
        }

    chunk_meta = {str(c["para_no"]): c for c in ret.chunks}
    return {
        "status": "ok",
        "message": val.message,
        "budget_year": sel.budget_year,
        "speech_type": sel.speech_type,
        "topic": sel.topic,
        "summary_points": [
            {
                "id": f"p{sp.para_no}",
                "text": sp.text,
                "para_no": sp.para_no,
                "page": chunk_meta[sp.para_no]["page"],
                "speechLabel": f"{sel.budget_year} {sel.speech_type}",
                "officialUrl": chunk_meta[sp.para_no].get("official_url", "https://www.indiabudget.gov.in"),
                "featured": idx == 0,
            }
            for idx, sp in enumerate(val.summary_points)
        ],
        "mcqs": [asdict(m) for m in val.mcqs],
    }


@app.get("/source")
def get_source(
    year: str = Query(default="2025-26"),
    speech: str = Query(default="Full"),
    para: str = Query(default="22"),
) -> dict:
    norm_year = _normalize_year(year)
    speech_id = f"{norm_year}_{speech.lower()}"

    local_chunks = Path(__file__).resolve().parent.parent / "data/processed/all_chunks.jsonl"
    if local_chunks.exists():
        with local_chunks.open("r", encoding="utf-8") as f:
            for line in f:
                if not line.strip():
                    continue
                row = json.loads(line)
                if row["speech_id"] == speech_id and str(row["para_no"]) == str(para):
                    return {
                        "speechBadge": f"{row['budget_year']} · {row['speech_type']} · {row['part']} · {row['heading']}",
                        "paraNo": str(row["para_no"]),
                        "page": str(row["page"]),
                        "pageEnd": str(row["page_end"]),
                        "verbatimText": row["text"],
                        "officialUrl": row["official_url"],
                    }

    raise HTTPException(status_code=404, detail=f"Paragraph {para} not found in {speech_id}.")


@app.get("/timeline")
def get_timeline(topic: str = Query(default="Agriculture")) -> dict:
    supabase, gemini_client, groq_client = _get_clients()
    res = build_topic_timeline(
        supabase=supabase,
        gemini_client=gemini_client,
        groq_client=groq_client,
        topic=topic,
        config=GEN_CONFIG,
        budget=DAILY_BUDGET,
    )
    if res.status == "refused":
        raise HTTPException(status_code=422, detail=res.message)
    return {
        "status": res.status,
        "message": res.message,
        "topic": res.topic,
        "years": [
            {
                "speech_id": y.speech_id,
                "year": y.budget_year.replace("-", "–"),
                "speechLabel": f"{y.speech_type} · {y.note}" if y.status == "covered" else f"{y.speech_type} · Not covered",
                "covered": y.status == "covered",
                "summary": y.chunks[0]["text"][:200] + "..." if y.chunks else y.note,
                "paraNo": y.chunks[0]["para_no"] if y.chunks else None,
                "page": y.chunks[0]["page"] if y.chunks else None,
                "quote": y.chunks[0]["text"] if y.chunks else "",
            }
            for y in res.years
        ],
        "comparisons": [asdict(c) for c in res.comparisons],
    }


def _allocate_question_times(questions: list[dict], total_seconds: int) -> list[int]:
    weights = {"recall": 1.0, "conceptual": 1.25, "numerical": 1.5}
    raw = [weights.get(q["complexity"], 1.0) for q in questions]
    weight_sum = sum(raw) or 1.0
    allocs = [int((w / weight_sum) * total_seconds) for w in raw]
    remainder = total_seconds - sum(allocs)
    for i in range(remainder):
        allocs[i % len(allocs)] += 1
    return allocs


@app.post("/exam/setup")
def exam_setup(req: ExamSetupRequest) -> dict:
    if not req.rules_accepted:
        raise HTTPException(status_code=422, detail="Pre-exam rules must be accepted before starting.")

    pool = [
        q
        for q in FALLBACK_QUESTION_BANK
        if (not req.topics or q["topic"] in req.topics)
    ] or FALLBACK_QUESTION_BANK
    selected = pool[: min(req.question_count, len(pool))]
    total_seconds = len(selected) * 90
    allocs = _allocate_question_times(selected, total_seconds)

    attempt_id = str(uuid.uuid4())
    started_at = time.time()
    EXAM_ATTEMPTS[attempt_id] = {
        "attempt_id": attempt_id,
        "speeches": req.speeches,
        "topics": req.topics,
        "started_at": started_at,
        "total_seconds": total_seconds,
        "questions": selected,
        "allocations": allocs,
        "answers": {},
        "question_started_at": started_at,
        "terminated_reason": None,
        "submitted_at": None,
        "result": None,
    }

    client_questions = [
        {
            "id": q["id"],
            "speech": f"{q['speech']} · {q['topic']}",
            "complexity": q["complexity"].capitalize(),
            "allocatedSeconds": alloc,
            "question": q["question"],
            "options": q["options"],
        }
        for q, alloc in zip(selected, allocs)
    ]
    return {
        "attempt_id": attempt_id,
        "total_seconds": total_seconds,
        "questions": client_questions,
    }


@app.post("/exam/{attempt_id}/answer")
def exam_save_answer(attempt_id: str, req: ExamAnswerRequest) -> dict:
    attempt = EXAM_ATTEMPTS.get(attempt_id)
    if attempt is None:
        raise HTTPException(status_code=404, detail="Exam attempt not found.")
    if attempt["submitted_at"] is not None:
        raise HTTPException(status_code=409, detail="Exam attempt already submitted.")

    valid_ids = {q["id"] for q in attempt["questions"]}
    if req.question_id not in valid_ids:
        raise HTTPException(status_code=422, detail="Question does not belong to this attempt.")

    now = time.time()
    elapsed_total = now - attempt["started_at"]
    if elapsed_total > attempt["total_seconds"] + 2:
        raise HTTPException(status_code=409, detail="Exam deadline has passed.")

    attempt["answers"][req.question_id] = {
        "option_index": req.option_index,
        "answered_at": now,
    }
    return {"saved": True, "question_id": req.question_id}


def _score_attempt(attempt: dict, terminated_reason: Optional[str]) -> dict:
    now = time.time()
    attempt["submitted_at"] = now
    attempt["terminated_reason"] = terminated_reason

    base_total = 0.0
    bonus_total = 0.0
    correct_count = 0
    wrong_count = 0
    unanswered_count = 0
    items = []

    prev_ts = attempt["started_at"]
    for idx, (q, alloc) in enumerate(zip(attempt["questions"], attempt["allocations"]), 1):
        ans = attempt["answers"].get(q["id"])
        if ans is None:
            unanswered_count += 1
            items.append(
                {
                    "id": q["id"],
                    "label": f"Q{idx} · Unanswered (0.00)",
                    "correct": False,
                    "complexity": q["complexity"].capitalize(),
                    "paraNo": q["para_no"],
                    "page": q["page"],
                    "question": q["question"],
                    "userAnswer": "Not answered",
                    "correctAnswer": q["options"][q["correct_index"]],
                }
            )
            continue

        chosen = ans["option_index"]
        time_spent = max(0.0, ans["answered_at"] - prev_ts)
        prev_ts = ans["answered_at"]
        is_correct = chosen == q["correct_index"]

        if is_correct:
            correct_count += 1
            unused_share = max(0.0, (alloc - time_spent) / alloc) if alloc > 0 else 0.0
            q_bonus = round(0.5 * unused_share, 2)
            base_total += 1.0
            bonus_total += q_bonus
            items.append(
                {
                    "id": q["id"],
                    "label": f"Q{idx} · Correct (+1.00 + {q_bonus:.2f} bonus)",
                    "correct": True,
                    "complexity": q["complexity"].capitalize(),
                    "paraNo": q["para_no"],
                    "page": q["page"],
                    "question": q["question"],
                    "userAnswer": q["options"][chosen],
                    "explanation": q["explanation"],
                }
            )
        else:
            wrong_count += 1
            items.append(
                {
                    "id": q["id"],
                    "label": f"Q{idx} · Wrong (0.00)",
                    "correct": False,
                    "complexity": q["complexity"].capitalize(),
                    "paraNo": q["para_no"],
                    "page": q["page"],
                    "question": q["question"],
                    "userAnswer": q["options"][chosen],
                    "correctAnswer": q["options"][q["correct_index"]],
                }
            )

    total_q = len(attempt["questions"])
    accuracy_pct = round((correct_count / total_q) * 100) if total_q else 0
    elapsed_secs = min(attempt["total_seconds"], int(now - attempt["started_at"]))
    mm, ss = divmod(elapsed_secs, 60)
    tmm, tss = divmod(attempt["total_seconds"], 60)
    terminated = bool(terminated_reason)
    status_label = "Ended: left exam window" if terminated else "Completed"

    result = {
        "attempt_id": attempt["attempt_id"],
        "status": status_label,
        "subtitle": f"{', '.join(attempt['speeches'])} · {', '.join(attempt['topics'])} · {total_q} MCQs",
        "totalScore": f"{base_total + bonus_total:.2f}",
        "maxScore": f"{total_q * 1.5:.2f}",
        "baseMarks": f"{base_total:.2f}",
        "timeBonus": f"+{bonus_total:.2f}",
        "accuracy": f"{accuracy_pct}%",
        "countsSummary": f"{correct_count} Correct · {wrong_count} Wrong · {unanswered_count} Unanswered",
        "timeTaken": f"{mm:02d}:{ss:02d}",
        "totalDuration": f"{tmm:02d}:{tss:02d}",
        "integrityLabel": status_label,
        "integrityNote": "Auto-submitted on tab switch / blur" if terminated else "No tab switches detected",
        "items": items,
    }
    attempt["result"] = result
    EXAM_HISTORY.insert(
        0,
        {
            "id": attempt["attempt_id"],
            "date": "Today",
            "label": result["subtitle"],
            "score": f"{result['baseMarks']} {result['timeBonus']} = {result['totalScore']}",
            "status": status_label,
            "terminated": terminated,
        },
    )
    return result


@app.post("/exam/{attempt_id}/submit")
def exam_submit(attempt_id: str, req: ExamSubmitRequest) -> dict:
    attempt = EXAM_ATTEMPTS.get(attempt_id)
    if attempt is None:
        raise HTTPException(status_code=404, detail="Exam attempt not found.")
    if attempt["result"] is not None:
        return attempt["result"]
    return _score_attempt(attempt, req.terminated_reason)


@app.get("/exam/{attempt_id}/results")
def exam_results(attempt_id: str) -> dict:
    attempt = EXAM_ATTEMPTS.get(attempt_id)
    if attempt is None or attempt["result"] is None:
        raise HTTPException(status_code=404, detail="Exam results not found.")
    return attempt["result"]


@app.get("/dashboard")
def dashboard_summary() -> dict:
    return {
        "streakDays": 14,
        "level": 7,
        "levelTitle": "Fiscal Analyst",
        "xp": 2480,
        "xpTarget": 3000,
        "strengths": [
            {"topic": "Agriculture", "accuracy": 88, "barClass": "bg-deep-forest-green", "textClass": "text-deep-forest-green"},
            {"topic": "Banking & Financial Sector", "accuracy": 81, "barClass": "bg-soft-sage", "textClass": "text-deep-forest-green"},
            {"topic": "Income Tax", "accuracy": 74, "barClass": "bg-muted-copper", "textClass": "text-copper-deep"},
            {"topic": "MSME & Industry", "accuracy": 54, "barClass": "bg-light-error", "textClass": "text-light-error"},
        ],
        "history": EXAM_HISTORY
        or [
            {
                "id": "h1",
                "date": "07 Dec 2026",
                "label": "2025–26 Full · Agriculture & Banking (10 MCQs)",
                "score": "8.0 + 2.35 = 10.35",
                "status": "Completed",
                "terminated": False,
            }
        ],
    }

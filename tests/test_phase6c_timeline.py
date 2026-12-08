"""Phase 6C tests: cross-speech topic timeline, uncovered-year marking, and anti-blending validator."""

import json
from types import SimpleNamespace
from unittest.mock import MagicMock

from retrieval import EMBED_DIM
from timeline import (
    ComparisonPayload,
    FramingShift,
    TimelineYearEntry,
    YearClaim,
    build_topic_timeline,
    validate_comparison_note,
)


def _fake_supabase_for_speeches(chunks_by_speech: dict[tuple[str, str], list[dict]]) -> MagicMock:
    sb = MagicMock()

    chain = sb.table.return_value.select.return_value
    chain.eq.return_value = chain
    chain.limit.return_value = chain
    chain.execute.return_value = SimpleNamespace(data=[{"speech_id": "ok", "status": "available"}])

    def _rpc(fn_name: str, params: dict):
        key = (params["p_budget_year"], params["p_speech_type"])
        return SimpleNamespace(execute=lambda: SimpleNamespace(data=chunks_by_speech.get(key, [])))

    sb.rpc.side_effect = _rpc
    return sb


def _fake_gemini() -> MagicMock:
    gm = MagicMock()
    gm.models.embed_content.return_value = SimpleNamespace(
        embeddings=[SimpleNamespace(values=[1.0] * EMBED_DIM)]
    )
    return gm


def test_off_topic_timeline_refused_without_api_calls():
    sb = MagicMock()
    gm = MagicMock()
    gq = MagicMock()
    res = build_topic_timeline(sb, gm, gq, topic="Cryptocurrency")
    assert res.status == "refused"
    gm.models.embed_content.assert_not_called()
    gq.chat.completions.create.assert_not_called()


def test_timeline_marks_uncovered_year_and_caches_query_embedding():
    chunks_map = {
        ("2023-24", "Full"): [
            {
                "chunk_id": "2023-24_full__p30",
                "budget_year": "2023-24",
                "speech_type": "Full",
                "para_no": "30",
                "page": 10,
                "text": "Capital investment outlay for infrastructure is increased to ₹10 lakh crore.",
                "similarity": 0.82,
            },
            {
                "chunk_id": "2023-24_full__p31",
                "budget_year": "2023-24",
                "speech_type": "Full",
                "para_no": "31",
                "page": 10,
                "text": "One hundred critical transport infrastructure projects are identified.",
                "similarity": 0.78,
            },
        ],
        # 2024-25 Interim has only 1 weak chunk -> not covered
        ("2024-25", "Interim"): [],
        ("2025-26", "Full"): [
            {
                "chunk_id": "2025-26_full__p45",
                "budget_year": "2025-26",
                "speech_type": "Full",
                "para_no": "45",
                "page": 15,
                "text": "An outlay of ₹1,50,000 crore is proposed for interest-free capex loans to states.",
                "similarity": 0.85,
            },
            {
                "chunk_id": "2025-26_full__p46",
                "budget_year": "2025-26",
                "speech_type": "Full",
                "para_no": "46",
                "page": 15,
                "text": "Asset monetization plan for 2025-30 will plough back capital into new projects.",
                "similarity": 0.76,
            },
        ],
    }

    groq_payload = {
        "year_a_claims": [
            {
                "speech_id": "2023-24_full",
                "para_no": "30",
                "sentence": "Capital investment outlay was increased to ₹10 lakh crore.",
            }
        ],
        "year_b_claims": [
            {
                "speech_id": "2025-26_full",
                "para_no": "45",
                "sentence": "An outlay of ₹1,50,000 crore was proposed for interest-free capex loans to states.",
            }
        ],
        "framing_shift": {
            "note": "Focus shifted from headline central capex expansion toward state-level interest-free capex loans.",
            "year_a_para_no": "30",
            "year_b_para_no": "45",
        },
    }

    sb = _fake_supabase_for_speeches(chunks_map)
    gm = _fake_gemini()
    gq = MagicMock()
    gq.chat.completions.create.return_value = SimpleNamespace(
        choices=[
            SimpleNamespace(
                finish_reason="stop",
                message=SimpleNamespace(content=json.dumps(groq_payload)),
            )
        ],
        usage=SimpleNamespace(total_tokens=390),
    )

    res = build_topic_timeline(
        supabase=sb,
        gemini_client=gm,
        groq_client=gq,
        topic="Infrastructure",
        speeches=(("2023-24", "Full"), ("2024-25", "Interim"), ("2025-26", "Full")),
    )

    assert res.status == "ok"
    assert [y.status for y in res.years] == ["covered", "not_covered", "covered"]
    assert res.years[1].note == "not covered this year"
    # Topic query embedded only once across all 3 speeches
    assert gm.models.embed_content.call_count == 1
    assert len(res.comparisons) == 1
    assert res.comparisons[0].status == "ok"


def test_validator_rejects_blended_years_and_wrong_year_citation():
    entry_a = TimelineYearEntry(
        speech_id="2023-24_full",
        budget_year="2023-24",
        speech_type="Full",
        status="covered",
        note="ok",
        chunks=[{"para_no": "30", "page": 10, "text": "Capital outlay was ₹10 lakh crore."}],
    )
    entry_b = TimelineYearEntry(
        speech_id="2025-26_full",
        budget_year="2025-26",
        speech_type="Full",
        status="covered",
        note="ok",
        chunks=[{"para_no": "45", "page": 15, "text": "Outlay of ₹1,50,000 crore for states."}],
    )

    bad_payload = ComparisonPayload(
        year_a_claims=[
            YearClaim(
                speech_id="2023-24_full",
                para_no="30",
                sentence="Outlay was ₹10 lakh crore, later followed by 2025-26 changes.",  # blends 2025-26
            )
        ],
        year_b_claims=[
            YearClaim(
                speech_id="2025-26_full",
                para_no="30",  # wrong para_no (belongs to 2023-24, not 2025-26)
                sentence="Outlay of ₹1,50,000 crore for states.",
            )
        ],
        framing_shift=FramingShift(
            note="Shift in framing.",
            year_a_para_no="30",
            year_b_para_no="45",
        ),
    )

    comp = validate_comparison_note(bad_payload, entry_a, entry_b)
    assert comp.status == "validation_failed"
    assert len(comp.rejected_reasons) == 2

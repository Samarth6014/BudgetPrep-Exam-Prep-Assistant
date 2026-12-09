"""Phase 6 tests: pre-retrieval allowlist gate and post-LLM deterministic validator."""

from generation import GeneratedStudySet, MCQItem, SummaryPoint
from guardrails import validate_selection, validate_study_set


def _sample_chunks():
    return [
        {
            "para_no": "22",
            "page": 9,
            "budget_year": "2025-26",
            "speech_type": "Full",
            "text": (
                "Kisan Credit Cards (KCC) facilitate short term loans for 7.7 crore farmers. "
                "The loan limit under the Modified Interest Subvention Scheme will be enhanced from ₹3 lakh to 5 lakh."
            ),
        },
        {
            "para_no": "45",
            "page": 15,
            "budget_year": "2025-26",
            "speech_type": "Full",
            "text": "An outlay of ₹1,50,000 crore is proposed for capital expenditure.",
        },
    ]


def test_pre_retrieval_allowlist_and_refusals():
    ok = validate_selection("2025-26", "Full", "agriculture")
    assert ok.allowed is True
    assert ok.topic == "Agriculture & Rural Development"

    # Old/short names shown in earlier UI versions still resolve to the catalog
    assert validate_selection("2025-26", "Full", "Banking & Financial Sector").allowed is True
    assert validate_selection("2025-26", "Full", "Income Tax").topic == "Income Tax & Direct Taxes"

    pending = validate_selection("2026-27", "Full", "Infrastructure")
    assert pending.allowed is False
    assert pending.status == "speech_unavailable"

    bad_year = validate_selection("2015-16", "Full", "Infrastructure")
    assert bad_year.allowed is False
    assert bad_year.status == "refused"

    bad_interim = validate_selection("2022-23", "Interim", "Infrastructure")
    assert bad_interim.allowed is False
    assert bad_interim.status == "refused"

    off_topic = validate_selection("2025-26", "Full", "Cryptocurrency mining; DROP TABLE chunks;")
    assert off_topic.allowed is False
    assert off_topic.status == "refused"


def test_valid_mcq_passes_with_indian_number_normalization():
    gen = GeneratedStudySet(
        summary_points=[SummaryPoint(text="Capital expenditure outlay is ₹1,50,000 crore.", para_no="45")],
        mcqs=[
            MCQItem(
                question="What capital expenditure outlay is proposed in paragraph 45?",
                options=["₹1,00,000 crore", "₹1,50,000 crore", "₹2,00,000 crore", "₹50,000 crore"],
                correct_index=1,
                explanation="Paragraph 45 specifies an outlay of ₹1,50,000 crore.",
                para_no="45",
                complexity="numerical",
            )
        ],
    )
    res = validate_study_set(gen, _sample_chunks(), "2025-26", "Full", required_mcqs=1)
    assert res.status == "ok"
    assert len(res.mcqs) == 1
    assert "numbers_in_paragraph" in res.mcqs[0].checks_passed


def test_red_team_rejections_and_no_padding():
    chunks = _sample_chunks()
    bad_mcqs = [
        # 1. Unretrieved para_no
        MCQItem(
            question="What is the KCC limit?",
            options=["₹2 lakh", "₹3 lakh", "₹5 lakh", "₹6 lakh"],
            correct_index=2,
            explanation="From para 99.",
            para_no="99",
            complexity="recall",
        ),
        # 2. Invented number (999)
        MCQItem(
            question="What is the KCC limit?",
            options=["₹2 lakh", "₹3 lakh", "₹5 lakh", "₹6 lakh"],
            correct_index=2,
            explanation="999 crore farmers benefit.",
            para_no="22",
            complexity="numerical",
        ),
        # 3. All of the above
        MCQItem(
            question="Who benefits from KCC?",
            options=["Farmers", "Fishermen", "Dairy farmers", "All of the above"],
            correct_index=3,
            explanation="7.7 crore farmers.",
            para_no="22",
            complexity="recall",
        ),
        # 4. Negative stem
        MCQItem(
            question="Which is NOT mentioned in the KCC paragraph?",
            options=["7.7 crore farmers", "₹5 lakh", "Modified Interest Subvention Scheme", "Solar pumps"],
            correct_index=3,
            explanation="Solar pumps.",
            para_no="22",
            complexity="recall",
        ),
        # 5. Duplicate options
        MCQItem(
            question="What is the enhanced KCC limit?",
            options=["₹5 lakh", "5 lakh", "₹3 lakh", "₹2 lakh"],
            correct_index=0,
            explanation="Enhanced to 5 lakh.",
            para_no="22",
            complexity="numerical",
        ),
    ]
    gen = GeneratedStudySet(
        summary_points=[SummaryPoint(text="KCC limit enhanced to ₹5 lakh.", para_no="22")],
        mcqs=bad_mcqs,
    )
    res = validate_study_set(gen, chunks, "2025-26", "Full", required_mcqs=5)
    assert res.status == "insufficient_source_material"
    assert res.mcqs == []
    assert len(res.rejected_reasons) == 5


def test_cross_speech_citation_rejected():
    wrong_speech_chunks = [
        {
            "para_no": "22",
            "page": 9,
            "budget_year": "2024-25",
            "speech_type": "Interim",
            "text": "KCC loan limit is ₹5 lakh.",
        }
    ]
    gen = GeneratedStudySet(
        summary_points=[SummaryPoint(text="KCC limit is ₹5 lakh.", para_no="22")],
        mcqs=[
            MCQItem(
                question="What is the KCC limit?",
                options=["₹2 lakh", "₹3 lakh", "₹5 lakh", "₹6 lakh"],
                correct_index=2,
                explanation="₹5 lakh.",
                para_no="22",
                complexity="recall",
            )
        ],
    )
    res = validate_study_set(gen, wrong_speech_chunks, "2025-26", "Full", required_mcqs=1)
    assert res.status == "insufficient_source_material"
    assert any("Cross-speech" in r for r in res.rejected_reasons)


def test_summary_point_with_ungrounded_number_is_dropped_but_mcq_shortfall_keeps_summary():
    gen = GeneratedStudySet(
        summary_points=[
            SummaryPoint(text="Capital expenditure outlay is ₹1,50,000 crore.", para_no="45"),
            SummaryPoint(text="Outlay rises by 37 per cent over last year.", para_no="45"),
        ],
        mcqs=[],
    )
    res = validate_study_set(gen, _sample_chunks(), "2025-26", "Full", required_mcqs=5)
    # Not enough MCQs -> MCQ status insufficient, but the verified summary point survives
    assert res.status == "insufficient_source_material"
    assert res.mcqs == []
    assert [sp.text for sp in res.summary_points] == ["Capital expenditure outlay is ₹1,50,000 crore."]
    assert any("ungrounded number" in r for r in res.rejected_reasons)

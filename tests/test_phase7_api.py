"""Phase 7 API tests: FastAPI route handlers and exam lifecycle."""

import pytest
from fastapi import HTTPException

import main as api_main


def test_health_speeches_topics_source_and_dashboard():
    assert api_main.health()["status"] == "ok"

    years = api_main.list_speeches()["years"]
    assert any(y["year"] == "2026–27" and y["pending"] is True for y in years)

    topics = api_main.list_topics(year="2025-26", speech="Full")["topics"]
    assert len(topics) >= 5

    source = api_main.get_source(year="2025-26", speech="Full", para="22")
    assert "Kisan Credit Cards" in source["verbatimText"]

    dash = api_main.dashboard_summary()
    assert "streakDays" in dash


def test_exam_lifecycle_setup_answer_submit_results():
    with pytest.raises(HTTPException) as exc:
        api_main.exam_setup(api_main.ExamSetupRequest(rules_accepted=False, question_count=3))
    assert exc.value.status_code == 422

    setup = api_main.exam_setup(
        api_main.ExamSetupRequest(
            speeches=["2025–26 Full"],
            topics=["Agriculture"],
            question_count=3,
            rules_accepted=True,
        )
    )
    attempt_id = setup["attempt_id"]
    questions = setup["questions"]
    assert len(questions) == 3
    assert all("correct_index" not in q and "explanation" not in q for q in questions)
    assert sum(q["allocatedSeconds"] for q in questions) == setup["total_seconds"]

    saved = api_main.exam_save_answer(
        attempt_id,
        api_main.ExamAnswerRequest(question_id=questions[0]["id"], option_index=1),
    )
    assert saved["saved"] is True

    res = api_main.exam_submit(attempt_id, api_main.ExamSubmitRequest(terminated_reason=None))
    assert float(res["baseMarks"]) == 1.0

    fetched = api_main.exam_results(attempt_id)
    assert fetched["attempt_id"] == attempt_id


def test_study_refuses_off_topic_input():
    with pytest.raises(HTTPException) as exc:
        api_main.study_topic(
            api_main.StudyRequest(budget_year="2025-26", speech_type="Full", topic="Cryptocurrency")
        )
    assert exc.value.status_code == 422

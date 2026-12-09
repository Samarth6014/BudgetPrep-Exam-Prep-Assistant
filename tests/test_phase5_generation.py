"""Phase 5 scenario tests: Groq config, grounded generation, fallback, truncation, and budget limits."""

import json
from types import SimpleNamespace
from unittest.mock import MagicMock

from generation import (
    DailyTokenBudget,
    GenerationConfig,
    generate_study_set,
)


def _mock_groq_response(payload: dict, finish_reason: str = "stop", total_tokens: int = 420):
    return SimpleNamespace(
        choices=[
            SimpleNamespace(
                finish_reason=finish_reason,
                message=SimpleNamespace(content=json.dumps(payload)),
            )
        ],
        usage=SimpleNamespace(total_tokens=total_tokens),
    )


def test_env_config_defaults():
    cfg = GenerationConfig.from_env()
    assert cfg.model == "openai/gpt-oss-20b"
    assert cfg.temperature == 0.2
    assert cfg.max_tokens == 4096
    assert cfg.reasoning_effort == "low"
    assert cfg.daily_token_budget == 150000


def test_scenario_1_grounded_generation_with_gpt_oss_20b():
    chunks = [
        {
            "para_no": "22",
            "page": 9,
            "text": (
                "Kisan Credit Cards (KCC) facilitate short term loans for 7.7 crore farmers, "
                "fishermen, and dairy farmers. The loan limit under the Modified Interest Subvention "
                "Scheme will be enhanced from ₹3 lakh to 5 lakh for loans taken through the KCC."
            ),
        }
    ]
    payload = {
        "summary_points": [
            {"text": "KCC loan limit under MISS enhanced from ₹3 lakh to ₹5 lakh.", "para_no": "22"}
        ],
        "mcqs": [
            {
                "question": "What is the enhanced KCC loan limit under the Modified Interest Subvention Scheme?",
                "options": ["₹2 lakh", "₹3 lakh", "₹5 lakh", "₹10 lakh"],
                "correct_index": 2,
                "explanation": "Paragraph 22 states the limit is enhanced from ₹3 lakh to ₹5 lakh.",
                "para_no": "22",
                "complexity": "numerical",
            }
        ],
    }

    fake_groq = MagicMock()
    fake_groq.chat.completions.create.return_value = _mock_groq_response(payload, total_tokens=410)
    budget = DailyTokenBudget(limit=150000)

    res = generate_study_set(
        groq_client=fake_groq,
        budget_year="2025-26",
        speech_type="Full",
        topic="Agriculture",
        chunks=chunks,
        budget=budget,
    )

    assert res.status == "ok"
    assert res.tokens_used == 410
    assert budget.remaining() == 150000 - 410
    assert res.data is not None
    assert res.data.mcqs[0].para_no == "22"

    call_kw = fake_groq.chat.completions.create.call_args.kwargs
    assert call_kw["model"] == "openai/gpt-oss-20b"
    assert call_kw["temperature"] == 0.2
    assert call_kw["max_tokens"] == 4096
    assert call_kw["extra_body"] == {"reasoning_effort": "low", "include_reasoning": False}
    assert call_kw["response_format"]["type"] == "json_schema"
    assert call_kw["response_format"]["json_schema"]["strict"] is True
    assert "<retrieved_paragraphs>" in call_kw["messages"][1]["content"]


def test_scenario_2_empty_chunks_budget_exhausted_429_and_fallback():
    fake_groq = MagicMock()

    # Empty chunks -> insufficient_source_material, no Groq call
    res_empty = generate_study_set(fake_groq, "2025-26", "Full", "Crypto", chunks=[])
    assert res_empty.status == "insufficient_source_material"
    fake_groq.chat.completions.create.assert_not_called()

    # Exhausted budget -> temporarily_unavailable, no Groq call
    exhausted = DailyTokenBudget(limit=500, used_tokens=500)
    res_budget = generate_study_set(
        fake_groq, "2025-26", "Full", "Agriculture", chunks=[{"para_no": "22", "page": 9, "text": "KCC"}], budget=exhausted
    )
    assert res_budget.status == "temporarily_unavailable"
    fake_groq.chat.completions.create.assert_not_called()

    # 400 on strict json_schema falls back to json_object
    payload = {"summary_points": [{"text": "KCC limit ₹5 lakh.", "para_no": "22"}], "mcqs": []}
    fake_groq.chat.completions.create.side_effect = [
        RuntimeError("400 Bad Request: json_schema not supported"),
        _mock_groq_response(payload, finish_reason="stop"),
    ]
    res_fb = generate_study_set(
        fake_groq, "2025-26", "Full", "Agriculture", chunks=[{"para_no": "22", "page": 9, "text": "KCC"}]
    )
    assert res_fb.status == "ok"
    assert fake_groq.chat.completions.create.call_count == 2
    assert fake_groq.chat.completions.create.call_args_list[1].kwargs["response_format"] == {"type": "json_object"}

    # Truncation at max_tokens -> generation_failed
    fake_groq.chat.completions.create.side_effect = None
    fake_groq.chat.completions.create.return_value = _mock_groq_response(payload, finish_reason="length")
    res_trunc = generate_study_set(
        fake_groq, "2025-26", "Full", "Agriculture", chunks=[{"para_no": "22", "page": 9, "text": "KCC"}]
    )
    assert res_trunc.status == "generation_failed"

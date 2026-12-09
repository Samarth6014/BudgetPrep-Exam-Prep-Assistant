"""Single source of truth for the BudgetPrep topic catalog.

Every topic has:
- name:        the label shown in the UI and sent back by the frontend
- query_text:  a richer description that is embedded for semantic retrieval
               (a bare word like "Agriculture" retrieves poorly)
- description: a neutral one-line scope note (NO Budget facts or figures,
               so nothing here can be mistaken for source content)
- aliases:     older/shorter names still accepted by the API

Whether a topic actually has content in a given speech is NOT decided here.
The /topics endpoint checks that against the indexed paragraphs and marks
topics with too little evidence as unavailable for that speech.
"""

from __future__ import annotations

import re
from typing import Optional

TOPIC_CATALOG: tuple[dict, ...] = (
    {
        "id": "agriculture",
        "name": "Agriculture & Rural Development",
        "icon": "agriculture",
        "query_text": "agriculture, farmers, crops, irrigation, fisheries, dairy, animal husbandry, rural development and rural livelihoods",
        "description": "Farmers, crops, irrigation, allied sectors and the rural economy.",
        "aliases": ("Agriculture", "Agriculture & Rural", "Agriculture and Rural Development", "Rural Development"),
    },
    {
        "id": "income-tax",
        "name": "Income Tax & Direct Taxes",
        "icon": "receipt_long",
        "query_text": "personal income tax, tax slabs, rebate, standard deduction, corporate tax, TDS, capital gains and direct tax proposals",
        "description": "Personal and corporate income tax, slabs, deductions and direct-tax procedure.",
        "aliases": ("Income Tax", "Direct Taxes", "Direct Tax", "Taxation"),
    },
    {
        "id": "indirect-tax",
        "name": "GST, Customs & Indirect Taxes",
        "icon": "local_shipping",
        "query_text": "indirect taxes, GST, customs duty, basic customs duty rates, excise duty and tariff rationalisation",
        "description": "GST, customs duties, excise and other indirect-tax proposals.",
        "aliases": ("Indirect Taxes", "Indirect Tax", "GST", "Customs"),
    },
    {
        "id": "fiscal",
        "name": "Fiscal Policy & Deficit",
        "icon": "account_balance",
        "query_text": "fiscal deficit, fiscal consolidation, revised estimates, budget estimates, government borrowing, total expenditure and receipts",
        "description": "Fiscal deficit targets, borrowing, receipts and expenditure estimates.",
        "aliases": ("Taxation & Fiscal Policy", "Fiscal Policy", "Fiscal Management"),
    },
    {
        "id": "banking",
        "name": "Banking & Financial Sector",
        "icon": "savings",
        "query_text": "banks, banking sector, insurance, pension, financial sector regulation, capital markets, credit and financial inclusion",
        "description": "Banks, insurance, pensions, capital markets and financial regulation.",
        "aliases": ("Banking", "Financial Sector & Banking", "Financial Sector"),
    },
    {
        "id": "msme",
        "name": "MSME & Industry",
        "icon": "factory",
        "query_text": "micro small and medium enterprises MSME, manufacturing, industry, start-ups, credit guarantee and industrial policy",
        "description": "MSMEs, manufacturing, start-ups and industrial policy.",
        "aliases": ("MSME", "Industry", "Manufacturing"),
    },
    {
        "id": "infrastructure",
        "name": "Infrastructure & Transport",
        "icon": "engineering",
        "query_text": "infrastructure investment, capital expenditure, roads, highways, railways, ports, airports, logistics and urban infrastructure",
        "description": "Capital expenditure, roads, railways, ports, airports and logistics.",
        "aliases": ("Infrastructure", "Infrastructure and Transport", "Transport"),
    },
    {
        "id": "health",
        "name": "Health",
        "icon": "health_and_safety",
        "query_text": "health care, hospitals, medical colleges, public health, health insurance, nutrition and wellness",
        "description": "Health care, hospitals, medical education and nutrition.",
        "aliases": ("Health & Education", "Healthcare"),
    },
    {
        "id": "education",
        "name": "Education & Skilling",
        "icon": "school",
        "query_text": "education, schools, higher education, universities, research, skill development, skilling and training of youth",
        "description": "School and higher education, research and skill development.",
        "aliases": ("Education", "Skilling", "Skill Development"),
    },
    {
        "id": "energy",
        "name": "Energy & Environment",
        "icon": "bolt",
        "query_text": "energy, power sector, renewable energy, solar, green growth, climate change, environment and electric vehicles",
        "description": "Power, renewable energy, green growth and climate action.",
        "aliases": ("Energy", "Environment", "Green Growth"),
    },
    {
        "id": "digital",
        "name": "Digital Economy & Technology",
        "icon": "memory",
        "query_text": "digital economy, digital payments, technology, artificial intelligence, data, telecom and digital public infrastructure",
        "description": "Digital payments, technology, AI and digital public infrastructure.",
        "aliases": ("Digital Economy & Fintech", "Digital Economy", "Technology"),
    },
    {
        "id": "social-welfare",
        "name": "Social Welfare & Inclusion",
        "icon": "diversity_3",
        "query_text": "welfare of poor, women, scheduled castes and tribes, minorities, senior citizens, employment, social security and inclusion",
        "description": "Poor, women, youth, SC/ST and other welfare and employment measures.",
        "aliases": ("Social Welfare", "Employment", "Women"),
    },
    {
        "id": "housing",
        "name": "Housing & Urban Development",
        "icon": "location_city",
        "query_text": "affordable housing, urban development, cities, smart cities, real estate, water supply and sanitation",
        "description": "Housing, cities, urban services, water and sanitation.",
        "aliases": ("Housing", "Urban Development"),
    },
    {
        "id": "governance",
        "name": "Governance & Reforms",
        "icon": "gavel",
        "query_text": "governance reforms, ease of doing business, regulatory reforms, disinvestment, public sector enterprises and decriminalisation",
        "description": "Ease of doing business, regulation, disinvestment and administrative reform.",
        "aliases": ("Governance", "Reforms", "Ease of Doing Business"),
    },
)


def _key(name: str) -> str:
    return re.sub(r"\s+", " ", (name or "").strip()).lower()


_LOOKUP: dict[str, dict] = {}
for _t in TOPIC_CATALOG:
    _LOOKUP[_key(_t["name"])] = _t
    _LOOKUP[_key(_t["id"])] = _t
    for _a in _t["aliases"]:
        _LOOKUP.setdefault(_key(_a), _t)


def resolve_topic(name: str) -> Optional[dict]:
    """Return the catalog entry for a topic name, id or alias, or None if unsupported."""
    return _LOOKUP.get(_key(name))


def topic_query_text(name: str) -> str:
    """Text to embed for retrieval: the catalog query_text, or the raw name if unknown."""
    entry = resolve_topic(name)
    return entry["query_text"] if entry else re.sub(r"\s+", " ", (name or "").strip())


def all_topic_names() -> list[str]:
    return [t["name"] for t in TOPIC_CATALOG]

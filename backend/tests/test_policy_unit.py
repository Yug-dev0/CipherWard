"""Unit tests for purpose-bound de-identification policies and presets."""

from __future__ import annotations

import pytest

from medshield.core.models import EntityType as E
from medshield.protect.policy import PRESETS, Action, get_policy


def test_presets_cover_all_three_modes_and_reject_unknown():
    assert set(PRESETS.keys()) == {"research", "public", "internal"}
    with pytest.raises(ValueError, match="Unknown policy"):
        get_policy("invalid_mode")


def test_research_public_and_internal_actions_match_purpose():
    research = get_policy("research")
    public = get_policy("public")
    internal = get_policy("internal")

    assert research.fingerprint is True
    assert public.fingerprint is False
    assert research.action(E.PATIENT_NAME) is Action.SURROGATE
    assert research.action(E.CLINICIAN_NAME) is Action.KEEP
    assert public.action(E.AGE) is Action.GENERALIZE
    assert internal.action(E.AADHAAR) is Action.MASK

    assert research.removes(E.AADHAAR) is True
    assert research.removes(E.CLINICIAN_NAME) is False
    summary = research.describe()
    assert summary["key"] == "research"
    assert isinstance(summary["actions"], dict)

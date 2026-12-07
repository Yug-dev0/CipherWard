"""Unit tests for script detection, transliteration, and phonetic matching keys."""

from __future__ import annotations

from medshield.core.scripts import (
    _deva_fallback,
    is_indic,
    phonetic_key,
    scheme_of,
    script_of,
    to_latin,
)


def test_script_and_scheme_detection():
    assert script_of("Sharma") == "Latin"
    assert script_of("शर्मा") == "Devanagari"
    assert script_of("1234") == "Other"
    assert scheme_of("Devanagari") == "devanagari"
    assert scheme_of("Tamil") == "tamil"
    assert scheme_of("Latin") is None
    assert is_indic("राम") is True
    assert is_indic("Ram") is False


def test_transliteration_and_phonetic_key_equivalence():
    assert to_latin("राम") == "rama" or to_latin("राम").startswith("ram")
    assert phonetic_key("Laxmi") == phonetic_key("Lakshmi")
    assert phonetic_key("Srinivas") == phonetic_key("Shrinivas")
    assert phonetic_key("Mohammed") == phonetic_key("Muhammad")
    assert phonetic_key("123") == ""


def test_deva_fallback_handles_basic_names():
    out = _deva_fallback("राम")
    assert out.lower().startswith("r")
    assert "a" in out.lower()

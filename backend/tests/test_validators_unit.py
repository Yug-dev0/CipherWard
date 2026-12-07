"""Focused edge-case unit tests for Indian identifier validators."""

from __future__ import annotations

from medshield.core.validators import (
    is_aadhaar,
    is_vid,
    verhoeff_check_digit,
    verhoeff_valid,
)


def test_verhoeff_empty_and_non_digit_inputs():
    assert verhoeff_valid("") is False
    assert verhoeff_valid("----") is False
    assert verhoeff_valid("abc def") is False


def test_aadhaar_rejects_leading_zero_or_one_even_with_valid_checksum():
    for prefix in ("0", "1"):
        stem = prefix + "2345678901"
        bad = stem + verhoeff_check_digit(stem)
        assert verhoeff_valid(bad) is True
        assert is_aadhaar(bad) is False


def test_aadhaar_and_vid_support_formatted_separators():
    aadhaar_stem = "48291034991"
    aadhaar = aadhaar_stem + verhoeff_check_digit(aadhaar_stem)
    spaced_aadhaar = f"{aadhaar[:4]} {aadhaar[4:8]} {aadhaar[8:]}"
    assert is_aadhaar(spaced_aadhaar) is True
    assert is_vid(spaced_aadhaar) is False

    vid_stem = "123456789012345"
    vid = vid_stem + verhoeff_check_digit(vid_stem)
    assert is_vid(f"{vid[:4]}-{vid[4:8]}-{vid[8:12]}-{vid[12:]}") is True
    assert is_aadhaar(vid) is False

"""Focused edge-case unit tests for Indian identifier validators."""

from __future__ import annotations

from medshield.core.validators import (
    indian_mobile,
    is_aadhaar,
    is_abha_number,
    is_vid,
    pan_holder_type,
    plausible_licence_year,
    valid_state_code,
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


def test_abha_number_prefixes_and_length():
    for prefix in ("14", "91", "21"):
        assert is_abha_number(f"{prefix}-4829-1034-9912") is True
    assert is_abha_number("99-4829-1034-9912") is False
    assert is_abha_number("91-4829-1034") is False


def test_pan_holder_type_case_insensitivity_and_length_guard():
    assert pan_holder_type(" abcps1234k ") == "individual"
    assert pan_holder_type("ABCTG1234L") == "trust"
    assert pan_holder_type("ABCPS1234") is None
    assert pan_holder_type("ABCZS1234K") is None


def test_indian_mobile_strips_country_and_trunk_prefixes():
    assert indian_mobile("+91 98765-43210") == "9876543210"
    assert indian_mobile("09876543210") == "9876543210"
    assert indian_mobile("6000000001") == "6000000001"
    assert indian_mobile("5876543210") is None
    assert indian_mobile("98765") is None


def test_state_code_and_plausible_licence_year():
    assert valid_state_code("mh") is True
    assert valid_state_code("DL") is True
    assert valid_state_code("XX") is False
    assert plausible_licence_year("1950") is True
    assert plausible_licence_year("2025") is True
    assert plausible_licence_year("1949") is False
    assert plausible_licence_year("abcd") is False

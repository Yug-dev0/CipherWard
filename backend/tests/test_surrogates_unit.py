"""Unit tests for HMAC-seeded surrogates, invalid-by-construction IDs, and date shifting."""

from __future__ import annotations

from medshield.core.models import EntityType as E
from medshield.core.validators import indian_mobile, is_aadhaar
from medshield.protect.surrogates import Surrogator, parse_date


def test_surrogates_are_deterministic_per_secret_and_unique_per_salt():
    secret = b"0" * 32
    s1 = Surrogator(secret, salt="recipient-a")
    s1_again = Surrogator(secret, salt="recipient-a")
    s2 = Surrogator(secret, salt="recipient-b")

    name1 = s1.name("Ram Kumar Sharma", canonical=("ram", "kumar", "sharma"))
    assert name1 == s1_again.name("Ram Kumar Sharma", canonical=("ram", "kumar", "sharma"))
    assert name1 != "Ram Kumar Sharma"
    assert name1 != s2.name("Ram Kumar Sharma", canonical=("ram", "kumar", "sharma"))


def test_identifier_surrogates_are_invalid_by_construction_and_format_preserving():
    s = Surrogator(b"1" * 32)
    fake_aadhaar = s.identifier(E.AADHAAR, "4829 1034 9912")
    assert fake_aadhaar[0] == "0"
    assert len(fake_aadhaar) == len("4829 1034 9912")
    assert is_aadhaar(fake_aadhaar) is False

    fake_phone = s.identifier(E.PHONE, "+91 98765 43210")
    assert fake_phone.startswith("+91 5")
    assert indian_mobile(fake_phone) is None


def test_date_offset_never_zero_and_shift_preserves_iso_format():
    s = Surrogator(b"2" * 32)
    offset = s.date_offset("patient-001")
    assert offset != 0
    assert -180 <= offset < 180

    shifted = s.shift_date("2024-03-15", "patient-001")
    assert shifted is not None and shifted != "2024-03-15"
    assert parse_date(shifted) is not None
    assert parse_date("not-a-date") is None

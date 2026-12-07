"""Unit tests for HMAC canary leak detection and round-trip serialization."""

from __future__ import annotations

from medshield.core.models import EntityType as E, Finding
from medshield.verify.canary import CanarySet, scan


def _finding(etype: E, text: str) -> Finding:
    return Finding(entity_type=etype, start=0, end=len(text), text=text, score=0.95)


def test_canary_detects_exact_digit_and_phonetic_leaks():
    key = b"canary-secret-key-0123456789abcd"
    cs = CanarySet(key=key)
    cs.add(_finding(E.AADHAAR, "4829 1034 9912"))
    cs.add(_finding(E.PATIENT_NAME, "Ram Kumar Sharma"))

    # Stripped separator digit leak
    digit_hits = scan("ID card: 482910349912", cs)
    assert any(h.kind == "digits" for h in digit_hits)

    # Phonetic / transliterated name leak
    name_hits = scan("Patient शर्मा visited ward B", cs)
    assert any(h.kind == "name-token" for h in name_hits)

    # Clean surrogated output raises zero hits
    assert scan("Patient [REDACTED] with UID 0000 1111 2222", cs) == []


def test_canary_ignores_surrogate_allowlist_and_roundtrips_via_dict():
    key = b"canary-secret-key-0123456789abcd"
    cs = CanarySet(key=key)
    cs.add(_finding(E.PATIENT_NAME, "Sharma"))

    restored = CanarySet.from_dict(key, cs.to_dict())
    raw_serialized = repr(cs.to_dict())
    assert "Sharma" not in raw_serialized

    assert len(scan("Follow-up for Sharma", restored)) > 0
    assert scan("Follow-up for Sharma", restored, ignore={"Sharma"}) == []

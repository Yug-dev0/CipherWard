"""Unit tests for text normalization, source offset mapping, and OCR digit views."""

from __future__ import annotations

from medshield.core.normalize import compact, digit_view, digits_only, normalize


def test_normalize_drops_zero_width_chars_and_maps_indic_digits():
    norm = normalize("A\u200bB ९८")
    assert norm.text == "AB 98"
    assert norm.to_source(0, len(norm.text)) == (0, 6)
    # Empty and sliced bounds stay valid
    assert norm.to_source(0, 0) == (0, 0)


def test_digit_view_repairs_ocr_confusion_in_numeric_runs():
    repaired = digit_view("98765 4321O")
    assert repaired == "98765 43210"
    assert len(repaired) == len("98765 4321O")
    # Plain prose tokens should not be altered
    assert digit_view("Phone O") == "Phone O"


def test_digits_only_and_compact_helpers():
    assert digits_only("+91 (987) 65-43210") == "919876543210"
    assert compact("  Patient: Ram-Kumar!  ") == "patientramkumar"

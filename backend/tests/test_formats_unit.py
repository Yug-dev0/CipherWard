"""Unit tests for document kind detection, text decoding, and text handlers."""

from __future__ import annotations

from medshield.core.models import Segment
from medshield.formats.base import Parsed, decode_text
from medshield.formats.structured import TextHandler
from medshield.pipeline import detect_kind


def test_decode_text_handles_utf8_bom_utf16_and_cp1252_fallback():
    assert decode_text("Patient".encode("utf-8-sig")) == "Patient"
    assert decode_text("राम".encode("utf-16")) == "राम"
    # Invalid UTF-8 bytes fall back safely to cp1252 without raising
    assert decode_text(b"\x93Ram\x94") == "“Ram”"


def test_parsed_flattens_segments_and_text_handler_roundtrips():
    handler = TextHandler()
    parsed = handler.parse("Line 1\nLine 2".encode("utf-8"))
    assert len(parsed.segments) == 1
    assert parsed.segments[0].text == "Line 1\nLine 2"
    rebuilt = handler.rebuild(b"", parsed, {"body": "Line 1\n[REDACTED]"})
    assert rebuilt == b"Line 1\n[REDACTED]"

    grouped = Parsed([[Segment("s1", "a")], [Segment("s2", "b"), Segment("s3", "c")]])
    assert [s.id for s in grouped.segments] == ["s1", "s2", "s3"]


def test_detect_kind_sniffs_magic_bytes_and_extensions():
    assert detect_kind("scan.dat", b"%PDF-1.7\n") == "pdf"
    assert detect_kind("photo.bin", b"\x89PNG\r\n\x1a\n") == "image"
    assert detect_kind("lab.tsv", b"col1\tcol2\n1\t2\n") == "csv"
    assert detect_kind("bundle.json", b'{"resourceType": "Patient"}') == "json"
    assert detect_kind("adt.hl7", b"MSH|^~\\&|APP") == "hl7"
    assert detect_kind("note.txt", b"Patient Ram Sharma") == "text"

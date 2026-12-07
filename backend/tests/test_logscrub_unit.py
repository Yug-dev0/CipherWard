"""Unit tests for automatic log and audit-payload PII scrubbing."""

from __future__ import annotations

import logging

from medshield.core.validators import verhoeff_check_digit
from medshield.security.logscrub import ScrubFilter, scrub, scrub_obj


def test_scrub_redacts_identifiers_and_labeled_patient_names():
    aadhaar = "48291034991" + verhoeff_check_digit("48291034991")
    raw = f"Failed export for Patient Name: Ram Kumar Sharma, mobile 9876543210, aadhaar {aadhaar}"
    cleaned = scrub(raw)
    assert "Ram Kumar Sharma" not in cleaned
    assert "9876543210" not in cleaned
    assert aadhaar not in cleaned
    assert "[NAME]" in cleaned


def test_scrub_truncates_oversized_messages_and_scrubs_nested_objects():
    long_msg = ("safe " * 5000).strip()
    truncated = scrub(long_msg)
    assert truncated.endswith("[TRUNCATED]")
    assert len(truncated) < 20100

    payload = {
        "patient": ("Patient: Sita Devi", 42),
        "phones": ["9876543210", None],
    }
    cleaned = scrub_obj(payload)
    assert "Sita Devi" not in cleaned["patient"][0]
    assert cleaned["patient"][1] == 42
    assert "9876543210" not in cleaned["phones"][0]


def test_scrub_filter_rewrites_log_record_in_place():
    record = logging.LogRecord(
        name="medshield",
        level=logging.INFO,
        pathname=__file__,
        lineno=1,
        msg="Caller %s",
        args=("9876543210",),
        exc_info=None,
    )
    assert ScrubFilter().filter(record) is True
    assert "9876543210" not in record.getMessage()

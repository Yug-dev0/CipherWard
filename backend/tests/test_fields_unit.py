"""Unit tests for multilingual structured field label resolution."""

from __future__ import annotations

from medshield.core.models import EntityType as E
from medshield.detection.fields import compact_key, field_type, is_clinical_field


def test_compact_key_strips_path_prefixes_and_array_indices():
    assert compact_key("entry[0].resource.telecom[1].patient_name") == "patientname"
    assert compact_key("Father/Name") == "name"


def test_field_type_resolves_english_hindi_and_partial_labels():
    assert field_type("Pt_Name") is E.PATIENT_NAME
    assert field_type("नाम") is E.PATIENT_NAME
    assert field_type("पिताकानाम") is E.RELATIVE_NAME
    assert field_type("primary_mobileno") is E.PHONE
    assert field_type("ward_contact_number") is E.PHONE
    assert field_type("attending_physician") is E.CLINICIAN_NAME
    assert field_type("") is None
    assert field_type(None) is None


def test_is_clinical_field_identifies_non_pii_metadata():
    assert is_clinical_field("Diagnosis") is True
    assert is_clinical_field("medications[0].dose") is True
    assert is_clinical_field("patient_name") is False
    assert is_clinical_field(None) is False

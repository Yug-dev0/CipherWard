"""Unit tests for RBAC separation-of-duties matrix and object access helpers."""

from __future__ import annotations

from medshield.security.rbac import (
    STEP_UP,
    Perm,
    Role,
    allowed,
    can_see_document_content,
    describe,
)


def test_allowed_handles_known_and_unknown_roles():
    assert allowed(Role.CLINICIAN.value, Perm.UPLOAD) is True
    assert allowed(Role.ADMIN.value, Perm.VIEW_ORIGINAL) is False
    assert allowed(Role.AUDITOR.value, Perm.VIEW_AUDIT) is True
    assert allowed("nonexistent_role", Perm.VIEW_AUDIT) is False


def test_document_content_visibility_respects_assignment_and_separation():
    assert can_see_document_content(Role.PRIVACY_OFFICER.value, "po1", "c1", "r1") is True
    assert can_see_document_content(Role.CLINICIAN.value, "c1", "c1", None) is True
    assert can_see_document_content(Role.CLINICIAN.value, "c2", "c1", None) is False
    assert can_see_document_content(Role.REVIEWER.value, "r1", "c1", "r1") is True
    assert can_see_document_content(Role.REVIEWER.value, "r2", "c1", "r1") is False
    assert can_see_document_content(Role.ADMIN.value, "a1", "a1", "a1") is False
    assert can_see_document_content(Role.AUDITOR.value, "u1", "u1", "u1") is False


def test_describe_returns_sorted_permissions_and_step_up():
    info = describe()
    assert set(Role(r) for r in info if r != "step_up") == set(Role)
    assert info["step_up"] == sorted(p.value for p in STEP_UP)

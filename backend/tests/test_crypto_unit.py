"""Unit tests for AES-256-GCM envelope encryption and associated data binding."""

from __future__ import annotations

import hashlib
import pytest
from cryptography.exceptions import InvalidTag

from medshield.security.crypto import aad, open_sealed, seal


def test_seal_and_open_roundtrip_and_digest():
    plaintext = b"Patient Name: Ram Sharma\nDiagnosis: Hypertension"
    sealed = seal("tenant_a", "doc_1", "original", plaintext)
    assert sealed.sha256 == hashlib.sha256(plaintext).hexdigest()
    assert open_sealed("tenant_a", "doc_1", "original", sealed.ciphertext, sealed.wrapped_dek, sealed.key_version) == plaintext


def test_open_sealed_rejects_mismatched_aad_tenant_or_object():
    sealed = seal("tenant_a", "doc_1", "original", b"secret clinical payload")
    with pytest.raises(InvalidTag):
        open_sealed("tenant_b", "doc_1", "original", sealed.ciphertext, sealed.wrapped_dek, sealed.key_version)
    with pytest.raises(InvalidTag):
        open_sealed("tenant_a", "doc_2", "original", sealed.ciphertext, sealed.wrapped_dek, sealed.key_version)
    assert aad("t1", "o1", "a1") != aad("t1", "o1", "a2")

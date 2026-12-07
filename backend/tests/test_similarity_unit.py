"""Unit tests for fuzzy string similarity and OSA distance utilities."""

from __future__ import annotations

from medshield.core.similarity import OSA, _OSAFallback, osa_distance, ratio


def test_osa_distance_counts_transposition_as_single_edit():
    assert osa_distance("sharma", "shrama") == 1
    assert osa_distance("", "abc") == 3
    assert osa_distance("ram", "ram") == 0


def test_ratio_and_osa_normalized_similarity_bounds():
    assert ratio("Sharma", "Sharma") == 100.0
    assert ratio("Ram", "Shyam") < 100.0
    assert _OSAFallback.normalized_similarity("", "") == 1.0
    assert 0.0 <= _OSAFallback.normalized_similarity("sharma", "shrama") < 1.0
    assert abs(OSA.normalized_similarity("sharma", "shrama") - (5 / 6)) < 1e-6

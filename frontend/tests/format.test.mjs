import { test } from "node:test";
import assert from "node:assert/strict";
import { KIND_LABEL, ago, bytes, pct, short, stamp } from "../src/lib/format.ts";

test("bytes formats B, KB, MB and clamps invalid/negative inputs", () => {
  assert.equal(bytes(0), "0 B");
  assert.equal(bytes(-42), "0 B");
  assert.equal(bytes(512), "512 B");
  assert.equal(bytes(2048), "2.0 KB");
  assert.equal(bytes(2 * 1024 * 1024), "2.0 MB");
});

test("pct formats ratios and handles nullish or non-finite values", () => {
  assert.equal(pct(0.862, 1), "86.2%");
  assert.equal(pct(1, 0), "100%");
  assert.equal(pct(null), "–");
  assert.equal(pct(undefined), "–");
  assert.equal(pct(Number.NaN), "–");
});

test("short truncates hashes only when longer than threshold", () => {
  assert.equal(short(""), "");
  assert.equal(short("abc123", 10), "abc123");
  assert.equal(short("0123456789abcdef", 8), "01234567…");
});

test("ago and stamp handle recent, relative, and invalid ISO strings", () => {
  const nowIso = new Date().toISOString();
  assert.equal(ago(nowIso), "just now");
  assert.equal(ago("not-a-date"), "–");
  assert.equal(stamp("not-a-date"), "–");
  assert.notEqual(stamp("2026-01-15T10:30:00Z"), "–");
  assert.equal(KIND_LABEL.fhir ?? KIND_LABEL.json, "JSON / FHIR");
});

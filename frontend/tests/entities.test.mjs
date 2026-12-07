import { test } from "node:test";
import assert from "node:assert/strict";
import { CATEGORY_STYLE, OUTCOME_META, ROLE_LABEL, STATE_META, categoryOf, prettyType } from "../src/lib/entities.ts";

test("categoryOf maps known entity types and honours explicit valid categories", () => {
  assert.equal(categoryOf("AADHAAR"), "government_id");
  assert.equal(categoryOf("ABHA_NUMBER"), "health_id");
  assert.equal(categoryOf("PATIENT_NAME"), "name");
  assert.equal(categoryOf("PATIENT_NAME", "manual"), "manual");
  assert.equal(categoryOf("UNKNOWN_TYPE"), "other");
  assert.equal(categoryOf("UNKNOWN_TYPE", "nonexistent"), "other");
});

test("prettyType formats acronyms in uppercase and title-cases words", () => {
  assert.equal(prettyType("PATIENT_NAME"), "Patient name");
  assert.equal(prettyType("ABHA_NUMBER"), "ABHA number");
  assert.equal(prettyType("QR_CODE"), "QR code");
  assert.equal(prettyType("UPI_ID"), "UPI ID");
  assert.equal(prettyType("PAN"), "PAN");
});

test("metadata maps cover core workflow states, verification outcomes, and roles", () => {
  assert.equal(STATE_META.APPROVED_FOR_EXPORT.tone, "emerald");
  assert.equal(OUTCOME_META.PASSED_REQUIRED_CHECKS.tone, "emerald");
  assert.equal(ROLE_LABEL.privacy_officer, "Privacy officer");
  assert.ok(CATEGORY_STYLE.name.dot.length > 0);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLES } from '../src/lib/samples.ts';

test('SAMPLES exposes all four canonical clinical record presets', () => {
  assert.equal(SAMPLES.length, 4);
  assert.deepEqual(
    SAMPLES.map((s) => s.key),
    ['discharge', 'hinglish', 'devanagari', 'unlabelled'],
  );
});

test('every sample preset has a non-empty label and realistic text body', () => {
  for (const sample of SAMPLES) {
    assert.ok(sample.label.trim().length > 0, `empty label for ${sample.key}`);
    assert.ok(sample.text.trim().length > 40, `unexpectedly short sample text for ${sample.key}`);
  }
});

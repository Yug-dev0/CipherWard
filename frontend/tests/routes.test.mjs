import { test } from 'node:test';
import assert from 'node:assert/strict';
import { routeModules, prefetchRoute } from '../src/lib/routes.ts';

test('routeModules registers expected console application routes', () => {
  const paths = Object.keys(routeModules);
  for (const expected of [
    'overview',
    'analysis',
    'documents',
    'review',
    'security',
    'team',
    'settings',
  ]) {
    assert.ok(paths.includes(expected), `missing route ${expected}`);
    assert.equal(typeof routeModules[expected], 'function');
  }
});

test('prefetchRoute safely no-ops for unknown routes and Save-Data mode', () => {
  assert.doesNotThrow(() => prefetchRoute('does-not-exist'));

  const prevNav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  try {
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: { connection: { saveData: true, effectiveType: '4g' } },
    });
    assert.doesNotThrow(() => prefetchRoute('overview'));
  } finally {
    if (prevNav) {
      Object.defineProperty(globalThis, 'navigator', prevNav);
    }
  }
});

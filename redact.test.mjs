import test from 'node:test';
import assert from 'node:assert/strict';
import { processTrace, redact } from './redact.mjs';

test('removes nested credentials while retaining protocol fields', () => {
  const result = processTrace('{"method":"tools/call","params":{"headers":{"Authorization":"Bearer abc"},"name":"lookup"}}');
  assert.equal(result.count, 1);
  assert.equal(JSON.parse(result.text).params.headers.Authorization, '[REDACTED]');
  assert.equal(JSON.parse(result.text).method, 'tools/call');
});
test('handles JSON Lines and URL credentials', () => {
  const result = processTrace('{"url":"https://example.org/?token=secret"}\n{"token":"abc"}');
  assert.equal(result.count, 2);
  assert.equal(result.text.split('\n').length, 2);
  assert.ok(!result.text.includes('secret'));
});
test('recognizes common token strings', () => {
  assert.equal(redact('Bearer abc.def').count, 1);
  assert.equal(redact('ghp_abcdefghijklmnopqr').count, 1);
});
test('rejects invalid and oversized input', () => {
  assert.throws(() => processTrace('{bad}'), /Invalid JSON/);
  assert.throws(() => processTrace(' '), /Paste/);
  assert.throws(() => processTrace('x'.repeat(2000001)), /limit/);
});

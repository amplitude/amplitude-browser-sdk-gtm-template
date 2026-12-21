import assert from 'node:assert/strict';
import test from 'node:test';
import { plan } from './publish-gtm.mjs';

const sha = '12345' + 'a'.repeat(35);
const original = 'versions:\n  - sha: previous\n';
test('preserves existing entries and quotes release notes literally', () => {
  const notes = 'fix: "$&"\n  - sha: other';
  assert.deepEqual(plan(sha, notes, original), {
    tag: '12345',
    asset: 'amplitude-gtm.12345.tpl',
    branch: 'update-metadata-12345',
    metadata: 'versions:\n  - sha: ' + sha + '\n    changeNotes: ' + JSON.stringify(notes) + '\n  - sha: previous\n',
  });
});

test('rejects invalid inputs and duplicate releases', () => {
  assert.throws(() => plan('main', 'fix', original));
  assert.throws(() => plan(sha, ' ', original));
  assert.throws(() => plan(sha, 'fix', ''));
  assert.throws(() => plan(sha, 'fix', original + sha));
});

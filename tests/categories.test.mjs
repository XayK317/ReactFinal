import assert from 'node:assert/strict';
import test from 'node:test';
import { groupDiscoveries } from '../src/lib/categories.js';

test('groups labeled discoveries and keeps their original order', () => {
  const items = [
    { id: '1', category: 'nature' },
    { id: '2', category: 'travel' },
    { id: '3', category: 'nature' },
    { id: '4', category: 'landmarks' },
    { id: '5', category: 'scavenger hunts' },
  ];

  assert.deepEqual(groupDiscoveries(items).map(({ label, items: entries }) => [label, entries.map(({ id }) => id)]), [
    ['Travel', ['2']],
    ['Nature', ['1', '3']],
    ['Landmarks', ['4']],
    ['Scavenger hunts', ['5']],
  ]);
});

test('keeps old, cleared, and unknown categories visible', () => {
  const items = [{ id: 'old' }, { id: 'cleared', category: '' }, { id: 'unknown', category: 'other' }];
  assert.deepEqual(groupDiscoveries(items), [{ value: '', label: 'Uncategorized', items }]);
  assert.deepEqual(groupDiscoveries([]), []);
});

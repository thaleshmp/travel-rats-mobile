import assert from 'node:assert/strict';
import { test } from 'node:test';
import { badgeEntries, badgeState } from '../src/features/passport/badgeCollection.ts';

const badge = (progress) => ({ kind: 'food', name: 'Culinary expert', color: '#B86248', rule: 'Conheça 2 experiências.', target: 2, progress });

test('the collection distinguishes earned, in-progress and not-started badges', () => {
  assert.equal(badgeState(badge(0)), 'not-started');
  assert.equal(badgeState(badge(1)), 'in-progress');
  assert.equal(badgeState(badge(2)), 'earned');
  assert.equal(badgeState(badge(3)), 'earned');
});

test('badges keep their source order and distinguish the same kind in different cities', () => {
  const cities = [
    { id: 'lisboa', name: 'Lisboa', stamps: [badge(1), { ...badge(0), kind: 'river' }] },
    { id: 'porto', name: 'Porto', stamps: [badge(2)] },
  ];
  const entries = badgeEntries(cities);
  assert.deepEqual(entries.map(({ id, city, state }) => [id, city, state]), [
    ['lisboa:food', 'Lisboa', 'in-progress'], ['lisboa:river', 'Lisboa', 'not-started'], ['porto:food', 'Porto', 'earned'],
  ]);
  assert.equal(cities[0].stamps[0].progress, 1);
});

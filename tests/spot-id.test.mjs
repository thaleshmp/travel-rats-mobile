import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spotId } from '../src/demo/spotId.ts';

test('builds readable, accent-free ids', () => {
  assert.equal(spotId('lisboa', 'Sé de Lisboa'), 'lisboa-se-de-lisboa');
  assert.equal(spotId('paris', 'Sacré-Cœur'), 'paris-sacre-c-ur');
});

test('matches every spot id seeded in the database', () => {
  const seed = readFileSync(new URL('../../api/db/migrations/000002_seed_destinations.sql', import.meta.url), 'utf8');
  const rows = [...seed.matchAll(/^  \('([^']+)', '([^']+)', '((?:[^']|'')+)', -?[\d.]+, -?[\d.]+\)/gm)];
  assert.equal(rows.length, 64);
  for (const [, id, city, name] of rows) assert.equal(spotId(city, name.replace(/''/g, "'")), id);
});

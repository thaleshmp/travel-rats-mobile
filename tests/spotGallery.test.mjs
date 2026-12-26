import test from 'node:test';
import assert from 'node:assert/strict';
import { galleryIndex, landmark } from '../src/features/itinerary/galleryScenes.ts';

test('gallery wraps in both directions', () => {
  assert.equal(galleryIndex(-1), 2);
  assert.equal(galleryIndex(3), 0);
  assert.equal(galleryIndex(1), 1);
});
test('illustrations follow the selected place', () => {
  assert.equal(landmark('Torre Eiffel'), 'eiffel');
  assert.equal(landmark('Torre de Belém'), 'fort');
  assert.equal(landmark('Ponte Dom Luís I'), 'bridge');
  assert.equal(landmark('Louvre'), 'pyramid');
});

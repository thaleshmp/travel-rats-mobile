import test from 'node:test';
import assert from 'node:assert/strict';
import { registerVisit, distanceInMeters, formatDistance, orderByProximity } from '../src/features/itinerary/proximity.ts';

test('distance is zero at the same position and about 111 km per equatorial degree', () => {
  const origin = { latitude: 0, longitude: 0 };
  assert.equal(distanceInMeters(origin, origin), 0);
  assert.ok(Math.abs(distanceInMeters(origin, { latitude: 0, longitude: 1 }) - 111195) < 1);
});

test('changing user location changes order without changing original spots or visit status', () => {
  const spots = [
    { name: 'A', coordinates: { latitude: 0, longitude: 1 }, done: true },
    { name: 'B', coordinates: { latitude: 0, longitude: 0 }, done: false },
  ];
  const copy = structuredClone(spots);
  assert.deepEqual(orderByProximity(spots, spots[1].coordinates).map(s => s.name), ['B', 'A']);
  assert.deepEqual(orderByProximity(spots, spots[0].coordinates).map(s => s.name), ['A', 'B']);
  assert.deepEqual(spots, copy);
});

test('distances switch from metres to kilometres with Portuguese decimal formatting', () => {
  for (const [meters, label] of [[500, '500 m'], [994, '990 m'], [999, '1 km'], [1700, '1,7 km'], [2000, '2 km']]) {
    assert.equal(formatDistance(meters), label);
  }
});

test('mock check-in requires an unvisited spot strictly closer than 150 metres', async () => {
  const { canCheckIn } = await import('../src/features/itinerary/proximity.ts');
  assert.equal(canCheckIn({ done: false, distanceMeters: 149.99 }), true);
  assert.equal(canCheckIn({ done: false, distanceMeters: 0 }), true);
  for (const distanceMeters of [150, 151, -1, NaN, Infinity]) {
    assert.equal(canCheckIn({ done: false, distanceMeters }), false);
  }
  assert.equal(canCheckIn({ done: true, distanceMeters: 20 }), false);
});

test('a visit is recorded once and only for an unvisited nearby spot', () => {
  const here = { latitude: 38.7125, longitude: -9.13 };
  const spots = [
    { name: 'Santa Luzia', done: false, coordinates: { latitude: 38.7119, longitude: -9.1304 } },
    { name: 'Belém', done: false, coordinates: { latitude: 38.6916, longitude: -9.216 } },
  ];
  const now = '2026-12-17T13:00:00Z';
  assert.equal(registerVisit(spots, 'Belém', here, now), spots);
  assert.equal(registerVisit(spots, 'unknown', here, now), spots);
  const updated = registerVisit(spots, 'Santa Luzia', here, now);
  assert.equal(updated[0].done, true);
  assert.equal(updated[0].checkedInAt, now);
  assert.equal(updated[1], spots[1]);
  assert.equal(spots[0].done, false);
  assert.equal(registerVisit(updated, 'Santa Luzia', here, 'later'), updated);
});

test('dev radius expands eligibility and demo registration without revisiting', async () => {
  const { canCheckIn } = await import('../src/features/itinerary/proximity.ts');
  const spot = { name: 'Porto', done: false, distanceMeters: 2999, coordinates: { latitude: 0.026, longitude: 0 } };
  assert.equal(canCheckIn(spot), false);
  assert.equal(canCheckIn(spot, 3000), true);
  assert.equal(canCheckIn({ ...spot, done: true }, 3000), false);
  assert.equal(canCheckIn({ ...spot, distanceMeters: 3001 }, 3000), false);
  assert.equal(registerVisit([spot], spot.name, { latitude: 0, longitude: 0 }, 'now', 3000)[0].done, true);
});

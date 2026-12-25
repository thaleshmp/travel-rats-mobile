import test from 'node:test';
import assert from 'node:assert/strict';
import { createApi } from '../src/lib/api.ts';

const profile = { name: 'Thales', level: 2, xp: 40, targetXp: 500, stars: 300 };

test('reads the player progress with the access token and drops unknown fields', async () => {
  const api = createApi('http://localhost:3000/', async (url, init) => {
    if (url === 'http://localhost:3000/health') return Response.json({ status: 'ok' });
    assert.equal(url, 'http://localhost:3000/api/me');
    assert.equal(init.headers.Authorization, 'Bearer access');
    return Response.json({
      profile: { ...profile, internal: true },
      checkins: [{ spotId: 'lisboa-rua-augusta', cityId: 'lisboa', checkedInAt: '2026-12-18T10:00:00Z', distance: 3 }],
    });
  });
  assert.deepEqual(await api.health(), { status: 'ok' });
  assert.deepEqual(await api.me('access'), {
    profile, checkins: [{ spotId: 'lisboa-rua-augusta', cityId: 'lisboa', checkedInAt: '2026-12-18T10:00:00Z' }],
  });
});

test('rejects invalid progress, service errors and a missing API address', async () => {
  const client = response => createApi('https://example.test', async () => response);
  await assert.rejects(client(Response.json({ profile: {}, checkins: [] })).me('access'), /inválida/);
  await assert.rejects(client(new Response(null, { status: 503 })).me('access'), /503/);
  await assert.rejects(createApi('https://example.test', async () => { throw new TypeError('offline'); }).me('a'), /conectar/);
  await assert.rejects(createApi('').health(), /EXPO_PUBLIC_API_URL/);
});

test('posts a check-in and returns either the rewards or the refusal reason', async () => {
  const success = { ok: true, spotId: 's', cityId: 'c', checkedInAt: 'now', starsEarned: 100, xpEarned: 50, medal: null, previousLevel: 2, profile };
  const replies = [Response.json(success, { status: 201 }), Response.json({ ok: false, reason: 'too_far', distanceMeters: 420 }, { status: 422 }),
    Response.json({ ok: false, reason: 'already_checked_in' }, { status: 409 }), new Response(null, { status: 502 })];
  const sent = [];
  const api = createApi('https://example.test', async (url, init) => { sent.push([url, init.method, JSON.parse(init.body)]); return replies.shift(); });
  const visit = { spotId: 's', latitude: 38.7, longitude: -9.1 };
  assert.deepEqual(await api.checkIn('access', visit), success);
  assert.deepEqual(await api.checkIn('access', visit), { ok: false, reason: 'too_far', distanceMeters: 420 });
  assert.deepEqual(await api.checkIn('access', visit), { ok: false, reason: 'already_checked_in' });
  await assert.rejects(api.checkIn('access', visit), /502/);
  assert.deepEqual(sent[0], ['https://example.test/api/checkins', 'POST', visit]);
});

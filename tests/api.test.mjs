import test from 'node:test';
import assert from 'node:assert/strict';
import { createApi } from '../src/lib/api.ts';

test('reads the API routes and keeps only public spot summary fields', async () => {
  const spot = { id: '1', name: 'Sé', description: null };
  const api = createApi('http://localhost:3000/', async url => {
    if (url === 'http://localhost:3000/health') return Response.json({ status: 'ok' });
    assert.equal(url, 'http://localhost:3000/api/spots');
    return Response.json([{ ...spot, internal: true }]);
  });
  assert.deepEqual(await api.health(), { status: 'ok' });
  assert.deepEqual(await api.listSpots('access'), [spot]);
});

test('distinguishes an empty collection from invalid data and service errors', async () => {
  const client = response => createApi('https://example.test', async () => response);
  assert.deepEqual(await client(Response.json([])).listSpots('access'), []);
  await assert.rejects(client(Response.json([{}])).listSpots('access'), /inválida/);
  await assert.rejects(client(new Response(null, { status: 503 })).listSpots('access'), /503/);
  await assert.rejects(createApi('').health(), /EXPO_PUBLIC_API_URL/);
});

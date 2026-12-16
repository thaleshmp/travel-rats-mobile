export type SpotSummary = { id: string; name: string; description: string | null };

function isSpot(value: unknown): value is SpotSummary {
  return typeof value === 'object' && value !== null
    && 'id' in value && typeof value.id === 'string'
    && 'name' in value && typeof value.name === 'string'
    && 'description' in value && (typeof value.description === 'string' || value.description === null);
}

export function createApi(baseUrl = process.env.EXPO_PUBLIC_API_URL, request = fetch) {
  const origin = baseUrl?.trim().replace(/\/+$/, '');

  async function get(path: string, signal?: AbortSignal, token?: string): Promise<unknown> {
    if (!origin) throw new Error('Configure EXPO_PUBLIC_API_URL para acessar a API do Travel Rats.');
    const response = await request(origin + path, { headers: { Accept: 'application/json', ...(token && { Authorization: 'Bearer ' + token }) }, signal });
    if (!response.ok) throw new Error(`GET ${path}: HTTP ${response.status}`);
    return response.json();
  }

  return {
    async health(signal?: AbortSignal) {
      const body = await get('/health', signal);
      if (!body || typeof body !== 'object' || !('status' in body) || body.status !== 'ok') {
        throw new Error('Resposta inválida de /health');
      }
      return { status: 'ok' } as const;
    },
    async listSpots(token: string, signal?: AbortSignal): Promise<SpotSummary[]> {
      const body = await get('/api/spots', signal, token);
      if (!Array.isArray(body) || !body.every(isSpot)) throw new Error('Resposta inválida de /api/spots');
      return body.map(({ id, name, description }) => ({ id, name, description }));
    },
  };
}

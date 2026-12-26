export type Profile = { name: string; level: number; xp: number; targetXp: number; stars: number };
export type VisitedSpot = { spotId: string; cityId: string; checkedInAt: string };
export type Me = { profile: Profile; checkins: VisitedSpot[] };
export type CheckInFailure = 'invalid_location' | 'spot_not_found' | 'too_far' | 'already_checked_in';
export type CheckInResult =
  | { ok: true; spotId: string; cityId: string; checkedInAt: string; starsEarned: number; xpEarned: number;
    medal: string | null; previousLevel: number; profile: Profile }
  | { ok: false; reason: CheckInFailure; distanceMeters?: number };

export type ProgressEvent = {
  id: number; occurredAt: string; kind: 'check_in' | 'medal' | 'level_up' | 'reset';
  spotId: string | null; cityId: string | null; medal: string | null; xpDelta: number; starsDelta: number;
  before: { level: number; xp: number; stars: number }; after: { level: number; xp: number; stars: number };
};

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

function isProfile(value: unknown): value is Profile {
  return isRecord(value) && typeof value.name === 'string' && isNumber(value.level) && isNumber(value.xp)
    && isNumber(value.targetXp) && value.targetXp > 0 && isNumber(value.stars);
}

function isVisit(value: unknown): value is VisitedSpot {
  return isRecord(value) && typeof value.spotId === 'string' && typeof value.cityId === 'string'
    && typeof value.checkedInAt === 'string';
}

const failures: CheckInFailure[] = ['invalid_location', 'spot_not_found', 'too_far', 'already_checked_in'];

export function createApi(baseUrl = process.env.EXPO_PUBLIC_API_URL, request = fetch) {
  const origin = baseUrl?.trim().replace(/\/+$/, '');

  async function call(method: string, path: string, token?: string, body?: object, signal?: AbortSignal) {
    if (!origin) throw new Error('Configure EXPO_PUBLIC_API_URL para acessar a API do Travel Rats.');
    return request(origin + path, {
      method, signal,
      headers: {
        Accept: 'application/json',
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: 'Bearer ' + token }),
      },
      body: body ? JSON.stringify(body) : undefined,
    }).catch(() => { throw new ApiError(0, 'Não foi possível conectar à API.'); });
  }

  async function json(response: Response, path: string) {
    if (!response.ok) throw new ApiError(response.status, `${path}: HTTP ${response.status}`);
    return response.json() as Promise<unknown>;
  }

  return {
    async health(signal?: AbortSignal) {
      const body = await json(await call('GET', '/health', undefined, undefined, signal), '/health');
      if (!isRecord(body) || body.status !== 'ok') throw new Error('Resposta inválida de /health');
      return { status: 'ok' } as const;
    },

    /** Profile and check-ins of the signed-in player. */
    async me(token: string, signal?: AbortSignal): Promise<Me> {
      const body = await json(await call('GET', '/api/me', token, undefined, signal), '/api/me');
      if (!isRecord(body) || !isProfile(body.profile) || !Array.isArray(body.checkins) || !body.checkins.every(isVisit)) {
        throw new Error('Resposta inválida de /api/me');
      }
      const { name, level, xp, targetXp, stars } = body.profile;
      return {
        profile: { name, level, xp, targetXp, stars },
        checkins: body.checkins.map(({ spotId, cityId, checkedInAt }) => ({ spotId, cityId, checkedInAt })),
      };
    },

    /** The server validates the distance and computes every reward. */
    async checkIn(token: string, visit: { spotId: string; latitude: number; longitude: number; devRadiusMeters?: number }): Promise<CheckInResult> {
      const response = await call('POST', '/api/checkins', token, visit);
      const body: unknown = await response.json().catch(() => null);
      if (response.status === 201 && isRecord(body) && body.ok === true && isProfile(body.profile)
        && typeof body.checkedInAt === 'string') {
        return body as CheckInResult;
      }
      if (isRecord(body) && body.ok === false && failures.includes(body.reason as CheckInFailure)) {
        return { ok: false, reason: body.reason as CheckInFailure,
          ...(isNumber(body.distanceMeters) && { distanceMeters: body.distanceMeters }) };
      }
      throw new ApiError(response.status, `/api/checkins: HTTP ${response.status}`);
    },

    /** Audit log of XP, stars and level changes, newest first. */
    async history(token: string, limit = 50): Promise<ProgressEvent[]> {
      const body = await json(await call('GET', `/api/me/history?limit=${limit}`, token), '/api/me/history');
      if (!isRecord(body) || !Array.isArray(body.events)) throw new Error('Resposta inválida de /api/me/history');
      return body.events as ProgressEvent[];
    },

    /** Development only: clears the signed-in player's check-ins and rewards. */
    async resetProgress(token: string) {
      const response = await call('DELETE', '/api/me/progress', token);
      if (response.status !== 204) throw new ApiError(response.status, `/api/me/progress: HTTP ${response.status}`);
    },
  };
}

import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, View } from 'react-native';
import { destinations as initialDestinations, spotId, type Destination } from '../../demo/destinations';
import { CHECK_IN_XP, visitReward } from '../itinerary/progression';
import { player, mockUserLocation } from '../../demo/travel';
import { passportCountries } from '../passport/demo';
import { CHECK_IN_RADIUS_METERS, radiusLabel, registerVisit } from '../itinerary/proximity';
import { catalog, acquire, equip, initialWardrobe, TravelProgress, Wardrobe } from './catalog';
import { Auth } from '../../lib/AuthGate';
import { createApi, type CheckInResult, type Me } from '../../lib/api';
import { colors } from '../../design-system/tokens';
import { LoadingOverlay } from '../../design-system/LoadingOverlay';

export const CHECK_IN_POINTS = 100;

/** `account`: progress saved in Supabase through the API. `demo`: local fixtures for the simulator. */
export type DataSource = 'account' | 'demo';
export type CheckInOutcome = { ok: true } | { ok: false; message: string };

type Session = {
  source: DataSource; cityId: string; location: typeof mockUserLocation; player: typeof player;
  wardrobe: Wardrobe; destinations: Destination[];
};
export type Simulation =
  | { type: 'location'; cityId: string; spot: string; far: boolean }
  | { type: 'visits'; count: number; spot: string }
  | { type: 'unlock'; id: string }
  | { type: 'xp' | 'stars' | 'almost' | 'reset' }
  | { type: 'clear' };
type Demo = Session & {
  radius: number;
  setRadius: (meters: number) => void;
  activeCity: Destination;
  simulate: (action: Simulation) => void;
  demoTravel: TravelProgress;
  countries: typeof passportCountries;
  checkIn: (cityId: string, name: string) => Promise<CheckInOutcome>;
  acquireItem: (id: string) => void;
  equipItem: (id: string) => void;
  switchSource: (next: DataSource) => Promise<boolean>;
  /** True while a request to the API is running. */
  busy: boolean;
  resetAccount: () => Promise<boolean>;
};
const Context = createContext<Demo | null>(null);
const api = createApi();

// Simulator actions that only make sense with local fixtures; the server owns account progress.
const demoOnly = new Set<Simulation['type']>(['visits', 'xp', 'stars', 'almost', 'clear', 'reset']);

function travelProgress(destinations: Destination[]): TravelProgress {
  const progress: TravelProgress = {};
  for (const city of destinations) {
    progress['city:' + city.name] = { visited: city.visited, completed: city.visitedCount, total: city.spots.length };
    const country = progress['country:' + city.country] ??= { visited: false, completed: 0, total: 0 };
    country.visited ||= city.visited;
    country.total++;
    if (city.visitedCount === city.spots.length) country.completed++;
  }
  return progress;
}

const initial: Session = {
  source: 'demo', cityId: 'lisboa', location: mockUserLocation, player, wardrobe: initialWardrobe, destinations: initialDestinations,
};

/** Rebuilds the session from the server: the catalog stays local, visits and rewards come from the account. */
function fromAccount(me: Me, current: Session): Session {
  const visits = new Map(me.checkins.map(visit => [visit.spotId, visit.checkedInAt]));
  const destinations = initialDestinations.map(city => {
    const spots = city.spots.map(spot => {
      const checkedInAt = visits.get(spotId(city.id, spot.name));
      return { ...spot, done: !!checkedInAt, checkedInAt };
    });
    const places = spots.filter(spot => spot.done).map(spot => spot.name);
    return { ...city, spots, places, visited: places.length > 0, visitedCount: places.length,
      stamps: city.stamps.map(stamp => ({ ...stamp, progress: stamp.kind === 'tour' ? places.length : 0 })) };
  });
  const { name, level, xp, targetXp, stars } = me.profile;
  return {
    source: 'account', cityId: current.cityId, location: current.location, player: { name, level, xp, targetXp },
    wardrobe: { ...initialWardrobe, balance: stars },
    destinations,
  };
}

function applyCheckIn(current: Session, cityId: string, name: string, result: Extract<CheckInResult, { ok: true }>): Session {
  const { name: playerName, level, xp, targetXp } = result.profile;
  return {
    ...current,
    player: { name: playerName, level, xp, targetXp },
    // Shop purchases are still local, so add the reward instead of replacing the balance.
    wardrobe: { ...current.wardrobe, balance: current.wardrobe.balance + result.starsEarned },
    destinations: current.destinations.map(city => {
      if (city.id !== cityId) return city;
      const spots = city.spots.map(spot => spot.name === name ? { ...spot, done: true, checkedInAt: result.checkedInAt } : spot);
      const visitedCount = spots.filter(spot => spot.done).length;
      return { ...city, spots, visitedCount, visited: true, places: [...city.places.filter(place => place !== name), name],
        stamps: city.stamps.map(stamp => stamp.kind === 'tour' ? { ...stamp, progress: visitedCount } : stamp) };
    }),
  };
}

function grant(current: Session, xp: number, stars: number) {
  const total = current.player.xp + xp;
  const level = current.player.level + Math.floor(total / current.player.targetXp);
  return {
    ...current,
    player: { ...current.player, level, xp: total % current.player.targetXp },
    wardrobe: { ...current.wardrobe, balance: current.wardrobe.balance + stars },
  };
}

function simulateState(current: Session, action: Simulation, now: string, radius: number): Session {
  switch (action.type) {
    case 'reset': return initial;
    case 'xp': return grant(current, 100, 0);
    case 'stars': return grant(current, 0, 500);
    case 'almost': return { ...current, player: { ...current.player, xp: current.player.targetXp - CHECK_IN_XP } };
    case 'unlock': {
      const owned = current.wardrobe.owned;
      if (owned.includes(action.id) || !catalog.some(item => item.id === action.id)) return current;
      return { ...current, wardrobe: { ...current.wardrobe, owned: [...owned, action.id] } };
    }
    case 'location': {
      const city = current.destinations.find(c => c.id === action.cityId);
      const spot = city?.spots.find(s => s.name === action.spot);
      if (!city || !spot) return current;
      const location = { ...spot.coordinates };
      if (action.far) location.latitude = Math.max(...city.spots.map(s => s.coordinates.latitude)) + (radius + 200) / 110000;
      return { ...current, cityId: city.id, location };
    }
    case 'visits':
    case 'clear':
      return { ...current, destinations: current.destinations.map(city => {
        if (action.type === 'visits' && city.id !== current.cityId) return city;
        const count = action.type === 'clear' ? 0 : action.count;
        const ordered = city.spots.filter(s => action.type === 'clear' || s.name !== action.spot)
          .sort((a, b) => Number(b.done) - Number(a.done));
        const places = count === city.spots.length ? city.spots.map(s => s.name) : ordered.slice(0, count).map(s => s.name);
        const spots = city.spots.map(s => {
          const done = places.includes(s.name);
          return { ...s, done, checkedInAt: done ? s.checkedInAt ?? now : undefined };
        });
        return { ...city, spots, places, visited: count > 0, visitedCount: count,
          stamps: city.stamps.map(s => ({ ...s, progress: s.kind === 'tour' ? count : Math.min(s.progress, count) })) };
      }) };
  }
}

function failureMessage(radius: number, result: Extract<CheckInResult, { ok: false }>) {
  switch (result.reason) {
    case 'too_far': return `Você está a ${Math.round(result.distanceMeters ?? 0)} m. Chegue ${radiusLabel(radius)}.`;
    case 'already_checked_in': return 'Você já fez check-in neste lugar.';
    case 'spot_not_found': return 'Este lugar ainda não existe no servidor.';
    default: return 'Localização inválida. Tente novamente.';
  }
}

export function WardrobeProvider({ children }: { children: ReactNode }) {
  const { accessToken } = useContext(Auth);
  const token = useRef(accessToken);
  token.current = accessToken;
  const [session, setSession] = useState<Session>(initial);
  const [loading, setLoading] = useState(true);
  const latest = useRef(session);
  latest.current = session;
  const [radius, setRadius] = useState(CHECK_IN_RADIUS_METERS);
  const [pending, setPending] = useState(0);

  /** Counts running requests so the app can show a loading overlay. */
  const track = useCallback(async <T,>(request: Promise<T>): Promise<T> => {
    setPending(count => count + 1);
    try {
      return await request;
    } finally {
      setPending(count => count - 1);
    }
  }, []);

  const loadAccount = useCallback(async () => {
    try {
      const me = await track(api.me(token.current));
      setSession(current => fromAccount(me, current));
      return true;
    } catch {
      return false;
    }
  }, [track]);

  useEffect(() => {
    let active = true;
    void loadAccount().then(ok => {
      if (!active) return;
      if (!ok) Alert.alert('Sem conexão com a API', 'Mostrando dados de demonstração. Seu progresso não será salvo.');
      setLoading(false);
    });
    return () => { active = false; };
  }, [loadAccount]);

  function simulate(action: Simulation) {
    if (!__DEV__ || (latest.current.source === 'account' && demoOnly.has(action.type))) return;
    const now = new Date().toISOString();
    if (action.type === 'reset') setRadius(CHECK_IN_RADIUS_METERS);
    setSession(current => simulateState(current, action, now, radius));
  }

  async function checkIn(cityId: string, name: string): Promise<CheckInOutcome> {
    const current = latest.current;
    if (current.source === 'demo') {
      const now = new Date().toISOString();
      setSession(state => {
        const city = state.destinations.find(item => item.id === cityId);
        if (!city) return state;
        const spots = registerVisit(city.spots, name, state.location, now, radius);
        if (spots === city.spots) return state;
        const visitedCount = city.visitedCount + 1;
        const updated = {
          ...city, spots, visitedCount, visited: true, places: [...city.places, name],
          stamps: city.stamps.map(stamp => stamp.kind === 'tour' ? { ...stamp, progress: visitedCount } : stamp),
        };
        const { xp } = visitReward(visitedCount, spots.length);
        return { ...grant(state, xp, CHECK_IN_POINTS),
          destinations: state.destinations.map(item => item === city ? updated : item) };
      });
      return { ok: true };
    }
    try {
      const { latitude, longitude } = current.location;
      const result = await track(api.checkIn(token.current, { spotId: spotId(cityId, name), latitude, longitude,
        devRadiusMeters: __DEV__ && radius !== CHECK_IN_RADIUS_METERS ? radius : undefined,
      }));
      if (result.ok) {
        setSession(state => applyCheckIn(state, cityId, name, result));
        return { ok: true };
      }
      if (result.reason === 'already_checked_in') void loadAccount();
      return { ok: false, message: failureMessage(radius, result) };
    } catch {
      return { ok: false, message: 'Não foi possível conectar à API. Tente novamente.' };
    }
  }

  async function switchSource(next: DataSource) {
    if (next === 'demo') {
      setSession(initial);
      return true;
    }
    return loadAccount();
  }

  async function resetAccount() {
    try {
      await track(api.resetProgress(token.current));
      return await loadAccount();
    } catch {
      return false;
    }
  }

  if (loading) {
    return <View style={{ flex: 1, backgroundColor: colors.canvas, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator size="large" color={colors.violet} accessibilityLabel="Carregando seu progresso" />
    </View>;
  }

  const countries = passportCountries.map(country => ({
    ...country, cities: country.cities.map(city => session.destinations.find(item => item.id === city.id) ?? city),
  }));
  return <Context.Provider value={{
    ...session, radius, setRadius: meters => { if (__DEV__) setRadius(meters); }, simulate, activeCity: session.destinations.find(c => c.id === session.cityId)!, countries, checkIn,
    demoTravel: travelProgress(session.destinations), switchSource, resetAccount, busy: pending > 0,
    acquireItem: id => setSession(s => ({ ...s, wardrobe: acquire(s.wardrobe, id, travelProgress(s.destinations), s.player.level) })),
    equipItem: id => setSession(s => ({ ...s, wardrobe: equip(s.wardrobe, id) })),
  }}>
    <View style={{ flex: 1 }}>
      {children}
      <LoadingOverlay visible={pending > 0} />
    </View>
  </Context.Provider>;
}
export function useWardrobe() {
  const context = useContext(Context);
  if (!context) throw new Error('useWardrobe requires WardrobeProvider');
  return context;
}

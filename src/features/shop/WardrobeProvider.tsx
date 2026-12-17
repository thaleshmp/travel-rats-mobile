import { createContext, ReactNode, useContext, useState } from 'react';
import { destinations as initialDestinations, type Destination } from '../../demo/destinations';
import { CHECK_IN_XP, visitReward } from '../itinerary/progression';
import { player, mockUserLocation } from '../../demo/travel';
import { passportCountries } from '../passport/demo';
import { registerVisit } from '../itinerary/proximity';
import { catalog, acquire, equip, initialWardrobe, TravelProgress, Wardrobe } from './catalog';

export const CHECK_IN_POINTS = 100;

type Session = { cityId: string; location: typeof mockUserLocation; player: typeof player; wardrobe: Wardrobe; destinations: Destination[] };
export type Simulation =
  | { type: 'location'; cityId: string; spot: string; far: boolean }
  | { type: 'visits'; count: number; spot: string }
  | { type: 'unlock'; id: string }
  | { type: 'xp' | 'stars' | 'almost' | 'reset' }
  | { type: 'clear' };
type Demo = Session & {
  activeCity: Destination;
  simulate: (action: Simulation) => void;
  demoTravel: TravelProgress;
  countries: typeof passportCountries;
  checkIn: (cityId: string, name: string) => void;
  acquireItem: (id: string) => void;
  equipItem: (id: string) => void;
};
const Context = createContext<Demo | null>(null);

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

const initial: Session = { cityId: 'lisboa', location: mockUserLocation, player, wardrobe: initialWardrobe, destinations: initialDestinations };

function grant(current: Session, xp: number, stars: number) {
  const total = current.player.xp + xp;
  const level = current.player.level + Math.floor(total / current.player.targetXp);
  const rewards = catalog.filter(item => item.level && item.level <= level && !current.wardrobe.owned.includes(item.id));
  return {
    ...current,
    player: { ...current.player, level, xp: total % current.player.targetXp },
    wardrobe: { ...current.wardrobe, balance: current.wardrobe.balance + stars,
      owned: [...current.wardrobe.owned, ...rewards.map(item => item.id)] },
  };
}

function simulateState(current: Session, action: Simulation, now: string): Session {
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
      if (action.far) location.latitude = Math.max(...city.spots.map(s => s.coordinates.latitude)) + .005;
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

// A visit and its reward are one session-only update.
export function WardrobeProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(initial);
  function simulate(action: Simulation) {
    if (!__DEV__) return;
    const now = new Date().toISOString();
    setSession(current => simulateState(current, action, now));
  }
  function checkIn(cityId: string, name: string) {
    const now = new Date().toISOString();
    setSession(current => {
      const city = current.destinations.find(item => item.id === cityId);
      if (!city) return current;
      const spots = registerVisit(city.spots, name, current.location, now);
      if (spots === city.spots) return current;
      const visitedCount = city.visitedCount + 1;
      const updated = {
        ...city, spots, visitedCount, visited: true, places: [...city.places, name],
        stamps: city.stamps.map(stamp => stamp.kind === 'tour' ? { ...stamp, progress: visitedCount } : stamp),
      };
      const { xp } = visitReward(visitedCount, spots.length);
      return { ...grant(current, xp, CHECK_IN_POINTS),
        destinations: current.destinations.map(item => item === city ? updated : item) };
    });
  }
  const countries = passportCountries.map(country => ({
    ...country, cities: country.cities.map(city => session.destinations.find(item => item.id === city.id) ?? city),
  }));
  return <Context.Provider value={{
    ...session, simulate, activeCity: session.destinations.find(c => c.id === session.cityId)!, countries, checkIn, demoTravel: travelProgress(session.destinations),
    acquireItem: id => setSession(s => ({ ...s, wardrobe: acquire(s.wardrobe, id, travelProgress(s.destinations)) })),
    equipItem: id => setSession(s => ({ ...s, wardrobe: equip(s.wardrobe, id) })),
  }}>{children}</Context.Provider>;
}
export function useWardrobe() {
  const context = useContext(Context);
  if (!context) throw new Error('useWardrobe requires WardrobeProvider');
  return context;
}

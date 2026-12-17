import { createContext, ReactNode, useContext, useState } from 'react';
import { destinations as initialDestinations, type Destination } from '../../demo/destinations';
import { visitReward } from '../itinerary/progression';
import { player, mockUserLocation } from '../../demo/travel';
import { passportCountries } from '../passport/demo';
import { registerVisit } from '../itinerary/proximity';
import { catalog, acquire, equip, initialWardrobe, TravelProgress, Wardrobe } from './catalog';

export const CHECK_IN_POINTS = 100;

type Session = { player: typeof player; wardrobe: Wardrobe; destinations: Destination[] };
type Demo = Session & {
  demoTravel: TravelProgress;
  countries: typeof passportCountries;
  checkIn: (cityId: string, name: string) => void;
  acquireItem: (id: string) => void;
  equipItem: (id: string) => void;
};
const Context = createContext<Demo | null>(null);

function travelProgress(destinations: Destination[]): TravelProgress {
  const lisbon = destinations.find(city => city.id === 'lisboa')!;
  return {
    'city:Lisboa': { visited: lisbon.visited, completed: lisbon.visitedCount, total: lisbon.spots.length },
    'city:Paris': { visited: false, completed: 0, total: 12 },
    'country:Portugal': { visited: true, completed: 0, total: 4 },
  };
}

// A visit and its reward are one session-only update.
export function WardrobeProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>({ player, wardrobe: initialWardrobe, destinations: initialDestinations });
  function checkIn(cityId: string, name: string) {
    const now = new Date().toISOString();
    setSession(current => {
      const city = current.destinations.find(item => item.id === cityId);
      if (!city) return current;
      const spots = registerVisit(city.spots, name, mockUserLocation, now);
      if (spots === city.spots) return current;
      const visitedCount = city.visitedCount + 1;
      const updated = {
        ...city, spots, visitedCount, visited: true, places: [...city.places, name],
        stamps: city.stamps.map(stamp => stamp.kind === 'tour' ? { ...stamp, progress: visitedCount } : stamp),
      };
      const { xp } = visitReward(visitedCount, spots.length);
      const totalXp = current.player.xp + xp;
      const level = current.player.level + Math.floor(totalXp / current.player.targetXp);
      const rewards = catalog.filter(item => item.level && item.level > current.player.level && item.level <= level);
      return {
        player: { ...current.player, level, xp: totalXp % current.player.targetXp },
        destinations: current.destinations.map(item => item === city ? updated : item),
        wardrobe: { ...current.wardrobe, owned: [...current.wardrobe.owned, ...rewards.map(item => item.id)],
          balance: current.wardrobe.balance + CHECK_IN_POINTS },
      };
    });
  }
  const countries = passportCountries.map(country => ({
    ...country, cities: country.cities.map(city => session.destinations.find(item => item.id === city.id) ?? city),
  }));
  return <Context.Provider value={{
    ...session, countries, checkIn, demoTravel: travelProgress(session.destinations),
    acquireItem: id => setSession(s => ({ ...s, wardrobe: acquire(s.wardrobe, id, travelProgress(s.destinations)) })),
    equipItem: id => setSession(s => ({ ...s, wardrobe: equip(s.wardrobe, id) })),
  }}>{children}</Context.Provider>;
}
export function useWardrobe() {
  const context = useContext(Context);
  if (!context) throw new Error('useWardrobe requires WardrobeProvider');
  return context;
}

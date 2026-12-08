import type { PassportCity, Stamp } from './demo';

export type BadgeState = 'earned' | 'in-progress' | 'not-started';
export type BadgeEntry = { id: string; city: string; stamp: Stamp; state: BadgeState };

export function badgeState(stamp: Stamp): BadgeState {
  if (stamp.progress >= stamp.target) return 'earned';
  return stamp.progress > 0 ? 'in-progress' : 'not-started';
}

/** Flattens a country's cities into one ordered collection without changing the source data. */
export function badgeEntries(cities: Pick<PassportCity, 'id' | 'name' | 'stamps'>[]): BadgeEntry[] {
  return cities.flatMap(city => city.stamps.map(stamp => ({
    id: `${city.id}:${stamp.kind}`,
    city: city.name,
    stamp,
    state: badgeState(stamp),
  })));
}

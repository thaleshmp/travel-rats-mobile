// Shape used only by local preview fixtures; the Supabase schema/types remain the source of truth for live spots.
export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type DemoSpot = {
  name: string;
  detail: string;
  coordinates: Coordinates;
  done: boolean;
  checkedInAt?: string;
};

import { useLocalSearchParams } from 'expo-router';

import ItineraryScreen from '../src/features/itinerary/ItineraryScreen';

export default function ItineraryV2Screen() {
  const { city } = useLocalSearchParams<{ city?: string }>();

  return <ItineraryScreen version="trail" cityId={city} />;
}

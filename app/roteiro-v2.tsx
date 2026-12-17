import { useLocalSearchParams } from 'expo-router';
import { destinations } from '../src/demo/destinations';
import ItineraryScreen from '../src/features/itinerary/ItineraryScreen';

export default function ItineraryV2Screen() {
  const { city } = useLocalSearchParams<{ city?: string }>();
  const destination = destinations.find(item => item.id === city);
  return <ItineraryScreen version="trail" destination={destination} />;
}

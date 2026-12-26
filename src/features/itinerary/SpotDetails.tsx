import { SpotGallery } from './SpotGallery';
import { useRef, useState } from 'react';
import { CheckInReward } from './CheckInReward';
import { CHECK_IN_POINTS, useWardrobe } from '../shop/WardrobeProvider';
import { Alert, Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Label, Tactile } from '../../design-system/components';
import { Icon } from '../../design-system/Icon';
import { colors, fonts, radius, space, tones } from '../../design-system/tokens';
import { LoadingOverlay } from '../../design-system/LoadingOverlay';

import type { DemoSpot } from '../../types/spot';
import { canCheckIn, radiusLabel, distanceInMeters, formatDistance } from './proximity';

const checkInDate = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Lisbon',
});

type Props = { cityId: string; spot: DemoSpot; city: string; country: string; flag: string; close: () => void };

export function SpotDetails({ cityId, spot, city, country, flag, close }: Props) {
  const { checkIn, destinations, location, activeCity, source, radius, demoTravel } = useWardrobe();
  const [pending, setPending] = useState(false);
  const beforeVisit = useRef(demoTravel);
  const busy = useRef(false);
  const [error, setError] = useState('');
  const alreadyVisited = useRef(spot.done).current;
  const destination = destinations.find(item => item.id === cityId);
  const { bottom } = useSafeAreaInsets();
  const distanceMeters = distanceInMeters(location, spot.coordinates);
  const visitDate = spot.done && spot.checkedInAt ? checkInDate.format(new Date(spot.checkedInAt)) : null;
  const ready = canCheckIn({ done: spot.done, distanceMeters }, radius);
  const tone = spot.done ? tones.green : ready ? tones.violet : tones.peach;
  const status = spot.done ? 'Carimbo conquistado' : ready ? 'Você chegou!' : 'Fora do raio de check-in';

  async function register() {
    if (busy.current) return;
    beforeVisit.current = demoTravel;
    busy.current = true;
    setPending(true);
    setError('');
    const outcome = await checkIn(cityId, spot.name);
    busy.current = false;
    setPending(false);
    if (!outcome.ok) setError(outcome.message);
  }

  async function openMap() {
    const query = encodeURIComponent([spot.name, city, country].join(', '));
    const url = Platform.OS === 'ios' ? 'https://maps.apple.com/?q=' : 'https://www.google.com/maps/search/?api=1&query=';
    try {
      await Linking.openURL(url + query);
    } catch {
      Alert.alert('Não foi possível abrir o mapa', 'Procure por ' + spot.name + ' em ' + city + '.');
    }
  }

  return <Modal transparent animationType="fade" onRequestClose={close}>
    {!alreadyVisited && spot.done && destination ? (
      <CheckInReward beforeVisit={beforeVisit.current} destination={destination} name={spot.name} close={close} />
    ) : <View style={styles.overlay}>
      <Pressable style={StyleSheet.absoluteFill} onPress={close} accessible={false} />
      <View accessibilityViewIsModal style={[styles.sheet, { paddingBottom: Math.max(bottom, space.lg) }]}>
        <View style={styles.header}>
          <Label variant="eyebrow" style={styles.location}>{flag}  {city.toUpperCase()} · {country.toUpperCase()}</Label>
          <Tactile accessibilityLabel="Fechar detalhes" onPress={close} style={styles.close}>
            <Icon name="close" size={18} />
          </Tactile>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={{ gap: space.xs }}>
            <Label accessibilityRole="header" variant="title">{spot.name}</Label>
            <Label style={styles.muted}>{spot.detail}</Label>
          </View>
          <SpotGallery key={cityId + spot.name} name={spot.name} />
          <View style={styles.chips}>
            <View style={[styles.chip, { backgroundColor: colors.lavender }]}>
              <Icon name="pin" size={17} color={colors.violetDark} />
              <Label variant="small" style={[styles.bold, { color: colors.violetDark }]}>{formatDistance(distanceMeters)}</Label>
            </View>
            <View style={[styles.chip, { backgroundColor: colors.gold }]}>
              <Icon name="star" size={16} color={colors.goldInk} />
              <Label variant="small" style={[styles.bold, { color: colors.goldInk }]}
                accessibilityLabel={CHECK_IN_POINTS + (spot.done ? ' pontos ganhos' : ' pontos disponíveis')}>
                {spot.done ? CHECK_IN_POINTS : '+' + CHECK_IN_POINTS}
              </Label>
            </View>
            {visitDate && <View style={[styles.chip, { backgroundColor: colors.green }]}>
              <Icon name="check" size={16} color={colors.greenInk} />
              <Label variant="small" style={[styles.bold, { color: colors.greenInk }]}
                accessibilityLabel={`Check-in em ${visitDate}`}>{visitDate}</Label>
            </View>}
          </View>
          <View style={[styles.ticket, { backgroundColor: tone.fill, borderColor: tone.edge }]}>
            <View style={styles.header}>
              <Icon name={spot.done ? 'passport' : ready ? 'pin-check' : 'route'} color={tone.ink} size={26} />
              <Label style={[styles.bold, { color: tone.ink, flex: 1 }]}>{status}</Label>
            </View>
            {!spot.done && <Label variant="small">{ready
              ? `Registre sua visita para ganhar um carimbo e ${CHECK_IN_POINTS} pontos${source === 'demo' ? ' nesta sessão de demonstração' : ''}.`
              : `Para ganhar o carimbo, fique ${radiusLabel(radius)} deste lugar.`}</Label>}
          </View>
          {!!error && <Label accessibilityLiveRegion="polite" style={[styles.bold, { color: colors.redInk }]}>{error}</Label>}
          <Label variant="small" style={styles.muted}>Distância em linha reta a partir da localização simulada em {activeCity.name}.</Label>
        </ScrollView>
        {ready && <Button onPress={register} icon="pin-check">Fazer check-in</Button>}
        <Button secondary={ready} onPress={openMap} icon="route">Abrir no mapa</Button>
      </View>
      <LoadingOverlay visible={pending} label="Registrando check-in…" />
    </View>}
  </Modal>;
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: '#302C4266' },
  sheet: { width: '100%', maxWidth: 480, maxHeight: '90%', borderTopLeftRadius: 32, borderTopRightRadius: 32,
    backgroundColor: colors.canvas, paddingHorizontal: space.xl, paddingTop: space.lg, gap: space.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  location: { flex: 1, color: colors.violetDark },
  close: { width: 44, height: 44, backgroundColor: colors.surface, borderColor: colors.line },
  content: { gap: space.lg, paddingBottom: space.sm },
  muted: { color: colors.muted },
  bold: { fontFamily: fonts.bold },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: radius.pill, paddingVertical: space.sm, paddingHorizontal: space.sm },
  ticket: { borderWidth: 1.5, borderBottomWidth: 4, padding: space.lg, borderRadius: radius.md, gap: space.sm },
});

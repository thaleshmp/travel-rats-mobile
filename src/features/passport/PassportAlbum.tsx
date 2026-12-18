import { ContinentBadges } from './ContinentBadges';
import { useCallback, useEffect, useRef, useState } from 'react';
import Svg, { Path } from 'react-native-svg';
import { TurningLeaf } from './TurningLeaf';
import { SensorType, useAnimatedReaction, useAnimatedSensor, useReducedMotion } from 'react-native-reanimated';
import { Animated, BackHandler, Easing, PanResponder, Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { useIsFocused, useFocusEffect, useRouter } from 'expo-router';
import { Label } from '../../design-system/components';
import { Icon } from '../../design-system/Icon';
import { colors, fonts } from '../../design-system/tokens';
import { useWardrobe } from '../shop/WardrobeProvider';
import { BadgeMedallion } from './BadgeMedallion';
import { isEarned, type Stamp } from './demo';

function RotateHint() {
  const reduced = useReducedMotion();
  const turn = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(400),
      Animated.timing(turn, { toValue: 1, duration: 950, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
      Animated.delay(950),
      Animated.timing(turn, { toValue: 0, duration: 450, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [reduced, turn]);

  return <View style={s.hint} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Animated.View style={{ position: 'absolute',
      opacity: turn.interpolate({ inputRange: [0, .45, 1], outputRange: [.65, 1, .8] }),
      transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['-12deg', '12deg'] }) }] }}>
      <Svg width={136} height={136} viewBox="0 0 136 136">
        <Path d="M81 13 Q116 20 123 55 M111 48 L123 55 L130 42 M55 123 Q20 116 13 81 M25 88 L13 81 L6 94"
          fill="none" stroke={colors.gold} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Animated.View>
    <Animated.View style={[s.phone, { transform: [{ rotate: turn.interpolate({
      inputRange: [0, 1], outputRange: ['0deg', '90deg'],
    }) }] }]}>
      <View style={s.speaker} />
      <Icon name="passport" size={25} color={colors.gold} />
    </Animated.View>
  </View>;
}

// Rotate only the book. The native stack and the Home underneath stay in portrait.
function BookSensor({ change }: { change: (value: number) => void }) {
  const gravity = useAnimatedSensor(SensorType.GRAVITY, { interval: 120 });
  useAnimatedReaction(() => {
    const { x, y } = gravity.sensor.value;
    if (Math.abs(x) > 5 && Math.abs(x) > Math.abs(y) * 1.25) return x > 0 ? -1 : 1;
    if (Math.abs(y) > 5 && Math.abs(y) > Math.abs(x) * 1.25) return 0;
    return null;
  }, (value, previous) => {
    if (value !== null && value !== previous) scheduleOnRN(change, value);
  });
  return null;
}

export default function PassportAlbum() {
  const router = useRouter();
  const { countries: catalog } = useWardrobe();
  const countries = catalog.map(country => ({
    ...country, cities: country.cities.filter(city => city.places.length > 0),
  })).filter(country => country.cities.length > 0);
  const list = () => router.push('/passaporte/lista');
  const { width, height } = useWindowDimensions();
  const focused = useIsFocused();
  const [orientation, setOrientation] = useState(0);
  const rotation = width > height ? 0 : orientation;
  const horizontal = width > height || rotation !== 0;
  const [page, setPage] = useState(0);
  const [frame, setFrame] = useState({ width: 0, height: 0 });
  const [detail, setDetail] = useState<{ city: string; stamp: Stamp } | null>(null);
  const [direction, setDirection] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;
  const reduced = useReducedMotion();
  const tilt = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) {
      tilt.setValue(rotation);
      return;
    }
    const transition = Animated.timing(tilt, {
      toValue: rotation, duration: 380, easing: Easing.inOut(Easing.cubic), useNativeDriver: true,
    });
    transition.start();
    return () => transition.stop();
  }, [rotation, reduced, tilt]);
  const country = countries[page];
  const stamps = country?.cities.flatMap(city => city.stamps) ?? [];
  const size = Math.max(40, Math.min(98, (frame.width - 92) / 8, (frame.height - 98) / 2));
  const insets = useSafeAreaInsets();
  const exit = () => router.canGoBack() ? router.back() : router.replace('/');
  const turn = useCallback((delta: number) => {
    if (direction || !countries[page + delta]) return;
    if (reduced) return setPage(page + delta);
    progress.setValue(0);
    setDirection(delta);
  }, [countries.length, direction, page, progress, reduced]);
  useFocusEffect(useCallback(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!horizontal) return false;
      if (detail) setDetail(null);
      else if (direction) return true;
      else if (page > 0) turn(-1);
      else return false;
      return true;
    });
    return () => back.remove();
  }, [detail, direction, horizontal, page, turn]));
  useEffect(() => {
    if (!direction) return;
    const animation = Animated.timing(progress, {
      toValue: 1, duration: 720, easing: Easing.inOut(Easing.sin), useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished) {
        setPage(current => current + direction);
        setDirection(0);
      }
    });
    return () => animation.stop();
  }, [direction, progress]);
  // PanResponder reports screen coordinates even when the book is rotated.
  const swipe = PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, g) => {
      const along = Math.abs(rotation ? g.dy : g.dx);
      return !direction && along > 12 && along > 1.6 * Math.abs(rotation ? g.dx : g.dy);
    },
    onPanResponderRelease: (_, g) => {
      const distance = rotation ? rotation * g.dy : g.dx;
      if (Math.abs(distance) > 32 || Math.abs(rotation ? g.vy : g.vx) > .4) turn(distance < 0 ? 1 : -1);
    },
  });
  function leaf(index: number, side: number) {
    const entry = countries[index];
    const city = entry.cities[side];
    if (!city) return <View key={entry.id + '-blank'} style={[s.paper, s.right]} />;
    return <View key={city.id + side} style={[s.paper, side === 1 && s.right]}>
            <ScrollView scrollEnabled={!direction}
              contentContainerStyle={s.leaf} showsVerticalScrollIndicator={false}>
              <View style={s.title}>
                <Label variant="heading" style={s.ink}>{city.name}</Label>
                <Label variant="small" style={s.ink}>{city.places.length === 1 ? '1 lugar' : city.places.length + ' lugares'}</Label>
              </View>
              <View style={s.grid}>
                {city.stamps.map(stamp => <Pressable key={stamp.kind} accessibilityRole="button"
                  accessibilityLabel={city.name + ', ' + stamp.name + ', ' + stamp.progress + ' de ' + stamp.target}
                  onPress={() => setDetail({ city: city.name, stamp })} style={[s.slot, { height: size + 12 }]}>
                  <BadgeMedallion stamp={stamp} size={size} />
                </Pressable>)}
              </View>
            </ScrollView>
            <Label variant="small" style={s.folio}>Página {index * 2 + side + 1}/{countries.length * 2}</Label>
          </View>;
  }
  return <SafeAreaView style={{ flex: 1, backgroundColor: '#302343', alignItems: 'center', justifyContent: 'center' }}>
    {focused && Platform.OS !== 'web' && <BookSensor change={setOrientation} />}
    <Animated.View style={[s.screen, rotation ? {
      width: height - insets.top - insets.bottom, height: width - insets.left - insets.right,
    } : { width: '100%', height: '100%' }, {
      transform: [
        { rotate: tilt.interpolate({ inputRange: [-1, 1], outputRange: ['-90deg', '90deg'] }) },
        { scale: tilt.interpolate({ inputRange: [-1, -.5, 0, .5, 1], outputRange: [1, .84, 1, .84, 1] }) },
      ],
    }]}>
    {!country || !horizontal ? <>
      <View style={[s.bar, { width: '100%', maxWidth: 450, alignSelf: 'center', marginTop: 6 }]}>
        <Pressable accessibilityLabel="Voltar" onPress={exit} style={s.control}>
          <View style={s.reverse}><Icon name="arrow" color={colors.gold} size={22} /></View>
        </Pressable>
        <Label variant="heading" style={s.light}>Meu passaporte</Label>
        <Pressable accessibilityLabel="Ver em lista" onPress={list} style={s.control}><Label style={s.gold}>Lista</Label></Pressable>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.prompt}>
      <ContinentBadges countries={catalog} />
      {country ? <>
        <View style={{ flexDirection: 'row', alignItems: 'center', maxWidth: 340 }}>
          {focused && <View style={{ width: 84, height: 84, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ transform: [{ scale: .58 }] }}><RotateHint /></View>
          </View>}
          <Label style={[s.light, { flexShrink: 1 }]}>Vire o celular de lado para folhear suas viagens.</Label>
        </View>
        <Pressable accessibilityRole="button" onPress={() => setOrientation(1)} style={s.primary}>
          <Label style={s.bold}>Abrir na horizontal</Label>
        </Pressable>
      </> : <Label style={s.light}>Faça um check-in para abrir a primeira página do passaporte.</Label>}
      </ScrollView>
    </> : <>
      <View style={s.bar}>
        <Pressable accessibilityLabel="Voltar" onPress={exit} style={s.control}>
          <View style={s.reverse}><Icon name="arrow" color={colors.gold} size={22} /></View>
        </Pressable>
        <Label variant="heading" style={s.light}>{country.flag}  {country.name}</Label>
        <Label variant="small" style={s.gold}>{stamps.filter(isEarned).length}/{stamps.length} carimbos</Label>
        <Pressable onPress={list} style={s.control}><Label style={s.gold}>Lista</Label></Pressable>
      </View>
      <View style={s.binding} onLayout={e => setFrame(e.nativeEvent.layout)} {...swipe.panHandlers}>
        {frame.width > 0 && <>
          <View style={[s.spread, { flex: 1 }]} pointerEvents={direction ? 'none' : 'auto'}>
            {leaf(direction < 0 ? page - 1 : page, 0)}
            {leaf(direction > 0 ? page + 1 : page, 1)}
          </View>
          {direction !== 0 && <TurningLeaf direction={direction} width={frame.width / 2} progress={progress}
            front={leaf(page, direction > 0 ? 1 : 0)}
            back={leaf(page + direction, direction > 0 ? 0 : 1)} />}
        </>}
      </View>
      {countries.length > 1 && <View style={s.bar}>
        <Pressable accessibilityLabel="País anterior" disabled={!page} style={[s.control, s.reverse, !page && s.dim]} onPress={() => turn(-1)}>
          <Icon name="chevron" color={colors.gold} size={23} />
        </Pressable>
        <Label variant="small" style={s.light}>Deslize para virar a página</Label>
        <Pressable accessibilityLabel="Próximo país" disabled={page === countries.length - 1} style={[s.control, page === countries.length - 1 && s.dim]} onPress={() => turn(1)}>
          <Icon name="chevron" color={colors.gold} size={23} />
        </Pressable>
      </View>}
      {detail && <View accessibilityViewIsModal style={s.overlay}>
        <Pressable accessibilityLabel="Fechar" style={StyleSheet.absoluteFill} onPress={() => setDetail(null)} />
        <ScrollView style={s.detail} contentContainerStyle={s.content}>
          <BadgeMedallion stamp={detail.stamp} size={78} />
          <Label variant="heading" style={s.ink}>{detail.stamp.name}</Label>
          <Label style={s.bold}>{detail.city} · {isEarned(detail.stamp) ? 'Conquistado' : detail.stamp.progress + '/' + detail.stamp.target}</Label>
          <Label style={s.ink}>{detail.stamp.rule}</Label>
          <Pressable style={s.primary} onPress={() => setDetail(null)}><Label style={s.bold}>Voltar ao álbum</Label></Pressable>
        </ScrollView>
      </View>}
    </>}
    </Animated.View>
  </SafeAreaView>;
}

const s = StyleSheet.create({
  screen: { flexShrink: 0, backgroundColor: '#302343', paddingHorizontal: 10 },
  prompt: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 10, gap: 10 },
  hint: { width: 136, height: 136, alignItems: 'center', justifyContent: 'center' },
  phone: { width: 46, height: 80, borderRadius: 11, borderWidth: 3, borderColor: colors.canvas,
    backgroundColor: '#59427C', alignItems: 'center', justifyContent: 'center' },
  speaker: { position: 'absolute', top: 5, width: 14, height: 3, borderRadius: 2, backgroundColor: colors.canvas },
  light: { color: colors.canvas, textAlign: 'center' },
  gold: { color: colors.gold, fontFamily: fonts.bold },
  bold: { color: colors.violetDark, fontFamily: fonts.bold },
  primary: { backgroundColor: colors.gold, paddingVertical: 11, paddingHorizontal: 22, borderRadius: 24, marginTop: 6 },
  control: { minWidth: 46, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  reverse: { transform: [{ rotate: '180deg' }] },
  dim: { opacity: .25 },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8 },
  binding: { flex: 1, borderRadius: 16, overflow: 'hidden', backgroundColor: '#BD9B64' },
  spread: { flexDirection: 'row', paddingBottom: 4, gap: 2 },
  paper: { flex: 1, backgroundColor: '#FFFAEC', borderRadius: 12, borderRightWidth: 5, borderColor: '#E7D9BE' },
  right: { borderRightWidth: 0, borderLeftWidth: 5 },
  leaf: { flexGrow: 1, justifyContent: 'space-evenly', paddingHorizontal: 10, paddingVertical: 5 },
  title: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8, borderBottomWidth: 1, borderColor: '#E1D2B6' },
  ink: { color: '#584336', textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  slot: { width: '25%', justifyContent: 'center', alignItems: 'center' },
  folio: { color: '#584336', textAlign: 'center', fontFamily: fonts.bold, paddingBottom: 5 },
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: '#1C122CBF', justifyContent: 'center', alignItems: 'center' },
  detail: { flexGrow: 0, width: '75%', maxWidth: 420, maxHeight: '90%', borderRadius: 22, backgroundColor: '#FFFAEC' },
  content: { alignItems: 'center', padding: 16, gap: 5 },
});

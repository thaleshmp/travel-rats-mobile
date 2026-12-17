import { DevPanel } from './DevPanel';
import { AvatarScene } from '../../components/illustrations/Backdrop';
import { SpotDetails } from '../itinerary/SpotDetails';
import { canCheckIn, CHECK_IN_RADIUS_METERS, orderByProximity } from '../itinerary/proximity';
import { useContext, useRef } from 'react';
import { Auth } from '../../lib/AuthGate';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse } from 'react-native-svg';
import { AnimatedTraveler } from '../../components/illustrations/AnimatedTraveler';
import { Traveler } from '../../components/illustrations/Traveler';
import { Button, Label, OrbitButton, Progress, Surface, Tactile } from '../../design-system/components';
import { Icon } from '../../design-system/Icon';
import { colors, fonts, radius, space } from '../../design-system/tokens';
import { appearance } from '../shop/catalog';
import { useWardrobe } from '../shop/WardrobeProvider';

import { Lisbon } from '../../components/illustrations/Lisbon';
import { BadgeProgress, badges } from '../itinerary/BadgeProgress';
import { hasVisited, isEarned } from '../passport/demo';

type Panel = 'cities' | 'achievements' | 'spots' | 'style' | 'city' | 'checkin';
const titles: Record<Panel, string> = { cities: 'Cidades visitadas', achievements: 'Minhas conquistas', spots: 'Pequenas grandes descobertas', style: 'Com a sua cara', city: 'O mundo te espera', checkin: 'Check-in' };
const outfits = [ { id: 'uva', name: 'Uva', color: colors.violet }, { id: 'forest', name: 'Floresta', color: '#397326' }, { id: 'terra', name: 'Terracota', color: '#C16840' } ];

export default function HomeScreen({ version = 'v2' }: { version?: 'v1' | 'v2' }) {
  const carousel = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [page, setPage] = useState(0);
  const isV2 = version === 'v2';
  const router = useRouter();
  const { logout } = useContext(Auth);
  const [panel, setPanel] = useState<Panel | null>(null);
  const { player, wardrobe, equipItem, activeCity, location, countries: passportCountries } = useWardrobe();
  const [debug, setDebug] = useState(false);
  const openCity = () => router.push({ pathname: '/roteiro-v2', params: { city: activeCity.id } });
  const { spots, visitedCount: visited } = activeCity;
  const [checkInName, setCheckInName] = useState<string | null>(null);
  const checkInSpot = spots.find(item => item.name === checkInName);
  function openCheckIn() {
    const nearby = orderByProximity(spots, location).find(canCheckIn);
    if (nearby) setCheckInName(nearby.name);
    else setPanel('checkin');
  }
  const milestones = badges.map(badge => ({ ...badge, remaining: Math.ceil(spots.length * badge.fraction) - visited }));
  const next = milestones.find(badge => badge.remaining > 0);
  const countries = passportCountries.filter(hasVisited);
  const cities = countries.flatMap(country => country.cities.filter(city => city.visited));
  const achievements = cities.flatMap(city => city.stamps.filter(isEarned).map(stamp => ({ city, stamp })));
  const nextStamp = cities.find(city => city.id === activeCity.id)?.stamps
    .filter(stamp => !isEarned(stamp))
    .sort((a, b) => b.progress / b.target - a.progress / a.target)[0];
  const slides = ['Sua aventura atual', 'Minha jornada', ...(nextStamp ? ['Próxima conquista'] : [])];
  const stats = [
    { key: 'countries', label: countries.length === 1 ? 'País' : 'Países', count: countries.length, icon: 'globe', color: colors.violet },
    { key: 'cities', label: cities.length === 1 ? 'Cidade' : 'Cidades', count: cities.length, icon: 'pin', color: colors.greenInk },
    { key: 'achievements', label: achievements.length === 1 ? 'Conquista' : 'Conquistas', count: achievements.length, icon: 'medal', color: colors.goldInk },
  ] as const;

  const look = appearance(wardrobe);
  const shirt = look.shirt;
  const { width, height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [viewport, setViewport] = useState({ width, height: height - insets.top - insets.bottom });
  const availableHeight = viewport.height;
  const compact = viewport.width < 340 || fontScale > (isV2 ? 1.05 : 1.2) || availableHeight < (isV2 ? 675 : 620);
  const panelHeight = isV2 ? Math.max(280, (availableHeight - 16) * 0.32) : Math.max(218, (availableHeight - 16) * 0.3);
  const topHeight = Math.max(0, availableHeight - 16 - panelHeight);
  const [stageHeight, setStageHeight] = useState(320);
  const avatarSize = Math.max(150, Math.min((stageHeight - 80) / 1.18, (Math.min(viewport.width, 480) - 48) * 0.72));
  const stageWidth = Math.min(viewport.width, 480) - space.xl * 2;
  function goToSlide(index: number) {
    setPage(index);
    carousel.current?.scrollTo({ x: index * stageWidth, animated: true });
  }
  // The SVG rail and every icon share these coordinates (in layout points).
  const orbitOutset = 24;
  const rail = { cx: stageWidth / 2, cy: (stageHeight - 90) / 2 + 24, rx: (stageWidth - 76) / 2 + orbitOutset, ry: Math.max(0, (stageHeight - 90) / 2 + 16) };
  const orbitActions = [
    { label: isV2 ? 'Explorar' : 'Roteiro', icon: 'route', tone: 'green', angle: -145, onPress: () => router.push(isV2 ? '/explorar' : '/roteiro') },
    { label: 'Passaporte', icon: 'passport', tone: 'gold', angle: 150, onPress: () => router.push('/passaporte') },
    { label: 'Spots', icon: 'pin', tone: 'peach', angle: -40, onPress: () => setPanel('spots') },
    { label: 'Meu estilo', icon: 'shirt', tone: 'violet', angle: 0, onPress: () => setPanel('style') },
    { label: 'Loja', icon: 'store', tone: 'peach', angle: 45, onPress: () => router.push('/loja') },
    { label: 'Check-in', icon: 'pin-check', tone: 'red', angle: 90, onPress: openCheckIn },
  ] as const;
  const close = () => setPanel(null);

  const adventure = isV2 ? (
    <Surface style={[styles.slide, styles.adventureSlide, { width: stageWidth }]}>
      <View style={styles.cardHeading}>
        <View style={{ flex: 1 }}>
          <Label variant="heading">{activeCity.name} {activeCity.flag}</Label>
          <Label variant="small" style={styles.muted}>{visited} de {spots.length} lugares visitados</Label>
        </View>
        {activeCity.id === 'lisboa' && stageWidth >= 280 && fontScale <= 1.1 && <Lisbon width={86} height={52} />}
      </View>
      <View>
        <BadgeProgress city={activeCity.name} inline visited={visited} total={spots.length} />
        <Label variant="small" style={{ fontFamily: fonts.bold, color: colors.greenInk }}>
          {next ? `${next.remaining === 1 ? 'Falta 1 lugar' : `Faltam ${next.remaining} lugares`} para a ${next.name.toLowerCase()}!` : `Você conquistou o ouro em ${activeCity.name}!`}
        </Label>
      </View>
      <Button onPress={openCity}>{`Explorar ${activeCity.name}`}</Button>
    </Surface>
  ) : (
      <Surface style={[styles.adventure, !compact && styles.filledAdventure]}>
        <View style={styles.cardHeading}>
          <View style={styles.cityStamp}><Icon name="route" color={colors.violet} size={28} /></View>
          <View style={{ flex: 1 }}><Label variant="heading">Olá, {activeCity.name}!</Label><Label variant="small" style={{ color: colors.muted }}>{spots.find(spot => !spot.done)?.name ?? 'Cidade completa!'}</Label></View>
        </View>
        <View style={styles.progressGroup}>
        <View style={styles.progressLabel}><Label variant="small" style={{ fontFamily: fonts.bold }}>{visited} de {spots.length} spots</Label><Label variant="small" style={{ color: colors.greenInk }}>Só mais {spots.length - visited} para o ouro</Label></View>
        <Progress value={visited} total={spots.length} />
        </View>

        <Button onPress={() => router.push('/roteiro')}>Continuar aventura</Button>
      </Surface>
  );

  return <SafeAreaView style={styles.screen}>
    <View style={styles.viewport} onLayout={({ nativeEvent: { layout } }) => setViewport({ width: layout.width, height: layout.height })}>
    <ScrollView contentContainerStyle={[styles.page, compact ? { minHeight: availableHeight } : { height: availableHeight }]} showsVerticalScrollIndicator={false} bounces={false}>
      <View style={compact ? undefined : { height: topHeight }}>
      <View style={styles.header}>
        <Pressable delayLongPress={__DEV__ ? 1500 : 500} onLongPress={__DEV__ ? () => setDebug(true) : () => router.push('/design')} style={styles.brand}><View style={styles.brandMark}><Icon name="route" size={21} color={colors.violet} /></View><Label style={styles.wordmark}>travel rats<Label style={{ color: colors.violet }}>.</Label></Label></Pressable>
        <Pressable onPress={logout} accessibilityRole="button" hitSlop={6}><Label variant="small" style={{ color: colors.violetDark }}>Sair</Label></Pressable>
        <View style={styles.points} accessibilityLabel={`Saldo: ${wardrobe.balance} pontos de demonstração`}><Icon name="star" color={colors.goldInk} size={16} /><Label style={styles.pointsText}>{wardrobe.balance}</Label></View>
      </View>

      <View style={styles.intro}>
        <Tactile onPress={() => setPanel('city')} accessibilityLabel={activeCity.name + ", " + activeCity.country} style={styles.cityChip}>
          <View style={styles.cityChipRow}>
            <Icon name="pin" size={15} color={colors.violet} /><Label variant="small" style={styles.cityText}>{activeCity.name.toUpperCase()}, {activeCity.country.toUpperCase()}</Label><Icon name="chevron" size={13} color={colors.violet} />
          </View>
        </Tactile>
        <Label variant="title" accessibilityRole="header" style={styles.title}>
          {isV2 ? player.name : 'Bora ganhar o mundo?'}
        </Label>
        {isV2 ? (
          <View style={styles.experience}>
            <Label variant="small" style={styles.level}>Nível {player.level}</Label>
            <View style={styles.xpTrack} accessibilityRole="progressbar" accessibilityLabel="Experiência no nível"
              accessibilityValue={{ min: 0, now: player.xp, max: player.targetXp }}>
              <View style={[styles.xpFill, { width: `${100 * player.xp / player.targetXp}%` }]} />
            </View>
            <Label variant="small" style={styles.xpText}>{player.xp}/{player.targetXp} XP</Label>
          </View>
        ) : <Label style={styles.subtitle}>Uma descoberta de cada vez.</Label>}
      </View>

      <View onLayout={(event) => setStageHeight(event.nativeEvent.layout.height)} style={[styles.playground, compact && styles.compactPlayground]}>
        {!compact && <View style={styles.orbitArtwork}>
          <Svg width={stageWidth} height={stageHeight} aria-hidden={true}>
            <Circle cx={rail.cx} cy={avatarSize * 0.65} r={avatarSize * 0.46} fill="#F4F0FA" />
            <Ellipse cx={rail.cx} cy={rail.cy} rx={rail.rx} ry={rail.ry} stroke="#D8C9EC" strokeWidth={2} strokeDasharray="3 7" fill="none" />
          </Svg>
        </View>}
        <View style={styles.character}>
          {compact && <View style={styles.bubble}><Label variant="small" style={{ fontFamily: fonts.bold }}>Partiu explorar?</Label><View style={styles.bubbleTip} /></View>}
          <AvatarScene id={wardrobe.equipped.background} size={compact ? 190 : avatarSize}>
            <AnimatedTraveler size={compact ? 190 : avatarSize} active={panel === null} {...look} />
          </AvatarScene>
        </View>
        <View pointerEvents="box-none" style={compact ? styles.compactOrbit : [StyleSheet.absoluteFill, { left: -orbitOutset, right: -orbitOutset }]}>
          {orbitActions.map(({ angle, ...action }) => {
            const radians = angle * Math.PI / 180;
            return <View key={action.label} style={compact ? undefined : {
              position: 'absolute',
              left: orbitOutset + rail.cx + rail.rx * Math.cos(radians) - 38,
              top: rail.cy + rail.ry * Math.sin(radians) - 24,
            }}>
              <OrbitButton variant="bare" compact={!compact} {...action} />
            </View>;
          })}
        </View>
      </View>

      </View>

      <View style={compact ? undefined : { height: panelHeight }}>
      {isV2 ? <>
        <View style={styles.carouselDivider} />
        <View style={styles.carouselHeader}>
          <Pressable style={{ flex: 1, paddingVertical: space.sm }} onLongPress={() => router.push('/home-v1')}
            accessibilityHint="Segure para abrir a Home original.">
            <Label variant="eyebrow" style={styles.muted}>{(slides[page] ?? slides[0]).toUpperCase()}</Label>
          </Pressable>
          <View style={styles.pagination}>
            <Pressable accessibilityRole="button" accessibilityLabel="Card anterior" style={styles.arrowTarget}
              onPress={() => goToSlide((page + slides.length - 1) % slides.length)}>
              <View style={[styles.arrow, { transform: [{ rotate: '180deg' }] }]}>
                <Icon name="chevron" size={16} color={colors.violetDark} />
              </View>
            </Pressable>
            <Label variant="small" style={styles.counter} accessibilityLiveRegion="polite">{page + 1}/{slides.length}</Label>
            <Pressable accessibilityRole="button" accessibilityLabel="Próximo card" style={styles.arrowTarget}
              onPress={() => goToSlide((page + 1) % slides.length)}>
              <View style={styles.arrow}><Icon name="chevron" size={16} color={colors.violetDark} /></View>
            </Pressable>
          </View>
        </View>
      </> : <View style={styles.adventureHeading}>
        <Label variant="eyebrow" style={styles.muted}>{slides[0].toUpperCase()}</Label>
        <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel="Voltar à Home V2"
          onPress={() => router.canGoBack() ? router.back() : router.replace('/')}>
          <Label variant="small" style={[styles.demo, styles.previewLink]}>V1 · Voltar</Label>
        </Pressable>
      </View>}
      {!isV2 ? adventure : <>
        <ScrollView horizontal pagingEnabled directionalLockEnabled showsHorizontalScrollIndicator={false}
          ref={carousel} style={compact ? undefined : { flex: 1 }}
          onContentSizeChange={() => carousel.current?.scrollTo({ x: page * stageWidth, animated: false })}
          onMomentumScrollEnd={({ nativeEvent }) => {
            const index = Math.round(nativeEvent.contentOffset.x / nativeEvent.layoutMeasurement.width);
            setPage(Math.max(0, Math.min(slides.length - 1, index)));
          }}>
          {adventure}
          <Surface style={[styles.slide, { width: stageWidth }]}>
            <View style={styles.stats}>
              {stats.map(stat => (
                <Pressable key={stat.key} accessibilityRole="button"
                  accessibilityLabel={`${stat.count} ${stat.label}`}
                  onPress={() => stat.key === 'countries' ? router.push('/passaporte') : setPanel(stat.key)}
                  style={styles.stat}>
                  <Icon name={stat.icon} size={25} color={stat.color} />
                  <Label variant="heading">{stat.count}</Label>
                  <Label variant="small" style={styles.statLabel}>{stat.label}</Label>
                </Pressable>
              ))}
            </View>
            <Button onPress={() => router.push('/passaporte')}>Abrir passaporte</Button>
          </Surface>
          {nextStamp && <Surface style={[styles.slide, { width: stageWidth }]}>
            <View style={styles.cardHeading}>
              <View style={[styles.cityStamp, { backgroundColor: colors.gold }]}>
                <Icon name="medal" size={28} color={colors.goldInk} />
              </View>
              <View style={{ flex: 1 }}>
                <Label variant="heading">{nextStamp.name}</Label>
                <Label variant="small" style={styles.muted}>{activeCity.name} · {nextStamp.progress} de {nextStamp.target}</Label>
              </View>
            </View>
            <Label>{nextStamp.rule}</Label>
            <Button onPress={openCity}>{`Explorar ${activeCity.name}`}</Button>
          </Surface>}
        </ScrollView>
      </>}
      </View>
    </ScrollView>
    </View>

    {__DEV__ && debug && <DevPanel close={() => { setDebug(false); goToSlide(0); }} />}
    {checkInSpot && <SpotDetails spot={checkInSpot} cityId={activeCity.id} city={activeCity.name} country={activeCity.country}
      flag={activeCity.flag} close={() => setCheckInName(null)} />}
    <Modal visible={panel !== null} transparent animationType="fade" onRequestClose={close}>
      <View style={styles.modalFrame}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Fechar painel" accessibilityRole="button" />
        <View accessibilityViewIsModal style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, space.xl), maxHeight: '88%' }]}>
          <View style={styles.sheetHeader}><Label variant="eyebrow" style={{ color: colors.violet }}>TRAVEL RATS · PRÉVIA</Label><Tactile onPress={close} accessibilityLabel="Fechar" style={styles.close}><Icon name="close" size={20} /></Tactile></View>
          <ScrollView contentContainerStyle={styles.sheetContent}>
            <Label variant="heading" accessibilityRole="header">{panel ? titles[panel] : ''}</Label>
            {panel === 'cities' && countries.map(country => (
              <Surface key={country.id} style={{ gap: space.sm }}>
                <Label style={{ fontFamily: fonts.bold }}>{country.flag} {country.name}</Label>
                {country.cities.filter(city => city.visited).map(city => <Label key={city.id}>{city.name}</Label>)}
              </Surface>
            ))}
            {panel === 'achievements' && achievements.map(({ city, stamp }) => (
              <View key={city.id + stamp.kind} style={styles.spotRow}>
                <Icon name="medal" color={stamp.color} size={28} />
                <View style={{ flex: 1 }}>
                  <Label style={{ fontFamily: fonts.bold }}>{stamp.name}</Label>
                  <Label variant="small" style={styles.muted}>{city.name} · {stamp.rule}</Label>
                </View>
              </View>
            ))}
            {panel === 'spots' && <>
              <Label style={styles.muted}>Um gostinho dos lugares que fazem parte desta aventura.</Label>
              {spots.map((spot, index) => <View key={spot.name} style={styles.spotRow}>
                <View style={[styles.spotNumber, spot.done && { backgroundColor: colors.green }]}>{spot.done ? <Icon name="check" size={19} color={colors.greenInk} /> : <Label style={{ fontFamily: fonts.bold, color: colors.violet }}>{index + 1}</Label>}</View>
                <View style={{ flex: 1 }}><Label style={{ fontFamily: fonts.bold }}>{spot.name}</Label><Label variant="small" style={styles.muted}>{spot.detail}</Label>{spot.done && <Label variant="small" style={{ color: colors.greenInk }}>Visitado · exemplo</Label>}</View>
              </View>)}
            </>}
            {panel === 'style' && <>
              <Label style={styles.muted}>Escolha a camiseta do seu companheiro de viagem.</Label>
              <View style={{ alignItems: 'center' }}><AvatarScene id={wardrobe.equipped.background} size={185}><Traveler size={185} {...look} /></AvatarScene></View>
              <View style={styles.swatches}>{outfits.map((outfit) => <Tactile key={outfit.name} onPress={() => equipItem(outfit.id)} accessibilityLabel={`Camiseta ${outfit.name}`} accessibilityState={{ selected: shirt === outfit.color }} style={[styles.swatch, { borderColor: shirt === outfit.color ? colors.violet : colors.line }]}><View style={[styles.colorDot, { backgroundColor: outfit.color }]}>{shirt === outfit.color && <Icon name="check" color="white" size={21} />}</View><Label variant="small">{outfit.name}</Label></Tactile>)}</View>
              <Button onPress={close} icon="check">Pronto para explorar</Button>
              <Button secondary icon="store" onPress={() => { close(); router.push('/loja'); }}>Ver meu guarda-roupa</Button>
            </>}
            {panel === 'city' && <Surface style={{ gap: space.md }}><Label variant="heading">{activeCity.name}, {activeCity.country}</Label><Label>{spots.length} lugares</Label><Button onPress={() => { close(); openCity(); }} icon="check">{`Explorar ${activeCity.name}`}</Button></Surface>}
            {panel === 'checkin' && <>
              <Label style={styles.muted}>Nenhum novo lugar a menos de {CHECK_IN_RADIUS_METERS} m da localização simulada em {activeCity.name}.</Label>
              <Button onPress={() => { close(); openCity(); }}>{`Explorar ${activeCity.name}`}</Button>
            </>}
          </ScrollView>
        </View>
      </View>
    </Modal>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  page: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: space.xl, paddingTop: space.sm, paddingBottom: space.sm },
  viewport: { flex: 1 },
  progressGroup: { gap: space.sm },
  filledAdventure: { flex: 1, justifyContent: 'space-between' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.sm },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.sm }, brandMark: { backgroundColor: colors.lavender, borderRadius: 11, padding: 8 },
  wordmark: { fontFamily: fonts.display, fontSize: 26, lineHeight: 40, letterSpacing: -0.8, includeFontPadding: false, textAlignVertical: 'center' },
  points: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.gold }, pointsText: { fontFamily: fonts.bold, color: colors.goldInk, fontSize: 14 },
  experience: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.xs, paddingBottom: space.sm, maxWidth: '100%' },
  level: { fontFamily: fonts.bold, color: colors.violetDark },
  xpTrack: { width: 92, flexShrink: 1, height: 9, borderRadius: radius.pill, backgroundColor: colors.lavender },
  xpFill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.violet },
  xpText: { color: colors.muted, fontFamily: fonts.bold },
  intro: { alignItems: 'center', paddingTop: space.md },
  cityChip: { borderWidth: 0, borderBottomWidth: 0, minHeight: 28, paddingHorizontal: 10 },
  cityChipRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cityText: { fontFamily: fonts.bold, fontSize: 10, letterSpacing: 1.4, color: colors.violet },
  title: { textAlign: 'center', marginTop: space.xs, fontSize: 28, lineHeight: 32 }, subtitle: { color: colors.muted, marginTop: space.xs },
  playground: { flex: 1, minHeight: 0, justifyContent: 'flex-start', alignItems: 'center' },
  compactPlayground: { flex: undefined, height: 'auto', paddingTop: space.lg, gap: space.lg },
  orbitArtwork: { pointerEvents: 'none', position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 },
  character: { alignItems: 'center', marginTop: -10 },
  bubble: { backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.line, borderRadius: 13, paddingHorizontal: 13, paddingVertical: 7, marginBottom: -4, transform: [{ rotate: '-4deg' }] },
  bubbleTip: { position: 'absolute', height: 10, width: 10, backgroundColor: colors.surface, borderRightWidth: 2, borderBottomWidth: 2, borderColor: colors.line, bottom: -6, left: 30, transform: [{ rotate: '45deg' }] },
  compactOrbit: { position: 'relative', top: 0, transform: [], width: '100%', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.lg },
  adventureSlide: { gap: space.xs },
  slide: { justifyContent: 'space-between', paddingVertical: space.lg, paddingHorizontal: 20, gap: space.sm },
  stats: { flexDirection: 'row', alignItems: 'center', flexGrow: 1 },
  stat: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: space.xs },
  statLabel: { fontFamily: fonts.bold, textAlign: 'center', color: colors.muted },
  carouselDivider: { height: 1, backgroundColor: colors.line, marginTop: space.sm, marginBottom: space.xs },
  carouselHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: space.xs },
  pagination: { flexDirection: 'row', alignItems: 'center' },
  arrowTarget: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  arrow: { backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center', width: 26, height: 26, borderRadius: radius.pill },
  counter: { minWidth: 30, textAlign: 'center', color: colors.violetDark, fontFamily: fonts.bold },
  adventureHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 0, marginBottom: space.xs },
  previewLink: { color: colors.violetDark, backgroundColor: colors.lavender },
  demo: { fontSize: 10, color: colors.muted, backgroundColor: colors.line, borderRadius: 5, paddingHorizontal: 6 },
  adventure: { padding: space.lg, gap: space.md }, cardHeading: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: 0 },
  cityStamp: { width: 44, height: 44, backgroundColor: colors.lavender, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.violetEdge },
  progressLabel: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: space.xs, marginBottom: 0 },
  next: { flexDirection: 'row', alignItems: 'center', gap: 6, marginVertical: space.lg }, footer: { color: colors.muted, textAlign: 'center', marginTop: space.xl },
  modalFrame: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: '#302C4266' },
  sheet: { backgroundColor: colors.canvas, width: '100%', maxWidth: 480, padding: space.xl, borderTopLeftRadius: 32, borderTopRightRadius: 32 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.md },
  close: { width: 48, height: 48, backgroundColor: colors.surface, borderColor: colors.line },
  sheetContent: { gap: space.lg, paddingBottom: space.sm }, muted: { color: colors.muted },
  spotRow: { flexDirection: 'row', gap: space.md, alignItems: 'center', paddingVertical: space.sm },
  spotNumber: { width: 40, height: 40, backgroundColor: colors.lavender, borderRadius: radius.sm, justifyContent: 'center', alignItems: 'center' },
  swatches: { flexDirection: 'row', gap: space.md, justifyContent: 'center', flexWrap: 'wrap' },
  swatch: { padding: space.md, gap: space.sm, backgroundColor: colors.surface, minWidth: 82 },
  colorDot: { width: 36, height: 36, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});

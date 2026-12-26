import { LevelTransition, UnlockCarousel } from './LevelUp';
import { CHECK_IN_XP, visitReward } from './progression';
import { CityMedal } from './CityMedal';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Traveler } from '../../components/illustrations/Traveler';
import type { Destination } from '../../demo/destinations';
import { Button, Label } from '../../design-system/components';
import { Icon } from '../../design-system/Icon';
import { colors, fonts } from '../../design-system/tokens';
import { appearance, catalog, travelUnlocks, type TravelProgress } from '../shop/catalog';
import { CHECK_IN_POINTS, useWardrobe } from '../shop/WardrobeProvider';

const confetti = Array.from({ length: 20 }, (_, i) => {
  const angle = i * Math.PI / 10;
  const radius = 108 + (i % 3) * 22;
  return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius,
    color: ['#FFCA45', colors.violet, colors.progress, '#FF896D'][i % 4] };
});

type Props = { beforeVisit: TravelProgress; destination: Destination; name: string; close: () => void };

export function CheckInReward({ beforeVisit, destination, name, close }: Props) {
  const { wardrobe, player, demoTravel } = useWardrobe();
  const reduced = useReducedMotion();
  const motion = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  const [fraction, setFraction] = useState(reduced ? 1 : 0);
  const { visitedCount, spots } = destination;
  const { medal: unlocked, xp } = visitReward(visitedCount, spots.length);
  const previousLevel = player.level + Math.floor((player.xp - xp) / player.targetXp);
  const rewards = catalog.filter(item => item.level && item.level > previousLevel && item.level <= player.level);
  const achievements = travelUnlocks(beforeVisit, demoTravel, wardrobe.owned);
  const [stage, setStage] = useState<'visit' | 'medal' | 'achievement' | 'level'>('visit');
  const medal = stage === 'medal' ? unlocked : undefined;
  const levelUp = stage === 'level';
  const medalMotion = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  const levelMotion = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  const reveal = levelUp ? levelMotion : medalMotion;

  function advance() {
    if (stage === 'visit' && unlocked) setStage('medal');
    else if ((stage === 'visit' || stage === 'medal') && achievements.length) setStage('achievement');
    else if (!levelUp && player.level > previousLevel) setStage('level');
    else close();
  }
  const percent = Math.round(100 * (visitedCount - 1 + fraction) / spots.length);

  useEffect(() => {
    if (reduced) return;
    const count = new Animated.Value(0);
    const id = count.addListener(({ value }) => setFraction(value));
    const sequence = Animated.parallel([
      Animated.timing(motion, { toValue: 1, duration: 1100, useNativeDriver: true }),
      Animated.timing(count, { toValue: 1, delay: 360, duration: 740, useNativeDriver: false }),
    ]);
    const impact = setTimeout(() => {
      if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }, 300);
    sequence.start();
    return () => {
      clearTimeout(impact);
      count.removeListener(id);
      sequence.stop();
    };
  }, [motion, reduced]);

  useEffect(() => {
    if (stage === 'visit' || stage === 'achievement' || reduced) return;
    const animation = Animated.timing(reveal, { toValue: 1, duration: 1050, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [stage, reduced, reveal]);

  const scale = motion.interpolate({ inputRange: [0, .18, .28, 1], outputRange: [1.65, .92, 1, 1] });
  const jump = motion.interpolate({ inputRange: [0, .18, .42, .65, 1], outputRange: [0, 0, -22, 0, 0] });
  const particles = stage === 'visit' ? motion : reveal;
  const burst = particles.interpolate({ inputRange: [.18, .8], outputRange: [0, 1], extrapolate: 'clamp' });

  if (stage === 'achievement') {
    return <ScrollView key="achievement" style={styles.overlay} contentContainerStyle={styles.center}>
      <View accessibilityViewIsModal style={styles.card}>
        <Label variant="heading" accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.text}>
          {achievements.length === 1 ? 'Nova conquista!' : 'Novas conquistas!'}
        </Label>
        <Label style={styles.text}>{destination.name} · {visitedCount}/{spots.length} lugares</Label>
        <UnlockCarousel items={achievements} />
        <Button onPress={advance} icon="arrow">Continuar explorando</Button>
      </View>
    </ScrollView>;
  }

  return <ScrollView style={styles.overlay} contentContainerStyle={styles.center}>
    <View accessibilityViewIsModal style={styles.card}>
      <View style={styles.art} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {levelUp ? <LevelTransition from={previousLevel} to={player.level} motion={levelMotion} /> : medal ? <Animated.View style={{
          backgroundColor: medal.fill, borderRadius: 80, padding: 6,
          transform: [
            { scale: reveal.interpolate({ inputRange: [0, .3, .56, 1], outputRange: [.25, 1.12, .96, 1] }) },
            { rotate: reveal.interpolate({ inputRange: [0, .3, .6, 1], outputRange: ['-25deg', '10deg', '-5deg', '0deg'] }) },
          ],
        }}>
          <CityMedal city={destination.name} metal={medal.name} size={144} />
        </Animated.View> : <Animated.View style={[styles.stamp, {
          opacity: motion.interpolate({ inputRange: [0, .14, 1], outputRange: [0, 1, 1] }),
          transform: [{ scale }, { rotate: '-8deg' }],
        }]}>
          <Animated.View style={{ transform: [{ translateY: jump }] }}>
            <Traveler size={112} {...appearance(wardrobe)} />
          </Animated.View>
          <View style={styles.seal}><Icon name="check" size={24} color={colors.surface} /></View>
        </Animated.View>}
        {!reduced && confetti.map(({ x, y, color }, i) => (
          <Animated.View key={i} style={{ position: 'absolute',
            opacity: particles.interpolate({ inputRange: [0, .18, .25, .66, 1], outputRange: [0, 0, 1, 1, 0] }),
            transform: [
              { translateX: Animated.multiply(burst, x) },
              { translateY: burst.interpolate({ inputRange: [0, .7, 1], outputRange: [0, y * .8 - 30, y + 24] }) },
              { rotate: burst.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '300deg'] }) },
            ] }}>
            {i % 4 === 0 ? <Icon name="star" color={color} size={20} /> :
              <View style={{ width: 7, height: 13, borderRadius: 2, backgroundColor: color }} />}
          </Animated.View>
        ))}
      </View>
      <Label variant="heading" accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.text}>
        {levelUp ? 'Você subiu de nível!' : medal ? `Medalha de ${medal.name} conquistada!` : 'Descoberta registrada!'}
      </Label>
      {levelUp ? <>
        <Label style={styles.progress} accessibilityLabel={`Do nível ${previousLevel} para o nível ${player.level}. ${player.xp} de ${player.targetXp} XP`}>
          {player.xp}/{player.targetXp} XP
        </Label>
        <UnlockCarousel items={rewards} />
      </> : <>
      <Label style={styles.text}>{name}</Label>
      {!medal &&
      <View style={styles.points} accessible accessibilityLabel={CHECK_IN_POINTS + ' pontos ganhos'}>
        <Label variant="title" style={styles.pointValue}>+{Math.round(fraction * CHECK_IN_POINTS)}</Label>
        <Icon name="star" size={27} color={colors.goldInk} />
      </View>}
      <Label style={styles.progress}>+{medal?.xp ?? CHECK_IN_XP} XP</Label>
      <Label style={styles.progress}>{destination.name} · {visitedCount}/{spots.length} lugares · {percent}%</Label>
      <View style={styles.track}><View style={[styles.fill, { width: `${percent}%` }]} /></View>
      </>}
      <Button onPress={advance} icon="arrow">
        Continuar explorando
      </Button>
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: '#231841B8' },
  center: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 56 },
  card: { width: '100%', maxWidth: 400, padding: 24, borderRadius: 32, backgroundColor: colors.canvas, gap: 10 },
  art: { height: 162, alignItems: 'center', justifyContent: 'center' },
  stamp: { width: 146, height: 146, alignItems: 'center', justifyContent: 'center', borderRadius: 73,
    backgroundColor: colors.lavender, borderColor: colors.violet, borderWidth: 3, borderStyle: 'dashed' },
  seal: { position: 'absolute', right: 0, bottom: 4, padding: 7, backgroundColor: colors.greenInk,
    borderWidth: 3, borderColor: colors.canvas, borderRadius: 24 },
  text: { textAlign: 'center' },
  pointValue: { color: colors.goldInk, transform: [{ translateY: 7 }] },
  points: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.gold,
    borderRadius: 40, paddingHorizontal: 20, paddingVertical: 4, marginVertical: 6 },
  progress: { fontFamily: fonts.bold, color: colors.violetDark, textAlign: 'center' },
  track: { height: 10, borderRadius: 5, backgroundColor: colors.lavender, marginBottom: 12 },
  fill: { height: '100%', borderRadius: 5, backgroundColor: colors.violet },
});

import { CityMedal } from './CityMedal';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Label, Progress, Surface, Tactile } from '../../design-system/components';
import { Icon } from '../../design-system/Icon';
import { colors, fonts } from '../../design-system/tokens';

export const badges = [
  { name: 'Cobre', fraction: 1 / 3, fill: '#F6DDC9', edge: '#D5A17B', ink: '#94552E' },
  { name: 'Prata', fraction: 2 / 3, fill: '#E8EDF3', edge: '#BCC8D5', ink: '#596B80' },
  { name: 'Ouro', fraction: 1, fill: colors.gold, edge: colors.goldEdge, ink: colors.goldInk },
] as const;

export function BadgeProgress({ visited, total, floating = false, inline = false, city = 'Lisboa' }: { floating?: boolean; city?: string; visited: number; total: number; inline?: boolean }) {
  const [selected, setSelected] = useState<(typeof badges)[number] | null>(null);
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const railCenter = inline ? 22 : 34 * Math.max(1, fontScale);
  const target = selected ? Math.ceil(total * selected.fraction) : 0;
  const earned = selected !== null && visited >= target;
  const close = () => setSelected(null);

  const rail = (
      <View style={[inline ? styles.inlineMilestones : styles.milestones, { minHeight: inline ? 44 : 76 * Math.max(1, fontScale) }]}>
        <View style={[styles.track, { top: railCenter - 7 }]}><Progress value={visited} total={total} /></View>
        {badges.map((badge) => {
          const threshold = Math.ceil(total * badge.fraction);
          const unlocked = visited >= threshold;
          return <Tactile key={badge.name} onPress={() => setSelected(badge)}
            accessibilityLabel={`Medalha de ${badge.name}. ${unlocked ? 'Conquistada' : 'Ainda não conquistada'}. ${threshold} de ${total} visitas. Ver conquista`}
            style={[styles.marker, inline && { height: 44 }, { left: `${threshold / total * 100}%`, top: railCenter - 22 }]}>
            <View style={[styles.medal, { backgroundColor: badge.fill, borderColor: badge.edge }]}>
              <Icon name="star" color={badge.ink} size={15} />
              <View style={[styles.status, { backgroundColor: unlocked ? colors.green : colors.surface }]}>
                <Icon name={unlocked ? 'check' : 'lock'} size={9} color={unlocked ? colors.greenInk : colors.muted} />
              </View>
            </View>
            {!inline && <>
            <Label variant="small" style={[styles.badgeName, { color: badge.ink }]}>{badge.name}</Label>
            <Label variant="small" style={styles.count}>{threshold}/{total}</Label>
            </>}
          </Tactile>;
        })}
      </View>
  );
  return <>
    {inline ? rail : floating ? <FloatingMedals city={city} total={total} visited={visited} select={setSelected} /> : <Surface style={styles.card}>
      <Label style={{ fontFamily: fonts.bold }}>Seu caminho até o ouro</Label>
      {rail}
      <Label variant="small" style={{ color: colors.greenInk }}>{visited} de {total} lugares descobertos</Label>
    </Surface>}
    <Modal visible={selected !== null} transparent animationType="fade" onRequestClose={close}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel="Fechar conquista" onPress={close} />
        <View accessibilityViewIsModal style={[styles.sheet, { paddingBottom: Math.max(24, insets.bottom) }]}>
          <View style={styles.sheetHeader}>
            <Label variant="eyebrow" style={{ color: colors.violet }}>CONQUISTAS DE {city.toUpperCase()}</Label>
            <Tactile accessibilityLabel="Fechar" onPress={close} style={styles.close}><Icon name="close" size={20} /></Tactile>
          </View>
          <ScrollView contentContainerStyle={styles.details}>
            {selected && <>
              <CityMedal city={city} metal={selected.name} size={110} />
              <Label variant="heading" accessibilityRole="header">{selected.name}</Label>
              <Label style={{ color: earned ? colors.greenInk : colors.muted, textAlign: 'center' }}>{earned ? 'Essa medalha já é sua!' : `Faltam ${Math.max(0, target - visited)} visitas para conquistar.`}</Label>
              <Label style={styles.description}>Descubra {target} dos {total} lugares de {city}, na ordem que quiser.</Label>
              <View style={{ alignSelf: 'stretch', gap: 8 }}>
                <Progress value={Math.min(visited, target)} total={target} />
                <Label variant="small" style={styles.description}>{Math.min(visited, target)} de {target} visitas · {earned ? 'Conquistada' : 'Em progresso'}</Label>
                <Button onPress={close} icon="check">Continuar explorando</Button>
              </View>
            </>}
          </ScrollView>
        </View>
      </View>
    </Modal>
  </>;
}

type Badge = typeof badges[number];

function FloatingMedals({ city, visited, total, select }: {
  city: string; visited: number; total: number; select: (badge: Badge) => void;
}) {
  const sway = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const swing = (toValue: number, duration: number) => Animated.timing(sway, {
      toValue, duration, easing: Easing.inOut(Easing.sin), isInteraction: false, useNativeDriver: Platform.OS !== 'web',
    });
    let active = true;
    const loop = Animated.loop(Animated.sequence([swing(1, 850), swing(-1, 1700), swing(0, 850)]));
    function motion(reduced: boolean) {
      if (!active) return;
      loop.reset();
      sway.setValue(0);
      if (!reduced) loop.start();
    }
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', motion);
    void AccessibilityInfo.isReduceMotionEnabled().then(motion).catch(() => {});
    return () => { active = false; listener.remove(); loop.stop(); };
  }, [sway]);

  return <View style={styles.dock} pointerEvents="box-none">
    {badges.map((badge, index) => {
      const goal = Math.ceil(total * badge.fraction);
      const unlocked = visited >= goal;
      const angle = index === 1 ? -5 : 5;
      const rotate = sway.interpolate({ inputRange: [-1, 1], outputRange: [`${-angle}deg`, `${angle}deg`] });
      return <Pressable key={badge.name} onPress={() => select(badge)} accessibilityRole="button"
        accessibilityLabel={`${city}, ${badge.name}, ${Math.min(visited, goal)} de ${goal} lugares, ${unlocked ? 'conquistada' : 'bloqueada'}`}
        accessibilityHint="Ver detalhes da medalha" style={styles.floatingButton}>
        <Animated.View style={{ transform: [{ translateY: -15 }, { rotate }, { translateY: 15 }] }}>
          <CityMedal city={city} metal={badge.name} size={44} />
        </Animated.View>
        <View style={[styles.indicator, { backgroundColor: unlocked ? colors.green : colors.surface }]}>
          <Icon name={unlocked ? 'check' : 'lock'} size={11} color={unlocked ? colors.greenInk : colors.muted} />
        </View>
      </Pressable>;
    })}
  </View>;
}

const styles = StyleSheet.create({
  dock: { position: 'absolute', right: 8, top: 0, bottom: 0, justifyContent: 'center', gap: 12, zIndex: 2 },
  floatingButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center',
    shadowColor: colors.ink, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.18, shadowRadius: 3 },
  indicator: { position: 'absolute', bottom: 0, right: 0, width: 18, height: 18, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  card: { padding: 16, gap: 12 },
  // Only the last marker (100%) overflows the rail, by half a medal — so the
  // left gutter is smaller than the right to keep the group optically centred.
  // Reserve the last medal radius (14) and its status overhang (4) on the right.
  inlineMilestones: { marginLeft: 4, marginRight: 22 },
  milestones: { marginLeft: 8, marginRight: 22 },
  // Both positions use the same centre; captions sit below the rail.
  track: { position: 'absolute', left: 0, right: 0 },
  marker: { position: 'absolute', width: 44, marginLeft: -22, borderWidth: 0, borderBottomWidth: 0, paddingTop: 8, justifyContent: 'flex-start', gap: 1 },
  medal: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  status: { position: 'absolute', right: -4, bottom: -3, width: 14, height: 14, borderRadius: 7, borderWidth: 1, borderColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  badgeName: { fontSize: 11, lineHeight: 15, fontFamily: fonts.bold },
  count: { fontSize: 10, lineHeight: 14, color: colors.muted },
  overlay: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: '#302C4266' },
  sheet: { width: '100%', maxWidth: 480, maxHeight: '90%', padding: 24, borderTopLeftRadius: 32, borderTopRightRadius: 32, backgroundColor: colors.canvas },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 16 },
  close: { width: 48, height: 48, backgroundColor: colors.surface, borderColor: colors.line },
  details: { alignItems: 'center', gap: 16 },
  description: { color: colors.muted, textAlign: 'center' },
});

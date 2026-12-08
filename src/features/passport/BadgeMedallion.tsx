import { StyleSheet, View } from 'react-native';
import { Label } from '../../design-system/components';
import { Icon } from '../../design-system/Icon';
import { colors, fonts } from '../../design-system/tokens';
import { badgeState, BadgeState } from './badgeCollection';
import type { Stamp } from './demo';
import { StampMark } from './StampMark';

export const badgeStateLabel: Record<BadgeState, string> = { earned: 'Conquistada', 'in-progress': 'Em progresso', 'not-started': 'Por descobrir' };
const silhouette = '#B4AFA6';

/** Round badge: colored when earned, outlined with a counter in progress, dashed silhouette when not started. */
export function BadgeMedallion({ stamp, size = 72 }: { stamp: Stamp; size?: number }) {
  const state = badgeState(stamp);
  const earned = state === 'earned';
  const started = state === 'in-progress';
  const ink = earned ? colors.surface : started ? stamp.color : silhouette;
  const tint = earned ? '#FFFFFF4D' : started ? `${stamp.color}2E` : '#E4E1DA';
  const ring = Math.max(3, Math.round(size / 24));
  return <View style={[styles.medallion, { width: size, height: size, borderRadius: size / 2, borderWidth: ring },
    earned ? { backgroundColor: stamp.color, borderColor: stamp.color } : started ? { backgroundColor: colors.surface, borderColor: stamp.color } : styles.locked]}>
    <View pointerEvents="none" style={[styles.innerRing, { borderRadius: size / 2, borderColor: earned ? '#FFFFFF73' : started ? `${stamp.color}55` : 'transparent' }]} />
    <StampMark kind={stamp.kind} color={ink} fill={tint} size={size * 0.56} />
    {started && <View style={[styles.counter, { backgroundColor: stamp.color }]}><Label style={styles.counterText}>{stamp.progress}/{stamp.target}</Label></View>}
    {earned && <View style={[styles.check, size > 90 && { width: 30, height: 30, borderRadius: 15 }]}><Icon name="check" size={size > 90 ? 16 : 12} color={colors.greenInk} /></View>}
  </View>;
}

const styles = StyleSheet.create({
  medallion: { alignItems: 'center', justifyContent: 'center' },
  innerRing: { position: 'absolute', top: 3, right: 3, bottom: 3, left: 3, borderWidth: 1.5 },
  locked: { borderColor: silhouette, borderStyle: 'dashed', backgroundColor: '#F3F1EC' },
  counter: { position: 'absolute', bottom: -7, borderRadius: 999, paddingHorizontal: 7, paddingVertical: 1, borderWidth: 2, borderColor: colors.surface },
  counterText: { color: colors.surface, fontFamily: fonts.bold, fontSize: 10, lineHeight: 14 },
  check: { position: 'absolute', top: -3, right: -3, width: 22, height: 22, borderRadius: 11, backgroundColor: colors.green, borderWidth: 2, borderColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
});

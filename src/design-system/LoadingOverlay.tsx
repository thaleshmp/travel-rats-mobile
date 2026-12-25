import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Label } from './components';
import { colors, fonts } from './tokens';

/** Very fast requests finish before this and never show the overlay. */
const SHOW_AFTER_MS = 120;
/** Once shown, stay at least this long, so it reads as a loading state instead of a flicker. */
const MIN_VISIBLE_MS = 500;

/**
 * Covers the whole area with a dimmed layer and a spinner while a request is running,
 * and blocks touches so nothing is sent twice.
 * Place it as the last child of the full-screen view it should cover.
 */
export function LoadingOverlay({ visible, label = 'Carregando…' }: { visible: boolean; label?: string }) {
  const [shown, setShown] = useState(false);
  const shownAt = useRef(0);

  useEffect(() => {
    if (visible) {
      const timer = setTimeout(() => {
        shownAt.current = Date.now();
        setShown(true);
      }, SHOW_AFTER_MS);
      return () => clearTimeout(timer);
    }
    if (!shown) return;
    const remaining = MIN_VISIBLE_MS - (Date.now() - shownAt.current);
    const timer = setTimeout(() => setShown(false), Math.max(0, remaining));
    return () => clearTimeout(timer);
  }, [visible, shown]);

  if (!visible && !shown) return null;
  return <View style={[StyleSheet.absoluteFill, styles.layer, shown && styles.dim]} accessibilityViewIsModal={shown}>
    {shown && <View style={styles.card} accessible accessibilityLabel={label} accessibilityLiveRegion="polite">
      <ActivityIndicator size="large" color={colors.violet} />
      <Label style={styles.label}>{label}</Label>
    </View>}
  </View>;
}

const styles = StyleSheet.create({
  layer: { zIndex: 100, elevation: 100, alignItems: 'center', justifyContent: 'center' },
  dim: { backgroundColor: '#302C4299' },
  card: {
    minWidth: 200, alignItems: 'center', gap: 14, paddingVertical: 26, paddingHorizontal: 30, borderRadius: 28,
    backgroundColor: colors.canvas, borderBottomWidth: 5, borderColor: colors.line,
  },
  label: { fontFamily: fonts.bold, color: colors.violetDark, textAlign: 'center' },
});

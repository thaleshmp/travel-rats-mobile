import { useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { Backdrop } from '../../components/illustrations/Backdrop';
import { GearArt } from '../../components/illustrations/Wearables';
import { Label, Tactile } from '../../design-system/components';
import { Icon } from '../../design-system/Icon';
import { colors, fonts } from '../../design-system/tokens';
import type { Gear } from '../shop/catalog';

export function LevelTransition({ from, to, motion }: { from: number; to: number; motion: Animated.Value }) {
  const slide = motion.interpolate({ inputRange: [0, .38, 1], outputRange: [0, -72, -72] });
  const pop = motion.interpolate({ inputRange: [0, .18, .48, .72, 1], outputRange: [0, 0, 1.14, .94, 1] });
  return <View style={styles.stage}>
    <Animated.View style={[styles.old, { transform: [{ translateX: slide },
      { scale: motion.interpolate({ inputRange: [0, .38, 1], outputRange: [1.5, 1, 1] }) }] }]}>
      <Label variant="title" adjustsFontSizeToFit numberOfLines={1} style={styles.oldNumber}>{from}</Label>
    </Animated.View>
    <Animated.View style={{ position: 'absolute', left: 67, opacity: motion.interpolate({ inputRange: [0, .22, .4, 1], outputRange: [0, 0, 1, 1] }) }}>
      <Icon name="arrow" size={28} color={colors.violet} />
    </Animated.View>
    <Animated.View style={[styles.new, { transform: [{ scale: pop }] }]}>
      <View style={styles.star}><Icon name="star" size={29} color="#FFCC49" /></View>
      <Label variant="eyebrow" style={styles.caption}>NÍVEL</Label>
      <Label variant="title" numberOfLines={1} adjustsFontSizeToFit style={styles.number}>{to}</Label>
    </Animated.View>
  </View>;
}

export function UnlockCarousel({ items }: { items: Gear[] }) {
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  const reduced = useReducedMotion();
  if (!items.length) return null;
  const multiple = items.length > 1;
  function arrow(direction: -1 | 1) {
    const next = (page + direction + items.length) % items.length;
    return <Tactile accessibilityLabel={direction === 1 ? 'Próximo desbloqueio' : 'Desbloqueio anterior'}
      style={[styles.arrow, direction === 1 ? { right: 6 } : { left: 6 }]}
      onPress={() => scroll.current?.scrollTo({ x: width * next, animated: !reduced })}>
      <View style={{ transform: [{ rotate: direction === 1 ? '0deg' : '180deg' }] }}>
        <Icon name="chevron" color={colors.violetDark} size={20} />
      </View>
    </Tactile>;
  }
  return <View style={styles.panel} onLayout={e => setWidth(e.nativeEvent.layout.width)}>
    <Label variant="eyebrow" style={styles.header}>DESBLOQUEADO{multiple ? 'S' : ''} · {page + 1}/{items.length}</Label>
    {width > 0 && <ScrollView horizontal pagingEnabled nestedScrollEnabled ref={scroll}
      showsHorizontalScrollIndicator={false} scrollEnabled={multiple}
      onContentSizeChange={() => scroll.current?.scrollTo({ x: page * width, animated: false })}
      onScroll={e => setPage(Math.max(0, Math.min(items.length - 1, Math.round(e.nativeEvent.contentOffset.x / width))))}
      scrollEventThrottle={32}>
      {items.map(item => <View key={item.id} style={[styles.item, { width }]} accessible
        accessibilityLabel={item.name + ', disponível para resgate na Loja'}>
        {item.category === 'background' ? <Backdrop id={item.id} size={94} /> : <GearArt item={item} size={94} />}
        <Label style={styles.name}>{item.name}</Label>
      </View>)}
    </ScrollView>}
    {multiple && <>
      {arrow(-1)}{arrow(1)}
      <View style={styles.dots}>{items.map((item, index) =>
        <View key={item.id} style={[styles.dot, index === page && styles.active]} />)}</View>
    </>}
    <Label variant="small" style={styles.footer}>Resgate na Loja</Label>
  </View>;
}

const styles = StyleSheet.create({
  stage: { width: 204, height: 148, alignItems: 'center', justifyContent: 'center' },
  old: { width: 58, height: 58, borderRadius: 29, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  oldNumber: { color: colors.violetDark, paddingTop: 9, maxWidth: 48 },
  new: { position: 'absolute', right: 0, width: 106, height: 106, borderRadius: 53, alignItems: 'center',
    justifyContent: 'center', backgroundColor: colors.violet, borderWidth: 5, borderColor: '#FFCF59',
    shadowColor: colors.violetDark, shadowOpacity: .3, shadowRadius: 10, shadowOffset: { width: 0, height: 6 }, elevation: 5 },
  star: { position: 'absolute', top: -21, backgroundColor: colors.canvas, borderRadius: 20, padding: 2 },
  caption: { position: 'absolute', top: 12, color: colors.gold },
  number: { position: 'absolute', top: 24, fontSize: 60, lineHeight: 84, maxWidth: 84, color: colors.surface },
  panel: { backgroundColor: colors.lavender, borderRadius: 22, paddingVertical: 12, gap: 7 },
  header: { textAlign: 'center', color: colors.violetDark },
  item: { alignItems: 'center', gap: 6, paddingHorizontal: 10 },
  name: { fontFamily: fonts.bold, textAlign: 'center' },
  arrow: { position: 'absolute', top: 60, borderColor: colors.violetEdge, borderBottomWidth: 3, minHeight: 44, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 5 },
  dot: { height: 7, width: 7, borderRadius: 4, backgroundColor: colors.violetEdge },
  active: { width: 20, backgroundColor: colors.violet },
  footer: { color: colors.violetDark, textAlign: 'center' },
});

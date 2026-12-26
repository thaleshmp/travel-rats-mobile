import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useReducedMotion } from 'react-native-reanimated';
import { Species, Traveler } from '../../components/illustrations/Traveler';
import { Button, Label, Tactile } from '../../design-system/components';
import { Icon } from '../../design-system/Icon';
import { PageHeader } from '../../design-system/PageHeader';
import { colors, fonts, radius, space } from '../../design-system/tokens';
import { appearance } from '../shop/catalog';
import { useWardrobe } from '../shop/WardrobeProvider';

// Prototype only: the choice stays on this screen and does not change the Home avatar.
const characters: { species: Species; name: string; tagline: string; tint: string; ink: string }[] = [
  { species: 'rat', name: 'Ratinho', tagline: 'Curioso por natureza', tint: colors.lavender, ink: colors.violetDark },
  { species: 'hamster', name: 'Hamster', tagline: 'Pequeno e incansável', tint: colors.peach, ink: colors.peachInk },
  { species: 'bunny', name: 'Coelhinha', tagline: 'Sempre um pulo à frente', tint: '#FBE6EE', ink: '#A9476B' },
  { species: 'cat', name: 'Gatinho', tagline: 'Explorador dos telhados', tint: colors.gold, ink: colors.goldInk },
  { species: 'gator', name: 'Jacarezinho', tagline: 'De rio em rio pelo mundo', tint: '#D9F6EB', ink: '#216452' },
  { species: 'kangaroo', name: 'Canguru', tagline: 'O mundo cabe na minha bolsa', tint: '#FFE7D6', ink: '#914928' },
  { species: 'capybara', name: 'Capivara', tagline: 'Sem pressa, sempre em frente', tint: '#DDF3E6', ink: '#32644C' },
  { species: 'rhino', name: 'Rinoceronte', tagline: 'Abrindo trilhas pelo mundo', tint: '#F3E8FF', ink: '#59427C' },
];

export default function CharacterPicker({ onBack }: { onBack?: () => void }) {
  const { wardrobe } = useWardrobe();
  const look = appearance(wardrobe);
  const { width } = useWindowDimensions();
  const reduced = useReducedMotion();
  const cardWidth = Math.min(300, width * 0.68);
  const gap = space.md;
  const interval = cardWidth + gap;
  const sidePadding = (width - cardWidth) / 2;
  const scrollX = useRef(new Animated.Value(0)).current;
  const list = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<Species>('rat');
  const current = characters[index];

  // Gentle bob on the centered character.
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(bob, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [bob, reduced]);

  function goTo(next: number) {
    const target = Math.max(0, Math.min(characters.length - 1, next));
    setIndex(target);
    list.current?.scrollTo({ x: target * interval, animated: !reduced });
  }

  return <SafeAreaView style={styles.screen}>
    <PageHeader title="Escolha seu viajante" onBack={onBack} right={<Label variant="small" style={styles.preview}>Protótipo</Label>} />
    <View style={styles.body}>
      <Animated.ScrollView ref={list} horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}
        snapToInterval={interval} decelerationRate="fast" disableIntervalMomentum
        contentContainerStyle={{ paddingHorizontal: sidePadding, gap, alignItems: 'center' }}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: true })}
        onMomentumScrollEnd={e => setIndex(Math.round(e.nativeEvent.contentOffset.x / interval))}>
        {characters.map((item, i) => {
          const range = [(i - 1) * interval, i * interval, (i + 1) * interval];
          const scale = scrollX.interpolate({ inputRange: range, outputRange: [0.84, 1, 0.84], extrapolate: 'clamp' });
          const opacity = scrollX.interpolate({ inputRange: range, outputRange: [0.45, 1, 0.45], extrapolate: 'clamp' });
          const lift = i === index ? bob.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) : 0;
          return <Animated.View key={item.species} style={{ width: cardWidth, opacity, transform: [{ scale }] }}>
            <Tactile accessibilityLabel={`${item.name}. ${item.tagline}`} accessibilityState={{ selected: i === index }}
              onPress={() => goTo(i)} style={[styles.card, { backgroundColor: item.tint, borderColor: i === index ? item.ink : 'transparent' }]}>
              {chosen === item.species && <View style={[styles.badge, { backgroundColor: item.ink }]}>
                <Icon name="check" size={14} color={colors.surface} />
              </View>}
              <View style={styles.halo} />
              <Animated.View style={{ transform: [{ translateY: lift }] }}>
                <Traveler size={cardWidth * 0.72} species={item.species} {...look} />
              </Animated.View>
            </Tactile>
          </Animated.View>;
        })}
      </Animated.ScrollView>

      <View style={styles.dots}>
        {characters.map((item, i) => <Tactile key={item.species} accessibilityLabel={`Ver ${item.name}`} onPress={() => goTo(i)} style={styles.dotTarget}>
          <View style={[styles.dot, i === index && { width: 22, backgroundColor: current.ink }]} />
        </Tactile>)}
      </View>

      <View style={styles.info} accessibilityLiveRegion="polite">
        <View style={styles.nameRow}>
          <Tactile accessibilityLabel="Anterior" disabled={index === 0} onPress={() => goTo(index - 1)} style={styles.arrow}>
            <View style={{ transform: [{ rotate: '180deg' }] }}><Icon name="chevron" size={18} color={colors.violetDark} /></View>
          </Tactile>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Label variant="title" style={{ color: current.ink }}>{current.name}</Label>
            <Label style={styles.tagline}>{current.tagline}</Label>
          </View>
          <Tactile accessibilityLabel="Próximo" disabled={index === characters.length - 1} onPress={() => goTo(index + 1)} style={styles.arrow}>
            <Icon name="chevron" size={18} color={colors.violetDark} />
          </Tactile>
        </View>
      </View>
    </View>
    <View style={styles.footer}>
      <Button icon="check" onPress={() => setChosen(current.species)}>
        {chosen === current.species ? `${current.name} selecionado` : `Escolher ${current.name}`}
      </Button>
      <Label variant="small" style={styles.note}>Prévia de teste: a escolha não altera o viajante da Home.</Label>
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  preview: { color: colors.muted, backgroundColor: colors.line, borderRadius: 6, paddingHorizontal: 8, fontSize: 11 },
  body: { flex: 1, justifyContent: 'center' },
  card: { aspectRatio: 0.82, borderRadius: radius.lg, borderWidth: 3, borderBottomWidth: 8, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: space.lg, overflow: 'hidden' },
  halo: { position: 'absolute', width: '86%', aspectRatio: 1, borderRadius: 999, backgroundColor: '#FFFFFF80', top: '14%' },
  badge: { position: 'absolute', top: 12, right: 12, zIndex: 1, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', marginTop: space.sm },
  dotTarget: { borderWidth: 0, borderBottomWidth: 0, minHeight: 28, minWidth: 28, paddingHorizontal: 3 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.line },
  info: { width: '100%', maxWidth: 420, alignSelf: 'center', paddingHorizontal: space.xl, marginTop: space.md },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  arrow: { width: 44, height: 44, backgroundColor: colors.lavender, borderColor: colors.violetEdge, borderBottomWidth: 3 },
  tagline: { color: colors.muted, fontFamily: fonts.bold },
  footer: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: space.xl, paddingBottom: space.md, gap: space.sm },
  note: { textAlign: 'center', color: colors.muted },
});

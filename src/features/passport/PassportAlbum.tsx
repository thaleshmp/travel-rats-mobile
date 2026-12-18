import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import { Label } from '../../design-system/components';
import { Icon } from '../../design-system/Icon';
import { colors, fonts } from '../../design-system/tokens';
import { useWardrobe } from '../shop/WardrobeProvider';
import { BadgeMedallion } from './BadgeMedallion';
import { isEarned, type Stamp } from './demo';

export default function PassportAlbum() {
  const router = useRouter();
  const { countries } = useWardrobe();
  const { width, height } = useWindowDimensions();
  const [force, setForce] = useState(false);
  const [page, setPage] = useState(0);
  const [frame, setFrame] = useState({ width: 0, height: 0 });
  const [detail, setDetail] = useState<{ city: string; stamp: Stamp } | null>(null);
  const book = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const country = countries[page];
  const stamps = country.cities.flatMap(city => city.stamps);
  const size = Math.max(40, Math.min(98, (frame.width - 92) / 8, (frame.height - 98) / 2));
  const exit = () => router.canGoBack() ? router.back() : router.replace('/');
  const list = () => router.push('/passaporte/lista');
  function turn(delta: number) {
    book.current?.scrollTo({ x: (page + delta) * frame.width, animated: true });
  }
  return <SafeAreaView style={s.screen}>
    <Stack.Screen options={{ orientation: force ? 'landscape' : 'default' }} />
    {width <= height ? <ScrollView contentContainerStyle={s.prompt}>
      <View style={s.cover}>
        <Label variant="eyebrow" style={s.gold}>TRAVEL RATS</Label>
        <Icon name="passport" size={62} color={colors.goldEdge} />
        <Label style={s.gold}>PASSAPORTE</Label>
      </View>
      <Label variant="heading" style={s.light}>Vire o celular de lado</Label>
      <Label style={s.light}>Seu passaporte abre na horizontal.</Label>
      <Pressable accessibilityRole="button" onPress={() => setForce(true)} style={s.primary}>
        <Label style={s.bold}>Abrir na horizontal</Label>
      </Pressable>
      <Pressable onPress={list} style={s.control}><Label style={s.gold}>Ver em lista</Label></Pressable>
      <Pressable onPress={exit} style={s.control}><Label style={s.light}>Voltar</Label></Pressable>
    </ScrollView> : <>
      <View style={s.bar}>
        <Pressable accessibilityLabel="Voltar" onPress={exit} style={s.control}>
          <View style={s.reverse}><Icon name="arrow" color={colors.gold} size={22} /></View>
        </Pressable>
        <Label variant="heading" style={s.light}>{country.flag}  {country.name}</Label>
        <Label variant="small" style={s.gold}>{stamps.filter(isEarned).length}/{stamps.length} carimbos</Label>
        <Pressable onPress={list} style={s.control}><Label style={s.gold}>Lista</Label></Pressable>
      </View>
      <View style={s.binding} onLayout={e => setFrame(e.nativeEvent.layout)}>
        {frame.width > 0 && <ScrollView ref={book} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
          onContentSizeChange={() => book.current?.scrollTo({ x: page * frame.width, animated: false })}
          onScroll={e => setPage(Math.max(0, Math.min(countries.length - 1, Math.round(e.nativeEvent.contentOffset.x / frame.width))))}
          scrollEventThrottle={32}>
          {countries.map((entry, index) => <View key={entry.id} style={[s.spread, { width: frame.width }]}>
            {entry.cities.map((city, side) => <ScrollView key={city.id} style={[s.paper, side === 1 && s.right]}
              contentContainerStyle={s.leaf} showsVerticalScrollIndicator={false}>
              <View style={s.title}>
                <Label variant="heading" style={s.ink}>{city.name}</Label>
                <Label variant="small" style={s.ink}>{city.places.length} lugares</Label>
              </View>
              <View style={s.grid}>
                {city.stamps.map(stamp => <Pressable key={stamp.kind} accessibilityRole="button"
                  accessibilityLabel={city.name + ', ' + stamp.name + ', ' + stamp.progress + ' de ' + stamp.target}
                  onPress={() => setDetail({ city: city.name, stamp })} style={[s.slot, { height: size + 12 }]}>
                  <BadgeMedallion stamp={stamp} size={size} />
                </Pressable>)}
              </View>
              <Label variant="eyebrow" style={s.folio}>{entry.name.toUpperCase()}  ·  {String(index * 2 + side + 1).padStart(2, '0')}</Label>
            </ScrollView>)}
          </View>)}
        </ScrollView>}
      </View>
      <View style={s.bar}>
        <Pressable accessibilityLabel="País anterior" disabled={!page} style={[s.control, s.reverse, !page && s.dim]} onPress={() => turn(-1)}>
          <Icon name="chevron" color={colors.gold} size={23} />
        </Pressable>
        <Label variant="small" style={s.light}>Deslize para virar a página  ·  {page + 1}/{countries.length}</Label>
        <Pressable accessibilityLabel="Próximo país" disabled={page === countries.length - 1} style={[s.control, page === countries.length - 1 && s.dim]} onPress={() => turn(1)}>
          <Icon name="chevron" color={colors.gold} size={23} />
        </Pressable>
      </View>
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
  </SafeAreaView>;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#302343', paddingHorizontal: 10 },
  prompt: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 20, gap: 10 },
  cover: { backgroundColor: '#493463', borderRadius: 16, padding: 22, alignItems: 'center', gap: 18, borderWidth: 2,
    borderLeftWidth: 7, borderColor: '#C6A368', transform: [{ rotate: '-8deg' }], marginBottom: 24 },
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
  folio: { color: '#886E49', textAlign: 'center', fontSize: 10 },
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: '#1C122CBF', justifyContent: 'center', alignItems: 'center' },
  detail: { flexGrow: 0, width: '75%', maxWidth: 420, maxHeight: '90%', borderRadius: 22, backgroundColor: '#FFFAEC' },
  content: { alignItems: 'center', padding: 16, gap: 5 },
});

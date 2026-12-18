import { useId, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { Label } from '../../design-system/components';
import { colors, fonts } from '../../design-system/tokens';
import { hasVisited, type PassportCountry } from './demo';

// Each pin has its own outline and enamel motif.
const pins = [
  ['Europa', 'M40 4 70 15V37Q70 61 40 75Q10 61 10 37V15Z', 'M19 54H61M22 52V26H31V32H36V20H44V32H49V26H58V52M34 53V46A6 6 0 0 1 46 46V53'],
  ['África', 'M40 3 52 15 69 14 68 31 77 41 65 54 62 68 46 68 34 76 22 64 9 61 12 45 4 32 18 23 23 9Z', 'M19 55H61M40 54V39L30 33M40 44L51 34M19 33Q17 23 29 24Q39 12 49 23Q63 22 62 33Z'],
  ['Ásia', 'M40 3Q51 10 54 24L70 16V35L76 45Q66 70 40 74Q14 70 4 45L10 35V16L26 24Q29 10 40 3Z', 'M40 58Q19 55 17 35Q32 37 40 58Q48 37 63 35Q61 55 40 58ZM32 40Q30 32 40 19Q50 32 48 40'],
  ['América do Norte', 'M40 3 72 22V58L40 76 8 58V22Z', 'M16 53 33 23 44 41 51 30 65 53ZM26 36 33 39 38 32M46 23H56'],
  ['América do Sul', 'M40 4Q64 5 72 29L59 56 40 76 21 56 8 29Q16 5 40 4Z', 'M20 53H60V45H52V37H46V29H34V37H28V45H20ZM40 29V17M36 21H44M40 52V45'],
  ['Oceania', 'M7 43Q5 10 40 6Q75 10 73 43L63 64 40 74 17 64Z', 'M16 46Q25 47 32 33Q43 13 61 32Q39 26 45 44Q51 51 63 45M20 53Q30 60 40 52Q50 60 60 53'],
] as const;
const tiers = [
  { name: 'Bronze', goal: 2, rim: '#FFCA91', base: '#A45129' },
  { name: 'Prata', goal: 5, rim: '#F3FAFF', base: '#627B9B' },
  { name: 'Ouro', goal: 10, rim: '#FFF49F', base: '#BE790C' },
];
const locked = { name: 'Bloqueada', rim: '#B3A4C8', base: '#534269' };

function Pin({ pin, metal }: { pin: typeof pins[number]; metal: typeof locked }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return <Svg width={76} height={76} viewBox="0 0 80 82" aria-hidden>
    <Defs><LinearGradient id={id} x1="0%" y1="0%" x2="80%" y2="100%">
      <Stop offset="0" stopColor={metal.rim} /><Stop offset=".65" stopColor={metal.base} />
      <Stop offset="1" stopColor={metal.rim} />
    </LinearGradient></Defs>
    <Path d={pin[1]} transform="translate(0 4)" fill="#23182F" stroke="#23182F" strokeWidth={4} strokeLinejoin="round" />
    <Path d={pin[1]} fill={`url(#${id})`} stroke={metal.rim} strokeWidth={3} strokeLinejoin="round" />
    <Path d={pin[1]} transform="translate(6 6) scale(.85)" fill={metal.base} stroke={metal.rim} strokeWidth={1.5} />
    <Path d={pin[2]} fill="none" stroke={metal.rim} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>;
}

export function ContinentBadges({ countries }: { countries: PassportCountry[] }) {
  const [selected, setSelected] = useState('Europa');
  const collection = pins.map(pin => {
    const available = countries.filter(country => country.continent === pin[0]);
    const count = available.filter(hasVisited).length;
    const metal = tiers.filter(tier => count >= tier.goal).pop() ?? locked;
    return { pin, count, total: available.length, metal };
  });
  const active = collection.find(item => item.pin[0] === selected)!;
  const next = tiers.find(tier => active.count < tier.goal);
  return <View style={s.case}>
    <Label variant="heading" style={s.title}>Insígnias continentais</Label>
    <View style={s.grid}>
      {collection.map(({ pin, count, total, metal }) => (
        <Pressable key={pin[0]} accessibilityRole="button" accessibilityState={{ selected: pin[0] === selected }}
          accessibilityLabel={pin[0] + ', ' + metal.name + ', ' + count + ' países visitados'}
          onPress={() => setSelected(pin[0])} style={[s.slot, pin[0] === selected && s.selected]}>
          <Pin pin={pin} metal={metal} />
          <Label variant="small" style={s.name}>{pin[0]}</Label>
          <Label variant="small" style={{ color: metal.rim }}>{total ? count + '/' + total : 'Em breve'}</Label>
        </Pressable>
      ))}
    </View>
    <View style={s.info} accessibilityLiveRegion="polite">
      <Label style={s.title}>{selected} · {active.metal.name}</Label>
      <Label variant="small" style={s.copy}>{!active.total ? 'Ainda não há destinos neste continente.' :
        next ? `${active.count} de ${active.total} países visitados · ${next.name} com ${next.goal} países` : 'Você conquistou o ouro!'}</Label>
    </View>
  </View>;
}

const s = StyleSheet.create({
  case: { width: '100%', maxWidth: 450, gap: 12, paddingVertical: 14, paddingHorizontal: 6, backgroundColor: '#403058',
    borderColor: '#79608C', borderRadius: 24, borderWidth: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  slot: { width: '33.33%', alignItems: 'center', paddingVertical: 6, borderWidth: 1, borderColor: 'transparent', borderRadius: 16 },
  selected: { backgroundColor: '#584272', borderColor: colors.goldEdge },
  name: { color: colors.canvas, textAlign: 'center', fontFamily: fonts.bold, minHeight: 36, textAlignVertical: 'center' },
  title: { color: colors.gold, fontFamily: fonts.bold, textAlign: 'center' },
  info: { backgroundColor: '#302343', borderRadius: 16, padding: 10, marginHorizontal: 6 },
  copy: { color: colors.canvas, textAlign: 'center' },
});

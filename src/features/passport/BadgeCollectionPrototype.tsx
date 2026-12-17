import { useWardrobe } from '../shop/WardrobeProvider';
import { useState } from 'react';
import { DimensionValue, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Label, Progress, Tactile } from '../../design-system/components';
import { Icon } from '../../design-system/Icon';
import { colors, fonts } from '../../design-system/tokens';

import { BadgeEntry, badgeEntries } from './badgeCollection';
import { BadgeMedallion, badgeStateLabel as stateLabel } from './BadgeMedallion';
import { passportStyles } from './PassportScreen';

function Medallion({ entry, size }: { entry: BadgeEntry; size: number }) {
  return <BadgeMedallion stamp={entry.stamp} size={size} />;
}

function BadgeTile({ entry, onPress, width = 92, showCity = true }: { entry: BadgeEntry; onPress: () => void; width?: DimensionValue; showCity?: boolean }) {
  return <Tactile onPress={onPress} accessibilityLabel={`${entry.stamp.name}, ${entry.city}. ${stateLabel[entry.state]}. Ver detalhes`} style={[styles.tile, { width }]}>
    <Medallion entry={entry} size={64} />
    <Label numberOfLines={2} style={[styles.tileName, entry.state === 'not-started' && { color: colors.muted }]}>{entry.stamp.name}</Label>
    {showCity && <Label style={styles.tileCity}>{entry.city.toUpperCase()}</Label>}
  </Tactile>;
}

export default function BadgeCollectionPrototype() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { countries: passportCountries } = useWardrobe();
  const country = passportCountries.find(item => item.id === 'portugal')!;
  const entries = badgeEntries(country.cities);
  const earned = entries.filter(entry => entry.state === 'earned').length;
  const [selected, setSelected] = useState<BadgeEntry | null>(null);
  const [showAll, setShowAll] = useState(false);
  return <SafeAreaView style={styles.screen}>
    <View style={styles.header}>
      <Tactile accessibilityLabel="Voltar ao passaporte" onPress={() => router.canGoBack() ? router.back() : router.replace('/passaporte')} style={styles.back}><View style={{ transform: [{ rotate: '180deg' }] }}><Icon name="arrow" size={20} /></View></Tactile>
      <Label style={styles.headerTitle}>Coleção de badges</Label><Label variant="small" style={styles.preview}>Protótipo</Label>
    </View>
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.panel}>
        <View style={styles.panelHeader}>
          <View style={styles.flag}><Label style={{ fontSize: 28, lineHeight: 36 }}>{country.flag}</Label></View>
          <View style={{ flex: 1 }}><Label variant="heading">{country.name}</Label><Label variant="small" style={{ color: colors.muted }}>{country.cities.map(city => city.name).join(' · ')}</Label></View>
          <View style={styles.score}><Label style={styles.scoreValue}>{earned}/{entries.length}</Label><Label style={styles.scoreLabel}>BADGES</Label></View>
        </View>
        <Progress value={earned} total={entries.length} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rail} accessibilityLabel={`Badges de ${country.name}`}>
          {entries.map(entry => <BadgeTile key={entry.id} entry={entry} onPress={() => setSelected(entry)} />)}
        </ScrollView>
        <View style={styles.panelFooter}>
          <Label variant="small" style={{ color: colors.muted, flex: 1 }}>Deslize para ver todas</Label>
          <Tactile onPress={() => setShowAll(true)} style={styles.allButton}><Label style={styles.allLabel}>Ver coleção</Label><Icon name="chevron" size={14} color={colors.violetDark} /></Tactile>
        </View>
      </View>
      <View style={styles.legend}>{(['earned', 'in-progress', 'not-started'] as const).map(state => <Label key={state} variant="small" style={{ color: colors.muted }}>{state === 'earned' ? '● ' : state === 'in-progress' ? '◐ ' : '○ '}{stateLabel[state]}</Label>)}</View>
      <Label variant="small" style={styles.demo}>Protótipo com conquistas de exemplo.</Label>
    </ScrollView>

    <Modal visible={showAll} animationType="slide" onRequestClose={() => setShowAll(false)}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}><Label style={styles.headerTitle}>{country.flag} {country.name} · {earned}/{entries.length}</Label><Tactile accessibilityLabel="Fechar coleção" onPress={() => setShowAll(false)} style={styles.back}><Icon name="close" size={20} /></Tactile></View>
        <ScrollView contentContainerStyle={styles.page}>
          {country.cities.map(city => <View key={city.id} style={{ gap: 10 }}>
            <Label variant="eyebrow" style={{ color: colors.violet }}>{city.name.toUpperCase()}</Label>
            <View style={styles.grid}>{entries.filter(entry => entry.city === city.name).map(entry => <BadgeTile key={entry.id} entry={entry} width="33.33%" showCity={false} onPress={() => setSelected(entry)} />)}</View>
          </View>)}
        </ScrollView>
        <DetailSheet entry={selected} bottom={insets.bottom} onClose={() => setSelected(null)} />
      </SafeAreaView>
    </Modal>
    {!showAll && <DetailSheet entry={selected} bottom={insets.bottom} onClose={() => setSelected(null)} />}
  </SafeAreaView>;
}

function DetailSheet({ entry, bottom, onClose }: { entry: BadgeEntry | null; bottom: number; onClose: () => void }) {
  return <Modal visible={entry !== null} transparent animationType="fade" onRequestClose={onClose}>
    <View style={styles.overlay}>
      <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel="Fechar detalhes" onPress={onClose} />
      {entry && <View accessibilityViewIsModal style={[styles.sheet, { paddingBottom: Math.max(24, bottom) }]}>
        <Medallion entry={entry} size={96} />
        <Label variant="eyebrow" style={{ color: colors.violet }}>{entry.city.toUpperCase()} · {stateLabel[entry.state].toUpperCase()}</Label>
        <Label variant="heading" accessibilityRole="header">{entry.stamp.name}</Label>
        <Label style={{ color: colors.muted, textAlign: 'center' }}>{entry.stamp.rule}</Label>
        <View style={{ alignSelf: 'stretch', gap: 6 }}>
          <Progress value={Math.min(entry.stamp.progress, entry.stamp.target)} total={entry.stamp.target} />
          <Label variant="small" style={{ color: colors.muted, textAlign: 'center' }}>{Math.min(entry.stamp.progress, entry.stamp.target)} de {entry.stamp.target}</Label>
        </View>
        <Button onPress={onClose} icon="check">Entendi</Button>
      </View>}
    </View>
  </Modal>;
}

const styles = StyleSheet.create({
  ...passportStyles,
  page: { width: '100%', maxWidth: 480, alignSelf: 'center', padding: 20, gap: 16 },
  panel: { backgroundColor: colors.surface, borderRadius: 24, borderWidth: 2, borderBottomWidth: 6, borderColor: colors.line, paddingVertical: 16, gap: 12, overflow: 'hidden' },
  panelHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 },
  flag: { width: 48, height: 56, borderRadius: 12, backgroundColor: '#F5F0E6', alignItems: 'center', justifyContent: 'center' },
  score: { alignItems: 'center', backgroundColor: colors.lavender, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 6 },
  scoreValue: { fontFamily: fonts.display, fontSize: 20, lineHeight: 24, color: colors.violetDark },
  scoreLabel: { fontFamily: fonts.bold, fontSize: 8, letterSpacing: 1, color: colors.violetDark },
  rail: { paddingHorizontal: 16, gap: 6 },
  tile: { borderWidth: 0, borderBottomWidth: 0, backgroundColor: 'transparent', alignItems: 'center', paddingVertical: 6, gap: 6 },
  tileName: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 15, textAlign: 'center', marginTop: 4 },
  tileCity: { fontFamily: fonts.bold, fontSize: 8, letterSpacing: 1, color: colors.muted },
  panelFooter: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 },
  allButton: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: colors.lavender, borderColor: colors.violetEdge },
  allLabel: { fontFamily: fonts.bold, fontSize: 13, color: colors.violetDark },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 14, flexWrap: 'wrap' },
  demo: { color: colors.muted, textAlign: 'center', fontSize: 11 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 },
  overlay: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: '#302C4266' },
  sheet: { width: '100%', maxWidth: 480, backgroundColor: colors.canvas, padding: 24, gap: 12, alignItems: 'center', borderTopLeftRadius: 32, borderTopRightRadius: 32 },
});

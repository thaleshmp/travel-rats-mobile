import { useWardrobe } from '../src/features/shop/WardrobeProvider';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { type Destination } from '../src/demo/destinations';
import { Button, Label, Progress, Surface, Tactile } from '../src/design-system/components';
import { colors, fonts, space } from '../src/design-system/tokens';
import { Icon } from '../src/design-system/Icon';
import { Lisbon } from '../src/components/illustrations/Lisbon';

const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();


export default function ExploreScreen() {
  const { destinations, activeCity: nearby } = useWardrobe();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const term = normalize(query);
  const matches = destinations.filter(city => normalize(city.name + ' ' + city.country).includes(term));
  const open = (city: Destination) => router.push({ pathname: '/roteiro-v2', params: { city: city.id } });

  function section(title: string, cities: Destination[]) {
    if (!cities.length) return null;
    return <View style={{ gap: space.sm }}>
      <Label variant="eyebrow" style={styles.section}>{title}</Label>
      {cities.map(city => (
        <Tactile key={city.id} onPress={() => open(city)} style={styles.row}>
          <Label style={{ fontSize: 24 }}>{city.flag}</Label>
          <View style={{ flex: 1 }}>
            <Label style={{ fontFamily: fonts.bold }}>{city.name}</Label>
            <Label variant="small" style={styles.muted}>{city.country}</Label>
          </View>
          <Label variant="small" style={{ color: city.visited ? colors.greenInk : colors.muted }}>
            {city.visitedCount}/{city.spots.length} lugares
          </Label>
          <Icon name="chevron" size={18} color={colors.violet} />
        </Tactile>
      ))}
    </View>;
  }

  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }}>
    <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={styles.page}>
      <View style={styles.header}>
        <Tactile accessibilityLabel="Voltar" onPress={() => router.canGoBack() ? router.back() : router.replace('/')} style={styles.back}>
          <View style={{ transform: [{ rotate: '180deg' }] }}><Icon name="arrow" size={20} /></View>
        </Tactile>
        <Label variant="title" accessibilityRole="header">Explorar</Label>
      </View>
      <View style={styles.search}>
        <Icon name="globe" size={21} color={colors.violet} />
        <TextInput value={query} onChangeText={setQuery} accessibilityLabel="Buscar cidade ou país"
          placeholder="Buscar cidade ou país" placeholderTextColor={colors.muted} returnKeyType="search"
          autoCorrect={false} style={{ flex: 1, color: colors.ink, fontFamily: fonts.body, fontSize: 16, minHeight: 48 }} />
        {!!query && <Tactile accessibilityLabel="Limpar busca" onPress={() => setQuery('')} style={styles.clear}><Icon name="close" size={18} /></Tactile>}
      </View>
      {term ? section('RESULTADOS', matches) ?? <Label style={styles.muted}>Nenhum destino encontrado. Tente outra cidade ou país.</Label> : <>
        <View style={{ gap: space.sm }}>
          <Label variant="eyebrow" style={styles.section}>PERTO DE VOCÊ</Label>
          <Surface style={{ gap: space.md, padding: space.lg }}>
            <View style={styles.header}>
              <View style={{ flex: 1 }}>
                <Label variant="heading">{nearby.name} {nearby.flag}</Label>
                <Label variant="small" style={styles.muted}>{nearby.visitedCount} de {nearby.spots.length} lugares visitados</Label>
              </View>
              {nearby.id === 'lisboa' && <Lisbon width={92} height={60} />}
            </View>
            <Progress value={nearby.visitedCount} total={nearby.spots.length} />
            <Button onPress={() => open(nearby)}>{`Explorar ${nearby.name}`}</Button>
          </Surface>
          <Label variant="small" style={styles.muted}>Localização simulada em {nearby.name}</Label>
        </View>
        {section('CONTINUE EXPLORANDO', destinations.filter(city => city !== nearby && city.visited))}
        {section('DESCUBRA O MUNDO', destinations.filter(city => city !== nearby && !city.visited))}
      </>}
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  page: { width: '100%', maxWidth: 480, alignSelf: 'center', padding: space.xl, gap: space.lg },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  back: { width: 44, height: 44, backgroundColor: colors.surface, borderColor: colors.line },
  search: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md, backgroundColor: colors.surface, borderColor: colors.violetEdge, borderWidth: 2, borderRadius: 16 },
  clear: { width: 36, height: 40, borderWidth: 0, borderBottomWidth: 0 },
  section: { color: colors.violetDark },
  row: { flexDirection: 'row', gap: space.sm, padding: space.md, backgroundColor: colors.surface, borderColor: colors.line },
  muted: { color: colors.muted },
});

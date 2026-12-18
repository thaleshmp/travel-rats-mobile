import { useWardrobe } from '../shop/WardrobeProvider';
import { useMemo, useState } from 'react';
import { Pressable, SectionList, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Label, Tactile } from '../../design-system/components';
import { Icon } from '../../design-system/Icon';
import { colors, fonts } from '../../design-system/tokens';


const filters = ['Todos', 'Visitados', 'Por visitar'] as const;
const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, 'pt');

export default function PassportScreen() {
  const router = useRouter();
  const { countries, destinations } = useWardrobe();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<typeof filters[number]>('Todos');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const term = normalize(query);
  const catalog = useMemo(() => {
    const cities = new Map(destinations.map(city => [city.id, city]));
    return countries.map(country => ({
      ...country,
      cities: country.cities.map(city => cities.get(city.id)!).sort(byName),
      visited: country.cities.filter(city => city.visited).length,
    })).sort(byName);
  }, [countries, destinations]);

  const groups = useMemo(() => {
    const matches = catalog.flatMap(country => {
      if (filter === 'Visitados' && !country.visited || filter === 'Por visitar' && country.visited) return [];
      const all = !term || normalize(country.continent + ' ' + country.name).includes(term);
      const cities = country.cities.flatMap(city => {
        const match = all || normalize(city.name).includes(term);
        const places = match ? city.spots : city.spots.filter(spot => normalize(spot.name).includes(term));
        return places.length ? [{ ...city, placesToShow: places, showSpots: !match }] : [];
      });
      return cities.length ? [{ ...country, results: cities, showCities: !all }] : [];
    });
    const continents = new Map<string, typeof matches>();
    for (const country of matches) {
      if (!continents.has(country.continent)) continents.set(country.continent, []);
      continents.get(country.continent)!.push(country);
    }
    return Array.from(continents, ([name, rows]) => ({ name, rows })).sort(byName);
  }, [catalog, filter, term]);

  function toggle(key: string, open: boolean) {
    setExpanded(old => ({ ...old, [key]: !open }));
  }
  function chevron(open: boolean) {
    return <View style={{ transform: [{ rotate: open ? '-90deg' : '90deg' }] }}><Icon name="chevron" size={17} color={colors.violetDark} /></View>;
  }
  return <SafeAreaView style={styles.screen}>
    <View style={styles.header}>
      <Tactile accessibilityLabel="Voltar ao passaporte" onPress={() => router.canGoBack() ? router.back() : router.replace('/passaporte')} style={styles.back}>
        <View style={{ transform: [{ rotate: '180deg' }] }}><Icon name="arrow" size={20} /></View>
      </Tactile>
      <Label variant="heading" style={{ flex: 1 }}>Cidades e lugares</Label>
    </View>
    <View style={styles.tools}>
      <View style={styles.search}>
        <TextInput value={query} onChangeText={value => { setQuery(value); setExpanded({}); }}
          placeholder="Continente, país, cidade ou lugar" placeholderTextColor={colors.muted}
          accessibilityLabel="Buscar destinos e lugares" autoCorrect={false} returnKeyType="search"
          style={{ flex: 1, color: colors.ink, fontFamily: fonts.body, fontSize: 15 }} />
        {!!query && <Pressable hitSlop={10} accessibilityLabel="Limpar busca" onPress={() => { setQuery(''); setExpanded({}); }}><Icon name="close" size={18} /></Pressable>}
      </View>
      <View style={styles.filters}>
        {filters.map(label => <Pressable accessibilityRole="button" key={label} accessibilityState={{ selected: filter === label }}
          onPress={() => { setFilter(label); setExpanded({}); }} style={[styles.chip, filter === label && styles.active]}>
          <Label variant="small" style={{ fontFamily: fonts.bold, color: filter === label ? colors.surface : colors.violetDark }}>{label}</Label>
        </Pressable>)}
      </View>
    </View>
    <SectionList style={styles.list} contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled"
      stickySectionHeadersEnabled={false} keyExtractor={country => country.id}
      sections={groups.map(group => {
        const open = expanded[group.name] ?? (groups.length === 1 || !!term);
        return { key: group.name, title: group.name, count: group.rows.length, open, data: open ? group.rows : [] };
      })}
      ListEmptyComponent={<Label style={{ textAlign: 'center', marginTop: 24 }}>Nenhum país encontrado. Tente outra busca ou filtro.</Label>}
      renderSectionHeader={({ section }) => (
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: section.open }}
          style={styles.continent} onPress={() => toggle(section.title, section.open)}>
          <Icon name="globe" size={22} color={colors.violetDark} />
          <Label variant="heading" style={{ flex: 1 }}>{section.title}</Label>
          <Label variant="small">{section.count} {section.count === 1 ? 'país' : 'países'}</Label>
          {chevron(section.open)}
        </Pressable>
      )}
      renderItem={({ item: country }) => {
        const show = expanded[country.id] ?? country.showCities;
        return <View style={{ marginBottom: 10 }}>
          <Tactile accessibilityState={{ expanded: show }} onPress={() => toggle(country.id, show)} style={styles.country}>
            <Label style={{ fontSize: 24, lineHeight: 32 }}>{country.flag}</Label>
            <Label style={{ flex: 1, fontFamily: fonts.bold }}>{country.name}</Label>
            <Label variant="small" style={{ color: country.visited ? colors.greenInk : colors.muted }}>
              {country.visited}/{country.cities.length} cidades
            </Label>
            {chevron(show)}
          </Tactile>
          {show && country.results.map(city => {
            const open = expanded[city.id] ?? city.showSpots;
            return <View key={city.id} style={{ marginLeft: 12 }}>
              <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => toggle(city.id, open)} style={styles.city}>
                <Label style={{ flex: 1, fontFamily: fonts.bold }}>{city.name}</Label>
                <Label variant="small">{city.visitedCount}/{city.spots.length} lugares</Label>
                {chevron(open)}
              </Pressable>
              {open && <View style={styles.places}>
              {city.placesToShow.map(spot => <View key={spot.name} style={styles.place}>
                <Icon name={spot.done ? 'pin-check' : 'pin'} color={spot.done ? colors.greenInk : colors.muted} size={19} />
                <Label accessibilityLabel={spot.name + (spot.done ? ', visitado' : ', não visitado')} style={{ flex: 1, color: spot.done ? colors.greenInk : colors.ink }}>{spot.name}</Label>
              </View>)}
              <Tactile style={styles.explore} onPress={() => router.push({ pathname: '/roteiro-v2', params: { city: city.id } })}>
                <Label style={{ fontFamily: fonts.bold, color: colors.violetDark }}>Explorar {city.name}</Label>
              </Tactile>
            </View>}
          </View>;
        })}
      </View>;
      }}
    />
  </SafeAreaView>;
}

export const passportStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  header: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 24, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: { width: 48, height: 48, backgroundColor: colors.surface, borderColor: colors.line },
  headerTitle: { flex: 1, fontFamily: fonts.bold, fontSize: 17 },
  preview: { color: colors.muted, backgroundColor: colors.line, borderRadius: 6, paddingHorizontal: 8, fontSize: 11 },
});
const styles = StyleSheet.create({
  ...passportStyles,
  tools: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 20, gap: 10, paddingBottom: 8 },
  search: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, minHeight: 46, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.line },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingVertical: 10, paddingHorizontal: 13, borderRadius: 22, backgroundColor: colors.lavender },
  active: { backgroundColor: colors.violet },
  list: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  page: { paddingHorizontal: 20, paddingBottom: 24 },
  continent: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  city: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 14, borderBottomWidth: 1, borderColor: colors.line },
  country: { flexDirection: 'row', padding: 14, gap: 12, backgroundColor: colors.surface, borderColor: colors.line, alignItems: 'center' },
  places: { padding: 14, gap: 14 },
  place: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  explore: { borderColor: colors.violetEdge, backgroundColor: colors.lavender },
});

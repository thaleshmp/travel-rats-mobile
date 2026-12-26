import { PageHeader } from '../../design-system/PageHeader';
import { LoadingOverlay } from '../../design-system/LoadingOverlay';
import CharacterPicker from '../character/CharacterPicker';
import { ProgressHistory } from './ProgressHistory';
import { useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Button, Label, Tactile } from '../../design-system/components';
import { colors, fonts } from '../../design-system/tokens';
import { GearArt } from '../../components/illustrations/Wearables';
import { Backdrop } from '../../components/illustrations/Backdrop';
import { Icon } from '../../design-system/Icon';
import { catalog } from '../shop/catalog';
import { useWardrobe } from '../shop/WardrobeProvider';
import { badges } from '../itinerary/progression';
import { canCheckIn, CHECK_IN_RADIUS_METERS, formatDistance, orderByProximity } from '../itinerary/proximity';

const sections = [
  ['Localização', 'Escolha a cidade, o lugar e a distância.', 'pin'],
  ['Medalhas', 'Prepare o próximo check-in ou complete a cidade.', 'medal'],
  ['Nível e estrelas', 'Teste a subida de nível ou aumente o saldo.', 'star'],
  ['Itens e fundos', 'Desbloqueie e equipe sem gastar estrelas.', 'shirt'],
  ['Histórico', 'Log de XP, estrelas e nível da sua conta.', 'route'],
  ['Personagens', 'Protótipo: escolha do viajante em carrossel.', 'star'],
  ['Sessão', 'Zere visitas ou restaure os dados iniciais.', 'route'],
] as const;
type Section = typeof sections[number][0];

export function DevPanel({ close }: { close: () => void }) {
  const { activeCity: city, destinations, simulate, equipItem, location, player, wardrobe, source, switchSource, resetAccount, busy, radius, setRadius } = useWardrobe();
  const router = useRouter();
  const nearest = orderByProximity(city.spots, location)[0];
  const inRange = canCheckIn({ done: false, distanceMeters: nearest.distanceMeters }, radius);
  const [selected, setSelected] = useState(nearest.name);
  const [list, setList] = useState(false);
  const [section, setSection] = useState<Section | null>(null);
  const [notice, setNotice] = useState('');
  function open(next: Section | null) {
    setSection(next);
    setList(false);
    setNotice('');
  }
  const spot = city.spots.find(s => s.name === selected) ?? nearest;
  function move(cityId: string, name: string, far = false) {
    setSelected(name);
    setList(false);
    simulate({ type: 'location', cityId, spot: name, far });
  }
  function prepare(count: number) {
    move(city.id, spot.name);
    simulate({ type: 'visits', count, spot: spot.name });
  }
  function chip(label: string, press: () => void, active = false) {
    return <Tactile key={label} onPress={press} accessibilityState={{ selected: active }}
      style={[styles.chip, active && styles.active]}>
      <Label variant="small" style={{ fontFamily: fonts.bold, color: active ? colors.surface : colors.violetDark }}>{label}</Label>
    </Tactile>;
  }
  async function change(next: 'account' | 'demo') {
    const ok = await switchSource(next);
    setSelected('');
    setNotice(ok ? (next === 'account' ? 'Usando o progresso da sua conta.' : 'Usando a demonstração local.')
      : 'Não foi possível conectar à API.');
  }
  function confirmReset() {
    Alert.alert('Zerar progresso?', 'Seus check-ins, XP, nível e estrelas na conta serão apagados.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Zerar', style: 'destructive', onPress: async () => {
        const ok = await resetAccount();
        setNotice(ok ? 'Progresso da conta zerado.' : 'Não foi possível zerar. Confira a API.');
      } },
    ]);
  }
  function back() {
    if (section) open(null);
    else close();
  }
  return <Modal animationType="slide" onRequestClose={back}>
    {section === 'Personagens' ? <CharacterPicker onBack={back} /> : <SafeAreaView style={styles.screen}>
      <PageHeader title={section ?? 'Simulador'} onBack={back} inset={2} />
      <View style={styles.summary}>
        <Label style={styles.strong}>{city.name} · {city.visitedCount}/{city.spots.length} lugares</Label>
        <Label variant="small">Nível {player.level} · {player.xp}/{player.targetXp} XP · {wardrobe.balance} ⭐</Label>
        <Label variant="small">Dados: {source === 'account' ? 'minha conta (Supabase)' : 'demonstração local'}</Label>
      </View>
      <ScrollView key={section ?? 'menu'} contentContainerStyle={styles.body}>
        {!section && <>
          <Label variant="eyebrow">O QUE VOCÊ QUER TESTAR?</Label>
          {sections.map(([title, detail, icon]) => (
            <Tactile key={title} style={styles.entry} onPress={() => open(title)}>
              <Icon name={icon} color={colors.violet} size={24} />
              <View style={{ flex: 1 }}>
                <Label style={styles.strong}>{title}</Label>
                <Label variant="small">{detail}</Label>
              </View>
              <Icon name="chevron" size={18} color={colors.violet} />
            </Tactile>
          ))}
          {chip('Sistema de design', () => { close(); router.push('/design'); })}
        </>}
        {section === 'Localização' && <>
          <Label variant="eyebrow">RAIO DE CHECK-IN</Label>
          <View style={styles.row}>
            {[CHECK_IN_RADIUS_METERS, 500, 1000, 3000, 5000].map(meters =>
              chip(formatDistance(meters), () => setRadius(meters), radius === meters))}
          </View>
          <Label variant="small">Padrão: 150 m. Apenas nesta sessão de desenvolvimento.</Label>
          <Label variant="eyebrow">CIDADE</Label>
          <View style={styles.row}>{destinations.map(c => chip(c.name, () => move(c.id,
            (c.spots.find(s => !s.done) ?? c.spots[0]).name), c.id === city.id))}</View>
          <Label variant="eyebrow">LUGAR</Label>
          {chip(list ? 'Ocultar lista' : 'Trocar lugar · ' + spot.name, () => setList(!list))}
          {list && city.spots.map(s => chip(s.name + (s.done ? ' · visitado' : ''), () => move(city.id, s.name), s.name === spot.name))}
          <Label variant="eyebrow">DISTÂNCIA</Label>
          <View style={styles.row}>
            {chip('No lugar', () => move(city.id, spot.name), nearest.distanceMeters === 0)}
            {chip('Fora do raio', () => move(city.id, spot.name, true), !inRange)}
          </View>
          <Label>Mais próximo: {nearest.name} · {formatDistance(nearest.distanceMeters)}</Label>
          <Label style={styles.strong}>{canCheckIn(nearest, radius) ? 'Check-in disponível na Home.' : !inRange ? 'Fora do raio de check-in.' : 'Este lugar já foi visitado.'}</Label>
        </>}
        {source === 'account' && (section === 'Medalhas' || section === 'Nível e estrelas') && <>
          <Label>Com a sua conta, medalhas, XP e nível vêm do servidor e só mudam com check-ins de verdade.</Label>
          <Label>Para preparar medalhas e subidas de nível, troque para a demonstração.</Label>
          {chip('Usar demonstração', () => void change('demo'))}
        </>}
        {source === 'demo' && section === 'Medalhas' && <>
          <Label>Escolha uma medalha para ficar a uma visita de conquistá-la. O simulador ajusta as visitas em {city.name} e coloca você em {spot.name}.</Label>
          {badges.map(b => {
            const goal = Math.ceil(city.spots.length * b.fraction);
            return chip(b.name + ' · preparar ' + (goal - 1) + ' de ' + goal + ' visitas', () => {
              prepare(goal - 1);
              setNotice('Tudo pronto para ' + b.name + '! Volte à Home e toque em Check-in.');
            });
          })}
          <Label variant="eyebrow">OUTRAS AÇÕES</Label>
          {chip('Completar ' + city.name, () => { prepare(city.spots.length); setNotice('Cidade completa, sem conceder recompensas.'); })}
          {chip('Zerar visitas em ' + city.name, () => { prepare(0); setNotice('Visitas da cidade zeradas.'); })}
        </>}
        {source === 'demo' && section === 'Nível e estrelas' && <>
          <Label>Para ver a animação, prepare o próximo nível e faça check-in em {spot.name} pela Home.</Label>
          {chip('Preparar subida de nível', () => {
            prepare(Math.min(city.visitedCount, city.spots.length - 1));
            simulate({ type: 'almost' });
            setNotice('Tudo pronto! Volte à Home e toque em Check-in.');
          })}
          <Label variant="eyebrow">ADICIONAR AGORA, SEM ANIMAÇÃO</Label>
          <View style={styles.row}>
            {chip('+100 XP', () => { simulate({ type: 'xp' }); setNotice('100 XP adicionados.'); })}
            {chip('+500 ⭐', () => { simulate({ type: 'stars' }); setNotice('500 estrelas adicionadas.'); })}
          </View>
        </>}
        {section === 'Itens e fundos' && <>
          <Label>Desbloquear adiciona o item ao Guarda-roupa, sem gastar estrelas nem exigir o nível indicado. Equipar muda o visual na Home.</Label>
          {catalog.map(item => {
            const owned = wardrobe.owned.includes(item.id);
            const equipped = wardrobe.equipped[item.category] === item.id;
            return <View key={item.id} style={styles.item}>
              {item.category === 'background' ? <Backdrop id={item.id} size={54} /> : <GearArt item={item} size={54} />}
              <View style={{ flex: 1, gap: 5 }}>
                <Label style={styles.strong}>{item.name}</Label>
                <Label variant="small" accessibilityLiveRegion="polite" style={{ color: equipped ? colors.greenInk : colors.ink }}>
                  {equipped ? '✓ Equipado na Home' : owned ? 'No Guarda-roupa' : 'Ainda não adquirido'}
                </Label>
                {!equipped && <Tactile accessibilityLabel={(owned ? 'Equipar ' : 'Desbloquear ') + item.name}
                  style={styles.chip} onPress={() => owned ? equipItem(item.id) : simulate({ type: 'unlock', id: item.id })}>
                  <Label variant="small" style={styles.strong}>{owned ? 'Equipar' : 'Desbloquear grátis'}</Label>
                </Tactile>}
              </View>
            </View>;
          })}
        </>}
        {section === 'Histórico' && (source === 'account' ? <ProgressHistory />
          : <Label>O histórico registra apenas o progresso da conta. Troque para "Minha conta" em Sessão.</Label>)}
        {section === 'Sessão' && <>
          <Label variant="eyebrow">FONTE DE DADOS</Label>
          <View style={styles.row}>
            {chip('Minha conta', () => void change('account'), source === 'account')}
            {chip('Demonstração', () => void change('demo'), source === 'demo')}
          </View>
          <Label variant="small">Minha conta salva o progresso no Supabase. A demonstração usa dados locais e libera todos os atalhos do simulador.</Label>
          {source === 'account' ? <>
            <Label>Apaga seus check-ins na conta e volta ao nível 1, sem estrelas.</Label>
            {chip('Zerar meu progresso na conta', confirmReset)}
          </> : <>
          <Label>Apaga as visitas de todas as cidades. Mantém o nível, o XP, as estrelas e os itens.</Label>
          {chip('Zerar todas as visitas', () => { simulate({ type: 'clear' }); setNotice('Visitas zeradas em todas as cidades.'); })}
          <Label>Volta ao início da demonstração, incluindo visitas, localização, nível, saldo e guarda-roupa.</Label>
          {chip('Restaurar sessão inicial', () => {
            simulate({ type: 'reset' });
            setSelected('');
            setNotice('Sessão inicial restaurada.');
          })}
          </>}
        </>}
        {!!notice && <Label accessibilityLiveRegion="polite" style={styles.strong}>{notice}</Label>}
      </ScrollView>
      <Button onPress={close}>Voltar à Home</Button>
      <LoadingOverlay visible={busy} />
    </SafeAreaView>}
  </Modal>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas, paddingHorizontal: 18 },
  summary: { backgroundColor: colors.lavender, padding: 12, borderRadius: 16 },
  strong: { color: colors.violetDark, fontFamily: fonts.bold },
  entry: { flexDirection: 'row', gap: 12, padding: 14, borderColor: colors.line, backgroundColor: colors.surface, borderBottomWidth: 3 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 18 },
  body: { paddingVertical: 20, gap: 14 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderColor: colors.violetEdge, borderBottomWidth: 3, backgroundColor: colors.surface },
  active: { backgroundColor: colors.violet, borderColor: colors.violetDark },
});

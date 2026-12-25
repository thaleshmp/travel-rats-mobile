import { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Label, Tactile } from '../../design-system/components';
import { colors, fonts } from '../../design-system/tokens';
import { spotId } from '../../demo/destinations';
import { Auth } from '../../lib/AuthGate';
import { createApi, type ProgressEvent } from '../../lib/api';
import { useWardrobe } from '../shop/WardrobeProvider';

const api = createApi();
const when = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
const state = (s: ProgressEvent['before']) => `Nv ${s.level} · ${s.xp} XP · ${s.stars} ⭐`;
const signed = (n: number) => (n > 0 ? '+' : '') + n;

/** Development view of the account audit log (`progress_events`). */
export function ProgressHistory() {
  const { accessToken } = useContext(Auth);
  const { destinations } = useWardrobe();
  const [events, setEvents] = useState<ProgressEvent[] | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function load() {
    setError('');
    setLoading(true);
    api.history(accessToken).then(setEvents)
      .catch(() => setError('Não foi possível carregar o histórico.'))
      .finally(() => setLoading(false));
  }
  useEffect(load, [accessToken]);

  function place(event: ProgressEvent) {
    const city = destinations.find(item => item.id === event.cityId);
    const spot = city?.spots.find(item => spotId(city.id, item.name) === event.spotId);
    return spot?.name ?? city?.name ?? '';
  }
  function title(event: ProgressEvent) {
    switch (event.kind) {
      case 'check_in': return `Check-in · ${place(event)}`;
      case 'medal': return `Medalha de ${event.medal} · ${destinations.find(c => c.id === event.cityId)?.name ?? ''}`;
      case 'level_up': return `Subiu para o nível ${event.after.level}`;
      default: return 'Progresso zerado';
    }
  }

  if (error) return <><Label>{error}</Label><Tactile onPress={load} style={styles.retry}><Label style={styles.strong}>Tentar de novo</Label></Tactile></>;
  if (!events) return <ActivityIndicator size="large" color={colors.violet} accessibilityLabel="Carregando histórico" />;
  return <>
    <Label variant="small">Mais recente primeiro. Começa a contar a partir da criação do histórico.</Label>
    <View style={styles.top}>
      <Tactile onPress={load} disabled={loading} style={styles.retry}><Label style={styles.strong}>Atualizar</Label></Tactile>
      {loading && <ActivityIndicator color={colors.violet} accessibilityLabel="Atualizando" />}
    </View>
    {!events.length && <Label>Nenhum evento ainda. Faça um check-in.</Label>}
    {events.map(event => <View key={event.id} style={styles.row}>
      <View style={styles.top}>
        <Label style={[styles.strong, { flex: 1 }]}>{title(event)}</Label>
        <Label variant="small" style={{ color: colors.muted }}>{when.format(new Date(event.occurredAt))}</Label>
      </View>
      {(event.xpDelta !== 0 || event.starsDelta !== 0) && <Label variant="small" style={styles.delta}>
        {[event.xpDelta && `${signed(event.xpDelta)} XP`, event.starsDelta && `${signed(event.starsDelta)} ⭐`].filter(Boolean).join(' · ')}
      </Label>}
      <Label variant="small">{state(event.before)}  →  {state(event.after)}</Label>
    </View>)}
  </>;
}

const styles = StyleSheet.create({
  strong: { color: colors.violetDark, fontFamily: fonts.bold },
  retry: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 7, borderColor: colors.violetEdge, borderBottomWidth: 3, backgroundColor: colors.surface },
  row: { gap: 4, padding: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 16 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  delta: { color: colors.greenInk, fontFamily: fonts.bold },
});

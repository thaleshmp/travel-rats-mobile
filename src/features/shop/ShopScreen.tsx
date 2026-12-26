import { PageHeader } from '../../design-system/PageHeader';
import { AvatarScene, Backdrop } from '../../components/illustrations/Backdrop';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Traveler } from '../../components/illustrations/Traveler';
import { GearArt } from '../../components/illustrations/Wearables';
import { Label, Surface, Tactile } from '../../design-system/components';
import { Icon } from '../../design-system/Icon';
import { colors, fonts, radius, space } from '../../design-system/tokens';
import { appearance, catalog, Gear, type Wardrobe, isUnlocked, rarity, requirement, ruleProgress } from './catalog';
import { useWardrobe } from './WardrobeProvider';

const tabs = ['Loja', 'Guarda-roupa'] as const;
const inks = { Comum: colors.muted, Raro: '#20619A', Épico: colors.violetDark, Lendário: '#99500A' };
function Rarity({ item }: { item: Gear }) {
  const name = rarity(item);
  return <Label variant="small" style={{ color: inks[name], fontFamily: fonts.bold }}>◆ {name}</Label>;
}

function JumpingTraveler({ wardrobe }: { wardrobe: Wardrobe }) {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let active = true;
    const move = (toValue: number, duration: number, easing: (t: number) => number) =>
      Animated.timing(y, { toValue, duration, easing, useNativeDriver: true });
    const jump = Animated.sequence([
      move(5, 95, Easing.in(Easing.quad)),
      move(-32, 235, Easing.out(Easing.quad)),
      move(0, 235, Easing.in(Easing.quad)),
      move(-6, 95, Easing.out(Easing.quad)),
      move(0, 95, Easing.in(Easing.quad)),
    ]);
    AccessibilityInfo.isReduceMotionEnabled().then(reduced => {
      if (active && !reduced) jump.start();
    }).catch(() => {});
    return () => { active = false; jump.stop(); };
  }, [y]);

  return <View style={styles.stage}>
    <AvatarScene id={wardrobe.equipped.background} size={172}>
      <Animated.View style={{ transform: [{ translateY: y }] }}>
        <Traveler size={172} {...appearance(wardrobe)} />
      </Animated.View>
    </AvatarScene>
  </View>;
}

export default function ShopScreen() {
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const { player, demoTravel, wardrobe, acquireItem, equipItem } = useWardrobe();
  const [tab, setTab] = useState<typeof tabs[number]>('Loja');
  const closet = tab === 'Guarda-roupa';
  const [selected, setSelected] = useState<Gear | null>(null);
  const [message, setMessage] = useState('');
  const [celebrate, setCelebrate] = useState(false);
  const close = () => { setCelebrate(false); setSelected(null); setMessage(''); };
  const owned = selected ? wardrobe.owned.includes(selected.id) : false;
  const unlocked = selected ? owned || isUnlocked(selected, demoTravel, player.level) : false;
  const equipped = selected ? wardrobe.equipped[selected.category] === selected.id : false;
  const affordable = selected ? wardrobe.balance >= selected.price : false;
  const disabled = !selected || equipped || (!owned && (!unlocked || !affordable));
  const actionLabel = !selected ? '' : equipped ? 'Equipado no seu avatar' : owned ? 'Equipar no avatar' : !unlocked ? 'Conquista ainda bloqueada' : !affordable ? `Faltam ${selected.price - wardrobe.balance} estrelas` : selected.price === 0 ? 'Resgatar recompensa' : `Comprar por ${selected.price} estrelas`;
  const visible = catalog.filter(item => wardrobe.owned.includes(item.id) === closet);
  const ready = (item: Gear) => item.price === 0 && isUnlocked(item, demoTravel, player.level);
  if (!closet) visible.sort((a, b) => Number(ready(b)) - Number(ready(a)) || Number(!!(a.rule || a.level)) - Number(!!(b.rule || b.level)));
  const compact = width < 360 || fontScale > 1.2;

  return <SafeAreaView style={styles.screen}>
    <PageHeader title="Lojinha de viagem" right={<View style={styles.wallet} accessibilityLabel={`Saldo: ${wardrobe.balance} estrelas`}><Icon name="star" size={16} color={colors.goldInk} /><Label style={styles.walletText}>{wardrobe.balance}</Label></View>} />
    <View style={styles.filters} accessibilityRole="tablist">
      {tabs.map(name => <Tactile key={name} accessibilityRole="tab" accessibilityState={{ selected: tab === name }}
        onPress={() => setTab(name)} style={[styles.filter, tab === name && styles.filterSelected]}>
        <Label style={{ fontFamily: fonts.bold, color: tab === name ? colors.violetDark : colors.muted }}>{name}</Label>
      </Tactile>)}
    </View>
    <ScrollView key={tab} contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
      {!closet && <Surface style={styles.tip}>
        <Icon name="passport" size={24} color={colors.goldInk} />
        <View style={{ flex: 1 }}>
          <Label style={{ fontFamily: fonts.bold }}>{visible.some(ready) ? 'Você tem recompensas para resgatar!' : 'Lembranças de viagem'}</Label>
          <Label variant="small">Use suas estrelas ou resgate itens ao explorar destinos e subir de nível.</Label>
        </View>
      </Surface>}
      <View style={styles.section}>
        <Label variant="eyebrow" style={styles.muted}>{closet ? 'SUA COLEÇÃO' : 'ITENS DA LOJA'}</Label>
        <Label variant="small" style={styles.muted}>{visible.length} {visible.length === 1 ? 'item' : 'itens'}</Label>
      </View>
      <View style={styles.grid}>{visible.map((item) => {
        const hasItem = wardrobe.owned.includes(item.id);
        const available = hasItem || isUnlocked(item, demoTravel, player.level);
        const wearing = wardrobe.equipped[item.category] === item.id;
        const status = wearing ? 'Equipado' : hasItem ? 'No guarda-roupa' : !available ? 'Bloqueado' : item.price === 0 ? 'Resgatar grátis' : `${item.price} estrelas`;
        return <Tactile key={item.id} accessibilityLabel={`${item.name}. ${rarity(item)}. ${status}. Ver item`} onPress={() => { setSelected(item); setMessage(''); }} style={[styles.item, { width: compact ? '100%' : '48%' }]}>
          <View style={[styles.art, { backgroundColor: item.rule ? colors.lavender : colors.peach }]}>{item.category === 'background' ? <Backdrop id={item.id} size={82} /> : <GearArt item={item} />}<View style={styles.itemBadge}><Icon name={wearing || hasItem ? 'check' : !available ? 'lock' : item.rule ? 'passport' : 'star'} size={15} color={available ? colors.violetDark : colors.muted} /></View></View>
          <Rarity item={item} />
          <Label style={styles.itemName}>{item.name}</Label>
          <Label variant="small" style={[styles.muted, { flex: 1 }]}>{item.rule || item.level ? requirement(item) : 'Essenciais de viagem'}</Label>
          <Label variant="small" style={{ color: !available ? colors.muted : colors.violetDark, fontFamily: fonts.bold }}>{status}</Label>
        </Tactile>;
      })}</View>
      {visible.length === 0 && <Surface><Label>Você já colecionou todos os itens disponíveis por aqui.</Label></Surface>}
      <Label variant="small" style={styles.footer}>Prévia · Compras, resgates e looks valem só nesta sessão.</Label>
    </ScrollView>

    <Modal visible={selected !== null} transparent animationType="fade" onRequestClose={close}>
      <View style={[styles.modal, celebrate && { justifyContent: 'center' }]}>
        <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel="Fechar item" onPress={close} />
        {celebrate && selected && equipped ? (
          <View accessibilityViewIsModal style={styles.celebration}>
            <ScrollView contentContainerStyle={styles.celebrationContent}>
              <Label variant="eyebrow" style={{ color: colors.violetDark }}>ITEM EQUIPADO!</Label>
              <JumpingTraveler wardrobe={wardrobe} />
              <Label variant="heading" accessibilityLiveRegion="polite" style={styles.center}>{selected.name}</Label>
              <Rarity item={selected} />
              <Tactile onPress={close} style={[styles.primary, { alignSelf: 'stretch' }]}>
                <Label style={styles.primaryLabel}>Continuar</Label>
              </Tactile>
            </ScrollView>
          </View>
        ) : <View accessibilityViewIsModal style={[styles.sheet, { paddingBottom: Math.max(space.xl, insets.bottom) }]}>
          <View style={styles.section}><Label variant="eyebrow" style={{ color: colors.violet }}>{owned ? 'SEU GUARDA-ROUPA' : 'EXPERIMENTE NO AVATAR'}</Label><Tactile onPress={close} accessibilityLabel="Fechar" style={styles.iconButton}><Icon name="close" size={20} /></Tactile></View>
          <ScrollView contentContainerStyle={styles.detail}>
            <View style={styles.fitting}><AvatarScene id={selected?.category === 'background' ? selected.id : wardrobe.equipped.background} size={150}><Traveler size={150} {...appearance(wardrobe, selected ?? undefined)} /></AvatarScene><Label variant="small" style={{ color: colors.violetDark }}>{equipped ? 'Seu look atual' : 'Só experimentando · ainda não equipado'}</Label></View>
            {selected && <Rarity item={selected} />}
            <Label variant="heading" accessibilityRole="header">{selected?.name}</Label><Label style={styles.muted}>{selected?.description}</Label>
            {selected?.level && <Label style={styles.muted}>{requirement(selected)}</Label>}
            {selected?.rule && <Surface style={styles.requirement}><View style={styles.section}><Icon name={unlocked ? 'check' : 'lock'} size={21} color={unlocked ? colors.greenInk : colors.violet} /><Label style={{ flex: 1, fontFamily: fonts.bold }}>{requirement(selected)}</Label></View><Label variant="small" style={styles.muted}>{selected.rule.kind === 'visit' ? (owned ? 'Recompensa resgatada' : unlocked ? 'Primeiro check-in realizado · pode resgatar!' : 'Nenhum check-in neste destino ainda.') : `${ruleProgress(selected.rule, demoTravel)}% concluído · meta ${selected.rule.target}%${selected.rule.scope === 'country' ? ' das cidades do catálogo' : ' dos spots obrigatórios'}`}</Label><View accessibilityRole="progressbar" accessibilityLabel="Progresso da conquista" accessibilityValue={{ min: 0, max: selected.rule.kind === 'visit' ? 100 : selected.rule.target, now: Math.min(ruleProgress(selected.rule, demoTravel), selected.rule.kind === 'visit' ? 100 : selected.rule.target) }} style={styles.track}><View style={[styles.fill, { width: `${Math.min(100, ruleProgress(selected.rule, demoTravel) / (selected.rule.kind === 'visit' ? 100 : selected.rule.target) * 100)}%` }]} /></View></Surface>}
            {message !== '' && <Label accessibilityLiveRegion="polite" style={{ color: colors.greenInk }}>{message}</Label>}
            <Tactile disabled={disabled} onPress={() => {
              if (!selected || disabled) return;
              if (owned) { equipItem(selected.id); setCelebrate(true); }
              else { acquireItem(selected.id); setMessage(selected.price ? 'Compra concluída nesta sessão. Agora você pode equipar!' : 'Recompensa resgatada! Agora é só equipar.'); }
            }} style={styles.primary}><Label style={styles.primaryLabel}>{actionLabel}</Label></Tactile>
            <Label variant="small" style={[styles.muted, styles.center]}>Saldo: {wardrobe.balance} estrelas · sem dinheiro real</Label>
          </ScrollView>
        </View>}
      </View>
    </Modal>
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  iconButton: { width: 48, height: 48, backgroundColor: colors.surface, borderColor: colors.line }, wallet: { backgroundColor: colors.gold, borderRadius: radius.pill, padding: 9, flexDirection: 'row', gap: 5, alignItems: 'center' }, walletText: { fontFamily: fonts.bold, fontSize: 14, color: colors.goldInk },
  page: { padding: space.xl, paddingTop: space.sm, width: '100%', maxWidth: 480, alignSelf: 'center' }, center: { textAlign: 'center' }, muted: { color: colors.muted },
  celebration: { width: '90%', maxWidth: 350, maxHeight: '90%', backgroundColor: colors.canvas, borderRadius: radius.lg, overflow: 'hidden' },
  celebrationContent: { alignItems: 'center', padding: space.xl, gap: space.md },
  stage: { backgroundColor: colors.lavender, width: 184, height: 184, marginTop: 22, borderRadius: 92, alignItems: 'center', justifyContent: 'center' },
  tip: { marginBottom: space.lg, backgroundColor: colors.gold, borderColor: colors.goldEdge, padding: space.lg, flexDirection: 'row', alignItems: 'center', gap: space.md },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginHorizontal: space.xl, marginVertical: space.md }, filter: { flexBasis: 0, borderColor: colors.line, backgroundColor: colors.surface, paddingHorizontal: space.md, paddingVertical: space.sm, flexGrow: 1 }, filterSelected: { borderColor: colors.violetEdge, backgroundColor: colors.lavender },
  section: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: space.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: space.lg, marginTop: space.lg }, item: { padding: space.md, gap: space.sm, alignItems: 'stretch', justifyContent: 'flex-start', borderColor: colors.line, backgroundColor: colors.surface }, art: { minHeight: 110, borderRadius: radius.sm, justifyContent: 'center', alignItems: 'center' }, itemBadge: { position: 'absolute', top: 8, right: 8, borderRadius: radius.pill, backgroundColor: colors.surface, padding: 5 }, itemName: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 20 },
  footer: { textAlign: 'center', color: colors.muted, marginTop: space.xl }, modal: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: '#302C4266' }, sheet: { maxHeight: '92%', maxWidth: 480, width: '100%', backgroundColor: colors.canvas, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: space.xl, gap: space.lg }, detail: { gap: space.lg, paddingBottom: space.sm }, fitting: { alignItems: 'center', backgroundColor: colors.lavender, borderRadius: radius.lg, padding: space.md }, requirement: { padding: space.lg, gap: space.md }, track: { height: 9, borderRadius: 9, backgroundColor: colors.line, overflow: 'hidden' }, fill: { height: '100%', backgroundColor: colors.progress },
  primary: { backgroundColor: colors.violet, borderColor: colors.violetDark, padding: space.lg }, primaryLabel: { fontFamily: fonts.bold, color: colors.surface, textAlign: 'center' },
});

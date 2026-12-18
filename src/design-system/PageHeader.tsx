import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { Label, Tactile } from './components';
import { Icon } from './Icon';
import { colors, fonts } from './tokens';

type Props = {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  dark?: boolean;
  wide?: boolean;
  inset?: number;
  fallback?: Href;
  onBack?: () => void;
  onTitleLongPress?: () => void;
};

export function PageHeader({ title, subtitle, right, dark, wide, inset = 20, fallback = '/', onBack, onTitleLongPress }: Props) {
  const router = useRouter();
  const back = onBack ?? (() => router.canGoBack() ? router.back() : router.replace(fallback));
  const content = <>
    <Label accessibilityRole="header" numberOfLines={2} style={[s.title, dark && { color: colors.canvas }]}>{title}</Label>
    {subtitle && <Label variant="small" style={{ color: dark ? colors.gold : colors.muted }}>{subtitle}</Label>}
  </>;
  // Equal side columns keep the title centered independently of the trailing action.
  const side = right ? 76 : 48;
  return <View style={[s.row, { paddingHorizontal: inset }, wide && s.wide]}>
    <View style={{ width: side }}>
      <Tactile accessibilityLabel="Voltar" onPress={back} style={[s.back, dark && s.darkBack]}>
        <View style={s.reverse}><Icon name="arrow" size={20} color={dark ? colors.gold : colors.ink} /></View>
      </Tactile>
    </View>
    {onTitleLongPress ? <Pressable onLongPress={onTitleLongPress} accessibilityHint="Segure para abrir o roteiro experimental." style={s.center}>{content}</Pressable>
      : <View style={s.center}>{content}</View>}
    <View style={{ width: side, alignItems: 'flex-end' }}>{right}</View>
  </View>;
}

const s = StyleSheet.create({
  row: { width: '100%', maxWidth: 480, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  wide: { maxWidth: '100%', paddingVertical: 3 },
  center: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  title: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 23, textAlign: 'center' },
  back: { width: 48, height: 48, backgroundColor: colors.surface, borderColor: colors.line, borderBottomWidth: 4, paddingTop: 2 },
  darkBack: { backgroundColor: '#493463', borderColor: '#AB94C8' },
  reverse: { transform: [{ rotate: '180deg' }] },
});

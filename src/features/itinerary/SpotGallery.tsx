import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { Icon } from '../../design-system/Icon';
import { Label } from '../../design-system/components';
import { colors, fonts, radius } from '../../design-system/tokens';
import { galleryIndex, landmark, scenes } from './galleryScenes';

const palettes = [
  ['#91DDF5', '#FFF3B5', '#7CB9B0', '#459DB7', '#FFF1CF', '#DF7354'],
  ['#FFBC92', '#FFF3C7', '#BB86A4', '#826FA8', '#FFDEA1', '#BD5263'],
  ['#363565', '#FFF7DD', '#575182', '#37385F', '#9B8CBB', '#5C4E85'],
];

export function Postcard({ name, scene }: { name: string; scene: number }) {
  const shape = landmark(name);
  const seed = Array.from(name).reduce((sum, c) => sum + c.charCodeAt(0), 0);
  const [sky, light, hills, water, stone, roof] = palettes[scene];
  const ink = '#403956';
  const window = scene === 2 ? light : ink;
  const coast = /Ponte|Pont Neuf|Ribeira|Belém|Comércio|Porto de|Barceloneta|Promenade/.test(name);
  return <Svg width="100%" height="100%" viewBox="0 0 360 180" preserveAspectRatio="xMidYMid slice">
    <Rect width={360} height={180} fill={sky} />
    <Circle cx={[270, 75, 255][scene]} cy={[43, 82, 37][scene]} r={[24, 42, 16][scene]} fill={light} />
    {scene === 2 ? Array.from({ length: 24 }, (_, i) =>
      <Circle key={i} cx={(i * 73 + seed) % 360} cy={(i * 31) % 82} r={1} fill={light} />)
      : <Path d="M22 48h79q0-9-17-9-14-26-31-3-25-3-31 12M264 75h62q-4-10-19-9-11-18-23-1-16 0-20 10" fill="#FFF" opacity={0.75} />}
    <Path d="M0 65Q62 44 175 108Q290 37 360 78V180H0Z" fill={hills} />
    <G transform={['translate(0 0)', 'translate(-87 -39) scale(1.32)', 'translate(45 12) scale(.9)'][scene]}>
      {Array.from({ length: 18 }, (_, i) => {
        const height = 28 + (seed * (i + 1) + i * 17) % 48;
        return <G key={i} transform={'translate(' + (i * 28 - 70) + ' ' + (140 - height) + ')'}>
          <Rect width={29} height={height} fill={[stone, roof, hills][(seed + i) % 3]} />
          <Path d="M-2 0L14 -9 30 0Z" fill={ink} />
          {[7, 17].map(x => <Path key={x} d={'M' + x + ' 7v9m0 7v8'} stroke={window} strokeWidth={4} />)}
        </G>;
      })}
      {shape === 'eiffel' && <G fill={ink}>
        <Path fillRule="evenodd" d="M178 16h4Q187 102 225 140h-17a30 30 0 0 0-56 0h-17q38-38 43-124M180 63l-11 38h22Z" />
        <Path d="M150 108h60M164 81h32M173 31h14" stroke={ink} strokeWidth={6} />
      </G>}
      {shape === 'bridge' && <Path d="M20 139Q180 -40 340 139M5 68h350M55 108V68m38 12V68m174 12V68m38 40V68M0 129h360" stroke={ink} strokeWidth={7} fill="none" />}
      {shape === 'pyramid' && <G stroke={stone} strokeWidth={2}>
        <Path d="M93 140L180 49l87 91Z" fill={water} /><Path d="M180 49l27 91h60Z" fill={ink} />
        <Path d="M137 95h86m-107 22h128M180 49l-30 91m8-68 23 68" fill="none" />
      </G>}
      {shape === 'arch' && <Path fill={stone} fillRule="evenodd" d="M125 140V48h110v92Zm30 0V98a25 25 0 0 1 50 0v42Z" />}
      {['fort','tower','palace','church'].includes(shape) && <G>
        <Rect x={119} y={81} width={122} height={59} fill={stone} />
        <Path d="M111 81L180 53 249 81Z" fill={roof} />
        {Array.from({ length: 7 }, (_, i) => <Rect key={i} x={129+i*16} y={91} width={7} height={32} rx={3} fill={window} />)}
        {(shape === 'church' ? [134,226] : shape === 'fort' ? [155] : shape === 'tower' ? [180] : []).map(x =>
          <G key={x} transform={'translate(' + x + ' 0)'}>
            <Rect x={-18} y={47} width={36} height={93} fill={stone} />
            <Path d={shape === 'fort' ? 'M-19 48v-9h9v6h6v-6h8v6h6v-6h9v9Z' : 'M-22 48L0 13 22 48Z'} fill={shape === 'fort' ? stone : roof} />
            <Path d="M-6 55v20m12-20v20M0 91v18" stroke={window} strokeWidth={5} />
          </G>)}
      </G>}
      {(shape === 'park' ? [36,88,133,236,288,330] : [55,305]).map((x,i) =>
        <G key={x}><Rect x={x-3} y={92} width={6} height={48} fill={ink} />
          <Circle cx={x} cy={93-i%2*13} r={shape === 'park' ? 34 : 18} fill={scene === 2 ? ink : '#388675'} /></G>)}
    </G>
    <Rect y={137} width={360} height={43} fill={coast ? water : hills} />
    <Path d={coast ? 'M30 146h40m40 12h70m12-11h36m30 17h60M76 171h22' : 'M172 137L90 180h143l-45-43Z'} stroke={light} fill={stone} strokeWidth={3} opacity={0.65} />
  </Svg>;
}

export function SpotGallery({ name }: { name: string }) {
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  return <View style={styles.frame} onLayout={e => { setWidth(e.nativeEvent.layout.width); setPage(0); }}>
    {width > 0 && <ScrollView key={width} ref={scroll} horizontal pagingEnabled directionalLockEnabled
      showsHorizontalScrollIndicator={false}
      onScroll={e => setPage(Math.max(0, Math.min(scenes.length - 1, Math.round(e.nativeEvent.contentOffset.x / width))))}
      scrollEventThrottle={16}>
      {scenes.map((title, i) => <View key={title} style={{ width }} accessible accessibilityLabel={name + ' · Ilustração · ' + title}>
        <Postcard name={name} scene={i} />
      </View>)}
    </ScrollView>}
    {[-1, 1].map(step => <Pressable key={step} accessibilityRole="button"
      accessibilityLabel={step < 0 ? 'Imagem anterior' : 'Próxima imagem'}
      style={[styles.arrow, step < 0 ? { left: 4 } : { right: 4 }]}
      onPress={() => scroll.current?.scrollTo({ x: width * galleryIndex(page + step), animated: !reduced })}>
      <View style={[styles.circle, step < 0 && { transform: [{rotate: '180deg'}] }]}>
        <Icon name="chevron" color={colors.violetDark} size={18} />
      </View>
    </Pressable>)}
    <View pointerEvents="none" style={styles.caption}>
      <Label variant="small" style={styles.text}>Ilustração · {scenes[page]}</Label>
      {scenes.map((title, i) => <View key={title} style={[styles.dot, i === page && { width: 14, opacity: 1 }]} />)}
      <Label variant="small" style={styles.text}>{page + 1}/{scenes.length}</Label>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 2, overflow: 'hidden', borderRadius: radius.lg, backgroundColor: colors.lavender, justifyContent: 'center' },
  arrow: { position: 'absolute', width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  circle: { backgroundColor: '#FFFFFFEB', borderRadius: 16, padding: 7 },
  caption: { position: 'absolute', bottom: 7, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 3, backgroundColor: '#302C42DD', borderRadius: 20 },
  text: { fontFamily: fonts.bold, color: colors.surface, fontSize: 11 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.surface, opacity: 0.5 },
});

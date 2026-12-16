import { memo, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

function Grin({ wink = false }: { wink?: boolean }) {
  return <G stroke="#432E50" strokeWidth={2.6} strokeLinecap="round" fill="none">
    <Path d="M-9-3v3M-4 3q4 6 8 0"/>
    <Path d={wink ? 'M6 0q3-5 6 0' : 'M9-3v3'}/>
    <Path d="M-14 3h2m24 0h2" stroke="#F58979"/>
  </G>;
}

function Landmarks() {
  return <G stroke="#513B60" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
    {/* Ice cream observatory */}
    <G transform="translate(185 49) scale(.615)">
      <Path d="M-23 0l8-32h30L23 0Z" fill="#F9BE69"/>
      <Path d="M-23-28a23 23 0 0 1 46 0q6 13-7 9-6-9-12 0-7 6-13-2-10 9-14-7Z" fill="#FFABC3"/>
      <Circle cy={-53} r={6} fill="#F86462"/>
      <G transform="translate(0 -11)"><Grin/></G>
    </G>
    {/* Floating whale island */}
    <G transform="translate(273 117) scale(.615)">
      <Path d="M-21-19Q-8-50 17-31Q34-18 17-3Q-4 12-25-10L-37-8Q-39-21-29-20Q-34-31-24-34Z" fill="#9682EE"/>
      <Path d="M2-38q-3-16-13-12m16 11q5-18 14-13M-24 6q8 5 16 0t16 0 16 0" fill="none" stroke="#FFF"/>
      <G transform="translate(6 -18)"><Grin wink/></G>
    </G>
    {/* Windmill with candy blades */}
    <G transform="translate(418 202) scale(.615)">
      <Path d="M-22 0l10-50h24L22 0Z" fill="#FFF2BC"/>
      <GrinAtBase/>
      <G transform="translate(0 -47) rotate(24)">
        {[0,90,180,270].map(angle => <Path key={angle} transform={'rotate('+angle+')'} d="M0 0L-10-24Q-10-35 2-32L7-29Z" fill={angle % 180 ? '#FF856A' : '#FFD250'}/>)}
        <Circle r={6} fill="#FFF"/>
      </G>
    </G>
    {/* Teapot palace */}
    <G transform="translate(615 87) scale(.615)">
      <Circle cx={23} cy={-24} r={13} strokeWidth={6} fill="none"/>
      <Path d="M-21-28l-18-11 10 24 11 5Q-13 6 16 0Q35-14 17-38H-14Z" fill="#F89E80"/>
      <Circle cy={-50} r={5} fill="#FFCD56"/>
      <Path d="M-20-37Q0-58 20-37Z" fill="#FFD65A"/>
      <G transform="translate(1 -20)"><Grin wink/></G>
    </G>
    {/* Cheese castle */}
    <G transform="translate(356 116) scale(.615)">
      <Ellipse cy={1} rx={39} ry={7} fill="#397878" opacity={0.24} stroke="none"/>
      <Path d="M0-42v-33l19 6-19 7" fill="#FF7180"/>
      <Rect x={-18} y={-47} width={36} height={46} rx={6} fill="#FFDD65"/>
      <Path d="M-20-45v-13h9v6h7v-6h8v6h7v-6h9v13Z" fill="#FFBC3D"/>
      <Path d="M-34 0l-2-32 19 1 2 31ZM15 0l2-31 19-1-2 32Z" fill="#FFCE45"/>
      <Path d="M-40-31l12-20 15 20ZM13-31l15-20 12 20Z" fill="#EF7950"/>
      <G fill="#E89327" stroke="none"><Circle cx={-28} cy={-20} r={5}/><Circle cx={23} cy={-9} r={4}/><Circle cx={30} cy={-24} r={3}/><Circle cx={-22} cy={-7} r={3}/></G>
      <Path d="M-8 0v-8a8 8 0 0 1 16 0v8Z" fill="#694466"/>
      <G transform="translate(0 -32)"><Grin wink/></G>
    </G>
    {/* Popcorn volcano */}
    <G transform="translate(203 212) scale(.615)">
      <Path d="M-38 0Q-25-10-15-44H15Q23-15 38 0Q0 8-38 0Z" fill="#B786DC"/>
      <Path d="M-21-29l6-15q15-5 30 0l7 18q-8 5-11-8-4 12-10 0-5-7-10 4-6 10-12 1Z" fill="#FF875A"/>
      <GrinAtBase/>
      {['-19 -58','5 -76','18 -54','-4 -52'].map(point => <Path key={point} transform={'translate('+point+')'} d="M-6 0a5 5 0 0 1 3-9 5 5 0 0 1 9 2 5 5 0 0 1 0 10Q-2 9-6 0Z" fill="#FFF2AE" strokeWidth={1.8}/>)}
    </G>
    {/* A lighthouse with a doughnut observation deck */}
    <G transform="translate(531 135) scale(.615) rotate(9)">
      <Path d="M-20 0l8-51h24l8 51Z" fill="#FFF6DD"/>
      <Path d="M-19-6h38l-2-8h-34ZM-13-48v-13h26v13Z" fill="#FF795D"/>
      <Path d="M-17-61Q0-84 17-61Z" fill="#755AC7"/>
      <Ellipse cy={-42} rx={31} ry={11} fill="#F7B656"/>
      <Path d="M-30-43q4-14 30-12t30 12q-5 9-14 3-7 11-17 1-10 9-16 0-10 6-13-4Z" fill="#FF97B7"/>
      <Path d="M-19-47l3 2m11-5 2 3m12 0 4-2m6 5 3 1" stroke="white"/>
      <G transform="translate(0 -24)"><Grin/></G>
    </G>
    {/* Mushroom village */}
    <G transform="translate(648 211) scale(.615)">
      <Rect x={-19} y={-42} width={38} height={44} rx={10} fill="#FFF2D3"/>
      <Path d="M-34-34Q-26-74 0-69T34-34Q0-26-34-34Z" fill="#FF7562"/>
      <G fill="white" stroke="none"><Circle cx={-13} cy={-51} r={7}/><Circle cx={12} cy={-44} r={5}/><Circle cx={5} cy={-60} r={4}/></G>
      <GrinAtBase/>
    </G>
    <G transform="translate(89 118) scale(.615) rotate(-8)">
      <Path d="M-31 0L-9-59Q0-77 9-59L31 0Z" fill="#FFC069"/>
      <Path d="M-17-38l8-21q9-18 18 0l8 21-12-5-6 9-8-9Z" fill="white"/>
      <GrinAtBase/>
    </G>
  </G>;
}

function GrinAtBase() {
  return <G transform="translate(0 -15)"><Grin wink/></G>;
}

function Atlas({ size }: { size: number }) {
  return <Svg width={size * 2} height={size} viewBox="0 -140 720 360">
    <G fill="#87D6AA" stroke="#C1EAC1" strokeWidth={3} strokeLinejoin="round">
      <Path d="M5 48L52 24 96 40 127 23 169 53 151 87 126 92 116 113 88 126 99 147 133 169 113 174 72 147 48 109 34 71 7 83Z"/>
      <Path d="M165 22L228 9 250 34 209 77 191 61Z"/>
      <Path d="M127 172L166 159 200 179 208 193 246 208 226 240 203 249 170 306 153 319 159 247 135 220 119 194Z"/>
      <Path d="M322 146L350 132 403 143 429 180 456 178 428 213 420 252 390 283 371 252 368 218 350 199 315 195 301 172Z"/>
      <Path d="M329 121L331 104 354 88 345 68 381 32 399 54 383 73 412 56 443 34 508 45 568 24 646 41 675 59 648 81 613 77 585 111 547 131 530 173 510 145 484 175 469 136 440 118 415 145 385 113 369 126 355 108Z"/>
      <Path d="M588 233L623 207 649 215 663 198 694 244 665 278 635 255 589 263Z"/>
      <Path d="M314 81l8-21 8 25-13 9ZM445 238l10-17-4 30-11 5ZM585 131l19-32-7 27ZM536 179l40 6 22 15-52-7Z"/>
    </G>
    <G transform="translate(0 -10) scale(1 .94)"><Landmarks /></G>
  </Svg>;
}

export const WorldBackground = memo(function WorldBackground({ zoom }: { zoom: Animated.Value }) {
  const { width, height } = useWindowDimensions();
  const { top } = useSafeAreaInsets();
  const [size, setSize] = useState(0);
  const phase = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let active = true;
    const spin = Animated.loop(Animated.timing(phase, {
      toValue: 1, duration: 48000, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web',
    }));
    function motion(reduced: boolean) {
      if (!active) return;
      spin.reset();
      phase.setValue(0);
      if (!reduced) spin.start();
    }
    void AccessibilityInfo.isReduceMotionEnabled().then(motion).catch(() => {});
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', motion);
    return () => { active = false; listener.remove(); spin.stop(); };
  }, [phase]);
  return <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden
    style={[styles.sky, { minHeight: top + 160 }]}
    onLayout={({ nativeEvent: { layout } }) => {
      setSize(Math.max(0, 1.45 * (layout.height - 20)));
    }}>
    {size > 0 && <Animated.View style={{
      transform: [
        // The globe rests 20 points above the bottom of the sky.
        { translateY: zoom.interpolate({ inputRange: [0, 1], outputRange: [0, height / 2 - (size / 1.45 - size / 2)] }) },
        { scale: zoom.interpolate({ inputRange: [0, 1], outputRange: [1, Math.hypot(width, height) * 1.08 / size] }) },
      ], position:'absolute', bottom:20, width:size, height:size, borderRadius:size / 2, overflow:'hidden', backgroundColor:'#86D3F9' }}>
      <Animated.View style={{ flexDirection:'row', width:size * 4, transform:[{ translateX:phase.interpolate({inputRange:[0,1], outputRange:[-size * 0.45, -size * 2.45]}) }] }}>
        <Atlas size={size}/><Atlas size={size}/>
      </Animated.View>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill} viewBox="0 0 360 360">
        <Defs><RadialGradient id="ocean" cx="50%" cy="50%" r="50%">
          <Stop offset="0.62" stopColor="#5182BE" stopOpacity={0}/>
          <Stop offset="0.95" stopColor="#5182BE" stopOpacity={0.28}/>
          <Stop offset="1" stopColor="#ECFBFF" stopOpacity={0.65}/>
        </RadialGradient></Defs>
        <Circle cx={180} cy={180} r={180} fill="url(#ocean)"/>
        <Path d="M49 85Q84 36 151 24" fill="none" stroke="white" strokeWidth={9} opacity={0.4} strokeLinecap="round"/>
      </Svg>
    </Animated.View>}
  </View>;
});

const styles = StyleSheet.create({
  sky: { flexGrow: 1, flexBasis: 0, alignItems:'center' },
});

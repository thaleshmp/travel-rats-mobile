import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { StyleSheet, View } from 'react-native';

function PortoSkyline() {
  const houses = ['#F3A74B', '#F58266', '#F9D477', '#66B9AF', '#FFF0CB', '#EB855B', '#F5BD58'];
  return <>
    <Circle cx={50} cy={50} r={50} fill="#99DBF2" />
    <Circle cx={76} cy={21} r={10} fill="#FFF1A9" />
    <Path d="M9 22h30q-2-4-7-4-6-10-12-1-8 0-11 5M63 30h32q-4-5-10-4-6-7-12 0-7 0-10 4" fill="#FFF9EC" />
    <Path d="M0 29Q24 29 55 55Q79 28 100 35V74H0Z" fill="#7399B3" />
    <Path d="M0 40L23 34 52 60 100 41V74H0Z" fill="#538E91" />
    {houses.map((color, i) => <G key={i} transform={'translate(' + (i*8-2) + ' ' + [40,35,39,45,43,50,53][i] + ')'}>
      <Rect width={8} height={36} fill={color} />
      <Path d="M-1 0L4 -4 9 0Z" fill="#A74E47" />
      <Path d="M2 3v4m4-4v4M2 10v4m4-4v4M2 17v4m4-4v4M2 24v4m4-4v4" stroke="#484562" strokeWidth={1.6} />
      <Path d="M0 8h8M0 15h8M0 22h8" stroke="#FFF3D1" />
    </G>)}
    <Rect y={69} width={100} height={31} fill="#419FBE" />
    <Path d="M0 71h50M8 75h20m-11 4h19m37-5h22M59 83h19m-58 5h24m-8 6h22" stroke="#8DDEE0" strokeWidth={2} strokeLinecap="round" />
    <Path d="M5 72h9m2 3h7m6-2h10m33 5h12m-9 3h5" stroke="#FFDB8F" strokeWidth={1.4} />
    <G stroke="#373E68" fill="none">
      <Path d="M32 68Q66 14 100 68M32 68Q66 23 100 68M31 40h70M29 65h72" strokeWidth={2.2} />
      <Path d="M37 40v21m6-21v13m6-13v7m6-7v4m22-4v4m6-4v7m6-7v13m6-13v21M37 40l6 13 6-13m34 0 6 13 6-13" strokeWidth={1.3} />
    </G>
    <Path d="M12 80q10 3 22-1l-5 5H17Z" fill="#393658" />
    <Path d="M22 80V70l-7 9Z" fill="#FFF3D4" />
  </>;
}

export function Backdrop({ id, size }: { id: string; size: number }) {
  const night = id === 'night';
  return <View pointerEvents="none" style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden' }}>
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {id === 'porto-background' ? <PortoSkyline /> : <>
      <Circle cx="50" cy="50" r="50" fill={night ? '#49417F' : id === 'classic' ? '#F4F0FA' : '#FFCEAD'} />
      {id !== 'classic' && <>
        <Circle cx="72" cy="28" r="12" fill="#FFF2AE" />
        {night && <>
          <Circle cx="67" cy="24" r="11" fill="#49417F" />
          <Path fill="#FFF9D1" d="M22 18l1 5 5 1-5 1-1 5-1-5-5-1 5-1ZM47 6l1 3 3 1-3 1-1 3-1-3-3-1 3-1ZM86 40l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z" />
        </>}
        <Path d="M0 56L20 35 54 68 82 48 100 57V100H0Z" fill={night ? '#8781C8' : '#F89378'} />
        <Path d="M0 66Q30 82 58 66T100 68V100H0Z" fill={night ? '#373260' : '#BA6277'} />
      </>}
      </>}
    </Svg>
  </View>;
}

export function AvatarScene({ id, size, children, backgroundOpacity = 1 }: { backgroundOpacity?: number; id: string; size: number; children: React.ReactNode }) {
  if (id === 'classic') return <>{children}</>;
  return <View>
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: backgroundOpacity, alignItems: 'center', justifyContent: 'center' }]}>
      <Backdrop id={id} size={size} />
    </View>
    {children}
  </View>;
}

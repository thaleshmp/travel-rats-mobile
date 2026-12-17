import Svg, { Circle, Path } from 'react-native-svg';
import { StyleSheet, View } from 'react-native';

export function Backdrop({ id, size }: { id: string; size: number }) {
  const night = id === 'night';
  return <View pointerEvents="none" style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden' }}>
    <Svg width={size} height={size} viewBox="0 0 100 100">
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
    </Svg>
  </View>;
}

export function AvatarScene({ id, size, children }: { id: string; size: number; children: React.ReactNode }) {
  if (id === 'classic') return <>{children}</>;
  return <View>
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
      <Backdrop id={id} size={size} />
    </View>
    {children}
  </View>;
}

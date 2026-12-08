import Svg, { Circle, G, Path } from 'react-native-svg';
import { StampKind } from './demo';

/** Two-tone badge icons. `color` draws outlines and accents; `fill` tints the main shapes. */
export function StampMark({ kind, color, fill = 'none', size = 34 }: { kind: StampKind; color: string; fill?: string; size?: number }) {
  return <Svg width={size} height={size} viewBox="0 0 40 40" aria-hidden={true}>
    <G fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {kind === 'fast' && <>
        <Path d="M23 3 10 22h9l-3 15 14-21h-9Z" fill={fill} />
        <Path d="M3 12h6M2 19h5M4 27h5" />
        <Path d="M33 4v5M30.5 6.5h5" />
      </>}
      {kind === 'tour' && <>
        <Path d="M4 12 14 8l12 4 10-4v23l-10 4-12-4-10 4Z" fill={fill} />
        <Path d="M14 8v23M26 12v23" strokeWidth={1.5} />
        <Path d="M8 28q4-8 10-4t9-6" strokeDasharray="2 3" />
        <Path d="M30 4a5 5 0 0 1 5 5c0 4-5 9-5 9s-5-5-5-9a5 5 0 0 1 5-5Z" fill={color} />
        <Circle cx={30} cy={9} r={1.8} fill={fill === 'none' ? '#FFFFFF' : fill} stroke="none" />
      </>}
      {kind === 'food' && <>
        <Path d="M7 28a13 13 0 0 1 26 0Z" fill={fill} />
        <Path d="M3 31q17 5 34 0" />
        <Circle cx={20} cy={13} r={2} fill={color} />
        <Path d="M12 24a9 9 0 0 1 5-6" strokeWidth={1.5} />
        <Path d="M13 8q-2-2 0-4M27 8q2-2 0-4" strokeWidth={1.5} />
      </>}
      {kind === 'river' && <>
        <Path d="M3 14h34v12h-4q-13-14-26 0H3Z" fill={fill} />
        <Path d="M5 10h30M9 10v4M15 10v4M20 10v4M25 10v4M31 10v4" strokeWidth={1.5} />
        <Path d="M3 31q4-3 8 0t8 0 8 0 8 0M8 36q4-3 8 0t8 0 8 0" />
      </>}
      {kind === 'beach' && <>
        <Path d="M5 35q15-8 30 0Z" fill={fill} />
        <Path d="M5 18q15-16 30 0Z" fill={fill} />
        <Path d="M20 6q-5 4-6 12M20 6q5 4 6 12" strokeWidth={1.5} />
        <Path d="M20 18v14" />
        <Circle cx={33} cy={6} r={3} fill={color} />
      </>}
      {kind === 'view' && <>
        <Path d="m14 33 11-20 12 20Z" fill={fill} />
        <Path d="m3 33 10-16 10 16Z" fill={fill} />
        <Path d="M21.5 19.5 25 13l3.5 6.5q-3.5-1.5-7 0Z" fill={color} />
        <Circle cx={8} cy={8} r={3.5} fill={fill} />
        <Path d="M2 33h36" />
      </>}
      {kind === 'culture' && <>
        <Path d="m4 13 16-9 16 9Z" fill={fill} />
        <Circle cx={20} cy={10} r={1.5} fill={color} stroke="none" />
        <Path d="M6 13h28v3H6Z" fill={fill} />
        <Path d="M9 16v13M16 16v13M24 16v13M31 16v13" strokeWidth={2.5} />
        <Path d="M6 29h28v3H6ZM3 32h34v3H3Z" fill={fill} />
      </>}
      {kind === 'night' && <>
        <Path d="M24 5a14 14 0 1 0 11 22A11 11 0 0 1 24 5Z" fill={fill} />
        <Circle cx={16} cy={22} r={2} strokeWidth={1.5} />
        <Circle cx={21} cy={29} r={1.3} strokeWidth={1.5} />
        <Path d="m31 5 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill={color} />
        <Circle cx={35} cy={17} r={1} fill={color} stroke="none" />
      </>}
    </G>
  </Svg>;
}

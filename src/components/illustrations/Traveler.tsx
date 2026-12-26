import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Headwear, FlagArt, Sneaker } from './Wearables';
import { Appearance } from '../../features/shop/catalog';
/** Original geometric traveler; vector artwork scales without image assets. */
export type Species = 'rat' | 'hamster' | 'bunny' | 'cat';
type TravelerProps = { eyesClosed?: boolean; species?: Species } & Partial<Appearance>;

// Fur palettes. `rat` keeps the original mascot colors.
const furs = {
  rat: { fur: '#BFAACF', head: '#CDBBDD', inner: '#EABBD0', whisker: '#9D87B1', nose: '#796087', blush: '#EDB4C8' },
  hamster: { fur: '#DDA466', head: '#EDBD86', inner: '#F4C3AE', whisker: '#B4824F', nose: '#8B5634', blush: '#F2A58E' },
  bunny: { fur: '#DCD6E6', head: '#F1EDF6', inner: '#F4BACD', whisker: '#B9AFC8', nose: '#E68BA7', blush: '#F5BACB' },
  cat: { fur: '#E59950', head: '#F1B36C', inner: '#F5BFAE', whisker: '#B66F33', nose: '#C25D48', blush: '#F2A08D' },
} as const;

export function Traveler({ size = 220, ...props }: TravelerProps & { size?: number }) {
  return <Svg width={size} height={size * 1.18} viewBox="0 0 220 260" aria-hidden={true}>
    <TravelerArt {...props} />
  </Svg>;
}

export function TravelerArt({ species = 'rat', eyesClosed = false, shirt = '#7950D5', backpack = '#DB943A', hat = { style: 'cap', color: '#83BE52' }, shoes = '#7950D5', flag = null }: TravelerProps) {
  const c = furs[species];
  return <G>
    <Ellipse cx={111} cy={242} rx={67} ry={12} fill="#DDD3EA" opacity={0.6} />
    {species === 'rat' && <Path d="M145 205c57 26 71-8 44-19" stroke="#C8A7CB" strokeWidth={12} strokeLinecap="round" fill="none" />}
    {species === 'cat' && <Path d="M146 206c44 8 58-22 44-52q-4-9 4-14" stroke={c.fur} strokeWidth={15} strokeLinecap="round" fill="none" />}
    {species === 'bunny' && <Circle cx={150} cy={207} r={15} fill="#FFFFFF" stroke={c.fur} strokeWidth={3} />}
    <Rect x={139} y={130} width={37} height={71} rx={16} fill={backpack} />
    <Rect x={151} y={145} width={27} height={33} rx={10} fill={backpack} stroke="white" strokeOpacity={0.25} strokeWidth={3} />
    <Path d="M71 199H94L83 234H65Z M121 199H144L151 234H133Z" fill="#514263" />
    <G transform="translate(41 223)"><Sneaker color={shoes} /></G>
    <G transform="translate(175 223) scale(-1 1)"><Sneaker color={shoes} /></G>
    <Path d="M68 145c-9 5-17 21-19 36M145 143c15-3 23-18 28-31" stroke={c.fur} strokeWidth={20} strokeLinecap="round" />
    <Circle cx={176} cy={105} r={12} fill={c.fur} />
    <Path d="M73 139q34-16 69 0l12 62q-43 25-89 0Z" fill={shirt} />
    <Path d="m83 137 5 63" stroke="#EAB151" strokeWidth={9} strokeLinecap="round" />
    <Rect x={79} y={160} width={19} height={11} rx={4} fill="#FFE4A1" />
    <Ears species={species} />
    <Path d="M58 91c0-53 104-58 104 0v24c-1 39-31 53-53 53s-54-14-54-48Z" fill={c.head} />
    {species === 'hamster' && <><Ellipse cx={63} cy={124} rx={17} ry={20} fill={c.head} /><Ellipse cx={157} cy={122} rx={17} ry={20} fill={c.head} /></>}
    {eyesClosed ? <G stroke="#302C42" strokeWidth={5} strokeLinecap="round" fill="none"><Path d="M79 102q9 7 18 0M124 102q9 7 18 0" /></G> : <>
    <Ellipse cx={88} cy={99} rx={14} ry={20} fill="white" /><Ellipse cx={133} cy={99} rx={14} ry={20} fill="white" />
    <Ellipse cx={92} cy={102} rx={6} ry={10} fill="#302C42" /><Ellipse cx={137} cy={102} rx={6} ry={10} fill="#302C42" />
    <Circle cx={94} cy={98} r={2} fill="white" /><Circle cx={139} cy={98} r={2} fill="white" />
    </>}
    <Ellipse cx={76} cy={126} rx={12} ry={7} fill={c.blush} /><Ellipse cx={145} cy={126} rx={12} ry={7} fill={c.blush} />
    {species === 'cat' ? <Path d="M99 134q6 8 12 0q6 8 12 0" stroke="#58426A" strokeWidth={4} strokeLinecap="round" fill="none" />
      : <><Path d="M93 134q18 24 36 0" fill="#58426A" /><Path d="M103 135h15v10h-15Z" fill="white" /></>}
    <Path d="M102 119q9-8 18 0-9 17-18 0" fill={c.nose} />
    <G stroke={c.whisker} strokeWidth={3} strokeLinecap="round"><Path d="m58 116-16-4m16 12-17 3m121-11 15-5m-15 14 17 2" /></G>
    <Headwear style={hat.style} color={hat.color} />
    {flag && <G transform="translate(173.4 64.7) scale(.65)">
      <FlagArt id={flag} />
      <Circle cx={7} cy={62} r={7} fill={c.fur} />
    </G>}
  </G>;
}

function Ears({ species }: { species: Species }) {
  const c = furs[species];
  if (species === 'hamster') return <>
    <Circle cx={70} cy={56} r={17} fill={c.fur} /><Circle cx={70} cy={56} r={9} fill={c.inner} />
    <Circle cx={150} cy={54} r={17} fill={c.fur} /><Circle cx={150} cy={54} r={9} fill={c.inner} />
  </>;
  if (species === 'bunny') return <>
    <G transform="rotate(-12 84 60)"><Ellipse cx={84} cy={38} rx={17} ry={40} fill={c.fur} /><Ellipse cx={84} cy={40} rx={8} ry={29} fill={c.inner} /></G>
    <G transform="rotate(12 136 60)"><Ellipse cx={136} cy={38} rx={17} ry={40} fill={c.fur} /><Ellipse cx={136} cy={40} rx={8} ry={29} fill={c.inner} /></G>
  </>;
  if (species === 'cat') return <>
    <Path d="M58 84 64 22 106 54Z" fill={c.fur} strokeLinejoin="round" stroke={c.fur} strokeWidth={8} />
    <Path d="M68 66 71 38 92 54Z" fill={c.inner} />
    <Path d="M162 82 156 20 114 52Z" fill={c.fur} strokeLinejoin="round" stroke={c.fur} strokeWidth={8} />
    <Path d="M152 64 149 36 128 52Z" fill={c.inner} />
  </>;
  return <>
    <Circle cx={60} cy={65} r={34} fill={c.fur} /><Circle cx={60} cy={65} r={21} fill={c.inner} />
    <Circle cx={156} cy={61} r={34} fill={c.fur} /><Circle cx={156} cy={61} r={21} fill={c.inner} />
  </>;
}

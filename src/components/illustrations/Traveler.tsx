import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Headwear, FlagArt, Sneaker } from './Wearables';
import { Appearance } from '../../features/shop/catalog';
/** Original geometric traveler; vector artwork scales without image assets. */
export type Species = 'rat' | 'hamster' | 'bunny' | 'cat' | 'gator' | 'kangaroo' | 'capybara' | 'rhino';
type TravelerProps = { eyesClosed?: boolean; species?: Species } & Partial<Appearance>;

// Fur palettes. `rat` keeps the original mascot colors.
const furs = {
  rat: { fur: '#BFAACF', head: '#CDBBDD', inner: '#EABBD0', whisker: '#9D87B1', nose: '#796087', blush: '#EDB4C8' },
  hamster: { fur: '#DDA466', head: '#EDBD86', inner: '#F4C3AE', whisker: '#B4824F', nose: '#8B5634', blush: '#F2A58E' },
  bunny: { fur: '#DCD6E6', head: '#F1EDF6', inner: '#F4BACD', whisker: '#B9AFC8', nose: '#E68BA7', blush: '#F5BACB' },
  cat: { fur: '#E59950', head: '#F1B36C', inner: '#F5BFAE', whisker: '#B66F33', nose: '#C25D48', blush: '#F2A08D' },
  gator: { fur: '#49AC82', head: '#72CF94', inner: '#BCEB9D', whisker: '#388266', nose: '#246751', blush: '#F6AE8C' },
  kangaroo: { fur: '#BA704A', head: '#E79F64', inner: '#FAC0A6', whisker: '#905639', nose: '#503642', blush: '#F09077' },
  capybara: { fur: '#AC714B', head: '#CA925F', inner: '#754634', whisker: '#754634', nose: '#422F34', blush: '#EEA080' },
  rhino: { fur: '#8286AB', head: '#AAAED0', inner: '#E9ABBF', whisker: '#717597', nose: '#454663', blush: '#E6A8BD' },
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
    {species === 'gator' && <>
      <Path d="M142 201l30-6 10-13 9 6 6-14 8 4 5-12q10 67-69 56Z" fill="#287960" />
      <Path d="M139 191Q190 217 210 166Q218 231 138 222Z" fill={c.fur} />
      <Path d="M156 218Q196 217 206 192Q199 221 156 222Z" fill={c.inner} />
    </>}
    {species === 'kangaroo' && <Path d="M138 179Q165 219 211 221Q219 222 211 226Q158 239 128 209Z" fill={c.fur} />}
    {species === 'rat' && <Path d="M145 205c57 26 71-8 44-19" stroke="#C8A7CB" strokeWidth={12} strokeLinecap="round" fill="none" />}
    {species === 'cat' && <Path d="M146 206c44 8 58-22 44-52q-4-9 4-14" stroke={c.fur} strokeWidth={15} strokeLinecap="round" fill="none" />}
    {species === 'bunny' && <Circle cx={150} cy={207} r={15} fill="#FFFFFF" stroke={c.fur} strokeWidth={3} />}
    {species === 'rhino' && <>
      <Path d="M146 201Q187 221 193 196" stroke={c.fur} strokeWidth={7} fill="none" strokeLinecap="round" />
      <Path d="M190 200Q183 189 200 180Q205 196 190 200" fill={c.nose} />
    </>}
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
    {species === 'kangaroo' && <>
      <Path d="M93 177Q116 185 142 175Q142 207 118 207Q95 207 93 177" fill="#FFD4A0" />
      <Path d="M94 177Q117 186 141 175" fill="none" stroke="#BC7046" strokeWidth={4} strokeLinecap="round" />
    </>}
    <Ears species={species} />
    {species === 'rhino' ? <Rect x={49} y={51} width={122} height={117} rx={48} fill={c.head} />
      : species === 'capybara' ? <Rect x={49} y={52} width={122} height={118} rx={43} fill={c.head} />
      : <Path d="M58 91c0-53 104-58 104 0v24c-1 39-31 53-53 53s-54-14-54-48Z" fill={c.head} />}
    {species === 'hamster' && <><Ellipse cx={63} cy={124} rx={17} ry={20} fill={c.head} /><Ellipse cx={157} cy={122} rx={17} ry={20} fill={c.head} /></>}
    {species === 'capybara' ? <>
      {[78, 142].map(x => <G key={x}>
        {eyesClosed ? <Path d={'M' + (x-8) + ' 97q8 6 16 0'} stroke="#392A32" strokeWidth={4} strokeLinecap="round" fill="none" /> : <>
          <Ellipse cx={x} cy={97} rx={8} ry={10} fill="#392A32" />
          <Circle cx={x+2} cy={94} r={2.5} fill="white" />
        </>}
        <Ellipse cx={x} cy={112} rx={10} ry={5} fill={c.blush} />
      </G>)}
      <Rect x={76} y={104} width={68} height={57} rx={24} fill={c.fur} />
      <Rect x={87} y={109} width={46} height={23} rx={11} fill={c.inner} />
      <G stroke={c.nose} strokeLinecap="round" strokeWidth={4} fill="none">
        <Path d="M97 118l4 4m22-4-4 4M110 131v9q-8 9-16 2m16-2q8 9 16 2" />
      </G>
    </> : <>
    {eyesClosed ? <G stroke="#302C42" strokeWidth={5} strokeLinecap="round" fill="none"><Path d="M79 102q9 7 18 0M124 102q9 7 18 0" /></G> : <>
    <Ellipse cx={88} cy={99} rx={14} ry={20} fill="white" /><Ellipse cx={133} cy={99} rx={14} ry={20} fill="white" />
    <Ellipse cx={92} cy={102} rx={6} ry={10} fill="#302C42" /><Ellipse cx={137} cy={102} rx={6} ry={10} fill="#302C42" />
    <Circle cx={94} cy={98} r={2} fill="white" /><Circle cx={139} cy={98} r={2} fill="white" />
    </>}
    {species === 'rhino' ? <>
      <Rect x={58} y={113} width={104} height={57} rx={28} fill={c.fur} />
      <Path d="M92 129Q107 115 108 88Q110 81 113 88Q115 115 129 129Q111 139 92 129" fill="#FFF2CD" />
      <Path d="M110 89Q116 117 129 129Q119 134 110 134Z" fill="#EBD4AE" />
      <G fill={c.nose}>
        <Ellipse cx={80} cy={137} rx={5} ry={7} /><Ellipse cx={140} cy={137} rx={5} ry={7} />
      </G>
      <Path d="M97 149q13 13 26 0" fill="none" stroke={c.nose} strokeWidth={4} strokeLinecap="round" />
    </> : species === 'gator' ? <>
      <Rect x={48} y={110} width={124} height={54} rx={27} fill="#C5EB93" />
      <Rect x={47} y={108} width={126} height={35} rx={18} fill="#8ADB94" />
      <Path d="M63 135Q109 155 156 135" fill="none" stroke={c.nose} strokeWidth={4} strokeLinecap="round" />
      <Path d="M74 139l12 3-8 10ZM135 142l12-3-4 13Z" fill="white" />
      {[68,151].map(x => <Ellipse key={x} cx={x} cy={126} rx={9} ry={5} fill={c.blush} />)}
      {[98,122].map(x => <Ellipse key={x} cx={x} cy={122} rx={4} ry={5} fill={c.nose} />)}
    </> : species === 'kangaroo' ? <>
      <Ellipse cx={110} cy={140} rx={32} ry={27} fill="#FFE0B6" />
      <Path d="M99 142Q110 157 122 142" stroke={c.nose} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Path d="M97 125Q98 114 110 114Q124 114 124 125Q111 145 97 125" fill={c.nose} />
      <Ellipse cx={106} cy={120} rx={5} ry={2} fill="#92707A" />
      {[72,148].map(x => <Ellipse key={x} cx={x} cy={125} rx={9} ry={6} fill={c.blush} />)}
    </> : <>
      <Ellipse cx={76} cy={126} rx={12} ry={7} fill={c.blush} /><Ellipse cx={145} cy={126} rx={12} ry={7} fill={c.blush} />
      {species === 'cat' ? <Path d="M99 134q6 8 12 0q6 8 12 0" stroke="#58426A" strokeWidth={4} strokeLinecap="round" fill="none" />
        : <><Path d="M93 134q18 24 36 0" fill="#58426A" /><Path d="M103 135h15v10h-15Z" fill="white" /></>}
      <Path d="M102 119q9-8 18 0-9 17-18 0" fill={c.nose} />
      <G stroke={c.whisker} strokeWidth={3} strokeLinecap="round"><Path d="m58 116-16-4m16 12-17 3m121-11 15-5m-15 14 17 2" /></G>
    </>}
    </>}
    <Headwear style={hat.style} color={hat.color} />
    {flag && <G transform="translate(173.4 64.7) scale(.65)">
      <FlagArt id={flag} />
      <Circle cx={7} cy={62} r={7} fill={c.fur} />
    </G>}
  </G>;
}

function Ears({ species }: { species: Species }) {
  const c = furs[species];
  if (species === 'capybara') return <>
    {[59, 161].map(x => <G key={x}>
      <Circle cx={x} cy={58} r={14} fill={c.fur} />
      <Circle cx={x} cy={58} r={8} fill={c.inner} />
    </G>)}
  </>;
  if (species === 'rhino') return <>
    {[false, true].map(right => <G key={String(right)} transform={right ? 'translate(220 0) scale(-1 1)' : undefined}>
      <Path d="M72 86Q37 84 36 42Q37 32 48 36Q82 42 85 72Z" fill={c.fur} />
      <Path d="M68 76Q48 71 46 46Q67 49 75 69Z" fill={c.inner} />
    </G>)}
  </>;
  if (species === 'gator') return null;
  if (species === 'kangaroo') return <>
    {[false, true].map(right => <G key={String(right)} transform={right ? 'translate(220 0) scale(-1 1)' : undefined}>
      <Path d="M80 86Q39 64 42 13Q44 4 54 9Q90 26 94 71Z" fill={c.fur} />
      <Path d="M77 72Q53 55 51 20Q77 39 83 65Z" fill={c.inner} />
    </G>)}
  </>;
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

import Svg, { Circle, G, Path } from 'react-native-svg';

const metals = {
  Cobre: ['#FFDAA6', '#EA985A', '#A9522C', '#773719'],
  Prata: ['#F3FAFF', '#B6CBDF', '#768DAA', '#425779'],
  Ouro: ['#FFF59A', '#FFC335', '#D3870C', '#8A4A08'],
} as const;

// Small engraved silhouettes, drawn in a 32 × 32 square.
const landmarks: Record<string, string> = {
  Lisboa: 'M3 28V8h4v4h3V8h3v7h6V8h3v4h3V8h4v20H19v-5a3 3 0 0 0-6 0v5ZM14 13V3h8l-2 3 2 3h-6v4Z',
  Porto: 'M1 12h30v4H1ZM4 5h4v22H4ZM24 5h4v22h-4ZM8 26a8 8 0 0 1 16 0M11 26a5 5 0 0 1 10 0Z',
  Paris: 'M15 2h2q1 16 12 27h-7q-6-10-12 0H3Q14 18 15 2ZM8 18h16v3H8ZM12 10h8v3h-8Z',
  Nice: 'M16 3a8 8 0 1 1-0.1 0ZM2 21q4-3 9 0t10 0 9 0v3q-4-3-9 0t-10 0-9 0ZM2 27q4-3 9 0t10 0 9 0v3q-4-3-9 0t-10 0-9 0Z',
  Barcelona: 'M3 28 5 9l3 10 3-16 3 16 2-6 2 6 3-16 3 16 3-10 2 19H19v-4a3 3 0 0 0-6 0v4Z',
  Madrid: 'M2 28V10h7V7l7-4 7 4v3h7v18h-4v-8a2 2 0 0 0-4 0v8h-3v-9a3 3 0 0 0-6 0v9h-3v-8a2 2 0 0 0-4 0v8Z',
};

export function CityMedal({ city, metal, size = 48 }: { city: string; metal: keyof typeof metals; size?: number }) {
  const [light, face, rim, ink] = metals[metal];
  const mark = landmarks[city] ?? landmarks.Lisboa;
  return <Svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
    <Path d="M17 33 5 59l11-3 5 7 11-22 11 22 5-7 11 3-12-26Z" fill="#6136AE" />
    <Path d="m18 39-7 16 6-2 4 5 7-15m18-4 7 16-6-2-4 5-7-15" fill="#AC82FF" />
    <Circle cx={32} cy={28} r={25} fill={rim} />
    <Circle cx={32} cy={26} r={24} fill={face} stroke={rim} strokeWidth={2} />
    <Circle cx={32} cy={26} r={20} fill={light} stroke={rim} strokeWidth={1.5} />
    <Circle cx={32} cy={26} r={17.5} fill={face} />
    <Path d="M16 32A17 17 0 0 1 44 14Z" fill={light} opacity={0.55} />
    <G transform="translate(17.6 11.6) scale(.9)" fillRule="evenodd">
      <Path d={mark} fill={light} y={1.6} />
      <Path d={mark} fill={ink} />
    </G>
    <Path d="M14 15Q19 7 30 6" stroke="white" opacity={0.85} strokeWidth={2.5} strokeLinecap="round" fill="none" />
    <Path d="m50 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="white" stroke={rim} strokeWidth={1} />
  </Svg>;
}

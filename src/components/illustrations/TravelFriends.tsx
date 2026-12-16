import { useWindowDimensions } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { TravelerArt } from './Traveler';

function Destination({ x, y, color }: { x: number; y: number; color: string }) {
  return <G transform={`translate(${x} ${y})`}>
    <Path d="M0 0Q-11-11-11-18a11 11 0 1 1 22 0Q11-11 0 0Z" fill={color} stroke="#FFFEFA" strokeWidth={2} />
    <Circle cy={-18} r={4} fill="white" />
  </G>;
}

export function TravelFriends() {
  const { width, height } = useWindowDimensions();
  const size = Math.min(380, width - 48, height * 0.48);
  return <Svg width={size} height={size * 0.75} viewBox="0 0 360 270" style={{ alignSelf: 'center' }}
    accessible accessibilityLabel="Três ratinhos viajantes diante do globo, com uma rota entre vários destinos.">
    <Circle cx={180} cy={125} r={113} fill="#E5F5FF" />
    <Circle cx={180} cy={125} r={105} fill="#99D8F4" />
    <G fill="#8CCF86">
      <Path d="M77 106Q86 59 132 32l18 13-9 13 9 10-19 8-8 17-11-3-7 11 17 18-7 6-21-19Z"/>
      <Path d="M116 121l19-4 28 20-6 18-13 12-10 30-10-19 1-24-14-17Z"/>
      <Path d="M164 23q18-5 34 0l-22 20-13-5Z"/>
      <Path d="M180 87l12-12 8 4 6-12-9-5 17-16 13 5 5-17q39 21 50 68l-20-5-7 16-14-16-9 5-4 21-16-25-10-7-11 6Z"/>
      <Path d="M178 101l26-3 15 20 15 5-14 17-5 22-18 17-8-30-21-8-6-22Z"/>
    </G>
    <Path d="M46 109Q76 5 163 66T305 72" fill="none" stroke="#6747AD" strokeWidth={2.6} strokeDasharray="4 7" strokeLinecap="round"/>
    <Destination x={46} y={110} color="#EE795F" />
    <Destination x={163} y={66} color="#7950D5" />
    <Destination x={305} y={72} color="#E89535" />
    <G transform="translate(255 81) rotate(-23)" strokeLinejoin="round">
      <Path d="M-21 -3L-9 -4 -18 -21 -12 -21 3 -4 17 -4Q28 0 17 4L3 4 -12 21 -18 21 -9 4 -21 3 -27 9 -30 9 -27 0 -30 -9 -27 -9Z" fill="white" stroke="#67519B" strokeWidth={1.8}/>
    </G>
    <Path d="M24 50h34a7 7 0 0 0-7-10 12 12 0 0 0-23 0q-12-1-9 10ZM286 110h46q6-10-7-11a12 12 0 0 0-23 1q-13-4-16 10Z" fill="#D6ECFA"/>
    <Path d="M81 14l3 9 9 3-9 3-3 9-3-9-9-3 9-3ZM336 133l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#FFC958"/>
    <Ellipse cx={180} cy={238} rx={157} ry={19} fill="#EEE8F9"/>
    <G transform="translate(5 111) scale(.51)">
      <TravelerArt eyesClosed shirt="#298F98" backpack="#EB9E41" hat={{ style: 'beret', color: '#E76B62' }} />
    </G>
    <G transform="translate(355 102) scale(-.54 .54)">
      <TravelerArt shirt="#E57849" backpack="#459C99" hat={{ style: 'explorer', color: '#F3BF58' }} />
    </G>
    <G transform="translate(99 76) scale(.74)"><TravelerArt /></G>
  </Svg>;
}

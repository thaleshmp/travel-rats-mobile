import { colors } from '../../design-system/tokens';

export const CHECK_IN_XP = 50;
export const badges = [
  { name: 'Cobre', xp: 100, fraction: 1 / 3, fill: '#F6DDC9', edge: '#D5A17B', ink: '#94552E' },
  { name: 'Prata', xp: 250, fraction: 2 / 3, fill: '#E8EDF3', edge: '#BCC8D5', ink: '#596B80' },
  { name: 'Ouro', xp: 500, fraction: 1, fill: colors.gold, edge: colors.goldEdge, ink: colors.goldInk },
] as const;

export function visitReward(visited: number, total: number) {
  const medal = badges.find(badge => Math.ceil(total * badge.fraction) === visited);
  return { medal, xp: CHECK_IN_XP + (medal?.xp ?? 0) };
}

export type HatStyle = 'cap' | 'beret' | 'explorer';
export type GearCategory = 'shoes' | 'shirt' | 'hat' | 'backpack' | 'flag' | 'background';
export type Appearance = { shoes: string; shirt: string; backpack: string; hat: { style: HatStyle; color: string }; flag: string | null };
export type Milestone = { scope: 'city' | 'country'; place: string; kind: 'visit' | 'progress'; target: number };
export type Gear = { id: string; name: string; category: GearCategory; color: string; hatStyle?: HatStyle; price: number; level?: number; rule?: Milestone; description: string };
export type TravelProgress = Record<string, { visited: boolean; completed: number; total: number }>;
export const catalog: Gear[] = [
  { id: 'cap', name: 'Boné de partida', category: 'hat', color: '#83BE52', hatStyle: 'cap', price: 0, description: 'Toda aventura começa com um primeiro passo.' },
  { id: 'uva', name: 'Camiseta uva', category: 'shirt', color: '#7950D5', price: 0, description: 'Sua companheira desde o primeiro carimbo.' },
  { id: 'forest', name: 'Camiseta floresta', category: 'shirt', color: '#397326', price: 0, description: 'Para quem sempre escolhe o caminho mais verde.' },
  { id: 'terra', name: 'Camiseta terracota', category: 'shirt', color: '#C16840', price: 0, description: 'Um tom quentinho para levar pelo mundo.' },
  { id: 'bag', name: 'Mochila de partida', category: 'backpack', color: '#DB943A', price: 0, description: 'Cabe um mundo de histórias aqui.' },
  { id: 'classic', category: 'background', name: 'Fundo clássico', color: '#F4F0FA', price: 0, description: 'O cenário original da Home.' },
  { id: 'berry', category: 'hat', hatStyle: 'beret', name: 'Boina amora', color: '#AB3068', level: 8, price: 0, description: 'Uma boina exclusiva para explorar a cidade.' },
  { id: 'dusk', category: 'background', name: 'Fundo entardecer', color: '#FFCEAD', level: 8, price: 0, description: 'O último sol do dia entre as colinas.' },
  { id: 'night', category: 'background', name: 'Fundo noite estrelada', color: '#49417F', level: 9, price: 0, description: 'Montanhas sob a luz da lua.' },
  { id: 'aurora', category: 'backpack', name: 'Mochila aurora', color: '#239E93', level: 10, price: 0, description: 'Uma mochila exclusiva para as próximas viagens.' },
  { id: 'ocean', name: 'Boné oceano', category: 'hat', color: '#398EB5', hatStyle: 'cap', price: 150, description: 'Um pedacinho do mar para qualquer destino.' },
  { id: 'sunset', name: 'Camiseta pôr do sol', category: 'shirt', color: '#D85E7D', price: 200, description: 'Para colecionar finais de tarde inesquecíveis.' },
  { id: 'skybag', name: 'Mochila céu', category: 'backpack', color: '#4989BE', price: 300, description: 'Leve nas costas. Cheia de possibilidades.' },
  { id: 'portugal', name: 'Camiseta boas-vindas', category: 'shirt', color: '#27877D', price: 0, rule: { scope: 'country', place: 'Portugal', kind: 'visit', target: 1 }, description: 'Uma lembrança do seu primeiro check-in em Portugal.' },
  { id: 'lisbon', name: 'Boné dos miradouros', category: 'hat', color: '#D79641', hatStyle: 'cap', price: 0, rule: { scope: 'city', place: 'Lisboa', kind: 'progress', target: 50 }, description: 'Metade de Lisboa explorada. Muitas vistas pela frente.' },
  { id: 'paris', name: 'Boina parisiense', category: 'hat', color: '#383347', hatStyle: 'beret', price: 0, rule: { scope: 'city', place: 'Paris', kind: 'progress', target: 100 }, description: 'Paris completa, estilo à altura. Seu troféu de vestir.' },
  { id: 'france', name: 'Camiseta bonjour', category: 'shirt', color: '#426AA6', price: 0, rule: { scope: 'city', place: 'Paris', kind: 'visit', target: 1 }, description: 'Seu primeiro encontro com a Cidade Luz.' },
  { id: 'explorer', name: 'Chapéu explorador', category: 'hat', color: '#C19A68', hatStyle: 'explorer', price: 0, rule: { scope: 'country', place: 'Portugal', kind: 'progress', target: 50 }, description: 'Metade das cidades do catálogo de Portugal concluídas.' },
  { id: 'goldbag', name: 'Mochila de ouro', category: 'backpack', color: '#CBA02F', price: 0, rule: { scope: 'country', place: 'Portugal', kind: 'progress', target: 100 }, description: 'Todas as cidades do catálogo de Portugal. Uma conquista de ouro.' },
  { id: 'shoes-grape', name: 'Tênis uva', category: 'shoes', color: '#7950D5', price: 0, description: 'Seu primeiro par para explorar o mundo.' },
  { id: 'shoes-blue', name: 'Tênis Douro', category: 'shoes', color: '#155BCB', price: 150, description: 'Azul como os azulejos de São Bento.' },
  { id: 'shoes-coral', name: 'Tênis coral', category: 'shoes', color: '#E65446', price: 150, description: 'Um toque de cor a cada passo.' },
  { id: 'porto-background', name: 'Fundo Ribeira do Porto', category: 'background', color: '#81D4DE', price: 0, rule: { scope: 'city', place: 'Porto', kind: 'progress', target: 50 }, description: 'O casario da Ribeira e a Ponte Luís I refletidos no Douro.' },
  { id: 'porto-flag', name: 'Bandeirinha do Porto', category: 'flag', color: '#155BCB', price: 0, rule: { scope: 'city', place: 'Porto', kind: 'progress', target: 100 }, description: 'Do Bolhão à Ribeira, você completou o Porto!' },
  { id: 'portugal-flag', name: 'Bandeirinha de Portugal', category: 'flag', color: '#046A38', price: 0, rule: { scope: 'country', place: 'Portugal', kind: 'progress', target: 100 }, description: 'Complete todas as cidades de Portugal e leve a bandeirinha na mão.' },
];
export function ruleProgress(rule: Milestone, travel: TravelProgress) {
  const place = travel[`${rule.scope}:${rule.place}`];
  if (!place) return 0;
  if (rule.kind === 'visit') return place.visited ? 100 : 0;
  return place.total > 0 ? Math.min(100, Math.floor(place.completed / place.total * 100)) : 0;
}
export function isUnlocked(item: Gear, travel: TravelProgress, level = 0) {
  if (item.level) return level >= item.level;
  return !item.rule || ruleProgress(item.rule, travel) >= (item.rule.kind === 'visit' ? 100 : item.rule.target);
}
export function requirement(item: Gear) {
  if (item.level) return 'Exclusivo do nível ' + item.level;
  const rule = item.rule;
  if (!rule) return 'Disponível para você';
  if (rule.kind === 'visit') return `Faça seu primeiro check-in em ${rule.place}`;
  if (rule.scope === 'country') return `Conclua ${rule.target}% das cidades de ${rule.place}`;
  return rule.target === 100 ? `Complete ${rule.place}` : `Complete ${rule.target}% de ${rule.place}`;
}
export type Wardrobe = { balance: number; owned: string[]; equipped: Record<Exclude<Gear['category'], 'flag'>, string> & Partial<Record<'flag', string>> };
export const initialWardrobe: Wardrobe = { balance: 400, owned: ['shoes-grape', 'cap', 'uva', 'forest', 'terra', 'bag', 'classic'], equipped: { shoes: 'shoes-grape', background: 'classic', hat: 'cap', shirt: 'uva', backpack: 'bag' } };
export function acquire(state: Wardrobe, id: string, travel: TravelProgress, level = 0): Wardrobe {
  const item = catalog.find((gear) => gear.id === id);
  if (!item || !isUnlocked(item, travel, level) || state.owned.includes(id) || state.balance < item.price) return state;
  return { ...state, balance: state.balance - item.price, owned: [...state.owned, id] };
}
export function equip(state: Wardrobe, id: string): Wardrobe {
  const item = catalog.find((gear) => gear.id === id);
  if (!item || !state.owned.includes(id)) return state;
  return { ...state, equipped: { ...state.equipped, [item.category]: id } };
}
export function appearance(state: Wardrobe, preview?: Gear): Appearance {
  function itemFor(category: Gear['category']) {
    const id = preview?.category === category ? preview.id : state.equipped[category];
    return id ? catalog.find((item) => item.id === id) : undefined;
  }
  const hat = itemFor('hat')!;
  const shirt = itemFor('shirt')!;
  const backpack = itemFor('backpack')!;
  const flag = itemFor('flag');
  return {
    shoes: itemFor('shoes')!.color,
    shirt: shirt.color,
    backpack: backpack.color,
    hat: { style: hat.hatStyle!, color: hat.color },
    flag: flag?.id ?? null,
  };
}

export function rarity({ rule, level }: Gear) {
  if (level) return level >= 10 ? 'Lendário' : level >= 9 ? 'Épico' : 'Raro';
  if (!rule || rule.kind === 'visit') return 'Comum';
  if (rule.scope === 'country') return rule.target === 100 ? 'Lendário' : 'Épico';
  return rule.target === 100 ? 'Épico' : 'Raro';
}

/** Only milestones crossed by this visit. Show the city before wider country rewards. */
export function travelUnlocks(before: TravelProgress, after: TravelProgress, owned: string[]) {
  return catalog.filter(item => item.rule && !owned.includes(item.id)
    && !isUnlocked(item, before) && isUnlocked(item, after))
    .sort((a, b) => Number(a.rule?.scope === 'country') - Number(b.rule?.scope === 'country'));
}

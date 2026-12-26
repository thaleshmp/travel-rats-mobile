import test from 'node:test';
import assert from 'node:assert/strict';
import { acquire, appearance, catalog, equip, initialWardrobe, isUnlocked } from '../src/features/shop/catalog.ts';
const item = (id) => catalog.find((gear) => gear.id === id);
test('Paris requires completion; a visit or 99% does not unlock the beret', () => {
  for (const completed of [0, 1, 99]) assert.equal(isUnlocked(item('paris'), { 'city:Paris': { visited: true, completed, total: 100 } }), false);
  assert.equal(isUnlocked(item('paris'), { 'city:Paris': { visited: true, completed: 100, total: 100 } }), true);
  assert.equal(isUnlocked(item('paris'), {}), false);
});
test('city and country thresholds are independent; visits unlock visit rewards', () => {
  const travel = { 'city:Lisboa': { visited: true, completed: 6, total: 12 }, 'country:Portugal': { visited: true, completed: 1, total: 4 } };
  assert.equal(isUnlocked(item('lisbon'), travel), true);
  assert.equal(isUnlocked(item('portugal'), travel), true);
  assert.equal(isUnlocked(item('explorer'), travel), false);
  travel['country:Portugal'].completed = 2;
  assert.equal(isUnlocked(item('explorer'), travel), true);
  assert.equal(isUnlocked(item('goldbag'), travel), false);
  travel['country:Portugal'].completed = 4;
  assert.equal(isUnlocked(item('goldbag'), travel), true);
});
test('Portugal flag stays locked until every catalog city is complete', () => {
  const flag = item('portugal-flag');
  assert.ok(flag, 'Portugal flag should be in the shop catalog');
  assert.equal(flag.category, 'flag');
  assert.equal(flag.price, 0);
  assert.equal(isUnlocked(flag, { 'country:Portugal': { visited: true, completed: 3, total: 4 } }), false);
  assert.equal(isUnlocked(flag, { 'country:Portugal': { visited: true, completed: 4, total: 4 } }), true);
});

test('buy once, reject unaffordable and locked acquisitions, never debit twice', () => {
  const bought = acquire(initialWardrobe, 'ocean', {});
  assert.equal(bought.balance, 250);
  assert.equal(acquire(bought, 'ocean', {}), bought);
  assert.equal(acquire(bought, 'skybag', {}), bought);
  assert.equal(acquire(bought, 'paris', {}), bought);
  assert.equal(acquire(bought, 'unknown', {}), bought);
});
test('equipment requires ownership and preview never changes saved appearance', () => {
  assert.equal(equip(initialWardrobe, 'paris'), initialWardrobe);
  const bought = acquire(initialWardrobe, 'ocean', {});
  const wearing = equip(bought, 'ocean');
  assert.equal(appearance(wearing).hat.color, item('ocean').color);
  assert.equal(appearance(wearing, item('paris')).hat.style, 'beret');
  assert.equal(appearance(wearing).hat.style, 'cap');
  assert.equal(wearing.equipped.shirt, initialWardrobe.equipped.shirt);
});
test('the Portugal flag appears in a preview and after equipping, but not by default', () => {
  const flag = item('portugal-flag');
  assert.equal(appearance(initialWardrobe).flag, null);
  assert.equal(appearance(initialWardrobe, flag).flag, 'portugal-flag');
  const travel = { 'country:Portugal': { visited: true, completed: 4, total: 4 } };
  const owned = acquire(initialWardrobe, 'portugal-flag', travel);
  assert.equal(appearance(equip(owned, 'portugal-flag')).flag, 'portugal-flag');
});

test('milestone reward is free, claimable once, and can be equipped', () => {
  const travel = { 'country:Portugal': { visited: true, completed: 0, total: 4 } };
  const claimed = acquire(initialWardrobe, 'portugal', travel);
  assert.equal(claimed.balance, initialWardrobe.balance);
  assert.equal(acquire(claimed, 'portugal', travel), claimed);
  assert.equal(appearance(equip(claimed, 'portugal')).shirt, item('portugal').color);
});

test('level rewards need manual redemption and never auto-equip', () => {
  assert.equal(acquire(initialWardrobe, 'berry', {}, 7), initialWardrobe);
  const next = acquire(initialWardrobe, 'berry', {}, 8);
  assert.ok(next.owned.includes('berry'));
  assert.deepEqual(next.equipped, initialWardrobe.equipped);
  assert.equal(next.balance, initialWardrobe.balance);
  assert.equal(acquire(next, 'berry', {}, 8), next);
});

test('rarity follows milestones, not price', async () => {
  const { rarity } = await import('../src/features/shop/catalog.ts');
  assert.deepEqual(['skybag','portugal','lisbon','paris','goldbag'].map(id => rarity(item(id))),
    ['Comum','Comum','Raro','Épico','Lendário']);
});

test('Porto flag needs the last city spot and a manual claim', () => {
  const travel = { 'city:Porto': { visited: true, completed: 3, total: 4 } };
  assert.equal(isUnlocked(item('porto-flag'), travel), false);
  travel['city:Porto'].completed++;
  const claimed = acquire(initialWardrobe, 'porto-flag', travel);
  assert.equal(appearance(claimed).flag, null);
  assert.equal(appearance(equip(claimed, 'porto-flag')).flag, 'porto-flag');
  assert.equal(claimed.balance, initialWardrobe.balance);
});

test('sneakers can be tried, bought, worn and swapped back', () => {
  const pair = item('shoes-blue');
  assert.equal(appearance(initialWardrobe, pair).shoes, pair.color);
  const bought = acquire(initialWardrobe, pair.id, {});
  const wearing = equip(bought, pair.id);
  assert.equal(appearance(wearing).shoes, pair.color);
  assert.deepEqual(appearance(equip(wearing, 'shoes-grape')), appearance(initialWardrobe));
});

test('finishing Porto announces city and country unlocks once, without granting them', async () => {
  const { travelUnlocks } = await import('../src/features/shop/catalog.ts');
  const before = {
    'city:Porto': { visited: true, completed: 11, total: 12 },
    'country:Portugal': { visited: true, completed: 1, total: 2 },
  };
  const after = {
    'city:Porto': { visited: true, completed: 12, total: 12 },
    'country:Portugal': { visited: true, completed: 2, total: 2 },
  };
  const owned = [...initialWardrobe.owned, 'goldbag'];
  assert.deepEqual(travelUnlocks(before, after, owned).map(i => i.id), ['porto-flag', 'portugal-flag']);
  assert.deepEqual(travelUnlocks(after, after, owned), []);
  assert.ok(!owned.includes('porto-flag'));
});

test('Porto backdrop unlocks halfway, requires redemption and keeps the flag for completion', async () => {
  const { travelUnlocks } = await import('../src/features/shop/catalog.ts');
  const progress = completed => ({ 'city:Porto': { visited: true, completed, total: 10 } });
  const id = 'porto-background';
  assert.deepEqual(travelUnlocks(progress(4), progress(5), initialWardrobe.owned).map(i => i.id), [id]);
  assert.equal(equip(initialWardrobe, id), initialWardrobe);
  const claimed = acquire(initialWardrobe, id, progress(5));
  assert.equal(claimed.balance, initialWardrobe.balance);
  assert.equal(claimed.equipped.background, 'classic');
  assert.equal(equip(claimed, id).equipped.background, id);
});

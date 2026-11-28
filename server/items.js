// ВОЛАНД - ПРЕДМЕТЫ + УЛУЧШЕНИЕ
// Один мозг: все предметы и цены улучшения считаются здесь.
// Страницы только показывают, что отдаёт сервер.

const TIERS = [
  { tier: 'bw', name: 'Серый', rarity: 'common' },
  { tier: 'green', name: 'Зеленый', rarity: 'green' },
  { tier: 'blue', name: 'Синий', rarity: 'blue' },
  { tier: 'red', name: 'Красный', rarity: 'legend' },
  { tier: 'gold', name: 'Золотой', rarity: 'legendary' },
];

const BASES = [
  { baseId: 'amulet', name: 'Амулет', slot: 'amulet', type: 'equipment', folder: 'equipment', emoji: '📿', stats: [{ key: 'MANA', base: 50, grows: true }, { key: 'CRIT', base: 1, grows: false }] },
  { baseId: 'armor', name: 'Броня', slot: 'armor', type: 'equipment', folder: 'equipment', emoji: '🦺', stats: [{ key: 'HP', base: 100, grows: true }, { key: 'DEF', base: 30, grows: true }] },
  { baseId: 'boots', name: 'Ботинки', slot: 'boots', type: 'equipment', folder: 'equipment', emoji: '👢', stats: [{ key: 'DEF', base: 20, grows: true }, { key: 'DODGE', base: 1, grows: false }, { key: 'HP', base: 20, grows: true }] },
  { baseId: 'bow', name: 'Лук', slot: 'weapon', type: 'weapon', folder: 'weapons', emoji: '🏹', stats: [{ key: 'DMG', base: 35, grows: true }, { key: 'CRIT', base: 1, grows: false }] },
  { baseId: 'earring1', name: 'Серьга 1', slot: 'ear1', type: 'equipment', folder: 'equipment', emoji: '🔹', stats: [{ key: 'CRIT', base: 1, grows: false }, { key: 'DMG', base: 5, grows: true }] },
  { baseId: 'earring2', name: 'Серьга 2', slot: 'ear2', type: 'equipment', folder: 'equipment', emoji: '🔸', stats: [{ key: 'CRIT', base: 1, grows: false }, { key: 'DODGE', base: 1, grows: false }] },
  { baseId: 'gloves', name: 'Перчатки', slot: 'gloves', type: 'equipment', folder: 'equipment', emoji: '🧤', stats: [{ key: 'DEF', base: 15, grows: true }, { key: 'DMG', base: 10, grows: true }] },
  { baseId: 'helmet', name: 'Шлем', slot: 'head', type: 'equipment', folder: 'equipment', emoji: '🪖', stats: [{ key: 'DEF', base: 10, grows: true }, { key: 'HP', base: 20, grows: true }] },
  { baseId: 'ring1', name: 'Кольцо 1', slot: 'ring1', type: 'equipment', folder: 'equipment', emoji: '💍', stats: [{ key: 'DMG', base: 15, grows: true }, { key: 'CRIT', base: 1, grows: false }] },
  { baseId: 'ring2', name: 'Кольцо 2', slot: 'ring2', type: 'equipment', folder: 'equipment', emoji: '💍', stats: [{ key: 'MANA', base: 30, grows: true }, { key: 'DODGE', base: 1, grows: false }] },
  { baseId: 'shield', name: 'Щит', slot: 'shield', type: 'weapon', folder: 'weapons', emoji: '🛡', stats: [{ key: 'DEF', base: 60, grows: true }, { key: 'HP', base: 50, grows: true }, { key: 'PARRY', base: 1, grows: false }] },
  { baseId: 'staff', name: 'Посох', slot: 'weapon', type: 'weapon', folder: 'weapons', emoji: '🪄', stats: [{ key: 'DMG', base: 30, grows: true }, { key: 'MANA', base: 40, grows: true }] },
  { baseId: 'sword', name: 'Меч', slot: 'weapon', type: 'weapon', folder: 'weapons', emoji: '⚔', stats: [{ key: 'DMG', base: 40, grows: true }] },
];

const GROWTH = 1.049;

function buildBonus(base, tierIndex, level) {
  const index = tierIndex * 10 + (level - 1);
  const bonus = {};
  for (const stat of base.stats) {
    if (stat.grows) bonus[stat.key] = Math.round(stat.base * Math.pow(GROWTH, index));
    else bonus[stat.key] = tierIndex + 1;
  }
  return bonus;
}

function buildDesc(bonus) {
  return Object.entries(bonus).map(([key, value]) => '+' + value + ' ' + key).join(' ');
}

const VOLAND_ITEMS = [];
for (const base of BASES) {
  for (let tierIndex = 0; tierIndex < TIERS.length; tierIndex++) {
    const tier = TIERS[tierIndex];
    for (let level = 1; level <= 10; level++) {
      const bonus = buildBonus(base, tierIndex, level);
      VOLAND_ITEMS.push({
        id: base.baseId + '-' + tier.tier + '-lvl' + level,
        name: base.name + ' ' + tier.name + ' Lvl' + level,
        baseId: base.baseId,
        tier: tier.tier,
        level: level,
        slot: base.slot,
        icon: './assets/ui/' + base.folder + '/' + base.baseId + '-' + tier.tier + '.webp',
        emoji: base.emoji,
        bonus: bonus,
        desc: buildDesc(bonus),
        rarity: tier.rarity,
        type: base.type,
      });
    }
  }
}

const MAIN_RESOURCE = { bw: 'quartz', green: 'wood', blue: 'diamond', red: 'stone', gold: 'diamond' };

const TIER_JUMPS = [
  { gold: 500, resources: { wood: 11, essence: 6 } },
  { gold: 1000, resources: { diamond: 11, essence: 6 } },
  { gold: 2000, resources: { stone: 11, essence: 6 } },
  { gold: 4000, resources: { diamond: 13, fang: 6, essence: 6, quartz: 5, wood: 5 } },
];

function buildUpgradeResources(tier, level) {
  if (tier === 'gold') {
    return {
      diamond: level + 3,
      fang: Math.ceil((level + 2) / 2),
      essence: Math.ceil((level + 2) / 2),
      quartz: Math.floor((level + 1) / 2),
      wood: Math.floor((level + 1) / 2),
    };
  }
  const main = MAIN_RESOURCE[tier];
  const secondKey = level % 2 === 1 ? 'fang' : 'essence';
  const secondValue = Math.ceil((level + 2) / 2);
  return { [main]: level + 1, [secondKey]: secondValue };
}

const VOLAND_UPGRADE_COSTS = {};
for (const base of BASES) {
  for (let tierIndex = 0; tierIndex < TIERS.length; tierIndex++) {
    const tier = TIERS[tierIndex].tier;
    for (let level = 1; level <= 10; level++) {
      if (tier === 'gold' && level === 10) continue;
      const fromId = base.baseId + '-' + tier + '-lvl' + level;
      if (level === 10) {
        const nextTier = TIERS[tierIndex + 1].tier;
        const jump = TIER_JUMPS[tierIndex];
        VOLAND_UPGRADE_COSTS[fromId] = { nextId: base.baseId + '-' + nextTier + '-lvl1', gold: jump.gold, resources: jump.resources };
      } else {
        VOLAND_UPGRADE_COSTS[fromId] = { nextId: base.baseId + '-' + tier + '-lvl' + (level + 1), gold: level * 50, resources: buildUpgradeResources(tier, level) };
      }
    }
  }
}

module.exports = { VOLAND_ITEMS, VOLAND_UPGRADE_COSTS };

// Страница 12 на сервере. Мастерская, модернизация.
// Страница только показывает готовое и шлет номер предмета.
// Цену, проверку, списание и замену считает только сервер.
// Внешний вид не меняем, меняем только то, кто считает.
const fs = require('fs');
const path = require('path');
let _itemsModule = {};
try { _itemsModule = require('./items.js') || {}; } catch (e) { _itemsModule = {}; }
const VOLAND_ITEMS = _itemsModule.VOLAND_ITEMS || _itemsModule.items || _itemsModule || [];

const TIER_ORDER = { bw: 0, green: 1, blue: 2, red: 3, gold: 4 };
const TIER_LIST = ['bw', 'green', 'blue', 'red', 'gold'];

const RESOURCE_RU = { quartz: 'КВАРЦ', wood: 'ДЕРЕВО', diamond: 'АЛМАЗ', water: 'ВОДА', stone: 'КАМЕНЬ', bone: 'КОСТЬ', fang: 'КЛЫК', essence: 'ЭССЕНЦИЯ' };
const RESOURCE_EN = { quartz: 'QUARTZ', wood: 'WOOD', diamond: 'DIAMOND', water: 'WATER', stone: 'STONE', bone: 'BONE', fang: 'FANG', essence: 'ESSENCE' };

function loadDbFile(rel) {
  try {
    const p = path.join(__dirname, '..', rel);
    if (!fs.existsSync(p)) return {};
    const raw = fs.readFileSync(p, 'utf8');
    if (!raw) return {};
    const fn = new Function(raw + '\n; return { VOLAND_HERO_WEAPON_TYPE: (typeof VOLAND_HERO_WEAPON_TYPE !== "undefined" ? VOLAND_HERO_WEAPON_TYPE : undefined), VOLAND_WEAPON_SETS: (typeof VOLAND_WEAPON_SETS !== "undefined" ? VOLAND_WEAPON_SETS : undefined), VOLAND_BASE_CLOTHING_IDS: (typeof VOLAND_BASE_CLOTHING_IDS !== "undefined" ? VOLAND_BASE_CLOTHING_IDS : undefined), VOLAND_GET_STARTER_GEAR_FOR_HERO: (typeof VOLAND_GET_STARTER_GEAR_FOR_HERO !== "undefined" ? VOLAND_GET_STARTER_GEAR_FOR_HERO : undefined) };');
    return fn() || {};
  } catch (e) { return {}; }
}

function getWeaponData() {
  let out = {
    heroWeaponType: _itemsModule.VOLAND_HERO_WEAPON_TYPE || undefined,
    weaponSets: _itemsModule.VOLAND_WEAPON_SETS || undefined,
    baseClothing: _itemsModule.VOLAND_BASE_CLOTHING_IDS || undefined,
    starterFn: _itemsModule.VOLAND_GET_STARTER_GEAR_FOR_HERO || undefined
  };
  if (!out.heroWeaponType || !out.weaponSets || !out.baseClothing || !out.starterFn) {
    try {
      const fromItems = loadDbFile('assets/js/db/items.js');
      if (!out.heroWeaponType && fromItems.VOLAND_HERO_WEAPON_TYPE) out.heroWeaponType = fromItems.VOLAND_HERO_WEAPON_TYPE;
      if (!out.weaponSets && fromItems.VOLAND_WEAPON_SETS) out.weaponSets = fromItems.VOLAND_WEAPON_SETS;
      if (!out.baseClothing && fromItems.VOLAND_BASE_CLOTHING_IDS) out.baseClothing = fromItems.VOLAND_BASE_CLOTHING_IDS;
      if (!out.starterFn && fromItems.VOLAND_GET_STARTER_GEAR_FOR_HERO) out.starterFn = fromItems.VOLAND_GET_STARTER_GEAR_FOR_HERO;
    } catch (e) {}
  }
  if (!out.starterFn || !out.baseClothing) {
    try {
      const fromStarter = loadDbFile('assets/js/db/starter.js');
      if (!out.starterFn && fromStarter.VOLAND_GET_STARTER_GEAR_FOR_HERO) out.starterFn = fromStarter.VOLAND_GET_STARTER_GEAR_FOR_HERO;
      if (!out.baseClothing && fromStarter.VOLAND_BASE_CLOTHING_IDS) out.baseClothing = fromStarter.VOLAND_BASE_CLOTHING_IDS;
    } catch (e) {}
  }
  return out;
}

function getItemById(id) {
  if (!id) return null;
  for (let i = 0; i < VOLAND_ITEMS.length; i++) {
    if (VOLAND_ITEMS[i].id === id) return VOLAND_ITEMS[i];
  }
  return null;
}

function resolveItemId(id) {
  if (!id) return id;
  const direct = getItemById(id);
  if (direct) return id;
  for (let i = 0; i < VOLAND_ITEMS.length; i++) {
    const it = VOLAND_ITEMS[i];
    if (it.baseId && String(id).indexOf(it.baseId) === 0) return it.id;
  }
  return id;
}

function parseItemId(id) {
  const parts = String(id || '').split('-');
  let tier = 'bw';
  let level = 1;
  let base = parts[0] || id;
  for (let i = 0; i < parts.length; i++) {
    if (TIER_ORDER[parts[i]] !== undefined) tier = parts[i];
    if (parts[i].indexOf('lvl') === 0) {
      const n = parseInt(parts[i].replace('lvl', '')) || 1;
      level = n;
    }
    if (parts[i].indexOf('level') === 0) {
      const n2 = parseInt(parts[i].replace('level', '')) || 1;
      level = n2;
    }
  }
  return { base: base, tier: tier, level: level };
}

function getUpgradeCost(itemId) {
  const item = getItemById(itemId) || { id: itemId, tier: 'bw', level: 1 };
  const parsed = parseItemId(item.id);
  const tier = item.tier || parsed.tier || 'bw';
  const level = item.level || parsed.level || 1;
  const tierIdx = TIER_ORDER[tier] || 0;
  if (tier === 'gold' && level >= 10) return null;
  let nextTier = tier;
  let nextLevel = level + 1;
  if (level >= 10) {
    if (tierIdx >= 4) return null;
    nextTier = TIER_LIST[tierIdx + 1];
    nextLevel = 1;
  }
  const base = item.baseId || parsed.base || String(item.id).split('-')[0];
  let nextId = base + '-' + nextTier + '-lvl' + nextLevel;
  const nextExists = getItemById(nextId);
  if (!nextExists) {
    const alt1 = base + '-' + nextTier + '-level' + nextLevel;
    if (getItemById(alt1)) nextId = alt1;
    else {
      const candidates = [];
      for (let i = 0; i < VOLAND_ITEMS.length; i++) {
        const cand = VOLAND_ITEMS[i];
        const cBase = cand.baseId || String(cand.id).split('-')[0];
        if (cBase === base && (cand.tier || '') === nextTier && (cand.level || 1) === nextLevel) candidates.push(cand.id);
      }
      if (candidates.length) nextId = candidates[0];
      else nextId = base + '-' + nextTier + '-lvl' + nextLevel;
    }
  }
  const gold = 50 * level * (tierIdx + 1);
  let resources = {};
  const scale = Math.ceil(level / 3);
  if (tierIdx === 0) resources = { quartz: 2 * scale, wood: 2 * scale };
  else if (tierIdx === 1) resources = { quartz: 3 * scale, wood: 3 * scale, stone: 2 * scale };
  else if (tierIdx === 2) resources = { diamond: 2 * scale, water: 3 * scale, bone: 2 * scale };
  else if (tierIdx === 3) resources = { fang: 2 * scale, essence: 1 * scale, diamond: 2 * scale };
  else resources = { fang: 3 * scale, essence: 2 * scale, diamond: 3 * scale };
  return { nextId: nextId, gold: gold, resources: resources, baseGold: gold };
}

function getCraftDiscount(guild) {
  return guild ? 10 : 0;
}

function getDiscountedUpgradeGold(baseGold, discount) {
  const disc = discount || 0;
  return Math.round(baseGold * (1 - disc / 100));
}

function getGold(active) {
  if (!active) return 0;
  if (typeof active.gold === 'number') return parseInt(active.gold) || 0;
  return 0;
}

function getResources(active) {
  if (!active) return {};
  if (active.resources) return active.resources;
  return {};
}

function getInventory(active) {
  if (!active) return [];
  if (active.inventory) return active.inventory;
  return [];
}

function getEquipRaw(active) {
  if (!active) return {};
  if (active.equipped) return active.equipped;
  if (active.equip) return active.equip;
  return {};
}

function canUpgrade(active, itemId, guild) {
  const cost = getUpgradeCost(itemId);
  if (!cost) return { can: false, reason: 'Макс уровень', cost: null };
  const gold = getGold(active);
  const disc = getCraftDiscount(guild);
  const discGold = getDiscountedUpgradeGold(cost.gold, disc);
  if (gold < discGold) return { can: false, reason: 'Не хватает золота: ' + gold + '/' + discGold, cost: cost, discGold: discGold, discount: disc };
  const res = getResources(active);
  for (const rid in cost.resources) {
    const have = parseInt(res[rid] || 0) || 0;
    const need = cost.resources[rid];
    if (have < need) return { can: false, reason: 'Не хватает ' + (RESOURCE_RU[rid] || rid) + ': ' + have + '/' + need, cost: cost, discGold: discGold, discount: disc };
  }
  return { can: true, reason: '', cost: cost, discGold: discGold, discount: disc };
}

function getAllUpgradeable(active, guild) {
  const equippedRaw = getEquipRaw(active);
  const inv = getInventory(active);
  const equippedIds = new Set();
  Object.values(equippedRaw).forEach(function(v) {
    const rid = resolveItemId((typeof v === 'string') ? v : (v.id || v.itemId || ''));
    equippedIds.add(rid);
    equippedIds.add((typeof v === 'string') ? v : (v.id || ''));
  });
  const equippedBases = new Set();
  Object.values(equippedRaw).forEach(function(eid) {
    try {
      const eIt = getItemById(eid) || getItemById(resolveItemId(eid));
      if (eIt) equippedBases.add(eIt.baseId || String(eIt.id).split('-')[0]);
    } catch (e) {}
  });
  let heroId = null;
  let allowedWeaponBases = null;
  const weaponData = getWeaponData();
  try {
    heroId = active ? (active.hero || active.heroId || '') : '';
    if (heroId && weaponData.heroWeaponType && weaponData.weaponSets) {
      const wType = weaponData.heroWeaponType[heroId] || 'sword';
      const weaponIds = weaponData.weaponSets[wType] || [];
      allowedWeaponBases = new Set();
      weaponIds.forEach(function(wid) {
        try {
          const it = getItemById(wid);
          if (it) allowedWeaponBases.add(it.baseId || wid.split('-')[0]);
          else allowedWeaponBases.add(wid.split('-')[0]);
        } catch (e) {}
      });
      if (weaponData.baseClothing) {
        weaponData.baseClothing.forEach(function(cid) {
          try {
            const it = getItemById(cid);
            if (it) allowedWeaponBases.add(it.baseId);
            else allowedWeaponBases.add(cid.split('-')[0]);
          } catch (e) {}
        });
      }
    }
  } catch (e) {}
  let baseMap = {};
  inv.forEach(function(entry) {
    let it = null;
    const entryId = (typeof entry === 'string') ? entry : (entry.id || entry.itemId || '');
    try { it = getItemById(entryId); } catch (e) {}
    if (!it) {
      try {
        const rid = resolveItemId(entryId);
        it = getItemById(rid);
      } catch (e) {}
    }
    if (it) {
      if (!it.tier) it.tier = 'bw';
      if (!it.level) it.level = 1;
      const resolvedId = resolveItemId(it.id);
      if (equippedIds.has(it.id) || equippedIds.has(resolvedId)) return;
      const base = it.baseId || String(it.id).split('-')[0];
      if (equippedBases.has(base)) return;
      if (allowedWeaponBases && ['bow', 'staff', 'sword', 'shield'].includes(base) && !allowedWeaponBases.has(base)) return;
      const cost = getUpgradeCost(it.id);
      const existing = baseMap[base];
      if (!existing) {
        baseMap[base] = { item: it, slot: it.slot, equipped: false, cost: cost, isMax: !cost, invEntry: entry };
      } else {
        const ea = existing.item, eb = it;
        const ta = TIER_ORDER[ea.tier] || 0, tb = TIER_ORDER[eb.tier] || 0;
        if (tb > ta || (tb === ta && (eb.level || 0) > (ea.level || 0))) {
          baseMap[base] = { item: it, slot: it.slot, equipped: false, cost: cost, isMax: !cost, invEntry: entry };
        }
      }
    }
  });
  let all = Object.values(baseMap);
  if (all.length === 0) {
    try {
      let starterIds = [];
      if (heroId && typeof weaponData.starterFn === 'function') {
        starterIds = weaponData.starterFn(heroId) || [];
      } else if (heroId && allowedWeaponBases) {
        starterIds = Array.from(allowedWeaponBases).map(function(b) { return b + '-bw-lvl1'; });
      } else if (weaponData.baseClothing) {
        starterIds = weaponData.baseClothing.slice();
      }
      baseMap = {};
      starterIds.forEach(function(sid) {
        if (equippedIds.has(sid)) return;
        const it = getItemById(sid);
        if (!it) return;
        const base = it.baseId || String(it.id).split('-')[0];
        if (equippedBases.has(base)) return;
        if (baseMap[base]) return;
        if (allowedWeaponBases && ['bow', 'staff', 'sword', 'shield'].includes(base) && !allowedWeaponBases.has(base)) return;
        const cost = getUpgradeCost(it.id);
        baseMap[base] = { item: it, slot: it.slot, equipped: false, cost: cost, isMax: !cost, isFallback: true };
      });
      all = Object.values(baseMap);
    } catch (e) {}
  }
  all.sort(function(a, b) {
    if ((TIER_ORDER[a.item.tier] || 0) !== (TIER_ORDER[b.item.tier] || 0)) return (TIER_ORDER[a.item.tier] || 0) - (TIER_ORDER[b.item.tier] || 0);
    return (a.item.level || 1) - (b.item.level || 1);
  });
  return all;
}

function buildState(username, userData, active, helpers) {
  const guild = helpers.battleGetGuildForUser ? helpers.battleGetGuildForUser(username) : null;
  const discount = getCraftDiscount(guild);
  const gold = getGold(active);
  const resources = getResources(active);
  let totalRes = 0;
  for (const k in resources) totalRes += parseInt(resources[k] || 0) || 0;
  const rawList = getAllUpgradeable(active, guild);
  const items = rawList.map(function(entry) {
    const cur = entry.item;
    const cost = entry.cost;
    const check = cost ? canUpgrade(active, cur.id, guild) : { can: false, reason: 'Макс уровень', cost: null };
    let next = null;
    let costOut = null;
    if (cost) {
      const nextItem = getItemById(cost.nextId);
      const discGold = getDiscountedUpgradeGold(cost.gold, discount);
      const resList = [];
      for (const rid in cost.resources) {
        const need = cost.resources[rid];
        const have = parseInt(resources[rid] || 0) || 0;
        resList.push({ id: rid, name: RESOURCE_RU[rid] || rid, nameEn: RESOURCE_EN[rid] || rid, have: have, need: need, ok: have >= need });
      }
      costOut = { nextId: cost.nextId, gold: cost.gold, baseGold: cost.baseGold, discountedGold: discGold, resources: resList };
      if (nextItem) {
        next = { id: nextItem.id, name: nextItem.name || nextItem.id, nameEn: nextItem.nameEn || nextItem.name || nextItem.id, tier: nextItem.tier || 'bw', level: nextItem.level || 1, slot: nextItem.slot || '', desc: nextItem.desc || '', icon: nextItem.icon || '', emoji: nextItem.emoji || '', bonus: nextItem.bonus || {} };
      } else {
        next = { id: cost.nextId, name: cost.nextId, nameEn: cost.nextId, tier: '', level: 0, slot: '', desc: '', icon: '', emoji: '', bonus: {} };
      }
    }
    return {
      id: cur.id,
      name: cur.name || cur.id,
      nameEn: cur.nameEn || cur.name || cur.id,
      tier: cur.tier || 'bw',
      level: cur.level || 1,
      slot: cur.slot || '',
      desc: cur.desc || '',
      icon: cur.icon || '',
      emoji: cur.emoji || '',
      bonus: cur.bonus || {},
      isMax: !!entry.isMax,
      isFallback: !!entry.isFallback,
      equipped: !!entry.equipped,
      cost: costOut,
      next: next,
      can: !!check.can,
      reason: check.reason || ''
    };
  });
  return { ok: true, gold: gold, resources: resources, totalResources: totalRes, discount: discount, items: items, count: items.length };
}

module.exports = function registerPage12(app, helpers) {
  app.get('/api/page12', (req, res) => {
    const username = req.query.user || req.query.username || '';
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, req.query.token)) return res.json({ ok: false, error: 'Нет доступа' });
    const userData = helpers.battleGetUserData(username);
    if (!userData) return res.json({ ok: false, error: 'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if (!active) return res.json({ ok: false, error: 'Нет активного сейва' });
    if (!active.hero && !active.heroId) return res.json({ ok: false, error: 'Нет героя в сейве' });
    return res.json(buildState(username, userData, active, helpers));
  });

  app.post('/api/page12/upgrade', (req, res) => {
    const body = req.body || {};
    const username = body.username || body.user || '';
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok: false, error: 'Нет доступа' });
    const userData = helpers.battleGetUserData(username);
    if (!userData) return res.json({ ok: false, error: 'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if (!active) return res.json({ ok: false, error: 'Нет активного сейва' });
    const itemId = body.itemId || body.id || '';
    if (!itemId) return res.json({ ok: false, error: 'Нет предмета' });
    const guild = helpers.battleGetGuildForUser ? helpers.battleGetGuildForUser(username) : null;
    const cost = getUpgradeCost(itemId);
    if (!cost) return res.json({ ok: false, error: 'Макс уровень' });
    const check = canUpgrade(active, itemId, guild);
    if (!check.can) return res.json({ ok: false, error: check.reason });
    const discount = getCraftDiscount(guild);
    const discGold = getDiscountedUpgradeGold(cost.gold, discount);
    const gold = getGold(active);
    const resObj = Object.assign({}, getResources(active));
    for (const rid in cost.resources) {
      resObj[rid] = (parseInt(resObj[rid] || 0) || 0) - cost.resources[rid];
    }
    const inv = getInventory(active).slice();
    let removed = false;
    const nextInv = [];
    for (let i = 0; i < inv.length; i++) {
      const entry = inv[i];
      const eid = (typeof entry === 'string') ? entry : (entry.id || entry.itemId || '');
      if (!removed && (eid === itemId || resolveItemId(eid) === resolveItemId(itemId))) { removed = true; continue; }
      nextInv.push(entry);
    }
    if (!removed) {
      const list = getAllUpgradeable(active, guild);
      const isFallback = list.some(function(e) { return e.item.id === itemId && e.isFallback; });
      if (!isFallback && inv.length > 0) {
        return res.json({ ok: false, error: 'Предмет не найден в сумке' });
      }
    }
    nextInv.push({ id: cost.nextId });
    active.gold = gold - discGold;
    active.resources = resObj;
    active.inventory = nextInv;
    if (helpers.battleSaveUserData) helpers.battleSaveUserData(username, userData);
    const state = buildState(username, userData, active, helpers);
    return res.json({ ok: true, nextId: cost.nextId, cost: { gold: discGold, baseGold: cost.gold }, state: state });
  });
};

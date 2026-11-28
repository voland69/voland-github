// VOLAND - PAGE4 NA SERVERE
// Берет активный сейв через те же помощники, что и бой.
const { VOLAND_ITEMS } = require('./items.js');

const ITEM_BY_ID = new Map(VOLAND_ITEMS.map(it => [String(it.id), it]));

function getItem(id){
  return ITEM_BY_ID.get(String(id)) || null;
}

function invId(entry){
  if(entry && typeof entry === 'object' && entry.id) return entry.id;
  return entry;
}

const BASE_CLOTHING_IDS = ['helmet-bw-lvl1','amulet-bw-lvl1','armor-bw-lvl1','gloves-bw-lvl1','boots-bw-lvl1','ring1-bw-lvl1','ring2-bw-lvl1','earring1-bw-lvl1','earring2-bw-lvl1'];
const WEAPON_SETS = {
  bow: ['bow-bw-lvl1'],
  staff: ['staff-bw-lvl1'],
  sword: ['sword-bw-lvl1','shield-bw-lvl1']
};
const HERO_WEAPON_TYPE = {
  'archer-f': 'bow',
  'archer-m': 'bow',
  'mage-m': 'staff',
  'mage-f': 'staff',
  'necro-f': 'staff',
  'necro-m': 'staff',
  'warrior-f': 'sword',
  'warrior-m': 'sword'
};
function getStarterGearForHero(heroId){
  var base = BASE_CLOTHING_IDS.slice();
  var wType = HERO_WEAPON_TYPE[heroId] || 'sword';
  var weapons = WEAPON_SETS[wType] || WEAPON_SETS['sword'];
  return base.concat(weapons);
}

function page4Bonus(equipped){
  const bonus = { HP:0, MANA:0, DMG:0, DEF:0, CRIT:0, DODGE:0, PARRY:0 };
  for(const raw of Object.values(equipped || {})){
    const it = getItem(invId(raw));
    if(!it) continue;
    for(const k of Object.keys(bonus)){
      bonus[k] += (it.bonus && it.bonus[k]) || 0;
    }
  }
  return bonus;
}

function normalizeActive(active){
  active.equip = active.equip || {};
  active.inventory = active.inventory || [];
  active.gold = active.gold || 0;
  active.resources = active.resources || {};
  active.upgrade = active.upgrade || {};
  // Стартовый шмот: если у героя пусто и на герое и в сумке, выдаем стартовый набор в сумку.
  // Раньше это делал браузер, теперь делает сервер.
  var hasEquip = Object.keys(active.equip).length > 0;
  var hasInv = active.inventory.length > 0;
  if(!hasEquip && !hasInv){
    var heroId = active.hero || active.heroId || '';
    var starter = getStarterGearForHero(heroId);
    // Только те предметы, которые есть в списке предметов сервера
    active.inventory = starter.filter(function(id){ return getItem(id); });
  }
  return active;
}

function stateResponse(active){
  const bonus = page4Bonus(active.equip);
  const equippedItems = {};
  for(const slot of Object.keys(active.equip || {})){
    const it = getItem(invId(active.equip[slot]));
    if(it) equippedItems[slot] = it;
  }
  const bagItems = (active.inventory || []).map(entry => getItem(invId(entry))).filter(Boolean);
  return { ok:true, equipped: active.equip, equippedItems, bag: active.inventory, bagItems, gold: active.gold, resources: active.resources, upgrade: active.upgrade, bonus, hero: active.hero || '' };
}

module.exports = function registerPage4(app, helpers){
  function getCtx(req){
    const body = req.body || {};
    const username = body.username || '';
    if(!username) return { error:'Нет имени' };
    if(!helpers.checkToken(username, body.token)) return { error:'Нет доступа' };
    const userData = helpers.battleGetUserData(username);
    if(!userData) return { error:'Нет сейва' };
    const active = helpers.battleGetActiveSave(userData);
    if(!active) return { error:'Нет активного сейва' };
    return { username, userData, active: normalizeActive(active), body };
  }

  app.post('/api/page4/state', (req, res) => {
    const ctx = getCtx(req);
    if(ctx.error) return res.json({ ok:false, error: ctx.error });
    // Сохраняем стартовый набор, если он только что выдан
    try{ helpers.battleSaveUserData(ctx.username, ctx.userData); }catch(e){}
    return res.json(stateResponse(ctx.active));
  });

  app.post('/api/page4/equip', (req, res) => {
    const ctx = getCtx(req);
    if(ctx.error) return res.json({ ok:false, error: ctx.error });
    const active = ctx.active;
    const it = getItem(ctx.body.itemId);
    if(!it) return res.json({ ok:false, error:'Предмет не найден' });
    const idx = active.inventory.findIndex(x => String(invId(x)) === String(it.id));
    if(idx === -1) return res.json({ ok:false, error:'Предмета нет в сумке' });
    if(!it.slot) return res.json({ ok:false, error:'У предмета нет слота' });
    const oldId = invId(active.equip[it.slot]);
    if(oldId) active.inventory.push(oldId);
    active.inventory.splice(idx, 1);
    active.equip[it.slot] = it.id;
    helpers.battleSaveUserData(ctx.username, ctx.userData);
    return res.json(stateResponse(active));
  });

  app.post('/api/page4/unequip', (req, res) => {
    const ctx = getCtx(req);
    if(ctx.error) return res.json({ ok:false, error: ctx.error });
    const active = ctx.active;
    const slot = ctx.body.slot;
    if(!slot || !active.equip[slot]) return res.json({ ok:false, error:'Слот пустой' });
    const id = invId(active.equip[slot]);
    delete active.equip[slot];
    active.inventory.push(id);
    helpers.battleSaveUserData(ctx.username, ctx.userData);
    return res.json(stateResponse(active));
  });

  app.post('/api/page4/use-potion', (req, res) => {
    return res.json({ ok:false, error:'No potion description in files' });
  });
};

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

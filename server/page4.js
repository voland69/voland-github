// VOLAND - PAGE4 NA SERVERE
// Берет активный сейв через те же помощники, что и бой.
const { VOLAND_ITEMS } = require('./items.js');
const battle = require('./battle.js');
const fs = require('fs');
const path = require('path');

const ITEM_BY_ID = new Map(VOLAND_ITEMS.map(it => [String(it.id), it]));

var POTION_DEFS = {};
(function(){
  var amounts = { xs:{hp:50, mana:20, stam:5}, s:{hp:100, mana:40, stam:10}, m:{hp:200, mana:80, stam:15}, l:{hp:400, mana:150, stam:25} };
  var types = { hp:{label:'HP', emoji:'❤️'}, mana:{label:'МАНА', emoji:'💙'}, stam:{label:'СТАМИНА', emoji:'💚'} };
  var sizes = { xs:'МАЛОЕ', s:'СРЕДНЕЕ', m:'БОЛЬШОЕ', l:'ОГРОМНОЕ' };
  Object.keys(types).forEach(function(tp){
    Object.keys(amounts).forEach(function(sz){
      var id = 'potion-' + tp + '-' + sz;
      var amt = amounts[sz][tp];
      POTION_DEFS[id] = { id:id, name:'Зелье ' + types[tp].label + ' ' + sizes[sz], desc:'Восстанавливает ' + amt + ' ' + types[tp].label, emoji:'', icon:'./assets/ui/potions/' + tp + '-' + sz + '.webp', isPotion:true, potionType:tp, amount:amt, slot:'', rarity:'common', bonus:{} };
    });
  });
})();
function loadGuildForUser(username){
  try{
    var gp = path.join(__dirname, '..', 'data', 'guilds.json');
    if(!fs.existsSync(gp)) return null;
    var raw = fs.readFileSync(gp, 'utf8');
    if(!raw) return null;
    var guilds = JSON.parse(raw);
    for(var k in guilds){
      var g = guilds[k];
      if(Array.isArray(g.members) && g.members.includes(username)) return g;
      if(g.members && g.members[username]) return g;
    }
  }catch(e){}
  return null;
}
function getItem(id){
  if(POTION_DEFS[String(id)]) return POTION_DEFS[String(id)];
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
  var hasInvGear = false;
  try{ (active.inventory||[]).forEach(function(entry){ var _it = getItem(invId(entry)); if(_it && !_it.isPotion) hasInvGear = true; }); }catch(e){}
  if(!hasEquip && !hasInvGear){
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
  var potionCounts = {};
  var bagItems = [];
  (active.inventory || []).forEach(function(entry){
    var id = String(invId(entry));
    var it = getItem(id);
    if(!it) return;
    if(it.isPotion){
      potionCounts[id] = (potionCounts[id]||0) + 1;
    } else {
      bagItems.push(it);
    }
  });
  Object.keys(potionCounts).forEach(function(pid){
    var pit = getItem(pid);
    var copy = Object.assign({}, pit);
    copy.count = potionCounts[pid];
    bagItems.push(copy);
  });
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
    const ctx = getCtx(req);
    if(ctx.error) return res.json({ ok:false, error: ctx.error });
    const active = ctx.active;
    const itemId = String(ctx.body.itemId || '');
    const pot = POTION_DEFS[itemId];
    if(!pot) return res.json({ ok:false, error:'Зелье не найдено' });
    const idx = active.inventory.findIndex(x => String(invId(x)) === itemId);
    if(idx === -1) return res.json({ ok:false, error:'Зелья нет в сумке' });
    active.inventory.splice(idx, 1);
    var heroId = active.hero || active.heroId || '';
    var heroData = battle.HEROES ? battle.HEROES[heroId] : null;
    var maxHP = null, maxMana = null, maxStam = 100;
    try{
      if(heroData){
        var guild = helpers.battleGetGuildForUser ? helpers.battleGetGuildForUser(ctx.username) : loadGuildForUser(ctx.username);
        var calc = battle.calcStats(active, heroId, { st: heroData.stats }, VOLAND_ITEMS, guild);
        maxHP = calc.cur.HP;
        maxMana = calc.cur.MANA;
        maxStam = 100 + ((calc.guildBonus && calc.guildBonus.STAM) || 0);
      }
    }catch(e){}
    var now = Date.now();
    if(pot.potionType === 'hp'){
      var curHP = typeof active.hp_current === 'number' ? active.hp_current : (maxHP || 0);
      var nvHP = curHP + pot.amount;
      if(maxHP !== null) nvHP = Math.min(maxHP, nvHP);
      active.hp_current = nvHP;
      active.lastHPUpdate = now;
    } else if(pot.potionType === 'mana'){
      var curMana = typeof active.mana_current === 'number' ? active.mana_current : (maxMana || 0);
      var nvMana = curMana + pot.amount;
      if(maxMana !== null) nvMana = Math.min(maxMana, nvMana);
      active.mana_current = nvMana;
      active.lastMANAUpdate = now;
    } else if(pot.potionType === 'stam'){
      var curStam = typeof active.stamina === 'number' ? active.stamina : maxStam;
      active.stamina = Math.min(maxStam, curStam + pot.amount);
    }
    helpers.battleSaveUserData(ctx.username, ctx.userData);
    return res.json(stateResponse(active));
  });
};

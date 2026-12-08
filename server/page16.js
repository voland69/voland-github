// Сервер страницы 16. Башня. Отдельный файл, сразу отдельно.
// Страница только показывает готовое и шлет действие.
// Бой, рейтинг, зелья, босс считает только сервер.
// Мана за раунд не растет. Откат скилов переносится на следующий этаж.
// Всплывающий урон: сервер парсит журнал движка и отдает цифры урона отдельным списком floats.
// Исправление 2: цель больше не парсится из текста журнала. Фаза героя = урон по боссу, фаза босса = урон по герою, конец раунда = точки. Так стрелка и имя героя больше не могут перепутать цель.
// Внешний вид не меняем.

const battle = require('./battle.js');
const { VOLAND_ITEMS } = require('./items.js');
const fs = require('fs');
const path = require('path');

var towerBattles = {};

const TOWER_BASE_HP = 300;
const TOWER_BASE_DEF = 100;
const TOWER_BASE_DMG = 100;
const TOWER_GROWTH = 0.10;
const TOWER_ENTRY_COST = 10;
const TOWER_RESOURCE_CHANCE = 0.05;
const HP_REGEN_MS = 6 * 1000;
const MANA_REGEN_MS = 20 * 1000;
const STAMINA_REGEN_MS = 90 * 1000;

const ITEM_BY_ID = new Map(VOLAND_ITEMS.map(function(it){ return [String(it.id), it]; }));

var POTION_DEFS = {};
(function(){
  var amounts = { xs:{hp:50, mana:20, stam:5}, s:{hp:100, mana:40, stam:10}, m:{hp:200, mana:80, stam:15}, l:{hp:400, mana:150, stam:25} };
  var types = { hp:{label:'HP'}, mana:{label:'МАНА'}, stam:{label:'СТАМИНА'} };
  var sizes = { xs:'МАЛОЕ', s:'СРЕДНЕЕ', m:'БОЛЬШОЕ', l:'ОГРОМНОЕ' };
  Object.keys(types).forEach(function(tp){
    Object.keys(amounts).forEach(function(sz){
      var id = 'potion-' + tp + '-' + sz;
      var amt = amounts[sz][tp];
      POTION_DEFS[id] = { id:id, name:'Зелье ' + types[tp].label + ' ' + sizes[sz], desc:'Восстанавливает ' + amt + ' ' + types[tp].label, icon:'./assets/ui/potions/' + tp + '-' + sz + '.webp', isPotion:true, potionType:tp, amount:amt, slot:'', rarity:'common', bonus:{} };
    });
  });
})();

function dayStr(){
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function invId(entry){
  if(entry && typeof entry === 'object' && entry.id) return entry.id;
  return entry;
}

function getItem(id){
  if(POTION_DEFS[String(id)]) return POTION_DEFS[String(id)];
  return ITEM_BY_ID.get(String(id)) || null;
}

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

function getGuild(username, helpers){
  if(helpers.battleGetGuildForUser){
    try{
      var g = helpers.battleGetGuildForUser(username);
      if(g) return g;
    }catch(e){}
  }
  return loadGuildForUser(username);
}

function getStaminaWithRegen(save, maxStam, guildBonus){
  var now = Date.now();
  var cur = save.stamina;
  var last = save.lastStaminaUpdate;
  if(typeof cur !== 'number' || typeof last !== 'number'){
    return { value:maxStam, last:now };
  }
  var regenMs = STAMINA_REGEN_MS;
  try{
    var mult = 1 + ((guildBonus && guildBonus.REGEN) || 0) / 100;
    if(mult > 0) regenMs = Math.max(1000, Math.round(STAMINA_REGEN_MS / mult));
  }catch(e){}
  var elapsed = now - last;
  if(elapsed < 0) elapsed = 0;
  var regen = Math.floor(elapsed / regenMs);
  if(regen > 0){
    var nv = Math.min(maxStam, cur + regen);
    var nl = last + regen * regenMs;
    if(nv >= maxStam) nl = now;
    return { value:nv, last:nl };
  }
  return { value:cur, last:last };
}

function getCurrentWithRegen(save, maxVal, curField, lastField, regenMs){
  var now = Date.now();
  var cur = save[curField];
  var last = save[lastField];
  if(typeof cur !== 'number' || typeof last !== 'number'){
    return { value:maxVal, last:now };
  }
  var elapsed = now - last;
  if(elapsed < 0) elapsed = 0;
  var regen = Math.floor(elapsed / regenMs);
  if(regen > 0 && cur < maxVal){
    var nv = Math.min(maxVal, cur + regen);
    var nl = last + regen * regenMs;
    if(nv >= maxVal) nl = now;
    return { value:nv, last:nl };
  }
  return { value:Math.min(maxVal, cur), last:last };
}

function bossForFloor(floor){
  var mult = 1 + TOWER_GROWTH * (floor - 1);
  var maxHp = Math.round(TOWER_BASE_HP * mult);
  var def = Math.round(TOWER_BASE_DEF * mult);
  var dmg = Math.round(TOWER_BASE_DMG * mult);
  return { name:'БОСС БАШНИ', floor:floor, img:'./assets/enemies/bg-tower-boss.webp', bg:'./assets/enemies/bg-tower-boss.webp', hp:maxHp, maxHp:maxHp, hpPct:100, def:def, dmg:dmg };
}

function lootList(){
  var out = [];
  try{
    var dir = path.join(__dirname, '..', 'assets', 'ui', 'loot');
    var files = fs.readdirSync(dir);
    files.forEach(function(f){
      var low = String(f).toLowerCase();
      if(low.indexOf('gold') !== -1) return;
      if(low.indexOf('.webp') === -1 && low.indexOf('.png') === -1 && low.indexOf('.jpg') === -1 && low.indexOf('.jpeg') === -1) return;
      var base = f.replace(/\.(webp|png|jpg|jpeg)$/i, '');
      var id = base.replace(/^loot[-_]/i, '').replace(/^ui[-_]/i, '');
      if(!id) return;
      out.push({ id:id, icon:'./assets/ui/loot/' + f });
    });
  }catch(e){}
  if(out.length) return out;
  var seen = {};
  var enemies = battle.ENEMIES || {};
  Object.keys(enemies).forEach(function(loc){
    (enemies[loc] || []).forEach(function(en){
      (en.drops || []).forEach(function(d){
        if(!d || !d.id) return;
        if(seen[d.id]) return;
        seen[d.id] = true;
        out.push({ id:d.id, icon:'./assets/ui/loot/' + d.id + '.webp' });
      });
    });
  });
  return out;
}

function potionsForHero(active){
  var counts = {};
  var order = [];
  (active.inventory || []).forEach(function(entry){
    var id = String(invId(entry));
    var pot = POTION_DEFS[id];
    if(!pot) return;
    if(pot.potionType !== 'hp' && pot.potionType !== 'mana') return;
    if(!counts[id]){
      counts[id] = 0;
      order.push(id);
    }
    counts[id] += 1;
  });
  var out = [];
  order.forEach(function(id){
    var pot = POTION_DEFS[id];
    out.push({ id:pot.id, name:pot.name, type:pot.potionType === 'hp' ? 'HP' : 'MANA', count:counts[id], heal:pot.amount, icon:pot.icon });
  });
  return out;
}

function ratingPath(){
  return path.join(__dirname, '..', 'data', 'tower-rating.json');
}

function loadRating(){
  try{
    var p = ratingPath();
    if(!fs.existsSync(p)) return [];
    var raw = fs.readFileSync(p, 'utf8');
    if(!raw) return [];
    var arr = JSON.parse(raw);
    if(Array.isArray(arr)) return arr;
    return [];
  }catch(e){
    return [];
  }
}

function saveRating(arr){
  try{
    fs.writeFileSync(ratingPath(), JSON.stringify(arr, null, 2), 'utf8');
  }catch(e){}
}

function ratingForTower(myHeroName, myFloor){
  var arr = loadRating();
  arr.sort(function(a, b){ return (b.floor || 0) - (a.floor || 0); });
  var rows = [];
  var meInTop = false;
  var top = arr.slice(0, 5);
  top.forEach(function(r, idx){
    var isMe = String(r.heroName) === String(myHeroName);
    if(isMe) meInTop = true;
    rows.push({ place:idx + 1, heroName:r.heroName, floor:r.floor || 0, isMe:isMe });
  });
  if(!meInTop){
    var myEntry = null;
    arr.forEach(function(r){
      if(String(r.heroName) === String(myHeroName)) myEntry = r;
    });
    var myFloorVal = myEntry ? (myEntry.floor || 0) : (myFloor || 0);
    rows.push({ place:rows.length + 1, heroName:myHeroName, floor:myFloorVal, isMe:true });
  }
  if(!rows.length){
    rows.push({ place:1, heroName:myHeroName, floor:myFloor || 0, isMe:true });
  }
  return rows;
}

function heroSkillsForPage(heroId, fighter){
  var infos = battle.getSkillInfo(heroId) || [];
  var out = [];
  out.push({ idx:0, id:'attack', name:'АТАКА', icon:'./assets/heroes/icon_attack.webp', emoji:'', mana:0, cd:0, canUse:true, desc:'Обычная атака', short:'', isUlt:false });
  var keys = ['W', 'E', 'R', 'T'];
  for(var i = 1; i <= 4; i++){
    var si = infos[i];
    if(!si) continue;
    var cd = fighter ? (fighter.cd[i] || 0) : 0;
    var mana = fighter ? fighter.mana : 0;
    var can = cd === 0 && mana >= (si.mana || 0);
    out.push({ idx:i, id:'skill' + i, name:si.name, icon:(si.icons && si.icons[0]) || '', emoji:si.emoji || '', mana:si.mana || 0, cd:cd, canUse:can, desc:si.desc || '', short:si.short || '', isUlt:(i === 4) });
  }
  return out;
}

function heroViewForLobby(active, guild, calc){
  var heroId = active.hero || active.heroId || '';
  var heroData = battle.HEROES[heroId] || {};
  var maxHp = calc.cur.HP;
  var maxMana = calc.cur.MANA;
  var hpReg = getCurrentWithRegen(active, maxHp, 'hp_current', 'lastHPUpdate', HP_REGEN_MS);
  var manaReg = getCurrentWithRegen(active, maxMana, 'mana_current', 'lastMANAUpdate', MANA_REGEN_MS);
  var curHp = hpReg.value;
  var curMana = manaReg.value;
  var tmpFighter = { mana:curMana, cd:[0, 0, 0, 0, 0] };
  var skills = heroSkillsForPage(heroId, tmpFighter);
  return { name:active.name || '', heroId:heroId, img:heroData.img || '', hp:curHp, maxHp:maxHp, hpPct:maxHp ? Math.round(curHp / maxHp * 100) : 0, mana:curMana, maxMana:maxMana, manaPct:maxMana ? Math.round(curMana / maxMana * 100) : 0, level:calc.lvl || 1, skills:skills };
}


function floatsForPhase(bossBefore, bossAfter, heroBefore, heroAfter, manaBefore, manaAfter, phase, logsText){
  var out = [];
  var txt = String(logsText || '').toLowerCase();
  var bossDelta = bossBefore - bossAfter;
  var heroDelta = heroBefore - heroAfter;
  var heroHeal = heroAfter - heroBefore;
  var manaDelta = manaAfter - manaBefore;
  if(phase === 'hero'){
    if(bossDelta > 0){
      var k = 'normal';
      if(txt.indexOf('крит') !== -1) k = 'crit';
      else if(txt.indexOf('яд') !== -1 || txt.indexOf('ожог') !== -1 || txt.indexOf('отрав') !== -1 || txt.indexOf('горен') !== -1) k = 'dot';
      out.push({ target:'boss', kind:k, value:bossDelta });
    }
    if(heroDelta > 0) out.push({ target:'hero', kind:'damage', value:heroDelta });
    if(heroHeal > 0) out.push({ target:'hero', kind:'heal', value:heroHeal });
    if(manaDelta > 0) out.push({ target:'hero', kind:'mana', value:manaDelta });
  } else if(phase === 'enemy'){
    if(heroDelta > 0) out.push({ target:'hero', kind:'damage', value:heroDelta });
    if(bossDelta > 0) out.push({ target:'boss', kind:'normal', value:bossDelta });
    if(heroHeal > 0) out.push({ target:'hero', kind:'heal', value:heroHeal });
    if(manaDelta > 0) out.push({ target:'hero', kind:'mana', value:manaDelta });
  } else if(phase === 'end'){
    if(bossDelta > 0) out.push({ target:'boss', kind:'dot', value:bossDelta });
    if(heroDelta > 0) out.push({ target:'hero', kind:'damage', value:heroDelta });
    if(heroHeal > 0) out.push({ target:'hero', kind:'heal', value:heroHeal });
    if(manaDelta > 0) out.push({ target:'hero', kind:'mana', value:manaDelta });
  }
  return out;
}
function battleToPage(st){
  var p = st.battle.player;
  var e = st.battle.enemy;
  var boss = st.boss;
  var skills = heroSkillsForPage(st.heroId, p);
  var hero = { name:st.heroName, heroId:st.heroId, img:st.heroImg, hp:p.hp, maxHp:p.maxHp, hpPct:p.maxHp ? Math.round(p.hp / p.maxHp * 100) : 0, mana:p.mana, maxMana:p.maxMana, manaPct:p.maxMana ? Math.round(p.mana / p.maxMana * 100) : 0, level:st.level, skills:skills };
  var bossOut = { name:boss.name, floor:st.floor, img:boss.img, bg:boss.bg, hp:e.hp, maxHp:e.maxHp, hpPct:e.maxHp ? Math.round(e.hp / e.maxHp * 100) : 0, def:boss.def, dmg:boss.dmg };
  var log = st.log.slice(-200);
  var potions = potionsForHero(st.activeRef);
  return { floor:st.floor, hero:hero, boss:bossOut, log:log, potions:potions, rewards:st.rewards, state:st.state, floorCleared:st.state === 'floorCleared', heroDead:st.state === 'dead', floats: (st.lastFloats || []).slice() };
}

function pushEngineLog(st, fromIdx){
  var logs = st.battle.log || [];
  for(var i = fromIdx; i < logs.length; i++){
    var en = logs[i];
    if(!en) continue;
    st.log.push({ hero_name:'', message:en.msg || '' });
  }
}

function makeBattleObject(active, guild, calc, heroHp, heroMana, floor){
  var heroId = active.hero || active.heroId || '';
  var heroData = battle.HEROES[heroId] || {};
  var boss = bossForFloor(floor);
  var player = battle.makeFighter({
    hero:heroId, name:active.name || heroData.n || 'VOLAND',
    baseDmg:calc.cur.DMG, baseDef:calc.cur.DEF, baseCrit:calc.cur.CRIT, baseDodge:calc.cur.DODGE, baseParry:calc.cur.PARRY,
    maxHp:calc.cur.HP, hp:heroHp, maxMana:calc.cur.MANA, mana:heroMana
  });
  var mob = battle.makeFighter({
    hero:'mob', isMob:true, name:boss.name,
    baseDmg:boss.dmg, baseDef:boss.def, baseCrit:0, baseDodge:0, baseParry:0,
    maxHp:boss.maxHp, hp:boss.maxHp, maxMana:0, mana:0
  });
  var skillInfos = battle.getSkillInfo(heroId);
  var battleObj = { username:'', player:player, enemy:mob, turn:1, isOver:false, log:[], skillInfos:skillInfos };
  return { battleObj:battleObj, boss:boss };
}

function getActive(username, helpers, body, res){
  if(!username){ res.json({ ok:false, error:'Нет имени' }); return null; }
  if(helpers.checkToken && !helpers.checkToken(username, body.token)){ res.json({ ok:false, error:'Нет доступа' }); return null; }
  var userData = helpers.battleGetUserData(username);
  if(!userData){ res.json({ ok:false, error:'Нет сейва' }); return null; }
  var active = helpers.battleGetActiveSave(userData);
  if(!active){ res.json({ ok:false, error:'Нет активного сейва' }); return null; }
  var guild = getGuild(username, helpers);
  var heroId = active.hero || active.heroId || '';
  var heroData = battle.HEROES[heroId];
  if(!heroData){ res.json({ ok:false, error:'Нет героя в базе' }); return null; }
  var calc = battle.calcStats(active, heroId, heroData, VOLAND_ITEMS, guild);
  return { userData:userData, active:active, guild:guild, calc:calc };
}

function alreadyPassed(active){
  var t = active.tower || {};
  return t.lastClaimDate === dayStr();
}

function bestFloor(active){
  var t = active.tower || {};
  return parseInt(t.bestFloor || 0) || 0;
}

module.exports = function registerPage16(app, helpers){
  app.post('/api/page16/enter', function(req, res){
    var body = req.body || {};
    var username = body.username || body.user || '';
    var ctx = getActive(username, helpers, body, res);
    if(!ctx) return;
    var active = ctx.active;
    var calc = ctx.calc;
    var hero = heroViewForLobby(active, ctx.guild, calc);
    var passed = alreadyPassed(active);
    var maxStam = 100 + ((calc.guildBonus && calc.guildBonus.STAM) || 0);
    var stam = getStaminaWithRegen(active, maxStam, calc.guildBonus);
    var enterLabel = passed ? 'УЖЕ ПРОЙДЕНО' : 'ВХОД • 10 ВЫНОСЛИВОСТИ';
    return res.json({ ok:true, page:'page16.html', interior:{ view:'tower-lobby', page:'page16.html', bg:'./assets/heroes/bg-battlefield.webp', bossBg:'./assets/enemies/bg-tower-boss.webp', bossImg:'./assets/enemies/bg-tower-boss.webp', hero:hero, rating:ratingForTower(hero.name, bestFloor(active)), chat:{ title:'ОБЩИЙ ЧАТ', messages:[{ hero_name:'СИСТЕМА', message:'Общий чат, СКОРО...' }] }, enterLabel:enterLabel, enterCost:TOWER_ENTRY_COST, canEnter:!passed, alreadyPassed:passed, stamina:stam.value, maxStamina:maxStam }, gold:active.gold || 0 });
  });

  app.post('/api/page16/tower/start', function(req, res){
    var body = req.body || {};
    var username = body.username || body.user || '';
    var ctx = getActive(username, helpers, body, res);
    if(!ctx) return;
    var userData = ctx.userData;
    var active = ctx.active;
    var calc = ctx.calc;
    if(alreadyPassed(active)){
      return res.json({ ok:false, error:'Уже пройдено', alreadyPassed:true });
    }
    var maxStam = 100 + ((calc.guildBonus && calc.guildBonus.STAM) || 0);
    var stam = getStaminaWithRegen(active, maxStam, calc.guildBonus);
    if(stam.value < TOWER_ENTRY_COST){
      return res.json({ ok:false, error:'Не хватает выносливости: нужно ' + TOWER_ENTRY_COST + ', у тебя ' + stam.value });
    }
    var maxHp = calc.cur.HP;
    var maxMana = calc.cur.MANA;
    var hpReg = getCurrentWithRegen(active, maxHp, 'hp_current', 'lastHPUpdate', HP_REGEN_MS);
    var manaReg = getCurrentWithRegen(active, maxMana, 'mana_current', 'lastMANAUpdate', MANA_REGEN_MS);
    var startHp = hpReg.value;
    if(startHp <= 0) startHp = Math.min(100, maxHp);
    var startMana = manaReg.value;
    if(startMana < 0) startMana = 0;
    active.stamina = stam.value - TOWER_ENTRY_COST;
    active.lastStaminaUpdate = Date.now();
    active.hp_current = startHp;
    active.lastHPUpdate = Date.now();
    active.mana_current = startMana;
    active.lastMANAUpdate = Date.now();
    helpers.battleSaveUserData(username, userData);
    var made = makeBattleObject(active, ctx.guild, calc, startHp, startMana, 1);
    var heroId = active.hero || active.heroId || '';
    var heroData = battle.HEROES[heroId] || {};
    var st = { floor:1, heroId:heroId, heroName:active.name || heroData.n || 'VOLAND', heroImg:heroData.img || '', level:calc.lvl || 1, boss:made.boss, battle:made.battleObj, rewards:{ gold:0, resources:[] }, log:[], state:'fighting', activeRef:active, lastFloats:[] };
    st.log.push({ hero_name:'СИСТЕМА', message:'Этаж 1. Бой начался' });
    st.log.push({ hero_name:'СИСТЕМА', message:'Босс: ' + made.boss.hp + ' здоровья, ' + made.boss.def + ' защиты, ' + made.boss.dmg + ' урона' });
    towerBattles[username] = st;
    return res.json({ ok:true, battle:battleToPage(st) });
  });

  app.post('/api/page16/tower/attack', function(req, res){
    var body = req.body || {};
    var username = body.username || body.user || '';
    if(!username) return res.json({ ok:false, error:'Нет имени' });
    if(helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok:false, error:'Нет доступа' });
    var st = towerBattles[username];
    if(!st) return res.json({ ok:false, error:'Нет боя, нажми вход' });
    if(st.state !== 'fighting') return res.json({ ok:false, error:'Бой не идет', battle:battleToPage(st) });
    var idx = parseInt(body.skill !== undefined ? body.skill : (body.idx !== undefined ? body.idx : (body.action !== undefined ? body.action : 0)));
    if(isNaN(idx) || idx < 0 || idx > 4) idx = 0;
    var battleObj = st.battle;
    var p = battleObj.player;
    var e = battleObj.enemy;
    st.lastFloats = [];
    var allFloats = [];
    var bossHp0 = e.hp, heroHp0 = p.hp, mana0 = p.mana;
    var from = battleObj.log.length;
    var result = battle.executeSkill(battleObj, p, e, idx, battleObj.skillInfos);
    (function(){ var slice = battleObj.log.slice(from); var txt = slice.map(function(x){ return (x.msg||'').toLowerCase(); }).join(' '); var fl = floatsForPhase(bossHp0, e.hp, heroHp0, p.hp, mana0, p.mana, 'hero', txt); allFloats = allFloats.concat(fl); })();
    pushEngineLog(st, from);
    if(!result.ok){
      return res.json({ ok:false, error:result.error, battle:battleToPage(st) });
    }
    if(e.hp <= 0){
      st.state = 'floorCleared';
      st.rewards.gold += st.floor;
      var rolled = null;
      if(Math.random() < TOWER_RESOURCE_CHANCE){
        var list = lootList();
        if(list.length){
          var pick = list[Math.floor(Math.random() * list.length)];
          var found = null;
          st.rewards.resources.forEach(function(r){ if(r.id === pick.id) found = r; });
          if(found){ found.count += 1; }
          else { st.rewards.resources.push({ id:pick.id, count:1, icon:pick.icon }); }
          rolled = pick;
        }
      }
      var msg = 'Этаж ' + st.floor + ' пройден. Награда: +' + st.floor + ' золота';
      if(rolled) msg += ', +1 ' + rolled.id;
      msg += '. Продолжить или выйти?';
      st.log.push({ hero_name:'СИСТЕМА', message:msg });
      st.lastFloats = allFloats; return res.json({ ok:true, won:true, floorCleared:true, battle:battleToPage(st) });
    }
    if(p.hp <= 0){
      st.state = 'dead';
      st.log.push({ hero_name:'СИСТЕМА', message:'Герой погиб. Вся награда сгорает.' });
      var ctxDead = getActive(username, helpers, body, res);
      if(ctxDead){
        ctxDead.active.hp_current = 0;
        ctxDead.active.mana_current = Math.max(0, p.mana);
        ctxDead.active.lastHPUpdate = Date.now();
        ctxDead.active.lastMANAUpdate = Date.now();
        helpers.battleSaveUserData(username, ctxDead.userData);
        st.activeRef = ctxDead.active;
      }
      st.lastFloats = allFloats; return res.json({ ok:true, lost:true, heroDead:true, battle:battleToPage(st) });
    }
    var bossHp1 = e.hp, heroHp1 = p.hp, mana1 = p.mana;
    var from2 = battleObj.log.length;
    if(e.stunTurns > 0){
      battleObj.log.push({ turn:battleObj.turn, msg:e.name + ' оглушен, пропускает ход', type:'hit' });
      e.stunTurns -= 1;
    } else {
      battle.executeSkill(battleObj, e, p, 0, []);
    }
    pushEngineLog(st, from2);
    (function(){ var slice2 = battleObj.log.slice(from2); var txt2 = slice2.map(function(x){ return (x.msg||'').toLowerCase(); }).join(' '); var fl2 = floatsForPhase(bossHp1, e.hp, heroHp1, p.hp, mana1, p.mana, 'enemy', txt2); allFloats = allFloats.concat(fl2); })();

    if(p.hp <= 0){
      st.state = 'dead';
      st.log.push({ hero_name:'СИСТЕМА', message:'Герой погиб. Вся награда сгорает.' });
      var ctxDead2 = getActive(username, helpers, body, res);
      if(ctxDead2){
        ctxDead2.active.hp_current = 0;
        ctxDead2.active.mana_current = Math.max(0, p.mana);
        ctxDead2.active.lastHPUpdate = Date.now();
        ctxDead2.active.lastMANAUpdate = Date.now();
        helpers.battleSaveUserData(username, ctxDead2.userData);
        st.activeRef = ctxDead2.active;
      }
      st.lastFloats = allFloats; return res.json({ ok:true, lost:true, heroDead:true, battle:battleToPage(st) });
    }
    if(e.hp <= 0){
      st.state = 'floorCleared';
      st.rewards.gold += st.floor;
      var rolled2 = null;
      if(Math.random() < TOWER_RESOURCE_CHANCE){
        var list2 = lootList();
        if(list2.length){
          var pick2 = list2[Math.floor(Math.random() * list2.length)];
          var found2 = null;
          st.rewards.resources.forEach(function(r){ if(r.id === pick2.id) found2 = r; });
          if(found2){ found2.count += 1; }
          else { st.rewards.resources.push({ id:pick2.id, count:1, icon:pick2.icon }); }
          rolled2 = pick2;
        }
      }
      var msg2 = 'Этаж ' + st.floor + ' пройден. Награда: +' + st.floor + ' золота';
      if(rolled2) msg2 += ', +1 ' + rolled2.id;
      msg2 += '. Продолжить или выйти?';
      st.log.push({ hero_name:'СИСТЕМА', message:msg2 });
      st.lastFloats = allFloats; return res.json({ ok:true, won:true, floorCleared:true, battle:battleToPage(st) });
    }
    var bossHp2 = e.hp, heroHp2 = p.hp, mana2 = p.mana;
    var from3 = battleObj.log.length;
    var manaBeforeEnd = p.mana;
    battle.endRoundEffects(battleObj);
    p.mana = manaBeforeEnd;
    pushEngineLog(st, from3);
    (function(){ var slice3 = battleObj.log.slice(from3); var txt3 = slice3.map(function(x){ return (x.msg||'').toLowerCase(); }).join(' '); var fl3 = floatsForPhase(bossHp2, e.hp, heroHp2, p.hp, mana2, p.mana, 'end', txt3); allFloats = allFloats.concat(fl3); })();
    if(e.hp <= 0){
      st.state = 'floorCleared';
      st.rewards.gold += st.floor;
      var rolled3 = null;
      if(Math.random() < TOWER_RESOURCE_CHANCE){
        var list3 = lootList();
        if(list3.length){
          var pick3 = list3[Math.floor(Math.random() * list3.length)];
          var found3 = null;
          st.rewards.resources.forEach(function(r){ if(r.id === pick3.id) found3 = r; });
          if(found3){ found3.count += 1; }
          else { st.rewards.resources.push({ id:pick3.id, count:1, icon:pick3.icon }); }
          rolled3 = pick3;
        }
      }
      var msg3 = 'Этаж ' + st.floor + ' пройден. Награда: +' + st.floor + ' золота';
      if(rolled3) msg3 += ', +1 ' + rolled3.id;
      msg3 += '. Продолжить или выйти?';
      st.log.push({ hero_name:'СИСТЕМА', message:msg3 });
      st.lastFloats = allFloats; return res.json({ ok:true, won:true, floorCleared:true, battle:battleToPage(st) });
    }
    if(p.hp <= 0){
      st.state = 'dead';
      st.log.push({ hero_name:'СИСТЕМА', message:'Герой погиб. Вся награда сгорает.' });
      var ctxDead3 = getActive(username, helpers, body, res);
      if(ctxDead3){
        ctxDead3.active.hp_current = 0;
        ctxDead3.active.mana_current = Math.max(0, p.mana);
        ctxDead3.active.lastHPUpdate = Date.now();
        ctxDead3.active.lastMANAUpdate = Date.now();
        helpers.battleSaveUserData(username, ctxDead3.userData);
        st.activeRef = ctxDead3.active;
      }
      st.lastFloats = allFloats; return res.json({ ok:true, lost:true, heroDead:true, battle:battleToPage(st) });
    }
    st.lastFloats = allFloats;
    return res.json({ ok:true, won:false, battle:battleToPage(st) });
  });

  app.post('/api/page16/tower/decision', function(req, res){
    var body = req.body || {};
    var username = body.username || body.user || '';
    if(!username) return res.json({ ok:false, error:'Нет имени' });
    if(helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok:false, error:'Нет доступа' });
    var st = towerBattles[username];
    if(!st) return res.json({ ok:false, error:'Нет боя' });
    if(st.state !== 'floorCleared') return res.json({ ok:false, error:'Этаж еще не пройден', battle:battleToPage(st) });
    var decision = body.decision || body.action || '';
    if(decision === 'continue' || decision === 'next'){
      var ctx = getActive(username, helpers, body, res);
      if(!ctx) return;
      var nextFloor = st.floor + 1;
      var curHp = st.battle.player.hp;
      var curMana = st.battle.player.mana;
      var oldCd = (st.battle.player.cd || [0, 0, 0, 0, 0]).slice();
      var oldAttackCount = st.battle.player.attackCount || 0;
      var oldSpellCount = st.battle.player.spellCount || 0;
      var made = makeBattleObject(ctx.active, ctx.guild, ctx.calc, curHp, curMana, nextFloor);
      made.battleObj.player.cd = oldCd.slice();
      made.battleObj.player.attackCount = oldAttackCount;
      made.battleObj.player.spellCount = oldSpellCount;
      st.lastFloats = [];
      st.floor = nextFloor;
      st.boss = made.boss;
      st.battle = made.battleObj;
      st.state = 'fighting';
      st.log.push({ hero_name:'СИСТЕМА', message:'Этаж ' + nextFloor + '. Бой начался' });
      st.log.push({ hero_name:'СИСТЕМА', message:'Босс: ' + made.boss.hp + ' здоровья, ' + made.boss.def + ' защиты, ' + made.boss.dmg + ' урона' });
      return res.json({ ok:true, continued:true, battle:battleToPage(st) });
    }
    if(decision === 'exit' || decision === 'leave' || decision === 'claim'){
      var ctx2 = getActive(username, helpers, body, res);
      if(!ctx2) return;
      var active2 = ctx2.active;
      var userData2 = ctx2.userData;
      var clearedFloor = st.floor;
      var rewards = st.rewards;
      active2.gold = (parseInt(active2.gold || 0) || 0) + (rewards.gold || 0);
      if(!active2.resources) active2.resources = {};
      (rewards.resources || []).forEach(function(r){
        active2.resources[r.id] = (parseInt(active2.resources[r.id] || 0) || 0) + (r.count || 1);
      });
      active2.hp_current = Math.max(0, st.battle.player.hp);
      active2.mana_current = Math.max(0, st.battle.player.mana);
      active2.lastHPUpdate = Date.now();
      active2.lastMANAUpdate = Date.now();
      if(!active2.tower) active2.tower = {};
      active2.tower.lastClaimDate = dayStr();
      active2.tower.lastFloor = clearedFloor;
      var prevBest = parseInt(active2.tower.bestFloor || 0) || 0;
      if(clearedFloor > prevBest) active2.tower.bestFloor = clearedFloor;
      helpers.battleSaveUserData(username, userData2);
      var arr = loadRating();
      var foundEntry = null;
      arr.forEach(function(r){ if(String(r.username) === String(username)) foundEntry = r; });
      if(foundEntry){
        if(clearedFloor > (foundEntry.floor || 0)){
          foundEntry.floor = clearedFloor;
          foundEntry.heroName = active2.name || foundEntry.heroName;
          foundEntry.date = dayStr();
        }
      } else {
        arr.push({ username:username, heroName:active2.name || '', floor:clearedFloor, date:dayStr() });
      }
      saveRating(arr);
      var outRewards = { gold:rewards.gold || 0, resources:(rewards.resources || []).slice() };
      delete towerBattles[username];
      return res.json({ ok:true, exited:true, rewards:outRewards, maxFloor:clearedFloor, rating:ratingForTower(active2.name || '', clearedFloor) });
    }
    return res.json({ ok:false, error:'Нет решения' });
  });

  app.post('/api/page16/tower/leave', function(req, res){
    var body = req.body || {};
    var username = body.username || body.user || '';
    if(!username) return res.json({ ok:false, error:'Нет имени' });
    if(helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok:false, error:'Нет доступа' });
    var st = towerBattles[username];
    if(st && st.state === 'dead'){
      delete towerBattles[username];
      return res.json({ ok:true, left:true });
    }
    if(st){
      var ctx = getActive(username, helpers, body, res);
      if(ctx){
        ctx.active.hp_current = Math.max(0, st.battle.player.hp);
        ctx.active.mana_current = Math.max(0, st.battle.player.mana);
        ctx.active.lastHPUpdate = Date.now();
        ctx.active.lastMANAUpdate = Date.now();
        helpers.battleSaveUserData(username, ctx.userData);
      }
      delete towerBattles[username];
    }
    return res.json({ ok:true, left:true });
  });

  app.post('/api/page16/use-potion', function(req, res){
    var body = req.body || {};
    var username = body.username || body.user || '';
    var potionId = body.potionId || body.id || body.itemId || '';
    if(!username) return res.json({ ok:false, error:'Нет имени' });
    if(helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok:false, error:'Нет доступа' });
    var st = towerBattles[username];
    if(!st) return res.json({ ok:false, error:'Нет боя' });
    if(st.state !== 'fighting') return res.json({ ok:false, error:'В бою зелье пить нельзя', battle:battleToPage(st) });
    var pot = POTION_DEFS[String(potionId)];
    if(!pot) return res.json({ ok:false, error:'Нет такого зелья' });
    if(pot.potionType !== 'hp' && pot.potionType !== 'mana') return res.json({ ok:false, error:'Это зелье в бою не пьется' });
    var ctx = getActive(username, helpers, body, res);
    if(!ctx) return;
    var active = ctx.active;
    var idx = -1;
    for(var i = 0; i < (active.inventory || []).length; i++){
      if(String(invId(active.inventory[i])) === String(potionId)){ idx = i; break; }
    }
    if(idx === -1) return res.json({ ok:false, error:'Зелья нет в сумке' });
    active.inventory.splice(idx, 1);
    helpers.battleSaveUserData(username, ctx.userData);
    st.activeRef = active;
    var p = st.battle.player;
    var hpBeforePot = p.hp, manaBeforePot = p.mana;
    if(pot.potionType === 'hp'){
      p.hp = Math.min(p.maxHp, p.hp + pot.amount);
    } else {
      p.mana = Math.min(p.maxMana, p.mana + pot.amount);
    }
    var potDelta = pot.potionType === 'hp' ? (p.hp - hpBeforePot) : (p.mana - manaBeforePot);
    st.lastFloats = potDelta > 0 ? [{ target:'hero', kind: pot.potionType === 'hp' ? 'heal' : 'mana', value: potDelta }] : [];
    st.log.push({ hero_name:st.heroName, message:'Использовал зелье ' + pot.name + ' +' + pot.amount });
    return res.json({ ok:true, battle:battleToPage(st), potion:pot });
  });
};

// Версия 9: босс башни помечен isBoss, поэтому Убийца Титанов даёт по нему +10% DMG. Остальная механика без изменений.
// Версия 8: действия Q, W, E, R, T, Y, U, I. Аптечка Y один раз за вход в башню, использованная аптечка переносится на следующие этажи и не обновляется.
// Версия 7: вход в башню только в понедельник, среду и пятницу по Лиссабону. Уже начатый поход сервер по времени не режет: после полуночи можно бить, пить зелья, идти на следующие этажи и выйти с наградой. Новый вход после смерти или выхода возможен только в следующий день башни. Награда пишется за день входа.
// Версия 6: башня только в понедельник, среду и пятницу по Лиссабону. Вне этих дней вестибюль и рейтинг видны, старт закрыт. Награда пишется за день входа.
// Версия 5: стан снимается в конце раунда через движок battle.js версии 7, при пропуске хода только consumeStunSkip. Парирование только танкам, уклонение только остальным, в стане ни того ни другого.
// Версия 4: статы, боец, скиллы, реген и выносливость считает только центр в server.js. Страница берёт готовое из helpers, предметы сама не подключает.
// Сервер страницы 16. Башня. Отдельный файл, сразу отдельно. Версия 3.
// Страница только показывает готовое и шлет букву действия Q, W, E, R, T, Y, U или I. Цифры не принимаются и не переводятся.
// КД бойца - объект по буквам: cd.Q, cd.W, cd.E, cd.R, cd.T, cd.Y, cd.U, cd.I. Откат в таком же виде переносится на следующий этаж.
// Башня - не масс-PvP: эффекты "в конце раунда" бьют в конце раунда через tickRoundTimers. Ударная волна Метеора - в следующем раунде при ходе героя, взрыв Аннигиляции - после двух раундов при ходе героя, через beginFighterTurn перед действием героя.
// Бой, рейтинг, зелья, босс считает только сервер.
// Мана за раунд не растет. Откат скилов переносится на следующий этаж.
// Всплывающий урон: сервер парсит журнал движка и отдает цифры урона отдельным списком floats.
// Исправление 2: цель больше не парсится из текста журнала. Фаза героя = урон по боссу, фаза босса = урон по герою, конец раунда = точки. Так стрелка и имя героя больше не могут перепутать цель.
// Версия 2: убран мёртвый чат заглушка. Убрана вторая картинка босса, в вестибюле только один фон, фон башни. Внешний вид не меняем.

const battle = require('./battle.js');
const fs = require('fs');
const path = require('path');

var towerBattles = {};

const TOWER_BASE_HP = 300;
const TOWER_BASE_DEF = 100;
const TOWER_BASE_DMG = 100;
const TOWER_GROWTH = 0.10;
const TOWER_ENTRY_COST = 10;
const TOWER_RESOURCE_CHANCE = 0.05;
const TOWER_EVENT_DAYS = [1, 3, 5];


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

function lisbonParts(nowMs){
  var parts = {};
  var fmt = new Intl.DateTimeFormat('en-GB', { timeZone:'Europe/Lisbon', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23' });
  fmt.formatToParts(new Date(nowMs)).forEach(function(p){ if(p.type !== 'literal') parts[p.type] = parseInt(p.value, 10); });
  var date = parts.year + '-' + String(parts.month).padStart(2,'0') + '-' + String(parts.day).padStart(2,'0');
  var weekday = new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay();
  return { date:date, year:parts.year, month:parts.month, day:parts.day, hour:parts.hour % 24, minute:parts.minute, second:parts.second, weekday:weekday };
}
function dateAddDays(dateStr, days){
  var p = String(dateStr).split('-');
  var d = new Date(Date.UTC(parseInt(p[0],10), parseInt(p[1],10) - 1, parseInt(p[2],10) + days));
  return d.toISOString().slice(0,10);
}
function lisbonOffsetMs(nowMs){
  var p = lisbonParts(nowMs);
  var asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(nowMs / 1000) * 1000;
}
function lisbonMidnightMs(dateStr){
  var p = String(dateStr).split('-');
  var guess = Date.UTC(parseInt(p[0],10), parseInt(p[1],10) - 1, parseInt(p[2],10));
  var offset = lisbonOffsetMs(guess);
  var result = guess - offset;
  var offset2 = lisbonOffsetMs(result);
  if(offset2 !== offset) result = guess - offset2;
  return result;
}
function dayStr(){
  return lisbonParts(Date.now()).date;
}
function eventInfo(nowMs){
  var ms = nowMs || Date.now();
  var parts = lisbonParts(ms);
  var active = TOWER_EVENT_DAYS.indexOf(parts.weekday) !== -1;
  var nextDate = parts.date;
  if(!active){
    for(var off = 1; off <= 7; off++){
      if(TOWER_EVENT_DAYS.indexOf((parts.weekday + off) % 7) !== -1){ nextDate = dateAddDays(parts.date, off); break; }
    }
  }
  var target = active ? lisbonMidnightMs(dateAddDays(parts.date, 1)) : lisbonMidnightMs(nextDate);
  var leftMs = Math.max(0, target - ms);
  var totalMin = Math.ceil(leftMs / 60000);
  var d = Math.floor(totalMin / 1440);
  var h = Math.floor((totalMin % 1440) / 60);
  var m = totalMin % 60;
  var text = (d > 0 ? d + 'д ' : '') + h + 'ч ' + m + 'м';
  return { active:active, date:parts.date, weekday:parts.weekday, nextDate:nextDate, countdown:{ ms:leftMs, text:text, hours:Math.floor(leftMs / 3600000), minutes:Math.floor((leftMs % 3600000) / 60000) } };
}
function invId(entry){
  if(entry && typeof entry === 'object' && entry.id) return entry.id;
  return entry;
}











function bossForFloor(floor){
  var mult = 1 + TOWER_GROWTH * (floor - 1);
  var maxHp = Math.round(TOWER_BASE_HP * mult);
  var def = Math.round(TOWER_BASE_DEF * mult);
  var dmg = Math.round(TOWER_BASE_DMG * mult);
  return { name:'БОСС БАШНИ', floor:floor, bg:'./assets/enemies/bg-tower-boss.webp', hp:maxHp, maxHp:maxHp, hpPct:100, def:def, dmg:dmg };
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



function heroViewForLobby(username, active, helpers){
  return helpers.battleHeroView(username, active);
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
  var skills = st.helpers.battleGetHeroSkills(st.heroId, p);
  var hero = { name:st.heroName, heroId:st.heroId, img:st.heroImg, hp:p.hp, maxHp:p.maxHp, hpPct:p.maxHp ? Math.round(p.hp / p.maxHp * 100) : 0, mana:p.mana, maxMana:p.maxMana, manaPct:p.maxMana ? Math.round(p.mana / p.maxMana * 100) : 0, level:st.level, skills:skills };
  var bossOut = { name:boss.name, floor:st.floor, bg:boss.bg, hp:e.hp, maxHp:e.maxHp, hpPct:e.maxHp ? Math.round(e.hp / e.maxHp * 100) : 0, def:boss.def, dmg:boss.dmg };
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

function makeBattleObject(username, active, helpers, heroHp, heroMana, floor){
  var heroId = active.hero || active.heroId || '';
  var boss = bossForFloor(floor);
  var player = helpers.battleMakePlayerFighter(username, active, { hp:heroHp, mana:heroMana, applyRegen:false });
  var mob = helpers.battleMakeMobFighter({ hero:'mob', isBoss:true, name:boss.name, dmg:boss.dmg, def:boss.def, hp:boss.maxHp });
  var skillInfos = helpers.battleGetSkillInfos(heroId);
  var battleObj = { username:username, mode:'tower', player:player, enemy:mob, turn:1, isOver:false, log:[], skillInfos:skillInfos };
  return { battleObj:battleObj, boss:boss };
}

function getActive(username, helpers, body, res){
  if(!username){ res.json({ ok:false, error:'Нет имени' }); return null; }
  if(helpers.checkToken && !helpers.checkToken(username, body.token)){ res.json({ ok:false, error:'Нет доступа' }); return null; }
  var userData = helpers.battleGetUserData(username);
  if(!userData){ res.json({ ok:false, error:'Нет сейва' }); return null; }
  var active = helpers.battleGetActiveSave(userData);
  if(!active){ res.json({ ok:false, error:'Нет активного сейва' }); return null; }
  var pack = helpers.battleCalcForActive(username, active);
  if(!pack){ res.json({ ok:false, error:'Нет героя в базе' }); return null; }
  return { userData:userData, active:active, guild:pack.guild, calc:pack.calc, pack:pack };
}

function alreadyPassed(active){
  var t = active.tower || {};
  return t.lastClaimDate === dayStr();
}

function bestFloor(active){
  var t = active.tower || {};
  return parseInt(t.bestFloor || 0) || 0;
}

function clearFloor(st, allFloats){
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
  st.lastFloats = allFloats;
  return { ok:true, won:true, floorCleared:true, battle:battleToPage(st) };
}

function heroDied(st, username, helpers, body, res, allFloats){
  st.state = 'dead';
  st.log.push({ hero_name:'СИСТЕМА', message:'Герой погиб. Вся награда сгорает.' });
  var ctxDead = getActive(username, helpers, body, res);
  if(!ctxDead) return null;
  ctxDead.active.hp_current = 0;
  ctxDead.active.mana_current = Math.max(0, st.battle.player.mana);
  ctxDead.active.lastHPUpdate = Date.now();
  ctxDead.active.lastMANAUpdate = Date.now();
  helpers.battleSaveUserData(username, ctxDead.userData);
  st.activeRef = ctxDead.active;
  st.lastFloats = allFloats;
  return { ok:true, lost:true, heroDead:true, battle:battleToPage(st) };
}

module.exports = function registerPage16(app, helpers){
  app.post('/api/page16/enter', function(req, res){
    var body = req.body || {};
    var username = body.username || body.user || '';
    var ctx = getActive(username, helpers, body, res);
    if(!ctx) return;
    var active = ctx.active;
    var calc = ctx.calc;
    var hero = heroViewForLobby(username, active, helpers);
    var passed = alreadyPassed(active);
    var info = eventInfo();
    var stam = helpers.battleStaminaWithRegen(active, calc);
    var maxStam = stam.max;
    var enterLabel = passed ? 'УЖЕ ПРОЙДЕНО' : (info.active ? 'ВХОД • 10 ВЫНОСЛИВОСТИ' : 'БАШНЯ ПН • СР • ПТ');
    return res.json({ ok:true, page:'page16.html', interior:{ view:'tower-lobby', page:'page16.html', bg:'./assets/enemies/bg-tower-boss.webp', hero:hero, rating:ratingForTower(hero.name, bestFloor(active)), enterLabel:enterLabel, enterCost:TOWER_ENTRY_COST, canEnter:info.active && !passed, alreadyPassed:passed, eventActive:info.active, eventDays:TOWER_EVENT_DAYS, nextEventDate:info.nextDate, countdown:info.countdown, stamina:stam.value, maxStamina:maxStam }, gold:active.gold || 0 });
  });

  app.post('/api/page16/tower/start', function(req, res){
    var body = req.body || {};
    var username = body.username || body.user || '';
    var ctx = getActive(username, helpers, body, res);
    if(!ctx) return;
    var userData = ctx.userData;
    var active = ctx.active;
    var calc = ctx.calc;
    var info = eventInfo();
    if(!info.active){
      return res.json({ ok:false, error:'Башня по понедельникам, средам и пятницам по Лиссабону. До входа: ' + info.countdown.text, eventActive:false, nextEventDate:info.nextDate, countdown:info.countdown });
    }
    if(alreadyPassed(active)){
      return res.json({ ok:false, error:'Уже пройдено', alreadyPassed:true });
    }
    var stam = helpers.battleStaminaWithRegen(active, calc);
    var maxStam = stam.max;
    if(stam.value < TOWER_ENTRY_COST){
      return res.json({ ok:false, error:'Не хватает выносливости: нужно ' + TOWER_ENTRY_COST + ', у тебя ' + stam.value });
    }
    var maxHp = calc.cur.HP;
    var regen = helpers.battleApplyRegen(active, calc);
    var startHp = regen.hp;
    if(startHp <= 0) startHp = Math.min(100, maxHp);
    var startMana = regen.mana;
    if(startMana < 0) startMana = 0;
    active.stamina = stam.value - TOWER_ENTRY_COST;
    active.lastStaminaUpdate = Date.now();
    active.hp_current = startHp;
    active.lastHPUpdate = Date.now();
    active.mana_current = startMana;
    active.lastMANAUpdate = Date.now();
    helpers.battleSaveUserData(username, userData);
    var made = makeBattleObject(username, active, helpers, startHp, startMana, 1);
    var heroId = ctx.pack.heroId;
    var heroData = ctx.pack.heroData;
    var st = { eventDate:info.date, floor:1, heroId:heroId, heroName:active.name || heroData.n || 'VOLAND', heroImg:heroData.img || '', level:calc.lvl || 1, boss:made.boss, battle:made.battleObj, rewards:{ gold:0, resources:[] }, log:[], state:'fighting', activeRef:active, lastFloats:[], helpers:helpers };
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
    var key = body.skill !== undefined ? body.skill : body.action;
    if(['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I'].indexOf(key) === -1){
      return res.json({ ok:false, error:'Нет такого действия: нужна буква Q, W, E, R, T, Y, U или I', battle:battleToPage(st) });
    }
    var battleObj = st.battle;
    var p = battleObj.player;
    var e = battleObj.enemy;
    st.lastFloats = [];
    var allFloats = [];
    function phaseFloats(bossBefore, heroBefore, manaBefore, phase, from){
      var slice = battleObj.log.slice(from);
      var txt = slice.map(function(x){ return (x.msg || '').toLowerCase(); }).join(' ');
      allFloats = allFloats.concat(floatsForPhase(bossBefore, e.hp, heroBefore, p.hp, manaBefore, p.mana, phase, txt));
    }
    var bossHp0 = e.hp, heroHp0 = p.hp, mana0 = p.mana;
    var from = battleObj.log.length;
    battle.beginFighterTurn(battleObj, p, [e]);
    if(e.hp <= 0){
      phaseFloats(bossHp0, heroHp0, mana0, 'hero', from);
      pushEngineLog(st, from);
      return res.json(clearFloor(st, allFloats));
    }
    if(p.hp <= 0){
      phaseFloats(bossHp0, heroHp0, mana0, 'hero', from);
      pushEngineLog(st, from);
      var dead0 = heroDied(st, username, helpers, body, res, allFloats);
      if(dead0) return res.json(dead0);
      return;
    }
    var result = battle.executeSkill(battleObj, p, e, key, battleObj.skillInfos);
    phaseFloats(bossHp0, heroHp0, mana0, 'hero', from);
    pushEngineLog(st, from);
    if(!result.ok){
      return res.json({ ok:false, error:result.error, battle:battleToPage(st) });
    }
    if(e.hp <= 0) return res.json(clearFloor(st, allFloats));
    if(p.hp <= 0){
      var dead1 = heroDied(st, username, helpers, body, res, allFloats);
      if(dead1) return res.json(dead1);
      return;
    }
    var bossHp1 = e.hp, heroHp1 = p.hp, mana1 = p.mana;
    var from2 = battleObj.log.length;
    battle.beginFighterTurn(battleObj, e, [p]);
    if(p.hp > 0 && e.hp > 0){
      if(e.stunTurns > 0){
        battleObj.log.push({ turn:battleObj.turn, msg:e.name + ' оглушен, пропускает ход', type:'hit' });
        battle.consumeStunSkip(e);
      } else {
        battle.executeSkill(battleObj, e, p, 'Q', null);
      }
    }
    pushEngineLog(st, from2);
    phaseFloats(bossHp1, heroHp1, mana1, 'enemy', from2);
    if(p.hp <= 0){
      var dead2 = heroDied(st, username, helpers, body, res, allFloats);
      if(dead2) return res.json(dead2);
      return;
    }
    if(e.hp <= 0) return res.json(clearFloor(st, allFloats));
    var bossHp2 = e.hp, heroHp2 = p.hp, mana2 = p.mana;
    var from3 = battleObj.log.length;
    battle.tickRoundTimers(battleObj);
    pushEngineLog(st, from3);
    phaseFloats(bossHp2, heroHp2, mana2, 'end', from3);
    if(e.hp <= 0) return res.json(clearFloor(st, allFloats));
    if(p.hp <= 0){
      var dead3 = heroDied(st, username, helpers, body, res, allFloats);
      if(dead3) return res.json(dead3);
      return;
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
      var oldCd = Object.assign({}, st.battle.player.cd);
      var oldAttackCount = st.battle.player.attackCount || 0;
      var oldSpellCount = st.battle.player.spellCount || 0;
      var oldMedkitUsed = !!st.battle.player.medkitUsed;
      var made = makeBattleObject(username, ctx.active, helpers, curHp, curMana, nextFloor);
      made.battleObj.player.cd = Object.assign({}, oldCd);
      made.battleObj.player.attackCount = oldAttackCount;
      made.battleObj.player.spellCount = oldSpellCount;
      made.battleObj.player.medkitUsed = oldMedkitUsed;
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
      active2.tower.lastClaimDate = st.eventDate || dayStr();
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
          foundEntry.date = st.eventDate || dayStr();
        }
      } else {
        arr.push({ username:username, heroName:active2.name || '', floor:clearedFloor, date:st.eventDate || dayStr() });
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

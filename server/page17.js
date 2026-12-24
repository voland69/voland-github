// Версия 22: башня гильдии по вторникам по Лиссабону. Участник с чекпоинтом забирает личные 200 золота со среды 01:00 до следующего вторника. Приз за место гильдии игрокам не выдаётся: со среды 01:00 он один раз падает в казну гильдии так же, как пишет страница 14: guild.treasury плюс сумма, уровень гильдии по тому же правилу, в guild.donations запись username и hero_name ИВЕНТ GUILD BOSS, amount сумма, created время. Входы, удары, этаж и рейтинг сбрасываются каждый вторник. Рейтинг, этаж, здоровье босса, журнал и чаты лежат в data/page17_tower.json.
// Версия 19: статы, боец, скиллы и реген считает только центр в server.js. Страница берёт готовое из helpers.
// Сервер страницы 17, версия 18. Под главный сервер: battleGetUserData плюс battleGetActiveSave плюс battleSaveUserData, имя только из адреса.
// Договор со страницей: страница ждёт ровно те поля, которые сервер отдаёт. Никаких дублей.
// Что чинит версия 18: действия только буквами Q, W, E, R, T, цифры и поиск скила по названию убраны. КД бойца объектом по буквам. Перед действием героя beginFighterTurn: ударная волна Метеора в следующем раунде при ходе героя, взрыв Аннигиляции после двух раундов при ходе героя. Башня гильдии не масс-PvP: Тюрьма, Сфера, поджоги и остальные эффекты конца раунда бьют в конце раунда через tickRoundTimers, своя цифра и своя строка. Босс бьёт буквой Q, стан не получает.
// Что чинила версия 17: башня только для гильдии, одиночка не входит и не попадает в рейтинг. Поджоги отдельно от удара, тик конца раунда снова своя цифра и своя строка.
// Что чинила версия 15: одна цифра на один удар. Тик яда и ожога в конце раунда не даёт вторую цифру, а прибавляется к цифре удара. Так цифра и журнал совпадают: один удар, одна строка, одна цифра.
// Что чинила версия 14: журнал боя короткий, в один ряд, только урон по боссу, без раундов, без ударов босса, без дублей описаний. Цвета журнала: обычный обычным, крит жёлтым, яд и ожог оранжевым. Всплывающие цифры только по боссу, 2 секунды, их видят все в бою. Босс стан не получает.
// Что чинила версия 13: опрос вида не создаёт босса и не сбрасывает его здоровье. Раньше каждый опрос каждые 3 секунды мог вызвать ensureBossFighter и показать полный урон босса, потом снова урон, вид прыгал. Теперь опрос только читает, босса создаёт только вход, удар, зелье, чат, награда.
// Остальное как в версии 12: оставшиеся входы, максимум, можно ли забрать награду, забрана ли она, отсчёт объектом, золото, чаты, журнал, рейтинги, чекпоинт объектом, в бою или в вестибюле, число игроков в бою, герой со скилами внутри.
// Чекпоинт: 30 ударов ИЛИ 10 входов. Ничья в рейтинге: оба на одном месте.
// Скилы только из движка, файл героев для боя не трогаем.
// Нет выдачи маны за ход, нет возврата маны в сервере.
// Всплывающие цифры только в ответе на удар, опрос не возвращает старые цифры.
// Перезарядка объектом по буквам Q, W, E, R, T. Буква скила из страницы, не номер и не поиск по названию. Выдуманных скилов нет: только Q и W, E, R, T из движка.

var GUILD_BASE_HP = 20000;
var GUILD_BASE_DEF = 100;
var GUILD_BASE_DMG = 100;
var GUILD_GROWTH = 0.10;
var ENTRY_COST = 5;
var MAX_ENTRIES = 10;
var CHECK_HITS = 30;
var CHECK_ENTRIES = 10;
var PARTICIPANT_PRIZE = 200;
var GUILD_PRIZES = [10000, 9000, 8000, 7000, 6000, 5000, 4000, 3000, 2000, 1000];
var EVENT_DAY = 2;
var GUILD_BOSS_BG = './assets/enemies/bg-guild-boss.webp';

var fs = require('fs');
var path = require('path');
var TOWER_FILE = path.join(__dirname, '..', 'data', 'page17_tower.json');
var GUILDS_FILE = path.join(__dirname, '..', 'data', 'guilds.json');
var towerState = { version:1, eventId:null, battles:{}, ratings:{}, guildPrizesPaid:{} };
var guildBattles = towerState.battles;
var guildRatings = towerState.ratings;
var towerTimer = null;
var floatSeq = 0;

var battleEngine = null;
try { battleEngine = require('./battle.js'); } catch(e) { try { battleEngine = require('../battle.js'); } catch(e2) { battleEngine = null; } }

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

function invId(entry){
  if(entry && typeof entry === 'object' && entry.id) return entry.id;
  return entry;
}
function memberUsername(m){
  if(!m) return '';
  if(typeof m === 'string') return m;
  if(typeof m === 'object'){
    return m.username || m.account || m.user || m.accountName || m.name || m.heroName || m.id || '';
  }
  return String(m);
}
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
function eventIdForParts(parts){
  var diff = (parts.weekday - EVENT_DAY + 7) % 7;
  return dateAddDays(parts.date, -diff);
}
function cycleFor(nowMs){
  var parts = lisbonParts(nowMs);
  return { parts:parts, eventId:eventIdForParts(parts), eventActive:parts.weekday === EVENT_DAY, prizeTime:parts.weekday !== EVENT_DAY && !(parts.weekday === 3 && parts.hour < 1) };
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
function countdownToNextEvent(nowMs, parts){
  var diff = (EVENT_DAY - parts.weekday + 7) % 7;
  if(diff === 0) diff = 7;
  var ms = Math.max(0, lisbonMidnightMs(dateAddDays(parts.date, diff)) - nowMs);
  var h = Math.floor(ms / 3600000);
  var m = Math.floor((ms % 3600000) / 60000);
  return { ms:ms, text:h + 'ч ' + m + 'м', hours:h, minutes:m };
}
function sourceSnapshot(f){
  if(!f || typeof f !== 'object') return null;
  return { hero:f.hero || '', isMob:!!f.isMob, name:f.name || '', baseDmg:f.baseDmg || 0, baseDef:f.baseDef || 0, baseCrit:f.baseCrit || 0, baseDodge:f.baseDodge || 0, baseParry:f.baseParry || 0, maxHp:f.maxHp || 1, hp:f.hp || 1, maxMana:f.maxMana || 0, mana:f.mana || 0, dmgBonus:f.dmgBonus || 0, wolfTurns:f.wolfTurns || 0, avatarTurns:f.avatarTurns || 0, timeWarpStacks:f.timeWarpStacks || 0, shield:f.shield || 0 };
}
function cloneForSave(value){
  if(Array.isArray(value)) return value.map(cloneForSave);
  if(value && typeof value === 'object'){
    var out = {};
    Object.keys(value).forEach(function(k){
      if(k === 'poisonSource' || k === 'bleedSource' || k === 'sourceFighter') out[k] = sourceSnapshot(value[k]);
      else if(k === 'floats') out[k] = [];
      else out[k] = cloneForSave(value[k]);
    });
    return out;
  }
  return value;
}
function saveTowerState(){
  try{
    Object.keys(guildBattles).forEach(function(k){
      var b = guildBattles[k];
      if(b && b.bossFighter){ b.bossHp = Math.max(0, b.bossFighter.hp || 0); b.bossMaxHp = b.bossFighter.maxHp || b.bossMaxHp; }
    });
    var dir = path.dirname(TOWER_FILE);
    if(!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive:true });
    var tmp = TOWER_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(cloneForSave(towerState)));
    fs.renameSync(tmp, TOWER_FILE);
  }catch(e){}
}
function loadTowerState(){
  try{
    if(fs.existsSync(TOWER_FILE)){
      var parsed = JSON.parse(fs.readFileSync(TOWER_FILE, 'utf8'));
      if(parsed && typeof parsed === 'object'){
        towerState = { version:1, eventId:parsed.eventId || null, battles:(parsed.battles && typeof parsed.battles === 'object') ? parsed.battles : {}, ratings:(parsed.ratings && typeof parsed.ratings === 'object') ? parsed.ratings : {}, guildPrizesPaid:(parsed.guildPrizesPaid && typeof parsed.guildPrizesPaid === 'object') ? parsed.guildPrizesPaid : {} };
      }
    }
  }catch(e){}
  guildBattles = towerState.battles;
  guildRatings = towerState.ratings;
}
function ensureTowerCycle(nowMs){
  var cycle = cycleFor(nowMs);
  if(towerState.eventId !== cycle.eventId){
    if(towerState.eventId) payGuildPrizes(towerState.eventId, towerState.ratings, towerState.guildPrizesPaid, nowMs);
    towerState = { version:1, eventId:cycle.eventId, battles:{}, ratings:{}, guildPrizesPaid:{} };
    guildBattles = towerState.battles;
    guildRatings = towerState.ratings;
    saveTowerState();
  } else {
    guildBattles = towerState.battles;
    guildRatings = towerState.ratings;
    if(cycle.prizeTime) payGuildPrizes(cycle.eventId, guildRatings, towerState.guildPrizesPaid, nowMs);
  }
  if(!cycle.eventActive){
    var changed = false;
    Object.keys(guildBattles).forEach(function(k){
      var b = guildBattles[k];
      if(b && ((b.players && Object.keys(b.players).length) || b.isActive)){ b.players = {}; b.isActive = false; changed = true; }
    });
    if(changed) saveTowerState();
  }
  return cycle;
}
loadTowerState();
function guildKeyForUser(username, helpers){
  try{
    if(helpers && helpers.battleGetGuildForUser){
      var g = helpers.battleGetGuildForUser(username);
      if(g){
        if(g.id) return 'guild:' + g.id;
        if(g.name) return 'guild:' + g.name;
        if(g.guildId) return 'guild:' + g.guildId;
      }
    }
  }catch(e){}
  return 'solo:' + username;
}
function hasGuild(username, helpers){
  try{
    if(!helpers || !helpers.battleGetGuildForUser) return false;
    var g = helpers.battleGetGuildForUser(username);
    if(!g) return false;
    if(typeof g === 'string') return g.trim().length > 0;
    if(g.id || g.name || g.guildId || g.guildName) return true;
    if(Array.isArray(g.members) && g.members.length > 0) return true;
    return false;
  }catch(e){ return false; }
}
function guildNameForUser(username, helpers){
  try{
    if(helpers && helpers.battleGetGuildForUser){
      var g = helpers.battleGetGuildForUser(username);
      if(g) return g.name || g.guildName || username;
    }
  }catch(e){}
  return username;
}
function getGuildMembers(username, helpers){
  var rawMembers = [username];
  try{
    if(helpers && helpers.battleGetGuildForUser){
      var g = helpers.battleGetGuildForUser(username);
      if(g){
        if(Array.isArray(g.members)) rawMembers = g.members.slice();
        else if(Array.isArray(g.memberUsernames)) rawMembers = g.memberUsernames.slice();
        else if(g.members && typeof g.members === 'object') rawMembers = Object.keys(g.members);
        else if(Array.isArray(g.users)) rawMembers = g.users.slice();
      }
    }
  }catch(e){}
  var out = [String(username)];
  for(var i=0;i<rawMembers.length;i++){
    var uname = memberUsername(rawMembers[i]);
    if(!uname) continue;
    uname = String(uname);
    if(uname === String(username)) continue;
    if(uname === '[object Object]') continue;
    if(out.indexOf(uname) === -1) out.push(uname);
  }
  return out;
}
function calcForActive(active, helpers, username){
  var pack = helpers.battleCalcForActive(username, active);
  return pack ? pack.calc : null;
}

function applyRegenToActive(active, calc, helpers){
  return helpers.battleApplyRegen(active, calc);
}
function heroView(active, helpers, username){
  return helpers.battleHeroView(username, active);
}
function potionsForHero(active){
  var out = [];
  var inv = [];
  try{
    if(Array.isArray(active.inventory)) inv = active.inventory;
    else if(Array.isArray(active.items)) inv = active.items;
  }catch(e){}
  for(var i=0;i<inv.length;i++){
    var entry = inv[i];
    var id = invId(entry);
    if(!id || !POTION_DEFS[id]) continue;
    var def = POTION_DEFS[id];
    var idx = -1;
    for(var j=0;j<out.length;j++){ if(out[j].id === id) idx = j; }
    if(idx >= 0){
      out[idx].count += 1;
    } else {
      out.push({ id:id, name:def.name, desc:def.desc, icon:def.icon, type:def.potionType === 'hp' ? 'HP' : (def.potionType === 'mana' ? 'MANA' : 'STAM'), amount:def.amount, heal:def.amount, count:1 });
    }
  }
  return out;
}
function bossForFloor(floor){
  return { name:'БОСС ГИЛЬДИИ', img:'./assets/enemies/dune-tyrant.jpg', icon:'👹', hp:Math.floor(GUILD_BASE_HP * Math.pow(1 + GUILD_GROWTH, Math.max(0, floor - 1))), def:Math.floor(GUILD_BASE_DEF * Math.pow(1 + GUILD_GROWTH, Math.max(0, floor - 1))), dmg:Math.floor(GUILD_BASE_DMG * Math.pow(1 + GUILD_GROWTH, Math.max(0, floor - 1))), floor:floor };
}
function getOrCreateBattle(gKey, gName, createRating){
  var existing = guildBattles[gKey];
  if(existing){
    if(!existing.players || typeof existing.players !== 'object') existing.players = {};
    if(!Array.isArray(existing.log)) existing.log = [];
    if(!Array.isArray(existing.globalChat)) existing.globalChat = [];
    if(!Array.isArray(existing.guildChat)) existing.guildChat = [];
    if(!Array.isArray(existing.floats)) existing.floats = [];
    if(createRating && !guildRatings[gKey]) guildRatings[gKey] = { guildName:gName, damage:0, hits:0, members:0, kills:0, maxFloor:existing.floor || 1 };
    return existing;
  }
  var b = {
    players: {},
    boss: bossForFloor(1),
    bossMaxHp: bossForFloor(1).hp,
    bossHp: bossForFloor(1).hp,
    bossName: bossForFloor(1).name,
    floor: 1,
    log: [],
    globalChat: [],
    guildChat: [],
    bossFighter: null,
    floats: [],
    isActive: false,
    lastActionAt: Date.now()
  };
  guildBattles[gKey] = b;
  if(createRating && !guildRatings[gKey]) guildRatings[gKey] = { guildName:gName, damage:0, hits:0, members:0, kills:0, maxFloor:1 };
  else if(guildRatings[gKey] && !guildRatings[gKey].maxFloor) guildRatings[gKey].maxFloor = 1;
  return b;
}
function newFloat(id, target, kind, value, attacker, crit, label){
  floatSeq += 1;
  return { id:'f' + floatSeq + '_' + Date.now() + '_' + Math.random().toString(36).slice(2,6), target:target, kind:kind, value:value, attacker:attacker || '', crit:!!crit, label:label || '', at: Date.now() };
}
function isPoisonText(txt){
  var t = String(txt || '').toLowerCase();
  return t.indexOf('яд') !== -1 || t.indexOf('отрав') !== -1 || t.indexOf('поисон') !== -1 || t.indexOf('ожог') !== -1 || t.indexOf('горен') !== -1 || t.indexOf('огонь') !== -1 || t.indexOf('poison') !== -1 || t.indexOf('burn') !== -1;
}
function parseEngineLog(txt, bossName){
  var raw = String(txt || '').trim();
  if(!raw) return null;
  var low = raw.toLowerCase();
  if(low.indexOf('раунд') !== -1) return null;
  if(low.indexOf('пропускает ход') !== -1) return null;
  var boss = bossName || 'БОСС ГИЛЬДИИ';
  if(low.indexOf('от яда') !== -1 || low.indexOf('от ожога') !== -1 || low.indexOf('от отравления') !== -1 || low.indexOf('от горения') !== -1){
    var dm = raw.match(/(\d+)\s*урона/);
    if(!dm) return null;
    var hm = raw.match(/HP\s*(\d+)\s*\/\s*(\d+)/) || raw.match(/\[(\d+)\/(\d+)\]/);
    var label = (low.indexOf('ожог') !== -1 || low.indexOf('горен') !== -1 || low.indexOf('огонь') !== -1) ? 'Ожог' : 'Яд';
    var msg = label + ' - ' + dm[1] + (hm ? ' - ' + hm[1] + '/' + hm[2] : '');
    return { message: msg, kind: 'poison' };
  }
  if(raw.indexOf('получил') === -1 || raw.indexOf('урона') === -1) return null;
  var arrow = raw.indexOf('->');
  if(arrow !== -1){
    var target = raw.slice(arrow + 2, raw.indexOf(' получил', arrow)).trim();
    if(target && target !== boss && target.indexOf('БОСС') === -1) return null;
  }
  var attacker = '';
  var skill = '';
  var useIdx = raw.indexOf(' использовал ');
  if(useIdx !== -1){
    attacker = raw.slice(0, useIdx).trim();
    if(attacker === boss || attacker.indexOf('БОСС') !== -1) return null;
    var afterUse = raw.slice(useIdx + ' использовал '.length);
    var endSkill = afterUse.indexOf(' ->');
    if(endSkill === -1) endSkill = afterUse.indexOf(' [');
    if(endSkill === -1) endSkill = afterUse.length;
    skill = afterUse.slice(0, endSkill).trim();
    skill = skill.split(' [')[0].trim();
    skill = skill.split(' (')[0].trim();
  } else {
    return null;
  }
  if(!attacker || !skill) return null;
  var dmgM = raw.match(/(\d+)\s*урона/);
  if(!dmgM) return null;
  var hpM = raw.match(/HP\s*(\d+)\s*\/\s*(\d+)/) || raw.match(/\[(\d+)\/(\d+)\]/);
  var kind = 'normal';
  if(raw.indexOf('КРИТ') !== -1) kind = 'crit';
  else if(isPoisonText(raw) || isPoisonText(skill)) kind = 'poison';
  var outMsg = attacker + ' - ' + skill + ' - ' + dmgM[1] + (hpM ? ' - ' + hpM[1] + '/' + hpM[2] : '');
  return { message: outMsg, kind: kind };
}
function cleanStoredLog(entries, bossName){
  var out = [];
  var list = entries || [];
  for(var i=0;i<list.length;i++){
    var e = list[i];
    if(!e) continue;
    if(e.hero_name === 'СИСТЕМА'){
      out.push({ hero_name: 'СИСТЕМА', message: e.message || '', time: e.time || Date.now(), kind: e.kind || 'normal' });
      continue;
    }
    if(e.kind && e.message && String(e.message).indexOf(' - ') !== -1){
      out.push({ hero_name: '', message: e.message, time: e.time || Date.now(), kind: e.kind });
      continue;
    }
    var parsed = parseEngineLog(e.message || e.msg || e.text || '', bossName);
    if(!parsed) continue;
    out.push({ hero_name: '', message: parsed.message, time: e.time || Date.now(), kind: parsed.kind });
  }
  return out;
}
function appendCleanedLog(battle, engineLog, bossName){
  try{
    if(!battle || !engineLog) return;
    if(!Array.isArray(battle.log)) battle.log = [];
    var raw = [];
    for(var i=0;i<engineLog.length;i++){
      var lm = engineLog[i];
      var ltxt = lm && (lm.msg || lm.text || '');
      if(ltxt) raw.push({ hero_name: 'БОЙ', message: ltxt, time: Date.now() });
    }
    var cleaned = cleanStoredLog(raw, bossName);
    for(var j=0;j<cleaned.length;j++) battle.log.push(cleaned[j]);
  }catch(e){}
}
function floatsForPhase(phase, heroBefore, heroAfter, bossBefore, bossAfter, heroName, bossName, bossLog, heroLog){
  var out = [];
  var bossDelta = bossBefore - bossAfter;
  if(bossDelta <= 0) return out;
  var isCrit = false;
  var isPoison = false;
  try{
    var last = (bossLog || []).slice(-3);
    for(var i=0;i<last.length;i++){
      var txt = String((last[i] && (last[i].msg || last[i].text || '')) || '');
      if(txt.indexOf('КРИТ') !== -1) isCrit = true;
      if(isPoisonText(txt)) isPoison = true;
    }
  }catch(e){}
  var kind = 'dmg';
  if(isCrit) kind = 'crit';
  else if(isPoison) kind = 'poison';
  out.push(newFloat(null, 'boss', kind, bossDelta, heroName, isCrit, 'Урон по боссу'));
  return out;
}

function ensureBossFighter(battle, floor, helpers){
  var b = bossForFloor(floor || battle.floor || 1);
  if(!battle.bossFighter || battle.bossFighter.floor !== (floor || battle.floor || 1)){
    var savedHp = parseInt(battle.bossHp);
    var bf = helpers.battleMakeMobFighter({ hero:'boss', name:b.name, dmg:b.dmg, def:b.def, hp:b.hp });
    if(!isNaN(savedHp) && savedHp > 0 && savedHp < b.hp) bf.hp = savedHp;
    bf.floor = (floor || battle.floor || 1);
    battle.bossFighter = bf;
    battle.boss = b;
    battle.bossMaxHp = b.hp;
    battle.bossHp = b.hp;
    battle.bossName = b.name;
  }
  helpers.battleEnsureCd(battle.bossFighter);
  return battle.bossFighter;
}
function ensurePlayerFighter(username, active, helpers){
  return helpers.battleMakePlayerFighter(username, active);
}
function statsFromObject(obj){
  var o = obj || {};
  return { eventId:o.eventId || null, guildKey:o.guildKey || '', guildName:o.guildName || '', hits:parseInt(o.hits || 0) || 0, totalDamage:parseInt(o.totalDamage || 0) || 0, entries:parseInt(o.entries || 0) || 0, entriesToday:parseInt(o.entriesToday || 0) || 0, claimed:!!o.claimed };
}
function getStats(active){ return statsFromObject(active && active.guildTower); }
function getStatsForEvent(active, eventId){
  var gt = active && active.guildTower;
  if(!gt || gt.eventId !== eventId) return statsFromObject(null);
  return statsFromObject(gt);
}
function checkpointForStats(stats){
  var done = (stats.hits >= CHECK_HITS) || (stats.entriesToday >= CHECK_ENTRIES);
  return { hits:stats.hits, hitsNeed:CHECK_HITS, entries:stats.entriesToday, entriesNeed:CHECK_ENTRIES, done:done, claimed:!!stats.claimed };
}
function checkpointForActive(active, eventId){ return checkpointForStats(getStatsForEvent(active, eventId)); }
function freshPlayerTower(eventId){
  return { eventId:eventId, guildKey:'', guildName:'', hits:0, totalDamage:0, entries:0, entriesToday:0, claimed:false };
}
function ensurePlayerTower(active, cycle, gKey, gName){
  var gt = active.guildTower;
  if(!gt || typeof gt !== 'object'){ active.guildTower = freshPlayerTower(cycle.eventId, null); return true; }
  if(!gt.eventId || gt.eventId !== cycle.eventId){
    active.guildTower = freshPlayerTower(cycle.eventId);
    return true;
  }
  var changed = false;
  ['hits','totalDamage','entries','entriesToday'].forEach(function(k){
    var v = parseInt(gt[k] || 0) || 0;
    if(gt[k] !== v){ gt[k] = v; changed = true; }
  });
  if(typeof gt.claimed !== 'boolean'){ gt.claimed = !!gt.claimed; changed = true; }
  if(!('guildKey' in gt)){ gt.guildKey = ''; changed = true; }
  if(!('guildName' in gt)){ gt.guildName = ''; changed = true; }
  return changed;
}
function prizeInfoForUser(active, cycle, gKey){
  var stats = getStatsForEvent(active, cycle.eventId);
  var cp = checkpointForStats(stats);
  var rating = guildRatingAll(stats.guildKey || gKey, guildRatings);
  var place = null;
  var guildPrize = 0;
  for(var i=0;i<rating.length;i++){ if(rating[i].isMe){ place = rating[i].place; guildPrize = rating[i].prize || 0; } }
  return {
    canClaim: !!(cycle.prizeTime && cp.done && !stats.claimed),
    claimed: !!stats.claimed,
    amount: (cp.done && !stats.claimed) ? PARTICIPANT_PRIZE : 0,
    guildPrize: guildPrize,
    participantPrize: cp.done ? PARTICIPANT_PRIZE : 0,
    place: place,
    eventId: cycle.eventId,
    checkpointDone: cp.done
  };
}
function guildRatingAll(currentGKey, ratings){
  var arr = [];
  Object.keys(ratings || {}).forEach(function(k){
    if(String(k).indexOf('solo:') === 0) return;
    var r = ratings[k] || {};
    arr.push({ guildName: r.guildName || k, damage: r.damage || 0, hits: r.hits || 0, maxFloor: r.maxFloor || 1, guildKey: k });
  });
  arr.sort(function(a,b){
    if(b.maxFloor !== a.maxFloor) return b.maxFloor - a.maxFloor;
    return (b.damage || 0) - (a.damage || 0);
  });
  var place = 0;
  var prevFloor = null;
  var prevDamage = null;
  for(var i=0;i<arr.length;i++){
    if(prevFloor === null || arr[i].maxFloor !== prevFloor || arr[i].damage !== prevDamage){
      place = i + 1;
      prevFloor = arr[i].maxFloor;
      prevDamage = arr[i].damage;
    }
    arr[i].place = place;
    arr[i].prize = (place >= 1 && place <= GUILD_PRIZES.length) ? GUILD_PRIZES[place - 1] : 0;
    arr[i].isMe = (arr[i].guildKey === currentGKey);
  }
  return arr;
}
function checkGuildLevelUp(guild){
  if(typeof guild.level !== 'number') guild.level = parseInt(guild.level || 1) || 1;
  if(typeof guild.xp !== 'number') guild.xp = parseInt(guild.xp || 0) || 0;
  if(typeof guild.xpNeed !== 'number') guild.xpNeed = parseInt(guild.xpNeed || 2000) || 2000;
  if(typeof guild.goldGoal !== 'number') guild.goldGoal = parseInt(guild.goldGoal || 5000) || 5000;
  if(typeof guild.points !== 'number') guild.points = parseInt(guild.points || 0) || 0;
  if(typeof guild.treasury !== 'number') guild.treasury = parseInt(guild.treasury || 0) || 0;
  while((guild.xp || 0) >= (guild.xpNeed || 2000)){ guild.xp = (guild.xp || 0) - (guild.xpNeed || 2000); guild.level = (guild.level || 1) + 1; guild.points = (guild.points || 0) + 1; guild.xpNeed = Math.round((guild.xpNeed || 2000) * 1.1); }
  while((guild.treasury || 0) >= (guild.goldGoal || 5000)){ guild.treasury = (guild.treasury || 0) - (guild.goldGoal || 5000); guild.level = (guild.level || 1) + 1; guild.points = (guild.points || 0) + 1; guild.goldGoal = Math.round((guild.goldGoal || 5000) * 1.1); }
}
function payGuildTreasury(guildKey, amount, entry){
  try{
    if(!fs.existsSync(GUILDS_FILE)) return false;
    var guilds = JSON.parse(fs.readFileSync(GUILDS_FILE, 'utf8') || '{}');
    var guildId = String(guildKey || '').indexOf('guild:') === 0 ? String(guildKey).slice(6) : '';
    var guild = guildId ? guilds[guildId] : null;
    if(!guild){
      var keys = Object.keys(guilds);
      for(var i=0;i<keys.length;i++){
        var g = guilds[keys[i]];
        if(g && (String(g.id || '') === guildId || String(g.name || '') === guildId)){ guild = g; break; }
      }
    }
    if(!guild) return 'notfound';
    if(!Array.isArray(guild.donations)) guild.donations = [];
    for(var j=0;j<guild.donations.length;j++){
      if(guild.donations[j] && guild.donations[j].id === entry.id) return true;
    }
    guild.donations.push(entry);
    guild.treasury = (parseInt(guild.treasury || 0) || 0) + amount;
    checkGuildLevelUp(guild);
    var tmp = GUILDS_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(guilds, null, 2));
    fs.renameSync(tmp, GUILDS_FILE);
    return true;
  }catch(e){ return false; }
}
function payGuildPrizes(eventId, ratings, paid, nowMs){
  if(!eventId || !ratings || !paid) return;
  var rating = guildRatingAll(null, ratings);
  var changed = false;
  for(var i=0;i<rating.length;i++){
    var row = rating[i];
    if(!row.guildKey || !row.prize || paid[row.guildKey]) continue;
    var entry = {
      id: 'guild-boss:' + eventId + ':' + row.guildKey,
      username: 'ИВЕНТ GUILD BOSS',
      hero_name: 'ИВЕНТ GUILD BOSS',
      amount: row.prize,
      created: nowMs
    };
    var result = payGuildTreasury(row.guildKey, row.prize, entry);
    if(result === true || result === 'notfound'){
      paid[row.guildKey] = { place:row.place, amount:row.prize, at:nowMs };
      changed = true;
    }
  }
  if(changed && towerState.eventId === eventId) saveTowerState();
}
function clanRatingFor(gKey, helpers, currentUsername, currentActive, eventId){
  var members = getGuildMembers(currentUsername, helpers);
  var arr = [];
  for(var i=0;i<members.length;i++){
    var un = members[i];
    var st = null;
    var heroName = un;
    if(un === currentUsername && currentActive){
      st = getStatsForEvent(currentActive, eventId);
      heroName = currentActive.name || un;
    } else {
      try{
        var loaded = loadActive(un, helpers);
        if(loaded && loaded.active){
          st = getStatsForEvent(loaded.active, eventId);
          heroName = loaded.active.name || un;
        } else continue;
      }catch(e){ continue; }
    }
    if(!st) continue;
    arr.push({ heroName: heroName, username: un, damage: st.totalDamage || 0, hits: st.hits || 0 });
  }
  arr.sort(function(a,b){ return (b.damage || 0) - (a.damage || 0); });
  var place = 0;
  var prevDamage = null;
  for(var j=0;j<arr.length;j++){
    if(prevDamage === null || arr[j].damage !== prevDamage){
      place = j + 1;
      prevDamage = arr[j].damage;
    }
    arr[j].place = place;
  }
  return arr;
}
function updateGuildRating(gKey, gName, deltaDamage, deltaHits){
  if(String(gKey || '').indexOf('solo:') === 0) return;
  var cur = guildRatings[gKey] || { guildName:gName, damage:0, hits:0, members:0, kills:0, maxFloor:1 };
  cur.guildName = gName || cur.guildName || '';
  cur.damage = (cur.damage || 0) + (deltaDamage || 0);
  cur.hits = (cur.hits || 0) + (deltaHits || 0);
  if(!cur.maxFloor) cur.maxFloor = 1;
  guildRatings[gKey] = cur;
}
function saveUser(username, helpers, userData){
  try{
    if(helpers && helpers.battleSaveUserData) helpers.battleSaveUserData(username, userData);
  }catch(e){}
}
function loadActive(username, helpers){
  var userData = null;
  try{ if(helpers && helpers.battleGetUserData) userData = helpers.battleGetUserData(username); }catch(e){}
  if(!userData) return { userData:null, active:null, error:'Нет сейва' };
  var active = null;
  try{ if(helpers && helpers.battleGetActiveSave) active = helpers.battleGetActiveSave(userData); }catch(e){}
  if(!active) return { userData:userData, active:null, error:'Нет активного героя' };
  return { userData:userData, active:active, error:null };
}
function buildStateForUser(username, helpers, active, gKey, gName, eventId, now, allowBossCreate){
  if(allowBossCreate === undefined) allowBossCreate = true;
  var battle = guildBattles[gKey] || null;
  var hero = heroView(active, helpers, username);
  var isInBattle = false;
  var fighter = null;
  var bossFighter = null;
  var cycle = cycleFor(now.getTime());
  var stats = getStatsForEvent(active, eventId);
  var skills = [];
  var bossOut = null;
  var players = [];
  var log = [];
  var chats = { globalChat: [], guildChat: [] };
  var recentFloats = [];
  if(battle){
    if(!Array.isArray(battle.log)) battle.log = [];
    if(!Array.isArray(battle.globalChat)) battle.globalChat = [];
    if(!Array.isArray(battle.guildChat)) battle.guildChat = [];
    log = cleanStoredLog(battle.log.slice(-50), battle.bossName || (battle.boss && battle.boss.name) || 'БОСС ГИЛЬДИИ');
    recentFloats = [];
    try{ var nowMs = Date.now(); if(Array.isArray(battle.floats)){ for(var fi=0;fi<battle.floats.length;fi++){ var ff = battle.floats[fi]; if(ff && ff.target === 'boss' && ff.at && (nowMs - ff.at <= 3000)) recentFloats.push(ff); } } }catch(e){}
    chats = { globalChat: battle.globalChat.slice(-50), guildChat: battle.guildChat.slice(-50) };
    Object.keys(battle.players).forEach(function(un){
      var r = battle.players[un];
      if(!r || !r.fighter) return;
      players.push({ name: r.name || un, username: un, img: r.img || '', isMe: (un === username), hp: r.fighter.hp, maxHp: r.fighter.maxHp, hpPct: r.fighter.maxHp ? Math.round(r.fighter.hp / r.fighter.maxHp * 100) : 0, mana: r.fighter.mana, maxMana: r.fighter.maxMana, manaPct: r.fighter.maxMana ? Math.round(r.fighter.mana / r.fighter.maxMana * 100) : 0 });
    });
    var row = cycle.eventActive ? battle.players[username] : null;
    if(row && row.fighter){
      isInBattle = true;
      fighter = row.fighter;
      bossFighter = battle.bossFighter || (allowBossCreate ? ensureBossFighter(battle, battle.floor || 1, helpers) : null);
      skills = helpers.battleGetHeroSkills(hero.heroId, fighter);
      bossOut = { name: battle.bossName || (battle.boss && battle.boss.name) || 'БОСС ГИЛЬДИИ', img: (battle.boss && battle.boss.img) || './assets/enemies/dune-tyrant.jpg', icon:'👹', hp: bossFighter ? bossFighter.hp : battle.bossHp, maxHp: bossFighter ? bossFighter.maxHp : battle.bossMaxHp, hpPct: bossFighter ? Math.round(bossFighter.hp / Math.max(1, bossFighter.maxHp) * 100) : 0, floor: battle.floor || 1, bg: GUILD_BOSS_BG };
    } else {
      bossFighter = battle.bossFighter || (allowBossCreate ? ensureBossFighter(battle, battle.floor || 1, helpers) : null);
      skills = helpers.battleGetHeroSkills(hero.heroId, null, { disabled:true });
      bossOut = { name: battle.bossName || (battle.boss && battle.boss.name) || 'БОСС ГИЛЬДИИ', img: (battle.boss && battle.boss.img) || './assets/enemies/dune-tyrant.jpg', icon:'👹', hp: bossFighter ? bossFighter.hp : battle.bossHp, maxHp: bossFighter ? bossFighter.maxHp : battle.bossMaxHp, hpPct: bossFighter ? Math.round(bossFighter.hp / Math.max(1, bossFighter.maxHp) * 100) : 0, floor: battle.floor || 1, bg: GUILD_BOSS_BG };
    }
  } else {
    skills = helpers.battleGetHeroSkills(hero.heroId, null, { disabled:true });
    bossOut = { name:'БОСС ГИЛЬДИИ', img:'./assets/enemies/dune-tyrant.jpg', icon:'👹', hp:GUILD_BASE_HP, maxHp:GUILD_BASE_HP, hpPct:100, floor:1, bg:GUILD_BOSS_BG };
  }
  var heroOut = { name: hero.name, img: hero.img, hp: hero.hp, maxHp: hero.maxHp, hpPct: hero.hpPct, mana: hero.mana, maxMana: hero.maxMana, manaPct: hero.manaPct, level: hero.level, skills: skills };
  if(isInBattle && fighter){
    heroOut.hp = fighter.hp;
    heroOut.maxHp = fighter.maxHp;
    heroOut.hpPct = fighter.maxHp ? Math.round(fighter.hp / fighter.maxHp * 100) : 0;
    heroOut.mana = fighter.mana;
    heroOut.maxMana = fighter.maxMana;
    heroOut.manaPct = fighter.maxMana ? Math.round(fighter.mana / fighter.maxMana * 100) : 0;
  }
  var potions = potionsForHero(active);
  var guildRating = guildRatingAll(gKey, guildRatings);
  var clanRating = clanRatingFor(gKey, helpers, username, active, eventId);
  var countdown = countdownToNextEvent(now.getTime(), cycle.parts);
  var checkpoint = checkpointForActive(active, eventId);
  var prize = prizeInfoForUser(active, cycle, gKey);
  checkpoint.prizeClaimed = prize.claimed;
  checkpoint.prizeAmount = prize.amount;
  checkpoint.guildPrize = prize.guildPrize;
  checkpoint.guildPlace = prize.place;
  var entriesLeft = Math.max(0, MAX_ENTRIES - stats.entriesToday);
  var eventActive = cycle.eventActive;
  var canClaim = prize.canClaim;
  var myPlace = null;
  for(var mi=0; mi<guildRating.length; mi++){ if(guildRating[mi].isMe) myPlace = guildRating[mi].place; }
  return {
    view: isInBattle ? 'battle' : 'lobby',
    inBattle: isInBattle,
    floor: battle ? (battle.floor || 1) : 1,
    playersInBattleCount: players.length,
    gold: parseInt(active.gold || 0) || 0,
    hero: heroOut,
    boss: bossOut,
    players: players,
    potions: potions,
    log: log,
    chats: chats,
    guildRating: guildRating,
    clanRating: clanRating,
    checkpoint: checkpoint,
    entriesLeft: entriesLeft,
    entriesMax: MAX_ENTRIES,
    entryCost: ENTRY_COST,
    canEnter: (entriesLeft > 0) && eventActive,
    eventId: eventId,
    eventActive: eventActive,
    prizeTime: cycle.prizeTime,
    canClaim: canClaim,
    claimed: prize.claimed,
    prizeAmount: prize.amount,
    prizeGuildPrize: prize.guildPrize,
    prizeParticipantPrize: prize.participantPrize,
    prizePlace: prize.place,
    prizeEventId: prize.eventId,
    countdown: { text: countdown.text, ms: countdown.ms, hours: countdown.hours, minutes: countdown.minutes },
    floats: recentFloats
  };
}

function registerPage17(app, helpers){
  ensureTowerCycle(Date.now());
  if(!towerTimer){
    towerTimer = setInterval(function(){ try{ ensureTowerCycle(Date.now()); }catch(e){} }, 5000);
    if(towerTimer.unref) towerTimer.unref();
  }
  app.get('/api/page17', function(req, res){
    try{
      var username = (req.query && (req.query.user || req.query.username)) || 'guest';
      var loaded = loadActive(username, helpers);
      if(loaded.error) return res.json({ ok:false, error: loaded.error });
      if(!hasGuild(username, helpers)) return res.json({ ok:false, noGuild:true, error:'Башня гильдии только для гильдии. Вступи в гильдию.' });
      var userData = loaded.userData;
      var active = loaded.active;
      var now = new Date();
      var cycle = ensureTowerCycle(now.getTime());
      var eventId = cycle.eventId;
      var gKey = guildKeyForUser(username, helpers);
      var gName = guildNameForUser(username, helpers);
      if(ensurePlayerTower(active, cycle, gKey, gName)) saveUser(username, helpers, userData);
      var out = buildStateForUser(username, helpers, active, gKey, gName, eventId, now, false);
      out.ok = true;
      return res.json(out);
    }catch(e){
      return res.json({ ok:false, error:String(e && e.message || e) });
    }
  });
  app.post('/api/page17/enter', function(req, res){
    try{
      var body = req.body || {};
      var username = body.user || body.username || req.query.user || req.query.username || 'guest';
      var loaded = loadActive(username, helpers);
      if(loaded.error) return res.json({ ok:false, error: loaded.error });
      if(!hasGuild(username, helpers)) return res.json({ ok:false, noGuild:true, error:'Башня гильдии только для гильдии. Вступи в гильдию.' });
      var userData = loaded.userData;
      var active = loaded.active;
      var now = new Date();
      var cycle = ensureTowerCycle(now.getTime());
      var eventId = cycle.eventId;
      var gKey = guildKeyForUser(username, helpers);
      var gName = guildNameForUser(username, helpers);
      if(ensurePlayerTower(active, cycle, gKey, gName)) saveUser(username, helpers, userData);
      if(!cycle.eventActive) return res.json({ ok:false, error:'Башня гильдии по вторникам' });
      var stats = getStatsForEvent(active, eventId);
      var battle = getOrCreateBattle(gKey, gName, true);
      if(!(battle.players[username] && battle.players[username].fighter && battle.players[username].fighter.hp > 0) && stats.entriesToday >= MAX_ENTRIES) return res.json({ ok:false, error:'Лимит входов на эту неделю' });
      if(battle.players[username] && battle.players[username].fighter && battle.players[username].fighter.hp > 0){
        var out0 = buildStateForUser(username, helpers, active, gKey, gName, eventId, now);
        out0.ok = true;
        return res.json(out0);
      }
      var calc = calcForActive(active, helpers, username);
      applyRegenToActive(active, calc, helpers);
      var curHp = parseInt(active.hp_current);
      var maxHp = calc.cur.HP;
      if(isNaN(curHp)) curHp = maxHp;
      if(curHp < 1) curHp = 1;
      active.hp_current = curHp;
      active.guildTower.eventId = eventId;
      active.guildTower.guildKey = gKey;
      active.guildTower.guildName = gName;
      active.guildTower.entries = (parseInt(active.guildTower.entries || 0) || 0) + 1;
      active.guildTower.entriesToday = (parseInt(active.guildTower.entriesToday || 0) || 0) + 1;
      active.guildTower.lastEntry = Date.now();
      var heroView0 = heroView(active, helpers, username);
      var fighter = ensurePlayerFighter(username, active, helpers);
      if(fighter.hp < 1) fighter.hp = 1;
      var skillInfos = null;
      skillInfos = helpers.battleGetSkillInfos(active.hero || active.heroId || '');
      battle.players[username] = { name: active.name || username, img: heroView0.img, fighter: fighter, skillInfos: skillInfos, joinedAt: Date.now() };
      battle.isActive = true;
      ensureBossFighter(battle, battle.floor || 1, helpers);
      if(!Array.isArray(battle.log)) battle.log = [];
      battle.log.push({ hero_name:'СИСТЕМА', message: (active.name || username) + ' вошел в бой с боссом гильдии, этаж ' + (battle.floor || 1), time: Date.now() });
      saveUser(username, helpers, userData);
      saveTowerState();
      var out = buildStateForUser(username, helpers, active, gKey, gName, eventId, now);
      out.ok = true;
      return res.json(out);
    }catch(e){
      return res.json({ ok:false, error:String(e && e.message || e) });
    }
  });
  app.post('/api/page17/attack', function(req, res){
    try{
      var body = req.body || {};
      var username = body.user || body.username || req.query.user || req.query.username || 'guest';
      var loaded = loadActive(username, helpers);
      if(loaded.error) return res.json({ ok:false, error: loaded.error });
      if(!hasGuild(username, helpers)) return res.json({ ok:false, noGuild:true, error:'Башня гильдии только для гильдии. Вступи в гильдию.' });
      var userData = loaded.userData;
      var active = loaded.active;
      var now = new Date();
      var cycle = ensureTowerCycle(now.getTime());
      var eventId = cycle.eventId;
      var gKey = guildKeyForUser(username, helpers);
      var gName = guildNameForUser(username, helpers);
      if(ensurePlayerTower(active, cycle, gKey, gName)) saveUser(username, helpers, userData);
      if(!cycle.eventActive) return res.json({ ok:false, error:'Башня гильдии по вторникам' });
      var battle = guildBattles[gKey];
      if(!battle || !battle.players[username] || !battle.players[username].fighter){
        return res.json({ ok:false, error:'Ты не в бою. Нажми вход.' });
      }
      var row = battle.players[username];
      var fighter = row.fighter;
      helpers.battleEnsureCd(fighter);
      var bossFighter = ensureBossFighter(battle, battle.floor || 1, helpers);
      bossFighter.stunTurns = 0;
      if(fighter.hp <= 0){
        return res.json({ ok:false, error:'Нет здоровья. Подожди восстановления.' });
      }
      var key = body.skill !== undefined ? body.skill : body.action;
      if(['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I'].indexOf(key) === -1){
        return res.json({ ok:false, error:'Нет такого действия: нужна буква Q, W, E, R или T' });
      }
      var skillInfos = row.skillInfos || null;
      if(!skillInfos){
        skillInfos = helpers.battleGetSkillInfos(active.hero || active.heroId || '');
        row.skillInfos = skillInfos;
      }
      if(!skillInfos){
        return res.json({ ok:false, error:'Нет скиллов в движке для героя' });
      }
      if(key !== 'Q'){
        var si = skillInfos[key];
        if(!si) return res.json({ ok:false, error:'Нет скилла ' + key + ' в heroes.js' });
        if(si.mana === null) return res.json({ ok:false, error:'Нет маны в heroes.js для ' + si.name });
        if(si.cd === null) return res.json({ ok:false, error:'Нет КД в heroes.js для ' + si.name });
        if(fighter.cd[key] > 0){
          return res.json({ ok:false, error:'Скилл на перезарядке ' + fighter.cd[key] });
        }
        if(fighter.mana < si.mana){
          return res.json({ ok:false, error:'Не хватает маны, нужно ' + si.mana });
        }
      }
      if(!battleEngine || !battleEngine.executeSkill || !battleEngine.beginFighterTurn || !battleEngine.tickRoundTimers){
        return res.json({ ok:false, error:'Нет движка боя' });
      }
      var bossHp0 = bossFighter.hp;
      var heroHp0 = fighter.hp;
      var allFloats = [];
      var hitsDelta = 1;
      var battleLog = { mode:'guild-tower', player: fighter, enemy: bossFighter, turn: 1, log: [] };
      function bossKilled(message){
        var oldFloor = battle.floor || 1;
        var totalBossDamage = Math.max(0, bossHp0 - Math.max(0, bossFighter.hp));
        battle.floor = oldFloor + 1;
        battle.bossFighter = null;
        battle.bossHp = 0;
        battle.bossMaxHp = 0;
        ensureBossFighter(battle, battle.floor, helpers);
        if(!Array.isArray(battle.log)) battle.log = [];
        battle.log.push({ hero_name:'СИСТЕМА', message: message.replace('{floor}', oldFloor).replace('{next}', battle.floor), time: Date.now() });
        active.guildTower.eventId = eventId;
        active.guildTower.guildKey = gKey;
        active.guildTower.guildName = gName;
        active.guildTower.hits = (parseInt(active.guildTower.hits || 0) || 0) + hitsDelta;
        active.guildTower.totalDamage = (parseInt(active.guildTower.totalDamage || 0) || 0) + totalBossDamage;
        updateGuildRating(gKey, gName, totalBossDamage, hitsDelta);
        if(guildRatings[gKey]) guildRatings[gKey].maxFloor = Math.max(guildRatings[gKey].maxFloor || 1, battle.floor);
        active.hp_current = Math.max(0, fighter.hp);
        active.mana_current = Math.max(0, fighter.mana);
        active.lastHPUpdate = Date.now(); active.lastMANAUpdate = Date.now();
        fighter.turnBegun = false;
        appendCleanedLog(battle, battleLog.log, bossFighter.name);
        battle.floats = allFloats.slice();
        saveUser(username, helpers, userData);
        saveTowerState();
        var outWin = buildStateForUser(username, helpers, active, gKey, gName, eventId, now);
        outWin.ok = true; outWin.floats = allFloats;
        return outWin;
      }
      battleEngine.beginFighterTurn(battleLog, fighter, [bossFighter]);
      allFloats = allFloats.concat(floatsForPhase('hero', heroHp0, fighter.hp, bossHp0, bossFighter.hp, fighter.name, bossFighter.name, battleLog.log, []));
      if(bossFighter.hp <= 0){
        return res.json(bossKilled('Босс на этаже {floor} убит! Новый босс, этаж {next}'));
      }
      var bossHpAfterBegin = bossFighter.hp;
      var heroHpAfterBegin = fighter.hp;
      var logLenAfterBegin = battleLog.log.length;
      var resHero = battleEngine.executeSkill(battleLog, fighter, bossFighter, key, skillInfos);
      if(!resHero || !resHero.ok){
        appendCleanedLog(battle, battleLog.log, bossFighter.name);
        battle.floats = allFloats.slice();
        saveTowerState();
        var outErr = buildStateForUser(username, helpers, active, gKey, gName, eventId, now);
        outErr.ok = false; outErr.error = (resHero && resHero.error) || 'Скилл не сработал'; outErr.floats = allFloats;
        return res.json(outErr);
      }
      allFloats = allFloats.concat(floatsForPhase('hero', heroHpAfterBegin, fighter.hp, bossHpAfterBegin, bossFighter.hp, fighter.name, bossFighter.name, battleLog.log.slice(logLenAfterBegin), []));
      if(bossFighter.hp <= 0){
        return res.json(bossKilled('Босс на этаже {floor} убит! Новый босс, этаж {next}'));
      }
      var heroHp1 = fighter.hp;
      var bossHp1 = bossFighter.hp;
      var logLenBeforeBoss = battleLog.log.length;
      bossFighter.stunTurns = 0;
      var bossLog2 = { mode:'guild-tower', player: bossFighter, enemy: fighter, turn: 1, log: [] };
      battleEngine.beginFighterTurn(bossLog2, bossFighter, [fighter]);
      if(fighter.hp > 0 && bossFighter.hp > 0){
        battleEngine.executeSkill(bossLog2, bossFighter, fighter, 'Q', null);
      }
      battleLog.log = battleLog.log.concat(bossLog2.log);
      allFloats = allFloats.concat(floatsForPhase('enemy', heroHp1, fighter.hp, bossHp1, bossFighter.hp, fighter.name, bossFighter.name, battleLog.log.slice(logLenBeforeBoss), []));
      var bossHp2 = bossFighter.hp;
      var endBattle = { mode:'guild-tower', player: fighter, enemy: bossFighter, turn: 1, log: battleLog.log, isOver: false };
      battleEngine.tickRoundTimers(endBattle);
      var endFloats = [];
      if(bossHp2 - bossFighter.hp > 0) endFloats.push(newFloat(null, 'boss', 'poison', bossHp2 - bossFighter.hp, fighter.name, false, 'Урон в конце раунда'));
      allFloats = allFloats.concat(endFloats);
      bossFighter.stunTurns = 0;
      if(bossFighter.hp <= 0){
        return res.json(bossKilled('Босс на этаже {floor} убит в конце раунда! Новый босс, этаж {next}'));
      }
      if(fighter.hp <= 0){
        fighter.hp = 1;
        delete battle.players[username];
        active.hp_current = 1;
        active.mana_current = Math.max(0, fighter.mana);
        active.lastHPUpdate = Date.now(); active.lastMANAUpdate = Date.now();
        active.guildTower.eventId = eventId;
        active.guildTower.guildKey = gKey;
        active.guildTower.guildName = gName;
        active.guildTower.hits = (parseInt(active.guildTower.hits || 0) || 0) + hitsDelta;
        var dmgOnDeath = Math.max(0, bossHp0 - Math.max(0, bossFighter.hp));
        active.guildTower.totalDamage = (parseInt(active.guildTower.totalDamage || 0) || 0) + dmgOnDeath;
        updateGuildRating(gKey, gName, dmgOnDeath, hitsDelta);
        if(!Array.isArray(battle.log)) battle.log = [];
        battle.log.push({ hero_name:'СИСТЕМА', message:(active.name || username) + ' пал в бою', time: Date.now() });
        appendCleanedLog(battle, battleLog.log, bossFighter.name);
        battle.floats = allFloats.slice();
        saveUser(username, helpers, userData);
        saveTowerState();
        var outDie = buildStateForUser(username, helpers, active, gKey, gName, eventId, now);
        outDie.ok = true; outDie.floats = allFloats;
        return res.json(outDie);
      }
      var totalDmg = Math.max(0, bossHp0 - Math.max(0, bossFighter.hp));
      active.guildTower.eventId = eventId;
      active.guildTower.guildKey = gKey;
      active.guildTower.guildName = gName;
      active.guildTower.hits = (parseInt(active.guildTower.hits || 0) || 0) + hitsDelta;
      active.guildTower.totalDamage = (parseInt(active.guildTower.totalDamage || 0) || 0) + totalDmg;
      updateGuildRating(gKey, gName, totalDmg, hitsDelta);
      active.hp_current = Math.max(0, fighter.hp);
      active.mana_current = Math.max(0, fighter.mana);
      active.lastHPUpdate = Date.now(); active.lastMANAUpdate = Date.now();
      appendCleanedLog(battle, battleLog.log, bossFighter.name);
      battle.floats = allFloats.slice();
      saveUser(username, helpers, userData);
      saveTowerState();
      var out = buildStateForUser(username, helpers, active, gKey, gName, eventId, now);
      out.ok = true; out.floats = allFloats;
      return res.json(out);
    }catch(e){
      return res.json({ ok:false, error:String(e && e.message || e) });
    }
  });
  app.post('/api/page17/use-potion', function(req, res){
    try{
      var body = req.body || {};
      var username = body.user || body.username || req.query.user || req.query.username || 'guest';
      var loaded = loadActive(username, helpers);
      if(loaded.error) return res.json({ ok:false, error: loaded.error });
      if(!hasGuild(username, helpers)) return res.json({ ok:false, noGuild:true, error:'Башня гильдии только для гильдии. Вступи в гильдию.' });
      var userData = loaded.userData;
      var active = loaded.active;
      var now = new Date();
      var cycle = ensureTowerCycle(now.getTime());
      var eventId = cycle.eventId;
      var gKey = guildKeyForUser(username, helpers);
      var gName = guildNameForUser(username, helpers);
      if(ensurePlayerTower(active, cycle, gKey, gName)) saveUser(username, helpers, userData);
      var potionId = body.potionId || body.id || body.potion || '';
      if(!potionId || !POTION_DEFS[potionId]) return res.json({ ok:false, error:'Нет такого зелья' });
      var def = POTION_DEFS[potionId];
      var inv = Array.isArray(active.inventory) ? active.inventory : [];
      var idxInInv = -1;
      for(var i=0;i<inv.length;i++){ if(invId(inv[i]) === potionId){ idxInInv = i; break; } }
      if(idxInInv < 0) return res.json({ ok:false, error:'Зелья нет в инвентаре' });
      inv.splice(idxInInv, 1);
      active.inventory = inv;
      var battle = guildBattles[gKey];
      var floats = [];
      if(battle && battle.players[username] && battle.players[username].fighter){
        var fighter = battle.players[username].fighter;
        var hp0 = fighter.hp;
        var mana0 = fighter.mana;
        if(def.potionType === 'hp'){
          fighter.hp = Math.min(fighter.maxHp, fighter.hp + def.amount);
          var healed = fighter.hp - hp0;
        } else if(def.potionType === 'mana'){
          fighter.mana = Math.min(fighter.maxMana, fighter.mana + def.amount);
          var mHealed = fighter.mana - mana0;
        } else if(def.potionType === 'stam'){
        }
        active.hp_current = Math.max(0, fighter.hp);
        active.mana_current = Math.max(0, fighter.mana);
      } else {
        var calc0 = calcForActive(active, helpers, username);
        var maxHp0 = calc0.cur.HP;
        var maxMana0 = calc0.cur.MANA;
        var curHp0 = parseInt(active.hp_current);
        if(isNaN(curHp0)) curHp0 = maxHp0;
        var curMana0 = parseInt(active.mana_current);
        if(isNaN(curMana0)) curMana0 = maxMana0;
        if(def.potionType === 'hp'){
          var nhp = Math.min(maxHp0, Math.max(1, curHp0) + def.amount);
          active.hp_current = nhp;
        } else if(def.potionType === 'mana'){
          var nmana = Math.min(maxMana0, curMana0 + def.amount);
          active.mana_current = nmana;
        } else if(def.potionType === 'stam'){
        }
      }
      active.lastHPUpdate = Date.now(); active.lastMANAUpdate = Date.now();
      saveUser(username, helpers, userData);
      if(battle) saveTowerState();
      var out = buildStateForUser(username, helpers, active, gKey, gName, eventId, now);
      out.ok = true; out.floats = [];
      return res.json(out);
    }catch(e){
      return res.json({ ok:false, error:String(e && e.message || e) });
    }
  });
  app.post('/api/page17/chat', function(req, res){
    try{
      var body = req.body || {};
      var username = body.user || body.username || req.query.user || req.query.username || 'guest';
      var loaded = loadActive(username, helpers);
      if(loaded.error) return res.json({ ok:false, error: loaded.error });
      if(!hasGuild(username, helpers)) return res.json({ ok:false, noGuild:true, error:'Башня гильдии только для гильдии. Вступи в гильдию.' });
      var userData = loaded.userData;
      var active = loaded.active;
      var text = String(body.text || body.message || '').trim();
      if(!text) return res.json({ ok:false, error:'Пустое сообщение' });
      if(text.length > 200) text = text.slice(0, 200);
      var now = new Date();
      var cycle = ensureTowerCycle(now.getTime());
      var eventId = cycle.eventId;
      var gKey = guildKeyForUser(username, helpers);
      var gName = guildNameForUser(username, helpers);
      if(ensurePlayerTower(active, cycle, gKey, gName)) saveUser(username, helpers, userData);
      var battle = getOrCreateBattle(gKey, gName, false);
      var tab = body.tab || 'guildChat';
      var entry = { hero_name: active.name || username, message: text, time: Date.now() };
      if(tab === 'globalChat'){
        if(!Array.isArray(battle.globalChat)) battle.globalChat = [];
        battle.globalChat.push(entry);
        if(battle.globalChat.length > 100) battle.globalChat = battle.globalChat.slice(-100);
      } else {
        if(!Array.isArray(battle.guildChat)) battle.guildChat = [];
        battle.guildChat.push(entry);
        if(battle.guildChat.length > 100) battle.guildChat = battle.guildChat.slice(-100);
      }
      saveTowerState();
      var out = buildStateForUser(username, helpers, active, gKey, gName, eventId, now);
      out.ok = true;
      return res.json(out);
    }catch(e){
      return res.json({ ok:false, error:String(e && e.message || e) });
    }
  });
  app.post('/api/page17/claim', function(req, res){
    try{
      var body = req.body || {};
      var username = body.user || body.username || req.query.user || req.query.username || 'guest';
      var loaded = loadActive(username, helpers);
      if(loaded.error) return res.json({ ok:false, error: loaded.error });
      if(!hasGuild(username, helpers)) return res.json({ ok:false, noGuild:true, error:'Башня гильдии только для гильдии. Вступи в гильдию.' });
      var userData = loaded.userData;
      var active = loaded.active;
      var now = new Date();
      var cycle = ensureTowerCycle(now.getTime());
      var eventId = cycle.eventId;
      var gKey = guildKeyForUser(username, helpers);
      var gName = guildNameForUser(username, helpers);
      if(ensurePlayerTower(active, cycle, gKey, gName)) saveUser(username, helpers, userData);
      var prize = prizeInfoForUser(active, cycle, gKey);
      if(!prize.canClaim){
        var msg = 'Награда со среды 01:00';
        if(prize.claimed) msg = 'Награда уже забрана';
        else if(!prize.checkpointDone) msg = 'Чекпоинт не выполнен: нужно 30 ударов или 10 входов';
        else if(cycle.eventActive) msg = 'Награда за сегодня со среды 01:00';
        return res.json({ ok:false, error:msg });
      }
      active.guildTower.claimed = true;
      active.gold = (parseInt(active.gold || 0) || 0) + prize.amount;
      saveUser(username, helpers, userData);
      var out = buildStateForUser(username, helpers, active, gKey, gName, eventId, now);
      out.ok = true; out.floats = []; out.prizeClaimedAmount = prize.amount;
      return res.json(out);
    }catch(e){
      return res.json({ ok:false, error:String(e && e.message || e) });
    }
  });
}

if(typeof module !== 'undefined' && module.exports){
  module.exports = registerPage17;
  module.exports.registerPage17 = registerPage17;
  module.exports.page17 = registerPage17;
  module.exports.POTION_DEFS = POTION_DEFS;
}

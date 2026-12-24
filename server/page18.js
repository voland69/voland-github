// Версия 7: каждый вход из лобби в бой списывает 10 выносливости через центральный helpers.battleStaminaWithRegen, как вход в башню на странице 16: сначала реген, проверка, что хватает, потом списание и сохранение. Не хватает: входа нет, выносливость не тронута, счётчик входов не растёт. Повторный запрос входа, когда герой уже в бою, второй раз не списывает. Выход и повторный вход, а также вход после смерти списывают снова. Странице отдаются stamina и maxStamina.
// Версия 6: действия Q, W, E, R, T, Y, U, I разрешены и на сервере, раньше Y, U и I отрезались списком Q, W, E, R, T. Аптечка Y проверяется до начала хода, чтобы повторная аптечка не запускала эффекты начала хода и не теряла их урон. Смерть героя в начале хода, от своего скилла и от удара босса обрабатывается до конца раунда. Урон эффектов начала хода засчитывается, даже если сам скилл потом не сработал. Зелья выносливости в бою не показываются и не пьются, как на странице 16, раньше они тратились в пустоту. Полное HP или полная мана зелье не тратят. В рейтинге после 20 места показана награда участника 100, а не 0. Старый сохранённый максимум HP босса пересчитывается к 20 000 000 с сохранением доли оставшегося HP. Убраны мёртвые заглушки: entriesLeft 999, clanRating дублем рейтинга, guildRating названием, floor, hasGuild, guildNameForUser, getGuildMembers, bossForFloor, clanRatingFor, updateGuildRating.
// Версия 5: HP мирового босса 20 000 000 вместо 1 000 000.
// Версия 4: мировой босс только в четверг по Лиссабону, награда с пятницы 01:00 по Лиссабону до следующего четверга. Тестовый режим убран: раньше он одновременно открывал вход в любой день и навсегда закрывал выплату. Статы игрока привязаны к четвергу, босс, рейтинг, чаты и выданные награды сохраняются в data/page18_world.json и сбрасываются в новый четверг. Награда только за хотя бы один удар: топ-20 по урону или 100 золота участнику. Добавлена проверка токена, как на страницах 15, 16 и 19: раньше сервер 18-й токен вообще не смотрел.
// Версия 3: статы, боец, скиллы и реген считает только центр в server.js. Страница берёт готовое из helpers.
// Сервер страницы 18, версия 2. Мировой босс Снежная Королева. Под главный сервер: battleGetUserData плюс battleGetActiveSave плюс battleSaveUserData, имя только из адреса.
// Договор со страницей: страница ждёт ровно те поля, которые сервер отдаёт. Никаких дублей.
// Что чинит версия 2: действия только буквами Q, W, E, R, T, Y, U, I, цифры и поиск скила по названию убраны. КД бойца объектом по буквам. Перед действием героя beginFighterTurn: ударная волна Метеора в следующем раунде при ходе героя, взрыв Аннигиляции после двух раундов при ходе героя. Мировой босс не масс-PvP: Тюрьма, Сфера, поджоги и остальные эффекты конца раунда бьют в конце раунда через tickRoundTimers, своя цифра и своя строка. Босс бьёт буквой Q, стан не получает.
// Одна цифра на один удар: ударная волна, действие героя и тик конца раунда дают отдельные цифры и отдельные строки журнала.
// Журнал боя короткий, в один ряд, только урон по боссу, без раундов, без ударов босса, без дублей описаний. Цвета журнала: обычный обычным, крит жёлтым, яд и ожог оранжевым. Всплывающие цифры только по боссу, 2 секунды, их видят все в бою. Босс стан не получает.
// Опрос вида не создаёт босса и не сбрасывает его здоровье: опрос только читает, босса создаёт вход или чат.
// Странице отдаются entryCost, canClaim, claimed, отсчёт объектом, золото, чаты, журнал, рейтинг, чекпоинт объектом, в бою или в вестибюле, число игроков в бою, герой со скилами внутри.
// Чекпоинт: хотя бы 1 удар. Ничья в рейтинге: оба на одном месте.
// Скилы только из движка, файл героев для боя не трогаем.
// Нет выдачи маны за ход, нет возврата маны в сервере.
// Всплывающие цифры лежат в бою 3 секунды, чтобы их увидели все, страница не показывает одну цифру дважды по id.
// Перезарядка объектом по буквам Q, W, E, R, T, Y, U, I. Буква скила из страницы, не номер и не поиск по названию. Выдуманных скилов нет: только Q, W, E, R, T, Y, U, I из движка.
// Вход стоит ENTRY_COST выносливости и списывается при каждом входе из лобби.

var WORLD_HP = 20000000;
  var WORLD_DEF = 300;
  var WORLD_DMG = 200;
  var BOSS_NAME = 'Снежная Королева';
  var ENTRY_COST = 10;
  var PARTICIPANT_PRIZE = 100;
  var WORLD_PRIZES = [5000, 4500, 4000, 3500, 3000, 2500, 2000, 1500, 1000, 500, 250, 250, 250, 250, 250, 250, 250, 250, 250, 250];
  var EVENT_DAY = 4;
  var WORLD_BOSS_BG = './assets/enemies/bg-world-boss.webp';

var fs = require('fs');
var path = require('path');
var WORLD_STATE_FILE = path.join(__dirname, '..', 'data', 'page18_world.json');
var worldBattles = {};
var worldState = { version:1, eventId:null, battle:null, ratings:{}, prizeGiven:{}, guildChats:{} };
var worldPlayerRatings = worldState.ratings;
var worldPrizeGiven = worldState.prizeGiven;
var worldGuildChats = worldState.guildChats;
var worldTimer = null;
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
function cycleFor(nowMs){
  var parts = lisbonParts(nowMs);
  var diff = (parts.weekday - EVENT_DAY + 7) % 7;
  var eventId = dateAddDays(parts.date, -diff);
  var eventActive = parts.weekday === EVENT_DAY;
  var prizeTime = !eventActive && !(parts.weekday === 5 && parts.hour < 1);
  return { eventId:eventId, eventActive:eventActive, prizeTime:prizeTime, parts:parts };
}
function countdownToNextEvent(nowMs, parts){
  var p = parts || lisbonParts(nowMs);
  var diff = (EVENT_DAY - p.weekday + 7) % 7;
  if(diff === 0) diff = 7;
  var target = lisbonMidnightMs(dateAddDays(p.date, diff));
  var ms = Math.max(0, target - nowMs);
  var totalMin = Math.ceil(ms / 60000);
  var d = Math.floor(totalMin / 1440);
  var h = Math.floor((totalMin % 1440) / 60);
  var min = totalMin % 60;
  return { ms:ms, text:(d > 0 ? d + 'д ' : '') + h + 'ч ' + min + 'м', hours:Math.floor(ms / 3600000), minutes:Math.floor((ms % 3600000) / 60000) };
}
function syncWorldRefs(){
  worldPlayerRatings = worldState.ratings;
  worldPrizeGiven = worldState.prizeGiven;
  worldGuildChats = worldState.guildChats;
}
function normalizeWorldBoss(battle){
  if(!battle) return battle;
  var maxHp = Number(battle.bossFighter ? battle.bossFighter.maxHp : battle.bossMaxHp);
  var hp = Number(battle.bossFighter ? battle.bossFighter.hp : battle.bossHp);
  if(!isFinite(maxHp) || maxHp <= 0) maxHp = WORLD_HP;
  if(!isFinite(hp)) hp = maxHp;
  hp = Math.max(0, Math.min(maxHp, hp));
  if(battle.bossKilled) hp = 0;
  if(maxHp !== WORLD_HP){
    hp = hp <= 0 ? 0 : Math.max(1, Math.round(hp / maxHp * WORLD_HP));
    maxHp = WORLD_HP;
  }
  battle.bossMaxHp = maxHp;
  battle.bossHp = hp;
  if(battle.bossFighter){ battle.bossFighter.maxHp = maxHp; battle.bossFighter.hp = hp; }
  if(hp <= 0) battle.bossKilled = true;
  return battle;
}
function saveWorldState(){
  try{
    var battle = normalizeWorldBoss(worldBattles['world'] || null);
    worldState.ratings = worldPlayerRatings;
    worldState.prizeGiven = worldPrizeGiven;
    worldState.guildChats = worldGuildChats;
    if(battle){
      var bossHp = battle.bossFighter ? battle.bossFighter.hp : battle.bossHp;
      var bossHpNum = Number(bossHp);
      if(!isFinite(bossHpNum)) bossHpNum = WORLD_HP;
      var bossMaxNum = Number(battle.bossFighter ? battle.bossFighter.maxHp : battle.bossMaxHp);
      if(!isFinite(bossMaxNum) || bossMaxNum <= 0) bossMaxNum = WORLD_HP;
      worldState.battle = {
        bossHp:Math.max(0, bossHpNum),
        bossMaxHp:bossMaxNum,
        bossKilled:!!battle.bossKilled || bossHpNum <= 0,
        log:Array.isArray(battle.log) ? battle.log.slice(-100) : [],
        globalChat:Array.isArray(battle.globalChat) ? battle.globalChat.slice(-100) : []
      };
    } else {
      worldState.battle = null;
    }
    fs.mkdirSync(path.dirname(WORLD_STATE_FILE), { recursive:true });
    var tmp = WORLD_STATE_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(worldState, null, 2), 'utf8');
    fs.renameSync(tmp, WORLD_STATE_FILE);
  }catch(e){ try{ console.error('page18 saveWorldState', e && e.message || e); }catch(e2){} }
}
function loadWorldState(){
  try{
    if(!fs.existsSync(WORLD_STATE_FILE)) return;
    var parsed = JSON.parse(fs.readFileSync(WORLD_STATE_FILE, 'utf8'));
    if(!parsed || typeof parsed !== 'object') return;
    worldState = {
      version:1,
      eventId:parsed.eventId || null,
      battle:parsed.battle || null,
      ratings:(parsed.ratings && typeof parsed.ratings === 'object') ? parsed.ratings : {},
      prizeGiven:(parsed.prizeGiven && typeof parsed.prizeGiven === 'object') ? parsed.prizeGiven : {},
      guildChats:(parsed.guildChats && typeof parsed.guildChats === 'object') ? parsed.guildChats : {}
    };
    syncWorldRefs();
    var b = worldState.battle;
    if(b && typeof b === 'object'){
      var bossMaxHp = Number(b.bossMaxHp);
      if(!isFinite(bossMaxHp) || bossMaxHp <= 0) bossMaxHp = WORLD_HP;
      var bossHp = Number(b.bossHp);
      if(!isFinite(bossHp)) bossHp = bossMaxHp;
      worldBattles['world'] = {
        players:{},
        boss:bossForWorld(),
        bossMaxHp:bossMaxHp,
        bossHp:Math.max(0, bossHp),
        bossName:'Снежная Королева',
        log:Array.isArray(b.log) ? b.log.slice(-100) : [],
        globalChat:Array.isArray(b.globalChat) ? b.globalChat.slice(-100) : [],
        bossFighter:null,
        floats:[],
        isActive:false,
        bossKilled:!!b.bossKilled || bossHp <= 0,
        lastActionAt:Date.now()
      };
      normalizeWorldBoss(worldBattles['world']);
    }
  }catch(e){
    try{ console.error('page18 loadWorldState', e && e.message || e); }catch(e2){}
    worldState = { version:1, eventId:null, battle:null, ratings:{}, prizeGiven:{}, guildChats:{} };
    syncWorldRefs();
    worldBattles = {};
  }
}
function ensureWorldCycle(nowMs){
  var cycle = cycleFor(nowMs || Date.now());
  if(worldState.eventId !== cycle.eventId){
    worldState = { version:1, eventId:cycle.eventId, battle:null, ratings:{}, prizeGiven:{}, guildChats:{} };
    syncWorldRefs();
    worldBattles = {};
    saveWorldState();
  } else if(!cycle.eventActive){
    var battle = worldBattles['world'];
    if(battle && (battle.isActive || Object.keys(battle.players || {}).length)){
      battle.players = {};
      battle.isActive = false;
      saveWorldState();
    }
  }
  return cycle;
}
loadWorldState();
function worldGuildKeyForUser(username, helpers){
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
function calcForActive(active, helpers, username){
  var pack = helpers.battleCalcForActive(username, active);
  return pack ? pack.calc : null;
}
function staminaForActive(active, helpers, username, calc){
  var stam = helpers.battleStaminaWithRegen(active, calc || calcForActive(active, helpers, username));
  return { value: stam.value, max: stam.max };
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
    if(def.potionType !== 'hp' && def.potionType !== 'mana') continue;
    var idx = -1;
    for(var j=0;j<out.length;j++){ if(out[j].id === id) idx = j; }
    if(idx >= 0){
      out[idx].count += 1;
    } else {
      out.push({ id:id, name:def.name, desc:def.desc, icon:def.icon, type:def.potionType === 'hp' ? 'HP' : 'MANA', amount:def.amount, heal:def.amount, count:1 });
    }
  }
  return out;
}
function bossForWorld(){
  return { name:'Снежная Королева', img:'./assets/enemies/bg-world-boss.webp', icon:'👹', hp:WORLD_HP, def:WORLD_DEF, dmg:WORLD_DMG };
}
function getOrCreateBattle(){
  var gKey = 'world';
  var existing = worldBattles[gKey];
  if(existing){
    normalizeWorldBoss(existing);
    if(!Array.isArray(existing.log)) existing.log = [];
    if(!Array.isArray(existing.globalChat)) existing.globalChat = [];
    return existing;
  }
  var b = {
    players: {},
    boss: bossForWorld(),
    bossMaxHp: WORLD_HP,
    bossHp: WORLD_HP,
    bossName: 'Снежная Королева',
    log: [],
    globalChat: [],
    bossFighter: null,
    floats: [],
    isActive: false,
    bossKilled: false,
    lastActionAt: Date.now()
  };
  worldBattles[gKey] = b;
  saveWorldState();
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
  var boss = bossName || 'Снежная Королева';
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

function ensureBossFighter(battle, helpers){
  normalizeWorldBoss(battle);
  var b = bossForWorld();
  if(!battle.bossFighter){
    var savedMax = Number(battle.bossMaxHp);
    if(!isFinite(savedMax) || savedMax <= 0) savedMax = b.hp;
    var savedHp = Number(battle.bossHp);
    if(!isFinite(savedHp)) savedHp = savedMax;
    if(battle.bossKilled) savedHp = 0;
    savedHp = Math.max(0, Math.min(savedMax, savedHp));
    var bf = helpers.battleMakeMobFighter({ hero:'boss', name:b.name, dmg:b.dmg, def:b.def, hp:savedHp });
    bf.maxHp = savedMax;
    bf.hp = savedHp;
    battle.bossFighter = bf;
    battle.boss = b;
    battle.bossMaxHp = savedMax;
    battle.bossHp = savedHp;
    battle.bossName = b.name;
    if(savedHp <= 0) battle.bossKilled = true;
  }
  helpers.battleEnsureCd(battle.bossFighter);
  return battle.bossFighter;
}
function ensurePlayerFighter(username, active, helpers){
  return helpers.battleMakePlayerFighter(username, active);
}
function statsFromObject(obj){
  var stats = { hits:0, totalDamage:0, entries:0, entriesToday:0, claimed:false };
  if(obj && typeof obj === 'object'){
    stats.hits = parseInt(obj.hits || 0) || 0;
    stats.totalDamage = parseInt(obj.totalDamage || 0) || 0;
    stats.entries = parseInt(obj.entries || 0) || 0;
    stats.entriesToday = parseInt(obj.entriesToday || 0) || 0;
    stats.claimed = !!obj.claimed;
  }
  return stats;
}
function getStatsForEvent(active, eventId){
  var wb = active && active.worldBoss;
  if(!wb || wb.eventId !== eventId) return statsFromObject(null);
  return statsFromObject(wb);
}
function freshPlayerWorld(eventId){
  return { eventId:eventId, hits:0, totalDamage:0, entries:0, entriesToday:0, claimed:false };
}
function ensurePlayerWorld(active, cycle){
  var wb = active.worldBoss;
  if(!wb || typeof wb !== 'object' || wb.eventId !== cycle.eventId){
    active.worldBoss = freshPlayerWorld(cycle.eventId);
    return true;
  }
  var changed = false;
  ['hits','totalDamage','entries','entriesToday'].forEach(function(k){
    var v = parseInt(wb[k] || 0) || 0;
    if(wb[k] !== v){ wb[k] = v; changed = true; }
  });
  if(typeof wb.claimed !== 'boolean'){ wb.claimed = !!wb.claimed; changed = true; }
  return changed;
}
function worldPlaceFor(username, active, eventId){
  var arr = worldRatingAll(username, active, eventId);
  for(var i=0;i<arr.length;i++){ if(arr[i].isMe) return arr[i]; }
  return null;
}
function worldPrizeForPlace(place){
  if(place >= 1 && place <= WORLD_PRIZES.length) return WORLD_PRIZES[place - 1];
  return 0;
}
function worldPrizeFor(active, username, eventId){
  var stats = getStatsForEvent(active, eventId);
  var battle = worldBattles['world'] || null;
  var killed = !!(battle && battle.bossKilled);
  var placeObj = worldPlaceFor(username, active, eventId);
  var place = placeObj ? placeObj.place : 99;
  if(stats.hits < 1) return { total:0, rating:0, participant:0, place:place, killed:killed };
  var ratingPrize = worldPrizeForPlace(place);
  if(ratingPrize > 0) return { total:ratingPrize, rating:ratingPrize, participant:0, place:place, killed:killed };
  return { total:PARTICIPANT_PRIZE, rating:0, participant:PARTICIPANT_PRIZE, place:place, killed:killed };
}
function checkpointForActive(active, eventId){
  var stats = getStatsForEvent(active, eventId);
  return { hits:stats.hits, hitsNeed:1, entries:stats.entriesToday, entriesNeed:0, done:(stats.hits >= 1), claimed:!!stats.claimed, damage:stats.totalDamage };
}
function canClaimFor(active, cycle, username){
  if(!cycle.prizeTime) return false;
  var stats = getStatsForEvent(active, cycle.eventId);
  if(stats.claimed || stats.hits < 1) return false;
  return worldPrizeFor(active, username, cycle.eventId).total > 0;
}
function worldRatingAll(currentUsername, currentActive, eventId){
  var map = {};
  Object.keys(worldPlayerRatings).forEach(function(un){
    var r = worldPlayerRatings[un] || {};
    map[un] = { heroName: r.heroName || un, username: un, damage: r.damage || 0, hits: r.hits || 0 };
  });
  if(currentUsername && currentActive){
    var st = getStatsForEvent(currentActive, eventId);
    if(!map[currentUsername]) map[currentUsername] = { heroName: currentActive.name || currentUsername, username: currentUsername, damage: st.totalDamage || 0, hits: st.hits || 0 };
    else { map[currentUsername].damage = st.totalDamage || 0; map[currentUsername].hits = st.hits || 0; map[currentUsername].heroName = currentActive.name || map[currentUsername].heroName; }
  }
  var arr = [];
  Object.keys(map).forEach(function(un){
    var r = map[un];
    if((r.damage || 0) <= 0 && (r.hits || 0) <= 0) return;
    arr.push({ heroName: r.heroName || un, username: un, damage: r.damage || 0, hits: r.hits || 0 });
  });
  arr.sort(function(a,b){ return (b.damage || 0) - (a.damage || 0); });
  var place = 0; var prevDamage = null;
  for(var i=0;i<arr.length;i++){
    if(prevDamage === null || arr[i].damage !== prevDamage){ place = i + 1; prevDamage = arr[i].damage; }
    arr[i].place = place;
    arr[i].prize = worldPrizeForPlace(place) || PARTICIPANT_PRIZE;
    arr[i].isMe = (arr[i].username === currentUsername);
  }
  return arr;
}
function updateWorldRating(username, heroName, deltaDamage, deltaHits){
  var cur = worldPlayerRatings[username] || { heroName: heroName || username, damage: 0, hits: 0 };
  cur.heroName = heroName || cur.heroName || username;
  cur.damage = (cur.damage || 0) + (deltaDamage || 0);
  cur.hits = (cur.hits || 0) + (deltaHits || 0);
  worldPlayerRatings[username] = cur;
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
function buildStateForUser(username, helpers, active, cycle, allowBossCreate){
  if(allowBossCreate === undefined) allowBossCreate = true;
  var battle = normalizeWorldBoss(worldBattles['world'] || null);
  var hero = heroView(active, helpers, username);
  var isInBattle = false;
  var fighter = null;
  var bossFighter = null;
  var stats = getStatsForEvent(active, cycle.eventId);
  var skills = [];
  var bossOut = null;
  var players = [];
  var log = [];
  var chats = { globalChat: [], guildChat: [] };
  var recentFloats = [];
  var bossKilled = !!(battle && battle.bossKilled);
  if(battle){
    if(!Array.isArray(battle.log)) battle.log = [];
    if(!Array.isArray(battle.globalChat)) battle.globalChat = [];
    var gk = worldGuildKeyForUser(username, helpers);
    var gChat = worldGuildChats[gk] || [];
    log = cleanStoredLog(battle.log.slice(-50), battle.bossName || (battle.boss && battle.boss.name) || 'Снежная Королева');
    recentFloats = [];
    try{ var nowMs = Date.now(); if(Array.isArray(battle.floats)){ for(var fi=0;fi<battle.floats.length;fi++){ var ff = battle.floats[fi]; if(ff && ff.target === 'boss' && ff.at && (nowMs - ff.at <= 3000)) recentFloats.push(ff); } } }catch(e){}
    chats = { globalChat: battle.globalChat.slice(-50), guildChat: gChat.slice(-50) };
    Object.keys(battle.players).forEach(function(un){
      var r = battle.players[un];
      if(!r || !r.fighter) return;
      players.push({ name: r.name || un, username: un, img: r.img || '', isMe: (un === username), hp: r.fighter.hp, maxHp: r.fighter.maxHp, hpPct: r.fighter.maxHp ? Math.round(r.fighter.hp / r.fighter.maxHp * 100) : 0, mana: r.fighter.mana, maxMana: r.fighter.maxMana, manaPct: r.fighter.maxMana ? Math.round(r.fighter.mana / r.fighter.maxMana * 100) : 0 });
    });
    var row = cycle.eventActive ? battle.players[username] : null;
    if(row && row.fighter && !bossKilled){
      isInBattle = true;
      fighter = row.fighter;
      bossFighter = battle.bossFighter || (allowBossCreate ? ensureBossFighter(battle, helpers) : null);
      skills = helpers.battleGetHeroSkills(hero.heroId, fighter);
      bossOut = { name: battle.bossName || (battle.boss && battle.boss.name) || 'Снежная Королева', img: (battle.boss && battle.boss.img) || './assets/enemies/bg-world-boss.webp', icon:'👹', hp: bossFighter ? bossFighter.hp : battle.bossHp, maxHp: bossFighter ? bossFighter.maxHp : battle.bossMaxHp, hpPct: bossFighter ? Math.round(bossFighter.hp / Math.max(1, bossFighter.maxHp) * 100) : 0, bg: WORLD_BOSS_BG };
    } else {
      bossFighter = battle.bossFighter || (allowBossCreate ? ensureBossFighter(battle, helpers) : null);
      skills = helpers.battleGetHeroSkills(hero.heroId, null, { disabled:true });
      var bhp = bossKilled ? 0 : (bossFighter ? bossFighter.hp : battle.bossHp);
      var bmax = bossFighter ? bossFighter.maxHp : battle.bossMaxHp;
      bossOut = { name: battle.bossName || (battle.boss && battle.boss.name) || 'Снежная Королева', img: (battle.boss && battle.boss.img) || './assets/enemies/bg-world-boss.webp', icon:'👹', hp: bhp, maxHp: bmax, hpPct: bmax ? Math.round(bhp / Math.max(1, bmax) * 100) : 0, bg: WORLD_BOSS_BG };
    }
  } else {
    skills = helpers.battleGetHeroSkills(hero.heroId, null, { disabled:true });
    bossOut = { name:'Снежная Королева', img:'./assets/enemies/bg-world-boss.webp', icon:'👹', hp:WORLD_HP, maxHp:WORLD_HP, hpPct:100, bg:WORLD_BOSS_BG };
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
  var rating = worldRatingAll(username, active, cycle.eventId);
  var countdown = countdownToNextEvent(Date.now(), cycle.parts);
  var checkpoint = checkpointForActive(active, cycle.eventId);
  var eventActive = cycle.eventActive;
  var stamina = staminaForActive(active, helpers, username);
  var canClaim = canClaimFor(active, cycle, username);
  var prizeInfo = worldPrizeFor(active, username, cycle.eventId);
  var myPlace = null;
  for(var mi=0; mi<rating.length; mi++){ if(rating[mi].isMe) myPlace = rating[mi].place; }
  return {
    view: isInBattle ? 'battle' : 'lobby',
    inBattle: isInBattle,
    playersInBattleCount: (eventActive && !bossKilled) ? players.length : 0,
    gold: parseInt(active.gold || 0) || 0,
    hero: heroOut,
    boss: bossOut,
    bossKilled: bossKilled,
    players: players,
    potions: potions,
    log: log,
    chats: chats,
    rating: rating,
    checkpoint: checkpoint,
    entryCost: ENTRY_COST,
    stamina: stamina.value,
    maxStamina: stamina.max,
    eventId: cycle.eventId,
    eventActive: eventActive,
    prizeTime: cycle.prizeTime,
    canClaim: canClaim,
    claimed: !!stats.claimed,
    prize: prizeInfo,
    myPlace: myPlace,
    countdown: { text: countdown.text, ms: countdown.ms, hours: countdown.hours, minutes: countdown.minutes },
    floats: recentFloats
  };
}


function registerPage18(app, helpers){
  ensureWorldCycle(Date.now());
  if(!worldTimer){
    worldTimer = setInterval(function(){ try{ ensureWorldCycle(Date.now()); }catch(e){} }, 5000);
    if(worldTimer.unref) worldTimer.unref();
  }
  app.get('/api/page18', function(req, res){
    try{
      var username = (req.query && (req.query.user || req.query.username)) || 'guest';
      if(helpers.checkToken && !helpers.checkToken(username, req.query && req.query.token)) return res.json({ ok:false, error:'Нет доступа' });
      var loaded = loadActive(username, helpers);
      if(loaded.error) return res.json({ ok:false, error: loaded.error });
      var userData = loaded.userData;
      var active = loaded.active;
      var cycle = ensureWorldCycle(Date.now());
      var eventId = cycle.eventId;
      if(ensurePlayerWorld(active, cycle)) saveUser(username, helpers, userData);
      var out = buildStateForUser(username, helpers, active, cycle, false);
      out.ok = true;
      return res.json(out);
    }catch(e){
      return res.json({ ok:false, error:String(e && e.message || e) });
    }
  });
  app.post('/api/page18/enter', function(req, res){
    try{
      var body = req.body || {};
      var username = body.user || body.username || req.query.user || req.query.username || 'guest';
      if(helpers.checkToken && !helpers.checkToken(username, body.token || (req.query && req.query.token))) return res.json({ ok:false, error:'Нет доступа' });
      var loaded = loadActive(username, helpers);
      if(loaded.error) return res.json({ ok:false, error: loaded.error });
      var userData = loaded.userData;
      var active = loaded.active;
      var cycle = ensureWorldCycle(Date.now());
      var eventId = cycle.eventId;
      if(ensurePlayerWorld(active, cycle)) saveUser(username, helpers, userData);
      if(!cycle.eventActive) return res.json({ ok:false, error:'Мировой босс по четвергам по Лиссабону' });
      var battle = getOrCreateBattle();
      if(battle.bossKilled) return res.json({ ok:false, error:'Снежная Королева уже убита' });
      if(battle.players[username] && battle.players[username].fighter && battle.players[username].fighter.hp > 0){
        var out0 = buildStateForUser(username, helpers, active, cycle);
        out0.ok = true;
        return res.json(out0);
      }
      var calc = calcForActive(active, helpers, username);
      var stam = staminaForActive(active, helpers, username, calc);
      if(stam.value < ENTRY_COST){
        var outStam = buildStateForUser(username, helpers, active, cycle);
        outStam.ok = false;
        outStam.error = 'Не хватает выносливости: нужно ' + ENTRY_COST + ', у тебя ' + stam.value;
        return res.json(outStam);
      }
      applyRegenToActive(active, calc, helpers);
      var curHp = parseInt(active.hp_current);
      var maxHp = calc.cur.HP;
      if(isNaN(curHp)) curHp = maxHp;
      if(curHp < 1) curHp = 1;
      active.hp_current = curHp;
      var heroView0 = heroView(active, helpers, username);
      var fighter = ensurePlayerFighter(username, active, helpers);
      if(fighter.hp < 1) fighter.hp = 1;
      var skillInfos = null;
      skillInfos = helpers.battleGetSkillInfos(heroView0.heroId || active.hero || active.heroId || '');
      ensureBossFighter(battle, helpers);
      active.stamina = stam.value - ENTRY_COST;
      active.lastStaminaUpdate = Date.now();
      if(!active.worldBoss) active.worldBoss = freshPlayerWorld(eventId);
      active.worldBoss.eventId = eventId;
      active.worldBoss.entries = (parseInt(active.worldBoss.entries || 0) || 0) + 1;
      active.worldBoss.entriesToday = (parseInt(active.worldBoss.entriesToday || 0) || 0) + 1;
      active.worldBoss.lastEntry = Date.now();
      battle.players[username] = { name: active.name || username, img: heroView0.img, fighter: fighter, skillInfos: skillInfos, joinedAt: Date.now() };
      battle.isActive = true;
      if(!Array.isArray(battle.log)) battle.log = [];
      battle.log.push({ hero_name:'СИСТЕМА', message: (active.name || username) + ' вошел в бой с Снежной Королевой', time: Date.now() });
      saveUser(username, helpers, userData);
      saveWorldState();
      var out = buildStateForUser(username, helpers, active, cycle);
      out.ok = true;
      return res.json(out);
    }catch(e){
      return res.json({ ok:false, error:String(e && e.message || e) });
    }
  });
  app.post('/api/page18/attack', function(req, res){
    try{
      var body = req.body || {};
      var username = body.user || body.username || req.query.user || req.query.username || 'guest';
      if(helpers.checkToken && !helpers.checkToken(username, body.token || (req.query && req.query.token))) return res.json({ ok:false, error:'Нет доступа' });
      var loaded = loadActive(username, helpers);
      if(loaded.error) return res.json({ ok:false, error: loaded.error });
      var userData = loaded.userData;
      var active = loaded.active;
      var cycle = ensureWorldCycle(Date.now());
      var eventId = cycle.eventId;
      if(ensurePlayerWorld(active, cycle)) saveUser(username, helpers, userData);
      if(!cycle.eventActive) return res.json({ ok:false, error:'Мировой босс по четвергам по Лиссабону' });
      var battle = worldBattles['world'];
      if(battle && battle.bossKilled) return res.json({ ok:false, error:'Снежная Королева уже убита' });
      if(!battle || !battle.players[username] || !battle.players[username].fighter){
        return res.json({ ok:false, error:'Ты не в бою. Нажми вход.' });
      }
      var row = battle.players[username];
      var fighter = row.fighter;
      helpers.battleEnsureCd(fighter);
      var bossFighter = ensureBossFighter(battle, helpers);
      bossFighter.stunTurns = 0;
      if(fighter.hp <= 0){
        return res.json({ ok:false, error:'Нет здоровья. Подожди восстановления.' });
      }
      var key = body.skill !== undefined ? body.skill : body.action;
      if(['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I'].indexOf(key) === -1){
        return res.json({ ok:false, error:'Нет такого действия: нужна буква Q, W, E, R, T, Y, U или I' });
      }
      var skillInfos = row.skillInfos || null;
      if(!skillInfos){
        skillInfos = helpers.battleGetSkillInfos(heroView(active, helpers, username).heroId || active.hero || active.heroId || '');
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
        if(key === 'Y' && fighter.medkitUsed){
          return res.json({ ok:false, error:'Аптечка уже использована в этом бою' });
        }
      }
      if(!battleEngine || !battleEngine.executeSkill || !battleEngine.beginFighterTurn || !battleEngine.tickRoundTimers){
        return res.json({ ok:false, error:'Нет движка боя' });
      }
      var bossHp0 = bossFighter.hp;
      var heroHp0 = fighter.hp;
      var allFloats = [];
      var hitsDelta = 1;
      var battleLog = { mode:'world-boss', player: fighter, enemy: bossFighter, turn: 1, log: [] };
      function bossKilled(message){
        var totalBossDamage = Math.max(0, bossHp0 - Math.max(0, bossFighter.hp));
        battle.bossKilled = true;
        bossFighter.hp = 0;
        battle.bossHp = 0;
        if(!Array.isArray(battle.log)) battle.log = [];
        appendCleanedLog(battle, battleLog.log, bossFighter.name);
        battle.log.push({ hero_name:'СИСТЕМА', message:message, time: Date.now() });
        if(!active.worldBoss) active.worldBoss = freshPlayerWorld(eventId); active.worldBoss.eventId = eventId;
        active.worldBoss.hits = (parseInt(active.worldBoss.hits || 0) || 0) + hitsDelta;
        active.worldBoss.totalDamage = (parseInt(active.worldBoss.totalDamage || 0) || 0) + totalBossDamage;
        updateWorldRating(username, active.name || username, totalBossDamage, hitsDelta);
        active.hp_current = Math.max(0, fighter.hp);
        active.mana_current = Math.max(0, fighter.mana);
        active.lastHPUpdate = Date.now(); active.lastMANAUpdate = Date.now();
        fighter.turnBegun = false;
        battle.floats = allFloats.slice();
        saveUser(username, helpers, userData);
        saveWorldState();
        var outWin = buildStateForUser(username, helpers, active, cycle);
        outWin.ok = true; outWin.floats = allFloats;
        return outWin;
      }
      function heroDied(){
        fighter.hp = 1;
        delete battle.players[username];
        active.hp_current = 1;
        active.mana_current = Math.max(0, fighter.mana);
        active.lastHPUpdate = Date.now(); active.lastMANAUpdate = Date.now();
        if(!active.worldBoss) active.worldBoss = freshPlayerWorld(eventId); active.worldBoss.eventId = eventId;
        active.worldBoss.hits = (parseInt(active.worldBoss.hits || 0) || 0) + hitsDelta;
        var dmgOnDeath = Math.max(0, bossHp0 - Math.max(0, bossFighter.hp));
        active.worldBoss.totalDamage = (parseInt(active.worldBoss.totalDamage || 0) || 0) + dmgOnDeath;
        updateWorldRating(username, active.name || username, dmgOnDeath, hitsDelta);
        if(!Array.isArray(battle.log)) battle.log = [];
        appendCleanedLog(battle, battleLog.log, bossFighter.name);
        battle.log.push({ hero_name:'СИСТЕМА', message:(active.name || username) + ' пал в бою', time: Date.now() });
        battle.floats = allFloats.slice();
        saveUser(username, helpers, userData);
        saveWorldState();
        var outDie = buildStateForUser(username, helpers, active, cycle);
        outDie.ok = true; outDie.floats = allFloats;
        return outDie;
      }
      function skillFailed(error){
        var beginDamage = Math.max(0, bossHp0 - Math.max(0, bossFighter.hp));
        if(beginDamage > 0){
          if(!active.worldBoss) active.worldBoss = freshPlayerWorld(eventId); active.worldBoss.eventId = eventId;
          active.worldBoss.hits = (parseInt(active.worldBoss.hits || 0) || 0) + hitsDelta;
          active.worldBoss.totalDamage = (parseInt(active.worldBoss.totalDamage || 0) || 0) + beginDamage;
          updateWorldRating(username, active.name || username, beginDamage, hitsDelta);
        }
        active.hp_current = Math.max(0, fighter.hp);
        active.mana_current = Math.max(0, fighter.mana);
        active.lastHPUpdate = Date.now(); active.lastMANAUpdate = Date.now();
        appendCleanedLog(battle, battleLog.log, bossFighter.name);
        battle.floats = allFloats.slice();
        saveUser(username, helpers, userData);
        saveWorldState();
        var outErr = buildStateForUser(username, helpers, active, cycle);
        outErr.ok = false; outErr.error = error || 'Скилл не сработал'; outErr.floats = allFloats;
        return outErr;
      }
      battleEngine.beginFighterTurn(battleLog, fighter, [bossFighter]);
      allFloats = allFloats.concat(floatsForPhase('hero', heroHp0, fighter.hp, bossHp0, bossFighter.hp, fighter.name, bossFighter.name, battleLog.log, []));
      if(bossFighter.hp <= 0){
        return res.json(bossKilled('Снежная Королева убита!'));
      }
      if(fighter.hp <= 0){
        return res.json(heroDied());
      }
      var bossHpAfterBegin = bossFighter.hp;
      var heroHpAfterBegin = fighter.hp;
      var logLenAfterBegin = battleLog.log.length;
      var resHero = battleEngine.executeSkill(battleLog, fighter, bossFighter, key, skillInfos);
      if(!resHero || !resHero.ok){
        return res.json(skillFailed((resHero && resHero.error) || 'Скилл не сработал'));
      }
      allFloats = allFloats.concat(floatsForPhase('hero', heroHpAfterBegin, fighter.hp, bossHpAfterBegin, bossFighter.hp, fighter.name, bossFighter.name, battleLog.log.slice(logLenAfterBegin), []));
      if(bossFighter.hp <= 0){
        return res.json(bossKilled('Снежная Королева убита!'));
      }
      if(fighter.hp <= 0){
        return res.json(heroDied());
      }
      var heroHp1 = fighter.hp;
      var bossHp1 = bossFighter.hp;
      var logLenBeforeBoss = battleLog.log.length;
      bossFighter.stunTurns = 0;
      var bossLog2 = { mode:'world-boss', player: bossFighter, enemy: fighter, turn: 1, log: [] };
      battleEngine.beginFighterTurn(bossLog2, bossFighter, [fighter]);
      if(fighter.hp > 0 && bossFighter.hp > 0){
        battleEngine.executeSkill(bossLog2, bossFighter, fighter, 'Q', null);
      }
      battleLog.log = battleLog.log.concat(bossLog2.log);
      allFloats = allFloats.concat(floatsForPhase('enemy', heroHp1, fighter.hp, bossHp1, bossFighter.hp, fighter.name, bossFighter.name, battleLog.log.slice(logLenBeforeBoss), []));
      if(bossFighter.hp <= 0){
        return res.json(bossKilled('Снежная Королева убита!'));
      }
      if(fighter.hp <= 0){
        return res.json(heroDied());
      }
      var heroHp2 = fighter.hp;
      var bossHp2 = bossFighter.hp;
      var logLenBeforeTick = battleLog.log.length;
      var endBattle = { mode:'world-boss', player: fighter, enemy: bossFighter, turn: 1, log: battleLog.log, isOver: false };
      battleEngine.tickRoundTimers(endBattle);
      allFloats = allFloats.concat(floatsForPhase('end', heroHp2, fighter.hp, bossHp2, bossFighter.hp, fighter.name, bossFighter.name, battleLog.log.slice(logLenBeforeTick), []));
      bossFighter.stunTurns = 0;
      if(bossFighter.hp <= 0){
        return res.json(bossKilled('Снежная Королева убита в конце раунда!'));
      }
      if(fighter.hp <= 0){
        return res.json(heroDied());
      }
      var totalDmg = Math.max(0, bossHp0 - Math.max(0, bossFighter.hp));
      if(!active.worldBoss) active.worldBoss = freshPlayerWorld(eventId); active.worldBoss.eventId = eventId;
      active.worldBoss.hits = (parseInt(active.worldBoss.hits || 0) || 0) + hitsDelta;
      active.worldBoss.totalDamage = (parseInt(active.worldBoss.totalDamage || 0) || 0) + totalDmg;
      updateWorldRating(username, active.name || username, totalDmg, hitsDelta);
      active.hp_current = Math.max(0, fighter.hp);
      active.mana_current = Math.max(0, fighter.mana);
      active.lastHPUpdate = Date.now(); active.lastMANAUpdate = Date.now();
      appendCleanedLog(battle, battleLog.log, bossFighter.name);
      battle.floats = allFloats.slice();
      saveUser(username, helpers, userData);
      saveWorldState();
      var out = buildStateForUser(username, helpers, active, cycle);
      out.ok = true; out.floats = allFloats;
      return res.json(out);
    }catch(e){
      return res.json({ ok:false, error:String(e && e.message || e) });
    }
  });
  app.post('/api/page18/use-potion', function(req, res){
    try{
      var body = req.body || {};
      var username = body.user || body.username || req.query.user || req.query.username || 'guest';
      if(helpers.checkToken && !helpers.checkToken(username, body.token || (req.query && req.query.token))) return res.json({ ok:false, error:'Нет доступа' });
      var loaded = loadActive(username, helpers);
      if(loaded.error) return res.json({ ok:false, error: loaded.error });
      var userData = loaded.userData;
      var active = loaded.active;
      var cycle = ensureWorldCycle(Date.now());
      if(ensurePlayerWorld(active, cycle)) saveUser(username, helpers, userData);
      var potionId = body.potionId || body.id || body.potion || '';
      if(!potionId || !POTION_DEFS[potionId]) return res.json({ ok:false, error:'Нет такого зелья' });
      var def = POTION_DEFS[potionId];
      if(def.potionType !== 'hp' && def.potionType !== 'mana') return res.json({ ok:false, error:'Это зелье в бою не пьется' });
      var invField = Array.isArray(active.inventory) ? 'inventory' : (Array.isArray(active.items) ? 'items' : 'inventory');
      var inv = Array.isArray(active[invField]) ? active[invField] : [];
      var idxInInv = -1;
      for(var i=0;i<inv.length;i++){ if(invId(inv[i]) === potionId){ idxInInv = i; break; } }
      if(idxInInv < 0) return res.json({ ok:false, error:'Зелья нет в инвентаре' });
      var battle = worldBattles['world'];
      var fighter = (battle && battle.players[username] && battle.players[username].fighter) ? battle.players[username].fighter : null;
      var calc0 = null;
      var curVal = 0;
      var maxVal = 0;
      if(fighter){
        if(fighter.hp <= 0) return res.json({ ok:false, error:'Нет здоровья. Подожди восстановления.' });
        curVal = def.potionType === 'hp' ? fighter.hp : fighter.mana;
        maxVal = def.potionType === 'hp' ? fighter.maxHp : fighter.maxMana;
      } else {
        calc0 = calcForActive(active, helpers, username);
        maxVal = def.potionType === 'hp' ? calc0.cur.HP : calc0.cur.MANA;
        curVal = parseInt(def.potionType === 'hp' ? active.hp_current : active.mana_current);
        if(isNaN(curVal)) curVal = maxVal;
      }
      if(curVal >= maxVal) return res.json({ ok:false, error: def.potionType === 'hp' ? 'HP уже полное, зелье не потрачено' : 'Мана уже полная, зелье не потрачено' });
      inv.splice(idxInInv, 1);
      active[invField] = inv;
      if(fighter){
        if(def.potionType === 'hp') fighter.hp = Math.min(fighter.maxHp, fighter.hp + def.amount);
        else fighter.mana = Math.min(fighter.maxMana, fighter.mana + def.amount);
        active.hp_current = Math.max(0, fighter.hp);
        active.mana_current = Math.max(0, fighter.mana);
      } else {
        if(def.potionType === 'hp') active.hp_current = Math.min(maxVal, Math.max(1, curVal) + def.amount);
        else active.mana_current = Math.min(maxVal, curVal + def.amount);
      }
      active.lastHPUpdate = Date.now(); active.lastMANAUpdate = Date.now();
      saveUser(username, helpers, userData);
      var out = buildStateForUser(username, helpers, active, cycle);
      out.ok = true; out.floats = [];
      return res.json(out);
    }catch(e){
      return res.json({ ok:false, error:String(e && e.message || e) });
    }
  });
  app.post('/api/page18/chat', function(req, res){
    try{
      var body = req.body || {};
      var username = body.user || body.username || req.query.user || req.query.username || 'guest';
      if(helpers.checkToken && !helpers.checkToken(username, body.token || (req.query && req.query.token))) return res.json({ ok:false, error:'Нет доступа' });
      var loaded = loadActive(username, helpers);
      if(loaded.error) return res.json({ ok:false, error: loaded.error });
      var userData = loaded.userData;
      var active = loaded.active;
      var text = String(body.text || body.message || '').trim();
      if(!text) return res.json({ ok:false, error:'Пустое сообщение' });
      if(text.length > 200) text = text.slice(0, 200);
      var cycle = ensureWorldCycle(Date.now());
      var eventId = cycle.eventId;
      if(ensurePlayerWorld(active, cycle)) saveUser(username, helpers, userData);
      var battle = getOrCreateBattle();
      var tab = body.tab || 'guildChat';
      if(tab !== 'globalChat' && tab !== 'guildChat') return res.json({ ok:false, error:'Нет такого чата' });
      var entry = { hero_name: active.name || username, message: text, time: Date.now() };
      if(tab === 'globalChat'){
        if(!Array.isArray(battle.globalChat)) battle.globalChat = [];
        battle.globalChat.push(entry);
        if(battle.globalChat.length > 100) battle.globalChat = battle.globalChat.slice(-100);
            } else {
        var gkChat = worldGuildKeyForUser(username, helpers);
        if(!Array.isArray(worldGuildChats[gkChat])) worldGuildChats[gkChat] = [];
        worldGuildChats[gkChat].push(entry);
        if(worldGuildChats[gkChat].length > 100) worldGuildChats[gkChat] = worldGuildChats[gkChat].slice(-100);
      }
      saveWorldState();
      var out = buildStateForUser(username, helpers, active, cycle);
      out.ok = true;
      return res.json(out);
    }catch(e){
      return res.json({ ok:false, error:String(e && e.message || e) });
    }
  });
  app.post('/api/page18/leave', function(req, res){
    try{
      var body = req.body || {};
      var username = body.user || body.username || req.query.user || req.query.username || 'guest';
      if(helpers.checkToken && !helpers.checkToken(username, body.token || (req.query && req.query.token))) return res.json({ ok:false, error:'Нет доступа' });
      var loaded = loadActive(username, helpers);
      if(loaded.error) return res.json({ ok:false, error: loaded.error });
      var userData = loaded.userData;
      var active = loaded.active;
      var cycle = ensureWorldCycle(Date.now());
      var eventId = cycle.eventId;
      if(ensurePlayerWorld(active, cycle)) saveUser(username, helpers, userData);
      var battle = worldBattles['world'];
      if(battle && battle.players[username]){
        var f = battle.players[username].fighter;
        if(f){
          active.hp_current = Math.max(0, f.hp);
          active.mana_current = Math.max(0, f.mana);
          active.lastHPUpdate = Date.now(); active.lastMANAUpdate = Date.now();
        }
        delete battle.players[username];
        if(!Array.isArray(battle.log)) battle.log = [];
        battle.log.push({ hero_name:'СИСТЕМА', message:(active.name || username) + ' покинул бой', time: Date.now() });
        saveUser(username, helpers, userData);
        saveWorldState();
      }
      var outLeave = buildStateForUser(username, helpers, active, cycle);
      outLeave.ok = true; outLeave.floats = [];
      return res.json(outLeave);
    }catch(e){
      return res.json({ ok:false, error:String(e && e.message || e) });
    }
  });
  app.post('/api/page18/claim', function(req, res){
    try{
      var body = req.body || {};
      var username = body.user || body.username || req.query.user || req.query.username || 'guest';
      if(helpers.checkToken && !helpers.checkToken(username, body.token || (req.query && req.query.token))) return res.json({ ok:false, error:'Нет доступа' });
      var loaded = loadActive(username, helpers);
      if(loaded.error) return res.json({ ok:false, error: loaded.error });
      var userData = loaded.userData;
      var active = loaded.active;
      var cycle = ensureWorldCycle(Date.now());
      var eventId = cycle.eventId;
      if(ensurePlayerWorld(active, cycle)) saveUser(username, helpers, userData);
      var stats = getStatsForEvent(active, eventId);
      if(stats.claimed) return res.json({ ok:false, error:'Награда уже забрана' });
      if(stats.hits < 1) return res.json({ ok:false, error:'Нет награды: нужен хотя бы один удар по Снежной Королеве в четверг' });
      if(!cycle.prizeTime) return res.json({ ok:false, error:'Награда с пятницы 01:00 по Лиссабону' });
      if(!canClaimFor(active, cycle, username)){
        return res.json({ ok:false, error:'Награда с пятницы 01:00 по Лиссабону' });
      }
      var prizeInfo = worldPrizeFor(active, username, eventId);
      var total = prizeInfo.total || 0;
      if(total <= 0) return res.json({ ok:false, error:'Нет награды' });
      if(!active.worldBoss) active.worldBoss = freshPlayerWorld(eventId);
      active.worldBoss.eventId = eventId;
      active.worldBoss.claimed = true;
      active.gold = (parseInt(active.gold || 0) || 0) + total;
      worldPrizeGiven[username] = { heroName: active.name || username, prize: total, place: prizeInfo.place, at: Date.now() };
      saveUser(username, helpers, userData);
      saveWorldState();
      var out = buildStateForUser(username, helpers, active, cycle);
      out.ok = true; out.floats = []; out.prizeClaimedAmount = total;
      return res.json(out);
    }catch(e){
      return res.json({ ok:false, error:String(e && e.message || e) });
    }
  });
}

if(typeof module !== 'undefined' && module.exports){
  module.exports = registerPage18;
  module.exports.registerPage18 = registerPage18;
  module.exports.page18 = registerPage18;
  module.exports.POTION_DEFS = POTION_DEFS;
}

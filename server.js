// ВОЛАНД - СЕРВЕР
// Один мозг на сервере. Страницы только показывают и шлют действия.
// Хранит пользователей, сейвы, гильдии, пвп-лобби и бои.
// День входа считает только центр, при каждом сохранении. Страницы сами дни не считают.
// Статы героя, боец, скиллы, реген HP и маны считает только центр, в хелперах battleCalcForActive,
// battleGetHeroCalc, battleMakePlayerFighter, battleGetHeroSkills, battleApplyRegen, battleHeroView.
// Страницы сами статы не считают и предметы сами не подключают: они берут готовое из центра.
// Каталог предметов подключает только центр, один раз. В бой 8-й страницы предметы передаёт центр.
// Страница 12 мастерская тоже на сервере, страница только показывает и шлет номер предмета.
// Страница 15 события тоже на сервере, страница только показывает расписание и шлет номер события.
// Страница 16 башня тоже на сервере, страница только показывает вестибюль и бой и шлет действие.
// Страница 19 карта мира тоже на сервере. Список всех гильдий для выплат золота за штаты даёт только центр, хелпер battleGetGuilds.
// Внешний вид не меняем, меняем только то, кто считает.

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const battleEngine = require('./server/battle.js');
const itemsModule = require('./server/items.js');
const VOLAND_ITEMS = itemsModule.VOLAND_ITEMS || [];
const page4 = require('./server/page4.js');
const heroesModule = require('./server/heroes.js');
const page3 = require('./server/page3.js');
const page5 = require('./server/page5.js');
const page6 = require('./server/page6.js');
const page7 = require('./server/page7.js');
const page9 = require('./server/page9.js');
const page10 = require('./server/page10.js');
const page11 = require('./server/page11.js');
const page12 = require('./server/page12.js');
const page13 = require('./server/page13.js');
const page14 = require('./server/page14.js');
const page15 = require('./server/page15.js');
const page16 = require('./server/page16.js');
const page17 = require('./server/page17.js');
const page18 = require('./server/page18.js');
const page19 = require('./server/page19.js');
const page20 = require('./server/page20.js');
const censor = require('./server/censor.js');
const progress = require('./server/progress.js');

const app = express();
app.use(cors());
app.use(express.json({limit: '10mb'}));

function isHeroNameTaken(wanted, excludeUsername){
  try{
    const norm = censor.normalizeWord(wanted || '');
    if(!norm) return false;
    const usersFile = path.join(__dirname, 'data', 'users.json');
    let users = {};
    try{ if(fs.existsSync(usersFile)) users = JSON.parse(fs.readFileSync(usersFile, 'utf8') || '{}'); }catch(e){}
    for(const u of Object.keys(users)){
      if(u === excludeUsername) continue;
      const ud = battleGetUserData(u);
      if(!ud) continue;
      const data = ud.data || ud;
      const saves = data.saves || data.voland_saves || [];
      for(const s of saves){
        if(s && s.name && censor.normalizeWord(s.name) === norm) return true;
      }
    }
  }catch(e){}
  return false;
}
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, {recursive: true});

const USERS_FILE = path.join(DATA_DIR, 'users.json');
const GUILDS_FILE = path.join(DATA_DIR, 'guilds.json');

function readJson(file, defVal){
  try{
    if(!fs.existsSync(file)) return defVal;
    const raw = fs.readFileSync(file, 'utf8');
    if(!raw) return defVal;
    return JSON.parse(raw);
  }catch(e){ return defVal; }
}
function writeJson(file, obj){
  try{
    fs.writeFileSync(file, JSON.stringify(obj, null, 2));
    return true;
  }catch(e){ console.error('Ошибка записи', file, e); return false; }
}
function loadUsers(){ return readJson(USERS_FILE, {}); }
function saveUsers(u){ return writeJson(USERS_FILE, u); }
function loadGuilds(){ return readJson(GUILDS_FILE, {}); }
function saveGuilds(g){ return writeJson(GUILDS_FILE, g); }

function userDataPath(username){
  const safe = String(username).replace(/[^a-zA-Z0-9_\-]/g, '_');
  return path.join(DATA_DIR, safe + '.json');
}
function battleGetUserData(username){
  if(!username) return null;
  const p = userDataPath(username);
  try{
    if(!fs.existsSync(p)) return null;
    const raw = fs.readFileSync(p, 'utf8');
    if(!raw) return null;
    return JSON.parse(raw);
  }catch(e){ return null; }
}
// Отметка дня входа через центр для всех сохранений в файле пользователя.
// Вызывается при каждом сохранении, поэтому любое действие на любой странице проверяет день.
// Если сегодня уже есть в списке, центр ничего не добавляет, плюс 0.
// Если сегодня нет в списке, центр добавляет его, плюс 1 день.
function noteDayForUserData(userData){
  try{
    if(!userData || typeof userData !== 'object') return;
    const holder = userData.data || userData;
    if(!holder || typeof holder !== 'object') return;
    if(Array.isArray(holder.saves)){
      for(const s of holder.saves){
        if(s && typeof s === 'object') progress.noteLoginDay(s);
      }
      return;
    }
    if(holder.hero || holder.name){
      progress.noteLoginDay(holder);
    }
  }catch(e){}
}
function battleSaveUserData(username, data){
  try{
    // Перед записью файла центр проверяет день входа для всех сохранений.
    noteDayForUserData(data);
    fs.writeFileSync(userDataPath(username), JSON.stringify(data));
    return true;
  }catch(e){ return false; }
}
function battleGetActiveSave(userData){
  if(!userData) return null;
  const d = userData.data || userData;
  if(!d || typeof d !== 'object') return null;
  let active = d;
  if(Array.isArray(d.saves) && d.saves.length > 0){
    let idx = d.activeSaveIndex || 0;
    if(idx < 0 || idx >= d.saves.length) idx = 0;
    active = d.saves[idx];
  }
  if(!active || typeof active !== 'object') return null;
  if(!active.hero && active.heroId) active.hero = active.heroId;
  if(active.hero && typeof active.hero === 'object' && active.hero.id) active.hero = active.hero.id;
  return active;
}
function battleGetGuildForUser(username){
  try{
    const guilds = loadGuilds();
    for(const g of Object.values(guilds)){
      if(!g) continue;
      if(Array.isArray(g.members)){
        for(const m of g.members){
          if(typeof m === 'string' && m === username) return g;
          if(m && m.username === username) return g;
        }
      }
      if(g.members && g.members[username]) return g;
    }
  }catch(e){}
  return null;
}
// Все гильдии одним объектом, как лежат в guilds.json. Нужен странице 19 для выплат золота членам гильдий за штаты.
function battleGetGuilds(){
  return loadGuilds();
}
function checkToken(username, token){
  if(!username) return false;
  return true;
}
function makeToken(){
  return crypto.randomBytes(16).toString('hex');
}

// ---------- ЦЕНТР: СТАТЫ, БОЕЦ, СКИЛЛЫ, РЕГЕН ----------
// Всё, что раньше каждая страница считала сама, теперь считается только здесь.
// Страница передаёт имя и активный сейв, центр сам берёт героя, гильдию и предметы.
// Запасных выдуманных статов нет: нет героя в базе, центр возвращает null.
const HP_REGEN_MS = 6000;
const MANA_REGEN_MS = 20000;
const STAMINA_REGEN_MS = 90 * 1000;

function battleGetItems(){
  return VOLAND_ITEMS;
}
function battleGetItem(id){
  for(const it of VOLAND_ITEMS){
    if(it && String(it.id) === String(id)) return it;
  }
  return null;
}
function battleCalcForActive(username, active){
  if(!active || typeof active !== 'object') return null;
  const heroId = active.hero || active.heroId || '';
  if(!heroId) return null;
  const heroData = battleEngine.HEROES ? battleEngine.HEROES[heroId] : null;
  if(!heroData) return null;
  const guild = battleGetGuildForUser(username);
  const calc = battleEngine.calcStats(active, heroId, heroData, VOLAND_ITEMS, guild);
  if(!calc || !calc.cur) return null;
  return { username: username, active: active, guild: guild, heroId: heroId, heroData: heroData, calc: calc };
}
function battleGetHeroCalc(username){
  const userData = battleGetUserData(username);
  if(!userData) return null;
  const active = battleGetActiveSave(userData);
  if(!active) return null;
  const pack = battleCalcForActive(username, active);
  if(!pack) return null;
  pack.userData = userData;
  return pack;
}
function battleGetSkillInfos(heroId){
  if(!heroId) return null;
  return battleEngine.getSkillInfo(heroId);
}
function battleEnsureCd(fighter){
  if(!fighter) return null;
  if(!fighter.cd || Array.isArray(fighter.cd)) fighter.cd = { Q:0, W:0, E:0, R:0, T:0, Y:0, U:0, I:0 };
  const keys = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I'];
  for(const key of keys){
    if(typeof fighter.cd[key] !== 'number') fighter.cd[key] = 0;
  }
  return fighter.cd;
}
// Готовый список Q, W, E, R, T для вида. Без бойца это список вестибюля, КД 0, всё доступно.
// С бойцом центр сам считает КД и canUse по мане, HP и стану. opts.disabled - всё выключено, КД 0.
function battleGetHeroSkills(heroId, fighter, opts){
  opts = opts || {};
  const infos = battleGetSkillInfos(heroId) || {};
  if(fighter) battleEnsureCd(fighter);
  const out = [];
  const qCd = (fighter && !opts.disabled) ? (fighter.cd.Q || 0) : 0;
  out.push({ key:'Q', id:'attack', name:'АТАКА', icon:'./assets/heroes/icon_attack.webp', emoji:'⚔', mana:0, cd:qCd, canUse: !opts.disabled && qCd === 0 && (!fighter || (fighter.hp > 0 && !opts.stunned)), desc:'Обычная атака', short:'', isUlt:false });
  const keys = ['W', 'E', 'R', 'T', 'Y', 'U', 'I'];
  for(const key of keys){
    const si = infos[key];
    if(!si) continue;
    const cd = (fighter && !opts.disabled) ? (fighter.cd[key] || 0) : 0;
    const canUse = !opts.disabled && cd === 0 && (!fighter || (si.mana !== null && fighter.mana >= si.mana && fighter.hp > 0 && !opts.stunned));
    out.push({ key:key, id:key, name:si.name, icon:(si.icons && si.icons[0]) || '', emoji:si.emoji || '✨', mana:si.mana, cd:cd, canUse:canUse, desc:si.desc || '', short:si.short || '', isUlt:(key === 'T') });
  }
  return out;
}
function battleRegenValue(active, maxVal, curField, lastField, regenMs){
  const now = Date.now();
  const cur = active[curField];
  const last = active[lastField];
  if(typeof cur !== 'number' || typeof last !== 'number'){
    return { value: maxVal, last: now, changed: false };
  }
  let elapsed = now - last;
  if(elapsed < 0) elapsed = 0;
  const regen = Math.floor(elapsed / regenMs);
  if(regen > 0 && cur < maxVal){
    const nv = Math.min(maxVal, cur + regen);
    let nl = last + regen * regenMs;
    if(nv >= maxVal) nl = now;
    return { value: nv, last: nl, changed: true };
  }
  return { value: Math.min(maxVal, cur), last: last, changed: false };
}
function battleApplyRegen(active, calc){
  if(!active || !calc || !calc.cur) return null;
  const maxHp = calc.cur.HP;
  const maxMana = calc.cur.MANA;
  const hpR = battleRegenValue(active, maxHp, 'hp_current', 'lastHPUpdate', HP_REGEN_MS);
  const manaR = battleRegenValue(active, maxMana, 'mana_current', 'lastMANAUpdate', MANA_REGEN_MS);
  if(hpR.changed){ active.hp_current = hpR.value; active.lastHPUpdate = hpR.last; }
  if(manaR.changed){ active.mana_current = manaR.value; active.lastMANAUpdate = manaR.last; }
  if(typeof active.hp_current !== 'number') active.hp_current = maxHp;
  if(typeof active.mana_current !== 'number') active.mana_current = maxMana;
  return { hp: hpR.value, mana: manaR.value, maxHp: maxHp, maxMana: maxMana };
}

function battleStaminaWithRegen(active, calc){
  const guildBonus = (calc && calc.guildBonus) || {};
  const maxStam = 100 + (guildBonus.STAM || 0);
  const now = Date.now();
  const cur = active.stamina;
  const last = active.lastStaminaUpdate;
  if(typeof cur !== 'number' || typeof last !== 'number'){
    return { value: maxStam, max: maxStam, last: now };
  }
  let regenMs = STAMINA_REGEN_MS;
  const mult = 1 + ((guildBonus.REGEN) || 0) / 100;
  if(mult > 0) regenMs = Math.max(1000, Math.round(STAMINA_REGEN_MS / mult));
  let elapsed = now - last;
  if(elapsed < 0) elapsed = 0;
  const regen = Math.floor(elapsed / regenMs);
  if(regen > 0){
    const nv = Math.min(maxStam, cur + regen);
    let nl = last + regen * regenMs;
    if(nv >= maxStam) nl = now;
    return { value: nv, max: maxStam, last: nl };
  }
  return { value: cur, max: maxStam, last: last };
}
// Готовый боец игрока. opts.hp и opts.mana - текущие значения режима страницы,
// если страница их не дала, центр берёт их из сейва с регеном. Статы всегда из центра.
function battleMakePlayerFighter(username, active, opts){
  opts = opts || {};
  const pack = opts.pack || battleCalcForActive(username, active);
  if(!pack) return null;
  const calc = pack.calc;
  const regen = (opts.applyRegen === false) ? null : battleApplyRegen(active, calc);
  const maxHp = calc.cur.HP;
  const maxMana = calc.cur.MANA;
  let curHp = (opts.hp !== undefined) ? parseInt(opts.hp) : (regen ? regen.hp : parseInt(active.hp_current));
  if(isNaN(curHp)) curHp = maxHp;
  if(curHp < 1) curHp = 1;
  if(curHp > maxHp) curHp = maxHp;
  let curMana = (opts.mana !== undefined) ? parseInt(opts.mana) : (regen ? regen.mana : parseInt(active.mana_current));
  if(isNaN(curMana)) curMana = maxMana;
  if(curMana < 0) curMana = 0;
  if(curMana > maxMana) curMana = maxMana;
  const fighter = battleEngine.makeFighter({
    hero: pack.heroId, name: active.name || pack.heroData.n || username,
    baseDmg: calc.cur.DMG, baseDef: calc.cur.DEF, baseCrit: calc.cur.CRIT,
    baseDodge: calc.cur.DODGE, baseParry: calc.cur.PARRY,
    maxHp: maxHp, hp: curHp, maxMana: maxMana, mana: curMana
  });
  battleEnsureCd(fighter);
  return fighter;
}
// Готовый боец моба или босса. Цифры босса даёт режим страницы, собирает бойца центр.
function battleMakeMobFighter(opts){
  opts = opts || {};
  const fighter = battleEngine.makeFighter({
    hero: opts.hero || 'mob', isMob: true, name: opts.name || '',
    baseDmg: opts.dmg || 0, baseDef: opts.def || 0,
    baseCrit: opts.crit || 0, baseDodge: opts.dodge || 0, baseParry: opts.parry || 0,
    maxHp: opts.hp, hp: opts.hp, maxMana: 0, mana: 0
  });
  battleEnsureCd(fighter);
  return fighter;
}
// Готовый герой для вида: имя, картинка, HP, мана, уровень и скиллы. Страница только показывает.
function battleHeroView(username, active, fighter, opts){
  const pack = battleCalcForActive(username, active);
  if(!pack) return { name: (active && active.name) || username, heroId: (active && (active.hero || active.heroId)) || '', img: '', hp: 0, maxHp: 0, hpPct: 0, mana: 0, maxMana: 0, manaPct: 0, level: 1, skills: [], skillInfos: {} };
  const regen = battleApplyRegen(active, pack.calc);
  const maxHp = regen.maxHp;
  const maxMana = regen.maxMana;
  let curHp = fighter ? fighter.hp : regen.hp;
  let curMana = fighter ? fighter.mana : regen.mana;
  if(curHp < 1) curHp = 1;
  if(curHp > maxHp && !fighter) curHp = maxHp;
  if(curMana < 0) curMana = 0;
  if(curMana > maxMana && !fighter) curMana = maxMana;
  return {
    name: active.name || username, heroId: pack.heroId, img: pack.heroData.img || '',
    hp: curHp, maxHp: fighter ? fighter.maxHp : maxHp,
    hpPct: (fighter ? fighter.maxHp : maxHp) ? Math.round(curHp / (fighter ? fighter.maxHp : maxHp) * 100) : 0,
    mana: curMana, maxMana: fighter ? fighter.maxMana : maxMana,
    manaPct: (fighter ? fighter.maxMana : maxMana) ? Math.round(curMana / (fighter ? fighter.maxMana : maxMana) * 100) : 0,
    level: pack.calc.lvl || 1,
    skills: battleGetHeroSkills(pack.heroId, fighter || null, opts),
    skillInfos: battleGetSkillInfos(pack.heroId) || {}
  };
}

// Один набор хелперов центра для всех страниц. Страницы ничего сами не считают.
const pageHelpers = {
  battleGetUserData, battleGetActiveSave, battleSaveUserData, checkToken, battleGetGuildForUser, battleGetGuilds,
  battleGetItems, battleGetItem, battleCalcForActive, battleGetHeroCalc,
  battleGetSkillInfos, battleGetHeroSkills, battleEnsureCd,
  battleRegenValue, battleApplyRegen, battleStaminaWithRegen, battleMakePlayerFighter, battleMakeMobFighter, battleHeroView
};
page4(app, pageHelpers);
page3(app, pageHelpers);
page5(app, pageHelpers);
page6(app, pageHelpers);
page7(app, pageHelpers);
page9(app, pageHelpers);
page10(app, pageHelpers);
page11(app, pageHelpers);
page12(app, pageHelpers);
page13(app, pageHelpers);
page14(app, pageHelpers);
page15(app, pageHelpers);
page16(app, pageHelpers);
page17(app, pageHelpers);
page18(app, pageHelpers);
page19(app, pageHelpers);
page20(app, pageHelpers);

const battles = new Map();
const pvpPending = [];
const pvpMatches = new Map();

// ---------- АВТОРИЗАЦИЯ ----------
app.post('/api/register', (req, res)=>{
  try{
    const {username, password} = req.body || {};
    if(!username || !password) return res.json({ok:false, error:'Нет имени или пароля'});
    const users = loadUsers();
    if(users[username]) return res.json({ok:false, error:'Имя уже занято'});
    const token = makeToken();
    users[username] = {password: String(password), token: token};
    saveUsers(users);
    return res.json({ok:true, username, token});
  }catch(e){ return res.json({ok:false, error:'Ошибка сервера: ' + e.message}); }
});
app.post('/api/login', (req, res)=>{
  try{
    const {username, password} = req.body || {};
    if(!username || !password) return res.json({ok:false, error:'Нет имени или пароля'});
    const users = loadUsers();
    const u = users[username];
    if(!u) return res.json({ok:false, error:'Нет такого игрока'});
    if(String(u.password) !== String(password)) return res.json({ok:false, error:'Неверный пароль'});
    const token = makeToken();
    u.token = token;
    saveUsers(users);
    return res.json({ok:true, username, token});
  }catch(e){ return res.json({ok:false, error:'Ошибка сервера: ' + e.message}); }
});

// ---------- ГЕРОИ ДЛЯ СТРАНИЦЫ 2 ----------
app.get('/api/heroes', (req, res)=>{
  try{
    return res.json({ok:true, heroes: heroesModule.HEROES});
  }catch(e){ return res.json({ok:false, error:'Ошибка сервера: ' + e.message}); }
});

// ---------- ЗАГРУЗКА И СОХРАНЕНИЕ ----------
app.post('/api/load', (req, res)=>{
  try{
    const {username, token} = req.body || {};
    if(!username) return res.json({ok:false, error:'Нет имени'});
    if(!checkToken(username, token)) return res.json({ok:false, error:'Нет доступа'});
    const data = battleGetUserData(username);
    if(!data) return res.json({ok:true, data:null});
    // При загрузке тоже отмечаем день через центр, чтобы вход засчитался даже без действия.
    // Если день уже отмечен, центр ничего не добавит.
    try{
      const active = battleGetActiveSave(data);
      if(active){
        const dayRes = progress.noteLoginDay(active);
        if(dayRes && dayRes.added){
          battleSaveUserData(username, data);
        }
      }
    }catch(e){}
    return res.json({ok:true, data: data.data || data});
  }catch(e){ return res.json({ok:false, error:'Ошибка сервера: ' + e.message}); }
});
app.post('/api/save', (req, res)=>{
  try{
    const {username, token, data, hero, heroName} = req.body || {};
    if(!username) return res.json({ok:false, error:'Нет имени'});
    if(!checkToken(username, token)) return res.json({ok:false, error:'Нет доступа'});
    if(hero && !data){
      const heroData = heroesModule.getHero(hero);
      if(!heroData) return res.json({ok:false, error:'Нет такого героя'});
      const now = Date.now();
      const today = new Date().toISOString().slice(0,10);
      const wantedName = (heroName || req.body.name || username);
      if(censor.containsForbidden(wantedName, true)) return res.json({ok:false, error:'Имя запрещено, возьми другое'});
      if(isHeroNameTaken(wantedName, username)) return res.json({ok:false, error:'Имя занято, возьми другое'});
      const newSave = { hero: hero, name: wantedName, equip: {}, inventory: [], created: now, kills: 0, quests: 0, quests_total: 40, pvp: 0, xp: 0, gold: 0, stat_points: 0, stat_alloc: {HP:0,DEF:0,DMG:0,MANA:0,CRIT:0,DODGE:0,PARRY:0}, resources: {}, stamina: 100, lastStaminaUpdate: now, hp_current: heroData.stats.HP, lastHPUpdate: now, mana_current: heroData.stats.MANA, lastMANAUpdate: now, boss_kills_data: {date: today, kills: {}}, mission_stats: {kill_loc: {1:0,2:0,3:0}, kill_boss: 0, kill_boss_diff: [], login_days: [today], ult_uses: 0, win_streak: 0, max_win_streak: 0, collect_green: 0, collect_blue: 0, collect_legend: 0, equip_dmg_max: 0}, missions_done: [] };
      const toSave = {username, data: {saves: [newSave], activeSaveIndex: 0}, updatedAt: now};
      battleSaveUserData(username, toSave);
      return res.json({ok:true});
    }
    if(!data) return res.json({ok:false, error:'Нет данных'});
    const toSave = {username, data, updatedAt: Date.now()};
    // День входа отметит центр внутри сохранения, при любом действии на любой странице.
    battleSaveUserData(username, toSave);
    return res.json({ok:true});
  }catch(e){ return res.json({ok:false, error:'Ошибка сервера: ' + e.message}); }
});

// ---------- ЧАТ с цензурой *** ----------
app.get('/api/chat/list', (req, res) => {
  try{
    const f = path.join(__dirname, 'data', 'chat.json');
    let msgs = [];
    try{ if(fs.existsSync(f)) msgs = JSON.parse(fs.readFileSync(f, 'utf8') || '[]'); }catch(e){}
    return res.json({ok:true, messages: msgs.slice(-50)});
  }catch(e){ return res.json({ok:false, error:'Ошибка сервера'}); }
});
app.post('/api/chat/send', (req, res) => {
  try{
    const {username, token, text} = req.body || {};
    if(!username) return res.json({ok:false, error:'Нет имени'});
    if(!checkToken(username, token)) return res.json({ok:false, error:'Нет доступа'});
    if(!text || !String(text).trim()) return res.json({ok:false, error:'Пустое сообщение'});
    const clean = censor.censorText(String(text).slice(0, 300));
    const ud = battleGetUserData(username);
    const active = ud ? battleGetActiveSave(ud) : null;
    const display = (active && active.name) || username;
    const f = path.join(__dirname, 'data', 'chat.json');
    let msgs = [];
    try{ if(fs.existsSync(f)) msgs = JSON.parse(fs.readFileSync(f, 'utf8') || '[]'); }catch(e){}
    msgs.push({from: username, name: display, text: clean, ts: Date.now()});
    if(msgs.length > 100) msgs = msgs.slice(-100);
    try{ fs.writeFileSync(f, JSON.stringify(msgs, null, 2)); }catch(e){}
    return res.json({ok:true, message: {from: username, name: display, text: clean, ts: Date.now()}});
  }catch(e){ return res.json({ok:false, error:'Ошибка сервера'}); }
});
// ---------- ГИЛЬДИИ ----------
app.post('/api/guild/create', (req, res)=>{
  try{
    const {username, token, name} = req.body || {};
    if(!checkToken(username, token)) return res.json({ok:false, error:'Нет доступа'});
    if(!name) return res.json({ok:false, error:'Нет названия гильдии'});
    if(censor.containsForbidden(name, true)) return res.json({ok:false, error:'Название гильдии запрещено'});
    const guildsCheck = loadGuilds();
    for(const gg of Object.values(guildsCheck)){ if(gg && gg.name && censor.normalizeWord(gg.name) === censor.normalizeWord(name)) return res.json({ok:false, error:'Название гильдии занято'}); }
    const guilds = loadGuilds();
    for(const g of Object.values(guilds)){
      if(Array.isArray(g.members) && g.members.includes(username)) return res.json({ok:false, error:'Ты уже в гильдии'});
    }
    const id = 'g_' + Date.now() + '_' + Math.floor(Math.random()*1000);
    const g = {id, name, leader: username, members: [username], upgrades: {hp:0, power:0, def:0, crit:0, stam:0, treasury:0, xp:0, loot:0, regen:0, discount:0, craft:0}, xp:0, kills:0, createdAt: Date.now()};
    guilds[id] = g;
    saveGuilds(guilds);
    return res.json({ok:true, guild: g});
  }catch(e){ return res.json({ok:false, error:'Ошибка сервера: ' + e.message}); }
});
app.post('/api/guild/join', (req, res)=>{
  try{
    const {username, token, guildId} = req.body || {};
    if(!checkToken(username, token)) return res.json({ok:false, error:'Нет доступа'});
    const guilds = loadGuilds();
    const g = guilds[guildId];
    if(!g) return res.json({ok:false, error:'Нет такой гильдии'});
    for(const gg of Object.values(guilds)){
      if(Array.isArray(gg.members) && gg.members.includes(username)) return res.json({ok:false, error:'Ты уже в гильдии'});
    }
    if(!Array.isArray(g.members)) g.members = [];
    g.members.push(username);
    saveGuilds(guilds);
    return res.json({ok:true, guild: g});
  }catch(e){ return res.json({ok:false, error:'Ошибка сервера: ' + e.message}); }
});
app.post('/api/guild/leave', (req, res)=>{
  try{
    const {username, token} = req.body || {};
    if(!checkToken(username, token)) return res.json({ok:false, error:'Нет доступа'});
    const guilds = loadGuilds();
    for(const id of Object.keys(guilds)){
      const g = guilds[id];
      if(Array.isArray(g.members) && g.members.includes(username)){
        g.members = g.members.filter(m=>m!==username);
        if(g.leader === username && g.members.length>0) g.leader = g.members[0];
        if(g.members.length===0) delete guilds[id];
        saveGuilds(guilds);
        return res.json({ok:true});
      }
    }
    return res.json({ok:false, error:'Ты не в гильдии'});
  }catch(e){ return res.json({ok:false, error:'Ошибка сервера: ' + e.message}); }
});
app.get('/api/guild/info', (req, res)=>{
  try{
    const username = req.query.username;
    const token = req.query.token;
    if(!checkToken(username, token)) return res.json({ok:false, error:'Нет доступа'});
    const g = battleGetGuildForUser(username);
    if(!g) return res.json({ok:true, guild:null});
    return res.json({ok:true, guild: g});
  }catch(e){ return res.json({ok:false, error:'Ошибка сервера: ' + e.message}); }
});
app.post('/api/guild/kill', (req, res)=>{
  try{
    const {username, token, xp} = req.body || {};
    if(!checkToken(username, token)) return res.json({ok:false, error:'Нет доступа'});
    const guilds = loadGuilds();
    for(const id of Object.keys(guilds)){
      const g = guilds[id];
      if(Array.isArray(g.members) && g.members.includes(username)){
        g.kills = (g.kills||0)+1;
        g.xp = (g.xp||0) + (parseInt(xp)||0);
        saveGuilds(guilds);
        return res.json({ok:true, guild: g});
      }
    }
    return res.json({ok:true, guild:null});
  }catch(e){ return res.json({ok:false, error:'Ошибка сервера: ' + e.message}); }
});
app.get('/api/guild/list', (req, res)=>{
  try{
    const guilds = loadGuilds();
    const list = Object.values(guilds).map(g=>({id:g.id, name:g.name, leader:g.leader, members: g.members ? g.members.length : 0, xp: g.xp||0}));
    return res.json({ok:true, guilds: list});
  }catch(e){ return res.json({ok:false, error:'Ошибка сервера: ' + e.message}); }
});

// ---------- ПВП ЛОББИ ----------
app.post('/api/pvp/join', (req, res)=>{
  try{
    const {username, token} = req.body || {};
    if(!checkToken(username, token)) return res.json({ok:false, error:'Нет доступа'});
    if(!pvpPending.includes(username)) pvpPending.push(username);
    if(pvpPending.length >= 2){
      const a = pvpPending.shift();
      const b = pvpPending.shift();
      const matchId = 'pvp_' + Date.now();
      pvpMatches.set(matchId, {id: matchId, players: [a,b], createdAt: Date.now()});
      return res.json({ok:true, matchId, opponent: username===a ? b : a});
    }
    return res.json({ok:true, waiting:true});
  }catch(e){ return res.json({ok:false, error:'Ошибка сервера: ' + e.message}); }
});
app.get('/api/pvp/state', (req, res)=>{
  try{
    const username = req.query.username;
    const token = req.query.token;
    if(!checkToken(username, token)) return res.json({ok:false, error:'Нет доступа'});
    for(const m of pvpMatches.values()){
      if(m.players.includes(username)) return res.json({ok:true, match: m});
    }
    return res.json({ok:true, waiting: pvpPending.includes(username)});
  }catch(e){ return res.json({ok:false, error:'Ошибка сервера: ' + e.message}); }
});

// ---------- БОЙ НА СЕРВЕРЕ ----------
app.post('/api/battle/start', (req, res)=>{
  try{
    const {username, token, loc, stage} = req.body || {};
    if(!username) return res.json({ok:false, error:'Нет имени'});
    if(!checkToken(username, token)) return res.json({ok:false, error:'Нет доступа'});
    if(battles.has(username)){
      const old = battles.get(username);
      if(!old.isOver) return res.json({ok:true, state: battleEngine.getPublicState(old)});
    }
    const userData = battleGetUserData(username);
    if(!userData) return res.json({ok:false, error:'Нет сейва'});
    const activeSave = battleGetActiveSave(userData);
    if(!activeSave) return res.json({ok:false, error:'Нет активного сейва'});
    if(!activeSave.hero) return res.json({ok:false, error:'Нет героя в сейве'});
    const guild = battleGetGuildForUser(username);
    // Предметы в бой передаёт только центр. Раньше предметы сюда не передавались, и шмот в бою 8-й страницы не считался.
    const r = battleEngine.startBattle({username, save: activeSave, guild: guild, items: VOLAND_ITEMS, loc: loc||1, stage: stage||1});
    if(!r.ok) return res.json({ok:false, error: r.error});
    battles.set(username, r.battle);
    battleSaveUserData(username, userData);
    return res.json({ok:true, state: battleEngine.getPublicState(r.battle)});
  }catch(e){ console.error('battle/start', e); return res.json({ok:false, error:'Ошибка сервера: ' + e.message}); }
});
app.post('/api/battle/action', (req, res)=>{
  try{
    const {username, token, action} = req.body || {};
    if(!username) return res.json({ok:false, error:'Нет имени'});
    if(!checkToken(username, token)) return res.json({ok:false, error:'Нет доступа'});
    const battle = battles.get(username);
    if(!battle) return res.json({ok:false, error:'Нет активного боя, нажми Старт'});
    const r = battleEngine.doAction(battle, action);
    if(!r.ok) return res.json({ok:false, error: r.error, state: battleEngine.getPublicState(battle)});
    if(battle.isOver){
      const userData = battleGetUserData(username);
      if(userData){
        const activeSave = battleGetActiveSave(userData);
        if(activeSave && battle.save){
          for(const k of Object.keys(battle.save)){ activeSave[k] = battle.save[k]; }
        }
        battleSaveUserData(username, userData);
      }
      // Бой только сообщает, считает только центр. Победа = килл для гильдии.
      // Правило А: любой килл любого моба дает участнику +1 килл и гильдии +1 опыт. Казна не трогается.
      try{
        if(battle.result === 'win'){
          const guilds = loadGuilds();
          let gFound = null;
          for(const g of Object.values(guilds)){
            if(!g) continue;
            if(Array.isArray(g.members)){
              for(const m of g.members){
                if((typeof m === 'string' && m === username) || (m && m.username === username)){ gFound = g; break; }
              }
            }
            if(gFound) break;
          }
          if(gFound && progress && progress.addGuildKill){
            // Нормализуем старые гильдии, где члены строками
            if(!Array.isArray(gFound.members)) gFound.members = [];
            gFound.members = gFound.members.map(function(m){
              if(typeof m === 'string') return { username: m, hero_name: m, hero_class: '', role: (gFound.leader === m ? 'leader' : 'member'), stats: { goldDay: 0, goldWeek: 0, goldTotal: 0, killsDay: 0, killsWeek: 0, killsTotal: 0 } };
              if(m && typeof m === 'object' && !m.stats) m.stats = { goldDay: 0, goldWeek: 0, goldTotal: 0, killsDay: 0, killsWeek: 0, killsTotal: 0 };
              return m;
            });
            progress.addGuildKill(gFound, username);
            saveGuilds(guilds);
          }
        }
      }catch(e){ console.error('guild kill', e); }
      const st = battleEngine.getPublicState(battle);
      battles.delete(username);
      return res.json({ok:true, state: st});
    }
    return res.json({ok:true, state: battleEngine.getPublicState(battle)});
  }catch(e){ console.error('battle/action', e); return res.json({ok:false, error:'Ошибка сервера: ' + e.message}); }
});
app.post('/api/battle/leave', (req, res)=>{
  try{
    const {username, token} = req.body || {};
    if(!username) return res.json({ok:false, error:'Нет имени'});
    if(!checkToken(username, token)) return res.json({ok:false, error:'Нет доступа'});
    const battle = battles.get(username);
    if(!battle) return res.json({ok:true, left:false});
    const userData = battleGetUserData(username);
    if(userData){
      const activeSave = battleGetActiveSave(userData);
      if(activeSave && battle.player){
        activeSave.hp_current = Math.max(0, battle.player.hp||0);
        activeSave.mana_current = Math.max(0, battle.player.mana||0);
        activeSave.lastHPUpdate = Date.now();
        activeSave.lastMANAUpdate = Date.now();
      }
      battleSaveUserData(username, userData);
    }
    battles.delete(username);
    return res.json({ok:true, left:true});
  }catch(e){ console.error('battle/leave', e); return res.json({ok:false, error:'Ошибка сервера: ' + e.message}); }
});
app.get('/api/battle/state', (req, res)=>{
  try{
    const username = req.query.username;
    const token = req.query.token;
    if(!username) return res.json({ok:false, error:'Нет имени'});
    if(!checkToken(username, token)) return res.json({ok:false, error:'Нет доступа'});
    const battle = battles.get(username);
    if(!battle) return res.json({ok:true, hasBattle:false});
    return res.json({ok:true, hasBattle:true, state: battleEngine.getPublicState(battle)});
  }catch(e){ console.error('battle/state', e); return res.json({ok:false, error:'Ошибка сервера: ' + e.message}); }
});

// ---------- СТАТИКА И ЗАПУСК ----------
app.use(express.static(path.join(__dirname)));
app.get('/', (req, res)=>{ res.sendFile(path.join(__dirname, 'index.html')); });

app.listen(PORT, ()=>{
  console.log('ВОЛАНД сервер запущен на порту ' + PORT);
});
module.exports = app;

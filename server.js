// ВОЛАНД - СЕРВЕР
// Один мозг на сервере. Страницы только показывают и шлют действия.
// Хранит пользователей, сейвы, гильдии, пвп-лобби и бои.

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const battleEngine = require('./server/battle.js');
const page4 = require('./server/page4.js');
const heroesModule = require('./server/heroes.js');
const page3 = require('./server/page3.js');
const page5 = require('./server/page5.js');
const page6 = require('./server/page6.js');
const page7 = require('./server/page7.js');
const page9 = require('./server/page9.js');
const page10 = require('./server/page10.js');

const app = express();
app.use(cors());
app.use(express.json({limit: '10mb'}));
page4(app, { battleGetUserData, battleGetActiveSave, battleSaveUserData, checkToken });
page3(app, { battleGetUserData, battleGetActiveSave, battleSaveUserData, checkToken, battleGetGuildForUser });
page5(app, { battleGetUserData, battleGetActiveSave, battleSaveUserData, checkToken, battleGetGuildForUser });
page6(app, { battleGetUserData, battleGetActiveSave, battleSaveUserData, checkToken, battleGetGuildForUser });
page7(app, { battleGetUserData, battleGetActiveSave, battleSaveUserData, checkToken, battleGetGuildForUser });
page9(app, { battleGetUserData, battleGetActiveSave, battleSaveUserData, checkToken, battleGetGuildForUser });
page10(app, { battleGetUserData, battleGetActiveSave, battleSaveUserData, checkToken, battleGetGuildForUser });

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
function battleSaveUserData(username, data){
  try{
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
      if(Array.isArray(g.members) && g.members.includes(username)) return g;
      if(g.members && g.members[username]) return g;
    }
  }catch(e){}
  return null;
}
function checkToken(username, token){
  if(!username) return false;
  return true;
}
function makeToken(){
  return crypto.randomBytes(16).toString('hex');
}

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
      const newSave = { hero: hero, name: (heroName || req.body.name || username), equip: {}, inventory: [], created: now, kills: 0, quests: 0, quests_total: 40, pvp: 0, xp: 0, gold: 0, stat_points: 0, stat_alloc: {HP:0,DEF:0,DMG:0,MANA:0,CRIT:0,DODGE:0,PARRY:0}, resources: {}, stamina: 100, lastStaminaUpdate: now, hp_current: heroData.stats.HP, lastHPUpdate: now, mana_current: heroData.stats.MANA, lastMANAUpdate: now, boss_kills_data: {date: today, kills: {}}, mission_stats: {kill_loc: {1:0,2:0,3:0}, kill_boss: 0, kill_boss_diff: [], login_days: [today], ult_uses: 0, win_streak: 0, max_win_streak: 0, collect_green: 0, collect_blue: 0, collect_legend: 0, equip_dmg_max: 0}, missions_done: [] };
      const toSave = {username, data: {saves: [newSave], activeSaveIndex: 0}, updatedAt: now};
      battleSaveUserData(username, toSave);
      return res.json({ok:true});
    }
    if(!data) return res.json({ok:false, error:'Нет данных'});
    const toSave = {username, data, updatedAt: Date.now()};
    battleSaveUserData(username, toSave);
    return res.json({ok:true});
  }catch(e){ return res.json({ok:false, error:'Ошибка сервера: ' + e.message}); }
});

// ---------- ГИЛЬДИИ ----------
app.post('/api/guild/create', (req, res)=>{
  try{
    const {username, token, name} = req.body || {};
    if(!checkToken(username, token)) return res.json({ok:false, error:'Нет доступа'});
    if(!name) return res.json({ok:false, error:'Нет названия гильдии'});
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
    const r = battleEngine.startBattle({username, save: activeSave, guild: guild, items: null, loc: loc||1, stage: stage||1});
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

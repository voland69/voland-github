// VOLAND SERVER v1 - готовый сервер для игры. Ничего менять не надо.
// Запуск на Render: команда запуска node server.js, порт берется из окружения.
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const app = express();

// Разрешаем запросы с GitHub Pages и с любого домена игры
app.use(cors({ origin: '*', methods: ['GET','POST','OPTIONS'], allowedHeaders: ['Content-Type','Authorization'] }));
app.use(express.json({ limit: '5mb' }));

const DATA_FILE = path.join(__dirname, 'data.json');
let users = new Map(); // username -> { password, token, data:{}, updatedAt:0 }
let tokens = new Map(); // token -> username

function loadFromFile(){
  try{
    if(fs.existsSync(DATA_FILE)){
      const raw = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
      for(const u in raw){
        users.set(u, raw[u]);
        if(raw[u].token) tokens.set(raw[u].token, u);
      }
      console.log('Loaded users:', users.size);
    }
  }catch(e){ console.log('No data file yet, start empty'); }
}
function saveToFile(){
  try{
    const obj = {};
    for(const [k,v] of users.entries()) obj[k]=v;
    fs.writeFileSync(DATA_FILE, JSON.stringify(obj));
  }catch(e){ console.log('Save file error', e.message); }
}
loadFromFile();

function makeToken(u){ return 'tok_' + u + '_' + Date.now() + '_' + Math.random().toString(36).slice(2); }
function auth(req,res,next){
  const h = req.headers.authorization || '';
  const tok = h.replace('Bearer ','').trim();
  const u = tokens.get(tok);
  if(!u) return res.status(401).json({ error:'unauthorized' });
  req.username = u; next();
}

// Проверка, что сервер живой. Открыть в браузере: https://твой-сервер.onrender.com/
app.get('/', (req,res)=> res.json({ ok:true, game:'VOLAND', users: users.size }));

app.post(['/api/auth/register','/api/register'], (req,res)=>{
  const { username, password } = req.body||{};
  if(!username || !password) return res.status(400).json({ error:'missing_fields' });
  if(users.has(username)) return res.status(400).json({ error:'user_exists' });
  const token = makeToken(username);
  users.set(username, { password, token, data:{}, updatedAt:0 });
  tokens.set(token, username);
  saveToFile();
  res.json({ token, username });
});

app.post(['/api/auth/login','/api/login'], (req,res)=>{
  const { username, password } = req.body||{};
  const u = users.get(username);
  if(!u || u.password!==password) return res.status(401).json({ error:'invalid_credentials' });
  const token = makeToken(username);
  try{ tokens.delete(u.token); }catch(e){}
  u.token = token; tokens.set(token, username);
  saveToFile();
  res.json({ token, username });
});

app.get('/api/load', auth, (req,res)=>{
  const u = users.get(req.username);
  res.json({ data: u.data||{}, updatedAt: u.updatedAt||0 });
});

app.post('/api/save', auth, (req,res)=>{
  const u = users.get(req.username);
  const data = (req.body||{}).data||{};
  try{
    if(typeof data['voland_v1_saves']==='string'){
      const arr = JSON.parse(data['voland_v1_saves']);
      if(Array.isArray(arr) && arr.length>1) data['voland_v1_saves'] = JSON.stringify(arr.slice(0,1));
    }
  }catch(e){}
  u.data = data;
  u.updatedAt = Math.max(Date.now(), parseInt((req.body||{}).updatedAt||'0',10)||0);
  saveToFile();
  res.json({ ok:true, updatedAt: u.updatedAt });
});

// Гильдия - настоящая
const GUILDS_FILE = path.join(__dirname, 'guilds.json');
let guilds = new Map();
let nextGuildId = 1;
function loadGuilds(){ try{ if(fs.existsSync(GUILDS_FILE)){ const arr=JSON.parse(fs.readFileSync(GUILDS_FILE,'utf-8')); for(const g of arr){ guilds.set(g.id,g); if(g.id>=nextGuildId) nextGuildId=g.id+1; } } }catch(e){ console.log('No guilds file'); } }
function saveGuilds(){ try{ fs.writeFileSync(GUILDS_FILE, JSON.stringify([...guilds.values()])); }catch(e){ console.log('Save guilds error', e.message); } }
loadGuilds();
function myGuild(username){ for(const g of guilds.values()){ if((g.members||[]).some(m=>m.username===username)) return g; } return null; }
function publicGuild(g){ return {id:g.id,name:g.name,tag:g.tag,emblem:g.emblem,desc:g.desc,member_count:(g.members||[]).length,leader_name:g.leader_name||'',level:g.level}; }
app.get('/api/guild/my', auth, (req,res)=>{ const g=myGuild(req.username); res.json({ok:true, guild:g||null}); });
app.get('/api/guild/list', auth, (req,res)=>{ res.json({ok:true, guilds:[...guilds.values()].map(publicGuild)}); });
app.post('/api/guild/create', auth, (req,res)=>{ const {name,tag,emblem,desc,heroName,heroClass}=req.body||{}; if(!name||!tag) return res.status(400).json({error:'missing_fields'}); if(myGuild(req.username)) return res.status(400).json({error:'already_in_guild'}); for(const g of guilds.values()){ if(g.name===name) return res.status(400).json({error:'name_exists'}); } const g={id:nextGuildId++,name,tag,emblem:emblem||'',desc:desc||'',leader:req.username,leader_name:heroName||req.username,level:1,xp:0,xpNeed:2000,goldGoal:5000,points:0,treasury:0,upgrades:{},xpKills:0,members:[{username:req.username,hero_name:heroName||req.username,hero_class:heroClass||'',role:'leader'}],pending:[],chat:[],created:Date.now(),v:1}; guilds.set(g.id,g); saveGuilds(); res.json({ok:true, guild:g}); });
app.post('/api/guild/join', auth, (req,res)=>{ const {guildId,heroName,heroClass}=req.body||{}; const g=guilds.get(Number(guildId)); if(!g) return res.status(404).json({error:'guild_not_found'}); if(myGuild(req.username)) return res.status(400).json({error:'already_in_guild'}); if(!g.pending) g.pending=[]; if(g.pending.some(x=>x.username===req.username)) return res.status(400).json({error:'already_pending'}); g.pending.push({username:req.username,hero_name:heroName||req.username,hero_class:heroClass||'',created:Date.now()}); saveGuilds(); res.json({ok:true, pending:true, guild:g}); });
app.post('/api/guild/approve', auth, (req,res)=>{ const g=myGuild(req.username); if(!g||g.leader!==req.username) return res.status(403).json({error:'only_leader'}); const {username}=req.body||{}; if(!g.pending) g.pending=[]; const idx=g.pending.findIndex(x=>x.username===username); if(idx<0) return res.status(404).json({error:'not_found'}); const reqUser=g.pending.splice(idx,1)[0]; const slots=20+((g.upgrades&&g.upgrades.slots||0)*5); if((g.members||[]).length>=slots) return res.status(400).json({error:'guild_full'}); g.members.push({username:reqUser.username,hero_name:reqUser.hero_name,hero_class:reqUser.hero_class,role:'member'}); saveGuilds(); res.json({ok:true, guild:g}); });
app.post('/api/guild/decline', auth, (req,res)=>{ const g=myGuild(req.username); if(!g||g.leader!==req.username) return res.status(403).json({error:'only_leader'}); const {username}=req.body||{}; if(!g.pending) g.pending=[]; g.pending=g.pending.filter(x=>x.username!==username); saveGuilds(); res.json({ok:true, guild:g}); });
app.post('/api/guild/kick', auth, (req,res)=>{ const g=myGuild(req.username); if(!g||g.leader!==req.username) return res.status(403).json({error:'only_leader'}); const {username}=req.body||{}; if(username===req.username) return res.status(400).json({error:'cant_kick_leader'}); g.members=(g.members||[]).filter(m=>m.username!==username); if(g.pending) g.pending=g.pending.filter(x=>x.username!==username); saveGuilds(); res.json({ok:true, guild:g}); });
app.post('/api/guild/leave', auth, (req,res)=>{ const g=myGuild(req.username); if(!g) return res.json({ok:true}); g.members=(g.members||[]).filter(m=>m.username!==req.username); if(!g.members.length){ guilds.delete(g.id); } else if(g.leader===req.username){ g.leader=g.members[0].username; g.leader_name=g.members[0].hero_name||g.members[0].username; g.members[0].role='leader'; } saveGuilds(); res.json({ok:true}); });
app.post('/api/guild/save', auth, (req,res)=>{ const g=myGuild(req.username); if(!g) return res.status(404).json({error:'no_guild'}); const d=(req.body||{}).data||req.body||{}; for(const k of ['v','level','xp','xpNeed','goldGoal','points','treasury','upgrades','xpKills']){ if(d[k]!==undefined) g[k]=d[k]; } saveGuilds(); res.json({ok:true, guild:g}); });
app.post('/api/guild/donate', auth, (req,res)=>{ const g=myGuild(req.username); if(!g) return res.status(404).json({error:'no_guild'}); const amt=parseInt((req.body||{}).amount||0,10); if(!amt||amt<=0) return res.status(400).json({error:'bad_amount'}); g.treasury=(g.treasury||0)+amt; saveGuilds(); res.json({ok:true, guild:g}); });
app.post('/api/guild/chat', auth, (req,res)=>{ const g=myGuild(req.username); if(!g) return res.status(404).json({error:'no_guild'}); const {message,heroName}=req.body||{}; if(!message) return res.status(400).json({error:'empty'}); if(!g.chat) g.chat=[]; g.chat.push({username:req.username,hero_name:heroName||req.username,message,created:Date.now()}); if(g.chat.length>50) g.chat=g.chat.slice(-50); saveGuilds(); res.json({ok:true, guild:g}); });

app.use(express.static(__dirname));

const PORT = process.env.PORT || 3000;

app.get('/api/pvp/online', (req,res)=>{
  let me = req.headers['x-username'] || req.query.username || '';
  let list = [];
  let now = Date.now();
  for(let [username, u] of users){
    if(username===me) continue;
    if(!u.updatedAt || now - u.updatedAt > 5*60*1000) continue;
    let d = u.data || {};
    let heroKey = d['voland_hero'] || d['voland_v1_hero'] || 'necro-f';
    let heroName = d['voland_name'] || d['voland_v1_name'] || username;
    let xp = 0;
    try{
      let saves = d['voland_v1_saves'];
      if(typeof saves==='string') saves = JSON.parse(saves);
      if(Array.isArray(saves) && saves[0]){
        heroKey = saves[0].hero || heroKey;
        heroName = saves[0].name || heroName;
        xp = saves[0].xp || 0;
      }
    }catch(e){}
    if(!xp && d['voland_v1_xp']) xp = parseInt(d['voland_v1_xp'],10)||0;
    list.push({username, heroName, hero: heroKey, xp, updatedAt: u.updatedAt});
  }
  res.json({online:list});
});

app.listen(PORT, ()=> console.log('VOLAND server on port ' + PORT));

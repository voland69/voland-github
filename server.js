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

// Гильдия - заглушки, чтобы игра не падала
app.get('/api/guild/my', auth, (req,res)=> res.json({ ok:true, guild:null }));
app.get('/api/guild/list', auth, (req,res)=> res.json({ ok:true, guilds:[] }));
app.post('/api/guild/save', auth, (req,res)=> res.json({ ok:true }));
app.post('/api/guild/join', auth, (req,res)=> res.json({ ok:true }));
app.post('/api/guild/leave', auth, (req,res)=> res.json({ ok:true }));

app.use(express.static(__dirname));

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=> console.log('VOLAND server on port ' + PORT));

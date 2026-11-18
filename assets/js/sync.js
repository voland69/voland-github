
// sync-v4.js - 100% онлайн, пустой старт для нового игрока
// Фикс бага: новый аккаунт получал Isidora, потому что игра создавала её как стартового героя для всех.

const VOLAND_API = '/api';
const VOLAND_TOKEN_KEY = 'voland_token';
const VOLAND_USER_KEY = 'voland_user';
const VOLAND_SAVE_KEY = 'voland_v1_save';

function volandGetToken(){ try{ return localStorage.getItem(VOLAND_TOKEN_KEY); }catch(e){ return null; } }
function volandSetToken(t){ try{ if(t) localStorage.setItem(VOLAND_TOKEN_KEY, t); else localStorage.removeItem(VOLAND_TOKEN_KEY); }catch(e){} }
function volandGetUser(){ try{ return localStorage.getItem(VOLAND_USER_KEY); }catch(e){ return null; } }
function volandSetUser(u){ try{ if(u) localStorage.setItem(VOLAND_USER_KEY, u); else localStorage.removeItem(VOLAND_USER_KEY); }catch(e){} }

// ПУСТОЙ сейв для нового игрока - без Isidora, без золота
function volandEmptySave(){
  return {
    gold: 0,
    heroes: [],
    activeHero: null,
    guildId: null,
    createdAt: Date.now()
  };
}

function volandGetLocalSave(){
  try{
    const raw = localStorage.getItem(VOLAND_SAVE_KEY);
    if(!raw) return null;
    return JSON.parse(raw);
  }catch(e){ return null; }
}
function volandSetLocalSave(data){
  try{ localStorage.setItem(VOLAND_SAVE_KEY, JSON.stringify(data)); }catch(e){}
}

// Полная очистка кеша при выходе / смене игрока
function volandClearLocal(){
  try{
    localStorage.removeItem(VOLAND_SAVE_KEY);
    localStorage.removeItem('voland_v1_heroes');
    localStorage.removeItem('voland_v1_gold');
  }catch(e){}
}

async function volandApi(path, method, body){
  const token = volandGetToken();
  const res = await fetch(VOLAND_API + path, {
    method: method || 'GET',
    headers: { 'Content-Type': 'application/json', ...(token ? { 'Authorization': 'Bearer ' + token } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data.error || 'api_error');
  return data;
}

// Регистрация - ВАЖНО: чистим чужой кеш ДО pull, чтобы сейв Ивана не залился на babulia
async function volandRegister(username, password){
  volandClearLocal(); // чистим сейв Ивана
  volandSetToken(null);
  const r = await volandApi('/auth/register', 'POST', { username, password });
  if(r.token) volandSetToken(r.token);
  if(r.username) volandSetUser(r.username);
  // После регистрации тянем с сервера - там пусто, создаем ПУСТОЙ сейв
  await volandPullProgress(true);
  return r;
}

async function volandLogin(username, password){
  volandClearLocal();
  volandSetToken(null);
  const r = await volandApi('/auth/login', 'POST', { username, password });
  if(r.token) volandSetToken(r.token);
  if(r.username) volandSetUser(r.username);
  await volandPullProgress(true);
  return r;
}

function volandLogout(){
  volandClearLocal();
  volandSetToken(null);
  volandSetUser(null);
}

// Pull: если на сервере пусто - ставим ПУСТОЙ сейв, НЕ создаем Isidora
async function volandPullProgress(isAfterAuth){
  try{
    const r = await volandApi('/progress/load', 'GET');
    if(r && r.data){
      volandSetLocalSave(r.data);
      return r.data;
    }
    // На сервере пусто - новый игрок
    const empty = volandEmptySave();
    volandSetLocalSave(empty);
    // Пуш пустого сейва, чтобы на сервере тоже был пустой аккаунт
    await volandPushProgress(empty);
    return empty;
  }catch(e){
    // Нет сети - не создаем Isidora, отдаем пустой
    const local = volandGetLocalSave();
    if(local) return local;
    const empty = volandEmptySave();
    volandSetLocalSave(empty);
    return empty;
  }
}

async function volandPushProgress(data){
  const toSend = data || volandGetLocalSave() || volandEmptySave();
  try{
    await volandApi('/progress/save', 'POST', { data: toSend });
  }catch(e){}
  return toSend;
}

// Для консоли - добавить золото только текущему игроку
window.volandAddGold = async function(amount){
  const save = volandGetLocalSave() || volandEmptySave();
  save.gold = (save.gold || 0) + (amount || 0);
  volandSetLocalSave(save);
  await volandPushProgress(save);
  return save.gold;
};

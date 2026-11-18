
// sync-v5.js - чистит ВСЕ ключи voland_v1_*
// Фикс: игра хранит сейв в нескольких ключах, а не в одном voland_v1_save.
// Поэтому при регистрации нового игрока надо чистить все voland_v1_*.

const VOLAND_API = '/api';
const VOLAND_TOKEN_KEY = 'voland_token';
const VOLAND_USER_KEY = 'voland_user';

function volandGetToken(){ try{ return localStorage.getItem(VOLAND_TOKEN_KEY); }catch(e){ return null; } }
function volandSetToken(t){ try{ if(t) localStorage.setItem(VOLAND_TOKEN_KEY, t); else localStorage.removeItem(VOLAND_TOKEN_KEY); }catch(e){} }
function volandGetUser(){ try{ return localStorage.getItem(VOLAND_USER_KEY); }catch(e){ return null; } }
function volandSetUser(u){ try{ if(u) localStorage.setItem(VOLAND_USER_KEY, u); else localStorage.removeItem(VOLAND_USER_KEY); }catch(e){} }

// Собрать весь сейв игры - все ключи voland_v1_*
function volandGetLocalSave(){
  try{
    const out = {};
    for(let i=0;i<localStorage.length;i++){
      const k = localStorage.key(i);
      if(k && k.indexOf('voland_v1_')===0) out[k]=localStorage.getItem(k);
    }
    return out;
  }catch(e){ return {}; }
}

function volandSetLocalSave(data){
  try{
    if(!data) return;
    for(const k in data){
      if(k.indexOf('voland_v1_')===0) localStorage.setItem(k, data[k]);
    }
  }catch(e){}
}

// ПУСТОЙ сейв - все ключи пустые, без isidora, без золота
function volandEmptySave(){
  return {
    "voland_v1_gold": "0",
    "voland_v1_hero": "",
    "voland_v1_name": "",
    "voland_v1_saves": "[]"
  };
}

// Чистим ВСЕ ключи voland_v1_* - это главное исправление
function volandClearLocal(){
  try{
    const toDel = [];
    for(let i=0;i<localStorage.length;i++){
      const k = localStorage.key(i);
      if(k && k.indexOf('voland_v1_')===0) toDel.push(k);
    }
    toDel.forEach(k=>localStorage.removeItem(k));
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

async function volandRegister(username, password){
  volandClearLocal(); // чистим ВЕСЬ сейв Ивана
  volandSetToken(null);
  const r = await volandApi('/auth/register', 'POST', { username, password });
  if(r.token) volandSetToken(r.token);
  if(r.username) volandSetUser(r.username);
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

async function volandPullProgress(){
  try{
    const r = await volandApi('/progress/load', 'GET');
    if(r && r.data && Object.keys(r.data).length){
      volandSetLocalSave(r.data);
      return r.data;
    }
    const empty = volandEmptySave();
    volandSetLocalSave(empty);
    await volandPushProgress(empty);
    return empty;
  }catch(e){
    const local = volandGetLocalSave();
    if(local && Object.keys(local).length) return local;
    const empty = volandEmptySave();
    volandSetLocalSave(empty);
    return empty;
  }
}

async function volandPushProgress(data){
  const toSend = data || volandGetLocalSave() || volandEmptySave();
  try{ await volandApi('/progress/save', 'POST', { data: toSend }); }catch(e){}
  return toSend;
}

window.volandAddGold = async function(amount){
  const save = volandGetLocalSave();
  const cur = parseInt(save["voland_v1_gold"]||"0",10)||0;
  const next = cur + (amount||0);
  localStorage.setItem("voland_v1_gold", String(next));
  await volandPushProgress(volandGetLocalSave());
  return next;
};

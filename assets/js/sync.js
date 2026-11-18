// VOLAND SYNC v6 — ЕДИНЫЙ ИСТОЧНИК ОНЛАЙНА. 1 герой на аккаунт.
// Канон, который чинит все прошлые баги:
// 1) Токен только voland_v1_token / voland_v1_username. Старые voland_token / voland_user больше нигде не читаются.
// 2) Эндпоинты только /api/auth/register, /api/auth/login, /api/load, /api/save. Дубли /api/register и /api/login удалены.
// 3) Этот файл подключается на ВСЕХ страницах после storage.js. Раньше его грузили только index и page14,
//    поэтому page2-page13 вообще никогда не отправляли сейв на сервер.
// 4) Каждый volandSaveSaves() автоматически ставит сейв в очередь на отправку (debounce 800 мс).
//    Раньше сейв писался только в localStorage и никуда не уходил, кроме volandAddGold.
// 5) Pull больше не затирает локальный прогресс пустым серверным сейвом. Работает по updatedAt: побеждает более свежий.
// 6) Register/Login больше не чистят локальные данные ДО успешного ответа сервера. Чистка только после успеха.

const VOLAND_API = '/api';
const VOLAND_TOKEN_KEY = 'voland_v1_token';
const VOLAND_USER_KEY = 'voland_v1_username';
const VOLAND_UPDATED_KEY = 'voland_v1_updated_at';
const VOLAND_SYNC_DEBOUNCE_MS = 800;

function volandGetToken(){ try{ return localStorage.getItem(VOLAND_TOKEN_KEY); }catch(e){ return null; } }
function volandSetToken(t){ try{ if(t) localStorage.setItem(VOLAND_TOKEN_KEY, t); else localStorage.removeItem(VOLAND_TOKEN_KEY); }catch(e){} }
function volandGetUser(){ try{ return localStorage.getItem(VOLAND_USER_KEY); }catch(e){ return null; } }
function volandSetUser(u){ try{ if(u) localStorage.setItem(VOLAND_USER_KEY, u); else localStorage.removeItem(VOLAND_USER_KEY); }catch(e){} }
function volandGetUpdatedAt(){ try{ return parseInt(localStorage.getItem(VOLAND_UPDATED_KEY)||'0',10)||0; }catch(e){ return 0; } }
function volandTouchUpdatedAt(){ try{ localStorage.setItem(VOLAND_UPDATED_KEY, String(Date.now())); }catch(e){} return volandGetUpdatedAt(); }

// Собрать ВЕСЬ сейв: все ключи voland_* и voland_v1_* (кроме токена и имени аккаунта).
// Раньше собирались только voland_v1_*, поэтому терялись voland_missions_*, voland_p2p_*, voland_location и т.п.
function volandGetLocalSave(){
  try{
    const out = {};
    for(let i=0;i<localStorage.length;i++){
      const k = localStorage.key(i);
      if(!k) continue;
      if(k===VOLAND_TOKEN_KEY || k===VOLAND_USER_KEY) continue;
      if(k.indexOf('voland_v1_')===0 || k.indexOf('voland_')===0) out[k]=localStorage.getItem(k);
    }
    return out;
  }catch(e){ return {}; }
}
function volandSetLocalSave(data){
  try{
    if(!data) return;
    for(const k in data){
      if(k===VOLAND_TOKEN_KEY || k===VOLAND_USER_KEY) continue;
      if(k.indexOf('voland_v1_')===0 || k.indexOf('voland_')===0) localStorage.setItem(k, data[k]);
    }
  }catch(e){}
}
function volandEmptySave(){
  return { "voland_v1_gold":"0", "voland_v1_hero":"", "voland_v1_name":"", "voland_v1_saves":"[]", "voland_v1_active":"0", "voland_v1_updated_at": String(Date.now()) };
}
// Чистим только ИГРОВЫЕ ключи, токен и имя аккаунта не трогаем. Язык voland_lang тоже сохраняем.
function volandClearGameLocal(){
  try{
    const toDel=[];
    for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);
      if(!k) continue;
      if(k===VOLAND_TOKEN_KEY || k===VOLAND_USER_KEY || k==='voland_lang') continue;
      if(k.indexOf('voland_v1_')===0 || k.indexOf('voland_')===0) toDel.push(k);
    }
    toDel.forEach(k=>localStorage.removeItem(k));
  }catch(e){}
}
function volandClearLocal(){ volandClearGameLocal(); }

async function volandApi(path, method, body){
  const token = volandGetToken();
  const res = await fetch(VOLAND_API + path, {
    method: method || 'GET',
    headers: { 'Content-Type':'application/json', ...(token ? { 'Authorization':'Bearer '+token } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(()=>({}));
  if(res.status===401){
    // Токен протух: не стираем прогресс, просто разлогиниваем. Прогресс останется в localStorage до следующего входа.
    try{ volandSetToken(null); volandSetUser(null); }catch(e){}
    throw new Error('unauthorized');
  }
  if(!res.ok) throw new Error(data.error || data.message || 'api_error');
  return data;
}

// --- Регистрация / Вход: сначала успех сервера, потом чистим локальное и тянем сейв ---
async function volandAuthRegister(username, password){
  const r = await volandApi('/auth/register', 'POST', { username, password });
  if(!r.token) throw new Error('no_token');
  volandClearGameLocal();
  volandSetToken(r.token);
  if(r.username) volandSetUser(r.username);
  await volandPullProgress();
  return r;
}
async function volandAuthLogin(username, password){
  const r = await volandApi('/auth/login', 'POST', { username, password });
  if(!r.token) throw new Error('no_token');
  volandClearGameLocal();
  volandSetToken(r.token);
  if(r.username) volandSetUser(r.username);
  await volandPullProgress();
  return r;
}
function volandAuthLogout(){
  // Выход НЕ стирает локальный прогресс. Иначе при случайном выходе теряется всё, что не успело уйти на сервер.
  // Полное стирание героя — только отдельной кнопкой удаления героя.
  volandSetToken(null);
  volandSetUser(null);
}

// Алиасы для старого кода: volandRegister/Login = вызов канонических функций.
async function volandRegister(username, password){ return volandAuthRegister(username, password); }
async function volandLogin(username, password){ return volandAuthLogin(username, password); }
function volandLogout(){ return volandAuthLogout(); }

// --- Pull: сравнение по updatedAt ---
async function volandPullProgress(){
  const local = volandGetLocalSave();
  const localTs = volandGetUpdatedAt();
  const hasLocalHero = (()=>{ try{ const s=JSON.parse(local['voland_v1_saves']||'[]'); return Array.isArray(s) && s.length>0 && !!s[0]; }catch(e){ return false; } })();
  try{
    const r = await volandApi('/load', 'GET');
    const serverData = r && r.data ? r.data : null;
    const serverTs = parseInt((r && (r.updatedAt || r.updated_at)) || (serverData && (serverData[VOLAND_UPDATED_KEY]||'')) || '0', 10) || 0;
    const hasServerHero = (()=>{ try{ if(!serverData) return false; const s=JSON.parse(serverData['voland_v1_saves']||'[]'); return Array.isArray(s) && s.length>0 && !!s[0]; }catch(e){ return false; } })();
    if(!serverData || Object.keys(serverData).length===0){
      // Сервер пустой. Если локально есть герой — НЕ затираем, а отправляем локальное на сервер.
      if(hasLocalHero){ await volandPushProgress(local); return local; }
      volandSetLocalSave(volandEmptySave());
      return volandEmptySave();
    }
    if(serverTs > localTs){
      volandSetLocalSave(serverData);
      if(serverTs) try{ localStorage.setItem(VOLAND_UPDATED_KEY, String(serverTs)); }catch(e){}
      return serverData;
    }
    if(localTs > serverTs && hasLocalHero){
      // Локальное свежее (играли офлайн) — отправляем его на сервер, сервер не трогаем.
      await volandPushProgress(local);
      return local;
    }
    // Равные метки или сервер свежее при пустом локальном — берём сервер, если там есть герой.
    if(hasServerHero || !hasLocalHero){ volandSetLocalSave(serverData); return serverData; }
    return local;
  }catch(e){
    // Нет связи — остаёмся на локальном, ничего не затираем.
    if(e && e.message==='unauthorized') throw e;
    return local;
  }
}

// --- Push: debounce + очередь + ретрай ---
let _volandPushTimer = null;
let _volandPushInFlight = false;
let _volandPushQueued = false;
let _volandPushFailCount = 0;
function volandSyncStatus(){ return { inFlight:_volandPushInFlight, queued:_volandPushQueued, fails:_volandPushFailCount, updatedAt: volandGetUpdatedAt() }; }
async function volandPushProgress(data){
  const toSend = data || volandGetLocalSave();
  try{
    const r = await volandApi('/save', 'POST', { data: toSend, updatedAt: volandGetUpdatedAt() });
    _volandPushFailCount = 0;
    if(r && (r.updatedAt || r.updated_at)){ try{ localStorage.setItem(VOLAND_UPDATED_KEY, String(r.updatedAt || r.updated_at)); }catch(e){} }
    return toSend;
  }catch(e){
    _volandPushFailCount++;
    if(e && e.message==='unauthorized') throw e;
    // Сеть упала — не теряем, попробуем ещё раз при следующем сохранении и при возвращении на страницу.
    _volandPushQueued = true;
    return toSend;
  }
}
function volandSchedulePush(){
  try{
    if(!volandGetToken()) return;
    volandTouchUpdatedAt();
    if(_volandPushTimer) clearTimeout(_volandPushTimer);
    _volandPushTimer = setTimeout(async ()=>{
      if(_volandPushInFlight){ _volandPushQueued = true; return; }
      _volandPushInFlight = true;
      try{ await volandPushProgress(); }catch(e){}
      _volandPushInFlight = false;
      if(_volandPushQueued){ _volandPushQueued = false; volandSchedulePush(); }
    }, VOLAND_SYNC_DEBOUNCE_MS);
  }catch(e){}
}
// При возвращении на вкладку и при закрытии — допопытка отправить то, что не ушло.
try{
  document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='hidden'){ try{ if(volandGetToken()) volandPushProgress(); }catch(e){} } });
  window.addEventListener('beforeunload', ()=>{ try{ if(volandGetToken()){ const d=volandGetLocalSave(); const blob=new Blob([JSON.stringify({data:d, updatedAt: volandGetUpdatedAt()})],{type:'application/json'}); if(navigator.sendBeacon) navigator.sendBeacon(VOLAND_API+'/save', blob); } }catch(e){} });
  window.addEventListener('online', ()=>{ volandSchedulePush(); });
}catch(e){}

// --- Хук: каждый volandSaveSaves() теперь ещё и планирует отправку на сервер ---
(function(){
  try{
    if(typeof volandSaveSaves==='function' && !volandSaveSaves._volandOnlineWrapped){
      const orig = volandSaveSaves;
      const wrapped = function(saves){ const r = orig(saves); try{ volandSchedulePush(); }catch(e){} return r; };
      wrapped._volandOnlineWrapped = true;
      // Переопределяем глобально, чтобы все страницы и battle/engine это подхватили.
      volandSaveSaves = wrapped;
      if(typeof window!=='undefined') window.volandSaveSaves = wrapped;
    }
  }catch(e){}
})();

// Совместимость со старым кодом, который вызывал volandAddGold
window.volandAddGold = function(amount){
  try{
    var saves = JSON.parse(localStorage.getItem('voland_v1_saves')||'[]');
    var idx = parseInt(localStorage.getItem('voland_v1_active')||'0',10)||0;
    var cur = 0;
    if(saves[idx] && typeof saves[idx].gold !== 'undefined') cur = parseInt(saves[idx].gold)||0;
    else cur = parseInt(localStorage.getItem('voland_v1_gold')||'0',10)||0;
    var next = cur + (parseInt(amount)||0);
    if(next < 0) next = 0;
    if(saves[idx]) saves[idx].gold = next;
    localStorage.setItem('voland_v1_saves', JSON.stringify(saves));
    localStorage.setItem('voland_v1_gold', String(next));
    try{ volandSchedulePush(); }catch(e){}
    try{ if(typeof volandPushProgress==='function') volandPushProgress(); }catch(e){}
    return next;
  }catch(e){ return 0; }
};

// Страница 9 на сервере. Миссии, прогресс, клейм. Страница только показывает готовое.
// Опыт, уровень и очки считает только центр. Страница 9 сама опыт не считает.
// День входа тоже отмечает центр. Страница 9 только просит центр отметить день.
// Внешний вид не меняем, меняем только то, кто считает.
const fs = require('fs');
const path = require('path');
const { VOLAND_ITEMS } = require('./items.js');
const progress = require('./progress.js');

function loadMissions(){
  try{
    const p = path.join(__dirname, '..', 'assets', 'js', 'db', 'missions.js');
    const raw = fs.readFileSync(p, 'utf8');
    const m = raw.match(/VOLAND_MISSIONS\s*=\s*(\[[\s\S]*?\]);/);
    if(!m) return [];
    const fn = new Function('return ' + m[1]);
    return fn() || [];
  }catch(e){ return []; }
}
function loadGuildForUser(username){
  try{
    const p = path.join(__dirname, '..', 'data', 'guilds.json');
    if(!fs.existsSync(p)) return null;
    const raw = fs.readFileSync(p, 'utf8');
    if(!raw) return null;
    const guilds = JSON.parse(raw);
    for(const k in guilds){
      const g = guilds[k];
      if(Array.isArray(g.members) && g.members.includes(username)) return g;
      if(g.members && g.members[username]) return g;
    }
  }catch(e){}
  return null;
}
function itemTierKey(item){
  if(!item) return '';
  let raw = String(item.tier || item.rarity || item.color || item.quality || item.tierName || '').toLowerCase();
  if(raw==='green'||raw==='common'||raw==='1'||raw==='обычный') return 'green';
  if(raw==='blue'||raw==='rare'||raw==='2'||raw==='редкий') return 'blue';
  if(raw==='red'||raw==='epic'||raw==='3'||raw==='эпический') return 'red';
  if(raw==='gold'||raw==='golden'||raw==='legendary'||raw==='4'||raw==='легендарный') return 'gold';
  if(raw==='purple'||raw==='mythic'||raw==='5') return 'gold';
  return raw;
}
function getProgress(m, active){
  const ms = active.mission_stats || {};
  const killLoc = ms.kill_loc || {};
  if(m.type==='kill_mob'){
    const loc = String(m.loc||1);
    if(killLoc[loc]!==undefined) return parseInt(killLoc[loc])||0;
    if(killLoc[m.loc]!==undefined) return parseInt(killLoc[m.loc])||0;
    return 0;
  }
  if(m.type==='kill_boss') return parseInt(ms.kill_boss||0)||0;
  if(m.type==='kill_boss_diff'){
    const arr = ms.kill_boss_diff || [];
    if(Array.isArray(arr)) return arr.length;
    return 0;
  }
  if(m.type==='login'){
    const arr = ms.login_days || [];
    if(Array.isArray(arr)) return arr.length;
    return 1;
  }
  if(m.type==='collect_green'||m.type==='collect_blue'||m.type==='collect_red'||m.type==='collect_gold'){
    const want = m.type==='collect_green'?'green':m.type==='collect_blue'?'blue':m.type==='collect_red'?'red':'gold';
    const inv = active.inventory || [];
    const byId = new Map(VOLAND_ITEMS.map(it=>[String(it.id), it]));
    let cnt = 0;
    for(const entry of inv){
      const id = (typeof entry==='string') ? entry : (entry.id || entry.itemId || '');
      let item = null;
      if(entry && typeof entry==='object' && entry.tier) item = entry;
      else item = byId.get(String(id));
      if(item && itemTierKey(item)===want) cnt++;
    }
    return cnt;
  }
  if(m.type==='ult') return parseInt(ms.ult_uses||0)||0;
  return 0;
}
function buildVisible(active, guild){
  const all = loadMissions();
  const _doneSet = new Set();
  [active.missionsDone, active.missions_done, active.doneMissions].forEach(function(arr){ if(Array.isArray(arr)) arr.forEach(function(x){ _doneSet.add(parseInt(x)); }); });
  const done = Array.from(_doneSet);
  const hasGuild = !!guild;
  const mult = hasGuild ? {gold:1.1, xp:1.1} : {gold:1, xp:1};
  const byChain = {};
  const order = [];
  all.forEach(function(m){
    const ch = m.chain || ('single_'+m.id);
    if(!byChain[ch]){ byChain[ch]=[]; order.push(ch); }
    byChain[ch].push(m);
  });
  const visible = [];
  order.forEach(function(ch){
    const list = byChain[ch].slice().sort((a,b)=>a.id-b.id);
    const act = list.find(m=>!done.includes(parseInt(m.id)));
    if(act) visible.push(act);
    else if(list.length) visible.push(list[list.length-1]);
  });
  return visible.map(function(m){
    const isDone = done.includes(parseInt(m.id));
    const locked = m.prev ? !done.includes(parseInt(m.prev)) : false;
    const prog = getProgress(m, active);
    const target = m.target||1;
    const pct = Math.min(100, Math.floor(prog/target*100));
    const goldVal = Math.round((m.reward.gold||0)*mult.gold);
    const xpVal = Math.round((m.reward.xp||0)*mult.xp);
    return { id:m.id, name:m.name, eng:m.eng||m.name, icon:m.icon||'⭐', desc:m.desc||'', chain:m.chain||'', prev:m.prev||null, type:m.type||'', loc:m.loc||null, target:target, prog:prog, pct:pct, done:isDone, locked:locked, ready:!isDone && !locked && prog>=target, reward:{gold:goldVal, xp:xpVal, title:m.reward&&m.reward.title?m.reward.title:'', titleColor:(m.reward&&m.reward.titleColor)||'green'} };
  });
}
module.exports = function registerPage9(app, helpers){
  app.get('/api/page9', (req, res) => {
    const username = req.query.user || req.query.username || '';
    if(!username) return res.json({ ok:false, error:'Нет имени' });
    if(!helpers.checkToken(username, req.query.token)) return res.json({ ok:false, error:'Нет доступа' });
    const userData = helpers.battleGetUserData(username);
    if(!userData) return res.json({ ok:false, error:'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if(!active) return res.json({ ok:false, error:'Нет активного сейва' });
    if(!active.hero && !active.heroId) return res.json({ ok:false, error:'Нет героя в сейве' });
    // Центр отмечает день входа. Если сегодня уже есть в списке, центр ничего не добавит.
    // Это страховка, пока сервер не отмечает день при каждом сохранении.
    // После чистки сервера главный счет дня будет в сохранении, а тут останется только страховка.
    try{
      const dayRes = progress.noteLoginDay(active);
      if(dayRes && dayRes.added){
        helpers.battleSaveUserData(username, userData);
      }
    }catch(e){}
    const guild = helpers.battleGetGuildForUser ? helpers.battleGetGuildForUser(username) : loadGuildForUser(username);
    const missions = buildVisible(active, guild);
    return res.json({ ok:true, missions: missions });
  });
  app.post('/api/page9/claim', (req, res) => {
    const body = req.body || {};
    const username = body.username || '';
    if(!username) return res.json({ ok:false, error:'Нет имени' });
    if(!helpers.checkToken(username, body.token)) return res.json({ ok:false, error:'Нет доступа' });
    const userData = helpers.battleGetUserData(username);
    if(!userData) return res.json({ ok:false, error:'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if(!active) return res.json({ ok:false, error:'Нет активного сейва' });
    const all = loadMissions();
    const m = all.find(x=>parseInt(x.id)===parseInt(body.missionId));
    if(!m) return res.json({ ok:false, error:'Миссия не найдена' });
    const _dset = new Set();
    [active.missionsDone, active.missions_done, active.doneMissions].forEach(function(arr){ if(Array.isArray(arr)) arr.forEach(function(x){ _dset.add(parseInt(x)); }); });
    const done = Array.from(_dset);
    if(done.includes(parseInt(m.id))) return res.json({ ok:false, error:'Уже забрано' });
    if(m.prev && !done.includes(parseInt(m.prev))) return res.json({ ok:false, error:'Закрыто, нужен prev' });
    // Перед проверкой готовности центр отмечает день, чтобы миссия Новичок увидела сегодняшний день.
    try{ progress.noteLoginDay(active); }catch(e){}
    const prog = getProgress(m, active);
    if(prog < (m.target||1)) return res.json({ ok:false, error:'Не готово' });
    const guild = helpers.battleGetGuildForUser ? helpers.battleGetGuildForUser(username) : loadGuildForUser(username);
    const mult = guild ? 1.1 : 1;
    const goldAdd = Math.round((m.reward.gold||0)*mult);
    const xpAdd = Math.round((m.reward.xp||0)*mult);
    const newDone = done.concat([parseInt(m.id)]);
    active.missionsDone = newDone;
    active.missions_done = newDone;
    active.doneMissions = newDone;
    active.gold = (parseInt(active.gold||0)||0) + goldAdd;
    // Опыт, уровень, очки и золото за вехи считает только центр. Страница 9 сама опыт не прибавляет.
    const xpRes = progress.addExperience(active, xpAdd);
    if(m.reward && m.reward.title){
      active.title = m.reward.title;
      active.titleColor = m.reward.titleColor || 'green';
    }
    helpers.battleSaveUserData(username, userData);
    const missions = buildVisible(active, guild);
    const gainedGold = goldAdd + (xpRes && xpRes.extraGold ? xpRes.extraGold : 0);
    return res.json({ ok:true, missions: missions, gained:{gold:gainedGold, xp:xpAdd} });
  });
};

// Страница 3 на сервере. Считает статы, полосы, очки, карточки.
// Страница только показывает готовое и шлёт очки.
// Опыт, уровень, очки и вехи считает только центр. Страница 3 сама очки не считает.
// Починка старого сохранения тоже идет через центр и сразу сохраняется.
// Внешний вид не меняем, меняем только то, кто считает.
const fs = require('fs');
const path = require('path');
const { HEROES, getHero } = require('./heroes.js');
const { VOLAND_ITEMS } = require('./items.js');
const battle = require('./battle.js');
const progress = require('./progress.js');

const HP_REGEN_MS = 6*1000;
const MANA_REGEN_MS = 20*1000;
const STAMINA_REGEN_MS = 90*1000;

function getCurrentWithRegen(save, maxVal, curField, lastField, regenMs){
  var now = Date.now();
  var cur = save[curField];
  var last = save[lastField];
  if(typeof cur!=='number' || typeof last!=='number'){
    return {value:maxVal, last:now, changed:true};
  }
  var elapsed = now - last;
  if(elapsed<0) elapsed=0;
  var regen = Math.floor(elapsed / regenMs);
  if(regen>0 && cur<maxVal){
    var nv = Math.min(maxVal, cur+regen);
    var nl = last + regen*regenMs;
    if(nv>=maxVal) nl = now;
    return {value:nv, last:nl, changed:true};
  }
  return {value:Math.min(maxVal, cur), last:last, changed:false};
}

function fmtBonus(v, isPct){
  if(!v) return '';
  const s = Math.round(v * 100) / 100;
  if(s === 0) return '';
  return (s > 0 ? '+' : '') + s + (isPct ? '%' : '');
}
function loadGuildForUser(username){
  try{
    const p = path.join(__dirname, '..', 'data', 'guilds.json');
    if(!fs.existsSync(p)) return null;
    const raw = fs.readFileSync(p, 'utf8');
    if(!raw) return null;
    const guilds = JSON.parse(raw);
    for(const g of Object.values(guilds)){
      if(Array.isArray(g.members) && g.members.includes(username)) return g;
      if(g.members && g.members[username]) return g;
    }
  }catch(e){}
  return null;
}
function loadPvpWins(username, active){
  try{
    const p = path.join(__dirname, '..', 'data', 'pvp_ratings.json');
    if(fs.existsSync(p)){
      const raw = fs.readFileSync(p, 'utf8');
      const ratings = raw ? JSON.parse(raw) : {};
      const r = ratings ? ratings[username] : null;
      if(r && typeof r.wins === 'number') return r.wins;
    }
  }catch(e){}
  return typeof active.pvp === 'number' ? active.pvp : 0;
}
function buildPage3(username, userData, active, helpers){
  const heroId = active.hero || active.heroId || '';
  const hero = getHero(heroId);
  if(!hero) return { ok:false, error:'Герой не найден' };
  const guild = helpers.battleGetGuildForUser ? helpers.battleGetGuildForUser(username) : loadGuildForUser(username);
  const heroForCalc = { st: hero.stats };
  const calc = battle.calcStats(active, heroId, heroForCalc, VOLAND_ITEMS, guild);
  const cur = calc.cur;
  const gear = calc.equipBonus || {};
  const ptsB = calc.pointsBonus || {};
  const guildB = calc.guildBonus || {};
  const lvlInfo = calc.lvlInfo || { lvl: 1, cur: 0, need: 1000, pct: 0 };
  // Реген при загрузке страницы, раньше считался только при старте боя
  try{
    var hpReg = getCurrentWithRegen(active, cur.HP, 'hp_current', 'lastHPUpdate', HP_REGEN_MS);
    var manaReg = getCurrentWithRegen(active, cur.MANA, 'mana_current', 'lastMANAUpdate', MANA_REGEN_MS);
    var needSave = false;
    if(hpReg.changed && active.hp_current !== hpReg.value){
      active.hp_current = hpReg.value;
      active.lastHPUpdate = hpReg.last;
      needSave = true;
    }
    if(manaReg.changed && active.mana_current !== manaReg.value){
      active.mana_current = manaReg.value;
      active.lastMANAUpdate = manaReg.last;
      needSave = true;
    }
    // Стамина
    var maxStam = 100 + (guildB.STAM || 0);
    var stamCur = typeof active.stamina === 'number' ? active.stamina : 100;
    var stamLast = active.lastStaminaUpdate;
    if(typeof stamLast === 'number'){
      var elapsedStam = Date.now() - stamLast;
      if(elapsedStam < 0) elapsedStam = 0;
      var mult = 1 + ((guildB.REGEN || 0) / 100);
      var stamMs = Math.max(1000, Math.round(STAMINA_REGEN_MS / (mult > 0 ? mult : 1)));
      var stamRegen = Math.floor(elapsedStam / stamMs);
      if(stamRegen > 0 && stamCur < maxStam){
        var nvStam = Math.min(maxStam, stamCur + stamRegen);
        var nlStam = stamLast + stamRegen * stamMs;
        if(nvStam >= maxStam) nlStam = Date.now();
        active.stamina = nvStam;
        active.lastStaminaUpdate = nlStam;
        needSave = true;
      }
    }
    // Обрезка до нового максимума: при снятии шмота максимум падает, а текущее не должно оставаться выше максимума
    if(typeof active.hp_current === 'number' && active.hp_current > cur.HP){
      active.hp_current = cur.HP;
      active.lastHPUpdate = Date.now();
      needSave = true;
    }
    if(typeof active.mana_current === 'number' && active.mana_current > cur.MANA){
      active.mana_current = cur.MANA;
      active.lastMANAUpdate = Date.now();
      needSave = true;
    }
    if(typeof active.stamina === 'number' && active.stamina > (100 + (guildB.STAM || 0))){
      active.stamina = 100 + (guildB.STAM || 0);
      active.lastStaminaUpdate = Date.now();
      needSave = true;
    }
    if(needSave && helpers.battleSaveUserData){
      try{ helpers.battleSaveUserData(username, userData); }catch(e){}
    }
  }catch(e){}
  const profileName = active.name || username || heroId;
  const isParry = (cur.PARRY || 0) > 0;
  function statRow(label, value, gearV, ptsV, guildV, isPct){
    return { label, value: String(value) + (isPct ? '%' : ''), gear: fmtBonus(gearV, isPct), points: fmtBonus(ptsV, isPct), guild: fmtBonus(guildV, isPct) };
  }
  const stats = [
    statRow('HP', cur.HP, gear.HP, ptsB.HP, guildB.HP || 0, false),
    statRow('DEF', cur.DEF, gear.DEF, ptsB.DEF, guildB.DEF || 0, false),
    statRow('DAMAGE', cur.DMG, gear.DMG, ptsB.DMG, guildB.DMG || 0, false),
    statRow('MANA', cur.MANA, gear.MANA, ptsB.MANA, 0, false),
    statRow('CRIT', cur.CRIT, gear.CRIT, ptsB.CRIT, guildB.CRIT || 0, true),
    statRow(isParry ? 'PARRY' : 'DODGE', isParry ? cur.PARRY : cur.DODGE, isParry ? gear.PARRY : gear.DODGE, isParry ? ptsB.PARRY : ptsB.DODGE, 0, true)
  ];
  const curHP = typeof active.hp_current === 'number' ? active.hp_current : cur.HP;
  const curMANA = typeof active.mana_current === 'number' ? active.mana_current : cur.MANA;
  const curSTAM = typeof active.stamina === 'number' ? active.stamina : 100;
  const maxSTAM = 100 + (guildB.STAM || 0);
  function pctOf(v, max){
    if(!max) return 0;
    let p = Math.round(v / max * 100);
    if(p < 0) p = 0;
    if(p > 100) p = 100;
    return p;
  }
  const bars = [
    { label: 'HP', kind: 'hp', cur: curHP, max: cur.HP, pct: pctOf(curHP, cur.HP) },
    { label: 'MANA', kind: 'mana', cur: curMANA, max: cur.MANA, pct: pctOf(curMANA, cur.MANA) },
    { label: 'STAMINA', kind: 'stamina', cur: curSTAM, max: maxSTAM, pct: pctOf(curSTAM, maxSTAM) },
    { label: 'XP', kind: 'xp', cur: lvlInfo.cur, max: lvlInfo.need, pct: lvlInfo.pct }
  ];
  // Миссии: берём объединение обоих полей, иначе клейм из page9 не виден
  const _doneSet = new Set();
  if (Array.isArray(active.missions_done)) active.missions_done.forEach(function(x){ _doneSet.add(parseInt(x)); });
  if (Array.isArray(active.missionsDone)) active.missionsDone.forEach(function(x){ _doneSet.add(parseInt(x)); });
  if (Array.isArray(active.doneMissions)) active.doneMissions.forEach(function(x){ _doneSet.add(parseInt(x)); });
  const missionsDone = _doneSet.size;
  const missionsTotal = 51;
  const kills = typeof active.kills === 'number' ? active.kills : 0;
  const pvp = loadPvpWins(username, active);
  // Время в игре: добавляем время с прошлого захода на страницу 3
  let playMins = typeof active.playMinutes === 'number' ? active.playMinutes : 0;
  try{
    const nowMs = Date.now();
    const lastMs = typeof active.lastPlayUpdate === 'number' ? active.lastPlayUpdate : null;
    if(lastMs){
      let deltaMs = nowMs - lastMs;
      if(deltaMs < 0) deltaMs = 0;
      let addMin = 0;
      if(deltaMs > 30*60*1000){ addMin = 1; } // вернулся после долгого перерыва — считаем как заход, а не как сутки игры
      else { addMin = Math.floor(deltaMs / 60000); }
      if(addMin > 0){
        playMins = playMins + addMin;
        active.playMinutes = playMins;
        try{ if(helpers.battleSaveUserData) helpers.battleSaveUserData(username, userData); }catch(e){}
      }
    }
    active.lastPlayUpdate = nowMs;
    try{ if(helpers.battleSaveUserData) helpers.battleSaveUserData(username, userData); }catch(e){}
  }catch(e){}
  const playText = playMins < 60 ? '<1h' : Math.floor(playMins / 60) + 'h';
  const extra = [
    { icon: '⏱', label: 'ВРЕМЯ В ИГРЕ', value: playText, sub: playMins + ' мин • в игре', link: '' },
    { icon: '📜', label: 'МИССИИ', value: missionsDone + '/' + missionsTotal, sub: Math.round(missionsDone / missionsTotal * 100) + '% выполнено', link: './page9.html' },
    { icon: '💀', label: 'УБИЙСТВА МОБОВ', value: String(kills), sub: 'монстров убито', link: '' },
    { icon: '⚔', label: 'ПОБЕДЫ В ПВП', value: String(pvp), sub: 'побед на арене', link: '' }
  ];
  // Очки: считает только центр. Страница 3 только показывает готовый итог.
  // Починка старого сохранения, где очко потеряно, тоже идет через центр и сразу сохраняется.
  // Раньше страница 3 сама считала ожидаемые очки в памяти и не сохраняла, поэтому очко пропадало.
  let pointsInfo = null;
  try{
    const repair = progress.repairPoints(active);
    if(repair && repair.fixed){
      if(helpers.battleSaveUserData) helpers.battleSaveUserData(username, userData);
    }
    pointsInfo = progress.getPointsInfo(active);
  }catch(e){
    pointsInfo = { total: parseInt(active.stat_points || 0) || 0, spent: 0, remaining: 0, alloc: { HP:0, DEF:0, DMG:0, MANA:0, CRIT:0, DODGE:0, PARRY:0 } };
  }
  const alloc = pointsInfo.alloc || { HP:0, DEF:0, DMG:0, MANA:0, CRIT:0, DODGE:0, PARRY:0 };
  const totalPoints = pointsInfo.total || 0;
  const remaining = pointsInfo.remaining;
  const rows = [
    { key: 'HP', name: 'HP', per: '1 очко = +30 HP', max: 20, bonus: (alloc.HP * 30) + '' },
    { key: 'DEF', name: 'DEF', per: '1 очко = +5 DEF', max: 20, bonus: (alloc.DEF * 5) + '' },
    { key: 'DMG', name: 'DMG', per: '1 очко = +10 DMG', max: 20, bonus: (alloc.DMG * 10) + '' },
    { key: 'MANA', name: 'MANA', per: '1 очко = +20 MANA', max: 20, bonus: (alloc.MANA * 20) + '' },
    { key: 'CRIT', name: 'CRIT', per: '1 очко = +0,5% CRIT', max: 20, bonus: (alloc.CRIT * 0.5).toFixed(1) + '%' },
    { key: isParry ? 'PARRY' : 'DODGE', name: isParry ? 'PARRY' : 'DODGE', per: '1 очко = +0,5% ' + (isParry ? 'PARRY' : 'DODGE'), max: 20, bonus: ((isParry ? alloc.PARRY : alloc.DODGE) * 0.5).toFixed(1) + '%' }
  ];
  return {
    ok: true,
    hero: { img: hero.img, name: String(profileName).toUpperCase(), title: hero.role },
    guildName: guild && guild.name ? String(guild.name) : '',
    level: { lvl: lvlInfo.lvl, cur: lvlInfo.cur, need: lvlInfo.need, pct: lvlInfo.pct },
    stats, bars, extra,
    points: { remaining, alloc, rows, autoLabel: hero.autoLabel }
  };
}
module.exports = function registerPage3(app, helpers){
  app.get('/api/page3', (req, res) => {
    const username = req.query.user || req.query.username || '';
    if(!username) return res.json({ ok:false, error:'Нет имени' });
    const token = req.query.token || '';
    if(token && helpers.checkToken && !helpers.checkToken(username, token)) return res.json({ ok:false, error:'Нет доступа' });
    const userData = helpers.battleGetUserData(username);
    if(!userData) return res.json({ ok:false, error:'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if(!active) return res.json({ ok:false, error:'Нет активного сейва' });
    if(!active.hero && !active.heroId) return res.json({ ok:false, error:'Нет героя в сейве' });
    return res.json(buildPage3(username, userData, active, helpers));
  });
  app.post('/api/page3/points', (req, res) => {
    const body = req.body || {};
    const username = body.user || body.username || '';
    if(!username) return res.json({ ok:false, error:'Нет имени' });
    if(!helpers.checkToken || !helpers.checkToken(username, body.token)) return res.json({ ok:false, error:'Нет доступа' });
    const userData = helpers.battleGetUserData(username);
    if(!userData) return res.json({ ok:false, error:'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if(!active) return res.json({ ok:false, error:'Нет активного сейва' });
    const alloc = body.alloc || {};
    const keys = ['HP','DEF','DMG','MANA','CRIT','DODGE','PARRY'];
    const next = {};
    for(const k of keys){
      const v = parseInt(alloc[k] || 0) || 0;
      if(v < 0 || v > 20) return res.json({ ok:false, error:'Очки вне пределов' });
      next[k] = v;
    }
    const saved = active.stat_alloc || active.statAlloc || {};
    let isReset = true;
    for(const k of keys){ if(next[k] !== 0) isReset = false; }
    if(!isReset){
      for(const k of keys){
        const savedV = parseInt(saved[k] || 0) || 0;
        if(next[k] < savedV) return res.json({ ok:false, error:'Снять очки можно только через сброс' });
      }
    }
    // Всего очков спрашиваем только у центра, страница 3 сама не считает.
    let total = 0;
    try{
      const info = progress.getPointsInfo(active);
      total = info.total;
    }catch(e){
      total = parseInt(active.stat_points || 0) || 0;
    }
    let spent = 0;
    for(const k of keys) spent += next[k];
    if(spent > total) return res.json({ ok:false, error:'Не хватает очков' });
    active.stat_alloc = next;
    delete active.statAlloc;
    helpers.battleSaveUserData(username, userData);
    return res.json({ ok:true });
  });
};

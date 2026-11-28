// Страница 3 на сервере. Считает статы, полосы, очки, карточки.
// Страница только показывает готовое и шлёт очки.
const fs = require('fs');
const path = require('path');
const { HEROES, getHero } = require('./heroes.js');
const { VOLAND_ITEMS } = require('./items.js');
const battle = require('./battle.js');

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
  const missionsDone = Array.isArray(active.missions_done) ? active.missions_done.length : (Array.isArray(active.missionsDone) ? active.missionsDone.length : 0);
  const missionsTotal = 40;
  const kills = typeof active.kills === 'number' ? active.kills : 0;
  const pvp = typeof active.pvp === 'number' ? active.pvp : 0;
  const playMins = typeof active.playMinutes === 'number' ? active.playMinutes : 0;
  const playText = playMins < 60 ? '<1h' : Math.floor(playMins / 60) + 'h';
  const extra = [
    { icon: '⏱', label: 'ВРЕМЯ В ИГРЕ', value: playText, sub: playMins + ' мин • в игре', link: '' },
    { icon: '📜', label: 'МИССИИ', value: missionsDone + '/' + missionsTotal, sub: Math.round(missionsDone / missionsTotal * 100) + '% выполнено', link: './page9.html' },
    { icon: '💀', label: 'УБИЙСТВА МОБОВ', value: String(kills), sub: 'монстров убито', link: '' },
    { icon: '⚔', label: 'ПОБЕДЫ В ПВП', value: String(pvp), sub: 'побед на арене', link: '' }
  ];
  const allocSrc = active.stat_alloc || active.statAlloc || {};
  const alloc = {
    HP: parseInt(allocSrc.HP || 0) || 0,
    DEF: parseInt(allocSrc.DEF || 0) || 0,
    DMG: parseInt(allocSrc.DMG || 0) || 0,
    MANA: parseInt(allocSrc.MANA || 0) || 0,
    CRIT: parseInt(allocSrc.CRIT || 0) || 0,
    DODGE: parseInt(allocSrc.DODGE || 0) || 0,
    PARRY: parseInt(allocSrc.PARRY || 0) || 0
  };
  const totalPoints = parseInt(active.stat_points || 0) || 0;
  let spent = 0;
  for(const k in alloc) spent += alloc[k];
  const remaining = totalPoints - spent;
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
    hero: { img: hero.img, name: String(profileName).toUpperCase(), title: hero.name + ' • ' + hero.role },
    level: { lvl: lvlInfo.lvl, cur: lvlInfo.cur, need: lvlInfo.need, pct: lvlInfo.pct },
    stats, bars, extra,
    points: { remaining, alloc, rows, autoLabel: hero.autoLabel }
  };
}
module.exports = function registerPage3(app, helpers){
  app.get('/api/page3', (req, res) => {
    const username = req.query.user || req.query.username || '';
    if(!username) return res.json({ ok:false, error:'Нет имени' });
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
    let spent = 0;
    for(const k of keys) spent += next[k];
    const total = parseInt(active.stat_points || 0) || 0;
    if(spent > total) return res.json({ ok:false, error:'Не хватает очков' });
    active.stat_alloc = next;
    delete active.statAlloc;
    helpers.battleSaveUserData(username, userData);
    return res.json({ ok:true });
  });
};

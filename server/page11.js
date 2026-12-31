// Версия 3: Архимаг даёт бонус урона ульты и в PvP, бонусы титулов берутся из центра progress и переносятся в движок боя. Локационный титул и Убийца Титанов в PvP не действуют. Остальная механика без изменений.
// Страница 11 на сервере. Реальный ПВП: вызовы, бой по ходам, рейтинг, стамина. Бот на сервере, через тот же движок.
// Действия только буквами Q, W, E, R, T, U, I. Y Аптечка видна на клиенте, но в PvP не принимается. Цифр-действий нет.
// Стан здесь не снимается при пропуске хода: только consumeStunSkip из движка, снятие в конце раунда. Иначе оглушённый парировал/уклонялся в том же раунде после пропуска.
// Мана бота в PvP с ботом x2: бот не экономит ману и без этого быстро остаётся только с обычной атакой. Игрока, реальный PvP и другие режимы это не касается.
const fs = require('fs');
const path = require('path');
const { getHero, HEROES } = require('./heroes.js');
const { VOLAND_ITEMS } = require('./items.js');
const battle = require('./battle.js');
const progress = require('./progress.js');
function parseSkillMult(desc, fallback){ try{ var m = String(desc||'').match(/(\d+)\s*%/); if(m) return parseInt(m[1],10)/100; }catch(e){} return fallback; }
function getRealSkills(heroId){ return battle.getHeroBattleSkills(heroId); }
// ==== ОДНА БАЗА ДЛЯ ОБОИХ РЕЖИМОВ ====
// Один движок, один журнал, одна конвертация боец <-> движок.
// Бот и реальный бой используют одни и те же функции, а не две копии.
function pushBattleLog(b, msg, type){ if(!b) return; var clean = sanitizeLogMsg(b, msg); b.log.push({t: clean, text: clean, msg: clean, type: type||'hit'}); }
function heroNameOf(b, username){ if(!b) return username||''; if(b.p1 && b.p1.username===username) return b.p1.heroName||b.p1.heroClass||b.p1.hero||username; if(b.p2 && b.p2.username===username) return b.p2.heroName||b.p2.heroClass||b.p2.hero||username; return username||''; }
function sanitizeLogMsg(b, msg){ try{ if(!b || !msg || typeof msg!=='string') return msg; var out=msg; if(b.p1 && b.p1.username && b.p1.heroName && b.p1.username!==b.p1.heroName){ out=out.split(b.p1.username).join(b.p1.heroName); } if(b.p2 && b.p2.username && b.p2.heroName && b.p2.username!==b.p2.heroName){ out=out.split(b.p2.username).join(b.p2.heroName); } return out; }catch(e){ return msg; } }
function pushRoundHeader(b){ if(!b) return; var h='--- РАУНД '+(b.round||1)+' ---'; if(!b.log) b.log=[]; for(var i=b.log.length-1;i>=0;i--){ var t=b.log[i]?(b.log[i].t||b.log[i].text||b.log[i].msg||''):''; if(t.indexOf('--- РАУНД')===0){ if(t===h) return; break; } } pushBattleLog(b, h, 'hit'); }
function pushTimeoutLog(b, fromUsername, toUsername){ pushBattleLog(b, 'Время вышло, ход переходит от '+heroNameOf(b, fromUsername)+' к '+heroNameOf(b, toUsername), 'hit'); }
function toEngineUnified(f){
  try{
    var eng=(battle.makeFighter ? battle.makeFighter({hero:f.hero, name:f.heroName||f.username, baseDmg:(f.stats&&f.stats.DMG)||20, baseDef:(f.stats&&f.stats.DEF)||10, baseCrit:(f.stats&&f.stats.CRIT)||5, baseDodge:(f.stats&&f.stats.DODGE)||0, baseParry:(f.stats&&f.stats.PARRY)||0, maxHp:f.maxHp||1000, hp:f.hp, maxMana:f.maxMana||100, mana:f.mana, titleBonuses:f.titleBonuses||null, titleLoc:null}) : null);
    if(!eng) return null;
    eng.hp=f.hp; eng.maxHp=f.maxHp; eng.mana=f.mana; eng.maxMana=f.maxMana;
    eng.cd={Q:0,W:0,E:0,R:0,T:0,Y:0,U:0,I:0};
    if(f.cooldowns){ for(var k in f.cooldowns){ if(eng.cd[k]!==undefined) eng.cd[k]=f.cooldowns[k]||0; } }
    if(f.engine){ for(var kk in f.engine){ if(kk!=='hp'&&kk!=='mana'&&kk!=='cd') eng[kk]=f.engine[kk]; } }
    if(Array.isArray(eng.burnList)) eng.burnList = eng.burnList.map(function(d){ return {source:d.source, pct:d.pct, turns:d.turns}; });
    if(Array.isArray(eng.lavaList)) eng.lavaList = eng.lavaList.map(function(d){ return {source:d.source, pct:d.pct, turns:d.turns}; });
    eng.baseDmg=(f.stats&&f.stats.DMG)||20; eng.baseDef=(f.stats&&f.stats.DEF)||10;
    return eng;
  }catch(e){ return null; }
}
function fromEngineUnified(f, eng){
  try{
    f.hp=Math.max(0, eng.hp); f.mana=Math.max(0, eng.mana);
    f.maxHp=eng.maxHp;
    f.cooldowns={}; for(var key in eng.cd){ if(eng.cd[key]>0) f.cooldowns[key]=eng.cd[key]; }
    var keep={};
    ['baseMaxHp','avatarBonusHp','wolfBonusHp','shield','shieldExplodeMult','shieldExplodeDone','blockTurns','bastionTurns','invulnTurns','invisTurns','fearTurns','dmgDown','defDown','stunTurns','stunSkipped','poisonTurns','poisonPct','poisonSource','bleedTurns','bleedPct','bleedSource','burnTurns','burnPct','burnList','lavaTurns','lavaPct','lavaList','markTurns','hawkEyeTurns','wolfTurns','avatarTurns','linkTurns','spirits','skeletons','skeletonsArmy','skeletonsArmyTurns','skeletonsBomber','sphereTurns','spherePerHit','stormTurns','stormPerHit','meteorTurns','meteorMult','doomsdayTurns','doomsdayCount','prisonTurns','prisonMult','summonBonusTurns','summonBonusPct','passiveShieldUsed','timeWarpStacks','spellCount','attackCount','nextCrit','dmgBonus','defBonus','critBonus','dodgeBonus','parryBonus','medkitUsed','furiaTurns','pantsirTurns','graveChillTurns','lionRoarTurns','deathMarkTurns','timeLoopTurns','ashTurns','wolfLungeParryTurns','turnBegun','titleBonuses','titleLoc','isBoss','stormUlt','doomsdayUlt','meteorUlt','skeletonsArmyUlt','poisonUlt','bleedUlt'].forEach(function(k){ keep[k]=eng[k]; });
    f.engine=keep;
  }catch(e){}
}
function pvpToEngine(f){ return toEngineUnified(f); }
function pvpFromEngine(f, eng){ return fromEngineUnified(f, eng); }
function doPvpEndRound(b){ try{ var e1=pvpToEngine(b.p1); var e2=pvpToEngine(b.p2); if(!e1||!e2) return; var tmpLog=[]; var tmpBattle={player:e1, enemy:e2, turn:b.turnNum||1, log:tmpLog}; if(battle.pvpEndRoundEffects) battle.pvpEndRoundEffects(tmpBattle); tmpLog.forEach(function(le){ if(le.type==='round') return; pushBattleLog(b, le.msg||'', le.type||'hit'); }); pvpFromEngine(b.p1, e1); pvpFromEngine(b.p2, e2); }catch(e){ console.log('конец раунда ошибка', e.message); } }
function checkTurnTimeout(pvp, b){ try{ if(!b||b.status!=='active') return false; if(!b.lastTurnAt){ b.lastTurnAt=Date.now(); return false; } var now=Date.now(); if(now-b.lastTurnAt<10000) return false; var cur=b.turn; var nxt=(b.p1.username===cur)?b.p2.username:b.p1.username; pushTimeoutLog(b, cur, nxt); b.turn=nxt; b.lastTurnAt=now; b.turnNum=(b.turnNum||1)+1; b.actionsInRound=(b.actionsInRound||0)+1; if(b.actionsInRound>=2){ b.actionsInRound=0; b.round=(b.round||1)+1; doPvpEndRound(b); pushRoundHeader(b); } if(typeof savePvp==='function'&&pvp) savePvp(pvp); return true; }catch(e){ return false; } }

const PVP_FILE = path.join(__dirname, '..', 'data', 'pvp.json');
const RATINGS_FILE = path.join(__dirname, '..', 'data', 'pvp_ratings.json');
function loadPvp(){
  try{
    if(!fs.existsSync(PVP_FILE)) return {challenges:[], battles:[]};
    const raw = fs.readFileSync(PVP_FILE, 'utf8');
    if(!raw) return {challenges:[], battles:[]};
    const j = JSON.parse(raw);
    if(!j.challenges) j.challenges = [];
    if(!j.battles) j.battles = [];
    return j;
  }catch(e){ return {challenges:[], battles:[]}; }
}
function savePvp(d){
  try{ fs.writeFileSync(PVP_FILE, JSON.stringify(d, null, 2)); }catch(e){}
}
function loadRatings(){
  try{
    if(!fs.existsSync(RATINGS_FILE)) return {};
    const raw = fs.readFileSync(RATINGS_FILE, 'utf8');
    if(!raw) return {};
    const j = JSON.parse(raw);
    return j || {};
  }catch(e){ return {}; }
}
var botBattles = {};
function saveRatings(r){
  try{ fs.writeFileSync(RATINGS_FILE, JSON.stringify(r, null, 2)); }catch(e){}
}
const ONLINE_FILE = path.join(__dirname, '..', 'data', 'pvp_online.json');
function loadOnline(){ try{ if(!fs.existsSync(ONLINE_FILE)) return {}; const raw = fs.readFileSync(ONLINE_FILE, 'utf8'); if(!raw) return {}; return JSON.parse(raw) || {}; }catch(e){ return {}; } }
function saveOnline(o){ try{ fs.writeFileSync(ONLINE_FILE, JSON.stringify(o, null, 2)); }catch(e){} }
function touchOnline(username){ try{ if(!username) return; var on=loadOnline(); on[username]=Date.now(); var now=Date.now(); for(var k in on){ if(now-on[k]>5*60*1000) delete on[k]; } saveOnline(on); }catch(e){} }
function resolveUsernameByName(name, helpers){
  if(!name) return '';
  try{
    const usersFile = path.join(__dirname, '..', 'data', 'users.json');
    let users = {};
    try{ if(fs.existsSync(usersFile)) users = JSON.parse(fs.readFileSync(usersFile, 'utf8') || '{}'); }catch(e){}
    if(users[name]) return name;
    const onlineMap = loadOnline();
    let found = '';
    let foundOnline = '';
    for(const u of Object.keys(users)){
      const ud = helpers.battleGetUserData(u);
      if(!ud) continue;
      const a = helpers.battleGetActiveSave(ud);
      if(!a) continue;
      if((a.name || '') === name){ if(!found) found = u; if(onlineMap[u]) foundOnline = u; }
    }
    return foundOnline || found || name;
  }catch(e){ return name; }
}
function getRating(r, username){
  if(!r[username]) r[username] = {rating:0, wins:0, draws:0, losses:0};
  return r[username];
}
function heroNameFor(username, helpers){
  try{
    const ud = helpers.battleGetUserData(username);
    if(!ud) return 'Герой';
    const active = helpers.battleGetActiveSave(ud);
    if(!active) return 'Герой';
    if(active.name) return active.name;
    try{ var h = getHero(active.hero || active.heroId || ''); if(h && h.name) return h.name; }catch(e){}
    return 'Герой';
  }catch(e){ return 'Герой'; }
}
function buildFighter(username, heroId, helpers){
  const ud = helpers.battleGetUserData(username);
  if(!ud) return null;
  const active = helpers.battleGetActiveSave(ud);
  if(!active) return null;
  const hid = heroId || active.hero || active.heroId || '';
  const hero = getHero(hid);
  if(!hero) return null;
  const guild = helpers.battleGetGuildForUser ? helpers.battleGetGuildForUser(username) : null;
  const heroForCalc = {st: hero.stats};
  let calc = null;
  try{ calc = battle.calcStats(active, hid, heroForCalc, VOLAND_ITEMS, guild); }catch(e){ calc = null; }
  const cur = calc && calc.cur ? calc.cur : {HP:500, DEF:10, DMG:20, MANA:100, CRIT:5, DODGE:5, PARRY:0};
  const maxHp = Math.round(cur.HP * 5);
  const maxMana = Math.round(cur.MANA);
  return {
    username: username,
    hero: hid,
    heroName: active.name || (hero && hero.name) || hid,
    heroClass: hero.name || hid,
    hp: maxHp, maxHp: maxHp,
    mana: maxMana, maxMana: maxMana,
    stats: {HP: cur.HP, DEF: cur.DEF, DMG: cur.DMG, MANA: cur.MANA, CRIT: cur.CRIT, DODGE: cur.DODGE, PARRY: cur.PARRY},
    cooldowns: {},
    titleBonuses: (progress.getTitleBonuses ? progress.getTitleBonuses(active) : null),
    skills: getRealSkills(hid)
  };
}
function publicBattle(b){
  try{ if(b.p1 && !b.p1.skills) b.p1.skills = getRealSkills(b.p1.hero); }catch(e){}
  try{ if(b.p2 && !b.p2.skills) b.p2.skills = getRealSkills(b.p2.hero); }catch(e){}
  var outLog = (b.log||[]).map(function(x){ var mm = sanitizeLogMsg(b, x.msg||x.t||x.text||''); return {t: mm, text: mm, msg: mm, type: x.type||'hit'}; });
  return {
    id: b.id,
    p1: b.p1, p2: b.p2,
    turn: b.turn, turnUsername: b.turn, turnHeroName: heroNameOf(b, b.turn), turnHero: heroNameOf(b, b.turn),
    status: b.status, winner: b.winner || '',
    log: outLog,
    turnNum: b.turnNum || 1,
    lastTurnAt: b.lastTurnAt || Date.now()
  };
}
function finishBattle(pvp, b, winnerUsername, isDraw, helpers){
  b.status = 'finished';
  b.winner = isDraw ? 'draw' : winnerUsername;
  const ratings = loadRatings();
  if(isDraw){
    const r1 = getRating(ratings, b.p1.username);
    const r2 = getRating(ratings, b.p2.username);
    r1.rating += 2; r1.draws += 1;
    r2.rating += 2; r2.draws += 1;
    pushBattleLog(b, 'Ничья! Оба получают +2 к рейтингу', 'hit');
  } else {
    const loser = winnerUsername === b.p1.username ? b.p2.username : b.p1.username;
    const rw = getRating(ratings, winnerUsername);
    const rl = getRating(ratings, loser);
    rw.rating += 3; rw.wins += 1;
    rl.rating += 1; rl.losses += 1;
    pushBattleLog(b, 'Победил ' + heroNameOf(b, winnerUsername) + ' • +3 рейтинга, проигравший +1', 'hit');
  }
  try{
    if(helpers && helpers.battleGetUserData){
      [b.p1, b.p2].forEach(function(f){
        try{
          var ud = helpers.battleGetUserData(f.username);
          if(!ud) return;
          var act = helpers.battleGetActiveSave(ud);
          if(!act) return;
          var mh = f.maxHp || 1000;
          var mm = f.maxMana || 100;
          act.hp_current = mh; act.mana_current = mm;
          act.hp = mh; act.mana = mm;
          act.currentHP = mh; act.currentMANA = mm;
          act.hpCurrent = mh; act.manaCurrent = mm;
          helpers.battleSaveUserData(f.username, ud);
        }catch(e){}
      });
    }
  }catch(e){}
  saveRatings(ratings);
  savePvp(pvp);
  return b;
}
module.exports = function registerPage11(app, helpers){
  // Глобальный онлайн БЕЗ вставок в другие файлы.
  // page11.js получает тот же app, что и весь сервер, поэтому перехватываем ВСЕ запросы сервера на уровне app.handle —
  // игрок на любой странице шлёт запросы (профиль, инвентарь, бой и т.д.), и мы отмечаем его онлайн.
  // Замена только этого файла целиком — ничего добавлять в другие файлы не нужно.
  try{
    if(app && app.handle && !app.__pvpOnlineWrapped){
      app.__pvpOnlineWrapped = true;
      var _origHandle = app.handle.bind(app);
      app.handle = function(req, res, out){
        try{
          var u = '';
          try{
            if(req.query) u = req.query.user || req.query.username || req.query.from || '';
            if(!u && req.url){ var mm = String(req.url||'').match(/[?&](?:user|username|from)=([^&]+)/); if(mm) u = decodeURIComponent(mm[1]||''); }
            if(!u && req.headers && req.headers.cookie){ var cm = String(req.headers.cookie||'').match(/(?:username|user)=([^;]+)/); if(cm) u = decodeURIComponent(cm[1]||''); }
            if(!u && req.headers && req.headers['x-username']) u = String(req.headers['x-username']||'');
          }catch(e){}
          if(u) touchOnline(resolveUsernameByName(String(u), helpers));
        }catch(e){}
        return _origHandle(req, res, out);
      };
    }
    // Запасной вариант для POST с username в body: если запрос дошёл до нашего промежуточного обработчика
    try{
      app.use(function(req, res, next){
        try{
          var b = req.body || {};
          var u2 = b.username || b.from || b.user || '';
          if(u2) touchOnline(resolveUsernameByName(String(u2), helpers));
        }catch(e){}
        next();
      });
    }catch(e){}
  }catch(e){}

  app.get('/api/pvp/online', (req, res) => {
    try{
      const usersFile = path.join(__dirname, '..', 'data', 'users.json');
      let users = {};
      try{ if(fs.existsSync(usersFile)) users = JSON.parse(fs.readFileSync(usersFile, 'utf8') || '{}'); }catch(e){}
      const ratings = loadRatings();
      const onlineMap = loadOnline();
      const nowMs = Date.now();
      const list = [];
      for(const username of Object.keys(users)){
        const last = onlineMap[username] || 0;
        if(nowMs - last > 5*60*1000) continue;
        const ud = helpers.battleGetUserData(username);
        if(!ud) continue;
        const active = helpers.battleGetActiveSave(ud);
        if(!active || (!active.hero && !active.heroId)) continue;
        const xp = parseInt(active.xp || active.totalXp || 0) || 0;
        const r = getRating(ratings, username);
        let lvl = 1;
        try{
          const hid = active.hero || active.heroId || '';
          const heroObj = getHero(hid);
          const guild = helpers.battleGetGuildForUser ? helpers.battleGetGuildForUser(username) : null;
          const c = battle.calcStats(active, hid, {st: heroObj ? heroObj.stats : {}}, VOLAND_ITEMS, guild);
          if(c && typeof c.lvl === 'number') lvl = c.lvl;
        }catch(e){}
        list.push({
          username: username,
          name: active.name || username,
          heroName: active.name || username,
          hero: active.hero || active.heroId || '',
          xp: xp, totalXp: xp,
          level: lvl,
          rating: r.rating, wins: r.wins, draws: r.draws, losses: r.losses,
          online: true, lastSeen: last
        });
      }
      list.sort(function(a,b){ return b.rating - a.rating; });
      return res.json({ok:true, online:list, players:list, list:list});
    }catch(e){ return res.json({ok:false, error:'Ошибка сервера'}); }
  });
  app.post('/api/pvp/heartbeat', (req, res) => {
  if(req.body && req.body.timeout){
    var pvpT = loadPvp();
    var bT = pvpT.battles.find(function(x){ return String(x.id)===String(req.body.battleId); });
    if(bT && bT.status!=='finished'){
      var fromT = resolveUsernameByName(req.body.from || req.body.username || '', helpers);
      if(bT.turn===fromT){
        var defT = (bT.p1.username===fromT) ? bT.p2 : bT.p1;
        pushTimeoutLog(bT, fromT, defT.username);
        bT.actionsInRound = (bT.actionsInRound||0)+1;
        if(bT.actionsInRound>=2){ bT.actionsInRound=0; doPvpEndRound(bT); bT.round=(bT.round||1)+1; pushRoundHeader(bT); }
        bT.turn = defT.username; bT.lastTurnAt = Date.now(); bT.turnNum=(bT.turnNum||1)+1; savePvp(pvpT);
      }
      return res.json({ok:true, battle: publicBattle(bT)});
    }
    if(bT) return res.json({ok:true, battle: publicBattle(bT)});
  }
  if(req.body && req.body.skipStun){
    var pvpS = loadPvp();
    var bS = pvpS.battles.find(function(x){ return String(x.id)===String(req.body.battleId); });
    if(bS && bS.status!=='finished'){
      var fromS = resolveUsernameByName(req.body.from || req.body.username || '', helpers);
      var attS = (bS.p1.username===fromS) ? bS.p1 : bS.p2;
      var defS = (bS.p1.username===fromS) ? bS.p2 : bS.p1;
      if(attS.engine) battle.consumeStunSkip(attS.engine);
      pushBattleLog(bS, attS.heroName+' в стане, ход пропущен', 'hit');
      bS.actionsInRound = (bS.actionsInRound||0)+1;
      if(bS.actionsInRound>=2){ bS.actionsInRound=0; doPvpEndRound(bS); bS.round=(bS.round||1)+1; pushRoundHeader(bS); }
      bS.turn = defS.username; bS.lastTurnAt = Date.now(); bS.turnNum=(bS.turnNum||1)+1; savePvp(pvpS);
      return res.json({ok:true, battle: publicBattle(bS)});
    }
    if(bS) return res.json({ok:true, battle: publicBattle(bS)});
  }
    const body = req.body || {};
    const username = body.username || body.from || '';
    const resolved = resolveUsernameByName(username, helpers);
    if(!resolved) return res.json({ok:false});
    const on = loadOnline();
    on[resolved] = Date.now();
    const now = Date.now();
    for(const k in on){ if(now - on[k] > 5*60*1000) delete on[k]; }
    saveOnline(on);
    return res.json({ok:true});
  });
  // Запрос пульса с page11 остаётся как раньше, но онлайн больше от него не зависит.
  app.post('/api/heartbeat', (req, res) => {
    try{
      var body = req.body || {};
      var username = body.username || body.from || '';
      var resolved = resolveUsernameByName(username, helpers);
      if(!resolved) return res.json({ok:false});
      touchOnline(resolved);
      return res.json({ok:true});
    }catch(e){ return res.json({ok:false}); }
  });
  app.post('/api/pvp/challenge', (req, res) => {
    const body = req.body || {};
    const fromRaw = body.from || body.username || '';
    const toRaw = body.to || body.toName || '';
    const from = resolveUsernameByName(fromRaw, helpers);
    const to = resolveUsernameByName(toRaw, helpers);
    const hero = body.hero || '';
    if(!from || !to) return res.json({ok:false, error:'Нет игроков'});
    if(from===to) return res.json({ok:false, error:'Нельзя вызвать самого себя'});
    const pvp = loadPvp();
    const exist = pvp.challenges.find(function(c){ return c.from===from && c.to===to && c.status==='pending'; });
    if(exist) return res.json({ok:true, challenge: exist});
    const ch = {id:'ch_' + Date.now() + '_' + Math.floor(Math.random()*1000), from:from, fromName: heroNameFor(from, helpers), to:to, toName: heroNameFor(to, helpers), heroFrom: hero, hero: hero, status:'pending', ts: Date.now()};
    pvp.challenges.push(ch);
    savePvp(pvp);
    return res.json({ok:true, challenge: ch});
  });
  app.get('/api/pvp/pending', (req, res) => {
    const usernameRaw = req.query.user || req.query.username || req.query.to || '';
    if(!usernameRaw) return res.json({ok:true, pending:[], challenges:[]});
    const username = resolveUsernameByName(usernameRaw, helpers);
    const pvp = loadPvp();
    const list = pvp.challenges.filter(function(c){ return (c.to===username || c.to===usernameRaw || c.toName===usernameRaw) && c.status==='pending'; });
    return res.json({ok:true, pending:list, challenges:list});
  });
  app.post('/api/pvp/accept', (req, res) => {
    const body = req.body || {};
    const battleId = body.battleId || body.challengeId || body.id || '';
    const hero = body.hero || '';
    const pvp = loadPvp();
    const idx = pvp.challenges.findIndex(function(c){ return String(c.id)===String(battleId) && c.status==='pending'; });
    if(idx<0) return res.json({ok:false, error:'Вызов не найден'});
    const ch = pvp.challenges[idx];
    const from = ch.from;
    const to = ch.to;
    const udFrom = helpers.battleGetUserData(from);
    const udTo = helpers.battleGetUserData(to);
    if(!udFrom || !udTo) return res.json({ok:false, error:'Нет сейва у игроков'});
    const aFrom = helpers.battleGetActiveSave(udFrom);
    const aTo = helpers.battleGetActiveSave(udTo);
    if(!aFrom || !aTo) return res.json({ok:false, error:'Нет активного сейва'});
    const stFrom = typeof aFrom.stamina === 'number' ? aFrom.stamina : 100;
    const stTo = typeof aTo.stamina === 'number' ? aTo.stamina : 100;
    if(stFrom < 5) return res.json({ok:false, error:'У вызывающего меньше 5 стамины'});
    if(stTo < 5) return res.json({ok:false, error:'У тебя меньше 5 стамины, нужно 5'});
    aFrom.stamina = stFrom - 5;
    aTo.stamina = stTo - 5;
    helpers.battleSaveUserData(from, udFrom);
    helpers.battleSaveUserData(to, udTo);
    const p1 = buildFighter(from, ch.heroFrom || '', helpers);
    const p2 = buildFighter(to, hero || '', helpers);
    if(!p1 || !p2) return res.json({ok:false, error:'Не удалось собрать бойцов'});
    const b = {
      id: 'pvp_' + Date.now() + '_' + Math.floor(Math.random()*1000),
      p1: p1, p2: p2,
      turn: from,
      status: 'active',
      winner: '',
      log: [{t: 'Бой начался: ' + p1.heroName + ' vs ' + p2.heroName + ' • -5 стамины с каждого', text: 'Бой начался: ' + p1.heroName + ' vs ' + p2.heroName + ' • -5 стамины с каждого', msg: 'Бой начался: ' + p1.heroName + ' vs ' + p2.heroName + ' • -5 стамины с каждого', type: 'hit'}],
      turnNum: 1, round: 1, actionsInRound: 0, lastTurnAt: Date.now(),
      challengeId: ch.id,
      createdAt: Date.now()
    };
    pvp.challenges.splice(idx, 1);
    pvp.battles.push(b);
    savePvp(pvp);
    return res.json({ok:true, battle: publicBattle(b)});
  });
  app.post('/api/pvp/decline', (req, res) => {
    const body = req.body || {};
    const battleId = body.battleId || body.challengeId || body.id || '';
    const pvp = loadPvp();
    const idx = pvp.challenges.findIndex(function(c){ return String(c.id)===String(battleId); });
    if(idx>=0){ pvp.challenges.splice(idx, 1); savePvp(pvp); }
    return res.json({ok:true});
  });
  function buildBotFighter(playerF, botHeroId, mult){
    var hero = getHero(botHeroId);
    if(!hero) return null;
    var m = parseFloat(mult) || 1.0;
    if(m < 0.5) m = 0.5;
    if(m > 1.5) m = 1.5;
    var pStats = playerF.stats || {};
    var botTank = !!(hero.role && hero.role.indexOf('TANK')!==-1);
    var maxHp = Math.round((playerF.maxHp || 1000) * m);
    var maxMana = Math.round((playerF.maxMana || 100) * m * 2); // только бот: мана x2
    return {
      username: 'bot',
      hero: botHeroId,
      heroName: 'БОТ • ' + (hero.name || botHeroId),
      heroClass: hero.name || botHeroId,
      hp: maxHp, maxHp: maxHp,
      mana: maxMana, maxMana: maxMana,
      stats: {
        HP: Math.round((pStats.HP || 500) * m),
        DEF: Math.round((pStats.DEF || 10) * m),
        DMG: Math.round((pStats.DMG || 20) * m),
        MANA: Math.round((pStats.MANA || 100) * m * 2), // только бот: мана x2
        CRIT: pStats.CRIT || 5,
        DODGE: botTank ? 0 : (pStats.DODGE || 0),
        PARRY: botTank ? (pStats.PARRY || 0) : 0
      },
      cooldowns: {},
      skills: getRealSkills(botHeroId)
    };
  }
  function botToEngine(f){ return toEngineUnified(f); }
  function botFromEngine(f, eng){ return fromEngineUnified(f, eng); }
  function botDoDots(b){
    [b.p1, b.p2].forEach(function(f){
      var e2 = f.engine||{};
      function dot(turnsKey, pctKey, label){
        if(e2.invulnTurns>0) return;
        if(e2[turnsKey]>0 && f.hp>0){
          var d = Math.max(1, Math.round(((f.stats&&f.stats.DMG)||20) * ((e2[pctKey]||25)/100)));
          f.hp = Math.max(0, f.hp - d);
          pushBattleLog(b, label+' '+d+' на '+f.heroName, 'hit');
        }
      }
      dot('poisonTurns','poisonPct','Яд'); dot('bleedTurns','bleedPct','Кровотечение');
      // Поджоги по спискам: каждый источник отдельно
      if(Array.isArray(e2.burnList) && e2.burnList.length>0){
        e2.burnList.forEach(function(d0){ if(d0 && d0.turns>0 && f.hp>0 && e2.invulnTurns<=0){ var dd = Math.max(1, Math.round(((f.stats&&f.stats.DMG)||20) * ((d0.pct||20)/100))); f.hp = Math.max(0, f.hp - dd); pushBattleLog(b, 'Поджог ('+(d0.source||'Огненный Шар')+') '+dd+' на '+f.heroName, 'hit'); } });
      } else dot('burnTurns','burnPct','Поджог');
      if(Array.isArray(e2.lavaList) && e2.lavaList.length>0){
        e2.lavaList.forEach(function(d0){ if(d0 && d0.turns>0 && f.hp>0 && e2.invulnTurns<=0){ var dd = Math.max(1, Math.round(((f.stats&&f.stats.DMG)||20) * ((d0.pct||50)/100))); f.hp = Math.max(0, f.hp - dd); pushBattleLog(b, 'Поджог земли ('+(d0.source||'Извержение')+') '+dd+' на '+f.heroName, 'hit'); } });
      } else dot('lavaTurns','lavaPct','Поджог земли');
      ['poisonTurns','bleedTurns','burnTurns','lavaTurns','markTurns','blockTurns','bastionTurns','invulnTurns','invisTurns','hawkEyeTurns','wolfTurns','avatarTurns','linkTurns','fearTurns','sphereTurns','stormTurns'].forEach(function(k){ if(e2[k]>0) e2[k]--; });
      if(Array.isArray(e2.burnList)){ e2.burnList.forEach(function(d0){ if(d0) d0.turns--; }); e2.burnList = e2.burnList.filter(function(d0){ return d0 && d0.turns>0; }); }
      if(Array.isArray(e2.lavaList)){ e2.lavaList.forEach(function(d0){ if(d0) d0.turns--; }); e2.lavaList = e2.lavaList.filter(function(d0){ return d0 && d0.turns>0; }); }
      f.engine = e2;
    });
  }
  function botApplySkill(b, att, def, action){
    var attEng = botToEngine(att);
    var defEng = botToEngine(def);
    if(!attEng || !defEng) return {ok:false, error:'Нет движка'};
    if(attEng.stunTurns>0){
      pushBattleLog(b, att.heroName+' оглушён, пропускает ход', 'hit');
      battle.consumeStunSkip(attEng);
      botFromEngine(att, attEng); botFromEngine(def, defEng);
      return {ok:true, stunned:true};
    }
    var skillInfos = battle.getSkillInfo(att.hero);
    var tmpLog = [];
    var tmp = {mode:'pvp', player: attEng, enemy: defEng, turn: b.turnNum||1, log: tmpLog, skillInfos: skillInfos, save: {}, guild: {}, heroId: att.hero, playerName: att.heroName};
    var resSkill = null;
    try{ resSkill = battle.executeSkill(tmp, attEng, defEng, action, skillInfos); }catch(e){ resSkill = {ok:false, error: String(e&&e.message||e)}; }
    if(!resSkill || !resSkill.ok) return {ok:false, error: (resSkill&&resSkill.error)||'Ошибка скила'};
    tmpLog.forEach(function(le){ pushBattleLog(b, le.msg||'', le.type||'hit'); });
    botFromEngine(att, attEng); botFromEngine(def, defEng);
    return {ok:true};
  }
  app.get('/api/pvp/heroes', (req, res) => {
    try{
      var list = (HEROES || []).map(function(h){
        return {id: h.id, n: h.name || h.id, role: h.role || '', img: h.img || '', st: h.stats || {}, sk: getRealSkills(h.id)};
      });
      return res.json({ok:true, heroes: list});
    }catch(e){ return res.json({ok:false, error:e.message}); }
  });
  app.post('/api/pvp/bot/preview', (req, res) => {
    try{
      var body = req.body || {};
      var fromRaw = body.from || body.username || body.user || '';
      var username = resolveUsernameByName(fromRaw, helpers);
      var botHeroId = body.heroId || body.botHero || body.hero || '';
      var mult = parseFloat(body.mult || body.difficulty || 1.0) || 1.0;
      if(!username) return res.json({ok:false, error:'Нет игрока'});
      if(!botHeroId) return res.json({ok:false, error:'Нет класса бота'});
      var playerF = buildFighter(username, null, helpers);
      if(!playerF) return res.json({ok:false, error:'Нет сейва'});
      var botF = buildBotFighter(playerF, botHeroId, mult);
      if(!botF) return res.json({ok:false, error:'Нет героя бота'});
      return res.json({ok:true, player: playerF, bot: botF, mult: mult});
    }catch(e){ return res.json({ok:false, error:e.message}); }
  });
  app.post('/api/pvp/bot/start', (req, res) => {
    try{
      var body = req.body || {};
      var fromRaw = body.from || body.username || body.user || '';
      var username = resolveUsernameByName(fromRaw, helpers);
      var botHeroId = body.heroId || body.botHero || body.hero || '';
      var mult = parseFloat(body.mult || body.difficulty || 1.0) || 1.0;
      if(!username) return res.json({ok:false, error:'Нет игрока'});
      if(!botHeroId) return res.json({ok:false, error:'Нет класса бота'});
      var playerF = buildFighter(username, null, helpers);
      if(!playerF) return res.json({ok:false, error:'Нет сейва'});
      var botF = buildBotFighter(playerF, botHeroId, mult);
      if(!botF) return res.json({ok:false, error:'Нет героя бота'});
      var bid = 'bot_' + Date.now() + '_' + Math.floor(Math.random()*10000);
      var b = {id: bid, p1: playerF, p2: botF, turn: username, turnUsername: username, status: 'active', winner: '', log: [{t:'Бой с ботом начался: ты против '+botF.heroName, text:'Бой с ботом начался: ты против '+botF.heroName, msg:'Бой с ботом начался: ты против '+botF.heroName, type:'hit'}], turnNum: 1, round: 1, actionsInRound: 0, isBot: true, mult: mult};
      botBattles[bid] = b;
      return res.json({ok:true, battle: publicBattle(b)});
    }catch(e){ return res.json({ok:false, error:e.message}); }
  });
  app.post('/api/pvp/bot/skill', (req, res) => {
    try{
      var body = req.body || {};
      var bid = body.battleId || body.id || '';
      var fromRaw = body.from || body.username || '';
      var from = resolveUsernameByName(fromRaw, helpers);
      var action = body.action;
      if(['Q','W','E','R','T','U','I'].indexOf(action)===-1) return res.json({ok:false, error:'Нет такого действия: нужна буква Q, W, E, R, T, U или I'});
      var b = botBattles[bid];
      if(!b) return res.json({ok:false, error:'Бой не найден'});
      if(b.status==='finished') return res.json({ok:true, battle: publicBattle(b)});
      if(b.turn !== from) return res.json({ok:false, error:'Не твой ход'});
      if(b.actionsInRound===0){ pushRoundHeader(b); }
      var r1 = botApplySkill(b, b.p1, b.p2, action);
      if(!r1.ok) return res.json({ok:false, error: r1.error});
      b.actionsInRound++;
      b.turnNum = (b.turnNum||1)+1;
      if(b.p2.hp<=0){ b.status='finished'; b.winner=b.p1.username; pushBattleLog(b, 'Победа! Бот повержен', 'hit'); return res.json({ok:true, battle: publicBattle(b)}); }
      if(b.turnNum>=120){ b.status='finished'; b.winner='draw'; pushBattleLog(b, 'Ничья! Тест, без наград', 'hit'); return res.json({ok:true, battle: publicBattle(b)}); }
      var botAction = 'Q';
      try{
        var infos = battle.getSkillInfo(b.p2.hero) || {};
        var cand = ['W','E','R','T','U','I'].filter(function(key){
          var cd = (b.p2.cooldowns && b.p2.cooldowns[key]) || 0;
          var need = (infos[key] && infos[key].mana) || 0;
          return cd<=0 && (b.p2.mana||0) >= need;
        });
        if(cand.length>0) botAction = cand[Math.floor(Math.random()*cand.length)];
      }catch(e){ botAction = 'Q'; }
      var r2 = botApplySkill(b, b.p2, b.p1, botAction);
      if(!r2.ok) return res.json({ok:false, error: r2.error});
      b.actionsInRound++;
      b.turnNum = (b.turnNum||1)+1;
      if(b.p1.hp<=0){ b.status='finished'; b.winner='bot'; pushBattleLog(b, 'Поражение! Бот победил', 'hit'); return res.json({ok:true, battle: publicBattle(b)}); }
      if(b.turnNum>=120){ b.status='finished'; b.winner='draw'; pushBattleLog(b, 'Ничья! Тест, без наград', 'hit'); return res.json({ok:true, battle: publicBattle(b)}); }
      if(b.actionsInRound>=2){
        b.actionsInRound=0; b.round++;
        doPvpEndRound(b); pushRoundHeader(b);
        if(b.p1.hp<=0 || b.p2.hp<=0){
          b.status='finished';
          if(b.p1.hp<=0 && b.p2.hp<=0){ b.winner='draw'; }
          else if(b.p2.hp<=0){ b.winner=b.p1.username; }
          else { b.winner='bot'; }
          return res.json({ok:true, battle: publicBattle(b)});
        }
      }
      b.turn = b.p1.username; b.lastTurnAt = Date.now();
      return res.json({ok:true, battle: publicBattle(b)});
    }catch(e){ return res.json({ok:false, error:e.message}); }
  });
  app.post('/api/pvp/bot/leave', (req, res) => {
    try{
      var body = req.body || {};
      var bid = body.battleId || body.id || '';
      var b = botBattles[bid];
      if(!b) return res.json({ok:true, battle:null});
      b.status='finished'; b.winner='bot';
      delete botBattles[bid];
      return res.json({ok:true, battle: publicBattle(b)});
    }catch(e){ return res.json({ok:false, error:e.message}); }
  });
  app.get('/api/pvp/active', (req, res) => {
    const raw = req.query.user || req.query.username || '';
    try{ if(raw) touchOnline(resolveUsernameByName(raw, helpers)); }catch(e){}
    if(!raw) return res.json({ok:true, battle:null});
    const username = resolveUsernameByName(raw, helpers);
    const pvp = loadPvp();
    const b = pvp.battles.slice().reverse().find(function(x){ return x.status === 'active' && (x.p1.username === username || x.p2.username === username || x.p1.username === raw || x.p2.username === raw); });
    if(!b) return res.json({ok:true, battle:null});
    return res.json({ok:true, battle: publicBattle(b)});
  });
  app.get('/api/pvp/battle', (req, res) => {
    const battleId = req.query.battleId || req.query.id || '';
    const pvp = loadPvp();
    const b = pvp.battles.find(function(x){ return String(x.id)===String(battleId); });
    if(!b) return res.json({ok:false, error:'Бой не найден'});
    try{ checkTurnTimeout(pvp, b); }catch(e){}
    return res.json({ok:true, battle: publicBattle(b)});
  });
app.post('/api/pvp/leave', function(req,res){
  try{
    var pvp = loadPvp();
    var bid = req.body && req.body.battleId;
    var fromRaw = req.body && (req.body.from || req.body.username || '');
    var from = resolveUsernameByName(fromRaw, helpers);
    var b = pvp.battles.find(function(x){ return String(x.id)===String(bid); });
    if(!b) return res.json({ok:false, error:'Бой не найден'});
    if(b.status==='finished') return res.json({ok:true, battle: publicBattle(b)});
    var winner = (b.p1.username===from) ? b.p2.username : b.p1.username;
    if(b.p1.username===from) b.p1.hp=0; else b.p2.hp=0;
    finishBattle(pvp, b, winner, false, helpers);
    return res.json({ok:true, battle: publicBattle(b)});
  }catch(e){ console.log('ошибка выхода из боя', e.message); return res.json({ok:false, error:e.message}); }
});
app.post('/api/pvp/skill', (req, res) => {
    const body = req.body || {};
    const battleId = body.battleId || body.id || '';
    const action = body.action;
    const fromRaw = body.from || body.username || '';
    const from = resolveUsernameByName(fromRaw, helpers);
    const pvp = loadPvp();
    const b = pvp.battles.find(function(x){ return String(x.id)===String(battleId); });
    if(!b) return res.json({ok:false, error:'Бой не найден'});
    if(b.status==='finished') return res.json({ok:true, battle: publicBattle(b)});
    if(b.turn !== from) return res.json({ok:false, error:'Не твой ход'});
    const isP1 = b.p1.username === from;
    const att = isP1 ? b.p1 : b.p2;
    const def = isP1 ? b.p2 : b.p1;
    if(body.timeout){
      pushTimeoutLog(b, from, def.username);
      if(!b.actionsInRound) b.actionsInRound = 0;
      b.actionsInRound++;
      if(b.actionsInRound>=2){ b.actionsInRound=0; doPvpEndRound(b); b.round=(b.round||1)+1; pushRoundHeader(b); }
      b.turn = def.username; b.lastTurnAt = Date.now(); b.turnNum = (b.turnNum||1)+1; savePvp(pvp);
      return res.json({ok:true, battle: publicBattle(b)});
    }
    if(['Q','W','E','R','T','U','I'].indexOf(action)===-1) return res.json({ok:false, error:'Нет такого действия: нужна буква Q, W, E, R, T, U или I'});
    function toEngine(f){ return toEngineUnified(f); }
    function fromEngine(f, eng){ return fromEngineUnified(f, eng); }
    var attEng = toEngine(att); var defEng = toEngine(def);
    if(!attEng || !defEng) return res.json({ok:false, error:'Нет движка'});
    if(!b.round) b.round = 1;
    if(!b.actionsInRound) b.actionsInRound = 0;
    if(attEng.stunTurns>0){
      pushRoundHeader(b);
      pushBattleLog(b, att.heroName+' оглушён, пропускает ход', 'hit');
      battle.consumeStunSkip(attEng);
      fromEngine(att, attEng); fromEngine(def, defEng);
      b.actionsInRound++;
      if(b.actionsInRound>=2){ b.actionsInRound=0; doPvpEndRound(b); b.round++; pushRoundHeader(b); }
      b.turn = def.username; b.lastTurnAt = Date.now(); b.turnNum = (b.turnNum||1)+1; savePvp(pvp);
      return res.json({ok:true, battle: publicBattle(b)});
    }
    if(b.actionsInRound===0){
      pushRoundHeader(b);
    }
    var skillInfos = battle.getSkillInfo(att.hero);
    var tmp = {mode:'pvp', player: attEng, enemy: defEng, turn: b.turnNum||1, log: [], skillInfos: skillInfos, save: {}, guild: {}, heroId: att.hero, playerName: att.heroName};
    var tmpLog = [];
    tmp.log = tmpLog;
    var resSkill = null;
    try{ resSkill = battle.executeSkill(tmp, attEng, defEng, action, skillInfos); }catch(e){ resSkill = {ok:false, error: String(e&&e.message||e)}; }
    if(!resSkill || !resSkill.ok){
      return res.json({ok:false, error: (resSkill&&resSkill.error)||'Ошибка скила'});
    }
    tmpLog.forEach(function(le){ pushBattleLog(b, le.msg||'', le.type||'hit'); });
    fromEngine(att, attEng); fromEngine(def, defEng);
    b.actionsInRound++;
    b.turnNum = (b.turnNum||1)+1;
    if(def.hp<=0){ finishBattle(pvp, b, att.username, false, helpers); return res.json({ok:true, battle: publicBattle(b)}); }
    if(b.turnNum>=120){ finishBattle(pvp, b, '', true, helpers); return res.json({ok:true, battle: publicBattle(b)}); }
    if(b.actionsInRound>=2){
      b.actionsInRound=0;
      b.round++;
      doPvpEndRound(b);
      pushRoundHeader(b);
    }
    if(b.p1.hp<=0 || b.p2.hp<=0){
        var win = b.p1.hp<=0 ? b.p2.username : b.p1.username;
        finishBattle(pvp, b, win, false, helpers); return res.json({ok:true, battle: publicBattle(b)});
    }
    b.turn = def.username;
    b.lastTurnAt = Date.now();
    savePvp(pvp);
    return res.json({ok:true, battle: publicBattle(b)});
  });
  app.get('/api/pvp/ratings', (req, res) => {
    const ratings = loadRatings();
    const list = Object.keys(ratings).map(function(u){ return {username:u, heroName: heroNameFor(u, helpers), rating: ratings[u].rating||0, wins: ratings[u].wins||0, draws: ratings[u].draws||0, losses: ratings[u].losses||0}; });
    list.sort(function(a,b){ return b.rating - a.rating; });
    return res.json({ok:true, ratings:list});
  });
};

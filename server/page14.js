// Страница 14 на сервере. Гильдия.
// Страница только показывает готовое и шлет действие.
// Слоты, очки, уровень, бонусы, зал, банк, чат считает только сервер.
// Внешний вид не меняем, меняем только то, кто считает.
const fs = require('fs');
const path = require('path');
let censor = null;
try { censor = require('./censor.js'); } catch (e) { try { censor = require('../censor.js'); } catch (e2) {} }
let progress = null;
try { progress = require('./progress.js'); } catch (e) { try { progress = require('../progress.js'); } catch (e2) {} }
let heroesModule = null;
try { heroesModule = require('./heroes.js'); } catch (e) { try { heroesModule = require('../heroes.js'); } catch (e2) {} }

const GUILD_CREATE_COST = 1000;
const EMBLEMS = ['./assets/ui/guild/emblems/emblem-01.webp','./assets/ui/guild/emblems/emblem-02.webp','./assets/ui/guild/emblems/emblem-03.webp','./assets/ui/guild/emblems/emblem-04.webp','./assets/ui/guild/emblems/emblem-05.webp','./assets/ui/guild/emblems/emblem-06.webp','./assets/ui/guild/emblems/emblem-07.webp','./assets/ui/guild/emblems/emblem-08.webp','./assets/ui/guild/emblems/emblem-09.webp','./assets/ui/guild/emblems/emblem-10.webp','./assets/ui/guild/emblems/emblem-11.webp','./assets/ui/guild/emblems/emblem-12.webp','./assets/ui/guild/emblems/emblem-13.webp','./assets/ui/guild/emblems/emblem-14.webp','./assets/ui/guild/emblems/emblem-15.webp','./assets/ui/guild/emblems/emblem-16.webp','./assets/ui/guild/emblems/emblem-17.webp','./assets/ui/guild/emblems/emblem-18.webp'];
const MEMBER_ICON_MAP = { 'archer-f':'archer-f-guild.webp', 'archer-m':'archer-m-guild.webp', 'mage-f':'mage-f-guild.webp', 'mage-m':'mage-m-guild.webp', 'necro-f':'necro-f-guild.webp', 'necro-m':'necro-m-guild.webp', 'warrior-f':'warrior-f-guild.webp', 'warrior-m':'warrior-m-guild.webp' };
function guildMemberIcon(heroId) {
  const f = MEMBER_ICON_MAP[heroId] || 'warrior-m-guild.webp';
  return './assets/ui/guild/members/' + f;
}
const HALL = [
  { id:'treasury', icon:'💰', nameRU:'КАЗНА', nameEN:'TREASURY', descRU:'+10% золота с миссий за уровень', descEN:'+10% gold from missions per level', cost:1 },
  { id:'xp', icon:'⭐', nameRU:'ОПЫТ', nameEN:'EXPERIENCE', descRU:'+5% опыта за уровень', descEN:'+5% XP per level', cost:1 },
  { id:'power', icon:'⚔', nameRU:'СИЛА', nameEN:'POWER', descRU:'+10 урона за уровень', descEN:'+10 DMG per level', cost:1 },
  { id:'slots', icon:'👥', nameRU:'МЕСТА', nameEN:'SLOTS', descRU:'+5 мест в гильдии за уровень', descEN:'+5 guild slots per level', cost:2 },
  { id:'hp', icon:'❤', nameRU:'ЗДОРОВЬЕ', nameEN:'HEALTH', descRU:'+50 здоровья за уровень', descEN:'+50 HP per level', cost:1 },
  { id:'stam', icon:'🔋', nameRU:'ВЫНОСЛИВОСТЬ', nameEN:'STAMINA', descRU:'+10 выносливости за уровень', descEN:'+10 STAM per level', cost:1 },
  { id:'loot', icon:'🎒', nameRU:'ДОБЫЧА', nameEN:'LOOT', descRU:'+1% ресурсов +10% золота с мобов за уровень', descEN:'+1% resources +10% gold from mobs per level', cost:1 },
  { id:'discount', icon:'🏷', nameRU:'СКИДКА', nameEN:'DISCOUNT', descRU:'-5% цен в магазине за уровень', descEN:'-5% market prices per level', cost:1 },
  { id:'regen', icon:'🔄', nameRU:'ВОССТАНОВЛЕНИЕ', nameEN:'REGEN', descRU:'+5% к восстановлению выносливости за уровень', descEN:'+5% STAM regen per level', cost:1 },
  { id:'crit', icon:'🎯', nameRU:'КРИТ', nameEN:'CRIT', descRU:'+1% к криту за уровень', descEN:'+1% crit per level', cost:1 },
  { id:'def', icon:'🛡', nameRU:'ЗАЩИТА', nameEN:'DEFENSE', descRU:'+10 защиты за уровень', descEN:'+10 defense per level', cost:1 },
  { id:'craft', icon:'⚗', nameRU:'КРАФТ', nameEN:'CRAFT', descRU:'-5% золота за улучшение шмота за уровень', descEN:'-5% gold for gear upgrade per level', cost:1 }
];

function guildsFilePath() {
  const candidates = [
    path.join(__dirname, '..', 'data', 'guilds.json'),
    path.join(__dirname, 'data', 'guilds.json'),
    path.join(process.cwd(), 'data', 'guilds.json'),
    path.join(process.cwd(), 'server', 'data', 'guilds.json')
  ];
  for (const p of candidates) {
    try { if (fs.existsSync(p)) return p; } catch (e) {}
  }
  return candidates[0];
}
function loadGuilds() {
  try {
    const f = guildsFilePath();
    if (!fs.existsSync(f)) return {};
    const raw = fs.readFileSync(f, 'utf8');
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') return parsed;
    return {};
  } catch (e) { return {}; }
}
function saveGuilds(guilds) {
  try {
    const f = guildsFilePath();
    const dir = path.dirname(f);
    try { if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); } catch (e) {}
    fs.writeFileSync(f, JSON.stringify(guilds, null, 2));
    return true;
  } catch (e) { return false; }
}
function getGuildForUser(guilds, username) {
  for (const g of Object.values(guilds)) {
    if (!g) continue;
    const members = g.members || [];
    if (Array.isArray(members)) {
      for (const m of members) {
        if (typeof m === 'string' && m === username) return g;
        if (m && m.username === username) return g;
      }
    }
    if (g.members && g.members[username]) return g;
  }
  return null;
}
function normalizeGuild(g) {
  if (!g) return null;
  // PATCH GERB: только приводим к строке, если уже есть. Старым гильдиям без герба ничего не придумываем.
  if (g.pattern !== undefined && g.pattern !== null) g.pattern = String(g.pattern);
  if (g.color1 !== undefined && g.color1 !== null) g.color1 = String(g.color1);
  if (g.color2 !== undefined && g.color2 !== null) g.color2 = String(g.color2);
  if (!g.upgrades) g.upgrades = {};
  const keys = ['treasury','xp','power','slots','hp','stam','loot','discount','regen','crit','def','craft'];
  for (const k of keys) { if (typeof g.upgrades[k] !== 'number') g.upgrades[k] = parseInt(g.upgrades[k] || 0) || 0; }
  if (typeof g.level !== 'number') g.level = parseInt(g.level || 1) || 1;
  if (typeof g.xp !== 'number') g.xp = parseInt(g.xp || 0) || 0;
  if (typeof g.xpNeed !== 'number') g.xpNeed = parseInt(g.xpNeed || 2000) || 2000;
  if (typeof g.goldGoal !== 'number') g.goldGoal = parseInt(g.goldGoal || 5000) || 5000;
  if (typeof g.points !== 'number') g.points = parseInt(g.points || 0) || 0;
  if (typeof g.treasury !== 'number') g.treasury = parseInt(g.treasury || 0) || 0;
  if (!Array.isArray(g.members)) g.members = [];
  if (!Array.isArray(g.pending)) g.pending = [];
  if (!Array.isArray(g.donations)) g.donations = [];
  if (!Array.isArray(g.chat)) g.chat = [];
  // Старые гильдии, где members это строки, приводим к объектам
  g.members = g.members.map(function(m) {
    if (typeof m === 'string') return { username: m, hero_name: m, hero_class: '', role: (g.leader === m ? 'leader' : 'member'), stats: { goldDay:0, goldWeek:0, goldTotal:0, killsDay:0, killsWeek:0, killsTotal:0 } };
    if (m && typeof m === 'object') {
      if (!m.stats) m.stats = { goldDay:0, goldWeek:0, goldTotal:0, killsDay:0, killsWeek:0, killsTotal:0 };
      if (!m.role) m.role = (g.leader === m.username ? 'leader' : 'member');
      if (!m.hero_name) m.hero_name = m.username || '';
      if (!m.hero_class) m.hero_class = '';
      return m;
    }
    return m;
  });
  return g;
}
function getSlots(g) {
  const extra = (g && g.upgrades && g.upgrades.slots) ? g.upgrades.slots * 5 : 0;
  return 20 + extra;
}
function getUpgradesDone(g) {
  if (!g || !g.upgrades) return 0;
  let c = 0;
  Object.values(g.upgrades).forEach(function(v){ c += (parseInt(v) || 0); });
  return c;
}
function getBonus(g) {
  const u = (g && g.upgrades) || {};
  return {
    TREASURY: (u.treasury || 0) * 10,
    XP: (u.xp || 0) * 5,
    DMG: (u.power || 0) * 10,
    HP: (u.hp || 0) * 50,
    STAM: (u.stam || 0) * 10,
    LOOT: (u.loot || 0) * 1,
    GOLD_MOBS: (u.loot || 0) * 10,
    DISCOUNT: (u.discount || 0) * 5,
    REGEN: (u.regen || 0) * 5,
    CRIT: (u.crit || 0) * 1,
    DEF: (u.def || 0) * 10,
    CRAFT: (u.craft || 0) * 5
  };
}
function getBonusChips(g) {
  const chips = [];
  try {
    const b = getBonus(g);
    const u = (g && g.upgrades) || {};
    if (b.TREASURY > 0) chips.push({ text: '+' + b.TREASURY + '% ЗОЛОТО С МИССИЙ', textEn: '+' + b.TREASURY + '% GOLD MISSIONS', double: false });
    if (b.XP > 0) chips.push({ text: '+' + b.XP + '% XP', textEn: '+' + b.XP + '% XP', double: false });
    if (b.DMG > 0) chips.push({ text: '+' + b.DMG + ' DMG', textEn: '+' + b.DMG + ' DMG', double: false });
    if (u.slots > 0) chips.push({ text: '+' + (u.slots * 5) + ' МЕСТ', textEn: '+' + (u.slots * 5) + ' SLOTS', double: false });
    if (b.HP > 0) chips.push({ text: '+' + b.HP + ' HP', textEn: '+' + b.HP + ' HP', double: false });
    if (b.STAM > 0) chips.push({ text: '+' + b.STAM + ' STAM', textEn: '+' + b.STAM + ' STAM', double: false });
    if (b.LOOT > 0 || (b.GOLD_MOBS || 0) > 0) chips.push({ text: '+' + b.LOOT + '% РЕСУРСЫ<br>+' + (b.GOLD_MOBS || 0) + '% ЗОЛОТО С МОБОВ', textEn: '+' + b.LOOT + '% LOOT<br>+' + (b.GOLD_MOBS || 0) + '% GOLD MOBS', double: true });
    if (b.DISCOUNT > 0) chips.push({ text: '-' + b.DISCOUNT + '%G MARKET', textEn: '-' + b.DISCOUNT + '%G MARKET', double: false });
    if (b.REGEN > 0) chips.push({ text: '+' + b.REGEN + '% STAM REGEN', textEn: '+' + b.REGEN + '% STAM REGEN', double: false });
    if (b.CRIT > 0) chips.push({ text: '+' + b.CRIT + '% CRIT', textEn: '+' + b.CRIT + '% CRIT', double: false });
    if (b.DEF > 0) chips.push({ text: '+' + b.DEF + ' DEF', textEn: '+' + b.DEF + ' DEF', double: false });
    if (b.CRAFT > 0) chips.push({ text: '-' + b.CRAFT + '%G KRAFT', textEn: '-' + b.CRAFT + '%G KRAFT', double: false });
  } catch (e) {}
  return chips;
}
function checkLevelUp(g) {
  let leveled = false;
  while ((g.xp || 0) >= (g.xpNeed || 2000)) { g.xp = (g.xp || 0) - (g.xpNeed || 2000); g.level = (g.level || 1) + 1; g.points = (g.points || 0) + 1; g.xpNeed = Math.round((g.xpNeed || 2000) * 1.1); leveled = true; }
  while ((g.treasury || 0) >= (g.goldGoal || 5000)) { g.treasury = (g.treasury || 0) - (g.goldGoal || 5000); g.level = (g.level || 1) + 1; g.points = (g.points || 0) + 1; g.goldGoal = Math.round((g.goldGoal || 5000) * 1.1); leveled = true; }
  return leveled;
}
function getHeroDisplayName(heroId) {
  try {
    if (heroesModule && heroesModule.HEROES) {
      const h = heroesModule.HEROES[heroId] || heroesModule.HEROES[String(heroId)];
      if (h && h.n) return h.n;
      if (h && h.name) return h.name;
    }
  } catch (e) {}
  return heroId || '';
}
function buildState(username, userData, active, guilds) {
  const gold = parseInt(active.gold || 0) || 0;
  let totalRes = 0;
  const res = active.resources || {};
  for (const k in res) totalRes += parseInt(res[k] || 0) || 0;
  const heroId = (typeof active.hero === 'string' ? active.hero : (active.hero && active.hero.id ? active.hero.id : '')) || active.heroId || '';
  const heroName = active.name || username;
  const myGuildRaw = getGuildForUser(guilds, username);
  const myGuild = myGuildRaw ? normalizeGuild(myGuildRaw) : null;
  let guildOut = null;
  if (myGuild) {
    try { if (progress && progress.repairGuildDonations) progress.repairGuildDonations(myGuild); } catch (e) {}
    const slots = getSlots(myGuild);
    const upDone = getUpgradesDone(myGuild);
    const bonus = getBonus(myGuild);
    const chips = getBonusChips(myGuild);
    const xpNeed = myGuild.xpNeed || 2000;
    const goldGoal = myGuild.goldGoal || 5000;
    const xpPct = Math.min(100, Math.round((myGuild.xp || 0) / xpNeed * 100));
    const goldPct = Math.min(100, Math.round((myGuild.treasury || 0) / goldGoal * 100));
    const members = (myGuild.members || []).map(function(m, idx) {
      const st = m.stats || {};
      return {
        username: m.username || '',
        hero_name: m.hero_name || m.username || '',
        hero_class: m.hero_class || '',
        role: m.role || 'member',
        icon: guildMemberIcon(m.hero_class || ''),
        heroDisplay: getHeroDisplayName(m.hero_class || ''),
        isLeader: m.role === 'leader',
        stats: { goldDay: st.goldDay || 0, goldWeek: st.goldWeek || 0, goldTotal: st.goldTotal || 0, killsDay: st.killsDay || 0, killsWeek: st.killsWeek || 0, killsTotal: st.killsTotal || 0 },
        index: idx
      };
    });
    const pending = (myGuild.pending || []).map(function(pr) {
      return { username: pr.username || '', hero_name: pr.hero_name || pr.heroName || '', hero_class: pr.hero_class || pr.heroClass || '' };
    });
    const donations = (myGuild.donations || []).slice(-20).reverse().map(function(d) {
      let dt = '';
      try { dt = new Date(d.created).toLocaleDateString(); } catch (e) {}
      return { hero_name: (d.hero_name || d.username || '').toUpperCase(), username: d.username || '', amount: d.amount || 0, date: dt, created: d.created || 0 };
    });
    const donsAll = myGuild.donations || [];
    let todaySum = 0, totalSum = 0;
    const todayStr = new Date().toISOString().slice(0, 10);
    donsAll.forEach(function(d){ totalSum += (d.amount || 0); try { if (new Date(d.created).toISOString().slice(0, 10) === todayStr) todaySum += (d.amount || 0); } catch (e) {} });
    let chat = myGuild.chat || [];
    if (!chat.length) chat = [{ username:'SYS', hero_name:'SYS', message:'Добро пожаловать в гильдию', messageEn:'Welcome to the guild' }];
    const hall = HALL.map(function(h) {
      const lvl = (myGuild.upgrades && myGuild.upgrades[h.id]) || 0;
      const max = lvl >= 5;
      const canBuy = !max && (myGuild.points || 0) >= (h.cost || 1);
      return { id: h.id, icon: h.icon, nameRU: h.nameRU, nameEN: h.nameEN, descRU: h.descRU, descEN: h.descEN, cost: h.cost || 1, lvl: lvl, max: max, canBuy: canBuy };
    });
    let createdStr = '';
    try { createdStr = new Date(myGuild.created || myGuild.createdAt || Date.now()).toLocaleDateString(); } catch (e) {}
    guildOut = {
      id: myGuild.id,
      name: myGuild.name || '',
      tag: myGuild.tag || '',
      emblem: myGuild.emblem || EMBLEMS[0],
      // PATCH GERB: отдаем оболочке как есть, без придуманного значения
      pattern: myGuild.pattern || null,
      color1: myGuild.color1 || null,
      color2: myGuild.color2 || null,
      desc: myGuild.desc || '',
      leader: myGuild.leader || '',
      level: myGuild.level || 1,
      xp: myGuild.xp || 0,
      xpNeed: xpNeed,
      xpPct: xpPct,
      goldGoal: goldGoal,
      treasury: myGuild.treasury || 0,
      goldPct: goldPct,
      points: myGuild.points || 0,
      upgrades: myGuild.upgrades || {},
      slots: slots,
      upDone: upDone,
      bonus: bonus,
      bonusChips: chips,
      members: members,
      memberCount: members.length,
      pending: pending,
      donations: donations,
      todaySum: todaySum,
      totalSum: totalSum,
      chat: chat.map(function(m){ return { username: m.username || '', hero_name: (m.hero_name || m.username || 'SYS').toUpperCase(), message: m.message || m.text || '' }; }),
      hall: hall,
      createdStr: createdStr,
      created: myGuild.created || myGuild.createdAt || 0
    };
  }
  const guildList = Object.values(guilds || {}).map(function(gg) {
    const g2 = normalizeGuild(gg);
    let leaderName = '';
    try {
      const lm = (g2.members || []).find(function(m){ return m.role === 'leader' || m.username === g2.leader; });
      if (lm) leaderName = lm.hero_name || lm.username || '';
    } catch (e) {}
    return { id: g2.id, name: g2.name || '', tag: g2.tag || '', emblem: g2.emblem || EMBLEMS[0], pattern: g2.pattern || null, color1: g2.color1 || null, color2: g2.color2 || null, member_count: (g2.members || []).length, leader_name: leaderName, leader: g2.leader || '' };
  });
  return {
    ok: true,
    gold: gold,
    totalResources: totalRes,
    heroName: heroName,
    heroId: heroId,
    heroClass: heroId,
    heroDisplay: getHeroDisplayName(heroId),
    username: username,
    guild: guildOut,
    guildList: guildList,
    emblems: EMBLEMS,
    createCost: GUILD_CREATE_COST,
    hall: HALL
  };
}

module.exports = function registerPage14(app, helpers) {
  app.get('/api/page14', (req, res) => {
    const username = req.query.user || req.query.username || '';
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, req.query.token)) return res.json({ ok: false, error: 'Нет доступа' });
    const userData = helpers.battleGetUserData(username);
    if (!userData) return res.json({ ok: false, error: 'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if (!active) return res.json({ ok: false, error: 'Нет активного сейва' });
    if (!active.hero && !active.heroId) return res.json({ ok: false, error: 'Нет героя в сейве' });
    const guilds = loadGuilds();
    return res.json(buildState(username, userData, active, guilds));
  });

  app.post('/api/page14/create', (req, res) => {
    const body = req.body || {};
    const username = body.username || body.user || '';
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok: false, error: 'Нет доступа' });
    const name = String(body.name || '').trim();
    const tag = String(body.tag || '').trim().toUpperCase();
    const desc = String(body.desc || '').trim();
    let emblemIdx = parseInt(body.emblemIdx ?? body.emblemIndex ?? 0) || 0;
    if (emblemIdx < 0 || emblemIdx >= EMBLEMS.length) emblemIdx = 0;
    // PATCH GERB: только берем то, что прислала оболочка. Ничего не придумываем.
    const pattern = String(body.pattern || body.crestPattern || 'solid').trim() || 'solid';
    const color1 = String(body.color1 || body.crestColor1 || '#7a8a9a').trim() || '#7a8a9a';
    const color2 = String(body.color2 || body.crestColor2 || color1).trim() || color1;
    if (name.length < 3) return res.json({ ok: false, error: 'Название от 3 символов' });
    if (tag.length < 2 || tag.length > 4) return res.json({ ok: false, error: 'Тег 2-4 буквы' });
    if (censor && censor.containsForbidden && censor.containsForbidden(name, true)) return res.json({ ok: false, error: 'Название гильдии запрещено' });
    const userData = helpers.battleGetUserData(username);
    if (!userData) return res.json({ ok: false, error: 'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if (!active) return res.json({ ok: false, error: 'Нет активного сейва' });
    if (!active.hero && !active.heroId) return res.json({ ok: false, error: 'Нет героя в сейве' });
    const gold = parseInt(active.gold || 0) || 0;
    if (gold < GUILD_CREATE_COST) return res.json({ ok: false, error: 'Недостаточно золота: ' + gold + '/' + GUILD_CREATE_COST });
    const guilds = loadGuilds();
    for (const gg of Object.values(guilds)) { if (gg && gg.name && censor && censor.normalizeWord && censor.normalizeWord(gg.name) === censor.normalizeWord(name)) return res.json({ ok: false, error: 'Название гильдии занято' }); }
    if (getGuildForUser(guilds, username)) return res.json({ ok: false, error: 'Ты уже в гильдии' });
    const heroId = (typeof active.hero === 'string' ? active.hero : (active.hero && active.hero.id ? active.hero.id : '')) || active.heroId || '';
    const heroName = active.name || username;
    const id = 'g_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    const g = { id: id, name: name, tag: tag, emblem: EMBLEMS[emblemIdx], pattern: pattern, color1: color1, color2: color2, desc: desc || '', leader: username, members: [{ username: username, hero_name: heroName, hero_class: heroId, role: 'leader', stats: { goldDay:0, goldWeek:0, goldTotal:0, killsDay:0, killsWeek:0, killsTotal:0 } }], pending: [], upgrades: { hp:0, power:0, def:0, crit:0, stam:0, treasury:0, xp:0, loot:0, regen:0, discount:0, craft:0, slots:0 }, xp:0, xpNeed:2000, goldGoal:5000, level:1, points:0, treasury:0, donations:[], chat:[], created: Date.now(), kills:0, xpKills:0 };
    active.gold = gold - GUILD_CREATE_COST;
    if (helpers.battleSaveUserData) helpers.battleSaveUserData(username, userData);
    guilds[id] = g;
    saveGuilds(guilds);
    const state = buildState(username, userData, active, guilds);
    return res.json({ ok: true, guild: state.guild, state: state });
  });

  app.post('/api/page14/join', (req, res) => {
    const body = req.body || {};
    const username = body.username || body.user || '';
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok: false, error: 'Нет доступа' });
    const guildId = body.guildId || body.id || '';
    if (!guildId) return res.json({ ok: false, error: 'Нет гильдии' });
    const userData = helpers.battleGetUserData(username);
    if (!userData) return res.json({ ok: false, error: 'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if (!active) return res.json({ ok: false, error: 'Нет активного сейва' });
    const guilds = loadGuilds();
    if (getGuildForUser(guilds, username)) return res.json({ ok: false, error: 'Ты уже в гильдии' });
    const g = guilds[guildId];
    if (!g) return res.json({ ok: false, error: 'Нет такой гильдии' });
    normalizeGuild(g);
    const alreadyPending = (g.pending || []).some(function(p){ return p.username === username; });
    if (alreadyPending) return res.json({ ok: false, error: 'Заявка уже отправлена' });
    const heroId = (typeof active.hero === 'string' ? active.hero : (active.hero && active.hero.id ? active.hero.id : '')) || active.heroId || '';
    const heroName = active.name || username;
    g.pending.push({ username: username, hero_name: heroName, hero_class: heroId, heroName: heroName, heroClass: heroId });
    saveGuilds(guilds);
    const state = buildState(username, userData, active, guilds);
    return res.json({ ok: true, pending: true, state: state });
  });

  app.post('/api/page14/approve', (req, res) => {
    const body = req.body || {};
    const username = body.username || body.user || '';
    const target = body.target || body.username2 || body.targetUsername || body.approveUsername || '';
    const targetName = body.targetUsername || body.target || target || body.username2 || '';
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok: false, error: 'Нет доступа' });
    const guilds = loadGuilds();
    const g = getGuildForUser(guilds, username);
    if (!g) return res.json({ ok: false, error: 'Ты не в гильдии' });
    normalizeGuild(g);
    const me = (g.members || []).find(function(m){ return m.username === username; });
    if (!me || me.role !== 'leader') return res.json({ ok: false, error: 'Только лидер' });
    const idx = (g.pending || []).findIndex(function(p){ return p.username === targetName; });
    if (idx === -1) return res.json({ ok: false, error: 'Нет такой заявки' });
    const pr = g.pending.splice(idx, 1)[0];
    const slots = getSlots(g);
    if ((g.members || []).length >= slots) return res.json({ ok: false, error: 'Нет мест в гильдии' });
    g.members.push({ username: pr.username, hero_name: pr.hero_name || pr.heroName || pr.username, hero_class: pr.hero_class || pr.heroClass || '', role: 'member', stats: { goldDay:0, goldWeek:0, goldTotal:0, killsDay:0, killsWeek:0, killsTotal:0 } });
    saveGuilds(guilds);
    const userData = helpers.battleGetUserData(username);
    const active = userData ? helpers.battleGetActiveSave(userData) : null;
    const state = active ? buildState(username, userData, active, guilds) : null;
    return res.json({ ok: true, guild: state ? state.guild : null, state: state });
  });

  app.post('/api/page14/decline', (req, res) => {
    const body = req.body || {};
    const username = body.username || body.user || '';
    const targetName = body.targetUsername || body.target || body.username2 || '';
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok: false, error: 'Нет доступа' });
    const guilds = loadGuilds();
    const g = getGuildForUser(guilds, username);
    if (!g) return res.json({ ok: false, error: 'Ты не в гильдии' });
    normalizeGuild(g);
    const me = (g.members || []).find(function(m){ return m.username === username; });
    if (!me || me.role !== 'leader') return res.json({ ok: false, error: 'Только лидер' });
    const idx = (g.pending || []).findIndex(function(p){ return p.username === targetName; });
    if (idx === -1) return res.json({ ok: false, error: 'Нет такой заявки' });
    g.pending.splice(idx, 1);
    saveGuilds(guilds);
    const userData = helpers.battleGetUserData(username);
    const active = userData ? helpers.battleGetActiveSave(userData) : null;
    const state = active ? buildState(username, userData, active, guilds) : null;
    return res.json({ ok: true, state: state });
  });

  app.post('/api/page14/kick', (req, res) => {
    const body = req.body || {};
    const username = body.username || body.user || '';
    const targetName = body.targetUsername || body.target || body.username2 || body.kickUsername || '';
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok: false, error: 'Нет доступа' });
    const guilds = loadGuilds();
    const g = getGuildForUser(guilds, username);
    if (!g) return res.json({ ok: false, error: 'Ты не в гильдии' });
    normalizeGuild(g);
    const me = (g.members || []).find(function(m){ return m.username === username; });
    if (!me || me.role !== 'leader') return res.json({ ok: false, error: 'Только лидер' });
    if (targetName === username) return res.json({ ok: false, error: 'Нельзя выгнать себя' });
    const idx = (g.members || []).findIndex(function(m){ return m.username === targetName; });
    if (idx === -1) return res.json({ ok: false, error: 'Нет такого участника' });
    g.members.splice(idx, 1);
    saveGuilds(guilds);
    const userData = helpers.battleGetUserData(username);
    const active = userData ? helpers.battleGetActiveSave(userData) : null;
    const state = active ? buildState(username, userData, active, guilds) : null;
    return res.json({ ok: true, state: state });
  });

  app.post('/api/page14/leave', (req, res) => {
    const body = req.body || {};
    const username = body.username || body.user || '';
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok: false, error: 'Нет доступа' });
    const guilds = loadGuilds();
    const g = getGuildForUser(guilds, username);
    if (!g) return res.json({ ok: false, error: 'Ты не в гильдии' });
    normalizeGuild(g);
    g.members = (g.members || []).filter(function(m){ return m.username !== username; });
    if (g.leader === username && g.members.length > 0) { g.leader = g.members[0].username; g.members[0].role = 'leader'; }
    if (g.members.length === 0) { delete guilds[g.id]; }
    saveGuilds(guilds);
    const userData = helpers.battleGetUserData(username);
    const active = userData ? helpers.battleGetActiveSave(userData) : null;
    const state = active ? buildState(username, userData, active, guilds) : null;
    return res.json({ ok: true, state: state });
  });

  app.post('/api/page14/upgradeHall', (req, res) => {
    const body = req.body || {};
    const username = body.username || body.user || '';
    const hallId = body.hallId || body.id || '';
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok: false, error: 'Нет доступа' });
    const hall = HALL.find(function(h){ return h.id === hallId; });
    if (!hall) return res.json({ ok: false, error: 'Нет такого улучшения' });
    const guilds = loadGuilds();
    const g = getGuildForUser(guilds, username);
    if (!g) return res.json({ ok: false, error: 'Ты не в гильдии' });
    normalizeGuild(g);
    const lvl = (g.upgrades && g.upgrades[hallId]) || 0;
    if (lvl >= 5) return res.json({ ok: false, error: 'Максимум' });
    const cost = hall.cost || 1;
    if ((g.points || 0) < cost) return res.json({ ok: false, error: 'Недостаточно очков гильдии: ' + (g.points || 0) + '/' + cost });
    g.points = (g.points || 0) - cost;
    if (!g.upgrades) g.upgrades = {};
    g.upgrades[hallId] = lvl + 1;
    saveGuilds(guilds);
    const userData = helpers.battleGetUserData(username);
    const active = userData ? helpers.battleGetActiveSave(userData) : null;
    const state = active ? buildState(username, userData, active, guilds) : null;
    return res.json({ ok: true, hallId: hallId, lvl: lvl + 1, points: g.points, state: state });
  });

  app.post('/api/page14/donate', (req, res) => {
    const body = req.body || {};
    const username = body.username || body.user || '';
    const amt = parseInt(body.amount) || 0;
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok: false, error: 'Нет доступа' });
    if (!amt || amt <= 0) return res.json({ ok: false, error: 'Введи сумму' });
    const userData = helpers.battleGetUserData(username);
    if (!userData) return res.json({ ok: false, error: 'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if (!active) return res.json({ ok: false, error: 'Нет активного сейва' });
    const gold = parseInt(active.gold || 0) || 0;
    if (gold < amt) return res.json({ ok: false, error: 'Недостаточно золота: ' + gold + '/' + amt });
    const guilds = loadGuilds();
    const g = getGuildForUser(guilds, username);
    if (!g) return res.json({ ok: false, error: 'Ты не в гильдии' });
    normalizeGuild(g);
    active.gold = gold - amt;
    if (helpers.battleSaveUserData) helpers.battleSaveUserData(username, userData);
    if (!g.donations) g.donations = [];
    g.donations.push({ username: username, hero_name: active.name || username, amount: amt, created: Date.now() });
    // Донат считает только центр: плюс золото участнику в ДЕНЬ / НЕДЕЛЯ / ВСЕГО, плюс казна, плюс уровень.
    // Страница сама казну и статистику не считает.
    try {
      if (progress && progress.addGuildDonation) progress.addGuildDonation(g, username, amt);
      else { g.treasury = (g.treasury || 0) + amt; checkLevelUp(g); }
    } catch (e) { g.treasury = (g.treasury || 0) + amt; checkLevelUp(g); }
    saveGuilds(guilds);
    const state = buildState(username, userData, active, guilds);
    return res.json({ ok: true, amount: amt, state: state });
  });

  // Килл сообщает только боец, считает только центр: участнику +1 килл, гильдии +1 опыт. Казна не трогается.
  app.post('/api/page14/kill', (req, res) => {
    const body = req.body || {};
    const username = body.username || body.user || '';
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok: false, error: 'Нет доступа' });
    const guilds = loadGuilds();
    const g = getGuildForUser(guilds, username);
    if (!g) return res.json({ ok: true, guild: null });
    normalizeGuild(g);
    try { if (progress && progress.repairGuildDonations) progress.repairGuildDonations(g); } catch (e) {}
    let r = null;
    try {
      if (progress && progress.addGuildKill) r = progress.addGuildKill(g, username);
    } catch (e) { r = null; }
    if (!r || !r.ok) return res.json({ ok: false, error: (r && r.error) || 'Нет участника' });
    saveGuilds(guilds);
    const userData = helpers.battleGetUserData(username);
    const active = userData ? helpers.battleGetActiveSave(userData) : null;
    const state = active ? buildState(username, userData, active, guilds) : null;
    return res.json({ ok: true, guild: state ? state.guild : null, state: state, result: r });
  });

  app.post('/api/page14/chat', (req, res) => {
    const body = req.body || {};
    const username = body.username || body.user || '';
    const rawMsg = String(body.message || body.text || '').trim();
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok: false, error: 'Нет доступа' });
    if (!rawMsg) return res.json({ ok: false, error: 'Пустое сообщение' });
    const guilds = loadGuilds();
    const g = getGuildForUser(guilds, username);
    if (!g) return res.json({ ok: false, error: 'Ты не в гильдии' });
    normalizeGuild(g);
    const userData = helpers.battleGetUserData(username);
    const active = userData ? helpers.battleGetActiveSave(userData) : null;
    const heroName = (active && active.name) || username;
    let clean = rawMsg.slice(0, 300);
    try { if (censor && censor.censorText) clean = censor.censorText(clean); } catch (e) {}
    if (!g.chat) g.chat = [];
    g.chat.push({ username: username, hero_name: heroName, message: clean, created: Date.now() });
    if (g.chat.length > 100) g.chat = g.chat.slice(-100);
    saveGuilds(guilds);
    const state = active ? buildState(username, userData, active, guilds) : null;
    return res.json({ ok: true, state: state });
  });
};

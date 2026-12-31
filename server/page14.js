// Страница 14 на сервере. Гильдия. Версия 3, пакет ремонта page14.
// Версия 3: приз ивента Guild Boss в истории казны показывается как
// 'ИВЕНТ GUILD BOSS', а не HERO (системная запись, не игрок). Старые
// записи приза в истории чинятся при показе, данные трогать не надо.
// Страница только показывает готовое и шлет действие.
// Слоты, очки, уровень, бонусы, зал, банк, чат считает только сервер.
// Логины других игроков на страницу не отдаются вообще: участники и заявки
// обозначаются внутренними ID, сервер сам сопоставляет ID с аккаунтом.
// Роли: leader, officer, member. Офицер принимает и отклоняет заявки,
// выгоняет обычных участников и улучшает зал. Назначает офицеров только лидер.
// Уровень героя берется свежий из сейва участника, список сортируется:
// лидер, офицеры, дальше по уровню героя.
// День и неделя статистики сбрасываются в progress.js версии 4 и новее,
// этот файл надо ставить вместе с ним.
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

function clampInt(v, min, max, def) {
  let n = parseInt(v);
  if (isNaN(n)) n = def;
  if (n < min) n = min;
  if (max !== null && max !== undefined && n > max) n = max;
  return n;
}
function makeId(prefix) {
  return prefix + '_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 1000000000).toString(36);
}
function isValidColor(c) { return /^#[0-9a-fA-F]{6}$/.test(String(c || '')); }
function isValidPattern(p) { return p === 'solid' || p === 'stripes' || p === 'chess'; }
function normalizeKey(s) {
  try { if (censor && censor.normalizeWord) return censor.normalizeWord(String(s || '')); } catch (e) {}
  return String(s || '').trim().toLowerCase();
}
function gameDateOf(value) {
  try { if (progress && progress.gameDateOf) return progress.gameDateOf(value); } catch (e) {}
  try { return new Date(value).toISOString().slice(0, 10); } catch (e) { return ''; }
}
function gameToday() {
  try { if (progress && progress.gameToday) return progress.gameToday(); } catch (e) {}
  return new Date().toISOString().slice(0, 10);
}
function gameWeekStart() {
  try { if (progress && progress.gameWeekStart) return progress.gameWeekStart(); } catch (e) {}
  return gameToday();
}
function formatDateLisbon(ts) {
  const ds = gameDateOf(ts);
  if (!ds) return '';
  const p = ds.split('-');
  return p[2] + '.' + p[1] + '.' + p[0];
}
function formatTimeLisbon(ts) {
  try {
    const parts = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date(ts)).forEach(function(x) { parts[x.type] = x.value; });
    return (parts.hour || '00') + ':' + (parts.minute || '00');
  } catch (e) { return ''; }
}
function freshStats() {
  return { goldDay: 0, goldWeek: 0, goldTotal: 0, killsDay: 0, killsWeek: 0, killsTotal: 0, dayKey: gameToday(), weekKey: gameWeekStart() };
}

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
// Битый файл гильдий не превращаем в пустой список: сначала пробуем резервную копию,
// если и она битая, возвращаем null и обработчики честно отказывают, ничего не затирая.
function loadGuilds() {
  const f = guildsFilePath();
  if (!fs.existsSync(f)) return {};
  try {
    const raw = fs.readFileSync(f, 'utf8');
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
    throw new Error('bad guilds');
  } catch (e) {
    try {
      const bak = fs.readFileSync(f + '.bak', 'utf8');
      const parsedBak = JSON.parse(bak);
      if (parsedBak && typeof parsedBak === 'object' && !Array.isArray(parsedBak)) return parsedBak;
    } catch (e2) {}
    return null;
  }
}
// Запись через временный файл: падение посреди записи не портит guilds.json.
function saveGuilds(guilds) {
  try {
    const f = guildsFilePath();
    const dir = path.dirname(f);
    try { if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); } catch (e) {}
    const tmp = f + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(guilds, null, 2));
    try { if (fs.existsSync(f)) fs.copyFileSync(f, f + '.bak'); } catch (e) {}
    fs.renameSync(tmp, f);
    return true;
  } catch (e) { return false; }
}
function restoreGuilds(guilds, snapshot) {
  try {
    const parsed = JSON.parse(snapshot);
    Object.keys(guilds).forEach(function(k) { delete guilds[k]; });
    Object.keys(parsed).forEach(function(k) { guilds[k] = parsed[k]; });
  } catch (e) {}
}
function getGuildForUser(guilds, username) {
  for (const g of Object.values(guilds || {})) {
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
function removePendingEverywhere(guilds, username) {
  Object.values(guilds || {}).forEach(function(g) {
    if (g && Array.isArray(g.pending)) {
      g.pending = g.pending.filter(function(p) { return !p || p.username !== username; });
    }
  });
}
function normalizeGuild(g) {
  if (!g || typeof g !== 'object') return null;
  if (!isValidPattern(g.pattern)) g.pattern = null;
  if (!isValidColor(g.color1)) g.color1 = null;
  if (!isValidColor(g.color2)) g.color2 = null;
  if (EMBLEMS.indexOf(g.emblem) === -1) g.emblem = EMBLEMS[0];
  g.name = String(g.name || '').slice(0, 40);
  g.tag = String(g.tag || '').toUpperCase().slice(0, 4);
  g.desc = String(g.desc || '').slice(0, 80);
  if (!g.upgrades || typeof g.upgrades !== 'object') g.upgrades = {};
  const keys = ['treasury','xp','power','slots','hp','stam','loot','discount','regen','crit','def','craft'];
  for (const k of keys) g.upgrades[k] = clampInt(g.upgrades[k], 0, 5, 0);
  g.level = clampInt(g.level, 1, null, 1);
  g.xp = clampInt(g.xp, 0, null, 0);
  g.xpNeed = clampInt(g.xpNeed, 1, null, 2000);
  g.goldGoal = clampInt(g.goldGoal, 1, null, 5000);
  g.points = clampInt(g.points, 0, null, 0);
  g.treasury = clampInt(g.treasury, 0, null, 0);
  if (!Array.isArray(g.members)) g.members = [];
  if (!Array.isArray(g.pending)) g.pending = [];
  if (!Array.isArray(g.donations)) g.donations = [];
  if (!Array.isArray(g.chat)) g.chat = [];
  if (g.chat.length > 100) g.chat = g.chat.slice(-100);
  const seen = {};
  g.members = g.members.map(function(m) {
    if (typeof m === 'string') return { id: makeId('m'), username: m, hero_name: '', hero_class: '', level: 1, role: (g.leader === m ? 'leader' : 'member'), joinedAt: 0, stats: freshStats() };
    if (m && typeof m === 'object' && m.username) {
      if (!m.id) m.id = makeId('m');
      if (!m.stats || typeof m.stats !== 'object') m.stats = freshStats();
      if (['leader','officer','member'].indexOf(m.role) === -1) m.role = (g.leader === m.username ? 'leader' : 'member');
      if (!m.hero_name || m.hero_name === m.username) m.hero_name = '';
      if (!m.hero_class) m.hero_class = '';
      m.level = clampInt(m.level, 1, null, 1);
      m.joinedAt = parseInt(m.joinedAt) || 0;
      return m;
    }
    return null;
  }).filter(function(m) {
    if (!m || seen[m.username]) return false;
    seen[m.username] = true;
    return true;
  });
  // Ровно один лидер. Лишний лидер становится офицером, а не пропадает.
  const leaderMember = g.members.find(function(m) { return m.username === g.leader; });
  if (leaderMember) {
    g.members.forEach(function(m) {
      if (m === leaderMember) m.role = 'leader';
      else if (m.role === 'leader') m.role = 'officer';
    });
  } else {
    const leaders = g.members.filter(function(m) { return m.role === 'leader'; });
    if (leaders.length) {
      leaders.slice(1).forEach(function(m) { m.role = 'officer'; });
      g.leader = leaders[0].username;
    } else if (g.members.length) {
      g.members[0].role = 'leader';
      g.leader = g.members[0].username;
    }
  }
  const seenPending = {};
  g.pending = g.pending.map(function(pr) {
    if (!pr || typeof pr !== 'object' || !pr.username) return null;
    if (!pr.id) pr.id = makeId('r');
    if (!pr.hero_name && pr.heroName) pr.hero_name = pr.heroName;
    if (!pr.hero_name || pr.hero_name === pr.username) pr.hero_name = '';
    if (!pr.hero_class && pr.heroClass) pr.hero_class = pr.heroClass;
    if (!pr.hero_class) pr.hero_class = '';
    pr.level = clampInt(pr.level, 1, null, 1);
    pr.createdAt = parseInt(pr.createdAt) || 0;
    return pr;
  }).filter(function(pr) {
    if (!pr || seenPending[pr.username]) return false;
    seenPending[pr.username] = true;
    return true;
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
    if (b.LOOT > 0 || (b.GOLD_MOBS || 0) > 0) chips.push({ text: '+' + b.LOOT + '% РЕСУРСЫ\n+' + (b.GOLD_MOBS || 0) + '% ЗОЛОТО С МОБОВ', textEn: '+' + b.LOOT + '% LOOT\n+' + (b.GOLD_MOBS || 0) + '% GOLD MOBS', double: true });
    if (b.DISCOUNT > 0) chips.push({ text: '-' + b.DISCOUNT + '% MARKET', textEn: '-' + b.DISCOUNT + '% MARKET', double: false });
    if (b.REGEN > 0) chips.push({ text: '+' + b.REGEN + '% STAM REGEN', textEn: '+' + b.REGEN + '% STAM REGEN', double: false });
    if (b.CRIT > 0) chips.push({ text: '+' + b.CRIT + '% CRIT', textEn: '+' + b.CRIT + '% CRIT', double: false });
    if (b.DEF > 0) chips.push({ text: '+' + b.DEF + ' DEF', textEn: '+' + b.DEF + ' DEF', double: false });
    if (b.CRAFT > 0) chips.push({ text: '-' + b.CRAFT + '% CRAFT', textEn: '-' + b.CRAFT + '% CRAFT', double: false });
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
      const heroes = heroesModule.HEROES;
      if (Array.isArray(heroes)) {
        const found = heroes.find(function(h) { return h && h.id === heroId; });
        if (found) return found.name || found.n || heroId || '';
      } else {
        const h = heroes[heroId] || heroes[String(heroId)];
        if (h && h.n) return h.n;
        if (h && h.name) return h.name;
      }
    }
  } catch (e) {}
  return heroId || '';
}
function heroIdOf(active) {
  if (!active) return '';
  return (typeof active.hero === 'string' ? active.hero : (active.hero && active.hero.id ? active.hero.id : '')) || active.heroId || '';
}
function levelOfActive(active) {
  if (!active) return 1;
  try { if (progress && progress.getLevelInfo) return progress.getLevelInfo(active.xp || 0).lvl; } catch (e) {}
  return clampInt(active.level, 1, null, 1);
}
function cleanHeroName(name, username) {
  const n = String(name || '').trim();
  if (!n || n === username) return 'HERO';
  return n;
}
// Свежие имя, класс, уровень и убийства героя из его сейва.
// Логин наружу не выходит, он нужен только чтобы найти сейв на сервере.
function heroInfoFor(username, fallback, helpers, cache) {
  if (cache && cache[username]) return cache[username];
  let info = null;
  try {
    const userData = helpers.battleGetUserData(username);
    const active = userData ? helpers.battleGetActiveSave(userData) : null;
    if (active && heroIdOf(active)) {
      info = {
        found: true,
        heroId: heroIdOf(active),
        heroName: cleanHeroName(active.name, username),
        level: levelOfActive(active),
        kills: parseInt(active.kills || 0) || 0
      };
    }
  } catch (e) {}
  if (!info) {
    info = {
      found: false,
      heroId: (fallback && (fallback.hero_class || fallback.heroClass)) || '',
      heroName: cleanHeroName(fallback && (fallback.hero_name || fallback.heroName), username),
      level: clampInt(fallback && fallback.level, 1, null, 1),
      kills: 0
    };
  }
  if (cache) cache[username] = info;
  return info;
}
function enrichMember(m, helpers, cache) {
  const info = heroInfoFor(m.username, m, helpers, cache);
  if (info.found) {
    m.hero_name = info.heroName;
    m.hero_class = info.heroId;
    m.level = info.level;
    if (typeof m.killsBaseline !== 'number') {
      const total = (m.stats && parseInt(m.stats.killsTotal)) || 0;
      m.killsBaseline = Math.max(0, (info.kills || 0) - total);
    }
  }
  return info;
}
function roleRank(role) {
  if (role === 'leader') return 0;
  if (role === 'officer') return 1;
  return 2;
}
function sortedMembers(g, helpers, cache) {
  const rows = (g.members || []).map(function(m) {
    return { m: m, info: enrichMember(m, helpers, cache) };
  });
  rows.sort(function(a, b) {
    const r = roleRank(a.m.role) - roleRank(b.m.role);
    if (r) return r;
    if (b.info.level !== a.info.level) return b.info.level - a.info.level;
    const n = String(a.info.heroName).localeCompare(String(b.info.heroName));
    if (n) return n;
    return (a.m.joinedAt || 0) - (b.m.joinedAt || 0);
  });
  return rows;
}

function buildState(username, userData, active, guilds, helpers) {
  const snapshot = JSON.stringify(guilds);
  const cache = {};
  const gold = parseInt(active.gold || 0) || 0;
  let totalRes = 0;
  const res = active.resources || {};
  for (const k in res) totalRes += parseInt(res[k] || 0) || 0;
  const heroId = heroIdOf(active);
  const heroName = cleanHeroName(active.name, username);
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
    const rows = sortedMembers(myGuild, helpers, cache);
    const myRow = rows.find(function(r) { return r.m.username === username; });
    const myRole = myRow ? myRow.m.role : 'member';
    const canManage = myRole === 'leader' || myRole === 'officer';
    const members = rows.map(function(r) {
      const m = r.m;
      const st = m.stats || {};
      return {
        id: m.id,
        hero_name: r.info.heroName,
        hero_class: r.info.heroId,
        level: r.info.level,
        role: m.role || 'member',
        icon: guildMemberIcon(r.info.heroId || ''),
        heroDisplay: getHeroDisplayName(r.info.heroId || ''),
        isLeader: m.role === 'leader',
        isOfficer: m.role === 'officer',
        isMe: m.username === username,
        stats: { goldDay: st.goldDay || 0, goldWeek: st.goldWeek || 0, goldTotal: st.goldTotal || 0, killsDay: st.killsDay || 0, killsWeek: st.killsWeek || 0, killsTotal: st.killsTotal || 0 }
      };
    });
    const pending = canManage ? (myGuild.pending || []).map(function(pr) {
      const info = heroInfoFor(pr.username, pr, helpers, cache);
      if (info.found) { pr.hero_name = info.heroName; pr.hero_class = info.heroId; pr.level = info.level; }
      return { id: pr.id, hero_name: info.heroName, hero_class: info.heroId, heroDisplay: getHeroDisplayName(info.heroId || ''), level: info.level, icon: guildMemberIcon(info.heroId || '') };
    }) : [];
    const donations = (myGuild.donations || []).slice(-20).reverse().map(function(d) {
      // Приз ивента Guild Boss в казну: это не игрок, а системная запись.
      // У неё username и hero_name одинаковые ('ИВЕНТ GUILD BOSS'), поэтому
      // обычная проверка "имя = логин, спрятать" превращала её в HERO.
      // Старые записи (page17 v21) писали heroName/name/type вместо hero_name,
      // их тоже узнаём здесь, чтобы уже лежащая в истории строка починилась сама.
      const isEventPrize = d.type === 'guild_boss_event'
        || String(d.id || '').indexOf('guild-boss:') === 0
        || d.username === 'ИВЕНТ GUILD BOSS'
        || d.hero_name === 'ИВЕНТ GUILD BOSS'
        || d.heroName === 'ИВЕНТ GUILD BOSS'
        || d.name === 'ИВЕНТ GUILD BOSS';
      let name = d.hero_name || d.heroName || '';
      if (isEventPrize) name = 'ИВЕНТ GUILD BOSS';
      else if (!name || name === d.username) name = heroInfoFor(d.username, d, helpers, cache).heroName;
      const created = d.created || d.time || d.at || 0;
      return { hero_name: String(name).toUpperCase(), amount: d.amount || 0, date: formatDateLisbon(created), created: created };
    });
    const donsAll = myGuild.donations || [];
    let todaySum = 0, weekSum = 0, totalSum = 0;
    const todayStr = gameToday();
    const weekStr = gameWeekStart();
    donsAll.forEach(function(d){
      totalSum += (d.amount || 0);
      const ds = gameDateOf(d.created);
      if (ds === todayStr) todaySum += (d.amount || 0);
      if (ds && ds >= weekStr && ds <= todayStr) weekSum += (d.amount || 0);
    });
    let chat = myGuild.chat || [];
    if (!chat.length) chat = [{ username:'SYS', hero_name:'SYS', message:'Добро пожаловать в гильдию', messageEn:'Welcome to the guild', created: 0 }];
    const hall = HALL.map(function(h) {
      const lvl = (myGuild.upgrades && myGuild.upgrades[h.id]) || 0;
      const max = lvl >= 5;
      const canAfford = !max && (myGuild.points || 0) >= (h.cost || 1);
      return { id: h.id, icon: h.icon, nameRU: h.nameRU, nameEN: h.nameEN, descRU: h.descRU, descEN: h.descEN, cost: h.cost || 1, lvl: lvl, max: max, canAfford: canAfford, canBuy: canAfford && canManage };
    });
    const leaderRow = rows.find(function(r) { return r.m.role === 'leader'; });
    guildOut = {
      id: myGuild.id,
      name: myGuild.name || '',
      tag: myGuild.tag || '',
      emblem: myGuild.emblem || EMBLEMS[0],
      pattern: myGuild.pattern || null,
      color1: myGuild.color1 || null,
      color2: myGuild.color2 || null,
      desc: myGuild.desc || '',
      leaderName: leaderRow ? leaderRow.info.heroName : '',
      leaderLevel: leaderRow ? leaderRow.info.level : 1,
      myRole: myRole,
      isLeader: myRole === 'leader',
      canManage: canManage,
      canUpgrade: canManage,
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
      weekSum: weekSum,
      totalSum: totalSum,
      chat: chat.map(function(m){
        let name = m.hero_name || '';
        if (m.username && m.username !== 'SYS' && (!name || name === m.username)) name = heroInfoFor(m.username, m, helpers, cache).heroName;
        if (!name) name = 'SYS';
        return { hero_name: String(name).toUpperCase(), message: m.message || m.text || '', created: m.created || 0, timeStr: m.created ? formatTimeLisbon(m.created) : '' };
      }),
      hall: hall,
      createdStr: formatDateLisbon(myGuild.created || myGuild.createdAt || Date.now()),
      created: myGuild.created || myGuild.createdAt || 0
    };
  }
  const guildList = Object.values(guilds || {}).map(function(gg) {
    const g2 = normalizeGuild(gg);
    if (!g2) return null;
    const leader = (g2.members || []).find(function(m){ return m.role === 'leader'; });
    const leaderInfo = leader ? enrichMember(leader, helpers, cache) : null;
    const slots2 = getSlots(g2);
    return {
      id: g2.id,
      name: g2.name || '',
      tag: g2.tag || '',
      desc: g2.desc || '',
      emblem: g2.emblem || EMBLEMS[0],
      pattern: g2.pattern || null,
      color1: g2.color1 || null,
      color2: g2.color2 || null,
      level: g2.level || 1,
      member_count: (g2.members || []).length,
      slots: slots2,
      isFull: (g2.members || []).length >= slots2,
      leader_name: leaderInfo ? leaderInfo.heroName : '',
      leader_level: leaderInfo ? leaderInfo.level : 1,
      myPending: (g2.pending || []).some(function(p) { return p.username === username; })
    };
  }).filter(Boolean);
  const state = {
    ok: true,
    gold: gold,
    totalResources: totalRes,
    heroName: heroName,
    heroId: heroId,
    heroClass: heroId,
    heroLevel: levelOfActive(active),
    heroDisplay: getHeroDisplayName(heroId),
    guild: guildOut,
    guildList: guildList,
    emblems: EMBLEMS,
    createCost: GUILD_CREATE_COST,
    hall: HALL
  };
  state._dirty = JSON.stringify(guilds) !== snapshot;
  return state;
}

module.exports = function registerPage14(app, helpers) {
  function authUsername(source) {
    const username = (source && (source.username || source.user)) || '';
    if (!username) return '';
    if (!helpers.checkToken || !helpers.checkToken(username, source.token)) return '';
    return username;
  }
  function loadOrFail(res) {
    const guilds = loadGuilds();
    if (guilds === null) {
      res.json({ ok: false, error: 'Файл гильдий повреждён, напиши админу' });
      return null;
    }
    return guilds;
  }
  function mySave(username) {
    try {
      const userData = helpers.battleGetUserData(username);
      const active = userData ? helpers.battleGetActiveSave(userData) : null;
      return { userData: userData, active: active };
    } catch (e) { return { userData: null, active: null }; }
  }
  function sendState(res, username, guilds, extra) {
    const s = mySave(username);
    if (!s.active) return res.json({ ok: false, error: 'Нет активного сейва' });
    const state = buildState(username, s.userData, s.active, guilds, helpers);
    if (state._dirty) saveGuilds(guilds);
    delete state._dirty;
    return res.json(Object.assign({ ok: true, guild: state.guild, state: state }, extra || {}));
  }
  function myGuildAndMember(guilds, username) {
    const g = getGuildForUser(guilds, username);
    if (!g) return { g: null, me: null };
    normalizeGuild(g);
    const me = (g.members || []).find(function(m) { return m.username === username; }) || null;
    return { g: g, me: me };
  }

  app.get('/api/page14', (req, res) => {
    const username = authUsername(req.query || {});
    if (!username) return res.json({ ok: false, error: 'Нет доступа' });
    const s = mySave(username);
    if (!s.userData) return res.json({ ok: false, error: 'Нет сейва' });
    if (!s.active) return res.json({ ok: false, error: 'Нет активного сейва' });
    if (!heroIdOf(s.active)) return res.json({ ok: false, error: 'Нет героя в сейве' });
    const guilds = loadOrFail(res);
    if (!guilds) return;
    const state = buildState(username, s.userData, s.active, guilds, helpers);
    if (state._dirty) saveGuilds(guilds);
    delete state._dirty;
    return res.json(state);
  });

  app.post('/api/page14/create', (req, res) => {
    const body = req.body || {};
    const username = authUsername(body);
    if (!username) return res.json({ ok: false, error: 'Нет доступа' });
    const name = String(body.name || '').trim();
    const tag = String(body.tag || '').trim().toUpperCase();
    const desc = String(body.desc || '').trim().slice(0, 80);
    let emblemIdx = parseInt(body.emblemIdx ?? body.emblemIndex ?? 0) || 0;
    if (emblemIdx < 0 || emblemIdx >= EMBLEMS.length) emblemIdx = 0;
    const pattern = String(body.pattern || body.crestPattern || 'solid').trim();
    const color1 = String(body.color1 || body.crestColor1 || '#7a8a9a').trim();
    const color2 = String(body.color2 || body.crestColor2 || color1).trim();
    if (name.length < 3 || name.length > 24) return res.json({ ok: false, error: 'Название от 3 до 24 символов' });
    if (!/^[A-ZА-ЯЁ0-9]{2,4}$/.test(tag)) return res.json({ ok: false, error: 'Тег 2-4 буквы или цифры' });
    if (!isValidPattern(pattern)) return res.json({ ok: false, error: 'Нет такого узора герба' });
    if (!isValidColor(color1) || !isValidColor(color2)) return res.json({ ok: false, error: 'Цвет герба должен быть вида #rrggbb' });
    if (censor && censor.containsForbidden && censor.containsForbidden(name, true)) return res.json({ ok: false, error: 'Название гильдии запрещено' });
    if (censor && censor.containsForbidden && censor.containsForbidden(tag, true)) return res.json({ ok: false, error: 'Тег гильдии запрещён' });
    const s = mySave(username);
    if (!s.userData) return res.json({ ok: false, error: 'Нет сейва' });
    if (!s.active) return res.json({ ok: false, error: 'Нет активного сейва' });
    if (!heroIdOf(s.active)) return res.json({ ok: false, error: 'Нет героя в сейве' });
    const gold = parseInt(s.active.gold || 0) || 0;
    if (gold < GUILD_CREATE_COST) return res.json({ ok: false, error: 'Недостаточно золота: ' + gold + '/' + GUILD_CREATE_COST });
    const guilds = loadOrFail(res);
    if (!guilds) return;
    for (const gg of Object.values(guilds)) {
      if (!gg) continue;
      if (gg.name && normalizeKey(gg.name) === normalizeKey(name)) return res.json({ ok: false, error: 'Название гильдии занято' });
      if (gg.tag && normalizeKey(gg.tag) === normalizeKey(tag)) return res.json({ ok: false, error: 'Тег гильдии занят' });
    }
    if (getGuildForUser(guilds, username)) return res.json({ ok: false, error: 'Ты уже в гильдии' });
    const snapshot = JSON.stringify(guilds);
    removePendingEverywhere(guilds, username);
    const id = makeId('g');
    guilds[id] = {
      id: id, name: name, tag: tag, emblem: EMBLEMS[emblemIdx], pattern: pattern, color1: color1, color2: color2,
      desc: desc, leader: username,
      members: [{ id: makeId('m'), username: username, hero_name: cleanHeroName(s.active.name, username), hero_class: heroIdOf(s.active), level: levelOfActive(s.active), role: 'leader', joinedAt: Date.now(), killsBaseline: parseInt(s.active.kills || 0) || 0, stats: freshStats() }],
      pending: [],
      upgrades: { hp:0, power:0, def:0, crit:0, stam:0, treasury:0, xp:0, loot:0, regen:0, discount:0, craft:0, slots:0 },
      xp:0, xpNeed:2000, goldGoal:5000, level:1, points:0, treasury:0, donations:[], chat:[], created: Date.now(), kills:0, xpKills:0
    };
    if (!saveGuilds(guilds)) {
      restoreGuilds(guilds, snapshot);
      return res.json({ ok: false, error: 'Не удалось сохранить гильдию, золото не списано' });
    }
    s.active.gold = gold - GUILD_CREATE_COST;
    const savedUser = helpers.battleSaveUserData ? helpers.battleSaveUserData(username, s.userData) : true;
    if (savedUser === false) {
      restoreGuilds(guilds, snapshot);
      saveGuilds(guilds);
      return res.json({ ok: false, error: 'Не удалось сохранить героя, гильдия не создана' });
    }
    return sendState(res, username, guilds);
  });

  app.post('/api/page14/join', (req, res) => {
    const body = req.body || {};
    const username = authUsername(body);
    if (!username) return res.json({ ok: false, error: 'Нет доступа' });
    const guildId = body.guildId || body.id || '';
    if (!guildId) return res.json({ ok: false, error: 'Нет гильдии' });
    const s = mySave(username);
    if (!s.userData) return res.json({ ok: false, error: 'Нет сейва' });
    if (!s.active || !heroIdOf(s.active)) return res.json({ ok: false, error: 'Нет героя в сейве' });
    const guilds = loadOrFail(res);
    if (!guilds) return;
    if (getGuildForUser(guilds, username)) return res.json({ ok: false, error: 'Ты уже в гильдии' });
    const g = guilds[guildId];
    if (!g) return res.json({ ok: false, error: 'Нет такой гильдии' });
    normalizeGuild(g);
    if ((g.members || []).length >= getSlots(g)) return res.json({ ok: false, error: 'Гильдия заполнена' });
    if ((g.pending || []).some(function(p){ return p.username === username; })) return res.json({ ok: false, error: 'Заявка уже отправлена' });
    g.pending.push({ id: makeId('r'), username: username, hero_name: cleanHeroName(s.active.name, username), hero_class: heroIdOf(s.active), level: levelOfActive(s.active), createdAt: Date.now() });
    if (!saveGuilds(guilds)) return res.json({ ok: false, error: 'Не удалось сохранить заявку' });
    return sendState(res, username, guilds, { pending: true });
  });

  app.post('/api/page14/approve', (req, res) => {
    const body = req.body || {};
    const username = authUsername(body);
    if (!username) return res.json({ ok: false, error: 'Нет доступа' });
    const requestId = String(body.requestId || '');
    const guilds = loadOrFail(res);
    if (!guilds) return;
    const found = myGuildAndMember(guilds, username);
    if (!found.g || !found.me) return res.json({ ok: false, error: 'Ты не в гильдии' });
    if (found.me.role !== 'leader' && found.me.role !== 'officer') return res.json({ ok: false, error: 'Только лидер или офицер' });
    const g = found.g;
    const idx = (g.pending || []).findIndex(function(p){ return p.id === requestId; });
    if (idx === -1) return res.json({ ok: false, error: 'Нет такой заявки' });
    const pr = g.pending[idx];
    if ((g.members || []).length >= getSlots(g)) return res.json({ ok: false, error: 'Нет мест в гильдии' });
    if (getGuildForUser(guilds, pr.username)) {
      removePendingEverywhere(guilds, pr.username);
      saveGuilds(guilds);
      return res.json({ ok: false, error: 'Игрок уже вступил в другую гильдию' });
    }
    const info = heroInfoFor(pr.username, pr, helpers, {});
    if (!info.found) return res.json({ ok: false, error: 'Герой заявителя не найден' });
    removePendingEverywhere(guilds, pr.username);
    g.members.push({ id: makeId('m'), username: pr.username, hero_name: info.heroName, hero_class: info.heroId, level: info.level, role: 'member', joinedAt: Date.now(), killsBaseline: info.kills || 0, stats: freshStats() });
    if (!saveGuilds(guilds)) return res.json({ ok: false, error: 'Не удалось сохранить гильдию' });
    return sendState(res, username, guilds);
  });

  app.post('/api/page14/decline', (req, res) => {
    const body = req.body || {};
    const username = authUsername(body);
    if (!username) return res.json({ ok: false, error: 'Нет доступа' });
    const requestId = String(body.requestId || '');
    const guilds = loadOrFail(res);
    if (!guilds) return;
    const found = myGuildAndMember(guilds, username);
    if (!found.g || !found.me) return res.json({ ok: false, error: 'Ты не в гильдии' });
    if (found.me.role !== 'leader' && found.me.role !== 'officer') return res.json({ ok: false, error: 'Только лидер или офицер' });
    const idx = (found.g.pending || []).findIndex(function(p){ return p.id === requestId; });
    if (idx === -1) return res.json({ ok: false, error: 'Нет такой заявки' });
    found.g.pending.splice(idx, 1);
    if (!saveGuilds(guilds)) return res.json({ ok: false, error: 'Не удалось сохранить гильдию' });
    return sendState(res, username, guilds);
  });

  app.post('/api/page14/kick', (req, res) => {
    const body = req.body || {};
    const username = authUsername(body);
    if (!username) return res.json({ ok: false, error: 'Нет доступа' });
    const memberId = String(body.memberId || '');
    const guilds = loadOrFail(res);
    if (!guilds) return;
    const found = myGuildAndMember(guilds, username);
    if (!found.g || !found.me) return res.json({ ok: false, error: 'Ты не в гильдии' });
    if (found.me.role !== 'leader' && found.me.role !== 'officer') return res.json({ ok: false, error: 'Только лидер или офицер' });
    const idx = (found.g.members || []).findIndex(function(m){ return m.id === memberId; });
    if (idx === -1) return res.json({ ok: false, error: 'Нет такого участника' });
    const target = found.g.members[idx];
    if (target.username === username) return res.json({ ok: false, error: 'Нельзя выгнать себя' });
    if (target.role === 'leader') return res.json({ ok: false, error: 'Нельзя выгнать лидера' });
    if (found.me.role === 'officer' && target.role === 'officer') return res.json({ ok: false, error: 'Офицер не может выгнать офицера' });
    found.g.members.splice(idx, 1);
    if (!saveGuilds(guilds)) return res.json({ ok: false, error: 'Не удалось сохранить гильдию' });
    return sendState(res, username, guilds);
  });

  app.post('/api/page14/setRole', (req, res) => {
    const body = req.body || {};
    const username = authUsername(body);
    if (!username) return res.json({ ok: false, error: 'Нет доступа' });
    const memberId = String(body.memberId || '');
    const role = String(body.role || '');
    if (role !== 'officer' && role !== 'member') return res.json({ ok: false, error: 'Нет такой роли' });
    const guilds = loadOrFail(res);
    if (!guilds) return;
    const found = myGuildAndMember(guilds, username);
    if (!found.g || !found.me) return res.json({ ok: false, error: 'Ты не в гильдии' });
    if (found.me.role !== 'leader') return res.json({ ok: false, error: 'Только лидер назначает офицеров' });
    const target = (found.g.members || []).find(function(m){ return m.id === memberId; });
    if (!target) return res.json({ ok: false, error: 'Нет такого участника' });
    if (target.username === username || target.role === 'leader') return res.json({ ok: false, error: 'Роль лидера так не меняется' });
    target.role = role;
    if (!saveGuilds(guilds)) return res.json({ ok: false, error: 'Не удалось сохранить гильдию' });
    return sendState(res, username, guilds);
  });

  app.post('/api/page14/leave', (req, res) => {
    const body = req.body || {};
    const username = authUsername(body);
    if (!username) return res.json({ ok: false, error: 'Нет доступа' });
    const guilds = loadOrFail(res);
    if (!guilds) return;
    const found = myGuildAndMember(guilds, username);
    if (!found.g || !found.me) return res.json({ ok: false, error: 'Ты не в гильдии' });
    const g = found.g;
    const wasLeader = found.me.role === 'leader';
    g.members = (g.members || []).filter(function(m){ return m.username !== username; });
    if (g.members.length === 0) {
      delete guilds[g.id];
    } else if (wasLeader) {
      const rows = sortedMembers(g, helpers, {});
      const next = rows[0].m;
      next.role = 'leader';
      g.leader = next.username;
    }
    if (!saveGuilds(guilds)) return res.json({ ok: false, error: 'Не удалось сохранить гильдию' });
    return sendState(res, username, guilds);
  });

  app.post('/api/page14/edit', (req, res) => {
    const body = req.body || {};
    const username = authUsername(body);
    if (!username) return res.json({ ok: false, error: 'Нет доступа' });
    const guilds = loadOrFail(res);
    if (!guilds) return;
    const found = myGuildAndMember(guilds, username);
    if (!found.g || !found.me) return res.json({ ok: false, error: 'Ты не в гильдии' });
    if (found.me.role !== 'leader') return res.json({ ok: false, error: 'Только лидер меняет гильдию' });
    const g = found.g;
    if (body.desc !== undefined) g.desc = String(body.desc || '').trim().slice(0, 80);
    if (body.emblemIdx !== undefined) {
      const idx = parseInt(body.emblemIdx);
      if (isNaN(idx) || idx < 0 || idx >= EMBLEMS.length) return res.json({ ok: false, error: 'Нет такой эмблемы' });
      g.emblem = EMBLEMS[idx];
    }
    if (body.pattern !== undefined) {
      if (!isValidPattern(String(body.pattern))) return res.json({ ok: false, error: 'Нет такого узора герба' });
      g.pattern = String(body.pattern);
    }
    if (body.color1 !== undefined) {
      if (!isValidColor(String(body.color1))) return res.json({ ok: false, error: 'Цвет герба должен быть вида #rrggbb' });
      g.color1 = String(body.color1);
    }
    if (body.color2 !== undefined) {
      if (!isValidColor(String(body.color2))) return res.json({ ok: false, error: 'Цвет герба должен быть вида #rrggbb' });
      g.color2 = String(body.color2);
    }
    if (!saveGuilds(guilds)) return res.json({ ok: false, error: 'Не удалось сохранить гильдию' });
    return sendState(res, username, guilds);
  });

  app.post('/api/page14/upgradeHall', (req, res) => {
    const body = req.body || {};
    const username = authUsername(body);
    if (!username) return res.json({ ok: false, error: 'Нет доступа' });
    const hallId = body.hallId || body.id || '';
    const hall = HALL.find(function(h){ return h.id === hallId; });
    if (!hall) return res.json({ ok: false, error: 'Нет такого улучшения' });
    const guilds = loadOrFail(res);
    if (!guilds) return;
    const found = myGuildAndMember(guilds, username);
    if (!found.g || !found.me) return res.json({ ok: false, error: 'Ты не в гильдии' });
    if (found.me.role !== 'leader' && found.me.role !== 'officer') return res.json({ ok: false, error: 'Улучшает только лидер или офицер' });
    const g = found.g;
    const lvl = (g.upgrades && g.upgrades[hallId]) || 0;
    if (lvl >= 5) return res.json({ ok: false, error: 'Максимум' });
    const cost = hall.cost || 1;
    if ((g.points || 0) < cost) return res.json({ ok: false, error: 'Недостаточно очков гильдии: ' + (g.points || 0) + '/' + cost });
    g.points = (g.points || 0) - cost;
    if (!g.upgrades) g.upgrades = {};
    g.upgrades[hallId] = lvl + 1;
    if (!saveGuilds(guilds)) return res.json({ ok: false, error: 'Не удалось сохранить гильдию' });
    return sendState(res, username, guilds, { hallId: hallId, lvl: lvl + 1, points: g.points });
  });

  app.post('/api/page14/donate', (req, res) => {
    const body = req.body || {};
    const username = authUsername(body);
    if (!username) return res.json({ ok: false, error: 'Нет доступа' });
    const amt = Number(body.amount);
    if (!Number.isInteger(amt) || amt <= 0) return res.json({ ok: false, error: 'Введи целую сумму' });
    const s = mySave(username);
    if (!s.userData) return res.json({ ok: false, error: 'Нет сейва' });
    if (!s.active) return res.json({ ok: false, error: 'Нет активного сейва' });
    const gold = parseInt(s.active.gold || 0) || 0;
    if (gold < amt) return res.json({ ok: false, error: 'Недостаточно золота: ' + gold + '/' + amt });
    const guilds = loadOrFail(res);
    if (!guilds) return;
    const found = myGuildAndMember(guilds, username);
    if (!found.g || !found.me) return res.json({ ok: false, error: 'Ты не в гильдии' });
    const g = found.g;
    const snapshot = JSON.stringify(guilds);
    if (!g.donations) g.donations = [];
    g.donations.push({ username: username, hero_name: cleanHeroName(s.active.name, username), amount: amt, created: Date.now() });
    // Донат считает только центр: плюс золото участнику в ДЕНЬ / НЕДЕЛЯ / ВСЕГО, плюс казна, плюс уровень.
    let counted = null;
    try {
      if (progress && progress.addGuildDonation) counted = progress.addGuildDonation(g, username, amt);
    } catch (e) { counted = null; }
    if (!counted || !counted.ok) {
      g.treasury = (g.treasury || 0) + amt;
      checkLevelUp(g);
    }
    if (!saveGuilds(guilds)) {
      restoreGuilds(guilds, snapshot);
      return res.json({ ok: false, error: 'Не удалось сохранить донат, золото не списано' });
    }
    s.active.gold = gold - amt;
    const savedUser = helpers.battleSaveUserData ? helpers.battleSaveUserData(username, s.userData) : true;
    if (savedUser === false) {
      restoreGuilds(guilds, snapshot);
      saveGuilds(guilds);
      return res.json({ ok: false, error: 'Не удалось сохранить героя, донат отменён' });
    }
    return sendState(res, username, guilds, { amount: amt });
  });

  // Убийство сообщает бой, но сервер сверяет его со счётчиком убийств в сейве героя.
  // Засчитать больше, чем реально убито с момента вступления в гильдию, нельзя,
  // поэтому повторные запросы ничего не накручивают.
  app.post('/api/page14/kill', (req, res) => {
    const body = req.body || {};
    const username = authUsername(body);
    if (!username) return res.json({ ok: false, error: 'Нет доступа' });
    const s = mySave(username);
    if (!s.active) return res.json({ ok: false, error: 'Нет активного сейва' });
    const guilds = loadOrFail(res);
    if (!guilds) return;
    const found = myGuildAndMember(guilds, username);
    if (!found.g || !found.me) return res.json({ ok: true, guild: null, counted: 0 });
    const g = found.g;
    const me = found.me;
    enrichMember(me, helpers, {});
    try { if (progress && progress.repairGuildDonations) progress.repairGuildDonations(g); } catch (e) {}
    const saveKills = parseInt(s.active.kills || 0) || 0;
    const baseline = typeof me.killsBaseline === 'number' ? me.killsBaseline : Math.max(0, saveKills - ((me.stats && me.stats.killsTotal) || 0));
    me.killsBaseline = baseline;
    const allowed = saveKills - baseline - ((me.stats && me.stats.killsTotal) || 0);
    const count = Math.max(0, Math.min(allowed, 1000));
    let last = null;
    for (let i = 0; i < count; i += 1) {
      try {
        if (progress && progress.addGuildKill) last = progress.addGuildKill(g, username);
      } catch (e) { last = null; }
      if (!last || !last.ok) {
        if (!me.stats) me.stats = freshStats();
        me.stats.killsDay += 1; me.stats.killsWeek += 1; me.stats.killsTotal += 1;
        g.xp = (g.xp || 0) + 1;
        g.kills = (g.kills || 0) + 1;
        checkLevelUp(g);
        last = { ok: true };
      }
    }
    if (!saveGuilds(guilds)) return res.json({ ok: false, error: 'Не удалось сохранить гильдию' });
    return sendState(res, username, guilds, { counted: count, result: last });
  });

  app.post('/api/page14/chat', (req, res) => {
    const body = req.body || {};
    const username = authUsername(body);
    if (!username) return res.json({ ok: false, error: 'Нет доступа' });
    const rawMsg = String(body.message || body.text || '').trim();
    if (!rawMsg) return res.json({ ok: false, error: 'Пустое сообщение' });
    const guilds = loadOrFail(res);
    if (!guilds) return;
    const found = myGuildAndMember(guilds, username);
    if (!found.g || !found.me) return res.json({ ok: false, error: 'Ты не в гильдии' });
    const s = mySave(username);
    const heroName = cleanHeroName(s.active && s.active.name, username);
    let clean = rawMsg.slice(0, 300);
    try { if (censor && censor.censorText) clean = censor.censorText(clean); } catch (e) {}
    if (!found.g.chat) found.g.chat = [];
    found.g.chat.push({ username: username, hero_name: heroName, message: clean, created: Date.now() });
    if (found.g.chat.length > 100) found.g.chat = found.g.chat.slice(-100);
    if (!saveGuilds(guilds)) return res.json({ ok: false, error: 'Не удалось сохранить сообщение' });
    return sendState(res, username, guilds);
  });
};

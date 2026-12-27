// Страница 13 на сервере. Пасс, сезон, награды, боевой пропуск.
// Страница только показывает готовое и шлет действие.
// Сезон, подарки, уровень пасса и призы считает только сервер.
// Опыт, уровень и очки считает только центр. Страница 13 сама опыт не прибавляет.
// Внешний вид не меняем, меняем только то, кто считает.
//
// Пасс, три ряда:
// БЕСПЛАТНО x1 для всех, ПРЕМИУМ x2 за 5 USDC, ЭЛИТ x3 за 10 USDC.
// Элит включает премиум, поэтому платные ряды элита вместе дают x2 + x3 = x5.
// Апгрейд Premium -> Elite в магазине стоит доплату 5 USDC, это считает page20.
// Ранг хранится в сейве по сезонам: active.passTierBySeason[сезон] = 'premium' | 'elite'.
// Зелья не умножаются по количеству, меняется размер: бесплатно XS, премиум M, элит L.
// Уже забранные бесплатные награды лежат как раньше в active.passClaimed[сезон],
// премиум и элит забранное лежит отдельно, поэтому покупка задним числом работает.
const progress = require('./progress.js');

const RES_CYCLE = ['quartz', 'wood', 'diamond', 'water', 'stone', 'bone'];
const RES_RU = { quartz: 'Кварц', wood: 'Дерево', diamond: 'Алмаз', water: 'Вода', stone: 'Камень', bone: 'Кость' };
const RES_EN = { quartz: 'Quartz', wood: 'Wood', diamond: 'Diamond', water: 'Water', stone: 'Stone', bone: 'Bone' };
const RES_ICON = { quartz: '💎', wood: '🪵', diamond: '💠', water: '💧', stone: '🪨', bone: '🦴' };
const POT_CYCLE = ['potion-hp-xs', 'potion-mana-xs', 'potion-stam-xs'];
const POT_RU = { 'potion-hp-xs': 'Зелье HP XS', 'potion-mana-xs': 'Зелье Mana XS', 'potion-stam-xs': 'Зелье Stam XS', 'potion-hp-m': 'Зелье HP M', 'potion-mana-m': 'Зелье Mana M', 'potion-stam-m': 'Зелье Stam M', 'potion-hp-l': 'Зелье HP L', 'potion-mana-l': 'Зелье Mana L', 'potion-stam-l': 'Зелье Stam L', 'potion-hp-s': 'Зелье HP S', 'potion-hp-xl': 'Зелье HP XL', 'potion-mana-xl': 'Зелье Mana XL', 'potion-stam-xl': 'Зелье Stam XL' };
const POT_EN = { 'potion-hp-xs': 'Potion HP XS', 'potion-mana-xs': 'Potion Mana XS', 'potion-stam-xs': 'Potion Stam XS', 'potion-hp-m': 'Potion HP M', 'potion-mana-m': 'Potion Mana M', 'potion-stam-m': 'Potion Stam M', 'potion-hp-l': 'Potion HP L', 'potion-mana-l': 'Potion Mana L', 'potion-stam-l': 'Potion Stam L', 'potion-hp-s': 'Potion HP S', 'potion-hp-xl': 'Potion HP XL', 'potion-mana-xl': 'Potion Mana XL', 'potion-stam-xl': 'Potion Stam XL' };
const MONTH_RU_GEN = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const MONTH_EN_GEN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const MONTH_RU_UP = ['ЯНВАРЬ','ФЕВРАЛЬ','МАРТ','АПРЕЛЬ','МАЙ','ИЮНЬ','ИЮЛЬ','АВГУСТ','СЕНТЯБРЬ','ОКТЯБРЬ','НОЯБРЬ','ДЕКАБРЬ'];
const MONTH_EN_UP = ['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];

function getSeasonInfo(nowDate) {
  const now = nowDate || new Date();
  const y = now.getFullYear(), m = now.getMonth();
  const startMonth = Math.floor(m / 2) * 2;
  const start = new Date(y, startMonth, 1);
  const end = new Date(y, startMonth + 2, 0, 23, 59, 59);
  let seasonNum = 1;
  if (!(y === 2026 && startMonth === 10)) {
    seasonNum = 1 + ((y - 2026) * 6 + (startMonth / 2 - 5));
    if (seasonNum < 1) seasonNum = 1;
  }
  const total = Math.floor((new Date(y, startMonth + 2, 0) - new Date(y, startMonth, 1)) / 86400000) + 1;
  let passed = Math.floor((now - new Date(y, startMonth, 1)) / 86400000) + 1;
  if (passed < 0) passed = 0;
  if (passed > total) passed = total;
  const left = total - passed;
  const pct = Math.floor(passed / total * 100);
  let diff = end - now;
  if (diff < 0) diff = 0;
  const daysLeft = Math.floor(diff / 86400000);
  const hoursLeft = Math.floor((diff % 86400000) / 3600000);
  return { num: seasonNum, start: start, end: end, total: total, passed: passed, left: left, pct: pct, now: now, daysLeft: daysLeft, hoursLeft: hoursLeft, startMonth: startMonth, year: y, month: m };
}

function fmtDateRu(d) {
  return d.getDate() + ' ' + MONTH_RU_GEN[d.getMonth()] + ' ' + d.getFullYear();
}
function fmtDateEn(d) {
  return MONTH_EN_GEN[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
}

function getSeasonNews(seasonNum) {
  if (seasonNum === 1) {
    return [
      { titleRu: '3 новые локи:', titleEn: '3 new locations:', textRu: 'Болото, Вулкан, Руины, новые мобы, боссы и ресурсы Вода, Камень, Кость.', textEn: 'Swamp, Volcano, Ruins, new mobs, bosses and resources Water, Stone, Bone.' },
      { titleRu: '51 миссия вместо 22:', titleEn: '51 missions instead of 22:', textRu: '6 фаз на каждой локе, 20, 50, 100, 200, 300, 500 мобов. Титулы на 3 фазе зеленые, 4, синие, 5, красные, 6, желтые, ', textEn: '6 phases per location, 20, 50, 100, 200, 300, 500 mobs. Titles on phase 3 green, 4 blue, 5 red, 6 yellow, ', extraRu: 'ВЛАДЫКА + лока', extraEn: 'LORD + location' },
      { titleRu: 'Новая формула стамины:', titleEn: 'New stamina formula:', textRu: '100 + 1,5 процента за каждый стат героя, теперь стамина растет с героем.', textEn: '100 + 1.5 percent per hero stat, stamina now grows with hero.' },
      { titleRu: 'Маркет:', titleEn: 'Market:', textRu: 'Вода, Камень, Кость по 50 золота покупка, 20 золота продажа, как у базы. Обмен как у базы, 1 к 2 внутри базы, 1 к 4 с Клыком и Эссенцией.', textEn: 'Water, Stone, Bone at 50 gold buy, 20 gold sell, like base. Exchange like base, 1 to 2 inside base, 1 to 4 with Fang and Essence.' },
      { titleRu: 'Починка ульты:', titleEn: 'Ult fix:', textRu: 'ульта теперь на ', textEn: 'ult is now on ', extraRu: 'T', extraEn: 'T', text2Ru: ', а не на ', text2En: ', not on ', extra2Ru: 'R', extra2En: 'R', text3Ru: ', и считается в миссии Ученик Магии, каждое нажатие T в бою +1.', text3En: ', and counts in mission Apprentice, each T press in battle +1.' },
      { titleRu: 'Page3:', titleEn: 'Page3:', textRu: 'карточка КВЕСТЫ заменена на МИССИИ, X из 51, процент, клик ведет на страницу миссий.', textEn: 'QUESTS card replaced with MISSIONS, X of 51, percent, click goes to missions page.' },
      { titleRu: 'Боевой пропуск и календарь:', titleEn: 'Battle Pass and calendar:', textRu: 'новый ПАСС, сезон, ежедневные подарки и пасс от общего опыта героя.', textEn: 'new PASS, season, daily gifts and pass from total hero XP.' }
    ];
  }
  return [{ titleRu: '', titleEn: '', textRu: 'Новости Сезона ' + seasonNum + ' появятся в начале сезона.', textEn: 'Season ' + seasonNum + ' news will appear at season start.' }];
}

function getDailyGift(day, totalDays) {
  if (day === totalDays) {
    return { icon: '🎁', labelRu: '500G + 500 XP', labelEn: '500G + 500 XP', type: 'gold_xp', gold: 500, xp: 500 };
  }
  if (day % 7 === 0) {
    if (day === 7) return { icon: '🧪', labelRu: 'Зелье HP XS + 200G', labelEn: 'Potion HP XS + 200G', type: 'potion_gold', potionId: 'potion-hp-xs', gold: 200 };
    if (day === 14) return { icon: '🧪', labelRu: 'Зелье Mana XS + 200G', labelEn: 'Potion Mana XS + 200G', type: 'potion_gold', potionId: 'potion-mana-xs', gold: 200 };
    if (day === 21) return { icon: '🧪', labelRu: 'Зелье Stam XS + 200G', labelEn: 'Potion Stam XS + 200G', type: 'potion_gold', potionId: 'potion-stam-xs', gold: 200 };
    if (day === 28) return { icon: '🧪', labelRu: 'Зелье HP XS + 300G', labelEn: 'Potion HP XS + 300G', type: 'potion_gold', potionId: 'potion-hp-xs', gold: 300 };
    return { icon: '🧪', labelRu: 'Зелье + 200G', labelEn: 'Potion + 200G', type: 'potion_gold', potionId: 'potion-hp-xs', gold: 200 };
  }
  const mod = day % 4;
  if (mod === 1) { const amt = 50 + (day % 3) * 25; return { icon: '💰', labelRu: amt + 'G', labelEn: amt + 'G', type: 'gold', gold: amt }; }
  if (mod === 2) { const amt = 50 + (day % 3) * 25; return { icon: '⭐', labelRu: amt + ' XP', labelEn: amt + ' XP', type: 'xp', xp: amt }; }
  if (mod === 3) { const rid = RES_CYCLE[Math.floor(day / 4) % RES_CYCLE.length]; return { icon: RES_ICON[rid] || '💎', labelRu: '1 ' + RES_RU[rid], labelEn: '1 ' + RES_EN[rid], type: 'resource', resourceId: rid, amount: 1 }; }
  return { icon: '💰', labelRu: '75G', labelEn: '75G', type: 'gold', gold: 75 };
}

function getDailyKey(y, m) {
  return y + '-' + String(m + 1).padStart(2, '0');
}

function getDailyClaimed(active, y, m) {
  if (!active) return [];
  if (active.dailyClaimed) {
    const key = getDailyKey(y, m);
    const arr = active.dailyClaimed[key];
    if (Array.isArray(arr)) return arr.slice();
  }
  return [];
}

function getXpForPassLevel(lvl) { return 1000 + (lvl - 1) * 200; }
function getTotalXpForPassLevel(lvl) { let sum = 0; for (let i = 1; i < lvl; i++) { sum += getXpForPassLevel(i); } return sum; }
function getPassLevel(totalXp) {
  const xp = parseInt(totalXp) || 0;
  let lvl = 1;
  for (let l = 1; l <= 50; l++) {
    if (xp >= getTotalXpForPassLevel(l)) lvl = l;
    else break;
  }
  return lvl;
}

function getFreePrize(lvl) {
  const mod = lvl % 5;
  if (mod === 1) { const amt = 100 + (lvl - 1) * 10; return { labelRu: amt + 'G', labelEn: amt + 'G', icon: '💰', type: 'gold', gold: amt }; }
  if (mod === 2) { const amt = 100 + (lvl - 2) * 10; return { labelRu: amt + ' XP', labelEn: amt + ' XP', icon: '⭐', type: 'xp', xp: amt }; }
  if (mod === 3) { const pid = POT_CYCLE[Math.floor(lvl / 5) % 3]; return { labelRu: POT_RU[pid], labelEn: POT_EN[pid], icon: '🧪', type: 'potion', potionId: pid }; }
  if (mod === 4) { const rid = RES_CYCLE[Math.floor(lvl / 5) % RES_CYCLE.length]; return { labelRu: '1 ' + RES_RU[rid], labelEn: '1 ' + RES_EN[rid], icon: RES_ICON[rid] || '💎', type: 'resource', resourceId: rid, amount: 1 }; }
  if (lvl % 10 === 0) { return { labelRu: POT_RU['potion-hp-xs'] + ' + 200G', labelEn: POT_EN['potion-hp-xs'] + ' + 200G', icon: '🧪', type: 'potion_gold', potionId: 'potion-hp-xs', gold: 200 }; }
  // Особые уровни 5, 15, 25, 35, 45: 100/100, 200/200, 300/300, 400/400, 500/500.
  const amt = 100 + ((lvl - 5) / 10) * 100;
  return { labelRu: amt + 'G + ' + amt + ' XP', labelEn: amt + 'G + ' + amt + ' XP', icon: '🎁', type: 'gold_xp', gold: amt, xp: amt };
}

function potionWithSize(potionId, size) {
  return String(potionId || '').replace(/-(xs|s|m|l|xl)$/, '-' + size);
}

// Приз ряда из бесплатного приза: количество умножаем, у зелий меняем размер.
function getTierPrize(lvl, tier) {
  const free = getFreePrize(lvl);
  if (tier === 'free') return free;
  const mult = tier === 'elite' ? 3 : 2;
  const size = tier === 'elite' ? 'l' : 'm';
  if (free.type === 'gold_xp') {
    const gold = free.gold * mult, xp = free.xp * mult;
    return { labelRu: gold + 'G + ' + xp + ' XP', labelEn: gold + 'G + ' + xp + ' XP', icon: '🎁', type: 'gold_xp', gold: gold, xp: xp };
  }
  if (free.type === 'potion_gold') {
    const pid = potionWithSize(free.potionId, size);
    const gold = free.gold * mult;
    return { labelRu: (POT_RU[pid] || pid) + ' + ' + gold + 'G', labelEn: (POT_EN[pid] || pid) + ' + ' + gold + 'G', icon: '🧪', type: 'potion_gold', potionId: pid, gold: gold };
  }
  if (free.type === 'potion') {
    const pid = potionWithSize(free.potionId, size);
    return { labelRu: POT_RU[pid] || pid, labelEn: POT_EN[pid] || pid, icon: '🧪', type: 'potion', potionId: pid };
  }
  if (free.type === 'gold') {
    const gold = free.gold * mult;
    return { labelRu: gold + 'G', labelEn: gold + 'G', icon: '💰', type: 'gold', gold: gold };
  }
  if (free.type === 'xp') {
    const xp = free.xp * mult;
    return { labelRu: xp + ' XP', labelEn: xp + ' XP', icon: '⭐', type: 'xp', xp: xp };
  }
  if (free.type === 'resource') {
    const amount = (free.amount || 1) * mult;
    return { labelRu: amount + ' ' + RES_RU[free.resourceId], labelEn: amount + ' ' + RES_EN[free.resourceId], icon: RES_ICON[free.resourceId] || '💎', type: 'resource', resourceId: free.resourceId, amount: amount };
  }
  return free;
}

function getPremiumPrize(lvl) { return getTierPrize(lvl, 'premium'); }
function getElitePrize(lvl) { return getTierPrize(lvl, 'elite'); }

function getPassTier(active, seasonNum) {
  const map = active && active.passTierBySeason;
  const tier = map && map[String(seasonNum)];
  return (tier === 'premium' || tier === 'elite') ? tier : 'free';
}

function canClaimTier(ownedTier, tier) {
  if (tier === 'free') return true;
  if (tier === 'premium') return ownedTier === 'premium' || ownedTier === 'elite';
  if (tier === 'elite') return ownedTier === 'elite';
  return false;
}

function getPassClaimed(active, seasonNum) {
  if (!active) return [];
  if (active.passClaimed) {
    const arr = active.passClaimed[String(seasonNum)];
    if (Array.isArray(arr)) return arr.slice();
  }
  return [];
}

function getPassClaimedTier(active, seasonNum, tier) {
  if (tier === 'free') return getPassClaimed(active, seasonNum);
  if (!active) return [];
  const field = tier === 'elite' ? 'passClaimedElite' : 'passClaimedPremium';
  if (active[field]) {
    const arr = active[field][String(seasonNum)];
    if (Array.isArray(arr)) return arr.slice();
  }
  return [];
}

function addPassClaimed(active, seasonNum, tier, levels) {
  const field = tier === 'elite' ? 'passClaimedElite' : (tier === 'premium' ? 'passClaimedPremium' : 'passClaimed');
  if (!active[field] || typeof active[field] !== 'object') active[field] = {};
  const key = String(seasonNum);
  const nextArr = (active[field][key] || []).slice();
  (levels || []).forEach(function(lvl) {
    if (nextArr.indexOf(lvl) === -1) nextArr.push(lvl);
  });
  active[field][key] = nextArr;
  return nextArr;
}

function applyPrize(active, prize) {
  let extraGold = 0;
  if (!prize) return { extraGold: 0 };
  if (prize.gold) {
    active.gold = (parseInt(active.gold || 0) || 0) + prize.gold;
  }
  if (prize.xp) {
    try {
      const res = progress.addExperience(active, prize.xp);
      if (res && res.extraGold) extraGold += res.extraGold;
    } catch (e) {
      active.xp = (parseInt(active.xp || 0) || 0) + prize.xp;
      active.totalXp = (parseInt(active.totalXp || 0) || 0) + prize.xp;
    }
  }
  if (prize.potionId) {
    if (!active.inventory) active.inventory = [];
    active.inventory.push({ id: prize.potionId });
  }
  if (prize.resourceId) {
    if (!active.resources) active.resources = {};
    active.resources[prize.resourceId] = (parseInt(active.resources[prize.resourceId] || 0) || 0) + (prize.amount || 1);
  }
  return { extraGold: extraGold };
}

function buildState(username, userData, active, helpers) {
  const now = new Date();
  const y = now.getFullYear(), m = now.getMonth();
  const season = getSeasonInfo(now);
  const totalDays = new Date(y, m + 1, 0).getDate();
  const today = now.getDate();
  const dailyClaimed = getDailyClaimed(active, y, m);
  const days = [];
  for (let d = 1; d <= totalDays; d++) {
    const gift = getDailyGift(d, totalDays);
    let status = 'locked';
    if (dailyClaimed.indexOf(d) !== -1) status = 'claimed';
    else if (d < today) status = 'missed';
    else if (d === today) status = 'today';
    else status = 'locked';
    days.push({ day: d, gift: gift, status: status });
  }
  const totalXp = parseInt(active.xp || active.totalXp || 0) || 0;
  const curLvl = getPassLevel(totalXp);
  const totalForCur = getTotalXpForPassLevel(curLvl);
  const needForCur = curLvl >= 50 ? getXpForPassLevel(50) : getXpForPassLevel(curLvl);
  let inLvl = totalXp - totalForCur;
  if (inLvl < 0) inLvl = 0;
  const toNext = curLvl >= 50 ? 0 : needForCur - inLvl;
  let pct = needForCur > 0 ? Math.floor(inLvl / needForCur * 100) : 100;
  if (pct > 100) pct = 100;
  const ownedTier = getPassTier(active, season.num);
  const claimedByTier = {
    free: getPassClaimedTier(active, season.num, 'free'),
    premium: getPassClaimedTier(active, season.num, 'premium'),
    elite: getPassClaimedTier(active, season.num, 'elite')
  };
  function statusFor(tier, lvl) {
    if (claimedByTier[tier].indexOf(lvl) !== -1) return 'claimed';
    if (lvl > curLvl) return 'locked';
    if (!canClaimTier(ownedTier, tier)) return 'no_pass';
    return 'available';
  }
  let avail = 0;
  ['free', 'premium', 'elite'].forEach(function(tier) {
    if (!canClaimTier(ownedTier, tier)) return;
    for (let lvl = 1; lvl <= curLvl; lvl++) {
      if (claimedByTier[tier].indexOf(lvl) === -1) avail++;
    }
  });
  const levels = [];
  for (let lvl = 1; lvl <= 50; lvl++) {
    levels.push({
      lvl: lvl,
      free: getTierPrize(lvl, 'free'),
      premium: getTierPrize(lvl, 'premium'),
      elite: getTierPrize(lvl, 'elite'),
      status: statusFor('free', lvl),
      freeStatus: statusFor('free', lvl),
      premiumStatus: statusFor('premium', lvl),
      eliteStatus: statusFor('elite', lvl),
      isCurrent: lvl === curLvl
    });
  }
  return {
    ok: true,
    season: {
      num: season.num,
      startRu: fmtDateRu(season.start),
      startEn: fmtDateEn(season.start),
      endRu: fmtDateRu(season.end),
      endEn: fmtDateEn(season.end),
      total: season.total,
      passed: season.passed,
      left: season.left,
      pct: season.pct,
      daysLeft: season.daysLeft,
      hoursLeft: season.hoursLeft,
      news: getSeasonNews(season.num)
    },
    rewards: {
      year: y,
      month: m,
      monthUpRu: MONTH_RU_UP[m],
      monthUpEn: MONTH_EN_UP[m],
      totalDays: totalDays,
      today: today,
      claimed: dailyClaimed,
      days: days
    },
    pass: {
      totalXp: totalXp,
      curLvl: curLvl,
      inLvl: inLvl,
      needForCur: needForCur,
      toNext: toNext,
      pct: pct,
      seasonNum: season.num,
      tier: ownedTier,
      prices: { premium: 5, elite: 10, eliteUpgrade: 5 },
      claimed: claimedByTier.free,
      claimedPremium: claimedByTier.premium,
      claimedElite: claimedByTier.elite,
      avail: avail,
      levels: levels,
      daysLeft: season.daysLeft,
      hoursLeft: season.hoursLeft
    },
    badges: {
      season: 'СЕЗОН ' + season.num + ' • ' + season.daysLeft + 'Д ' + season.hoursLeft + 'Ч',
      seasonEn: 'SEASON ' + season.num + ' • ' + season.daysLeft + 'D ' + season.hoursLeft + 'H',
      rewards: MONTH_RU_UP[m] + ' ' + y,
      rewardsEn: MONTH_EN_UP[m] + ' ' + y,
      pass: 'УР. ' + curLvl + ' / 50',
      passEn: 'LVL ' + curLvl + ' / 50'
    }
  };
}

module.exports = function registerPage13(app, helpers) {
  app.get('/api/page13', (req, res) => {
    const username = req.query.user || req.query.username || '';
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, req.query.token)) return res.json({ ok: false, error: 'Нет доступа' });
    const userData = helpers.battleGetUserData(username);
    if (!userData) return res.json({ ok: false, error: 'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if (!active) return res.json({ ok: false, error: 'Нет активного сейва' });
    if (!active.hero && !active.heroId) return res.json({ ok: false, error: 'Нет героя в сейве' });
    return res.json(buildState(username, userData, active, helpers));
  });

  app.post('/api/page13/claimDaily', (req, res) => {
    const body = req.body || {};
    const username = body.username || body.user || '';
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok: false, error: 'Нет доступа' });
    const userData = helpers.battleGetUserData(username);
    if (!userData) return res.json({ ok: false, error: 'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if (!active) return res.json({ ok: false, error: 'Нет активного сейва' });
    const day = parseInt(body.day) || 0;
    const now = new Date();
    const y = now.getFullYear(), m = now.getMonth();
    if (day !== now.getDate()) return res.json({ ok: false, error: 'Забрать можно только сегодня' });
    const claimed = getDailyClaimed(active, y, m);
    if (claimed.indexOf(day) !== -1) return res.json({ ok: false, error: 'Уже забрано' });
    const totalDays = new Date(y, m + 1, 0).getDate();
    const gift = getDailyGift(day, totalDays);
    const applyRes = applyPrize(active, gift);
    if (!active.dailyClaimed) active.dailyClaimed = {};
    const key = getDailyKey(y, m);
    const nextArr = (active.dailyClaimed[key] || []).slice();
    nextArr.push(day);
    active.dailyClaimed[key] = nextArr;
    if (helpers.battleSaveUserData) helpers.battleSaveUserData(username, userData);
    const state = buildState(username, userData, active, helpers);
    return res.json({ ok: true, gift: gift, extraGold: applyRes.extraGold || 0, state: state });
  });

  app.post('/api/page13/claimPass', (req, res) => {
    const body = req.body || {};
    const username = body.username || body.user || '';
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok: false, error: 'Нет доступа' });
    const userData = helpers.battleGetUserData(username);
    if (!userData) return res.json({ ok: false, error: 'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if (!active) return res.json({ ok: false, error: 'Нет активного сейва' });
    const lvl = parseInt(body.lvl || body.level) || 0;
    const tier = ['free', 'premium', 'elite'].indexOf(body.tier) !== -1 ? body.tier : 'free';
    if (lvl < 1 || lvl > 50) return res.json({ ok: false, error: 'Нет такого уровня пасса' });
    const totalXp = parseInt(active.xp || active.totalXp || 0) || 0;
    const curLvl = getPassLevel(totalXp);
    if (lvl > curLvl) return res.json({ ok: false, error: 'Уровень еще не открыт' });
    const season = getSeasonInfo(new Date());
    const ownedTier = getPassTier(active, season.num);
    if (!canClaimTier(ownedTier, tier)) {
      return res.json({ ok: false, error: tier === 'elite' ? 'Сначала купи Элит-пасс' : 'Сначала купи Премиум-пасс' });
    }
    const claimed = getPassClaimedTier(active, season.num, tier);
    if (claimed.indexOf(lvl) !== -1) return res.json({ ok: false, error: 'Уже забрано' });
    const prize = getTierPrize(lvl, tier);
    const applyRes = applyPrize(active, prize);
    addPassClaimed(active, season.num, tier, [lvl]);
    if (helpers.battleSaveUserData) helpers.battleSaveUserData(username, userData);
    const state = buildState(username, userData, active, helpers);
    return res.json({ ok: true, tier: tier, prize: prize, extraGold: applyRes.extraGold || 0, state: state });
  });

  app.post('/api/page13/claimAllPass', (req, res) => {
    const body = req.body || {};
    const username = body.username || body.user || '';
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok: false, error: 'Нет доступа' });
    const userData = helpers.battleGetUserData(username);
    if (!userData) return res.json({ ok: false, error: 'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if (!active) return res.json({ ok: false, error: 'Нет активного сейва' });
    const totalXp = parseInt(active.xp || active.totalXp || 0) || 0;
    const curLvl = getPassLevel(totalXp);
    const season = getSeasonInfo(new Date());
    const ownedTier = getPassTier(active, season.num);
    const toClaim = [];
    ['free', 'premium', 'elite'].forEach(function(tier) {
      if (!canClaimTier(ownedTier, tier)) return;
      const claimed = getPassClaimedTier(active, season.num, tier);
      for (let lvl = 1; lvl <= curLvl; lvl++) {
        if (claimed.indexOf(lvl) === -1) toClaim.push({ lvl: lvl, tier: tier });
      }
    });
    if (toClaim.length === 0) return res.json({ ok: false, error: 'Нет доступных призов' });
    let extraGold = 0;
    toClaim.forEach(function(item) {
      const prize = getTierPrize(item.lvl, item.tier);
      const r = applyPrize(active, prize);
      if (r && r.extraGold) extraGold += r.extraGold;
    });
    ['free', 'premium', 'elite'].forEach(function(tier) {
      const levels = toClaim.filter(function(item) { return item.tier === tier; }).map(function(item) { return item.lvl; });
      if (levels.length) addPassClaimed(active, season.num, tier, levels);
    });
    if (helpers.battleSaveUserData) helpers.battleSaveUserData(username, userData);
    const state = buildState(username, userData, active, helpers);
    return res.json({ ok: true, claimed: toClaim, claimedCount: toClaim.length, extraGold: extraGold, state: state });
  });
};

module.exports._test = {
  getFreePrize: getFreePrize,
  getPremiumPrize: getPremiumPrize,
  getElitePrize: getElitePrize,
  getTierPrize: getTierPrize,
  getPassTier: getPassTier,
  getDailyGift: getDailyGift,
  buildState: buildState
};

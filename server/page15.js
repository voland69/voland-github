// Страница 15 на сервере. Только список событий.
// Башня теперь в отдельном сервере страницы 16.
// Страница только показывает готовое и шлет номер события и действие.
// Расписание, статус, отсчет, внутри, бой, рейтинг, игроки считает только сервер.
// Внешний вид не меняем, меняем только то, кто считает.

// ТЕСТ: вход по дням недели временно снят, чтобы проверить внутри.
// Когда скажешь, вернем проверку обратно. Карточки, дни, статус и отсчет остаются как есть.
var TEST_NO_DAY_CHECK = true;

var EVENTS = [
  { id: 'tower', title: 'TOWER', titleRu: 'БАШНЯ', type: 'individual', typeRu: 'ИНДИВИДУАЛЬНЫЙ', typeEn: 'INDIVIDUAL', days: [1, 3, 5], daysShortRu: ['ПН', 'СР', 'ПТ'], daysFullRu: ['Понедельник', 'Среда', 'Пятница'], daysShortEn: ['MON', 'WED', 'FRI'], daysFullEn: ['Monday', 'Wednesday', 'Friday'], bg: './assets/enemies/bg-tower-boss.webp', soon: false },
  { id: 'guild-tower', title: 'GUILD TOWER', titleRu: 'БАШНЯ ГИЛЬДИИ', type: 'guild', typeRu: 'ГИЛЬДЕЙСКИЙ', typeEn: 'GUILD', days: [2], daysShortRu: ['ВТ'], daysFullRu: ['Вторник'], daysShortEn: ['TUE'], daysFullEn: ['Tuesday'], bg: './assets/enemies/bg-guild-boss.webp', soon: false },
  { id: 'world-boss', title: 'WORLD BOSS', titleRu: 'МИРОВОЙ БОСС', type: 'individual', typeRu: 'ИНДИВИДУАЛЬНЫЙ', typeEn: 'INDIVIDUAL', days: [4], daysShortRu: ['ЧТ'], daysFullRu: ['Четверг'], daysShortEn: ['THU'], daysFullEn: ['Thursday'], bg: './assets/enemies/bg-world-boss.webp', soon: false },
  { id: 'world-map', title: 'WORLD MAP', titleRu: 'КАРТА МИРА', type: 'guild', typeRu: 'ГИЛЬДЕЙСКИЙ', typeEn: 'GUILD', days: [6, 0], daysShortRu: ['СБ', 'ВС'], daysFullRu: ['Суббота', 'Воскресенье'], daysShortEn: ['SAT', 'SUN'], daysFullEn: ['Saturday', 'Sunday'], bg: './assets/enemies/bg-world-map.webp', soon: false }
];

function pad2(n) { return (n < 10 ? '0' : '') + n; }
function formatCountdown(seconds) {
  var s = Math.max(0, Math.floor(seconds || 0));
  var d = Math.floor(s / 86400);
  s = s % 86400;
  var h = Math.floor(s / 3600);
  var m = Math.floor((s % 3600) / 60);
  var sec = s % 60;
  if (d > 0) return d + 'д ' + pad2(h) + ':' + pad2(m) + ':' + pad2(sec);
  return pad2(h) + ':' + pad2(m) + ':' + pad2(sec);
}
function calcEvent(ev, now) {
  var today = now.getDay();
  var midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  var isToday = ev.days.indexOf(today) !== -1;
  var status = 'waiting';
  var secondsLeft = 0;
  var nextStart = null;
  var endsAt = null;
  if (isToday) {
    status = 'active';
    endsAt = new Date(midnight.getTime() + 24 * 60 * 60 * 1000);
    secondsLeft = Math.floor((endsAt.getTime() - now.getTime()) / 1000);
    nextStart = new Date(midnight.getTime());
  } else {
    for (var off = 1; off <= 7; off++) {
      var d = (today + off) % 7;
      if (ev.days.indexOf(d) !== -1) { nextStart = new Date(midnight.getTime() + off * 24 * 60 * 60 * 1000); break; }
    }
    if (!nextStart) nextStart = new Date(midnight.getTime() + 7 * 24 * 60 * 60 * 1000);
    secondsLeft = Math.floor((nextStart.getTime() - now.getTime()) / 1000);
    endsAt = new Date(nextStart.getTime() + 24 * 60 * 60 * 1000);
  }
  return { id: ev.id, title: ev.title, titleRu: ev.titleRu, type: ev.type, typeRu: ev.typeRu, typeEn: ev.typeEn, days: ev.days, daysShortRu: ev.daysShortRu, daysFullRu: ev.daysFullRu, daysShortEn: ev.daysShortEn, daysFullEn: ev.daysFullEn, bg: ev.bg, soon: false, status: status, secondsLeft: secondsLeft, countdown: formatCountdown(secondsLeft), nextStart: nextStart ? nextStart.getTime() : null, endsAt: endsAt ? endsAt.getTime() : null, serverTime: now.getTime() };
}
function buildState(username, userData, active, helpers) {
  var now = new Date();
  var events = EVENTS.map(function(ev) { return calcEvent(ev, now); });
  for (var i = 1; i <= 4; i++) {
    events.push({ id: 'soon-' + i, title: 'SOON', titleRu: 'SOON', type: '', typeRu: 'SOON', typeEn: 'SOON', days: [], daysShortRu: [], daysFullRu: [], daysShortEn: [], daysFullEn: [], bg: '', soon: true, status: 'soon', secondsLeft: 0, countdown: '', nextStart: null, endsAt: null, serverTime: now.getTime() });
  }
  return { ok: true, username: username, heroName: (active && active.name) || username, gold: (active && typeof active.gold === 'number') ? active.gold : 0, serverTime: now.getTime(), events: events };
}

// --- Внутри событий. Все готовое считает только сервер. ---
var groupBattles = {};
var HERO_IMGS = ['./assets/heroes/warrior-m.webp','./assets/heroes/warrior-f.webp','./assets/heroes/mage-m.webp','./assets/heroes/mage-f.webp','./assets/heroes/archer-m.webp','./assets/heroes/archer-f.webp','./assets/heroes/necro-m.webp','./assets/heroes/necro-f.webp'];
var RANDOM_NAMES = ['АРОН','ВЕРА','ГОР','ДАРА','ЕЛИН','ЗАР','ИВА','КРОН','ЛИРА','МИР','НОРА','ОЛАФ','РИТА','САРА','ТАР','УНА','ФЕЙ','ХОР','ЭЛА','ЮНА'];
function heroView(active, helpers, username) {
  var heroId = (active && (active.hero || active.heroId)) || '';
  var heroImg = './assets/heroes/warrior-m.webp';
  var skills = [];
  try {
    var heroesModule = null;
    try { heroesModule = require('./heroes.js'); } catch (e) { try { heroesModule = require('../heroes.js'); } catch (e2) {} }
    if (heroesModule && heroesModule.getHero) {
      var h = heroesModule.getHero(heroId);
      if (h && h.img) heroImg = h.img;
      if (h && Array.isArray(h.skills)) skills = h.skills;
    }
  } catch (e) {}
  // Пассивка в скилах не показывается, на ее месте кнопка атаки со своей иконкой
  if (skills && skills.length) {
    skills = skills.filter(function(s) {
      if (!s) return false;
      if (s.passive) return false;
      if (s.isPassive) return false;
      if (s.is_passive) return false;
      if (s.type === 'passive') return false;
      if (s.kind === 'passive') return false;
      if (s.category === 'passive') return false;
      if (s.slot === 'passive') return false;
      var nid = String(s.id || '').toLowerCase();
      if (nid.indexOf('passive') !== -1) return false;
      if (nid.indexOf('passiv') !== -1) return false;
      var nm = String(s.name || '').toLowerCase();
      if (nm.indexOf('пассив') !== -1) return false;
      if (nm.indexOf('passive') !== -1) return false;
      return true;
    });
  }
  var attackSkill = { id: 'attack', name: 'АТАКА', icon: './assets/heroes/icon_attack.webp', emoji: '⚔' };
  if (!skills || skills.length === 0) {
    skills = [
      attackSkill,
      { id: 'skill1', name: 'СКИЛ 1', icon: '', emoji: '✨' },
      { id: 'skill2', name: 'СКИЛ 2', icon: '', emoji: '🔥' },
      { id: 'skill3', name: 'СКИЛ 3', icon: '', emoji: '🛡' }
    ];
  } else {
    // Атака всегда первая, пассивки уже убраны
    var hasAttack = false;
    for (var si = 0; si < skills.length; si++) { if (skills[si] && skills[si].id === 'attack') { hasAttack = true; break; } }
    if (!hasAttack) skills.unshift(attackSkill);
  }
  var maxHp = 100;
  var maxMana = 50;
  try {
    if (helpers && helpers.battleGetActiveSave) {
      // Статы уже посчитаны на странице 3, здесь берем только текущие полосы из сейва
      maxHp = parseInt(active.hp_max || active.maxHp || 0) || 100;
      maxMana = parseInt(active.mana_max || active.maxMana || 0) || 50;
      if (active.hp_current !== undefined && active.hp_max === undefined) maxHp = Math.max(100, parseInt(active.hp_current) || 100);
      if (active.mana_current !== undefined && active.mana_max === undefined) maxMana = Math.max(50, parseInt(active.mana_current) || 50);
    }
  } catch (e) {}
  var curHp = (typeof active.hp_current === 'number') ? active.hp_current : maxHp;
  var curMana = (typeof active.mana_current === 'number') ? active.mana_current : maxMana;
  if (curHp < 0) curHp = 0; if (curHp > maxHp) curHp = maxHp;
  if (curMana < 0) curMana = 0; if (curMana > maxMana) curMana = maxMana;
  return { name: (active && active.name) || username, heroId: heroId, img: heroImg, hp: curHp, maxHp: maxHp, hpPct: maxHp ? Math.round(curHp / maxHp * 100) : 0, mana: curMana, maxMana: maxMana, manaPct: maxMana ? Math.round(curMana / maxMana * 100) : 0, level: parseInt(active.level || 1) || 1, skills: skills };
}
function bossForGroup(eventId, bg) {
  var maxHp = eventId === 'world-boss' ? 50000 : 20000;
  var name = eventId === 'world-boss' ? 'МИРОВОЙ БОСС' : 'БОСС ГИЛЬДИИ';
  var nameEn = eventId === 'world-boss' ? 'WORLD BOSS' : 'GUILD BOSS';
  return { name: name, nameRu: name, nameEn: nameEn, floor: 0, img: bg, bg: bg, hp: maxHp, maxHp: maxHp, hpPct: 100 };
}
function playersForGroup(myHero, eventId) {
  // Ряд заполняем до упора: 13 игроков, первый мой герой, остальные случайные. Пустых мест нет.
  var players = [];
  players.push({ name: myHero.name, img: myHero.img, heroId: myHero.heroId, isMe: true, hp: myHero.hp, maxHp: myHero.maxHp, hpPct: myHero.hpPct });
  for (var i = 1; i < 13; i++) {
    var img = HERO_IMGS[i % HERO_IMGS.length];
    var nm = RANDOM_NAMES[(i * 5 + 2) % RANDOM_NAMES.length] + ' ' + (i + 1);
    var maxHp = 100 + i * 10;
    var hp = maxHp - i * 3;
    players.push({ name: nm, img: img, heroId: '', isMe: false, hp: hp, maxHp: maxHp, hpPct: Math.round(hp / maxHp * 100) });
  }
  return players;
}
function potionsForHero(active) {
  var out = [];
  var pools = [];
  if (active) {
    if (Array.isArray(active.potions)) pools = pools.concat(active.potions);
    if (Array.isArray(active.inventory)) pools = pools.concat(active.inventory);
    if (Array.isArray(active.items)) pools = pools.concat(active.items);
    if (Array.isArray(active.bag)) pools = pools.concat(active.bag);
    if (active.inventory && typeof active.inventory === 'object' && !Array.isArray(active.inventory)) {
      for (var k in active.inventory) { var v = active.inventory[k]; if (v && typeof v === 'object') { v.id = v.id || k; pools.push(v); } }
    }
  }
  for (var i = 0; i < pools.length; i++) {
    var it = pools[i];
    if (!it) continue;
    var name = String(it.name || it.title || it.id || '');
    var low = name.toLowerCase();
    var type = '';
    if (it.type === 'hp' || it.kind === 'hp' || low.indexOf('здоров') !== -1 || low.indexOf('hp') !== -1 || low.indexOf('жизн') !== -1) type = 'HP';
    if (it.type === 'mana' || it.kind === 'mana' || low.indexOf('ман') !== -1 || low.indexOf('mana') !== -1) type = 'MANA';
    if (it.healHp || it.hp) type = 'HP';
    if (it.healMana || it.mana) type = 'MANA';
    if (!type) continue;
    var cnt = parseInt(it.count || it.qty || it.amount || 1) || 1;
    if (cnt <= 0) continue;
    out.push({ id: it.id || ('potion-' + i), name: name || (type === 'HP' ? 'Зелье здоровья' : 'Зелье маны'), type: type, count: cnt, heal: parseInt(it.healHp || it.healMana || it.heal || it.value || 0) || 0, icon: it.icon || it.img || '' });
  }
  return out;
}
function chatsForGroup(myHeroName) {
  return {
    battleLog: [{ hero_name: 'СИСТЕМА', message: 'Бой начался', created: Date.now() }],
    globalChat: [{ hero_name: 'СИСТЕМА', message: 'Общий чат, СКОРО...', created: Date.now() }],
    guildChat: [{ hero_name: myHeroName, message: 'Всем удачи в событии', created: Date.now() }]
  };
}

module.exports = function registerPage15(app, helpers) {
  app.get('/api/page15', (req, res) => {
    var username = req.query.user || req.query.username || '';
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, req.query.token)) return res.json({ ok: false, error: 'Нет доступа' });
    var userData = helpers.battleGetUserData(username);
    if (!userData) return res.json({ ok: false, error: 'Нет сейва' });
    var active = helpers.battleGetActiveSave(userData);
    if (!active) return res.json({ ok: false, error: 'Нет активного сейва' });
    return res.json(buildState(username, userData, active, helpers));
  });

  app.post('/api/page15/enter', (req, res) => {
    var body = req.body || {};
    var username = body.username || body.user || '';
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok: false, error: 'Нет доступа' });
    var eventId = body.eventId || body.id || '';
    if (!eventId) return res.json({ ok: false, error: 'Нет события' });
    if (String(eventId).indexOf('soon') === 0) return res.json({ ok: false, error: 'SOON', soon: true });
    var ev = null;
    for (var i = 0; i < EVENTS.length; i++) { if (EVENTS[i].id === eventId) { ev = EVENTS[i]; break; } }
    if (!ev) return res.json({ ok: false, error: 'Нет события' });
    var now = new Date();
    var calc = calcEvent(ev, now);
    // ТЕСТ: проверка по дням недели временно снята. Вернуть, когда скажешь:
    // if (calc.status !== 'active') return res.json({ ok: false, error: 'Событие еще не началось', status: 'waiting', secondsLeft: calc.secondsLeft, countdown: calc.countdown, event: calc });
    var userData = helpers.battleGetUserData(username);
    if (!userData) return res.json({ ok: false, error: 'Нет сейва' });
    var active = helpers.battleGetActiveSave(userData);
    if (!active) return res.json({ ok: false, error: 'Нет активного сейва' });
    var hero = heroView(active, helpers, username);
    if (eventId === 'tower') {
      // Башня теперь отдельная страница 16, внутри страницы 15 ее больше нет
      return res.json({ ok: true, status: calc.status, secondsLeft: calc.secondsLeft, countdown: calc.countdown, event: calc, testMode: TEST_NO_DAY_CHECK, page: 'page16.html', redirect: './page16.html?user=' + encodeURIComponent(username) + '&token=' + encodeURIComponent(body.token || '') });
    }
    if (eventId === 'guild-tower' || eventId === 'world-boss') {
      var isWorld = eventId === 'world-boss';
      var bg = isWorld ? './assets/enemies/bg-world-boss.webp' : './assets/enemies/bg-guild-boss.webp';
      var boss = bossForGroup(eventId, bg);
      var key = eventId + ':' + username;
      if (!groupBattles[key]) groupBattles[key] = { boss: boss, players: playersForGroup(hero, eventId), chats: chatsForGroup(hero.name), log: [{ hero_name: 'СИСТЕМА', message: 'Бой начался' }] };
      var st = groupBattles[key];
      return res.json({ ok: true, status: calc.status, secondsLeft: calc.secondsLeft, countdown: calc.countdown, event: calc, testMode: TEST_NO_DAY_CHECK, interior: { view: isWorld ? 'world-boss' : 'guild-tower', bg: bg, bossBg: bg, boss: st.boss, hero: hero, players: st.players, chats: st.chats, log: st.log, skills: hero.skills, potions: potionsForHero(active) } });
    }
    if (eventId === 'world-map') {
      // Карта мира пока СКОРО, будет отдельной страницей 19. Старая страница 16 удалена.
      return res.json({ ok: false, error: 'SOON', soon: true });
    }
    return res.json({ ok: false, error: 'Нет события' });
  });

  app.post('/api/page15/use-potion', (req, res) => {
    var body = req.body || {};
    var username = body.username || body.user || '';
    var potionId = body.potionId || body.id || '';
    var where = body.where || 'tower';
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok: false, error: 'Нет доступа' });
    var userData = helpers.battleGetUserData(username);
    if (!userData) return res.json({ ok: false, error: 'Нет сейва' });
    var active = helpers.battleGetActiveSave(userData);
    if (!active) return res.json({ ok: false, error: 'Нет активного сейва' });
    // Пока только показываем, что зелье есть в инвентаре, расходуем из списка в бою
    var list = potionsForHero(active);
    var found = null;
    for (var i = 0; i < list.length; i++) { if (String(list[i].id) === String(potionId)) { found = list[i]; break; } }
    if (!found) return res.json({ ok: false, error: 'Нет такого зелья' });
    var heal = found.heal || 50;
    // Башня теперь в сервере страницы 16, здесь только групповые события
    var key2 = (body.eventId || 'guild-tower') + ':' + username;
    var gst = groupBattles[key2];
    if (!gst) return res.json({ ok: false, error: 'Нет боя' });
    gst.log.push({ hero_name: username, message: 'Использовал зелье ' + found.name + ' +' + heal });
    return res.json({ ok: true, boss: gst.boss, log: gst.log, players: gst.players, potion: found });
  });

  app.post('/api/page15/group/attack', (req, res) => {
    var body = req.body || {};
    var username = body.username || body.user || '';
    var eventId = body.eventId || 'guild-tower';
    if (!username) return res.json({ ok: false, error: 'Нет имени' });
    if (helpers.checkToken && !helpers.checkToken(username, body.token)) return res.json({ ok: false, error: 'Нет доступа' });
    var key = eventId + ':' + username;
    var st = groupBattles[key];
    if (!st) return res.json({ ok: false, error: 'Нет боя, зайди в событие' });
    var dmg = 20;
    st.boss.hp = Math.max(0, st.boss.hp - dmg);
    st.boss.hpPct = st.boss.maxHp ? Math.round(st.boss.hp / st.boss.maxHp * 100) : 0;
    st.log.push({ hero_name: username, message: 'Удар на ' + dmg });
    if (st.boss.hp <= 0) st.log.push({ hero_name: 'СИСТЕМА', message: 'Босс повержен' });
    return res.json({ ok: true, boss: st.boss, log: st.log, players: st.players });
  });
};

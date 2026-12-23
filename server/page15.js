// Версия 7: расписание и отсчёт по Лиссабону, тестовый вход без даты убран.
// Страница 15 только список событий и переход в вестибюль. Бой по дате закрывают сами страницы 16, 17, 18 и 19, иначе в дни награды за ней нельзя было бы зайти.
// Башня понедельник, среда, пятница. Башня гильдии вторник. Мировой босс четверг. Карта мира суббота и воскресенье.

var EVENTS = [
  { id: 'tower', title: 'TOWER', titleRu: 'БАШНЯ', type: 'individual', typeRu: 'ИНДИВИДУАЛЬНЫЙ', typeEn: 'INDIVIDUAL', days: [1, 3, 5], daysShortRu: ['ПН', 'СР', 'ПТ'], daysFullRu: ['Понедельник', 'Среда', 'Пятница'], daysShortEn: ['MON', 'WED', 'FRI'], daysFullEn: ['Monday', 'Wednesday', 'Friday'], bg: './assets/enemies/bg-tower-boss.webp', soon: false },
  { id: 'guild-tower', title: 'GUILD TOWER', titleRu: 'БАШНЯ ГИЛЬДИИ', type: 'guild', typeRu: 'ГИЛЬДЕЙСКИЙ', typeEn: 'GUILD', days: [2], daysShortRu: ['ВТ'], daysFullRu: ['Вторник'], daysShortEn: ['TUE'], daysFullEn: ['Tuesday'], bg: './assets/enemies/bg-guild-boss.webp', soon: false },
  { id: 'world-boss', title: 'WORLD BOSS', titleRu: 'МИРОВОЙ БОСС', type: 'individual', typeRu: 'ИНДИВИДУАЛЬНЫЙ', typeEn: 'INDIVIDUAL', days: [4], daysShortRu: ['ЧТ'], daysFullRu: ['Четверг'], daysShortEn: ['THU'], daysFullEn: ['Thursday'], bg: './assets/enemies/bg-world-boss.webp', soon: false },
  { id: 'world-map', title: 'WORLD MAP', titleRu: 'КАРТА МИРА', type: 'guild', typeRu: 'ГИЛЬДЕЙСКИЙ', typeEn: 'GUILD', days: [6, 0], daysShortRu: ['СБ', 'ВС'], daysFullRu: ['Суббота', 'Воскресенье'], daysShortEn: ['SAT', 'SUN'], daysFullEn: ['Saturday', 'Sunday'], bg: './assets/enemies/bg-world-map.webp', soon: false }
];

function lisbonParts(nowMs){
  var parts = {};
  var fmt = new Intl.DateTimeFormat('en-GB', { timeZone:'Europe/Lisbon', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23' });
  fmt.formatToParts(new Date(nowMs)).forEach(function(p){ if(p.type !== 'literal') parts[p.type] = parseInt(p.value, 10); });
  var date = parts.year + '-' + String(parts.month).padStart(2,'0') + '-' + String(parts.day).padStart(2,'0');
  var weekday = new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay();
  return { date:date, year:parts.year, month:parts.month, day:parts.day, hour:parts.hour % 24, minute:parts.minute, second:parts.second, weekday:weekday };
}
function dateAddDays(dateStr, days){
  var p = String(dateStr).split('-');
  var d = new Date(Date.UTC(parseInt(p[0],10), parseInt(p[1],10) - 1, parseInt(p[2],10) + days));
  return d.toISOString().slice(0,10);
}
function lisbonOffsetMs(nowMs){
  var p = lisbonParts(nowMs);
  var asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(nowMs / 1000) * 1000;
}
function lisbonMidnightMs(dateStr){
  var p = String(dateStr).split('-');
  var guess = Date.UTC(parseInt(p[0],10), parseInt(p[1],10) - 1, parseInt(p[2],10));
  var offset = lisbonOffsetMs(guess);
  var result = guess - offset;
  var offset2 = lisbonOffsetMs(result);
  if(offset2 !== offset) result = guess - offset2;
  return result;
}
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
function calcEvent(ev, nowMs) {
  if (ev.soon) {
    return { id: ev.id, title: ev.title, titleRu: ev.titleRu, type: ev.type, typeRu: ev.typeRu, typeEn: ev.typeEn, days: ev.days, daysShortRu: ev.daysShortRu, daysFullRu: ev.daysFullRu, daysShortEn: ev.daysShortEn, daysFullEn: ev.daysFullEn, bg: ev.bg, soon: true, status: 'soon', secondsLeft: 0, countdown: '', nextStart: null, endsAt: null, serverTime: nowMs };
  }
  var parts = lisbonParts(nowMs);
  var isToday = ev.days.indexOf(parts.weekday) !== -1;
  var status = isToday ? 'active' : 'waiting';
  var nextStart = null;
  var endsAt = null;
  if (isToday) {
    nextStart = lisbonMidnightMs(parts.date);
    endsAt = lisbonMidnightMs(dateAddDays(parts.date, 1));
  } else {
    for (var off = 1; off <= 7; off++) {
      var d = (parts.weekday + off) % 7;
      if (ev.days.indexOf(d) !== -1) { nextStart = lisbonMidnightMs(dateAddDays(parts.date, off)); break; }
    }
    if (!nextStart) nextStart = lisbonMidnightMs(dateAddDays(parts.date, 7));
    endsAt = lisbonMidnightMs(dateAddDays(parts.date, Math.round((nextStart - lisbonMidnightMs(parts.date)) / 86400000) + 1));
  }
  var target = isToday ? endsAt : nextStart;
  var secondsLeft = Math.max(0, Math.floor((target - nowMs) / 1000));
  return { id: ev.id, title: ev.title, titleRu: ev.titleRu, type: ev.type, typeRu: ev.typeRu, typeEn: ev.typeEn, days: ev.days, daysShortRu: ev.daysShortRu, daysFullRu: ev.daysFullRu, daysShortEn: ev.daysShortEn, daysFullEn: ev.daysFullEn, bg: ev.bg, soon: false, status: status, secondsLeft: secondsLeft, countdown: formatCountdown(secondsLeft), nextStart: nextStart, endsAt: endsAt, serverTime: nowMs };
}
function buildState(username, userData, active, helpers) {
  var nowMs = Date.now();
  var events = EVENTS.map(function(ev) { return calcEvent(ev, nowMs); });
  return { ok: true, username: username, heroName: (active && active.name) || username, gold: (active && typeof active.gold === 'number') ? active.gold : 0, serverTime: nowMs, events: events };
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
    var calc = calcEvent(ev, Date.now());
    // Переход в вестибюль открыт и вне дня боя: там рейтинг, просмотр карты и награда. Сам бой по дате закрывает страница события.
    if (eventId === 'tower') {
      // Башня — отдельная страница 16, внутри страницы 15 ее больше нет
      return res.json({ ok: true, status: calc.status, secondsLeft: calc.secondsLeft, countdown: calc.countdown, event: calc, page: 'page16.html', redirect: './page16.html?user=' + encodeURIComponent(username) + '&token=' + encodeURIComponent(body.token || '') });
    }
    if (eventId === 'guild-tower') {
      // Башня гильдии — отдельная страница 17, внутри страницы 15 ее больше нет
      return res.json({ ok: true, status: calc.status, secondsLeft: calc.secondsLeft, countdown: calc.countdown, event: calc, page: 'page17.html', redirect: './page17.html?user=' + encodeURIComponent(username) + '&token=' + encodeURIComponent(body.token || '') });
    }
    if (eventId === 'world-boss') {
      // Мировой босс — отдельная страница 18, внутри страницы 15 его больше нет
      return res.json({ ok: true, status: calc.status, secondsLeft: calc.secondsLeft, countdown: calc.countdown, event: calc, page: 'page18.html', redirect: './page18.html?user=' + encodeURIComponent(username) + '&token=' + encodeURIComponent(body.token || '') });
    }
    if (eventId === 'world-map') {
      // Карта мира — отдельная страница 19, внутри страницы 15 ее больше нет
      return res.json({ ok: true, status: calc.status, secondsLeft: calc.secondsLeft, countdown: calc.countdown, event: calc, page: 'page19.html', redirect: './page19.html?user=' + encodeURIComponent(username) + '&token=' + encodeURIComponent(body.token || '') });
    }
    return res.json({ ok: false, error: 'Нет события' });
  });
};

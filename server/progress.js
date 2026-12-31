// Центр развития. Единственное место, где считаются опыт, уровень, очки, вехи и дни входа.
// Бой, задания и страница 3 только сообщают событие и получают готовый итог.
// Никто другой опыт, уровень и очки не считает.
// Внешний вид не меняем, меняем только то, кто считает.
// Версия 4, пакет page14: статистика гильдии честно сбрасывается по игровому дню и неделе.
// День - календарный день Europe/Lisbon, неделя - с понедельника Europe/Lisbon.
// У каждого участника в stats лежат отметки dayKey и weekKey, без них день и неделя не сбрасывались вообще.
// Старые участники без отметок: золото за день и неделю пересобирается из истории донатов,
// убийства за день и неделю начинаются с нуля, потому что истории убийств нет. Всего сохраняется.
// В бою бонус XP гильдии и титула Ветеран VOLAND теперь складываются, а не перемножаются.
// Версия 3: титулы и их бонусы считает центр. Ветеран VOLAND даёт +10% XP на весь следующий опыт, бонус складывается с гильдейским XP, а не перемножается. Все полученные титулы хранятся отдельно в save.titles, итоги бонусов в save.title_bonuses, старые титулы восстанавливаются по забранным миссиям. Остальная механика без изменений.
// Версия 2, пакет 3: игровой день считается по Europe/Lisbon, а не по UTC. Это касается дня входа, дневного лимита боссов и дневной статистики донатов гильдии. addExperience и repairPoints теперь пишут save.level, а addExperience дополнительно возвращает level для показа на странице 9. Формула очков и вех без изменений.

function gameDateOf(value) {
  var d = value === undefined ? new Date() : new Date(value);
  if (isNaN(d.getTime())) return '';
  try {
    var parts = {};
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d).forEach(function(p) { parts[p.type] = p.value; });
    return parts.year + '-' + parts.month + '-' + parts.day;
  } catch (e) {
    return d.toISOString().slice(0, 10);
  }
}
function gameToday() {
  return gameDateOf();
}
// Понедельник игровой недели для даты вида YYYY-MM-DD или для любого момента времени.
function gameWeekStartOf(value) {
  var ds = '';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) ds = value;
  else ds = gameDateOf(value);
  if (!ds) return '';
  var p = ds.split('-');
  var d = new Date(Date.UTC(parseInt(p[0]), parseInt(p[1]) - 1, parseInt(p[2]), 12, 0, 0));
  var dow = d.getUTCDay(); // 0 воскресенье, 1 понедельник
  var back = (dow + 6) % 7;
  d.setUTCDate(d.getUTCDate() - back);
  var y = d.getUTCFullYear();
  var m = String(d.getUTCMonth() + 1); if (m.length < 2) m = '0' + m;
  var day = String(d.getUTCDate()); if (day.length < 2) day = '0' + day;
  return y + '-' + m + '-' + day;
}
function gameWeekStart() {
  return gameWeekStartOf(gameToday());
}

function getLevelInfo(totalXp) {
  var xp = parseInt(totalXp) || 0;
  if (xp < 0) xp = 0;
  var lvl = 1;
  var accumulated = 0;
  var need = 1000;
  while (true) {
    need = (2 * lvl - 1) * 1000;
    if (xp < accumulated + need) break;
    accumulated += need;
    lvl += 1;
    if (lvl > 100) break;
  }
  var cur = xp - accumulated;
  if (cur < 0) cur = 0;
  var pct = need > 0 ? Math.floor(cur / need * 100) : 0;
  if (pct > 100) pct = 100;
  return { lvl: lvl, cur: cur, need: need, pct: pct, total: xp, nextNeed: need - cur, accumulated: accumulated };
}

// Сколько очков всего должно быть у героя на этом уровне.
// За каждый уровень после первого дается 1 очко.
// Плюс 1 очко за каждую веху на десятом уровне.
function getExpectedPoints(lvl) {
  var l = parseInt(lvl) || 1;
  if (l < 1) l = 1;
  return Math.max(0, l - 1) + Math.floor(l / 10);
}

// Список вех на десятом уровне до указанного уровня, которые еще не забраны.
function getMissingMilestones(lvl, claimed) {
  var out = [];
  var list = Array.isArray(claimed) ? claimed : [];
  for (var m = 10; m <= lvl; m += 10) {
    if (list.indexOf(m) === -1) out.push(m);
  }
  return out;
}


// Титулы и их бонусы. Бонусы складываются между собой, а не перемножаются.
// Локационный титул: +10/+20/+30/+40% DMG только в своей локации обычного PvE.
// Убийца Титанов: +10% DMG по всем боссам. Ветеран VOLAND: +10% XP. Архимаг: +5/+10/+15/+20% урона ульты.
var TITLE_BONUS_BY_MISSION = {3:{loc:1,pct:10}, 4:{loc:1,pct:20}, 5:{loc:1,pct:30}, 6:{loc:1,pct:40}, 9:{loc:2,pct:10}, 10:{loc:2,pct:20}, 11:{loc:2,pct:30}, 12:{loc:2,pct:40}, 15:{loc:3,pct:10}, 16:{loc:3,pct:20}, 17:{loc:3,pct:30}, 18:{loc:3,pct:40}, 21:{loc:4,pct:10}, 22:{loc:4,pct:20}, 23:{loc:4,pct:30}, 24:{loc:4,pct:40}, 27:{loc:5,pct:10}, 28:{loc:5,pct:20}, 29:{loc:5,pct:30}, 30:{loc:5,pct:40}, 33:{loc:6,pct:10}, 34:{loc:6,pct:20}, 35:{loc:6,pct:30}, 36:{loc:6,pct:40}, 39:{boss:10}, 41:{xp:10}, 48:{ult:5}, 49:{ult:10}, 50:{ult:15}, 51:{ult:20}};
var TITLE_BONUS_BY_NAME = {"ПЕСЧАНЫЙ СТРАННИК":{loc:1,pct:10}, "ПЕСЧАНЫЙ ОХОТНИК":{loc:1,pct:20}, "ПЕСЧАНЫЙ ДЕМОН":{loc:1,pct:30}, "ВЛАДЫКА ПУСТЫНИ":{loc:1,pct:40}, "ЛЕСНОЙ СТРАННИК":{loc:2,pct:10}, "ЛЕСНОЙ ОХОТНИК":{loc:2,pct:20}, "ЛЕСНОЙ ПРИЗРАК":{loc:2,pct:30}, "ВЛАДЫКА ЛЕСА":{loc:2,pct:40}, "ЛЕДЯНОЙ СТРАННИК":{loc:3,pct:10}, "ЛЕДЯНОЙ ВОИН":{loc:3,pct:20}, "ЛЕДЯНОЙ ПАЛАЧ":{loc:3,pct:30}, "ВЛАДЫКА ЛЬДА":{loc:3,pct:40}, "ТОПНИК":{loc:4,pct:10}, "ЯДОВИТЫЙ ДУХ":{loc:4,pct:20}, "КОШМАР БОЛОТА":{loc:4,pct:30}, "ВЛАДЫКА БОЛОТА":{loc:4,pct:40}, "ДИТЯ МАГМЫ":{loc:5,pct:10}, "КУЗНЕЦ ОГНЯ":{loc:5,pct:20}, "СЕРДЦЕ ВУЛКАНА":{loc:5,pct:30}, "ВЛАДЫКА ВУЛКАНА":{loc:5,pct:40}, "КОСТЯНОЙ СТРАЖ":{loc:6,pct:10}, "РЫЦАРЬ РУИН":{loc:6,pct:20}, "ПОВЕЛИТЕЛЬ КОСТЕЙ":{loc:6,pct:30}, "ВЛАДЫКА РУИН":{loc:6,pct:40}, "Убийца Титанов":{boss:10}, "Ветеран VOLAND":{xp:10}, "Архимаг":{ult:5}, "Архимаг 2":{ult:10}, "Архимаг 3":{ult:15}, "Ультрамаг":{ult:20}};
function emptyTitleBonuses(){ return {loc:{}, boss:0, xp:0, ult:0}; }
function applyTitleBonusDef(bonuses, def){
  if(!bonuses || !def) return bonuses;
  if(def.loc) bonuses.loc[String(def.loc)] = Math.max(bonuses.loc[String(def.loc)]||0, def.pct||0);
  if(def.boss) bonuses.boss = Math.max(bonuses.boss||0, def.boss);
  if(def.xp) bonuses.xp = Math.max(bonuses.xp||0, def.xp);
  if(def.ult) bonuses.ult = Math.max(bonuses.ult||0, def.ult);
  return bonuses;
}
function normalizeTitleBonuses(input){
  var bonuses = emptyTitleBonuses();
  if(!input || typeof input!=='object') return bonuses;
  if(input.loc && typeof input.loc==='object'){
    Object.keys(input.loc).forEach(function(k){ bonuses.loc[String(k)] = Math.max(0, parseInt(input.loc[k])||0); });
  }
  bonuses.boss = Math.max(0, parseInt(input.boss)||0);
  bonuses.xp = Math.max(0, parseInt(input.xp)||0);
  bonuses.ult = Math.max(0, parseInt(input.ult)||0);
  return bonuses;
}
function getTitleBonuses(save){
  var bonuses = emptyTitleBonuses();
  if(!save || typeof save!=='object') return bonuses;
  var done = {};
  [save.missionsDone, save.missions_done, save.doneMissions].forEach(function(arr){
    if(Array.isArray(arr)) arr.forEach(function(x){ done[parseInt(x)] = true; });
  });
  Object.keys(done).forEach(function(id){ applyTitleBonusDef(bonuses, TITLE_BONUS_BY_MISSION[parseInt(id)]); });
  if(Array.isArray(save.titles)){
    save.titles.forEach(function(t){
      if(!t) return;
      if(typeof t==='string') applyTitleBonusDef(bonuses, TITLE_BONUS_BY_NAME[t]);
      else {
        applyTitleBonusDef(bonuses, TITLE_BONUS_BY_MISSION[parseInt(t.missionId||t.id)]);
        applyTitleBonusDef(bonuses, TITLE_BONUS_BY_NAME[t.title||t.name]);
      }
    });
  }
  if(save.title) applyTitleBonusDef(bonuses, TITLE_BONUS_BY_NAME[save.title]);
  var stored = normalizeTitleBonuses(save.title_bonuses);
  Object.keys(stored.loc).forEach(function(k){ bonuses.loc[k] = Math.max(bonuses.loc[k]||0, stored.loc[k]); });
  bonuses.boss = Math.max(bonuses.boss, stored.boss);
  bonuses.xp = Math.max(bonuses.xp, stored.xp);
  bonuses.ult = Math.max(bonuses.ult, stored.ult);
  return bonuses;
}

function syncTitlesFromMissions(save, missions){
  if(!save || typeof save!=='object') return {changed:false, titles:[], bonuses:emptyTitleBonuses()};
  var done = {};
  [save.missionsDone, save.missions_done, save.doneMissions].forEach(function(arr){
    if(Array.isArray(arr)) arr.forEach(function(x){ done[parseInt(x)] = true; });
  });
  var titles = [];
  (Array.isArray(missions) ? missions.slice().sort(function(a,b){ return (a.id||0)-(b.id||0); }) : []).forEach(function(m){
    if(m && done[parseInt(m.id)] && m.reward && m.reward.title){
      titles.push({missionId:parseInt(m.id), title:m.reward.title, color:m.reward.titleColor||'', chain:m.chain||'', loc:m.loc||null});
    }
  });
  var before = JSON.stringify({titles:save.titles||null, bonuses:save.title_bonuses||null});
  save.titles = titles;
  save.title_bonuses = getTitleBonuses(save);
  if(titles.length && !save.title){
    save.title = titles[titles.length-1].title;
    save.titleColor = titles[titles.length-1].color;
  }
  var after = JSON.stringify({titles:save.titles, bonuses:save.title_bonuses});
  return {changed:before!==after, titles:titles, bonuses:save.title_bonuses};
}
function getTitleBonusText(mission){
  if(!mission) return '';
  var def = TITLE_BONUS_BY_MISSION[parseInt(mission.id)];
  if(!def && mission.reward && mission.reward.title) def = TITLE_BONUS_BY_NAME[mission.reward.title];
  if(!def) return '';
  if(def.loc) return '+'+def.pct+'% DMG в этой локации';
  if(def.boss) return '+'+def.boss+'% DMG по всем боссам';
  if(def.xp) return '+'+def.xp+'% XP';
  if(def.ult) return '+'+def.ult+'% урона ульты';
  return '';
}

// Главный вход центра. Прибавить опыт и обработать рост.
// save - сохранение героя, меняется на месте.
// xpAdd - сколько опыта пришло.
// Возвращает итог: старый уровень, новый уровень, сколько очков добавлено, сколько золота за вехи, какие вехи забраны.
function addExperience(save, xpAdd, opts) {
  opts = opts || {};
  if (!save) return { leveled: false, oldLvl: 1, newLvl: 1, level: 1, pointsAdded: 0, extraPoints: 0, extraGold: 0, newMilestones: [], totalPoints: 0 };
  var oldXp = parseInt(save.xp || 0) || 0;
  if (oldXp < 0) oldXp = 0;
  var baseAdd = parseInt(xpAdd || 0) || 0;
  if (baseAdd < 0) baseAdd = 0;
  var guildXpPct = Math.max(0, parseInt(opts.guildXpPct) || 0);
  var titleXpPct = opts.skipTitleXp ? 0 : (getTitleBonuses(save).xp || 0);
  var add = Math.round(baseAdd * (1 + (guildXpPct + titleXpPct) / 100));
  var newXp = oldXp + add;
  var oldInfo = getLevelInfo(oldXp);
  var newInfo = getLevelInfo(newXp);
  var oldLvl = oldInfo.lvl;
  var newLvl = newInfo.lvl;
  var diff = newLvl - oldLvl;
  if (diff < 0) diff = 0;
  var oldPoints = parseInt(save.stat_points || 0) || 0;
  var claimed = Array.isArray(save.stat_milestones_claimed) ? save.stat_milestones_claimed.slice() : [];
  var newMilestones = [];
  var oldMissing = [];
  for (var lvl = 1; lvl <= newLvl; lvl += 1) {
    if (lvl % 10 !== 0) continue;
    if (claimed.indexOf(lvl) !== -1) continue;
    if (lvl > oldLvl) newMilestones.push(lvl);
    else oldMissing.push(lvl);
  }
  var extraPoints = newMilestones.length + oldMissing.length;
  var extraGold = 0;
  var allNew = newMilestones.concat(oldMissing);
  for (var i = 0; i < allNew.length; i += 1) {
    extraGold += 500 * (allNew[i] / 10);
  }
  var curPoints = oldPoints + diff + extraPoints;
  var expected = getExpectedPoints(newLvl);
  if (curPoints < expected) curPoints = expected;
  if (extraGold > 0) {
    save.gold = (parseInt(save.gold || 0) || 0) + extraGold;
  }
  save.xp = newXp;
  save.totalXp = newXp;
  save.level = newLvl;
  save.stat_points = curPoints;
  if (allNew.length > 0) {
    save.stat_milestones_claimed = claimed.concat(allNew);
  } else if (!Array.isArray(save.stat_milestones_claimed)) {
    save.stat_milestones_claimed = claimed;
  }
  return {
    leveled: diff > 0,
    oldLvl: oldLvl,
    newLvl: newLvl,
    level: newLvl,
    oldLevel: oldLvl,
    newLevel: newLvl,
    pointsAdded: curPoints - oldPoints,
    extraPoints: extraPoints,
    extraGold: extraGold,
    newMilestones: allNew,
    totalPoints: curPoints,
    totalXp: newXp,
    oldXp: oldXp,
    newXp: newXp,
    xpAdded: add,
    baseXp: baseAdd,
    guildXpPct: guildXpPct,
    titleXpPct: titleXpPct
  };
}

// Починка старого сохранения, где очко уже потеряно.
// Приводит запас очков к ожидаемому для текущего уровня и выдает золото за пропущенные вехи.
// Не меняет вложенные очки, меняет только запас.
function repairPoints(save) {
  if (!save) return { fixed: false, lvl: 1, level: 1, oldPoints: 0, newPoints: 0, extraGold: 0, missingMilestones: [] };
  var lvl = getLevelInfo(save.xp || 0).lvl;
  var expected = getExpectedPoints(lvl);
  var oldPoints = parseInt(save.stat_points || 0) || 0;
  var claimed = Array.isArray(save.stat_milestones_claimed) ? save.stat_milestones_claimed.slice() : [];
  var missing = getMissingMilestones(lvl, claimed);
  var extraGold = 0;
  for (var i = 0; i < missing.length; i += 1) {
    extraGold += 500 * (missing[i] / 10);
  }
  var newPoints = oldPoints;
  if (newPoints < expected) newPoints = expected;
  save.level = lvl;
  save.stat_points = newPoints;
  if (missing.length > 0) {
    save.stat_milestones_claimed = claimed.concat(missing);
    if (extraGold > 0) {
      save.gold = (parseInt(save.gold || 0) || 0) + extraGold;
    }
  } else if (!Array.isArray(save.stat_milestones_claimed)) {
    save.stat_milestones_claimed = claimed;
  }
  return {
    fixed: newPoints !== oldPoints || missing.length > 0,
    lvl: lvl,
    level: lvl,
    oldPoints: oldPoints,
    newPoints: newPoints,
    extraGold: extraGold,
    missingMilestones: missing,
    expected: expected
  };
}


// Учет дня входа для миссий Новичок и Ветеран.
// Единственное место, где добавляется день входа.
// Игровой день по Europe/Lisbon, как расписание карты мира, а не по UTC.
// save - сохранение героя, меняется на месте.
// Возвращает, добавлен ли сегодня день, сколько дней всего и сам список.
function noteLoginDay(save) {
  if (!save) return { added: false, days: 0, login_days: [], today: gameToday() };
  if (!save.mission_stats || typeof save.mission_stats !== 'object') save.mission_stats = {};
  var ms = save.mission_stats;
  if (!Array.isArray(ms.login_days)) ms.login_days = [];
  var today = gameToday();
  if (ms.login_days.indexOf(today) === -1) {
    ms.login_days.push(today);
    return { added: true, days: ms.login_days.length, login_days: ms.login_days.slice(), today: today };
  }
  return { added: false, days: ms.login_days.length, login_days: ms.login_days.slice(), today: today };
}

// Готовый ответ для страницы 3. Только чтение, без записи.
// Возвращает уровень, всего очков, вложено, осталось, раскладку.
function getPointsInfo(save) {
  if (!save) return { lvl: 1, total: 0, spent: 0, remaining: 0, alloc: { HP: 0, DEF: 0, DMG: 0, MANA: 0, CRIT: 0, DODGE: 0, PARRY: 0 }, lvlInfo: getLevelInfo(0) };
  var lvlInfo = getLevelInfo(save.xp || 0);
  var total = parseInt(save.stat_points || 0) || 0;
  var src = save.stat_alloc || save.statAlloc || {};
  var alloc = {
    HP: parseInt(src.HP || 0) || 0,
    DEF: parseInt(src.DEF || 0) || 0,
    DMG: parseInt(src.DMG || 0) || 0,
    MANA: parseInt(src.MANA || 0) || 0,
    CRIT: parseInt(src.CRIT || 0) || 0,
    DODGE: parseInt(src.DODGE || 0) || 0,
    PARRY: parseInt(src.PARRY || 0) || 0
  };
  var spent = 0;
  for (var k in alloc) spent += alloc[k];
  var remaining = total - spent;
  return { lvl: lvlInfo.lvl, total: total, spent: spent, remaining: remaining, alloc: alloc, lvlInfo: lvlInfo };
}


// Помощник для добычи. Добавляет одну добычу в сохранение.
// Поддерживает разные формы записи добычи из врагов.
// Возвращает запись о том, что получено.
function addDropToSave(save, drop) {
  if (!drop) return null;
  var chance = parseFloat(drop.chance);
  if (isNaN(chance)) chance = 1;
  if (Math.random() > chance) return null;
  var minQty = parseInt(drop.minQty || drop.min || drop.qty || 1) || 1;
  var maxQty = parseInt(drop.maxQty || drop.max || drop.qty || minQty) || minQty;
  if (maxQty < minQty) maxQty = minQty;
  var qty = minQty;
  if (maxQty > minQty) qty = minQty + Math.floor(Math.random() * (maxQty - minQty + 1));
  var itemId = drop.itemId || drop.id || drop.resourceId || drop.potionId || "";
  var type = drop.type || "";
  if (!type) {
    if (String(itemId).indexOf("potion") !== -1 || String(itemId).indexOf("potion") === 0) type = "potion";
    else if (String(itemId).indexOf("res_") === 0 || String(itemId).indexOf("resource") !== -1) type = "resource";
    else type = "item";
  }
  if (type === "gold") {
    save.gold = (parseInt(save.gold || 0) || 0) + qty;
    return { type: "gold", itemId: "gold", qty: qty, name: "Золото" };
  }
  if (type === "resource") {
    if (!save.resources || typeof save.resources !== "object") save.resources = {};
    save.resources[itemId] = (parseInt(save.resources[itemId] || 0) || 0) + qty;
    return { type: "resource", itemId: itemId, qty: qty, name: drop.name || itemId };
  }
  if (type === "potion") {
    if (!save.inventory || typeof save.inventory !== "object") save.inventory = {};
    if (!save.inventory.potions || typeof save.inventory.potions !== "object") save.inventory.potions = {};
    save.inventory.potions[itemId] = (parseInt(save.inventory.potions[itemId] || 0) || 0) + qty;
    return { type: "potion", itemId: itemId, qty: qty, name: drop.name || itemId };
  }
  if (!save.inventory || typeof save.inventory !== "object") save.inventory = {};
  if (Array.isArray(save.inventory)) {
    for (var i = 0; i < qty; i += 1) save.inventory.push(itemId);
  } else {
    if (!save.inventory.items || typeof save.inventory.items !== "object") save.inventory.items = {};
    save.inventory.items[itemId] = (parseInt(save.inventory.items[itemId] || 0) || 0) + qty;
  }
  return { type: "item", itemId: itemId, qty: qty, name: drop.name || itemId };
}

// Итог боя. Единственное место, где бой меняет сохранение героя.
// Бой передает только весть, чем кончился бой, и текущее здоровье и ману.
// Центр сам прибавляет опыт, золото, добычу, убийства, серии и лимиты главарей.
// battle: { win, enemy, hp, mana, guildBonus, bonusGold }
// enemy: { id, name, xpReward, goldReward, drops, boss, locationId, areaId, isBoss }
// Возвращает готовый итог для показа.
function applyBattleResult(save, battle) {
  if (!save) return { win: false, xpResult: null, goldReward: 0, dropsObtained: [], leveled: false };
  if (!battle) battle = {};
  var win = !!battle.win;
  var enemy = battle.enemy || {};
  var enemyId = enemy.id || enemy.enemyId || "";
  var enemyName = enemy.name || enemy.enemyName || "Враг";
  var locationId = enemy.locationId || enemy.location || battle.locationId || enemy.areaId || battle.areaId || "";
  var stage = enemy.stage || battle.stage || 1;
  var isBoss = !!(enemy.boss || enemy.isBoss || enemy.bossId);
  var hp = parseInt(battle.hp);
  if (isNaN(hp)) hp = parseInt(save.hp_current || save.hp || 0) || 0;
  if (hp < 0) hp = 0;
  var mana = parseInt(battle.mana);
  if (isNaN(mana)) mana = parseInt(save.mana_current || save.mana || 0) || 0;
  if (mana < 0) mana = 0;
  save.hp = hp;
  save.hp_current = hp;
  save.mana = mana;
  save.mana_current = mana;
  save.lastHPUpdate = Date.now();
  save.lastMANAUpdate = Date.now();
  save.lastUpdate = Date.now();
  var baseXpRaw = parseInt(enemy.xpReward || enemy.xp || 0) || 0;
  var guildObj = battle.guildBonus || {};
  if (typeof guildObj === "number") guildObj = { GOLD_MOBS: (guildObj - 1) * 100, XP: 0, LOOT: 0 };
  var goldMult = 1 + (parseFloat(guildObj.GOLD_MOBS || 0) || 0) / 100;
  var lootPct = parseFloat(guildObj.LOOT || 0) || 0;
  // Версия 4: гильдейский XP не умножаем здесь заранее. Его прибавляет addExperience
  // вместе с титулом Ветеран VOLAND, проценты складываются: база * (1 + (гильдия + титул) / 100).
  var xpAdd = win ? baseXpRaw : Math.floor(baseXpRaw / 2);
  var xpResult = addExperience(save, xpAdd, { guildXpPct: parseFloat(guildObj.XP || 0) || 0 });
  var goldReward = 0;
  var dropsObtained = [];
  var dropsForShow = { resources: [], potions: [] };
  if (win) {
    var baseGoldRaw = parseInt(enemy.goldReward || enemy.gold || 0) || 0;
    goldReward = Math.round(baseGoldRaw * goldMult);
    var bonusGold = parseInt(battle.bonusGold || 0) || 0;
    if (bonusGold > 0) goldReward += bonusGold;
    if (goldReward > 0) save.gold = (parseInt(save.gold || 0) || 0) + goldReward;
    if (!save.resources || typeof save.resources !== "object") save.resources = {};
    if (Array.isArray(enemy.drops)) {
      for (var i = 0; i < enemy.drops.length; i += 1) {
        var d = enemy.drops[i] || {};
        var chance = parseFloat(d.chance);
        if (isNaN(chance)) chance = 1;
        if (Math.random() < chance) {
          var rid = d.id || d.itemId || "";
          if (rid) {
            var cnt = 1;
            if (lootPct > 0 && Math.random() < lootPct / 100) cnt += 1;
            save.resources[rid] = Math.min(99999, (parseInt(save.resources[rid] || 0) || 0) + cnt);
            dropsObtained.push({ type: "resource", itemId: rid, qty: cnt, name: rid });
            dropsForShow.resources.push({ id: rid, count: cnt });
          }
        }
      }
    }
    var sizeMap = { 1: "xs", 2: "s", 3: "m", 4: "l" };
    var size = sizeMap[stage] || "xs";
    var potionChance = 0.10;
    if (Array.isArray(enemy.drops) && enemy.drops.length > 0) potionChance = parseFloat(enemy.drops[0].chance) || 0.10;
    else if (isBoss) potionChance = 0.20;
    if (Math.random() < potionChance) {
      var types = ["hp", "mana", "stam"];
      var pick = types[Math.floor(Math.random() * types.length)];
      var potionId = "potion-" + pick + "-" + size;
      if (!save.inventory || typeof save.inventory !== "object" || Array.isArray(save.inventory)) {
        if (Array.isArray(save.inventory)) {
          save.inventory.push({ id: potionId, time: Date.now() });
        } else {
          save.inventory = [];
          save.inventory.push({ id: potionId, time: Date.now() });
        }
      } else {
        if (!save.inventory.potions) save.inventory.potions = {};
        save.inventory.potions[potionId] = (parseInt(save.inventory.potions[potionId] || 0) || 0) + 1;
      }
      if (Array.isArray(save.inventory)) {
      } else {
        dropsObtained.push({ type: "potion", itemId: potionId, qty: 1, name: potionId });
      }
      dropsForShow.potions.push({ id: potionId, count: 1 });
      if (Array.isArray(save.inventory)) {
        dropsObtained.push({ type: "potion", itemId: potionId, qty: 1, name: potionId });
      }
    }
    save.kills = (parseInt(save.kills || 0) || 0) + 1;
    if (locationId) {
      if (!save.kill_loc || typeof save.kill_loc !== "object") save.kill_loc = {};
      save.kill_loc[locationId] = (parseInt(save.kill_loc[locationId] || 0) || 0) + 1;
      save.kill_loc[String(locationId)] = save.kill_loc[locationId];
    }
    if (!save.mission_stats || typeof save.mission_stats !== "object") {
      var _today = gameToday();
      save.mission_stats = { kill_loc: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 }, kill_boss: 0, kill_boss_diff: [], login_days: [_today], ult_uses: 0, win_streak: 0, max_win_streak: 0, collect_green: 0, collect_blue: 0, collect_legend: 0, collect_red: 0, collect_gold: 0, equip_dmg_max: 0 };
    }
    var ms = save.mission_stats;
    if (!ms.kill_loc || typeof ms.kill_loc !== "object") ms.kill_loc = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    if (!ms.kill_boss_diff || !Array.isArray(ms.kill_boss_diff)) ms.kill_boss_diff = [];
    if (locationId) {
      var lk = parseInt(locationId) || locationId;
      ms.kill_loc[lk] = (parseInt(ms.kill_loc[lk] || 0) || 0) + 1;
      ms.kill_loc[String(lk)] = ms.kill_loc[lk];
    }
    if (isBoss) {
      save.kill_boss = (parseInt(save.kill_boss || 0) || 0) + 1;
      ms.kill_boss = (parseInt(ms.kill_boss || 0) || 0) + 1;
      var diffKey = locationId + "-" + stage;
      if (ms.kill_boss_diff.indexOf(diffKey) === -1) ms.kill_boss_diff.push(diffKey);
      if (!save.bossKills || typeof save.bossKills !== "object") save.bossKills = {};
      if (locationId) save.bossKills[locationId] = (parseInt(save.bossKills[locationId] || 0) || 0) + 1;
      var today2 = gameToday();
      if (!save.boss_kills_data || save.boss_kills_data.date !== today2) save.boss_kills_data = { date: today2, kills: {} };
      if (locationId) save.boss_kills_data.kills[String(locationId)] = (parseInt(save.boss_kills_data.kills[String(locationId)] || 0) || 0) + 1;
      if (!save.dailyBossKills || typeof save.dailyBossKills !== "object") save.dailyBossKills = {};
      if (!save.dailyBossKills[today2] || typeof save.dailyBossKills[today2] !== "object") save.dailyBossKills[today2] = {};
      if (locationId) save.dailyBossKills[today2][locationId] = (parseInt(save.dailyBossKills[today2][locationId] || 0) || 0) + 1;
    }
    ms.win_streak = (parseInt(ms.win_streak || 0) || 0) + 1;
    if (ms.win_streak > (parseInt(ms.max_win_streak || 0) || 0)) ms.max_win_streak = ms.win_streak;
    save.mission_stats = ms;
    save.winStreak = (parseInt(save.winStreak || 0) || 0) + 1;
    var maxStreak = parseInt(save.maxWinStreak || 0) || 0;
    if (save.winStreak > maxStreak) save.maxWinStreak = save.winStreak;
    save.wins = (parseInt(save.wins || 0) || 0) + 1;
  } else {
    if (!save.mission_stats || typeof save.mission_stats !== "object") {
      var _t = gameToday();
      save.mission_stats = { kill_loc: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 }, kill_boss: 0, kill_boss_diff: [], login_days: [_t], ult_uses: 0, win_streak: 0, max_win_streak: 0, collect_green: 0, collect_blue: 0, collect_legend: 0, collect_red: 0, collect_gold: 0, equip_dmg_max: 0 };
    }
    save.mission_stats.win_streak = 0;
    save.winStreak = 0;
    save.losses = (parseInt(save.losses || 0) || 0) + 1;
  }
  return {
    win: win,
    enemyId: enemyId,
    enemyName: enemyName,
    locationId: locationId,
    isBoss: isBoss,
    xpResult: xpResult,
    xpAdded: xpResult ? xpResult.xpAdded : xpAdd,
    goldReward: goldReward,
    dropsObtained: dropsObtained,
    drops: dropsForShow,
    leveled: xpResult ? xpResult.leveled : false,
    oldLvl: xpResult ? xpResult.oldLvl : 1,
    newLvl: xpResult ? xpResult.newLvl : 1,
    pointsAdded: xpResult ? xpResult.pointsAdded : 0,
    totalPoints: xpResult ? xpResult.totalPoints : 0,
    totalXp: xpResult ? xpResult.totalXp : 0,
    hp: hp,
    mana: mana
  };
}

// ---------- ГИЛЬДИЯ. Только центр считает гильдию. ----------
// Правило А: любой килл любого моба дает участнику +1 килл и гильдии +1 XP.
// Казна от килла не трогается. Донат дает участнику +золото в статистику и гильдии +золото в казну.
// Версия 4: день и неделя сбрасываются по отметкам dayKey и weekKey в stats участника.
// День - Europe/Lisbon, неделя - с понедельника Europe/Lisbon.
function ensureGuildMemberStats(m) {
  if (!m) return { goldDay: 0, goldWeek: 0, goldTotal: 0, killsDay: 0, killsWeek: 0, killsTotal: 0, dayKey: '', weekKey: '' };
  if (!m.stats || typeof m.stats !== 'object') m.stats = {};
  var s = m.stats;
  if (typeof s.goldDay !== 'number') s.goldDay = parseInt(s.goldDay || 0) || 0;
  if (typeof s.goldWeek !== 'number') s.goldWeek = parseInt(s.goldWeek || 0) || 0;
  if (typeof s.goldTotal !== 'number') s.goldTotal = parseInt(s.goldTotal || 0) || 0;
  if (typeof s.killsDay !== 'number') s.killsDay = parseInt(s.killsDay || 0) || 0;
  if (typeof s.killsWeek !== 'number') s.killsWeek = parseInt(s.killsWeek || 0) || 0;
  if (typeof s.killsTotal !== 'number') s.killsTotal = parseInt(s.killsTotal || 0) || 0;
  if (typeof s.dayKey !== 'string') s.dayKey = '';
  if (typeof s.weekKey !== 'string') s.weekKey = '';
  return s;
}
function findGuildMember(guild, username) {
  if (!guild || !Array.isArray(guild.members)) return null;
  for (var i = 0; i < guild.members.length; i += 1) {
    var m = guild.members[i];
    if (!m) continue;
    if (typeof m === 'string' && m === username) return m;
    if (m && m.username === username) return m;
  }
  return null;
}
// Суммы донатов участника из истории. Донаты до вступления в гильдию не считаются,
// чтобы выгнанный и принятый обратно не получал старую статистику второй раз.
function guildDonationSums(guild, m) {
  var todayStr = gameToday();
  var weekStr = gameWeekStartOf(todayStr);
  var joinedAt = parseInt(m && m.joinedAt) || 0;
  var sumTotal = 0, sumDay = 0, sumWeek = 0;
  var donations = (guild && Array.isArray(guild.donations)) ? guild.donations : [];
  for (var j = 0; j < donations.length; j += 1) {
    var d = donations[j] || {};
    if (!m || d.username !== m.username) continue;
    if (joinedAt && (parseInt(d.created) || 0) < joinedAt) continue;
    var amt = parseInt(d.amount || 0) || 0;
    sumTotal += amt;
    var dStr = gameDateOf(d.created);
    if (!dStr) continue;
    if (dStr === todayStr) sumDay += amt;
    if (dStr >= weekStr && dStr <= todayStr) sumWeek += amt;
  }
  return { total: sumTotal, day: sumDay, week: sumWeek, today: todayStr, weekStart: weekStr };
}
// Привести день и неделю участника к сегодняшним. Возвращает true, если что-то изменилось.
// Старый участник без отметок: золото пересобирается из истории донатов,
// убийства за день и неделю с нуля, истории убийств нет. Всего не трогаем.
function refreshGuildMemberStats(guild, m) {
  if (!m || typeof m === 'string') return false;
  var s = ensureGuildMemberStats(m);
  var todayStr = gameToday();
  var weekStr = gameWeekStartOf(todayStr);
  var changed = false;
  if (!s.dayKey || !s.weekKey) {
    var sums = guildDonationSums(guild, m);
    if (!s.dayKey) { s.goldDay = sums.day; s.killsDay = 0; s.dayKey = todayStr; changed = true; }
    if (!s.weekKey) { s.goldWeek = sums.week; s.killsWeek = 0; s.weekKey = weekStr; changed = true; }
  }
  if (s.dayKey !== todayStr) { s.goldDay = 0; s.killsDay = 0; s.dayKey = todayStr; changed = true; }
  if (s.weekKey !== weekStr) { s.goldWeek = 0; s.killsWeek = 0; s.weekKey = weekStr; changed = true; }
  return changed;
}
function refreshGuildStats(guild) {
  var changed = false;
  if (!guild || !Array.isArray(guild.members)) return { changed: false };
  for (var i = 0; i < guild.members.length; i += 1) {
    if (refreshGuildMemberStats(guild, guild.members[i])) changed = true;
  }
  return { changed: changed };
}
function checkGuildLevelUp(guild) {
  if (!guild) return { leveled: false, oldLevel: 1, newLevel: 1 };
  var oldLevel = parseInt(guild.level || 1) || 1;
  var leveled = false;
  if (typeof guild.xp !== 'number') guild.xp = parseInt(guild.xp || 0) || 0;
  if (typeof guild.xpNeed !== 'number') guild.xpNeed = parseInt(guild.xpNeed || 2000) || 2000;
  if (typeof guild.treasury !== 'number') guild.treasury = parseInt(guild.treasury || 0) || 0;
  if (typeof guild.goldGoal !== 'number') guild.goldGoal = parseInt(guild.goldGoal || 5000) || 5000;
  if (typeof guild.points !== 'number') guild.points = parseInt(guild.points || 0) || 0;
  while (guild.xp >= guild.xpNeed) {
    guild.xp = guild.xp - guild.xpNeed;
    guild.level = (parseInt(guild.level || 1) || 1) + 1;
    guild.points = guild.points + 1;
    guild.xpNeed = Math.round(guild.xpNeed * 1.1);
    leveled = true;
  }
  while (guild.treasury >= guild.goldGoal) {
    guild.treasury = guild.treasury - guild.goldGoal;
    guild.level = (parseInt(guild.level || 1) || 1) + 1;
    guild.points = guild.points + 1;
    guild.goldGoal = Math.round(guild.goldGoal * 1.1);
    leveled = true;
  }
  return { leveled: leveled, oldLevel: oldLevel, newLevel: parseInt(guild.level || 1) || 1 };
}
function addGuildKill(guild, username) {
  if (!guild) return { ok: false, error: 'Нет гильдии' };
  var m = findGuildMember(guild, username);
  if (!m || typeof m === 'string') return { ok: false, error: 'Нет участника' };
  refreshGuildMemberStats(guild, m);
  var s = ensureGuildMemberStats(m);
  s.killsDay += 1;
  s.killsWeek += 1;
  s.killsTotal += 1;
  if (typeof guild.xp !== 'number') guild.xp = parseInt(guild.xp || 0) || 0;
  guild.xp += 1;
  if (typeof guild.kills !== 'number') guild.kills = parseInt(guild.kills || 0) || 0;
  guild.kills += 1;
  var lvl = checkGuildLevelUp(guild);
  return { ok: true, killsDay: s.killsDay, killsWeek: s.killsWeek, killsTotal: s.killsTotal, guildXp: guild.xp, guildLevel: guild.level, leveled: lvl.leveled };
}
function addGuildDonation(guild, username, amount) {
  var amt = parseInt(amount || 0) || 0;
  if (!guild) return { ok: false, error: 'Нет гильдии' };
  if (!amt || amt <= 0) return { ok: false, error: 'Введи сумму' };
  var m = findGuildMember(guild, username);
  if (!m || typeof m === 'string') return { ok: false, error: 'Нет участника' };
  refreshGuildMemberStats(guild, m);
  var s = ensureGuildMemberStats(m);
  s.goldDay += amt;
  s.goldWeek += amt;
  s.goldTotal += amt;
  if (typeof guild.treasury !== 'number') guild.treasury = parseInt(guild.treasury || 0) || 0;
  guild.treasury += amt;
  var lvl = checkGuildLevelUp(guild);
  return { ok: true, goldDay: s.goldDay, goldWeek: s.goldWeek, goldTotal: s.goldTotal, treasury: guild.treasury, guildLevel: guild.level, leveled: lvl.leveled };
}
// Починка статистики донатов. Сначала честный сброс дня и недели по отметкам,
// потом, если донат есть в истории, а в строке участника меньше, поднимаем до истории.
// Опускать ниже истории не надо, а старая цифра прошлого дня уже сброшена отметками.
function repairGuildDonations(guild) {
  if (!guild || !Array.isArray(guild.members)) return { fixed: false };
  var fixed = refreshGuildStats(guild).changed;
  if (!Array.isArray(guild.donations)) return { fixed: fixed };
  for (var i = 0; i < guild.members.length; i += 1) {
    var m = guild.members[i];
    if (!m || typeof m === 'string') continue;
    var s = ensureGuildMemberStats(m);
    var sums = guildDonationSums(guild, m);
    if (s.goldTotal < sums.total) { s.goldTotal = sums.total; fixed = true; }
    if (s.goldDay < sums.day) { s.goldDay = sums.day; fixed = true; }
    if (s.goldWeek < sums.week) { s.goldWeek = sums.week; fixed = true; }
  }
  return { fixed: fixed };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    gameDateOf: gameDateOf,
    gameToday: gameToday,
    gameWeekStartOf: gameWeekStartOf,
    gameWeekStart: gameWeekStart,
    getLevelInfo: getLevelInfo,
    getExpectedPoints: getExpectedPoints,
    getMissingMilestones: getMissingMilestones,
    addExperience: addExperience,
    getTitleBonuses: getTitleBonuses,
    syncTitlesFromMissions: syncTitlesFromMissions,
    getTitleBonusText: getTitleBonusText,
    repairPoints: repairPoints,
    getPointsInfo: getPointsInfo,
    noteLoginDay: noteLoginDay,
    applyBattleResult: applyBattleResult,
    addDropToSave: addDropToSave,
    ensureGuildMemberStats: ensureGuildMemberStats,
    findGuildMember: findGuildMember,
    refreshGuildMemberStats: refreshGuildMemberStats,
    refreshGuildStats: refreshGuildStats,
    checkGuildLevelUp: checkGuildLevelUp,
    addGuildKill: addGuildKill,
    addGuildDonation: addGuildDonation,
    repairGuildDonations: repairGuildDonations
  };
}

// ВОЛАНД - ДВИЖОК БОЯ НА СЕРВЕРЕ - версия 32
// Версия 32: бонусы титулов. Локационный титул +10/+20/+30/+40% DMG только в своей локации обычного PvE, Убийца Титанов +10% DMG по всем боссам, Архимаг +5/+10/+15/+20% урона ульты. Бонусы титулов складываются между собой: ульта по боссу в своей локации на максимуме +40+10+20=+70%. Бонус входит в % DMG героя, поэтому саммоны и DoT его тоже получают. Ветеран VOLAND +10% XP в обычном PvE, складывается с гильдейским XP. Остальная механика без изменений.
// Версия 31, пакет 3: веха десятого уровня больше не дает очко дважды. Сначала прибавляются очки за уровни и веху, потом запас подтягивается до ожидаемого, как в центре progress. Игровой день для инициализации mission_stats и дневного лимита боссов считается по Europe/Lisbon, а не по UTC и не по часовому поясу сервера. Остальная механика без изменений.
// Версия 30: счётчик миссий ult_uses в PvE увеличивается только после успешного каста ульты (res.ok). Нажатие T на КД, без маны или когда бой уже закончился до каста счётчик не двигает. Остальная механика без изменений.
// Версия 29: три фикса одним пакетом. Искривление Времени мага-мужчины циклом только от Q/W/E/R/T: бонус действий +0/+10/+20/+30/+40/+50%, после действия с +50% стаки сбрасываются; I/U/Y цикл не двигают. Шепот Аметиста максимум 3 духа, четвертый не призывается и в масс-PvP лишней атаки не даёт. Ледяное Копьё при попадании, включая щит, вешает -20% защиты не сразу, а на следующий раунд; в массовом боссе эффект личный по владельцу. Остальная механика без изменений.
// Версия 28: массовый босс (mode world-boss) - параллельные соло-бои. Общий только HP босса, босс отвечает ударившему, танк никого не прикрывает, Бастион союзникам у босса урон не режет, стан на босса не проходит. Эффекты на боссе личные по владельцу: DoT тикает только в конце действия владельца, дебаффы и Метка Тени работают и сгорают только на действиях владельца, чужие клики их не тикают и не используют. Поэтому урон, который сервер считает по падению HP босса за действие игрока, пишется этому игроку и его гильдии. AoE по боссу как раньше один раз. PvE, PvP 1 на 1 и масс-PvP без изменений.
// Версия 27: только описания скиллов синхронизированы с heroes v6 и механикой версии 26. Механика, мана и КД не менялись.
// Версия 26: саммоны выбирают цель по правилу танка и не пропадают после смерти цели. Духи, легион, армия, подрывники и Резонанс сначала бьют выбранную цель владельца, если она танк или танков не осталось, после её смерти оставшиеся саммоны переходят на следующего живого танка, потом на остальных врагов. Эффекты начала хода после убийства первой цели продолжаются по следующей. DoT после смерти источника не пропадает: если в этом раунде тика ещё не было, яд, кровотечение, поджог и лава тикают в конце раунда, без дубля с тиком при ходе живого источника.
// Версия 25: Метка Тени командная. +100% урона по отмеченной цели получает вся команда лучника: обычные атаки, скиллы, АОЕ по каждой цели отдельно, саммоны, DoT, истинный урон, контратака, отражение и взрыв Костяного Щита. Бонус считается один раз в центральном уроне до крита и защиты, из effDmg метка убрана, чтобы у самого лучника не было x4. Счёт 4 попаданий, промах без сброса и стрелы Залпа Бездны после метки как раньше.
// Версия 24: бонус HP Аватара Империи и Альфа Хищника отдельным временным пулом поверх настоящего HP. Каст даёт +50% базового макс HP в пул, урон по HP сначала ест пул, потом настоящее HP. Хил лечит настоящее HP и пул не восстанавливает. По истечении остаток пула сгорает, настоящее HP не срезается и бонус не превращается в постоянный хил. Повторный каст пул не стакает и не обновляет остаток, только срок формы.
// Версия 23: щит пассивки Непоколебимая Стена отдельным пулом рядом с обычным щитом: 15% макс HP на 4 раунда, остаток сгорает в конце четвёртого раунда. Обычный щит больше не перезаписывается. Истекающий щит пассивки поглощает первым, обычный за ним, взрыв Костяного Щита по-прежнему при разрушении обычного. Истинный урон оба щита обходит. Пассивка срабатывает один раз за бой при HP ниже 30% и от удара по HP, и от отражения, и когда удар полностью поглотил обычный щит, а HP уже ниже 30%.
// Версия 22: Имперский Бастион в масс-PvP прикрывает союзников: живой воин-мужчина с активным Бастионом даёт каждому союзнику -20% урона от прямых атак и скиллов, несколько Бастионов перемножаются (x0.8, x0.64). Сам владелец как раньше получает -50% и отражает 25%; если Бастион у второго танка, владелец получает и союзное снижение. Саммоны, контратака блока, отражение и истинный урон союзный Бастион не режет. Команды движок берёт из battle.allies и battle.enemies, которые даёт страница.
// Версия 21: Костяной Щит в масс-PvP при разрушении взрывается 300% по всем живым врагам владельца щита, а не только по ударившему. Страница даёт движку обе команды battle.allies и battle.enemies, поэтому взрыв правильно уходит и при контратаке, и при ударе начала хода. Формула прежняя: отражение 300% базового урона владельца, уклонение/парирование/блок/защита/инвиз не спасают, неуязвимость спасает, чужой щит поглощает. Если взрыв разрушил чужой Костяной Щит, тот взрывается в ответ по своей вражеской команде, цепочка конечна: каждый щит взрывается один раз. Взрыв теперь срабатывает и когда щит добило отражение Бастиона или Линка. Без команд в контексте и вне масс-PvP как раньше: только по ударившему.
// Версия 20: Зов Стаи и Буря Стрел в масс-PvP одним кастом через battle.enemies. Зов Стаи: 200% по всем живым врагам в порядке списка, страница даёт танков вперёд; первый попавший получает сразу второй удар 200% и стан 1р, если выжил, остальные только по одному удару. Промахнувшиеся до первого попадания свой удар уже получили, поиск идёт дальше; если попали все мимо, стана и второго удара нет. Инвиз не спасает и не снимается, попадание в щит считается попаданием. Буря Стрел: каждая из 3 стрел залпа выбирает полностью случайного живого врага в момент выстрела, 150% и 25% стана только при попадании; инвиз не спасает и не снимается. Тайминг Бури прежний: залп при касте и дальше в начале хода. Вне масс-PvP оба скилла как раньше по одной цели.
// Версия 19: три скилла масс-PvP одним кастом через battle.enemies. Призрачная Стрела: выбранная цель первой, дальше следующие живые враги, всего до 3 целей, каждой 200% и отдельно 33% стана только при попадании и если цель выжила; инвиз выбранной цели даёт промах по ней, но стрела идёт дальше, инвиз остальных не спасает и не снимается. Лавина: 300% по всем живым врагам, инвиз не спасает, мана/КД/счётчик заклинаний/пассивка один раз. Аватар Империи: волна 200% по всем живым врагам один раз, урон считается до баффа Аватара, инвиз не спасает; неуязвимость, HP и бафф урона как раньше. Вне масс-PvP без списка врагов все три как раньше по одной цели.
// Версия 18: Огненный Шар при крите по основной цели взрывается по остальным врагам из battle.enemies: ещё 150% каждому живому, у каждого своё уклонение/парирование/блок/щит/крит, инвиз в масс-PvP не спасает и не снимается. Поджог земли 20% 2р при крите по всем выжившим, а не только по основной цели. Без крита как раньше: 150% и поджог только по цели. Промах по основной цели взрыва не даёт. Страница масс-PvP список врагов уже даёт с версии 22, её менять не надо. Вне масс-PvP без списка врагов Огненный Шар без изменений.
// Версия 17: Судный День в масс-PvP одним кастом через battle.enemies: первый метеор 200% сразу по всем живым врагам, дальше по одному метеору в начале хода героя, счётчик метеоров один на раунд, а не по числу целей. Четвёртый суперметеор 400% по всем живым и лава 50% 2р по всем выжившим, тик лавы в раунде суперметеора один, без дубля от начала хода. Инвиз не спасает и не снимается, уклонение/парирование/блок/щит у каждого свои, мана/КД/счётчик заклинаний/пассивка один раз за каст. Вне масс-PvP Судный День без изменений: метеоры в конце раунда по одной цели.
// Версия 16: Метеор маг-женщины в масс-PvP одним кастом через battle.enemies: 500% по всем живым врагам, у каждого своё уклонение/парирование/блок/щит, инвиз не спасает и не снимается, мана/КД/счётчик заклинаний/пассивка один раз. Ударная волна в следующем раунде при ходе героя бьёт 300% по всем живым врагам из списка beginFighterTurn, а не только по первому. Аннигиляция мага-мужчины на том же таймере без изменений: взрыв 350% по одной цели после двух раундов. Вне масс-PvP Метеор без изменений.
// Версия 15: Извержение в масс-PvP одним кастом через battle.enemies: взрыв 200% по всем живым врагам, у каждого своё уклонение/парирование/блок/щит, инвиз от взрыва не спасает и не снимается, потом лава 50% 3р по всем выжившим независимо от попадания взрыва. Счётчик заклинаний, мана и КД один раз за каст. Пассивка Сердце Калдеры по описанию бьёт лавой 100% 2р по всем врагам из battle.enemies, если страница их дала, без списка как раньше по одной цели. Вне масс-PvP Извержение и пассивка без изменений.
// Версия 14: Аметистовая Тюрьма в масс-PvP настоящий АОЕ одним кастом через battle.enemies, как Извержение: взрыв 300% сразу по всем живым врагам, у каждого своё уклонение/парирование/блок/щит, стан 1р только попавшим и выжившим. Счётчик заклинаний, мана, КД и пассивка Шепота Аметиста один раз за каст, а не по числу целей. Страница масс-PvP даёт battle.enemies и вызывает executeSkill один раз. Вне масс-PvP Тюрьма без изменений: стан сразу, взрыв в конце раунда.
// Версия 8: добавлены Y Аптечка (1 раз за бой, не в PvP), U Панцирь танкам / Фурия остальным, I личный скилл каждого героя. Тройной Выстрел в масс-PvP бьёт по случайным врагам через battle.enemies, если страница их дала.
// Версия 9: Фурия и Панцирь на 3 раунда (таймер 3, каст-раунд считается). Фурия учитывается во взрыве Аметистовой Тюрьмы, Буре Стрел, Судном Дне и тиках яда/кровотечения. Духи-саммоны без Фурии, как было.
// Версия 10: попадание в щит считается попаданием для Могильного Холода, Тройного Выстрела и Пепельного Покрова. Резонанс Душ без духов не изменён.
// Версия 11: попадание в щит считается попаданием для остальных эффектов: Буря Стрел, Аметистовый Закат, Костяное Копьё, Двойной Выстрел, Ядовитая Лиана, Призрачная Стрела, Ледяное Копьё, Огненный Шар и Зов Стаи. Уклонение, парирование, блок, инвиз и неуязвимость эффекты по-прежнему отменяют. Формула урона, щит, мана и КД не изменены.
// Версия 12: Проклятие Душ только при попадании, кража маны настоящая: с моба +5 всегда, в PvP только сколько есть у врага. Извержение настоящий АОЕ: взрыв по всем врагам, потом лава по всем, невидимый не-цель получает АОЕ и остаётся в инвизе. Альфа Хищник нерф: +50% урона вместо +100%, кровь сразу после каждого попадания 50% базового урона истинным, без ДоТа, включая скиллы с двумя ударами и контратаку. Метка Тени после 4 попаданий атаками или скиллами, промах счёт не сбрасывает, внутри Залпа Бездны оставшиеся стрелы после метки бьют +100%.
// Версия 13: стан разделён по режимам. В PvP 1 на 1, PvE, боссе и боте стан пропускает следующий ход цели и снимается в конце раунда, где ход пропущен. В масс-PvP стан длится остаток текущего раунда: кто уже сходил, ход не теряет, в конце раунда стан уменьшается на 1. Стан 2 в масс-PvP: остаток текущего раунда плюс следующий раунд.
// Парирование только у танков (роль TANK: necro-m, warrior-f, warrior-m), уклонение только у остальных. В стане нет ни парирования, ни уклонения, ни блока.
// Гарантированный крит помнит источник: nextCrit = 'tropy' (пассивка Тропы Зверя) или 'invis' (Шаг в Ничто), надпись в журнале по источнику.
// Действия только буквами: Q обычная атака, W E R скиллы, T ульта, Y Аптечка, U общий бафф, I личный скилл. Цифры не принимаются и не переводятся.
// КД бойца - объект по буквам: cd.Q, cd.W, cd.E, cd.R, cd.T, cd.Y, cd.U, cd.I. getSkillInfo отдает объект {passive, W, E, R, T, Y, U, I}, не массив.
// Формула урона: крит считается ДО защиты. Урон = raw * множитель крита - защита + ранд от -10 до +10, минимум 1. Обычная атака крит 1.5, скилл крит 1.3, без крита 1.0. Бастион режет уже готовый урон после формулы пополам и отражает 25% от значения до Бастиона. Яд и кровотечение - истинный урон, без крита и без защиты, как было.
// Аватар Империи: неуязвим 2 раунда, +50% макс HP и +200% урона на 3 раунда, то есть урон x3. Бонус HP отдельным временным пулом от базового макс HP, остаток сгорает после конца Аватара, повторный каст бонус не стакает.
// Альфа Хищник: 5 раундов, +50% макс HP отдельным временным пулом от базового макс HP и +50% урона. Остаток пула сгорает после конца волка, повторный каст бонус не стакает.
// Время срабатывания различается по словам скилла. Если написано "в конце раунда" или эффект тикает каждый раунд: в обычном бою он бьёт в конце раунда, как написано, а только в масс-PvP слово "в конце раунда" игнорируется и эффект бьёт сразу при ходе героя, дальше в начале его хода. Масс-PvP страница помечает battle.mode = 'mass-pvp'.
// Если написано "в следующем раунде", эффект не бьёт сразу: ударная волна Метеора срабатывает в следующем раунде при ходе героя. Взрыв Аннигиляции после двух раундов при ходе героя. Это во всех боях, через beginFighterTurn.
// Страница перед действием бойца один раз вызывает beginFighterTurn(battle, fighter, enemies), потом executeSkill(battle, attacker, defender, key, skillInfos). Если после beginFighterTurn кто-то умер, скилл уже не кастуют.
// Мана за ход убрана. В конце раунда мана не дается.
// Один мозг боя на сервере. Без window, без document, без localStorage.
// Страницы только показывают и шлют действие. Сервер считает.
// Данные героев и врагов - из assets/js/db/heroes.js и enemies.js, как есть.
// Мана и КД - только из heroes.js, без запасных значений. Если нет в heroes.js - ошибка в лог, а не выдумка.

const ACTION_KEYS = ['Q','W','E','R','T','Y','U','I'];
const SKILL_KEYS = ['W','E','R','T','Y','U','I'];

function rand(a,b){ return Math.floor(Math.random()*(b-a+1))+a; }
function isMassPvp(battle){ return !!(battle && battle.mode==='mass-pvp'); }
function isWorldBoss(battle){ return !!(battle && battle.mode==='world-boss'); }

// Массовый босс: один общий боец босса на всех, но эффекты на нём личные.
// Состояние каждого владельца хранится отдельно и подставляется в поля босса
// только на действие этого владельца и ответ босса ему. Между действиями
// поля босса пустые, поэтому чужой DoT/дебафф не тикает и не помогает чужому.
function isWorldBossFighter(f){ return !!(f && (f.hero==='boss' || f._worldBossStunImmune)); }
function worldBossPair(battle, first, second, list){
  var candidates = [];
  function add(f){ if(f && candidates.indexOf(f)===-1) candidates.push(f); }
  add(first); add(second);
  if(battle){ add(battle.player); add(battle.enemy); }
  if(Array.isArray(list)) list.forEach(add);
  var boss = null;
  var owner = null;
  candidates.forEach(function(f){ if(!boss && isWorldBossFighter(f)) boss = f; });
  candidates.forEach(function(f){ if(!owner && f!==boss && HEROES[f.hero]) owner = f; });
  return (boss && owner) ? {boss:boss, owner:owner, activated:false} : null;
}
function newWorldBossEffectState(owner){
  return {
    owner:owner,
    fearTurns:0, dmgDown:0, defDown:0, defDownPending:0, markTurns:0,
    graveChillTurns:0, lionRoarTurns:0, deathMarkTurns:0,
    poisonTurns:0, poisonPct:0, poisonSource:null, poisonLastTickRound:0,
    bleedTurns:0, bleedPct:0, bleedSource:null, bleedLastTickRound:0,
    burnTurns:0, burnPct:0, lavaTurns:0, lavaPct:0,
    burnList:[], lavaList:[]
  };
}
function worldBossEffectState(boss, owner){
  if(!Array.isArray(boss._worldBossPersonalEffects)) boss._worldBossPersonalEffects = [];
  var list = boss._worldBossPersonalEffects;
  for(var i=0;i<list.length;i++){
    if(list[i] && list[i].owner===owner) return list[i];
  }
  var state = newWorldBossEffectState(owner);
  list.push(state);
  return state;
}
function clearWorldBossEffectFields(boss){
  boss.fearTurns = 0; boss.dmgDown = 0; boss.defDown = 0; boss.defDownPending = 0; boss.markTurns = 0;
  boss.graveChillTurns = 0; boss.lionRoarTurns = 0; boss.deathMarkTurns = 0;
  boss.poisonTurns = 0; boss.poisonPct = 0; boss.poisonSource = null; boss.poisonLastTickRound = 0;
  boss.bleedTurns = 0; boss.bleedPct = 0; boss.bleedSource = null; boss.bleedLastTickRound = 0;
  boss.burnTurns = 0; boss.burnPct = 0; boss.lavaTurns = 0; boss.lavaPct = 0;
  boss.burnList = []; boss.lavaList = [];
  boss.stunTurns = 0; boss.stunSkipped = false;
}
function migrateWorldBossEffects(boss){
  if(boss._worldBossPersonalReady) return;
  boss._worldBossPersonalReady = true;
  boss._worldBossPersonalEffects = [];
  boss._worldBossActiveOwner = null;
  // Старый бой мог начаться до версии 28. DoT раскладываем по источникам,
  // скалярные дебаффы без владельца сбрасываем, чтобы не помогать всем.
  if(boss.poisonTurns>0 && boss.poisonSource && HEROES[boss.poisonSource.hero]){
    var poisonState = worldBossEffectState(boss, boss.poisonSource);
    poisonState.poisonTurns = boss.poisonTurns;
    poisonState.poisonPct = boss.poisonPct;
    poisonState.poisonSource = boss.poisonSource;
    poisonState.poisonLastTickRound = boss.poisonLastTickRound || 0;
  }
  if(boss.bleedTurns>0 && boss.bleedSource && HEROES[boss.bleedSource.hero]){
    var bleedState = worldBossEffectState(boss, boss.bleedSource);
    bleedState.bleedTurns = boss.bleedTurns;
    bleedState.bleedPct = boss.bleedPct;
    bleedState.bleedSource = boss.bleedSource;
    bleedState.bleedLastTickRound = boss.bleedLastTickRound || 0;
  }
  (Array.isArray(boss.burnList) ? boss.burnList : []).forEach(function(entry){
    if(entry && entry.turns>0 && entry.sourceFighter && HEROES[entry.sourceFighter.hero]){
      worldBossEffectState(boss, entry.sourceFighter).burnList.push(entry);
    }
  });
  (Array.isArray(boss.lavaList) ? boss.lavaList : []).forEach(function(entry){
    if(entry && entry.turns>0 && entry.sourceFighter && HEROES[entry.sourceFighter.hero]){
      worldBossEffectState(boss, entry.sourceFighter).lavaList.push(entry);
    }
  });
  clearWorldBossEffectFields(boss);
}
function deactivateWorldBossEffects(boss){
  if(!boss || !boss._worldBossActiveOwner) return;
  var owner = boss._worldBossActiveOwner;
  var state = worldBossEffectState(boss, owner);
  state.fearTurns = boss.fearTurns || 0;
  state.dmgDown = boss.dmgDown || 0;
  state.defDown = boss.defDown || 0;
  state.defDownPending = boss.defDownPending || 0;
  state.markTurns = boss.markTurns || 0;
  state.graveChillTurns = boss.graveChillTurns || 0;
  state.lionRoarTurns = boss.lionRoarTurns || 0;
  state.deathMarkTurns = boss.deathMarkTurns || 0;
  state.poisonTurns = boss.poisonTurns || 0;
  state.poisonPct = boss.poisonPct || 0;
  state.poisonSource = state.poisonTurns>0 ? (boss.poisonSource || owner) : null;
  state.poisonLastTickRound = boss.poisonLastTickRound || 0;
  state.bleedTurns = boss.bleedTurns || 0;
  state.bleedPct = boss.bleedPct || 0;
  state.bleedSource = state.bleedTurns>0 ? (boss.bleedSource || owner) : null;
  state.bleedLastTickRound = boss.bleedLastTickRound || 0;
  state.burnTurns = boss.burnTurns || 0;
  state.burnPct = boss.burnPct || 0;
  state.lavaTurns = boss.lavaTurns || 0;
  state.lavaPct = boss.lavaPct || 0;
  state.burnList = Array.isArray(boss.burnList) ? boss.burnList : [];
  state.lavaList = Array.isArray(boss.lavaList) ? boss.lavaList : [];
  boss._worldBossActiveOwner = null;
  clearWorldBossEffectFields(boss);
}
function activateWorldBossEffects(battle, first, second, list){
  if(!isWorldBoss(battle)) return null;
  var pair = worldBossPair(battle, first, second, list);
  if(!pair) return null;
  migrateWorldBossEffects(pair.boss);
  pair.boss._worldBossStunImmune = true;
  if(pair.boss._worldBossActiveOwner===pair.owner) return pair;
  if(pair.boss._worldBossActiveOwner) deactivateWorldBossEffects(pair.boss);
  var state = worldBossEffectState(pair.boss, pair.owner);
  pair.boss.fearTurns = state.fearTurns || 0;
  pair.boss.dmgDown = state.dmgDown || 0;
  pair.boss.defDown = state.defDown || 0;
  pair.boss.defDownPending = state.defDownPending || 0;
  pair.boss.markTurns = state.markTurns || 0;
  pair.boss.graveChillTurns = state.graveChillTurns || 0;
  pair.boss.lionRoarTurns = state.lionRoarTurns || 0;
  pair.boss.deathMarkTurns = state.deathMarkTurns || 0;
  pair.boss.poisonTurns = state.poisonTurns || 0;
  pair.boss.poisonPct = state.poisonPct || 0;
  pair.boss.poisonSource = state.poisonTurns>0 ? (state.poisonSource || pair.owner) : null;
  pair.boss.poisonLastTickRound = state.poisonLastTickRound || 0;
  pair.boss.bleedTurns = state.bleedTurns || 0;
  pair.boss.bleedPct = state.bleedPct || 0;
  pair.boss.bleedSource = state.bleedTurns>0 ? (state.bleedSource || pair.owner) : null;
  pair.boss.bleedLastTickRound = state.bleedLastTickRound || 0;
  pair.boss.burnTurns = state.burnTurns || 0;
  pair.boss.burnPct = state.burnPct || 0;
  pair.boss.lavaTurns = state.lavaTurns || 0;
  pair.boss.lavaPct = state.lavaPct || 0;
  pair.boss.burnList = state.burnList || [];
  pair.boss.lavaList = state.lavaList || [];
  pair.boss.stunTurns = 0;
  pair.boss.stunSkipped = false;
  pair.boss._worldBossActiveOwner = pair.owner;
  pair.activated = true;
  return pair;
}
function clearWorldBossEffectsForOwner(boss, owner){
  if(!boss || !Array.isArray(boss._worldBossPersonalEffects)) return;
  boss._worldBossPersonalEffects = boss._worldBossPersonalEffects.filter(function(state){
    return state && state.owner!==owner;
  });
}

const HEROES = {
'necro-f': {
  n:'AMETHYST', role:'MAGE - Necro - Female',
  img:'./assets/heroes/necro-f.webp',
  st:{HP:1000,DEF:100,DMG:240,MANA:280,CRIT:15,PARRY:0,DODGE:12},
  sk:[
    ['Шепот Аметиста','PASSIVE',['./assets/heroes/icon_shepot_ametista.jpg'],'🔮','Каждое 2-е заклинание призывает аметистового духа до конца боя, максимум 3 духа. Дух бьёт на 200% урона заклинателя.','Дух: 200% урона - Макс духов: 3'],
    ['Проклятие Душ','W',['./assets/heroes/icon_proklyatie_dush.jpg'],'💜','Луч света наносит 200% урона + крадет 5 маны у врага и накладывает Страх Душ: -20% урона врага на 2 раунда.','КД: 3 раундов - Мана: 10 - -20% урона врага 2р'],
    ['Аметистовая Тюрьма','E',['./assets/heroes/icon_ametistovaya_tyurma.jpg'],'👻','В PvP клетка сразу взрывается на 300% по всем врагам, попавшие и выжившие оглушаются на 1 раунд. В PvE враг в клетке на 1 раунд, взрыв 300% в конце раунда.','КД: 10 раундов - Мана: 15 - Взрыв 300% АОЕ + стан попавшим'],
    ['Похищение Жизни','R',['./assets/heroes/icon_pokhishchenie_zhizni.jpg'],'💀','Связь с врагом на 4 раунда: 30% урона, который ты получаешь, отражается во врага, и 30% урона врага хилит тебя.','КД: 18 раундов - Мана: 30 - Отражение 30% - Хил 30% полученного урона'],
    ['Аметистовый Закат','T',['./assets/heroes/icon_ametistovyy_zakat.jpg'],'🌌','ULTIMATE: 5 аметистовых душ бьют выбранного врага, каждая наносит 200% урона. Если хотя бы одна попала и враг выжил, он оглушается на 1 раунд.','КД: 25 раундов - Мана: 100 - Урон: до 1000% + стан 1 раунд'],
    ['Аптечка','Y',['./assets/heroes/icon_aptechka.webp'],'✚','Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.','КД: 0 раундов - Мана: 0 - +30% HP и маны, 1 раз за бой, не в PvP'],
    ['Фурия','U',['./assets/heroes/icon_furia.webp'],'🔥','+30% урона на 3 раунда.','КД: 8 раундов - Мана: 20 - +30% DMG 3р'],
    ['Резонанс Душ','I',['./assets/heroes/icon_rezonans_dush.webp'],'👻','Все духи сразу атакуют, каждый наносит 150% урона. Духи не пропадают.','КД: 6 раундов - Мана: 20 - Духи бьют сразу 150%']
  ]
},
'necro-m': {
  n:'GRAVELORD', role:'TANK - Necro - Male',
  img:'./assets/heroes/necro-m.webp',
  st:{HP:1150,DEF:110,DMG:200,MANA:260,CRIT:10,PARRY:8,DODGE:0},
  sk:[
    ['Костяной Легион','PASSIVE',['./assets/heroes/icon_kostyanoy_legion.jpg'],'🦴','Каждый раунд призывается по 1 скелету помощнику (макс 3). Скелеты наследуют 100% твоего урона. Скелеты игнорируют 25% защиты противника. Скелеты бессмертны и воюют до конца боя.','Скелет 100% урона - Игнор 25% защиты - Макс скелетов: 3'],
    ['Костяное Копьё','W',['./assets/heroes/icon_kostyanoe_kopye.jpg'],'☠','Бросает кость, наносит 150% урона. При попадании накладывает Уязвимость Костей: +25% урона от саммонов на 2 раунда.','КД: 4 раунда - Мана: 15 - +25% урона от саммонов'],
    ['Костяной Щит','E',['./assets/heroes/icon_kostyanoy_shchit.jpg'],'🛡','Призывает щит из костей: 20% макс HP. При разрушении взрывается, нанося +300% урона всем врагам.','КД: 10 раундов - Мана: 30 - Щит: 20% HP - Взрыв 300% АОЕ'],
    ['Поднять Мёртвых','R',['./assets/heroes/icon_podnyat_mertvykh.jpg'],'👥','Воскрешает 2 скелетов подрывников. В PvP первый сразу взрывается на 200% по выбранной цели, второй в начале твоего следующего хода на 300% по цели. В PvE взрывы в конце 1-го и 2-го раундов.','КД: 18 раундов - Мана: 30 - 200% сразу + 300% следующим ходом'],
    ['Армия Погибели','T',['./assets/heroes/icon_armiya_pogibeli.jpg'],'💀','ULTIMATE: Призывает 5 скелетов на 3 раунда. Каждый скелет имеет 100% урона призывателя. Скелеты игнорируют 25% защиты противника.','КД: 25 раундов - Мана: 100 - 5 скелетов 3р - Игнор 25% защиты'],
    ['Аптечка','Y',['./assets/heroes/icon_aptechka.webp'],'✚','Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.','КД: 0 раундов - Мана: 0 - +30% HP и маны, 1 раз за бой, не в PvP'],
    ['Панцирь','U',['./assets/heroes/icon_pantsiri.webp'],'🛡','+30% защиты на 3 раунда.','КД: 8 раундов - Мана: 20 - +30% DEF 3р'],
    ['Могильный Холод','I',['./assets/heroes/icon_mogilinyi_holod.webp'],'❄','150% урона и -15% урона врага на 3 раунда.','КД: 6 раундов - Мана: 20 - Урон 150% - -15% DMG врага 3р']
  ]
},
'archer-f': {
  n:'WILD PATH', role:'RANGER - Archer - Female',
  img:'./assets/heroes/archer-f.webp',
  st:{HP:980,DEF:90,DMG:210,MANA:200,CRIT:25,PARRY:0,DODGE:20},
  sk:[
    ['Тропы Зверя','PASSIVE',['./assets/heroes/icon_tropy_zverya.jpg'],'🐾','При уклонении следующий попавший удар 100% критический.','КД: - - Мана: 0'],
    ['Двойной Выстрел','W',['./assets/heroes/icon_dvoynoy_vystrel.jpg'],'🎯','Выстреливает 2 стрелы по 200% урона каждая. Если обе попали в одну цель - кровотечение 25% урона игнорируя защиту на 2 раунда.','КД: 3 раунда - Мана: 5 - Урон: 400% + дот истинный 2р'],
    ['Ядовитая Лиана','E',['./assets/heroes/icon_yadovitaya_liana.jpg'],'🌿','Бросает лиану во врага, нанося 200% урона. При попадании враг оглушается на 1 раунд и отравляется на 3 раунда: яд 25% истинного урона за раунд.','КД: 10 раундов - Мана: 15 - Урон 200% + стан 1р + яд 25% истинный 3р'],
    ['Глаз Ястреба','R',['./assets/heroes/icon_glaz_yastreba.jpg'],'🦅','На 4 раунда видит всех врагов в радиусе (даже в инвизе) и получает +25% крит шанс. Атаки игнорируют 20% брони.','КД: 20 раундов - Мана: 20 - Крит +25% - Игнор 20% брони - Видит инвиз'],
    ['Буря Стрел','T',['./assets/heroes/icon_burya_strel.jpg'],'🌪','ULTIMATE: Прыжок в воздух, 9 стрел за 3 раунда по области. Каждая 150% урона + 25% шанс стана на 1 раунд.','КД: 25 раундов - Мана: 30 - Урон: до 1350% + стан'],
    ['Аптечка','Y',['./assets/heroes/icon_aptechka.webp'],'✚','Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.','КД: 0 раундов - Мана: 0 - +30% HP и маны, 1 раз за бой, не в PvP'],
    ['Фурия','U',['./assets/heroes/icon_furia.webp'],'🔥','+30% урона на 3 раунда.','КД: 8 раундов - Мана: 20 - +30% DMG 3р'],
    ['Тройной Выстрел','I',['./assets/heroes/icon_troynoy_vystrel.webp'],'🎯','3 стрелы по 150% урона в случайных врагов. Если 2+ попали в одну цель - кровотечение 30% истинного урона на 2 раунда.','КД: 6 раундов - Мана: 20 - 3x150% случайно + кровь 30% 2р']
  ]
},
'archer-m': {
  n:'DARK RANGER', role:'RANGER - Archer - Male',
  img:'./assets/heroes/archer-m.webp',
  st:{HP:1020,DEF:95,DMG:230,MANA:210,CRIT:20,PARRY:0,DODGE:18},
  sk:[
    ['Метка Тени','PASSIVE',['./assets/heroes/icon_metka_teni.jpg'],'👁','После 4 попаданий атаками или скиллами накладывает Метку Тени на 2 раунда. Промах счёт не сбрасывает. Вся твоя команда наносит отмеченной цели +100% урона, включая саммонов и DoT. Твоё убийство отмеченной цели восстанавливает 15 маны.','КД: - - Мана: 0 - 4 попадания - +100% 2 раунда'],
    ['Беглый выстрел','W',['./assets/heroes/icon_begliy_vistrel.jpg'],'🏹','Стреляет по ближайшему врагу, нанося 200% урона.','КД: 3 раунда - Мана: 5 - Урон: 200%'],
    ['Шаг в Ничто','E',['./assets/heroes/icon_shag_v_nichto.jpg'],'🌑','Становится невидимым на 3 раунда. Следующая попавшая атака критует гарантированно и снимает эффект инвиза.','КД: 20 раундов - Мана: 25'],
    ['Призрачная Стрела','R',['./assets/heroes/icon_prizrachnaya_strela.jpg'],'💫','Выпускает стрелу, проходящую сквозь врагов. Наносит 200% урона и оглушает на 1 раунд с вероятностью 33%. Пронзает до 3 целей.','КД: 5 раундов - Мана: 20 - Урон: 200% + стан 33%'],
    ['Залп Бездны','T',['./assets/heroes/icon_zalp_bezdny.jpg'],'🌌','ULTIMATE: Выпускает 7 стрел. Каждая стрела наносит 200% урона одному противнику. Если цель одна - весь урон попадает в нее 1400% урона.','КД: 25 раундов - Мана: 40 - Урон: 1400% (7x200%)'],
    ['Аптечка','Y',['./assets/heroes/icon_aptechka.webp'],'✚','Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.','КД: 0 раундов - Мана: 0 - +30% HP и маны, 1 раз за бой, не в PvP'],
    ['Фурия','U',['./assets/heroes/icon_furia.webp'],'🔥','+30% урона на 3 раунда.','КД: 8 раундов - Мана: 20 - +30% DMG 3р'],
    ['Метка Смерти','I',['./assets/heroes/icon_metka_teni.webp'],'☠','Метка на 3 раунда: цель получает +30% урона от твоих атак.','КД: 8 раундов - Мана: 15 - +30% урона по цели 3р']
  ]
},
'mage-m': {
  n:'AZURE SAGE', role:'MAGE - Archmage - Male',
  img:'./assets/heroes/mage-m.webp',
  st:{HP:900,DEF:80,DMG:260,MANA:320,CRIT:18,PARRY:0,DODGE:10},
  sk:[
    ['Искривление Времени','PASSIVE',['./assets/heroes/icon_iskrivlenie_vremeni.jpg'],'⏳','Действия Q/W/E/R/T продвигают цикл Искривления: бонус к урону +0%, +10%, +20%, +30%, +40%, +50%, после действия с +50% цикл сбрасывается. I, U и Y цикл не продвигают.','Цикл Q/W/E/R/T: +0% до +50%, потом сброс'],
    ['Ледяное Копьё','W',['./assets/heroes/icon_ledyanoe_kopye.jpg'],'❄','Бросает ледяное копьё во врага, нанося 250% урона. При попадании защита врага -20% в следующем раунде.','КД: 3 раундов - Мана: 10 - Урон 250% - Защита -20% в следующем раунде'],
    ['Сфера Бури','E',['./assets/heroes/icon_sfera_buri.jpg'],'⚡','Создаёт сферу, которая 3 раунда бьёт молнией одного врага на 160% урона каждый раунд. В PvP первый удар сразу при касте.','КД: 10 раундов - Мана: 20 - 3 удара по 160% по одной цели'],
    ['Лавина','R',['./assets/heroes/icon_lavina.jpg'],'🏔','Вызывает лавину, которая наносит всем врагам 300% урона.','КД: 15 раундов - Мана: 30 - Урон 300% всем врагам'],
    ['Аннигиляция Времени','T',['./assets/heroes/icon_annigilyatsiya_vremeni.jpg'],'🌌','ULTIMATE: Выбранный враг оглушается на 2 раунда. Через 2 раунда в начале твоего хода взрыв на 350% урона по одному врагу.','КД: 25 раундов - Мана: 50 - Стан одной цели 2р + взрыв 350%'],
    ['Аптечка','Y',['./assets/heroes/icon_aptechka.webp'],'✚','Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.','КД: 0 раундов - Мана: 0 - +30% HP и маны, 1 раз за бой, не в PvP'],
    ['Фурия','U',['./assets/heroes/icon_furia.webp'],'🔥','+30% урона на 3 раунда.','КД: 8 раундов - Мана: 20 - +30% DMG 3р'],
    ['Временная Петля','I',['./assets/heroes/icon_vremennaya_petlya.webp'],'⏳','Сразу уменьшает оставшийся КД скиллов W, E, R и U на 3 раунда и даёт +20% макс маны. Ульта T и этот скилл I не затрагиваются.','КД: 20 раундов - Мана: 0 - -3 КД W/E/R/U - +20% макс маны']
  ]
},
'mage-f': {
  n:'VOLCANIC', role:'MAGE - Archmage - Female',
  img:'./assets/heroes/mage-f.webp',
  st:{HP:950,DEF:85,DMG:250,MANA:300,CRIT:22,PARRY:0,DODGE:11},
  sk:[
    ['Сердце Кальдеры','PASSIVE',['./assets/heroes/icon_serdtse_kaldery.jpg'],'🌋','Каждое 4 заклинание поджигает землю на 2 раунда нанося 100% урона всем врагам.','Каждое 4-е заклинание - Лава 100% 2р по всем врагам'],
    ['Огненный Шар','W',['./assets/heroes/icon_ognennyy_shar.jpg'],'🔥','Огненный шар наносит выбранной цели 150% урона и поджог 20% на 2 раунда. При крите остальные враги тоже получают 150% урона, а все враги вместо поджога получают лаву 20% на 2 раунда.','КД: 4 раунда - Мана: 15 - Урон: 150% + 20% дот'],
    ['Извержение','E',['./assets/heroes/icon_izverzhenie.jpg'],'💥','Взрыв под ногами, отбрасывает всех врагов и наносит 200% урона. Оставляет лаву на 3 раунда: 50% урона за раунд всем врагам.','КД: 12 раундов - Мана: 25 - Урон 200% АОЕ + дот'],
    ['Метеор','R',['./assets/heroes/icon_meteor.jpg'],'☄','Падает метеор нанося 500% урона всем врагам. В следующем раунде ударная волна наносит еще 300% урона всем врагам.','КД: 20 раундов - Мана: 50 - Урон 500% + 300% АОЕ'],
    ['Судный День','T',['./assets/heroes/icon_sudnyy_den.jpg'],'🌋','ULTIMATE: 4 метеора за 4 раунда по всем врагам: первые 3 по 200% урона, последний суперметеор 400% + поджог земли 50% урона на 2 раунда выжившим.','КД: 25 раундов - Мана: 100 - Урон: 1000% АОЕ + дот'],
    ['Аптечка','Y',['./assets/heroes/icon_aptechka.webp'],'✚','Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.','КД: 0 раундов - Мана: 0 - +30% HP и маны, 1 раз за бой, не в PvP'],
    ['Фурия','U',['./assets/heroes/icon_furia.webp'],'🔥','+30% урона на 3 раунда.','КД: 8 раундов - Мана: 20 - +30% DMG 3р'],
    ['Пепельный Покров','I',['./assets/heroes/icon_pepelinyi_pokrov.webp'],'🌋','На 3 раунда: каждый враг, ударивший тебя, сразу получает 25% твоего урона истинным уроном.','КД: 12 раундов - Мана: 25 - Истинный урон 25% атакующему 3р']
  ]
},
'warrior-f': {
  n:'IRON VOW', role:'SHIELD TANK - Warrior - Female',
  img:'./assets/heroes/warrior-f.webp',
  st:{HP:1500,DEF:160,DMG:175,MANA:180,CRIT:12,PARRY:12,DODGE:0},
  sk:[
    ['Клятва Стаи','PASSIVE',['./assets/heroes/icon_klyatva_stai.jpg'],'🐺','При HP меньше 30% урон +50% и +30% лайфстил от нанесенного урона.','КД: - - Мана: 0'],
    ['Рассекающий Волк','W',['./assets/heroes/icon_rassekayushchiy_volk.jpg'],'🗡','2 удара мечом по 200% урона каждый.','КД: 3 раунда - Мана: 5 - Урон: 400%'],
    ['Щит Волчьего Вожака','E',['./assets/heroes/icon_shchit_volchego_vozhaka.jpg'],'🛡','Поднимает щит с волком на 4 раунда, блокирует урон с вероятностью 50%. Успешный блок дает контратаку на 350% урона.','КД: 15 раундов - Мана: 20 - Блок: 50%'],
    ['Зов Стаи','R',['./assets/heroes/icon_zov_stai.jpg'],'🐾','Волки бьют всех врагов на 200% урона. Первый попавший враг получает второй удар 200% и, если выжил, оглушается на 1 раунд.','КД: 15 раундов - Мана: 20 - Волки: 200% АОЕ + стан'],
    ['Альфа Хищник','T',['./assets/heroes/icon_alfa_khishchnik.jpg'],'🌕','ULTIMATE: Превращается в волка на 5 раундов: +50% макс HP, +50% урона. Сам каст не наносит урона и крови. Каждое попадание во время волка сразу наносит кровотечение 50% базового урона истинным уроном.','КД: 20 раундов - Мана: 20 - +50% HP +50% урона + кровь 50% базового от каждого попадания, без урона на касте'],
    ['Аптечка','Y',['./assets/heroes/icon_aptechka.webp'],'✚','Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.','КД: 0 раундов - Мана: 0 - +30% HP и маны, 1 раз за бой, не в PvP'],
    ['Панцирь','U',['./assets/heroes/icon_pantsiri.webp'],'🛡','+30% защиты на 3 раунда.','КД: 8 раундов - Мана: 20 - +30% DEF 3р'],
    ['Волчий Рывок','I',['./assets/heroes/icon_volchiy_ryvok.webp'],'🐺','200% урона и +20% шанс парирования на 2 раунда.','КД: 6 раундов - Мана: 10 - Урон 200% - +20% парирование 2р']
  ]
},
'warrior-m': {
  n:'LION WARDEN', role:'SHIELD TANK - Warrior - Male',
  img:'./assets/heroes/warrior-m.webp',
  st:{HP:1600,DEF:180,DMG:180,MANA:220,CRIT:8,PARRY:12,DODGE:0},
  sk:[
    ['Непоколебимая Стена','PASSIVE',['./assets/heroes/icon_nepokolebimaya_stena.jpg'],'🦁','За каждые 5% потерянного HP получает +3% защиты (до 30%). При HP меньше 30% получает щит 15% макс HP на 4 раунда (1 раз за бой).','КД: - - Мана: 0 - Бонус защиты: до 30% - Щит: 15%'],
    ['Удар Льва','W',['./assets/heroes/icon_udar_lva.jpg'],'⚔','Мощный удар щитом наносит 200% урона. При попадании оглушение на 1 раунд.','КД: 8 раундов - Мана: 10 - Стан: 1 раунд - Урон 200%'],
    ['Имперский Бастион','E',['./assets/heroes/icon_imperskiy_bastion.jpg'],'🛡','Поднимает щит на 3 раунда, блокирует 50% урона и отражает 25% урона обратно. Союзники за спиной -20% урона.','КД: 15 раундов - Мана: 30 - Блок: 50% - Отражение 25%'],
    ['Рассекающий удар','R',['./assets/heroes/icon_rassekayushchiy_udar.jpg'],'📯','Удар мечом 200% урона по ближайшему противнику.','КД: 3 раунда - Мана: 5 - Урон 200%'],
    ['Аватар Империи','T',['./assets/heroes/icon_avatar_imperii.jpg'],'👑','ULTIMATE: Неуязвим на 2 раунда, +50% макс HP, +200% урона на 3 раунда. Все враги на поле боя получают 200% урона единожды.','КД: 35 раундов - Мана: 50 - Урон: +200% - HP: +50%'],
    ['Аптечка','Y',['./assets/heroes/icon_aptechka.webp'],'✚','Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.','КД: 0 раундов - Мана: 0 - +30% HP и маны, 1 раз за бой, не в PvP'],
    ['Панцирь','U',['./assets/heroes/icon_pantsiri.webp'],'🛡','+30% защиты на 3 раунда.','КД: 8 раундов - Мана: 20 - +30% DEF 3р'],
    ['Рык Льва','I',['./assets/heroes/icon_ryk_liva.webp'],'🦁','150% урона и -15% урона врага на 3 раунда.','КД: 7 раундов - Мана: 15 - Урон 150% - -15% DMG врага 3р']
  ]
}
};

const ENEMIES = {
1: [
   {stage:1, name:'ПЕСЧАНАЯ МЫШ', eng:'Sand Gerbil', icon:'🐭', img:'./assets/enemies/sand-gerbil.jpg', hp:4000, def:100, dmg:150, gold:5, xp:80, drops:[{id:'quartz',chance:0.10},{id:'fang',chance:0.05},{id:'essence',chance:0.05}]},
   {stage:2, name:'ПУСТЫННЫЙ СКОРПИОН', eng:'Desert Scorpion', icon:'🦂', img:'./assets/enemies/desert-scorpion.jpg', hp:3000, def:200, dmg:150, gold:7, xp:150, drops:[{id:'quartz',chance:0.10},{id:'fang',chance:0.05},{id:'essence',chance:0.05}]},
   {stage:3, name:'ЗМЕЯ ТРЕЩЕТКА', eng:'Rattlesnake', icon:'🐍', img:'./assets/enemies/rattlesnake.jpg', hp:4000, def:150, dmg:200, gold:10, xp:250, drops:[{id:'quartz',chance:0.10},{id:'fang',chance:0.05},{id:'essence',chance:0.05}]},
   {stage:4, name:'ТИТАН ДЮН', eng:'Dune Tyrant - BOSS', icon:'👹', img:'./assets/enemies/dune-tyrant.jpg', hp:6000, def:200, dmg:250, boss:true, gold:30, xp:800, drops:[{id:'quartz',chance:0.20},{id:'fang',chance:0.10},{id:'essence',chance:0.10}]},
 ],
2: [
   {stage:1, name:'ЛЕСНОЙ ПРИЗРАК', eng:'Forest Wraith', icon:'👻', img:'./assets/enemies/forest-wraith.webp', hp:5000, def:150, dmg:250, gold:8, xp:120, drops:[{id:'wood',chance:0.10},{id:'fang',chance:0.05},{id:'essence',chance:0.05}]},
   {stage:2, name:'ТЕНЕВОЙ ВОЛК', eng:'Shadow Wolf', icon:'🐺', img:'./assets/enemies/shadow-wolf.webp', hp:5000, def:150, dmg:300, gold:10, xp:200, drops:[{id:'wood',chance:0.10},{id:'fang',chance:0.05},{id:'essence',chance:0.05}]},
   {stage:3, name:'МШИСТЫЙ ГОЛЕМ', eng:'Moss Golem', icon:'🪨', img:'./assets/enemies/moss-golem.webp', hp:7000, def:300, dmg:250, gold:13, xp:320, drops:[{id:'wood',chance:0.10},{id:'fang',chance:0.05},{id:'essence',chance:0.05}]},
   {stage:4, name:'ШИПОВАЯ ДРИАДА', eng:'Thorn Dryad - BOSS', icon:'🌹', img:'./assets/enemies/thorn-dryad.webp', hp:10000, def:350, dmg:300, boss:true, gold:35, xp:1000, drops:[{id:'wood',chance:0.20},{id:'fang',chance:0.10},{id:'essence',chance:0.10}]},
 ],
3: [
   {stage:1, name:'ЛЕДЯНОЙ ПРИЗРАК', eng:'Ice Wraith', icon:'👻', img:'./assets/enemies/ice-wraith.webp', hp:7000, def:200, dmg:250, gold:10, xp:180, drops:[{id:'diamond',chance:0.10},{id:'fang',chance:0.05},{id:'essence',chance:0.05}]},
   {stage:2, name:'МОРОЗНЫЙ КЛЫК', eng:'Frostfang Wolf', icon:'🐺', img:'./assets/enemies/frostfang-wolf.webp', hp:7000, def:200, dmg:350, gold:12, xp:280, drops:[{id:'diamond',chance:0.10},{id:'fang',chance:0.05},{id:'essence',chance:0.05}]},
   {stage:3, name:'ЛЕДЯНОЙ ТРОЛЛЬ', eng:'Frost Troll', icon:'🧌', img:'./assets/enemies/frost-troll.webp', hp:10000, def:300, dmg:300, gold:15, xp:400, drops:[{id:'diamond',chance:0.10},{id:'fang',chance:0.05},{id:'essence',chance:0.05}]},
   {stage:4, name:'МОРОЗНЫЙ ПАУК', eng:'Frost Spider - BOSS', icon:'🕷', img:'./assets/enemies/frost-spider.webp', hp:13000, def:400, dmg:400, boss:true, gold:40, xp:1200, drops:[{id:'diamond',chance:0.20},{id:'fang',chance:0.10},{id:'essence',chance:0.10}]},
 ],
4: [
   {stage:1, name:'ЧУДИЩЕ БОЛОТНОЕ', eng:'Toxic Toad', icon:'🐸', img:'./assets/enemies/toxic-toad.webp', hp:9000, def:250, dmg:250, gold:15, xp:250, drops:[{id:'water',chance:0.10},{id:'fang',chance:0.05},{id:'essence',chance:0.05}]},
   {stage:2, name:'БОЛОТНЫЙ ЖУК', eng:'Swamp Hag', icon:'🪲', img:'./assets/enemies/swamp-hag.webp', hp:8000, def:200, dmg:350, gold:18, xp:350, drops:[{id:'water',chance:0.10},{id:'fang',chance:0.05},{id:'essence',chance:0.05}]},
   {stage:3, name:'ЛОЗЯНОЙ УЖАС', eng:'Vine Horror', icon:'🌿', img:'./assets/enemies/vine-horror.webp', hp:10000, def:400, dmg:250, gold:22, xp:500, drops:[{id:'water',chance:0.10},{id:'fang',chance:0.05},{id:'essence',chance:0.05}]},
   {stage:4, name:'ТОКСИЧНАЯ ЖАБА', eng:'Mire Crawler - BOSS', icon:'🐸', img:'./assets/enemies/mire-crawler.webp', hp:15000, def:450, dmg:450, boss:true, gold:50, xp:1500, drops:[{id:'water',chance:0.20},{id:'fang',chance:0.10},{id:'essence',chance:0.10}]},
 ],
5: [
   {stage:1, name:'УГОЛЬНЫЙ БЕС', eng:'Ember Imp', icon:'🔥', img:'./assets/enemies/ember-imp.webp', hp:9000, def:300, dmg:400, gold:18, xp:350, drops:[{id:'stone',chance:0.10},{id:'fang',chance:0.05},{id:'essence',chance:0.05}]},
   {stage:2, name:'МАГМОВАЯ САЛАМАНДРА', eng:'Magma Salamander', icon:'🦎', img:'./assets/enemies/magma-salamander.webp', hp:10000, def:400, dmg:450, gold:22, xp:450, drops:[{id:'stone',chance:0.10},{id:'fang',chance:0.05},{id:'essence',chance:0.05}]},
   {stage:3, name:'ОБСИДИАНОВАЯ ГОРГУЛЯ', eng:'Obsidian Gargoyle', icon:'🗿', img:'./assets/enemies/obsidian-gargoyle.webp', hp:11000, def:300, dmg:500, gold:28, xp:650, drops:[{id:'stone',chance:0.10},{id:'fang',chance:0.05},{id:'essence',chance:0.05}]},
   {stage:4, name:'ОГНЕННЫЙ ТРОЛЛЬ', eng:'Fire Troll - BOSS', icon:'🧌', img:'./assets/enemies/fire-troll.webp', hp:20000, def:500, dmg:500, boss:true, gold:60, xp:1800, drops:[{id:'stone',chance:0.20},{id:'fang',chance:0.10},{id:'essence',chance:0.10}]},
 ],
6: [
   {stage:1, name:'СКЕЛЕТ-ЛЕГИОНЕР', eng:'Skeleton Legionnaire', icon:'💀', img:'./assets/enemies/skeleton-legionnaire.webp', hp:10000, def:400, dmg:350, gold:22, xp:450, drops:[{id:'bone',chance:0.10},{id:'fang',chance:0.05},{id:'essence',chance:0.05}]},
   {stage:2, name:'ПРИВИДЕНИЕ РУИН', eng:'Ruin Specter', icon:'👻', img:'./assets/enemies/ruin-specter.webp', hp:9000, def:350, dmg:500, gold:28, xp:600, drops:[{id:'bone',chance:0.10},{id:'fang',chance:0.05},{id:'essence',chance:0.05}]},
   {stage:3, name:'КАМЕННАЯ ГОРГУЛЯ', eng:'Stone Gargoyle', icon:'🗿', img:'./assets/enemies/stone-gargoyle.webp', hp:15000, def:350, dmg:550, gold:35, xp:850, drops:[{id:'bone',chance:0.10},{id:'fang',chance:0.05},{id:'essence',chance:0.05}]},
   {stage:4, name:'ПАДШИЙ ПАЛАДИН', eng:'Fallen Paladin - BOSS', icon:'⚔', img:'./assets/enemies/fallen-paladin.webp', hp:23000, def:600, dmg:550, boss:true, gold:75, xp:2200, drops:[{id:'bone',chance:0.20},{id:'fang',chance:0.10},{id:'essence',chance:0.10}]},
 ],
};

const STAMINA_COSTS = {
  1: {1:1, 2:2, 3:3, 4:5},
  2: {1:2, 2:3, 3:4, 4:10},
  3: {1:3, 2:4, 3:5, 4:15},
  4: {1:4, 2:5, 3:6, 4:20},
  5: {1:5, 2:6, 3:7, 4:25},
  6: {1:6, 2:7, 3:8, 4:30}
};
const HP_REGEN_MS = 6*1000;
const MANA_REGEN_MS = 20*1000;
const STAMINA_REGEN_MS = 90*1000;
const BOSS_DAILY_LIMIT = 10;

function applySoftCap(value, soft, hard){
  if(value <= soft) return value;
  var over = value - soft;
  var eff = soft + over/2;
  return Math.min(hard, eff);
}
function getLevelInfo(totalXp){
  var xp = parseInt(totalXp)||0;
  if(xp<0) xp=0;
  var lvl=1, accumulated=0, need=1000;
  while(true){
    need = (2*lvl-1)*1000;
    if(xp < accumulated+need) break;
    accumulated += need;
    lvl++;
    if(lvl>100) break;
  }
  var cur = xp - accumulated;
  if(cur<0) cur=0;
  var pct = need>0 ? Math.floor(cur/need*100) : 0;
  if(pct>100) pct=100;
  return {lvl:lvl, cur:cur, need:need, pct:pct, total:xp, nextNeed:need-cur, accumulated:accumulated};
}
function getAllocMap(save){
  if(!save) return {HP:0,DEF:0,DMG:0,MANA:0,CRIT:0,DODGE:0,PARRY:0};
  var src = save.stat_alloc || {};
  return {
    HP: parseInt(src.HP||0)||0,
    DEF: parseInt(src.DEF||0)||0,
    DMG: parseInt(src.DMG||0)||0,
    MANA: parseInt(src.MANA||0)||0,
    CRIT: parseInt(src.CRIT||0)||0,
    DODGE: parseInt(src.DODGE||0)||0,
    PARRY: parseInt(src.PARRY||0)||0
  };
}
function getGuildBonusFromUpgrades(upgrades){
  var u = upgrades || {};
  return {
    HP:(u.hp||0)*50, DMG:(u.power||0)*10, DEF:(u.def||0)*10, CRIT:(u.crit||0)*1,
    STAM:(u.stam||0)*10, TREASURY:(u.treasury||0)*10, XP:(u.xp||0)*5, LOOT:(u.loot||0)*1,
    GOLD_MOBS:(u.loot||0)*10, REGEN:(u.regen||0)*5, DISCOUNT:(u.discount||0)*5, CRAFT:(u.craft||0)*5
  };
}
function getGuildBonus(guild){
  if(!guild) return {HP:0,DEF:0,DMG:0,MANA:0,CRIT:0,DODGE:0,PARRY:0,STAM:0,XP:0,LOOT:0,GOLD_MOBS:0,REGEN:0};
  var u = guild.upgrades || {};
  return getGuildBonusFromUpgrades(u);
}
function calcStats(save, heroId, heroData, items, guild){
  var baseSrc = heroData.st;
  var base = {
    HP: baseSrc.HP, DEF: baseSrc.DEF, DMG: baseSrc.DMG,
    MANA: baseSrc.MANA, CRIT: baseSrc.CRIT,
    DODGE: baseSrc.DODGE||0, PARRY: baseSrc.PARRY||0
  };
  var totalXp = 0;
  try{ totalXp = parseInt(save.xp||0)||0; }catch(e){}
  var lvlInfo = getLevelInfo(totalXp);
  var lvl = lvlInfo.lvl;
  var auto = {HP:0,DEF:0,DMG:0,MANA:0,CRIT:0,DODGE:0,PARRY:0};
  if(heroId==='warrior-f' || heroId==='warrior-m'){ auto.HP = 30*(lvl-1); auto.DEF = 5*(lvl-1); }
  else if(heroId==='mage-m' || heroId==='mage-f'){ auto.DMG = 15*(lvl-1); auto.MANA = 15*(lvl-1); }
  else if(heroId==='necro-f' || heroId==='necro-m'){ auto.HP = 30*(lvl-1); auto.MANA = 15*(lvl-1); }
  else if(heroId==='archer-f' || heroId==='archer-m'){ auto.DMG = 10*(lvl-1); auto.CRIT = 0.5*(lvl-1); }
  var gear = {HP:0,DEF:0,DMG:0,MANA:0,CRIT:0,DODGE:0,PARRY:0};
  var equipped = {};
  try{ equipped = save.equip || {}; }catch(e){}
  for(var slot in equipped){
    var raw = equipped[slot];
    if(!raw) continue;
    var item = null;
    if(typeof raw==='object' && raw.bonus) item = raw;
    else if(typeof raw==='string'){
      if(items && items.length){
        for(var i=0;i<items.length;i++){ if(items[i].id===raw){ item = items[i]; break; } }
      }
    } else if(typeof raw==='object' && raw.id){
      if(items && items.length){
        for(var j=0;j<items.length;j++){ if(items[j].id===raw.id){ item = items[j]; break; } }
      }
      if(!item && raw.bonus) item = raw;
    }
    if(!item || !item.bonus) continue;
    for(var k in item.bonus){ if(gear[k]!==undefined) gear[k] += parseFloat(item.bonus[k])||0; }
  }
  var alloc = getAllocMap(save);
  var pts = {
    HP: alloc.HP*30, DEF: alloc.DEF*5, DMG: alloc.DMG*10, MANA: alloc.MANA*20,
    CRIT: alloc.CRIT*0.5, DODGE: alloc.DODGE*0.5, PARRY: alloc.PARRY*0.5
  };
  var g = getGuildBonus(guild);
  var cur = {};
  var keys = ['HP','DEF','DMG','MANA','CRIT','DODGE','PARRY'];
  for(var t=0;t<keys.length;t++){
    var kk = keys[t];
    cur[kk] = (base[kk]||0) + (auto[kk]||0) + (gear[kk]||0) + (pts[kk]||0) + (g[kk]||0);
  }
  cur.CRIT = applySoftCap(cur.CRIT, 30, 40);
  cur.DODGE = applySoftCap(cur.DODGE, 20, 30);
  cur.PARRY = applySoftCap(cur.PARRY, 20, 30);
  if(isTankHero(heroId)){ cur.DODGE = 0; } else { cur.PARRY = 0; }
  return {cur:cur, equipBonus:gear, pointsBonus:pts, guildBonus:g, lvl:lvl, lvlInfo:lvlInfo};
}
function parseMana(full){
  var m = (full||'').match(/Мана:\s*(\d+)/i);
  if(!m) return null;
  return parseInt(m[1]);
}
function parseCd(full){
  var m = (full||'').match(/КД:\s*(\d+)/i);
  if(!m) return null;
  return parseInt(m[1]);
}
function getSkillInfo(heroId){
  var hero = HEROES[heroId];
  if(!hero) return null;
  var out = {};
  for(var i=0;i<hero.sk.length;i++){
    var sk = hero.sk[i];
    var key = sk[1];
    var full = (sk[4]||'')+' '+(sk[5]||'');
    var mana = null, cd = null;
    if(key==='PASSIVE'){ mana = 0; cd = 0; }
    else { mana = parseMana(full); cd = parseCd(full); }
    var info = {key:key, name:sk[0], icons:sk[2]||[], emoji:sk[3]||'', desc:sk[4]||'', short:sk[5]||'', mana:mana, cd:cd, full:full};
    if(key==='Y'){ info.self = true; info.buff = true; info.pvpBlocked = true; info.oncePerBattle = true; }
    if(key==='U'){ info.self = true; info.buff = true; }
    if(key==='I' && heroId==='archer-f'){ info.randomTargets = true; }
    if(key==='I' && (heroId==='mage-m' || heroId==='mage-f')){ info.self = true; info.buff = true; }
    out[key==='PASSIVE' ? 'passive' : key] = info;
  }
  return out;
}

function pvpEndRoundEffects(battle){
  var p1 = battle.player;
  var p2 = battle.enemy;
  if(!p1 || !p2) return;
  if(!isMassPvp(battle)){
    ownedEffectsEndRound(battle, p1, p2);
    dotsEndRound(battle, p1, p2);
    ownedEffectsEndRound(battle, p2, p1);
    dotsEndRound(battle, p2, p1);
  }
  tickFighterTimers(p1, isMassPvp(battle));
  tickFighterTimers(p2, isMassPvp(battle));
  tickCooldowns(p1);
  tickCooldowns(p2);
  battle.turn += 1;
  if(p1.hp > 0 && p2.hp > 0 && !battle.isOver){
    battle.log.push({turn:battle.turn, msg:'Раунд ' + battle.turn, type:'round'});
  }
}
function getHeroBattleSkills(heroId){
  var infos = getSkillInfo(heroId);
  if(!infos) return null;
  var pas = infos.passive || {};
  return {
    passive:{key:'PASSIVE', name:pas.name||'', icon:(pas.icons && pas.icons[0])||'', emoji:pas.emoji||'', desc:pas.desc||'', short:pas.short||'', mana:0, cd:0},
    attack:{key:'Q', name:'АТАКА', icon:'assets/heroes/icon_attack.webp', emoji:'', desc:'Обычная атака', short:'', mana:0, cd:0},
    skills: SKILL_KEYS.map(function(key){
      var sk = infos[key] || {};
      return {key:key, name:sk.name||'', icon:(sk.icons && sk.icons[0])||'', emoji:sk.emoji||'', desc:sk.desc||'', short:sk.short||'', mana:sk.mana||0, cd:sk.cd||0, self:!!sk.self, buff:!!sk.buff, randomTargets:!!sk.randomTargets, pvpBlocked:!!sk.pvpBlocked, oncePerBattle:!!sk.oncePerBattle};
    })
  };
}
function getCurrentWithRegen(save, maxVal, curField, lastField, regenMs){
  var now = Date.now();
  var cur = save[curField];
  var last = save[lastField];
  if(typeof cur!=='number' || typeof last!=='number'){
    return {value:maxVal, last:now};
  }
  var elapsed = now - last;
  if(elapsed<0) elapsed=0;
  var regen = Math.floor(elapsed / regenMs);
  if(regen>0 && cur<maxVal){
    var nv = Math.min(maxVal, cur+regen);
    var nl = last + regen*regenMs;
    if(nv>=maxVal) nl = now;
    return {value:nv, last:nl};
  }
  return {value:Math.min(maxVal, cur), last:last};
}
function getStaminaWithRegen(save, maxStam, guildBonus){
  var now = Date.now();
  var cur = save.stamina;
  var last = save.lastStaminaUpdate;
  if(typeof cur!=='number' || typeof last!=='number'){
    return {value:maxStam, last:now};
  }
  var regenMs = STAMINA_REGEN_MS;
  try{
    var mult = 1 + ((guildBonus && guildBonus.REGEN)||0)/100;
    if(mult>0) regenMs = Math.max(1000, Math.round(STAMINA_REGEN_MS/mult));
  }catch(e){}
  var elapsed = now - last;
  if(elapsed<0) elapsed=0;
  var regen = Math.floor(elapsed / regenMs);
  if(regen>0){
    var nv = Math.min(maxStam, cur+regen);
    var nl = last + regen*regenMs;
    if(nv>=maxStam) nl = now;
    return {value:nv, last:nl};
  }
  return {value:cur, last:last};
}
function bossDayStr(){
  var d = new Date();
  try{
    var parts = {};
    new Intl.DateTimeFormat('en-CA', { timeZone:'Europe/Lisbon', year:'numeric', month:'2-digit', day:'2-digit' }).formatToParts(d).forEach(function(p){ parts[p.type] = p.value; });
    return parts.year+'-'+parts.month+'-'+parts.day;
  }catch(e){
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }
}
function getBossKills(save, loc){
  try{
    var today = bossDayStr();
    var data = save.boss_kills_data;
    if(!data || data.date!==today) return 0;
    return parseInt((data.kills && data.kills[String(loc)])||0)||0;
  }catch(e){ return 0; }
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

function isBossFighter(f){ return !!(f && (f.isBoss || f.hero==='boss' || f._worldBossStunImmune)); }
function titleDmgPct(f, target, isUlt){
  if(!f || f.isMob || !target) return 0;
  var bonuses = normalizeTitleBonuses(f.titleBonuses);
  var pct = 0;
  if(f.titleLoc && target.isMob) pct += bonuses.loc[String(f.titleLoc)] || 0;
  if(isBossFighter(target)) pct += bonuses.boss || 0;
  if(isUlt) pct += bonuses.ult || 0;
  return pct;
}

function makeFighter(opts){
  return {
    hero: opts.hero||'', isMob: !!opts.isMob, isBoss: !!opts.isBoss, name: opts.name||'',
    titleBonuses: normalizeTitleBonuses(opts.titleBonuses), titleLoc: opts.titleLoc||null,
    baseDmg: opts.baseDmg||0, baseDef: opts.baseDef||0,
    baseCrit: opts.baseCrit||0, baseDodge: opts.baseDodge||0, baseParry: opts.baseParry||0,
    baseMaxHp: opts.maxHp||1000, avatarBonusHp:0, avatarBonusHpRemaining:0, wolfBonusHp:0, wolfBonusHpRemaining:0,
    maxHp: opts.maxHp||1000, hp: opts.hp||1000, maxMana: opts.maxMana||0, mana: opts.mana||0,
    dmgBonus:0, defBonus:0, critBonus:0, dodgeBonus:0, parryBonus:0,
    shield:0, shieldExplodeMult:0, shieldExplodeDone:false, passiveShield:0, passiveShieldTurns:0,
    blockTurns:0, bastionTurns:0, invulnTurns:0, invisTurns:0,
    fearTurns:0, dmgDown:0, defDown:0, defDownPending:0, stunTurns:0, stunSkipped:false,
    poisonTurns:0, poisonPct:0, poisonSource:null, poisonLastTickRound:0, bleedTurns:0, bleedPct:0, bleedSource:null, bleedLastTickRound:0, burnTurns:0, burnPct:0,
    burnList:[], lavaList:[],
    lavaTurns:0, lavaPct:0, markTurns:0, hawkEyeTurns:0,
    stormTurns:0, stormPerHit:0, stormUlt:false, sphereTurns:0, spherePerHit:0,
    meteorTurns:0, meteorMult:0, meteorUlt:false, doomsdayTurns:0, doomsdayCount:0, doomsdayUlt:false, skeletonsArmyUlt:false,
    poisonUlt:false, bleedUlt:false,
    wolfTurns:0, avatarTurns:0, linkTurns:0, prisonTurns:0, prisonMult:0,
    attackCount:0, spellCount:0, nextCrit:false, markHitCount:0,
    passiveShieldUsed:false, skeletons:0, skeletonsArmy:0, skeletonsArmyTurns:0,
    spirits:0, skeletonsBomber:[], timeWarpStacks:0, summonBonusTurns:0, summonBonusPct:0,
    turnBegun:false,
    medkitUsed:false, furiaTurns:0, pantsirTurns:0,
    graveChillTurns:0, lionRoarTurns:0, deathMarkTurns:0,
    ashTurns:0, wolfLungeParryTurns:0,
    cd:{Q:0,W:0,E:0,R:0,T:0,Y:0,U:0,I:0}
  };
}
function baseMaxHpOf(f){
  if(f.baseMaxHp) return f.baseMaxHp;
  var base = (f.maxHp||0) - (f.avatarBonusHp||0) - (f.wolfBonusHp||0);
  f.baseMaxHp = base;
  return base;
}
function bonusHpRemainingOf(f){
  if(!f) return 0;
  return Math.max(0, (f.avatarBonusHpRemaining||0) + (f.wolfBonusHpRemaining||0));
}
function realHpOf(f){
  if(!f) return 0;
  return Math.max(0, (f.hp||0) - bonusHpRemainingOf(f));
}
function damageHp(f, dmg){
  var left = Math.max(0, dmg||0);
  if(f.avatarBonusHpRemaining>0 && left>0){
    var takeAvatar = Math.min(f.avatarBonusHpRemaining, left);
    f.avatarBonusHpRemaining -= takeAvatar;
    left -= takeAvatar;
  }
  if(f.wolfBonusHpRemaining>0 && left>0){
    var takeWolf = Math.min(f.wolfBonusHpRemaining, left);
    f.wolfBonusHpRemaining -= takeWolf;
    left -= takeWolf;
  }
  f.hp = Math.max(0, (f.hp||0) - Math.max(0, dmg||0));
  return f.hp;
}
function healFighter(f, amount){
  if(!f || !(amount>0)) return 0;
  var cap = baseMaxHpOf(f) + bonusHpRemainingOf(f);
  var before = f.hp||0;
  f.hp = Math.min(cap, before + amount);
  return Math.max(0, f.hp - before);
}
function grantBonusHp(f, kind){
  var totalKey = kind + 'BonusHp';
  var leftKey = kind + 'BonusHpRemaining';
  if(f[totalKey]) return;
  var bonus = Math.floor(baseMaxHpOf(f)*0.5);
  f[totalKey] = bonus;
  f[leftKey] = bonus;
  f.maxHp += bonus;
  f.hp += bonus;
}
function expireBonusHp(f, kind){
  var totalKey = kind + 'BonusHp';
  var leftKey = kind + 'BonusHpRemaining';
  if(!f[totalKey]) return;
  f.hp = Math.max(0, (f.hp||0) - (f[leftKey]||0));
  f.maxHp -= f[totalKey];
  f[totalKey] = 0;
  f[leftKey] = 0;
  if(f.hp>f.maxHp) f.hp = f.maxHp;
}
function effDmg(f, t, isUlt){
  if(isUlt===undefined) isUlt = !!(f && f._titleUltActive);
  var m = f.baseDmg * (1 + ((f.dmgBonus||0) + titleDmgPct(f, t, isUlt))/100);
  if(f.wolfTurns>0) m *= 1.5;
  if(f.avatarTurns>0) m *= 3.0;
  if(f.hero==='warrior-f' && f.hp < f.maxHp*0.3) m *= 1.5;
  if(f.timeWarpStacks>0) m *= (1 + 0.10*Math.min(5, f.timeWarpStacks));
  if(f.furiaTurns>0) m *= 1.30;
  if(f.graveChillTurns>0) m *= 0.85;
  if(f.lionRoarTurns>0) m *= 0.85;
  if(f.fearTurns>0) m *= 0.80;
  if(f.dmgDown) m *= (1 - f.dmgDown/100);
  return Math.floor(m);
}
function effDef(f){
  var d = f.baseDef * (1 + (f.defBonus||0)/100);
  if(f.pantsirTurns>0) d *= 1.30;
  if(f.defDown) d *= (1 - f.defDown/100);
  if(f.hero==='warrior-m'){
    var lost = 1 - (f.hp / Math.max(1,f.maxHp));
    if(lost>0){
      var bonus = Math.min(0.30, lost*0.6);
      d *= (1+bonus);
    }
  }
  return Math.floor(d);
}
function effCrit(f){
  var c = f.baseCrit + (f.critBonus||0);
  if(f.hawkEyeTurns>0) c += 25;
  return c;
}
function isTankHero(heroId){ var h = HEROES[heroId]; return !!(h && h.role && h.role.indexOf('TANK')!==-1); }
function effDodge(f){ if(!f || isTankHero(f.hero)) return 0; if(f.stunTurns>0) return 0; return f.baseDodge + (f.dodgeBonus||0); }
function effParry(f){ if(!f || !isTankHero(f.hero)) return 0; if(f.stunTurns>0) return 0; return f.baseParry + (f.parryBonus||0) + (f.wolfLungeParryTurns>0 ? 20 : 0); }
function applyStun(f, turns){ if(!f) return; if(f._worldBossStunImmune){ f.stunTurns = 0; f.stunSkipped = false; return; } f.stunTurns = Math.max(f.stunTurns||0, turns||1); f.stunSkipped = false; }
function consumeStunSkip(f){ if(!f || !(f.stunTurns>0)) return false; f.stunSkipped = true; return true; }
function shieldExplosionTargets(battle, owner, attacker){
  if(!isMassPvp(battle)) return attacker ? [attacker] : [];
  var allies = (battle && Array.isArray(battle.allies)) ? battle.allies : [];
  var enemies = (battle && Array.isArray(battle.enemies)) ? battle.enemies : [];
  var pool = null;
  if(enemies.indexOf(owner)!==-1 && allies.length) pool = allies;
  else if(allies.indexOf(owner)!==-1 && enemies.length) pool = enemies;
  if(!pool) return (attacker && attacker.hp>0) ? [attacker] : [];
  var targets = [];
  pool.forEach(function(tgt){
    if(tgt && tgt!==owner && tgt.hp>0 && targets.indexOf(tgt)===-1) targets.push(tgt);
  });
  return targets;
}
function explodeBoneShield(battle, owner, attacker){
  if(!owner || !(owner.shieldExplodeMult>0) || owner.shieldExplodeDone) return;
  owner.shieldExplodeDone = true;
  var expl = Math.floor(owner.baseDmg*owner.shieldExplodeMult);
  battle.log.push({turn:battle.turn, msg:'Щит взрывается '+expl+' [300%]', type:'skill'});
  shieldExplosionTargets(battle, owner, attacker).forEach(function(tgt){
    if(tgt.hp>0) applyReflectDamage(battle, owner, tgt, Math.floor(expl*(1+titleDmgPct(owner, tgt, false)/100)), 'Взрыв щита');
  });
}
function maybePassiveShield(battle, defender){
  if(!defender || defender.hero!=='warrior-m' || defender.passiveShieldUsed) return;
  if(!(defender.hp>0 && defender.hp < defender.maxHp*0.3)) return;
  defender.passiveShieldUsed = true;
  defender.passiveShield = Math.floor(defender.maxHp*0.15);
  defender.passiveShieldTurns = 4;
  battle.log.push({turn:battle.turn, msg:'Пассивка Непоколебимая Стена: щит '+defender.passiveShield+' на 4р', type:'skill'});
}
function absorbShields(battle, attacker, defender, dmg, makePrefix){
  if(dmg>0 && defender.passiveShield>0 && defender.passiveShieldTurns>0){
    var absorbedPassive = Math.min(defender.passiveShield, dmg);
    defender.passiveShield -= absorbedPassive;
    dmg -= absorbedPassive;
    battle.log.push({turn:battle.turn, msg:makePrefix(absorbedPassive)+': щит пассивки поглотил '+absorbedPassive+' [осталось '+defender.passiveShield+']', type:'shield'});
  }
  if(dmg>0 && defender.shield>0){
    var absorbed = Math.min(defender.shield, dmg);
    defender.shield -= absorbed;
    dmg -= absorbed;
    battle.log.push({turn:battle.turn, msg:makePrefix(absorbed)+': щит поглотил '+absorbed+' [осталось '+defender.shield+']', type:'shield'});
    if(defender.shield<=0) explodeBoneShield(battle, defender, attacker);
  }
  return dmg;
}
function applyReflectDamage(battle, attacker, defender, raw, label){
  if(defender && defender.invulnTurns>0) return 0;
  var dmg = Math.max(0, Math.floor(raw));
  if(defender && defender.markTurns>0) dmg = Math.floor(dmg*2.0);
  dmg = absorbShields(battle, attacker, defender, dmg, function(absorbed){
    return (label||'Отражение')+' '+absorbed+' -> '+defender.name;
  });
  if(dmg<=0){
    maybePassiveShield(battle, defender);
    return 0;
  }
  damageHp(defender, dmg);
  battle.log.push({turn:battle.turn, msg:(label||'Отражение')+' '+dmg+' -> '+defender.name+' [HP '+defender.hp+'/'+defender.maxHp+']', type:'reflect'});
  maybePassiveShield(battle, defender);
  return dmg;
}

function triggerAshCover(battle, attacker, defender, opts){
  if(!(defender.ashTurns>0 && attacker!==defender && !(opts && opts.isTrue) && !(opts && opts.isAsh))) return;
  var ashDmg = Math.max(1, Math.floor(effDmg(defender, attacker)*0.25));
  var prevCrit = battle ? battle._lastCrit : false;
  var prevMiss = battle ? battle._lastMiss : null;
  dealDamage(battle, defender, attacker, ashDmg, {isTrue:true, isCounter:true, isAsh:true, label:'Пепельный Покров [25% истинный]'});
  if(battle){ battle._lastCrit = prevCrit; battle._lastMiss = prevMiss; }
}
function maybeWolfBlood(battle, attacker, defender, opts){
  if(!(attacker.hero==='warrior-f' && attacker.wolfTurns>0 && defender.hp>0 && !(opts && opts.isTrue) && !(opts && opts.isSummon))) return;
  var blood = Math.max(1, Math.floor(attacker.baseDmg*0.5*(1+titleDmgPct(attacker, defender, false)/100)));
  battle.log.push({turn:battle.turn, msg:'Волк: кровотечение 50% базового истинный', type:'skill'});
  dealDamage(battle, attacker, defender, blood, {isTrue:true, label:'Кровотечение волка [50% базового истинный]'});
}
function maybeMarkHit(battle, attacker, defender, opts, wasMarked){
  if(!(attacker.hero==='archer-m' && !(opts && opts.isTrue) && !(opts && opts.isSummon))) return;
  attacker.markHitCount = (attacker.markHitCount||0)+1;
  if(defender.hp<=0){
    if(wasMarked){
      attacker.mana = Math.min(attacker.maxMana, attacker.mana+15);
      battle.log.push({turn:battle.turn, msg:'Метка: убийство +15 маны', type:'heal'});
    }
    if(attacker.markHitCount>=4) attacker.markHitCount = 0;
    return;
  }
  if(attacker.markHitCount>=4){
    attacker.markHitCount = 0;
    defender.markTurns = 2;
    battle.log.push({turn:battle.turn, msg:'Пассивка Метка Тени: метка 2р [+100% урона от команды]', type:'skill'});
  }
}
function dealDamage(battle, attacker, defender, raw, opts){
  opts = opts || {};
  var isCounter = !!opts.isCounter;
  var isBasic = !!opts.isBasic;
  var isTrue = !!opts.isTrue;
  var isSummon = !!opts.isSummon;
  var label = opts.label || 'Удар';
  var wasMarked = defender.markTurns>0;
  if(defender.invulnTurns>0){
    if(battle) battle._lastCrit = false;
    if(battle) battle._lastMiss = 'invuln';
    if(isSummon) battle.log.push({turn:battle.turn, msg:label+' -> '+defender.name+' неуязвим, урон 0', type:'miss'});
    else battle.log.push({turn:battle.turn, msg:attacker.name+' использовал '+(label||'Атака')+' -> '+defender.name+' неуязвим, урон 0', type:'miss'});
    return 0;
  }
  if(defender.invisTurns>0 && attacker.hawkEyeTurns<=0 && !opts.ignoreInvis && !isTrue && !isCounter){
    if(battle) battle._lastCrit = false;
    if(battle) battle._lastMiss = 'invis';
    if(isSummon) battle.log.push({turn:battle.turn, msg:label+' -> '+defender.name+' в инвизе, промах', type:'miss'});
    else battle.log.push({turn:battle.turn, msg:attacker.name+' использовал '+(label||'Атака')+' -> '+defender.name+' в инвизе, промах', type:'miss'});
    return 0;
  }
  if(!isCounter && !isTrue && !(defender.stunTurns>0)){
    var parryCh = effParry(defender);
    if(parryCh>0 && Math.random()*100 < parryCh){
      if(battle) battle._lastCrit = false;
      if(battle) battle._lastMiss = 'parry';
      if(isSummon) battle.log.push({turn:battle.turn, msg:defender.name+' парирует '+label, type:'parry'});
      else battle.log.push({turn:battle.turn, msg:defender.name+' парирует удар '+attacker.name+' ('+(label||'Атака')+')', type:'parry'});
      return 0;
    }
  }
  if(!isCounter && !isTrue && !(defender.stunTurns>0)){
    var dodgeCh = effDodge(defender);
    if(dodgeCh>0 && Math.random()*100 < dodgeCh){
      if(battle) battle._lastCrit = false;
      if(battle) battle._lastMiss = 'dodge';
      if(isSummon) battle.log.push({turn:battle.turn, msg:defender.name+' уклоняется от '+label, type:'dodge'});
      else battle.log.push({turn:battle.turn, msg:defender.name+' уклоняется от '+(label||'Атака')+' '+attacker.name, type:'dodge'});
      if(defender.hero==='archer-f'){
        defender.nextCrit = 'tropy';
        battle.log.push({turn:battle.turn, msg:'Пассивка Тропы Зверя: следующий удар 100% крит', type:'crit'});
      }
      return 0;
    }
  }
  if(!isCounter && !isTrue && defender.blockTurns>0 && !(defender.stunTurns>0)){
    if(Math.random() < 0.5){
      if(isSummon) battle.log.push({turn:battle.turn, msg:defender.name+' блокирует '+label, type:'block'});
      else battle.log.push({turn:battle.turn, msg:defender.name+' блокирует удар '+attacker.name+' ('+(label||'Атака')+')', type:'block'});
      if(defender.hero==='warrior-f'){
        var counterRaw = Math.floor(defender.baseDmg*3.5*(1+titleDmgPct(defender, attacker, false)/100));
        dealDamage(battle, defender, attacker, counterRaw, {isCounter:true, label:'Контратака'});
      }
      if(battle) battle._lastCrit = false;
      if(battle) battle._lastMiss = 'block';
      return 0;
    }
  }
  if(battle) battle._lastMiss = null;
  var isCrit = false;
  if(!isTrue){
    if(attacker.nextCrit){
      isCrit = true;
      var critSource = attacker.nextCrit;
      attacker.nextCrit = false;
      battle.log.push({turn:battle.turn, msg:(critSource==='tropy' ? 'Гарантированный крит: пассивка Тропы Зверя' : (critSource==='invis' ? 'Гарантированный крит из инвиза' : 'Гарантированный крит')), type:'crit'});
    } else if(Math.random()*100 < effCrit(attacker)){
      isCrit = true;
    }
  }
  if(battle) battle._lastCrit = !!isCrit;
  if(defender.markTurns>0) raw = Math.floor(raw*2.0);
  var dmg;
  if(isTrue){
    dmg = Math.max(1, Math.floor(raw));
  } else {
    var effDefVal = effDef(defender);
    if(attacker.hawkEyeTurns>0) effDefVal = Math.floor(effDefVal*0.8);
    if(opts.ignoreDefPct) effDefVal = Math.floor(effDefVal*(1 - opts.ignoreDefPct/100));
    if(isSummon && attacker.hero==='necro-m') effDefVal = Math.floor(effDefVal*0.75);
    var critMult = isCrit ? (isBasic ? 1.5 : 1.3) : 1.0;
    dmg = Math.max(1, Math.floor(raw*critMult - effDefVal + rand(-10,10)));
  }
  if(!isTrue && attacker.hero==='archer-m' && defender.deathMarkTurns>0) dmg = Math.floor(dmg*1.30);
  if(isMassPvp(battle) && !isTrue && !isSummon && !isCounter){
    var bastionTeam = null;
    var bastionAllies = (battle && Array.isArray(battle.allies)) ? battle.allies : [];
    var bastionEnemies = (battle && Array.isArray(battle.enemies)) ? battle.enemies : [];
    if(bastionAllies.indexOf(defender)!==-1) bastionTeam = bastionAllies;
    else if(bastionEnemies.indexOf(defender)!==-1) bastionTeam = bastionEnemies;
    var bastionCount = 0;
    if(bastionTeam) bastionTeam.forEach(function(f){
      if(f && f!==defender && f.hp>0 && f.hero==='warrior-m' && f.bastionTurns>0) bastionCount++;
    });
    if(bastionCount>0){
      dmg = Math.max(1, Math.floor(dmg*Math.pow(0.8, bastionCount)));
      battle.log.push({turn:battle.turn, msg:'Бастион за спиной'+(bastionCount>1 ? ' x'+bastionCount : '')+': -20% урона'+(bastionCount>1 ? ' за каждый' : ''), type:'skill'});
    }
  }
  var bastionRefl = 0;
  if(!isTrue && defender.bastionTurns>0){
    var orig = dmg;
    dmg = Math.floor(dmg*0.5);
    bastionRefl = Math.floor(orig*0.25);
  }
  if(attacker.invisTurns>0 && attacker.hero==='archer-m'){
    attacker.invisTurns = 0;
  }
  if(!isTrue && dmg>0){
    dmg = absorbShields(battle, attacker, defender, dmg, function(){
      return isSummon ? label+' -> '+defender.name : attacker.name+' использовал '+(label||'Атака')+' -> '+defender.name;
    });
    if(dmg<=0){
      triggerAshCover(battle, attacker, defender, opts);
      if(bastionRefl>0){ applyReflectDamage(battle, defender, attacker, bastionRefl, 'Бастион отражение'); }
      maybeWolfBlood(battle, attacker, defender, opts);
      maybeMarkHit(battle, attacker, defender, opts, wasMarked);
      maybePassiveShield(battle, defender);
      return 0;
    }
  }
  damageHp(defender, dmg);
  if(isSummon){ battle.log.push({turn:battle.turn, msg:label+' -> '+defender.name+' получил '+dmg+' урона'+(isCrit?' КРИТ!':'')+' [HP '+defender.hp+'/'+defender.maxHp+']', type: attacker.isMob?'enemy-hit':'hit'}); } else { battle.log.push({turn:battle.turn, msg:attacker.name+' использовал '+label+' -> '+defender.name+' получил '+dmg+' урона'+(isCrit?' КРИТ!':'')+' [HP '+defender.hp+'/'+defender.maxHp+']', type: attacker.isMob?'enemy-hit':'hit'}); }
  if(dmg>0) triggerAshCover(battle, attacker, defender, opts);
  if(bastionRefl>0 && defender.hp>=0){ applyReflectDamage(battle, defender, attacker, bastionRefl, 'Бастион отражение'); }
  if(attacker.hero==='warrior-f' && attacker.hp < attacker.maxHp*0.3 && dmg>0){
    var heal = Math.floor(dmg*0.3);
    healFighter(attacker, heal);
    battle.log.push({turn:battle.turn, msg:'Лайфстил Клятва Стаи +'+heal+' HP', type:'heal'});
  }
  if(defender.linkTurns>0 && dmg>0 && !isCounter){
    var refl2 = Math.floor(dmg*0.3);
    var heal2 = Math.floor(dmg*0.3);
    if(refl2>0) applyReflectDamage(battle, defender, attacker, refl2, 'Линк отражение');
    if(heal2>0){
      healFighter(defender, heal2);
      battle.log.push({turn:battle.turn, msg:'Линк хил +'+heal2+' HP', type:'heal'});
    }
  }
  maybePassiveShield(battle, defender);
  maybeWolfBlood(battle, attacker, defender, opts);
  maybeMarkHit(battle, attacker, defender, opts, wasMarked);
  return dmg;
}
function checkAndSpend(battle, attacker, skillInfo, key){
  if(key==='Q'){
    attacker.cd.Q = 0;
    return {ok:true};
  }
  if(!skillInfo) return {ok:false, error:'Нет скилла '+key+' в heroes.js'};
  if(skillInfo.mana===null) return {ok:false, error:'Нет маны в heroes.js для '+skillInfo.name};
  if(skillInfo.cd===null) return {ok:false, error:'Нет КД в heroes.js для '+skillInfo.name};
  if(key==='Y'){
    var mode = (battle && battle.mode) || '';
    if(mode==='pvp' || mode==='mass-pvp') return {ok:false, error:'Аптечка не работает в PvP'};
    if(attacker.medkitUsed) return {ok:false, error:'Аптечка уже использована в этом бою'};
  }
  if(attacker.cd[key]>0) return {ok:false, error:'Скилл '+key+' на КД '+attacker.cd[key]};
  if(attacker.mana < skillInfo.mana) return {ok:false, error:'Не хватает маны, нужно '+skillInfo.mana};
  attacker.mana -= skillInfo.mana;
  attacker.cd[key] = (skillInfo.cd||1)+1;
  return {ok:true};
}
function addBurnDot(f, source, pct, turns, sourceFighter){
  if(!f) return;
  if(!Array.isArray(f.burnList)) f.burnList = [];
  var ex = null;
  for(var i=0;i<f.burnList.length;i++){ if(f.burnList[i] && f.burnList[i].source===source){ ex=f.burnList[i]; break; } }
  if(ex){ ex.pct=pct; ex.turns=turns; ex.sourceFighter=sourceFighter||null; ex.ult=!!(sourceFighter && sourceFighter._titleUltActive); }
  else f.burnList.push({source:source, pct:pct, turns:turns, sourceFighter:sourceFighter||null, ult:!!(sourceFighter && sourceFighter._titleUltActive)});
}
function addLavaDot(f, source, pct, turns, sourceFighter){
  if(!f) return;
  if(!Array.isArray(f.lavaList)) f.lavaList = [];
  var ex = null;
  for(var i=0;i<f.lavaList.length;i++){ if(f.lavaList[i] && f.lavaList[i].source===source){ ex=f.lavaList[i]; break; } }
  if(ex){ ex.pct=pct; ex.turns=turns; ex.sourceFighter=sourceFighter||null; ex.ult=!!(sourceFighter && sourceFighter._titleUltActive); }
  else f.lavaList.push({source:source, pct:pct, turns:turns, sourceFighter:sourceFighter||null, ult:!!(sourceFighter && sourceFighter._titleUltActive)});
}

function summonBonusPct(p){
  return (p.summonBonusTurns>0 ? (p.summonBonusPct||0) : 0);
}
function summonTarget(battle, primary, enemies){
  var pool = [];
  var src = (Array.isArray(enemies) && enemies.length) ? enemies : ((battle && Array.isArray(battle.enemies) && battle.enemies.length) ? battle.enemies : [primary]);
  src.forEach(function(f){
    if(f && f.hp>0 && pool.indexOf(f)===-1) pool.push(f);
  });
  if(primary && primary.hp>0 && pool.indexOf(primary)===-1) pool.unshift(primary);
  if(!pool.length) return null;
  var tanks = pool.filter(function(f){ return isTankHero(f.hero); });
  if(primary && primary.hp>0 && (!tanks.length || tanks.indexOf(primary)!==-1)) return primary;
  if(tanks.length) return tanks[0];
  return pool[0];
}
function cappedSpiritCount(p){
  if(!p) return 0;
  p.spirits = Math.max(0, Math.min(3, p.spirits||0));
  return p.spirits;
}
function spiritAttack(battle, p, e, count, startIndex, mult, enemies){
  cappedSpiritCount(p);
  count = Math.max(0, Math.min(3, count||0));
  var bonus = summonBonusPct(p);
  var m = mult || 2.0;
  for(var i=0;i<count;i++){
    var tgt = summonTarget(battle, e, enemies);
    if(!tgt) break;
    var titlePct = titleDmgPct(p, tgt, false);
    dealDamage(battle, p, tgt, Math.floor(p.baseDmg*m*(1+(bonus+titlePct)/100)), {label:'Дух '+((startIndex||0)+i+1)+' ['+Math.round(m*100*(1+(bonus+titlePct)/100))+'%]', isSummon:true});
  }
}
function legionAttack(battle, p, e, enemies){
  var bonus = summonBonusPct(p);
  for(var i=0;i<p.skeletons;i++){
    var tgt = summonTarget(battle, e, enemies);
    if(!tgt) break;
    var titlePct = titleDmgPct(p, tgt, false);
    dealDamage(battle, p, tgt, Math.floor(p.baseDmg*(1+(bonus+titlePct)/100)), {label:'Скелет Легион '+(i+1)+' ['+Math.round(100+bonus+titlePct)+'%]', isSummon:true});
  }
}
function armyAttack(battle, p, e, enemies){
  var bonus = summonBonusPct(p);
  for(var i=0;i<p.skeletonsArmy;i++){
    var tgt = summonTarget(battle, e, enemies);
    if(!tgt) break;
    var titlePct = titleDmgPct(p, tgt, !!p.skeletonsArmyUlt);
    dealDamage(battle, p, tgt, Math.floor(p.baseDmg*(1+(bonus+titlePct)/100)), {label:'Скелет Армии '+(i+1)+' ['+Math.round(100+bonus+titlePct)+'%]', isSummon:true});
  }
}
function sphereHit(battle, p, e){
  if(e.hp<=0) return;
  dealDamage(battle, p, e, Math.floor(effDmg(p, e)*(p.spherePerHit||160)/100), {label:'Сфера Бури ['+(p.spherePerHit||160)+'%]'} );
}
function stormAttack(battle, p, e, enemies){
  var stormPool = [];
  var stormSrc = (Array.isArray(enemies) && enemies.length) ? enemies : [e];
  stormSrc.forEach(function(tgt){
    if(tgt && tgt.hp>0 && stormPool.indexOf(tgt)===-1) stormPool.push(tgt);
  });
  if(e && e.hp>0 && stormPool.indexOf(e)===-1) stormPool.unshift(e);
  for(var i=0;i<3;i++){
    var alivePool = stormPool.filter(function(tgt){ return tgt.hp>0; });
    if(!alivePool.length) break;
    var tgt = isMassPvp(battle) ? alivePool[Math.floor(Math.random()*alivePool.length)] : e;
    if(!tgt || tgt.hp<=0) break;
    dealDamage(battle, p, tgt, Math.floor(effDmg(p, tgt, !!p.stormUlt)*1.5), {label:'Буря Стрел [150%]', ignoreInvis:isMassPvp(battle)} );
    if(!(battle && battle._lastMiss) && tgt.hp>0 && Math.random()<0.25){
      applyStun(tgt, 1);
      battle.log.push({turn:battle.turn, msg:'Буря Стрел: стан 1р [25%]', type:'skill'});
    }
  }
}
function doomsdayHit(battle, p, e, enemies){
  var ddTargets = [];
  var ddPool = (Array.isArray(enemies) && enemies.length) ? enemies : [e];
  ddPool.forEach(function(tgt){
    if(tgt && tgt.hp>0 && ddTargets.indexOf(tgt)===-1) ddTargets.push(tgt);
  });
  if(e && e.hp>0 && ddTargets.indexOf(e)===-1) ddTargets.unshift(e);
  if(!ddTargets.length) return;
  p.doomsdayCount = (p.doomsdayCount||0)+1;
  if(p.doomsdayCount<4){
    ddTargets.forEach(function(tgt){
      if(tgt.hp>0) dealDamage(battle, p, tgt, Math.floor(effDmg(p, tgt, true)*2.0), {label:'Судный День метеор '+p.doomsdayCount+' [200%]', ignoreInvis:isMassPvp(battle) || tgt!==e} );
    });
  } else {
    ddTargets.forEach(function(tgt){
      if(tgt.hp>0) dealDamage(battle, p, tgt, Math.floor(effDmg(p, tgt, true)*4.0), {label:'Суперметеор [400%]', ignoreInvis:isMassPvp(battle) || tgt!==e} );
    });
    var ddAlive = ddTargets.filter(function(tgt){ return tgt.hp>0; });
    if(ddAlive.length){
      battle.log.push({turn:battle.turn, msg:'Судный День: Поджог земли (Судный День) 50% 2р', type:'skill'});
      var prevUltActive = !!p._titleUltActive;
      p._titleUltActive = true;
      ddAlive.forEach(function(tgt){
        if(tgt.hp<=0) return;
        // В масс-PvP суперметеор падает в начале хода: лаву только вешаем,
        // тик сделает tickDotsFromSource этого же начала хода, без дубля.
        if(isMassPvp(battle)) addLavaDot(tgt, 'Судный День', 50, 2, p);
        else applyLavaDot(battle, p, tgt, 'Судный День', 50, 2);
      });
      p._titleUltActive = prevUltActive;
    }
    p.doomsdayTurns = 0;
  }
}
function tickPoisonDot(battle, target){
  if(target.hp<=0 || target.poisonTurns<=0 || !target.poisonSource) return;
  target.poisonLastTickRound = battle ? (battle.turn||0) : 0;
  var raw = Math.floor(effDmg(target.poisonSource, target, !!target.poisonUlt)*(target.poisonPct||25)/100);
  dealDamage(battle, target.poisonSource, target, raw, {isTrue:true, label:'Яд ['+(target.poisonPct||25)+'% истинный]'});
}
function tickBleedDot(battle, target){
  if(target.hp<=0 || target.bleedTurns<=0 || !target.bleedSource) return;
  target.bleedLastTickRound = battle ? (battle.turn||0) : 0;
  var raw = Math.floor(effDmg(target.bleedSource, target, !!target.bleedUlt)*(target.bleedPct||25)/100);
  dealDamage(battle, target.bleedSource, target, raw, {isTrue:true, label:'Кровотечение ['+(target.bleedPct||25)+'% истинный]'});
}
function tickBurnEntry(battle, target, entry){
  if(target.hp<=0 || !entry || entry.turns<=0 || !entry.sourceFighter) return;
  entry.lastTickRound = battle ? (battle.turn||0) : 0;
  var raw = Math.floor(effDmg(entry.sourceFighter, target, !!entry.ult)*(entry.pct||20)/100);
  dealDamage(battle, entry.sourceFighter, target, raw, {isTrue:true, label:'Поджог ('+(entry.source||'Огненный Шар')+') ['+(entry.pct||20)+'% истинный]'});
}
function tickLavaEntry(battle, target, entry){
  if(target.hp<=0 || !entry || entry.turns<=0 || !entry.sourceFighter) return;
  entry.lastTickRound = battle ? (battle.turn||0) : 0;
  var raw = Math.floor(effDmg(entry.sourceFighter, target, !!entry.ult)*(entry.pct||50)/100);
  dealDamage(battle, entry.sourceFighter, target, raw, {isTrue:true, label:'Поджог земли ('+(entry.source||'Извержение')+') ['+(entry.pct||50)+'% истинный]'});
}
function applyPoisonDot(battle, source, target, pct, turns){
  target.poisonTurns = turns;
  target.poisonPct = pct;
  target.poisonSource = source;
  target.poisonUlt = !!(source && source._titleUltActive);
  if(isMassPvp(battle)) tickPoisonDot(battle, target);
}
function applyBleedDot(battle, source, target, pct, turns){
  target.bleedTurns = turns;
  target.bleedPct = pct;
  target.bleedSource = source;
  target.bleedUlt = !!(source && source._titleUltActive);
  if(isMassPvp(battle)) tickBleedDot(battle, target);
}
function applyBurnDot(battle, source, target, sourceName, pct, turns){
  addBurnDot(target, sourceName, pct, turns, source);
  if(!isMassPvp(battle)) return;
  var list = target.burnList || [];
  for(var i=0;i<list.length;i++){
    if(list[i] && list[i].source===sourceName){ tickBurnEntry(battle, target, list[i]); break; }
  }
}
function applyLavaDot(battle, source, target, sourceName, pct, turns){
  addLavaDot(target, sourceName, pct, turns, source);
  if(!isMassPvp(battle)) return;
  var list = target.lavaList || [];
  for(var i=0;i<list.length;i++){
    if(list[i] && list[i].source===sourceName){ tickLavaEntry(battle, target, list[i]); break; }
  }
}
function tickDotsFromSource(battle, source, target){
  if(!target || target.hp<=0) return;
  if(target.poisonSource===source) tickPoisonDot(battle, target);
  if(target.hp>0 && target.bleedSource===source) tickBleedDot(battle, target);
  var burn = Array.isArray(target.burnList) ? target.burnList.slice() : [];
  for(var i=0;i<burn.length;i++){
    if(target.hp<=0) break;
    if(burn[i] && burn[i].sourceFighter===source) tickBurnEntry(battle, target, burn[i]);
  }
  var lava = Array.isArray(target.lavaList) ? target.lavaList.slice() : [];
  for(var j=0;j<lava.length;j++){
    if(target.hp<=0) break;
    if(lava[j] && lava[j].sourceFighter===source) tickLavaEntry(battle, target, lava[j]);
  }
}
function bomberExplode(battle, p, e, bomb, index){
  var bonus = summonBonusPct(p);
  var titlePct = titleDmgPct(p, e, false);
  dealDamage(battle, p, e, Math.floor(p.baseDmg*bomb.mult*(1+(bonus+titlePct)/100)), {label:'Скелет Подрывник '+(bomb.id||(index+1))+' взрыв ['+Math.round(bomb.mult*100*(1+(bonus+titlePct)/100))+'%]', isSummon:true});
}
function bombersTick(battle, p, e, enemies){
  if(!Array.isArray(p.skeletonsBomber) || p.skeletonsBomber.length===0) return;
  var left = [];
  for(var b=0;b<p.skeletonsBomber.length;b++){
    var bomb = p.skeletonsBomber[b];
    bomb.turns -= 1;
    if(bomb.turns<=0){
      var tgt = summonTarget(battle, e, enemies);
      if(tgt) bomberExplode(battle, p, tgt, bomb, b);
    } else {
      left.push(bomb);
    }
  }
  p.skeletonsBomber = left;
}
function ownedEffectsBeginTurn(battle, p, e, enemies){
  if(!p || p.hp<=0 || !e) return;
  if(isMassPvp(battle)){
    if(p.prisonTurns>0){
      var prisonTgt = summonTarget(battle, e, enemies);
      if(prisonTgt){
        var expl = Math.floor(effDmg(p, prisonTgt) * (p.prisonMult||3.0));
        battle.log.push({turn:battle.turn, msg:'Тюрьма взрывается '+expl+' [300%]', type:'skill'});
        p.prisonTurns = 0;
        dealDamage(battle, p, prisonTgt, expl, {label:'Взрыв Тюрьмы'});
      }
    }
    if(p.spirits>0) spiritAttack(battle, p, e, p.spirits, 0, null, enemies);
    if(p.hero==='necro-m'){
      if(p.skeletons<3) p.skeletons = (p.skeletons||0)+1;
      legionAttack(battle, p, e, enemies);
    }
    if(p.skeletonsArmy>0 && p.skeletonsArmyTurns>0){
      armyAttack(battle, p, e, enemies);
    }
    bombersTick(battle, p, e, enemies);
    if(p.sphereTurns>0){
      var sphereTgt = summonTarget(battle, e, enemies);
      if(sphereTgt) sphereHit(battle, p, sphereTgt);
    }
    if(p.stormTurns>0){
      var stormTgt = summonTarget(battle, e, enemies);
      if(stormTgt) stormAttack(battle, p, stormTgt, enemies);
    }
  }
  if(p.meteorTurns>0){
    p.meteorTurns -= 1;
    if(p.meteorTurns<=0){
      var mm = p.meteorMult||3.0;
      if(isMassPvp(battle) && p.hero==='mage-f'){
        var waveTargets = [];
        var wavePool = (Array.isArray(enemies) && enemies.length) ? enemies : [e];
        wavePool.forEach(function(tgt){
          if(tgt && tgt.hp>0 && waveTargets.indexOf(tgt)===-1) waveTargets.push(tgt);
        });
        if(e && e.hp>0 && waveTargets.indexOf(e)===-1) waveTargets.unshift(e);
        waveTargets.forEach(function(tgt){
          if(tgt.hp>0) dealDamage(battle, p, tgt, Math.floor(effDmg(p, tgt, !!p.meteorUlt)*mm), {label:'Метеор взрыв ['+Math.round(mm*100)+'%]', ignoreInvis:true} );
        });
      } else if(e.hp>0) {
        dealDamage(battle, p, e, Math.floor(effDmg(p, e, !!p.meteorUlt)*mm), {label:'Метеор взрыв ['+Math.round(mm*100)+'%]'} );
      }
    }
  }
  if(isMassPvp(battle) && p.doomsdayTurns>0) doomsdayHit(battle, p, e, enemies);
}
function ownedEffectsEndRound(battle, p, e){
  if(!p || p.hp<=0 || !e || e.hp<=0) return;
  if(p.prisonTurns>0){
    var expl = Math.floor(effDmg(p, e) * (p.prisonMult||3.0));
    battle.log.push({turn:battle.turn, msg:'Тюрьма взрывается '+expl+' [300%]', type:'skill'});
    p.prisonTurns = 0;
    dealDamage(battle, p, e, expl, {label:'Взрыв Тюрьмы'});
    if(e.hp<=0) return;
  }
  if(p.spirits>0) spiritAttack(battle, p, e, p.spirits, 0);
  if(e.hp<=0) return;
  if(p.hero==='necro-m'){
    if(p.skeletons<3) p.skeletons = (p.skeletons||0)+1;
    legionAttack(battle, p, e);
    if(e.hp<=0) return;
  }
  if(p.skeletonsArmy>0 && p.skeletonsArmyTurns>0){
    armyAttack(battle, p, e);
    if(e.hp<=0) return;
  }
  bombersTick(battle, p, e);
  if(e.hp<=0) return;
  if(p.sphereTurns>0){
    sphereHit(battle, p, e);
    if(e.hp<=0) return;
  }
  if(p.stormTurns>0){
    stormAttack(battle, p, e);
    if(e.hp<=0) return;
  }
  if(p.doomsdayTurns>0) doomsdayHit(battle, p, e);
}
function dotsEndRound(battle, opponent, target){
  if(!target || target.hp<=0) return;
  if(target.poisonTurns>0){
    if(!target.poisonSource) target.poisonSource = opponent;
    tickPoisonDot(battle, target);
  }
  if(target.hp>0 && target.bleedTurns>0){
    if(!target.bleedSource) target.bleedSource = opponent;
    tickBleedDot(battle, target);
  }
  var burn = Array.isArray(target.burnList) ? target.burnList.slice() : [];
  for(var i=0;i<burn.length;i++){
    if(target.hp<=0) break;
    if(burn[i] && !burn[i].sourceFighter) burn[i].sourceFighter = opponent;
    tickBurnEntry(battle, target, burn[i]);
  }
  var lava = Array.isArray(target.lavaList) ? target.lavaList.slice() : [];
  for(var j=0;j<lava.length;j++){
    if(target.hp<=0) break;
    if(lava[j] && !lava[j].sourceFighter) lava[j].sourceFighter = opponent;
    tickLavaEntry(battle, target, lava[j]);
  }
}
function beginFighterTurn(battle, fighter, enemies){
  if(!fighter || fighter.hp<=0) return {ok:true};
  if(fighter.turnBegun) return {ok:true, already:true};
  fighter.turnBegun = true;
  var list = Array.isArray(enemies) ? enemies : (enemies ? [enemies] : []);
  var worldBoss = activateWorldBossEffects(battle, fighter, null, list);
  try{
    var target = null;
    for(var i=0;i<list.length;i++){
      if(list[i] && list[i].hp>0){ target = list[i]; break; }
    }
    if(target) ownedEffectsBeginTurn(battle, fighter, target, list);
    if(isMassPvp(battle)){
      for(var j=0;j<list.length;j++) tickDotsFromSource(battle, fighter, list[j]);
    }
    return {ok:true, target:target};
  } finally {
    if(worldBoss && worldBoss.activated) deactivateWorldBossEffects(worldBoss.boss);
  }
}

function advanceTimeWarp(battle, attacker){
  if(!attacker || attacker.hero!=='mage-m') return;
  if((attacker.timeWarpStacks||0)>=5){
    attacker.timeWarpStacks = 0;
    battle.log.push({turn:battle.turn, msg:'Пассивка Искривление Времени: цикл завершён, стаки сброшены', type:'skill'});
  } else {
    attacker.timeWarpStacks = (attacker.timeWarpStacks||0)+1;
    battle.log.push({turn:battle.turn, msg:'Пассивка Искривление Времени: стак '+attacker.timeWarpStacks+' [следующий бонус +'+(attacker.timeWarpStacks*10)+'% урона]', type:'skill'});
  }
}
function afterSkillPassive(battle, attacker, defender){
  if(attacker.hero==='necro-f'){
    if(attacker.spellCount%2===0 && attacker.spellCount>0){
      cappedSpiritCount(attacker);
      if(attacker.spirits<3){
        attacker.spirits += 1;
        battle.log.push({turn:battle.turn, msg:'Пассивка Шепот Аметиста: дух '+attacker.spirits+'/3 [200% до конца боя]', type:'skill'});
        if(isMassPvp(battle) && defender) spiritAttack(battle, attacker, defender, 1, attacker.spirits-1, null, battle.enemies);
      } else {
        battle.log.push({turn:battle.turn, msg:'Пассивка Шепот Аметиста: духов уже максимум 3', type:'skill'});
      }
    }
  }
  if(attacker.hero==='mage-f'){
    if(attacker.spellCount%4===0 && attacker.spellCount>0){
      battle.log.push({turn:battle.turn, msg:'Пассивка Сердце Калдеры: Поджог земли (Сердце Калдеры) 100% 2р', type:'skill'});
      var calderaTargets = [];
      var calderaPool = (battle && Array.isArray(battle.enemies) && battle.enemies.length) ? battle.enemies : [defender];
      calderaPool.forEach(function(tgt){
        if(tgt && tgt.hp>0 && calderaTargets.indexOf(tgt)===-1) calderaTargets.push(tgt);
      });
      if(defender && defender.hp>0 && calderaTargets.indexOf(defender)===-1) calderaTargets.unshift(defender);
      calderaTargets.forEach(function(tgt){
        if(tgt.hp>0) applyLavaDot(battle, attacker, tgt, 'Сердце Калдеры', 100, 2);
      });
    }
  }
  if(attacker.hero==='mage-m'){
    advanceTimeWarp(battle, attacker);
  }
}

function executeSkill(battle, attacker, defender, key, skillInfos){
  var worldBoss = activateWorldBossEffects(battle, attacker, defender, null);
  var prevUltActive = !!(attacker && attacker._titleUltActive);
  if(attacker) attacker._titleUltActive = (key==='T');
  try{
    return executeSkillInner(battle, attacker, defender, key, skillInfos);
  } finally {
    if(attacker) attacker._titleUltActive = prevUltActive;
    if(worldBoss && worldBoss.activated) deactivateWorldBossEffects(worldBoss.boss);
  }
}
function executeSkillInner(battle, attacker, defender, key, skillInfos){
  if(ACTION_KEYS.indexOf(key)===-1){
    var keyError = 'Нет такого действия: нужна буква Q, W, E, R, T, Y, U или I';
    battle.log.push({turn:battle.turn, msg:keyError, type:'miss'});
    return {ok:false, error:keyError};
  }
  var hero = attacker.hero;
  var skill = (key==='Q') ? null : (skillInfos ? skillInfos[key] : null);
  var chk = checkAndSpend(battle, attacker, skill, key);
  if(!chk.ok){
    battle.log.push({turn:battle.turn, msg:chk.error, type:'miss'});
    return chk;
  }
  if(key!=='Q' && skill){
    battle.log.push({turn:battle.turn, msg:attacker.name+' использовал '+skill.name, type:'skill'});
  }
  var baseDmg = effDmg(attacker, defender, key==='T');
  if(key==='Q'){
    var dmgRaw = baseDmg;
    var dealt = dealDamage(battle, attacker, defender, dmgRaw, {isBasic:true, label:'Атака'});
    advanceTimeWarp(battle, attacker);
    return {ok:true, dealt:dealt};
  }
  if(key==='Y'){
    attacker.medkitUsed = true;
    var healHp = Math.floor(attacker.maxHp*0.30);
    var healMana = Math.floor(attacker.maxMana*0.30);
    healFighter(attacker, healHp);
    attacker.mana = Math.min(attacker.maxMana, attacker.mana+healMana);
    battle.log.push({turn:battle.turn, msg:'Аптечка: +'+healHp+' HP и +'+healMana+' маны [HP '+attacker.hp+'/'+attacker.maxHp+', мана '+attacker.mana+'/'+attacker.maxMana+']', type:'heal'});
    return {ok:true};
  }
  if(key==='U'){
    if(isTankHero(hero)){
      attacker.pantsirTurns = 3;
      battle.log.push({turn:battle.turn, msg:'Панцирь: +30% защиты на 3р', type:'skill'});
    } else {
      attacker.furiaTurns = 3;
      battle.log.push({turn:battle.turn, msg:'Фурия: +30% урона на 3р', type:'skill'});
    }
    return {ok:true};
  }
  attacker.spellCount = (attacker.spellCount||0)+1;
  if(key==='I'){
    if(hero==='necro-f'){
      var spiritCount = cappedSpiritCount(attacker);
      if(spiritCount>0){
        battle.log.push({turn:battle.turn, msg:'Резонанс Душ: '+spiritCount+' дух(ов) бьют сразу, каждый 150%', type:'skill'});
        spiritAttack(battle, attacker, defender, spiritCount, 0, 1.5, battle.enemies);
      } else {
        battle.log.push({turn:battle.turn, msg:'Резонанс Душ: духов пока нет', type:'skill'});
      }
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(hero==='necro-m'){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*1.5), {label:'Могильный Холод [150%]'} );
      if(defender.hp>0 && !(battle && battle._lastMiss)){ defender.graveChillTurns = 3; battle.log.push({turn:battle.turn, msg:'Могильный Холод: -15% урона врага 3р', type:'skill'}); }
      return {ok:true};
    }
    if(hero==='archer-f'){
      var pool = (battle && Array.isArray(battle.enemies) && battle.enemies.length) ? battle.enemies.filter(function(x){ return x && x.hp>0; }) : [defender];
      if(!pool.length) pool = [defender];
      var hitsByTarget = [];
      for(var ai=0; ai<3; ai++){
        var alivePool = pool.filter(function(x){ return x.hp>0; });
        if(!alivePool.length) break;
        var tgt = alivePool[Math.floor(Math.random()*alivePool.length)];
        var dArrow = dealDamage(battle, attacker, tgt, Math.floor(baseDmg*1.5), {label:'Тройной Выстрел '+(ai+1)+' [150%]'} );
        if(!(battle && battle._lastMiss)){
          var rec = null;
          for(var hi=0; hi<hitsByTarget.length; hi++){ if(hitsByTarget[hi].target===tgt) rec = hitsByTarget[hi]; }
          if(rec) rec.count += 1; else hitsByTarget.push({target:tgt, count:1});
        }
      }
      for(var hj=0; hj<hitsByTarget.length; hj++){
        var hr = hitsByTarget[hj];
        if(hr.count>=2 && hr.target.hp>0){
          battle.log.push({turn:battle.turn, msg:'Тройной Выстрел: кровотечение 30% истинный 2р по '+hr.target.name+' ['+hr.count+' стрелы в цель]', type:'skill'});
          applyBleedDot(battle, attacker, hr.target, 30, 2);
        }
      }
      return {ok:true};
    }
    if(hero==='archer-m'){
      defender.deathMarkTurns = 3;
      battle.log.push({turn:battle.turn, msg:'Метка Смерти: +30% урона по '+defender.name+' от твоих атак 3р', type:'skill'});
      return {ok:true};
    }
    if(hero==='mage-m'){
      ['W','E','R','U'].forEach(function(k){ attacker.cd[k] = Math.max(0, (attacker.cd[k]||0) - 3); });
      var manaBefore = attacker.mana || 0;
      var manaGain = Math.floor((attacker.maxMana||0)*0.20);
      attacker.mana = Math.min(attacker.maxMana||manaBefore, manaBefore + manaGain);
      battle.log.push({turn:battle.turn, msg:'Временная Петля: КД W/E/R/U -3р, +'+(attacker.mana-manaBefore)+' маны [мана '+attacker.mana+'/'+attacker.maxMana+']', type:'skill'});
      return {ok:true};
    }
    if(hero==='mage-f'){
      attacker.ashTurns = 3;
      battle.log.push({turn:battle.turn, msg:'Пепельный Покров: атакующий сразу получает 25% истинного урона, 3р', type:'skill'});
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(hero==='warrior-f'){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Волчий Рывок [200%]'} );
      attacker.wolfLungeParryTurns = 2;
      battle.log.push({turn:battle.turn, msg:'Волчий Рывок: +20% шанс парирования 2р', type:'skill'});
      return {ok:true};
    }
    if(hero==='warrior-m'){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*1.5), {label:'Рык Льва [150%]'} );
      if(defender.hp>0 && !(battle && battle._lastMiss)){ defender.lionRoarTurns = 3; battle.log.push({turn:battle.turn, msg:'Рык Льва: -15% урона врага 3р', type:'skill'}); }
      return {ok:true};
    }
    return {ok:false, error:'Нет личного скилла I у '+hero};
  }
  if(hero==='necro-f'){
    if(key==='W'){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Проклятие Душ [200%]'});
      if(!(battle && battle._lastMiss)){
        var stolen = 5;
        if(!defender.isMob){
          stolen = Math.max(0, Math.min(5, defender.mana||0));
          defender.mana = (defender.mana||0) - stolen;
        }
        attacker.mana = Math.min(attacker.maxMana, attacker.mana+stolen);
        if(defender.hp>0) defender.fearTurns = 2;
        battle.log.push({turn:battle.turn, msg:'Страх Душ: -20% урона врага 2р, украдено маны '+stolen, type:'skill'});
      }
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(key==='E'){
      attacker.prisonMult = 3.0;
      if(isMassPvp(battle)){
        attacker.prisonTurns = 0;
        var prisonTargets = [];
        var prisonPool = (battle && Array.isArray(battle.enemies) && battle.enemies.length) ? battle.enemies : [defender];
        prisonPool.forEach(function(tgt){
          if(tgt && tgt.hp>0 && prisonTargets.indexOf(tgt)===-1) prisonTargets.push(tgt);
        });
        if(defender.hp>0 && prisonTargets.indexOf(defender)===-1) prisonTargets.unshift(defender);
        battle.log.push({turn:battle.turn, msg:'Аметистовая Тюрьма: взрыв 300% сразу + стан 1р', type:'skill'});
        prisonTargets.forEach(function(tgt){
          if(tgt.hp<=0) return;
          dealDamage(battle, attacker, tgt, Math.floor(effDmg(attacker, tgt)*3.0), {label:'Взрыв Тюрьмы [300%]'});
          if(tgt.hp>0 && !(battle && battle._lastMiss)) applyStun(tgt, 1);
        });
        var prisonPassiveTarget = defender;
        for(var pi2=0; pi2<prisonTargets.length; pi2++){
          if(prisonTargets[pi2].hp>0){ prisonPassiveTarget = prisonTargets[pi2]; break; }
        }
        afterSkillPassive(battle, attacker, prisonPassiveTarget);
      } else {
        applyStun(defender, 1);
        attacker.prisonTurns = 1;
        battle.log.push({turn:battle.turn, msg:'Аметистовая Тюрьма: клетка 1р, взрыв 300% в конце раунда + стан 1р', type:'skill'});
        afterSkillPassive(battle, attacker, defender);
      }
      return {ok:true};
    }
    if(key==='R'){
      attacker.linkTurns = 4;
      battle.log.push({turn:battle.turn, msg:'Похищение Жизни: ЛИНК 4р - 30% отраж + 30% хил', type:'skill'});
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(key==='T'){
      var total=0; var anyHit=false;
      for(var i=0;i<5;i++){
        var d = dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Душа '+(i+1)+' [200%]'});
        if(!(battle && battle._lastMiss)) anyHit=true;
        total+=d;
        if(defender.hp<=0) break;
      }
      if(anyHit){ applyStun(defender, 1); battle.log.push({turn:battle.turn, msg:'Аметистовый Закат: стан 1р', type:'skill'}); }
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
  }
  if(hero==='necro-m'){
    if(key==='W'){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*1.5), {label:'Костяное Копьё [150%]'});
      if(!(battle && battle._lastMiss)){ attacker.summonBonusTurns = 2; attacker.summonBonusPct = 25; battle.log.push({turn:battle.turn, msg:'Уязвимость Костей: +25% урона от саммонов 2р', type:'skill'}); }
      return {ok:true};
    }
    if(key==='E'){
      var sh = Math.floor(attacker.maxHp*0.20);
      attacker.shield = sh; attacker.shieldExplodeMult = 3.0; attacker.shieldExplodeDone = false;
      battle.log.push({turn:battle.turn, msg:'Костяной Щит '+sh+' [20% HP], взрыв 300% при разрушении', type:'skill'});
      return {ok:true};
    }
    if(key==='R'){
      if(!Array.isArray(attacker.skeletonsBomber)) attacker.skeletonsBomber = [];
      if(isMassPvp(battle)){
        attacker.skeletonsBomber.push({id:2, turns:1, mult:3.0});
        battle.log.push({turn:battle.turn, msg:'Поднять Мёртвых: 2 подрывника - взрыв 200% сразу и 300% в начале следующего хода', type:'skill'});
        var bomberTgt = summonTarget(battle, defender, battle.enemies);
        if(bomberTgt) bomberExplode(battle, attacker, bomberTgt, {id:1, mult:2.0}, 0);
      } else {
        attacker.skeletonsBomber.push({id:1, turns:1, mult:2.0});
        attacker.skeletonsBomber.push({id:2, turns:2, mult:3.0});
        battle.log.push({turn:battle.turn, msg:'Поднять Мёртвых: 2 подрывника - взрыв 200% в конце 1 раунда и 300% в конце 2 раунда', type:'skill'});
      }
      return {ok:true};
    }
    if(key==='T'){
      attacker.skeletonsArmy = 5; attacker.skeletonsArmyTurns = 3; attacker.skeletonsArmyUlt = true;
      battle.log.push({turn:battle.turn, msg:'Армия Погибели: 5 скелетов на 3р [100% каждый, игнор 25% защиты]', type:'skill'});
      if(isMassPvp(battle)) armyAttack(battle, attacker, defender, battle.enemies);
      return {ok:true};
    }
  }
  if(hero==='archer-f'){
    if(key==='W'){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Двойной Выстрел 1 [200%]'});
      var hit1 = !(battle && battle._lastMiss);
      var hit2 = false;
      if(defender.hp>0){ dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Двойной Выстрел 2 [200%]'});
        hit2 = !(battle && battle._lastMiss); }
      if(hit1 && hit2 && defender.hp>0){
        battle.log.push({turn:battle.turn, msg:'Кровотечение 25% истинный 2р [обе стрелы попали]', type:'skill'});
        applyBleedDot(battle, attacker, defender, 25, 2);
      }
      return {ok:true};
    }
    if(key==='E'){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Ядовитая Лиана [200%]'});
      if(!(battle && battle._lastMiss)){ applyStun(defender, 1); battle.log.push({turn:battle.turn, msg:'Яд 25% истинный 3р + стан 1р', type:'skill'}); applyPoisonDot(battle, attacker, defender, 25, 3); }
      return {ok:true};
    }
    if(key==='R'){
      attacker.hawkEyeTurns = 4;
      battle.log.push({turn:battle.turn, msg:'Глаз Ястреба 4р: +25% крит, игнор 20% брони, видит инвиз', type:'skill'});
      return {ok:true};
    }
    if(key==='T'){
      attacker.stormTurns = 3; attacker.stormPerHit = 150; attacker.stormUlt = true;
      battle.log.push({turn:battle.turn, msg:'Буря Стрел: 9 стрел за 3р, каждая 150% + 25% стан', type:'skill'});
      if(isMassPvp(battle)) stormAttack(battle, attacker, defender, battle.enemies);
      return {ok:true};
    }
  }
  if(hero==='archer-m'){
    if(key==='W'){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Беглый выстрел [200%]'});
      return {ok:true};
    }
    if(key==='E'){
      attacker.invisTurns = 3;
      attacker.nextCrit = 'invis';
      battle.log.push({turn:battle.turn, msg:'Шаг в Ничто: инвиз 3р, следующая атака гарант крит', type:'skill'});
      return {ok:true};
    }
    if(key==='R'){
      var ghostTargets = [];
      if(defender.hp>0) ghostTargets.push(defender);
      var ghostPool = (battle && Array.isArray(battle.enemies) && battle.enemies.length) ? battle.enemies : [defender];
      ghostPool.forEach(function(tgt){
        if(tgt && tgt.hp>0 && ghostTargets.indexOf(tgt)===-1 && ghostTargets.length<3) ghostTargets.push(tgt);
      });
      ghostTargets.forEach(function(tgt){
        if(tgt.hp<=0) return;
        dealDamage(battle, attacker, tgt, Math.floor(effDmg(attacker, tgt)*2.0), {label:'Призрачная Стрела [200%]', ignoreInvis:tgt!==defender});
        if(!(battle && battle._lastMiss) && tgt.hp>0 && Math.random() < 0.33){
          applyStun(tgt, 1);
          battle.log.push({turn:battle.turn, msg:'Призрачная Стрела: стан 1р [33%]', type:'skill'});
        }
      });
      return {ok:true};
    }
    if(key==='T'){
      var tot=0;
      for(var j=0;j<7;j++){
        var dd = dealDamage(battle, attacker, defender, Math.floor(effDmg(attacker, defender)*2.0), {label:'Стрела Бездны '+(j+1)+' [200%]'});
        tot+=dd;
        if(defender.hp<=0) break;
      }
      return {ok:true};
    }
  }
  if(hero==='mage-m'){
    if(key==='W'){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.5), {label:'Ледяное Копьё [250%]'});
      if(!(battle && battle._lastMiss) && defender.hp>0){ defender.defDownPending = 20; battle.log.push({turn:battle.turn, msg:'Ледяное Копьё: защита врага -20% в следующем раунде', type:'skill'}); }
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(key==='E'){
      attacker.sphereTurns = 3; attacker.spherePerHit = 160;
      battle.log.push({turn:battle.turn, msg:'Сфера Бури: 3р, каждый раунд 160%', type:'skill'});
      if(isMassPvp(battle)) sphereHit(battle, attacker, defender);
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(key==='R'){
      var avalancheTargets = [];
      var avalanchePool = (battle && Array.isArray(battle.enemies) && battle.enemies.length) ? battle.enemies : [defender];
      avalanchePool.forEach(function(tgt){
        if(tgt && tgt.hp>0 && avalancheTargets.indexOf(tgt)===-1) avalancheTargets.push(tgt);
      });
      if(defender.hp>0 && avalancheTargets.indexOf(defender)===-1) avalancheTargets.unshift(defender);
      avalancheTargets.forEach(function(tgt){
        if(tgt.hp>0) dealDamage(battle, attacker, tgt, Math.floor(effDmg(attacker, tgt)*3.0), {label:'Лавина [300%]', ignoreInvis:isMassPvp(battle) || tgt!==defender});
      });
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(key==='T'){
      applyStun(defender, 2);
      attacker.meteorTurns = 2; attacker.meteorMult = 3.5; attacker.meteorUlt = true;
      battle.log.push({turn:battle.turn, msg:'Аннигиляция Времени: стан 2р, взрыв 350% после двух раундов при ходе героя', type:'skill'});
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
  }
  if(hero==='mage-f'){
    if(key==='W'){
      var fireballTargets = [];
      var fireballPool = (battle && Array.isArray(battle.enemies) && battle.enemies.length) ? battle.enemies : [defender];
      fireballPool.forEach(function(tgt){
        if(tgt && tgt.hp>0 && fireballTargets.indexOf(tgt)===-1) fireballTargets.push(tgt);
      });
      if(defender.hp>0 && fireballTargets.indexOf(defender)===-1) fireballTargets.unshift(defender);
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*1.5), {label:'Огненный Шар [150%]'});
      if(!(battle && battle._lastMiss)){
        if(battle._lastCrit){
          fireballTargets.forEach(function(tgt){
            if(tgt!==defender && tgt.hp>0) dealDamage(battle, attacker, tgt, Math.floor(effDmg(attacker, tgt)*1.5), {label:'Огненный Шар взрыв [150%]', ignoreInvis:isMassPvp(battle) || tgt!==defender});
          });
          battle.log.push({turn:battle.turn, msg:'Поджог земли (Огненный Шар) 20% 2р', type:'skill'});
          fireballTargets.forEach(function(tgt){
            if(tgt.hp>0) applyLavaDot(battle, attacker, tgt, 'Огненный Шар', 20, 2);
          });
        } else {
          battle.log.push({turn:battle.turn, msg:'Поджог (Огненный Шар) 20% 2р', type:'skill'});
          applyBurnDot(battle, attacker, defender, 'Огненный Шар', 20, 2);
        }
      }
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(key==='E'){
      var eruptionTargets = [];
      var eruptionPool = (battle && Array.isArray(battle.enemies) && battle.enemies.length) ? battle.enemies : [defender];
      eruptionPool.forEach(function(tgt){
        if(tgt && tgt.hp>0 && eruptionTargets.indexOf(tgt)===-1) eruptionTargets.push(tgt);
      });
      if(defender.hp>0 && eruptionTargets.indexOf(defender)===-1) eruptionTargets.unshift(defender);
      eruptionTargets.forEach(function(tgt){
        dealDamage(battle, attacker, tgt, Math.floor(effDmg(attacker, tgt)*2.0), {label:'Извержение [200%]', ignoreInvis:isMassPvp(battle) || tgt!==defender});
      });
      battle.log.push({turn:battle.turn, msg:'Поджог земли (Извержение) 50% 3р по всем врагам', type:'skill'});
      eruptionTargets.forEach(function(tgt){
        if(tgt.hp>0) applyLavaDot(battle, attacker, tgt, 'Извержение', 50, 3);
      });
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(key==='R'){
      var meteorTargets = [];
      var meteorPool = (battle && Array.isArray(battle.enemies) && battle.enemies.length) ? battle.enemies : [defender];
      meteorPool.forEach(function(tgt){
        if(tgt && tgt.hp>0 && meteorTargets.indexOf(tgt)===-1) meteorTargets.push(tgt);
      });
      if(defender.hp>0 && meteorTargets.indexOf(defender)===-1) meteorTargets.unshift(defender);
      meteorTargets.forEach(function(tgt){
        if(tgt.hp>0) dealDamage(battle, attacker, tgt, Math.floor(effDmg(attacker, tgt)*5.0), {label:'Метеор [500%]', ignoreInvis:isMassPvp(battle) || tgt!==defender});
      });
      attacker.meteorTurns = 1; attacker.meteorMult = 3.0; attacker.meteorUlt = false;
      battle.log.push({turn:battle.turn, msg:'Ударная волна 300% в следующем раунде при ходе героя', type:'skill'});
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(key==='T'){
      attacker.doomsdayTurns = 4; attacker.doomsdayCount = 0; attacker.doomsdayUlt = true;
      battle.log.push({turn:battle.turn, msg:'Судный День: 4 метеора за 4р, каждый 200%, последний 400% + поджог 50% 2р', type:'skill'});
      if(isMassPvp(battle)) doomsdayHit(battle, attacker, defender, battle.enemies);
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
  }
  if(hero==='warrior-f'){
    if(key==='W'){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Рассекающий Волк 1 [200%]'});
      if(defender.hp>0) dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Рассекающий Волк 2 [200%]'});
      return {ok:true};
    }
    if(key==='E'){
      attacker.blockTurns = 4;
      battle.log.push({turn:battle.turn, msg:'Щит Волчьего Вожака 4р: блок 50%, контратака 350%', type:'skill'});
      return {ok:true};
    }
    if(key==='R'){
      var packTargets = [];
      var packPool = (battle && Array.isArray(battle.enemies) && battle.enemies.length) ? battle.enemies : [defender];
      packPool.forEach(function(tgt){
        if(tgt && tgt.hp>0 && packTargets.indexOf(tgt)===-1) packTargets.push(tgt);
      });
      if(defender.hp>0 && packTargets.indexOf(defender)===-1) packTargets.unshift(defender);
      var packStunTarget = null;
      packTargets.forEach(function(tgt){
        if(tgt.hp<=0) return;
        dealDamage(battle, attacker, tgt, Math.floor(effDmg(attacker, tgt)*2.0), {label:'Зов Стаи [200%]', ignoreInvis:isMassPvp(battle) || tgt!==defender});
        if(!packStunTarget && !(battle && battle._lastMiss)){
          packStunTarget = tgt;
          if(tgt.hp>0){
            dealDamage(battle, attacker, tgt, Math.floor(effDmg(attacker, tgt)*2.0), {label:'Зов Стаи 2 [200%]', ignoreInvis:isMassPvp(battle) || tgt!==defender});
            if(tgt.hp>0){
              applyStun(tgt, 1);
              battle.log.push({turn:battle.turn, msg:'Зов Стаи: стан 1р', type:'skill'});
            }
          }
        }
      });
      return {ok:true};
    }
    if(key==='T'){
      attacker.wolfTurns = 5;
      grantBonusHp(attacker, 'wolf');
      battle.log.push({turn:battle.turn, msg:'Альфа Хищник 5р: +50% макс HP, +50% урона, каждое попадание - кровь 50% базового истинный сразу', type:'skill'});
      return {ok:true};
    }
  }
  if(hero==='warrior-m'){
    if(key==='W'){
      var dUdar = dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Удар Льва [200%]'});
      if(!battle._lastMiss){ applyStun(defender, 1); battle.log.push({turn:battle.turn, msg:'Удар Льва: стан 1р', type:'skill'}); }
      return {ok:true};
    }
    if(key==='E'){
      attacker.bastionTurns = 3;
      battle.log.push({turn:battle.turn, msg:'Имперский Бастион 3р: блок 50% урона, отражение 25%, союзники -20% урона', type:'skill'});
      return {ok:true};
    }
    if(key==='R'){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Рассекающий удар [200%]'});
      return {ok:true};
    }
    if(key==='T'){
      var avatarTargets = [];
      var avatarPool = (battle && Array.isArray(battle.enemies) && battle.enemies.length) ? battle.enemies : [defender];
      avatarPool.forEach(function(tgt){
        if(tgt && tgt.hp>0 && avatarTargets.indexOf(tgt)===-1) avatarTargets.push(tgt);
      });
      if(defender.hp>0 && avatarTargets.indexOf(defender)===-1) avatarTargets.unshift(defender);
      // Урон волны считаем до баффа Аватара, иначе 200% превратятся в 600%.
      var avatarRaw = avatarTargets.map(function(tgt){ return Math.floor(effDmg(attacker, tgt)*2.0); });
      attacker.invulnTurns = 2;
      attacker.avatarTurns = 3;
      grantBonusHp(attacker, 'avatar');
      avatarTargets.forEach(function(tgt, idx){
        if(tgt.hp>0) dealDamage(battle, attacker, tgt, avatarRaw[idx], {label:'Аватар Империи [200%] всем', ignoreInvis:isMassPvp(battle) || tgt!==defender});
      });
      battle.log.push({turn:battle.turn, msg:'Аватар Империи: неуязвим 2р, +50% HP, +200% урона 3р', type:'skill'});
      return {ok:true};
    }
  }
  battle.log.push({turn:battle.turn, msg:'Неизвестный скилл '+hero+' буква '+key, type:'miss'});
  return {ok:false, error:'Неизвестный скилл'};
}

function tickFighterTimers(ff, isMass){
  if(ff.stunTurns>0 && (isMass || ff.stunSkipped)){ ff.stunTurns -= 1; ff.stunSkipped = false; }
  if(ff.fearTurns>0) ff.fearTurns -= 1;
  if(ff.poisonTurns>0){ ff.poisonTurns -= 1; if(ff.poisonTurns<=0) ff.poisonSource = null; }
  if(ff.bleedTurns>0){ ff.bleedTurns -= 1; if(ff.bleedTurns<=0) ff.bleedSource = null; }
  if(ff.burnTurns>0) ff.burnTurns -= 1;
  if(Array.isArray(ff.burnList)){
    for(var bdi=0; bdi<ff.burnList.length; bdi++){ if(ff.burnList[bdi]) ff.burnList[bdi].turns -= 1; }
    ff.burnList = ff.burnList.filter(function(d){ return d && d.turns>0; });
  }
  if(ff.lavaTurns>0) ff.lavaTurns -= 1;
  if(Array.isArray(ff.lavaList)){
    for(var ldi=0; ldi<ff.lavaList.length; ldi++){ if(ff.lavaList[ldi]) ff.lavaList[ldi].turns -= 1; }
    ff.lavaList = ff.lavaList.filter(function(d){ return d && d.turns>0; });
  }
  if(ff.markTurns>0) ff.markTurns -= 1;
  if(ff.blockTurns>0) ff.blockTurns -= 1;
  if(ff.bastionTurns>0) ff.bastionTurns -= 1;
  if(ff.passiveShieldTurns>0){ ff.passiveShieldTurns -= 1; if(ff.passiveShieldTurns<=0) ff.passiveShield = 0; }
  if(ff.invulnTurns>0) ff.invulnTurns -= 1;
  if(ff.invisTurns>0) ff.invisTurns -= 1;
  if(ff.hawkEyeTurns>0) ff.hawkEyeTurns -= 1;
  if(ff.wolfTurns>0){
    ff.wolfTurns -= 1;
    if(ff.wolfTurns<=0) expireBonusHp(ff, 'wolf');
  }
  if(ff.avatarTurns>0){
    ff.avatarTurns -= 1;
    if(ff.avatarTurns<=0) expireBonusHp(ff, 'avatar');
  }
  if(ff.linkTurns>0) ff.linkTurns -= 1;
  if(ff.furiaTurns>0) ff.furiaTurns -= 1;
  if(ff.pantsirTurns>0) ff.pantsirTurns -= 1;
  if(ff.graveChillTurns>0) ff.graveChillTurns -= 1;
  if(ff.lionRoarTurns>0) ff.lionRoarTurns -= 1;
  if(ff.deathMarkTurns>0) ff.deathMarkTurns -= 1;
  if(ff.ashTurns>0) ff.ashTurns -= 1;
  if(ff.wolfLungeParryTurns>0) ff.wolfLungeParryTurns -= 1;
  if(ff.defDownPending>0){ ff.defDown = ff.defDownPending; ff.defDownPending = 0; }
  else if(ff.defDown>0){ ff.defDown = 0; }
  if(ff.dmgDown>0) ff.dmgDown = 0;
  if(ff.summonBonusTurns>0) ff.summonBonusTurns -= 1;
  if(ff.sphereTurns>0) ff.sphereTurns -= 1;
  if(ff.stormTurns>0) ff.stormTurns -= 1;
  if(ff.skeletonsArmyTurns>0){
    ff.skeletonsArmyTurns -= 1;
    if(ff.skeletonsArmyTurns<=0) ff.skeletonsArmy = 0;
  }
  ff.turnBegun = false;
}
function tickCooldowns(ff){
  if(!ff || !ff.cd) return;
  for(var i=0;i<ACTION_KEYS.length;i++){
    var key = ACTION_KEYS[i];
    if(ff.cd[key]>0) ff.cd[key] -= 1;
  }
}
function tickRoundTimers(battle, opts){
  var p = battle.player;
  var e = battle.enemy;
  if(isWorldBoss(battle)){
    var worldBoss = activateWorldBossEffects(battle, p, e, null);
    try{
      if(!opts || !opts.skipEndRound){
        if(p && e && e.hp>0){
          ownedEffectsEndRound(battle, p, e);
          if(e.hp>0) tickDotsFromSource(battle, p, e);
        }
      }
      if(!opts || !opts.skipTimers){
        if(p) tickFighterTimers(p, false);
        // В полях босса сейчас только личные эффекты владельца p.
        if(e) tickFighterTimers(e, false);
      }
      if(!opts || !opts.skipCd){
        if(p) tickCooldowns(p);
      }
      if(!opts || !opts.skipTurn){
        battle.turn += 1;
        if(p && e && p.hp > 0 && e.hp > 0 && !battle.isOver){
          battle.log.push({turn:battle.turn, msg:'Раунд ' + battle.turn, type:'round'});
        }
      }
    } finally {
      if(worldBoss && worldBoss.activated) deactivateWorldBossEffects(worldBoss.boss);
      if(worldBoss && p && p.hp<=0) clearWorldBossEffectsForOwner(worldBoss.boss, p);
    }
    return;
  }
  if(!isMassPvp(battle) && (!opts || !opts.skipEndRound)){
    if(p && e){
      ownedEffectsEndRound(battle, p, e);
      dotsEndRound(battle, p, e);
      ownedEffectsEndRound(battle, e, p);
      dotsEndRound(battle, e, p);
    }
  }
  if(!opts || !opts.skipTimers){
    if(p) tickFighterTimers(p, isMassPvp(battle));
    if(e) tickFighterTimers(e, isMassPvp(battle));
  }
  if(!opts || !opts.skipCd){
    if(p) tickCooldowns(p);
  }
  if(!opts || !opts.skipTurn){
    battle.turn += 1;
    if(p && e && p.hp > 0 && e.hp > 0 && !battle.isOver){
      battle.log.push({turn:battle.turn, msg:'Раунд ' + battle.turn, type:'round'});
    }
  }
}
function tickRoundTimersMass(battle, entries){
  if(!entries || !entries.length) return;
  if(battle && !Array.isArray(battle.log)) battle.log = [];
  var round = battle ? (battle.turn||0) : 0;
  var seen = [];
  var fighters = [];
  for(var i=0;i<entries.length;i++){
    var fighter = entries[i] && entries[i].fighter;
    if(!fighter) continue;
    if(seen.indexOf(fighter)!==-1) continue;
    seen.push(fighter);
    fighters.push(fighter);
  }
  fighters.forEach(function(target){
    if(!target || target.hp<=0) return;
    if(target.poisonTurns>0 && target.poisonSource && target.poisonLastTickRound!==round) tickPoisonDot(battle, target);
    if(target.hp>0 && target.bleedTurns>0 && target.bleedSource && target.bleedLastTickRound!==round) tickBleedDot(battle, target);
    var burn = Array.isArray(target.burnList) ? target.burnList.slice() : [];
    for(var bi=0;bi<burn.length;bi++){
      if(target.hp<=0) break;
      if(burn[bi] && burn[bi].turns>0 && burn[bi].sourceFighter && burn[bi].lastTickRound!==round) tickBurnEntry(battle, target, burn[bi]);
    }
    var lava = Array.isArray(target.lavaList) ? target.lavaList.slice() : [];
    for(var li=0;li<lava.length;li++){
      if(target.hp<=0) break;
      if(lava[li] && lava[li].turns>0 && lava[li].sourceFighter && lava[li].lastTickRound!==round) tickLavaEntry(battle, target, lava[li]);
    }
  });
  fighters.forEach(function(fighter){
    tickFighterTimers(fighter, true);
    tickCooldowns(fighter);
  });
}
var endRoundEffects = tickRoundTimers;
var endRoundEffectsMass = tickRoundTimersMass;
function rollDrops(enemyData, guildBonus){
  var res = [];
  var potions = [];
  try{
    if(enemyData && Array.isArray(enemyData.drops)){
      enemyData.drops.forEach(function(d){
        if(Math.random() < (d.chance||0)) res.push({id:d.id, count:1});
      });
    }
    var stage = enemyData ? enemyData.stage : 1;
    var sizeMap = {1:'xs', 2:'s', 3:'m', 4:'l'};
    var size = sizeMap[stage] || 'xs';
    var potionChance = 0.10;
    if(enemyData && Array.isArray(enemyData.drops) && enemyData.drops.length>0){
      potionChance = enemyData.drops[0].chance || 0.10;
    } else if(enemyData && enemyData.boss){
      potionChance = 0.20;
    }
    if(Math.random() < potionChance){
      var types = ['hp','mana','stam'];
      var pick = types[Math.floor(Math.random()*types.length)];
      var potionId = 'potion-'+pick+'-'+size;
      potions.push({id:potionId, count:1});
    }
  }catch(e){}
  try{
    var lootPct = (guildBonus && guildBonus.LOOT)||0;
    if(lootPct>0){
      res.forEach(function(r){ if(Math.random() < lootPct/100) r.count = (r.count||1)+1; });
    }
  }catch(e){}
  return {resources:res, potions:potions};
}
function applyLevelUp(save, oldXp, newXp){
  var oldInfo = getLevelInfo(oldXp);
  var newInfo = getLevelInfo(newXp);
  var out = {leveled:false, oldLvl:oldInfo.lvl, newLvl:newInfo.lvl, points:0, extraPoints:0, extraGold:0, newMilestones:[]};
  if(newInfo.lvl > oldInfo.lvl){
    var diff = newInfo.lvl - oldInfo.lvl;
    var curPoints = parseInt(save.stat_points||0)||0;
    curPoints += diff;
    var claimed = [];
    try{ if(Array.isArray(save.stat_milestones_claimed)) claimed = save.stat_milestones_claimed.slice(); }catch(e){}
    var extraPoints=0, extraGold=0, newMilestones=[];
    for(var lvl=oldInfo.lvl+1; lvl<=newInfo.lvl; lvl++){
      if(lvl%10===0 && !claimed.includes(lvl)){
        claimed.push(lvl); newMilestones.push(lvl);
        extraPoints += 1;
        extraGold += 500 * (lvl/10);
      }
    }
    curPoints += extraPoints;
    var _expLvl = Math.max(0, newInfo.lvl-1) + Math.floor(newInfo.lvl/10);
    if(curPoints < _expLvl) curPoints = _expLvl;
    if(extraGold>0) save.gold = (parseInt(save.gold||0)||0) + extraGold;
    save.stat_points = curPoints;
    save.stat_milestones_claimed = claimed;
    out.leveled = true; out.points = diff; out.extraPoints = extraPoints; out.extraGold = extraGold; out.newMilestones = newMilestones; out.totalPoints = curPoints;
  }
  return out;
}
function ensureMissionStats(save){
  if(!save.mission_stats){
    var today = bossDayStr();
    save.mission_stats = {kill_loc:{1:0,2:0,3:0,4:0,5:0,6:0}, kill_boss:0, kill_boss_diff:[], login_days:[today], ult_uses:0, win_streak:0, max_win_streak:0, collect_green:0, collect_blue:0, collect_legend:0, collect_red:0, collect_gold:0, equip_dmg_max:0};
  }
  if(!save.mission_stats.kill_loc) save.mission_stats.kill_loc = {1:0,2:0,3:0,4:0,5:0,6:0};
  if(!save.mission_stats.kill_boss_diff) save.mission_stats.kill_boss_diff = [];
  return save.mission_stats;
}

function startBattle(opts){
  var username = opts.username||'';
  var save = opts.save||{};
  var guild = opts.guild||null;
  var items = opts.items||null;
  var loc = parseInt(opts.loc||1)||1;
  var stage = parseInt(opts.stage||1)||1;
  if(!HEROES[save.hero]){
    return {ok:false, error:'Нет героя в heroes.js: '+save.hero};
  }
  var heroId = save.hero;
  var heroData = HEROES[heroId];
  var enemies = ENEMIES[loc] || ENEMIES[1];
  var enemyData = null;
  for(var i=0;i<enemies.length;i++){ if(enemies[i].stage===stage){ enemyData = enemies[i]; break; } }
  if(!enemyData) enemyData = enemies[0];
  if(enemyData.boss){
    var kills = getBossKills(save, loc);
    if(kills >= BOSS_DAILY_LIMIT){
      return {ok:false, error:'Лимит боссов на сегодня: '+kills+'/'+BOSS_DAILY_LIMIT+' для локации '+loc};
    }
  }
  var guildBonus = getGuildBonus(guild);
  var calc = calcStats(save, heroId, heroData, items, guild);
  var cur = calc.cur;
  var hpReg = getCurrentWithRegen(save, cur.HP, 'hp_current', 'lastHPUpdate', HP_REGEN_MS);
  var manaReg = getCurrentWithRegen(save, cur.MANA, 'mana_current', 'lastMANAUpdate', MANA_REGEN_MS);
  var startHp = hpReg.value;
  if(startHp<=0) startHp = Math.min(100, cur.HP);
  var startMana = manaReg.value;
  if(startMana<0) startMana = 0;
  var staminaMax = 100 + (guildBonus.STAM||0);
  var stamReg = getStaminaWithRegen(save, staminaMax, guildBonus);
  var cost = (STAMINA_COSTS[loc] && STAMINA_COSTS[loc][stage]) ? STAMINA_COSTS[loc][stage] : loc;
  if(stamReg.value < cost){
    return {ok:false, error:'Не хватает стамины: нужно '+cost+', у тебя '+stamReg.value};
  }
  save.stamina = stamReg.value - cost;
  save.lastStaminaUpdate = Date.now();
  save.hp_current = startHp; save.lastHPUpdate = Date.now();
  save.mana_current = startMana; save.lastMANAUpdate = Date.now();
  var player = makeFighter({
    hero:heroId, name: save.name||(HEROES[heroId] && HEROES[heroId].n)||'VOLAND',
    baseDmg:cur.DMG, baseDef:cur.DEF, baseCrit:cur.CRIT, baseDodge:cur.DODGE, baseParry:cur.PARRY,
    maxHp:cur.HP, hp:startHp, maxMana:cur.MANA, mana:startMana,
    titleBonuses:getTitleBonuses(save), titleLoc:loc
  });
  var mob = makeFighter({
    hero:'mob', isMob:true, isBoss:!!enemyData.boss, name:enemyData.name,
    baseDmg:enemyData.dmg, baseDef:enemyData.def, baseCrit:0, baseDodge:0, baseParry:0,
    maxHp:enemyData.hp, hp:enemyData.hp, maxMana:0, mana:0
  });
  var skillInfos = getSkillInfo(heroId);
  if(!skillInfos) return {ok:false, error:'Нет скиллов в heroes.js для '+heroId};
  var battle = {
    username:username, loc:loc, stage:stage, heroId:heroId, playerName:save.name||heroData.n||'VOLAND',
    player:player, enemy:mob, enemyData:enemyData, calc:calc, guildBonus:guildBonus,
    turn:1, isOver:false, result:null, log:[], rewards:null, skillInfos:skillInfos, save:save, guild:guild, items:items, lastActionKey:null, mode:'pve'
  };
  battle.log.push({turn:1, msg:'Бой: '+(save.name||heroData.n||'VOLAND')+' ['+heroData.n+'] против '+enemyData.name+' [ЛОК '+loc+' СТЕЙДЖ '+stage+']', type:''});
  battle.log.push({turn:1, msg:'Формула: урон = raw * крит - защита моба + ранд от -10 до +10, мин 1. Обычная атака крит 1.5, скилл крит 1.3', type:''});
  var passive = skillInfos.passive;
  if(passive) battle.log.push({turn:1, msg:'Пассивка: '+passive.name+' - '+passive.desc, type:'skill'});
  battle.log.push({turn:1, msg:'Раунд 1', type:'round'});
  return {ok:true, battle:battle, save:save};
}
function handleWin(battle){
  var p = battle.player;
  var e = battle.enemy;
  var save = battle.save;
  var enemyData = battle.enemyData;
  var guildBonus = battle.guildBonus||{};
  var baseGold = parseInt(enemyData.gold)||5;
  var baseXp = parseInt(enemyData.xp)||80;
  var goldReward = baseGold;
  var xpReward = baseXp;
  if((guildBonus.GOLD_MOBS||0)>0) goldReward = Math.round(goldReward*(1+(guildBonus.GOLD_MOBS||0)/100));
  var titleXpPct = getTitleBonuses(save).xp || 0;
  xpReward = Math.round(baseXp*(1+((guildBonus.XP||0)+titleXpPct)/100));
  var drop = rollDrops(enemyData, guildBonus);
  var oldXp = parseInt(save.xp||0)||0;
  var oldGold = parseInt(save.gold||0)||0;
  save.gold = oldGold + goldReward;
  save.xp = oldXp + xpReward;
  var lvlUp = applyLevelUp(save, oldXp, save.xp);
  if(!save.resources) save.resources = {};
  drop.resources.forEach(function(r){ save.resources[r.id] = Math.min(99999, (parseInt(save.resources[r.id]||0)||0) + (r.count||1)); });
  if(!save.inventory) save.inventory = [];
  drop.potions.forEach(function(po){ save.inventory.push({id:po.id, time:Date.now()}); });
  save.hp_current = Math.max(0, p.hp);
  save.mana_current = Math.max(0, p.mana);
  save.lastHPUpdate = Date.now(); save.lastMANAUpdate = Date.now();
  save.kills = (parseInt(save.kills||0)||0)+1;
  var ms = ensureMissionStats(save);
  var l = parseInt(battle.loc)||1;
  ms.kill_loc[l] = (ms.kill_loc[l]||0)+1;
  ms.kill_loc[String(l)] = ms.kill_loc[l];
  if(enemyData.boss){
    ms.kill_boss = (ms.kill_boss||0)+1;
    var diffKey = battle.loc+'-'+battle.stage;
    if(!ms.kill_boss_diff.includes(diffKey)) ms.kill_boss_diff.push(diffKey);
    var today = bossDayStr();
    if(!save.boss_kills_data || save.boss_kills_data.date!==today) save.boss_kills_data = {date:today, kills:{}};
    save.boss_kills_data.kills[String(l)] = (parseInt(save.boss_kills_data.kills[String(l)]||0)||0)+1;
  }
  ms.win_streak = (ms.win_streak||0)+1;
  if(ms.win_streak > (ms.max_win_streak||0)) ms.max_win_streak = ms.win_streak;
  save.mission_stats = ms;
  battle.isOver = true; battle.result = 'win';
  battle.rewards = {gold:goldReward, xp:xpReward, baseGold:baseGold, baseXp:baseXp, titleXpPct:titleXpPct, drops:drop, levelUp:lvlUp, kills:save.kills};
  battle.log.push({turn:battle.turn, msg:'ПОБЕДА! '+enemyData.name+' убит! +'+goldReward+' золота, +'+xpReward+' опыта', type:'win'});
  return battle.rewards;
}
function handleLose(battle){
  var p = battle.player;
  var save = battle.save;
  var enemyData = battle.enemyData;
  var baseXp = enemyData && enemyData.xp ? Math.floor(parseInt(enemyData.xp)*0.5) : 0;
  var titleXpPct = getTitleBonuses(save).xp || 0;
  var xpReward = Math.round(baseXp*(1+titleXpPct/100));
  var oldXp = parseInt(save.xp||0)||0;
  save.xp = oldXp + xpReward;
  var lvlUp = applyLevelUp(save, oldXp, save.xp);
  save.hp_current = Math.max(0, p.hp);
  save.mana_current = Math.max(0, p.mana);
  save.lastHPUpdate = Date.now(); save.lastMANAUpdate = Date.now();
  var ms = ensureMissionStats(save);
  ms.win_streak = 0;
  save.mission_stats = ms;
  battle.isOver = true; battle.result = 'lose';
  battle.rewards = {gold:0, xp:xpReward, baseGold:0, baseXp:baseXp, titleXpPct:titleXpPct, drops:{resources:[], potions:[]}, levelUp:lvlUp, kills:save.kills||0};
  battle.log.push({turn:battle.turn, msg:'ПОРАЖЕНИЕ! '+enemyData.name+' победил. +'+xpReward+' опыта [50%]', type:'lose'});
  return battle.rewards;
}
function enemyTurn(battle){
  var p = battle.player;
  var e = battle.enemy;
  if(battle.isOver) return;
  beginFighterTurn(battle, e, [p]);
  if(p.hp<=0 || e.hp<=0) return;
  if(e.stunTurns>0){
    battle.log.push({turn:battle.turn, msg:e.name+' оглушен, пропускает ход [стан '+e.stunTurns+']', type:'hit'});
    consumeStunSkip(e);
    return;
  }
  var raw = effDmg(e, p);
  dealDamage(battle, e, p, raw, {isBasic:true, label:'Атака'});
}
function doAction(battle, key){
  if(battle.isOver) return {ok:false, error:'Бой закончен'};
  if(ACTION_KEYS.indexOf(key)===-1) return {ok:false, error:'Нет такого действия: нужна буква Q, W, E, R, T, Y, U или I'};
  var p = battle.player;
  var e = battle.enemy;
  battle.lastActionKey = key;
  if(p.hp<=0){ handleLose(battle); return {ok:true, state:getPublicState(battle)}; }
  if(e.hp<=0){ handleWin(battle); return {ok:true, state:getPublicState(battle)}; }
  beginFighterTurn(battle, p, [e]);
  if(e.hp<=0){ handleWin(battle); return {ok:true, state:getPublicState(battle)}; }
  if(p.hp<=0){ handleLose(battle); return {ok:true, state:getPublicState(battle)}; }
  var res = executeSkill(battle, p, e, key, battle.skillInfos);
  if(!res.ok){
    return {ok:false, error:res.error, state:getPublicState(battle)};
  }
  if(key==='T'){
    try{
      var _ms = ensureMissionStats(battle.save);
      _ms.ult_uses = (_ms.ult_uses||0)+1;
      battle.save.mission_stats = _ms;
    }catch(err){}
  }
  if(e.hp<=0){ handleWin(battle); return {ok:true, state:getPublicState(battle)}; }
  if(p.hp<=0){ handleLose(battle); return {ok:true, state:getPublicState(battle)}; }
  enemyTurn(battle);
  if(p.hp<=0){ handleLose(battle); return {ok:true, state:getPublicState(battle)}; }
  if(e.hp<=0){ handleWin(battle); return {ok:true, state:getPublicState(battle)}; }
  tickRoundTimers(battle);
  if(e.hp<=0){ handleWin(battle); return {ok:true, state:getPublicState(battle)}; }
  if(p.hp<=0){ handleLose(battle); return {ok:true, state:getPublicState(battle)}; }
  return {ok:true, state:getPublicState(battle)};
}
function getPublicState(battle){
  var p = battle.player;
  var e = battle.enemy;
  var infos = battle.skillInfos || {};
  var skills = [];
  skills.push({key:'Q', name:'АТАКА', emoji:'', icon:'assets/heroes/icon_attack.webp', icons:['assets/heroes/icon_attack.webp'], mana:0, cd:p.cd.Q||0, canUse:(p.cd.Q||0)===0 && !battle.isOver, desc:'Обычная атака', short:'', isUlt:false});
  for(var i=0;i<SKILL_KEYS.length;i++){
    var key = SKILL_KEYS[i];
    var si = infos[key];
    if(!si) continue;
    var cd = p.cd[key]||0;
    var can = cd===0 && p.mana >= (si.mana||0) && !battle.isOver;
    skills.push({key:key, name:si.name, emoji:si.emoji||'⚔', icon:(si.icons && si.icons[0])||'', icons:si.icons||[], mana:si.mana, cd:cd, canUse:can && !(key==='Y' && p.medkitUsed), desc:si.desc, short:si.short, isUlt:key==='T', self:!!si.self, buff:!!si.buff, randomTargets:!!si.randomTargets, pvpBlocked:!!si.pvpBlocked, oncePerBattle:!!si.oncePerBattle});
  }
  var heroData = HEROES[battle.heroId] || {};
  return {
    loc:battle.loc, stage:battle.stage, heroId:battle.heroId, heroName:battle.playerName, heroImg:heroData.img||'', heroRole:heroData.role||'', heroIcon:heroData.img||'',
    turn:battle.turn, isOver:!!battle.isOver, result:battle.result||null, lastActionKey:battle.lastActionKey||null,
    player:{name:p.name, hp:p.hp, maxHp:p.maxHp, mana:p.mana, maxMana:p.maxMana, shield:(p.shield||0)+(p.passiveShield||0), cd:{Q:p.cd.Q||0,W:p.cd.W||0,E:p.cd.E||0,R:p.cd.R||0,T:p.cd.T||0,Y:p.cd.Y||0,U:p.cd.U||0,I:p.cd.I||0}, spirits:p.spirits||0, skeletons:p.skeletons||0},
    enemy:{name:e.name, eng:battle.enemyData.eng||'', icon:battle.enemyData.icon||'', img:battle.enemyData.img||'', hp:e.hp, maxHp:e.maxHp, def:effDef(e), dmg:effDmg(e,p), stun:e.stunTurns||0, boss:!!battle.enemyData.boss},
    skills:skills,
    log:battle.log.slice(-200),
    rewards:battle.rewards||null
  };
}

if(typeof module!=='undefined' && module.exports){
  module.exports = {
    ACTION_KEYS:ACTION_KEYS, SKILL_KEYS:SKILL_KEYS,
    startBattle:startBattle, doAction:doAction, getPublicState:getPublicState,
    calcStats:calcStats, getSkillInfo:getSkillInfo, getHeroBattleSkills:getHeroBattleSkills,
    makeFighter:makeFighter, executeSkill:executeSkill, effDmg:effDmg, getTitleBonuses:getTitleBonuses, titleDmgPct:titleDmgPct, isBossFighter:isBossFighter, beginFighterTurn:beginFighterTurn, isMassPvp:isMassPvp, isWorldBoss:isWorldBoss,
    isTankHero:isTankHero, applyStun:applyStun, consumeStunSkip:consumeStunSkip,
    tickRoundTimers:tickRoundTimers, tickRoundTimersMass:tickRoundTimersMass,
    realHpOf:realHpOf, bonusHpRemainingOf:bonusHpRemainingOf, healFighter:healFighter,
    pvpEndRoundEffects:pvpEndRoundEffects,
    endRoundEffects:endRoundEffects, endRoundEffectsMass:endRoundEffectsMass,
    HEROES:HEROES, ENEMIES:ENEMIES, STAMINA_COSTS:STAMINA_COSTS
  };
}

// ВОЛАНД - ДВИЖОК БОЯ НА СЕРВЕРЕ - версия 8
// Версия 8: добавлены Y Аптечка (1 раз за бой, не в PvP), U Панцирь танкам / Фурия остальным, I личный скилл каждого героя. Тройной Выстрел в масс-PvP бьёт по случайным врагам через battle.enemies, если страница их дала.
// Парирование только у танков (роль TANK: necro-m, warrior-f, warrior-m), уклонение только у остальных. В стане нет ни парирования, ни уклонения, ни блока: стан снимается в конце раунда, где ход пропущен, а не в момент пропуска.
// Гарантированный крит помнит источник: nextCrit = 'tropy' (пассивка Тропы Зверя) или 'invis' (Шаг в Ничто), надпись в журнале по источнику.
// Действия только буквами: Q обычная атака, W E R скиллы, T ульта, Y Аптечка, U общий бафф, I личный скилл. Цифры не принимаются и не переводятся.
// КД бойца - объект по буквам: cd.Q, cd.W, cd.E, cd.R, cd.T, cd.Y, cd.U, cd.I. getSkillInfo отдает объект {passive, W, E, R, T, Y, U, I}, не массив.
// Формула урона: крит считается ДО защиты. Урон = raw * множитель крита - защита + ранд от -10 до +10, минимум 1. Обычная атака крит 1.5, скилл крит 1.3, без крита 1.0. Бастион режет уже готовый урон после формулы пополам и отражает 25% от значения до Бастиона. Яд и кровотечение - истинный урон, без крита и без защиты, как было.
// Аватар Империи: неуязвим 2 раунда, +50% макс HP и +200% урона на 3 раунда, то есть урон x3. Бонус HP считается только от базового макс HP в начале боя, после конца Аватара бонус снимается, HP выше базы срезается до базы, повторный каст бонус не стакает.
// Альфа Хищник: 5 раундов, +50% макс HP только от базового макс HP и +100% урона. После конца волка бонус HP снимается так же, повторный каст бонус не стакает.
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

const HEROES = {
'necro-f': {
  n:'AMETHYST', role:'MAGE - Necro - Female',
  img:'./assets/heroes/necro-f.webp',
  st:{HP:1000,DEF:100,DMG:240,MANA:280,CRIT:15,PARRY:0,DODGE:12},
  sk:[
    ['Шепот Аметиста','PASSIVE',['./assets/heroes/icon_shepot_ametista.jpg'],'🔮','Каждое 2-е заклинание призывает аметистового духа до конца боя. Дух бьёт на 200% урона заклинателя.','Дух: 200% урона'],
    ['Проклятие Душ','W',['./assets/heroes/icon_proklyatie_dush.jpg'],'💜','Луч света наносит 200% урона + крадет 5 маны у врага и накладывает Страх Душ: -20% урона врага на 2 раунда.','КД: 3 раундов - Мана: 10 - -20% урона врага 2р'],
    ['Аметистовая Тюрьма','E',['./assets/heroes/icon_ametistovaya_tyurma.jpg'],'👻','Призыватель заключает всех врагов в клетку на 1 раунд. В конце раунда клетка взрывается нанося всем 300% урона.','КД: 10 раундов - Мана: 15 - Контроль: Стан АОЕ 1 раунд'],
    ['Похищение Жизни','R',['./assets/heroes/icon_pokhishchenie_zhizni.jpg'],'💀','Связь с врагом на 4 раунда: 30% урона, который ты получаешь, отражается во врага, и 30% урона врага хилит тебя.','КД: 18 раундов - Мана: 30 - 30% получаемого урона - отдача 30% лайфстил'],
    ['Аметистовый Закат','T',['./assets/heroes/icon_ametistovyy_zakat.jpg'],'🌌','ULTIMATE: Выпускает 5 аметистовых душ, каждая ищет врага и наносит 200% урона + станит на 1 раунд. Если враг один - все 5 попадают в него.','КД: 25 раундов - Мана: 100 - Урон: до 1000% + стан 1 раунд'],
    ['Аптечка','Y',['./assets/heroes/icon_aptechka.webp'],'✚','Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.','КД: 0 раундов - Мана: 0 - +30% HP и маны, 1 раз за бой, не в PvP'],
    ['Фурия','U',['./assets/heroes/icon_furia.webp'],'🔥','+30% урона на 5 раундов.','КД: 8 раундов - Мана: 20 - +30% DMG 5р'],
    ['Резонанс Душ','I',['./assets/heroes/icon_rezonans_dush.webp'],'👻','Все духи сразу атакуют, каждый наносит 150% урона. Духи не пропадают.','КД: 6 раундов - Мана: 20 - Духи бьют сразу 150%']
  ]
},
'necro-m': {
  n:'GRAVELORD', role:'TANK - Necro - Male',
  img:'./assets/heroes/necro-m.webp',
  st:{HP:1150,DEF:110,DMG:200,MANA:260,CRIT:10,PARRY:8,DODGE:0},
  sk:[
    ['Костяной Легион','PASSIVE',['./assets/heroes/icon_kostyanoy_legion.jpg'],'🦴','Каждый раунд призывается по 1 скелету помощнику (макс 3). Скелеты наследуют 100% твоего урона. Скелеты игнорируют 25% защиты противника. Скелеты бессмертны и воюют до конца боя.','Скелет 100% урона - Игнор 25% защиты - Макс скелетов: 3'],
    ['Костяное Копьё','W',['./assets/heroes/icon_kostyanoe_kopye.jpg'],'☠','Бросает кость, наносит +150% урона и накладывает Уязвимость Костей: +25% урон от саммонов на 2 раунда.','КД: 4 раунда - Мана: 15 - +25% урона от саммонов'],
    ['Костяной Щит','E',['./assets/heroes/icon_kostyanoy_shchit.jpg'],'🛡','Призывает щит из костей: 20% макс HP. При разрушении взрывается, нанося +300% урона всем врагам.','КД: 10 раундов - Мана: 30 - Щит: 20% HP - Урон +300% АОЕ'],
    ['Поднять Мёртвых','R',['./assets/heroes/icon_podnyat_mertvykh.jpg'],'👥','Воскрешает 2 скелетов подрывников. В 1 раунде 1 скелет взрывается и наносит 200% урона всем. Второй скелет взрывается во 2 раунде и наносит 300% урона всем.','КД: 18 раундов - Мана: 30 - Саммоны: 2'],
    ['Армия Погибели','T',['./assets/heroes/icon_armiya_pogibeli.jpg'],'💀','ULTIMATE: Призывает 5 скелетов на 3 раунда. Каждый скелет имеет 100% урона призывателя. Скелеты игнорируют 25% защиты противника.','КД: 25 раундов - Мана: 100 - Игнор 25% защиты - Титан 200% урона'],
    ['Аптечка','Y',['./assets/heroes/icon_aptechka.webp'],'✚','Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.','КД: 0 раундов - Мана: 0 - +30% HP и маны, 1 раз за бой, не в PvP'],
    ['Панцирь','U',['./assets/heroes/icon_pantsiri.webp'],'🛡','+30% защиты на 5 раундов.','КД: 8 раундов - Мана: 20 - +30% DEF 5р'],
    ['Могильный Холод','I',['./assets/heroes/icon_mogilinyi_holod.webp'],'❄','150% урона и -15% урона врага на 3 раунда.','КД: 6 раундов - Мана: 20 - Урон 150% - -15% DMG врага 3р']
  ]
},
'archer-f': {
  n:'WILD PATH', role:'RANGER - Archer - Female',
  img:'./assets/heroes/archer-f.webp',
  st:{HP:980,DEF:90,DMG:210,MANA:200,CRIT:25,PARRY:0,DODGE:20},
  sk:[
    ['Тропы Зверя','PASSIVE',['./assets/heroes/icon_tropy_zverya.jpg'],'🐾','При уклонении, следующий удар 100% критический.','КД: - - Мана: 0'],
    ['Двойной Выстрел','W',['./assets/heroes/icon_dvoynoy_vystrel.jpg'],'🎯','Выстреливает 2 стрелы по 200% урона каждая. Если обе попали в одну цель - кровотечение 25% урона игнорируя защиту на 2 раунда.','КД: 3 раунда - Мана: 5 - Урон: 400% + дот истинный 2р'],
    ['Ядовитая Лиана','E',['./assets/heroes/icon_yadovitaya_liana.jpg'],'🌿','Бросает лиану в ближайшего врага нанося ему 200% урона. Враг оглушается на 1 раунд и отравляется на 3 раунда. Отравленный враг получает 25% урона игнорируя защиту в течение 3 раундов.','КД: 10 раундов - Мана: 15 - Урон 200% + стан 1р + яд 25% истинный 3р'],
    ['Глаз Ястреба','R',['./assets/heroes/icon_glaz_yastreba.jpg'],'🦅','На 4 раунда видит всех врагов в радиусе (даже в инвизе) и получает +25% крит шанс. Атаки игнорируют 20% брони.','КД: 20 раундов - Мана: 20 - Крит: +25%'],
    ['Буря Стрел','T',['./assets/heroes/icon_burya_strel.jpg'],'🌪','ULTIMATE: Прыжок в воздух, 9 стрел за 3 раунда по области. Каждая 150% урона + 25% шанс стана на 1 раунд.','КД: 25 раундов - Мана: 30 - Урон: до 1350% + стан'],
    ['Аптечка','Y',['./assets/heroes/icon_aptechka.webp'],'✚','Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.','КД: 0 раундов - Мана: 0 - +30% HP и маны, 1 раз за бой, не в PvP'],
    ['Фурия','U',['./assets/heroes/icon_furia.webp'],'🔥','+30% урона на 5 раундов.','КД: 8 раундов - Мана: 20 - +30% DMG 5р'],
    ['Тройной Выстрел','I',['./assets/heroes/icon_troynoy_vystrel.webp'],'🎯','3 стрелы по 150% урона в случайных врагов. Если 2+ попали в одну цель - кровотечение 30% истинного урона на 2 раунда.','КД: 6 раундов - Мана: 20 - 3x150% случайно + кровь 30% 2р']
  ]
},
'archer-m': {
  n:'DARK RANGER', role:'RANGER - Archer - Male',
  img:'./assets/heroes/archer-m.webp',
  st:{HP:1020,DEF:95,DMG:230,MANA:210,CRIT:20,PARRY:0,DODGE:18},
  sk:[
    ['Метка Тени','PASSIVE',['./assets/heroes/icon_metka_teni.jpg'],'👁','Каждая 4-я атака накладывает Метку Тени на 2 раунда. Отмеченные цели получают +100% урона от твоих стрел. Убийство отмеченной цели восстанавливает 15 маны.','КД: - - Мана: 0 - +100% 2 раунда'],
    ['Беглый выстрел','W',['./assets/heroes/icon_begliy_vistrel.jpg'],'🏹','Стреляет по ближайшему врагу, нанося 200% урона.','КД: 3 раунда - Мана: 5 - Урон: 200%'],
    ['Шаг в Ничто','E',['./assets/heroes/icon_shag_v_nichto.jpg'],'🌑','Становится невидимым на 3 раунда. Следующая атака в инвизе критует гарантированно и снимает эффект инвиза.','КД: 20 раундов - Мана: 25'],
    ['Призрачная Стрела','R',['./assets/heroes/icon_prizrachnaya_strela.jpg'],'💫','Выпускает стрелу, проходящую сквозь врагов. Наносит 200% урона и оглушает на 1 раунд с вероятностью 33%. Пронзает до 3 целей.','КД: 5 раундов - Мана: 20 - Урон: 200% + стан 33%'],
    ['Залп Бездны','T',['./assets/heroes/icon_zalp_bezdny.jpg'],'🌌','ULTIMATE: Выпускает 7 стрел. Каждая стрела наносит 200% урона одному противнику. Если цель одна - весь урон попадает в нее 1400% урона.','КД: 25 раундов - Мана: 40 - Урон: 1400% (7x200%)'],
    ['Аптечка','Y',['./assets/heroes/icon_aptechka.webp'],'✚','Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.','КД: 0 раундов - Мана: 0 - +30% HP и маны, 1 раз за бой, не в PvP'],
    ['Фурия','U',['./assets/heroes/icon_furia.webp'],'🔥','+30% урона на 5 раундов.','КД: 8 раундов - Мана: 20 - +30% DMG 5р'],
    ['Метка Смерти','I',['./assets/heroes/icon_metka_teni.webp'],'☠','Метка на 3 раунда: цель получает +30% урона от твоих атак.','КД: 8 раундов - Мана: 15 - +30% урона по цели 3р']
  ]
},
'mage-m': {
  n:'AZURE SAGE', role:'MAGE - Archmage - Male',
  img:'./assets/heroes/mage-m.webp',
  st:{HP:900,DEF:80,DMG:260,MANA:320,CRIT:18,PARRY:0,DODGE:10},
  sk:[
    ['Искривление Времени','PASSIVE',['./assets/heroes/icon_iskrivlenie_vremeni.jpg'],'⏳','Каждое заклинание увеличивает базовый урон на 10%, стакается 5 раундов. При 5 стаках все следующее заклинание кастуется +50% урона.','Стаки: 5 раундов - Бонус: +50% базового урона'],
    ['Ледяное Копьё','W',['./assets/heroes/icon_ledyanoe_kopye.jpg'],'❄','Бросает ледяное копьё в спину своего врага, нанося +250% урона и уменьшает его защиту на 20%.','КД: 3 раундов - Мана: 10 - Урон: 235x2,5 - Защита -20%'],
    ['Сфера Бури','E',['./assets/heroes/icon_sfera_buri.jpg'],'⚡','Создает сферу, которая 3 раунда бьёт молниями ближайших врагов (3 цели) по +160% урона каждый раунд.','КД: 10 раундов - Мана: 20 - Тиков: 3x235x160%'],
    ['Лавина','R',['./assets/heroes/icon_lavina.jpg'],'🏔','Вызывает лавину, которая наносит всем врагам +300% урона.','КД: 15 раундов - Мана: 30 - Урон: 235x3 всем врагам'],
    ['Аннигиляция Времени','T',['./assets/heroes/icon_annigilyatsiya_vremeni.jpg'],'🌌','ULTIMATE: Замораживает время на 2 раунда (враги не могут двигаться/атаковать) (стан), после двух раундов взрыв на +350% урона всем.','КД: 25 раундов - Мана: 50 - Урон: 350% + контроль 2 раундов'],
    ['Аптечка','Y',['./assets/heroes/icon_aptechka.webp'],'✚','Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.','КД: 0 раундов - Мана: 0 - +30% HP и маны, 1 раз за бой, не в PvP'],
    ['Фурия','U',['./assets/heroes/icon_furia.webp'],'🔥','+30% урона на 5 раундов.','КД: 8 раундов - Мана: 20 - +30% DMG 5р'],
    ['Временная Петля','I',['./assets/heroes/icon_vremennaya_petlya.webp'],'⏳','Сразу уменьшает оставшийся КД скиллов W, E, R и U на 3 раунда и даёт +20% макс маны. Ульта T и этот скилл I не затрагиваются.','КД: 20 раундов - Мана: 0 - -3 КД W/E/R/U - +20% макс маны']
  ]
},
'mage-f': {
  n:'VOLCANIC', role:'MAGE - Archmage - Female',
  img:'./assets/heroes/mage-f.webp',
  st:{HP:950,DEF:85,DMG:250,MANA:300,CRIT:22,PARRY:0,DODGE:11},
  sk:[
    ['Сердце Калдеры','PASSIVE',['./assets/heroes/icon_serdtse_kaldery.jpg'],'🌋','Каждое 4 заклинание поджигает землю на 2 раунда нанося 100% урона всем врагам.','КД: 4 - Мана: 20 - Урон: 100% 2 раунда'],
    ['Огненный Шар','W',['./assets/heroes/icon_ognennyy_shar.jpg'],'🔥','Огненный шар наносит 150% урона + поджог 20% урона на 2 раунда. При крите - все враги получают урон.','КД: 4 раунда - Мана: 15 - Урон: 150% + 20% дот'],
    ['Извержение','E',['./assets/heroes/icon_izverzhenie.jpg'],'💥','Взрыв под ногами, отбрасывает всех врагов и наносит 200% урона. Оставляет лаву на 3 раунда: 50% урона за раунд всем врагам.','КД: 12 раундов - Мана: 25 - Урон 200% АОЕ + дот'],
    ['Метеор','R',['./assets/heroes/icon_meteor.jpg'],'☄','Падает метеор нанося 500% урона всем врагам. В следующем раунде ударная волна наносит еще 300% урона всем врагам.','КД: 20 раундов - Мана: 50 - Урон 500% + 300% АОЕ'],
    ['Судный День','T',['./assets/heroes/icon_sudnyy_den.jpg'],'🌋','ULTIMATE: 4 метеора за 4 раунда по области, каждый 200% урона. Последний - суперметеор 400% + поджог земли 50% урона на 2 раунда.','КД: 25 раундов - Мана: 100 - Урон: 1000% АОЕ + дот'],
    ['Аптечка','Y',['./assets/heroes/icon_aptechka.webp'],'✚','Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.','КД: 0 раундов - Мана: 0 - +30% HP и маны, 1 раз за бой, не в PvP'],
    ['Фурия','U',['./assets/heroes/icon_furia.webp'],'🔥','+30% урона на 5 раундов.','КД: 8 раундов - Мана: 20 - +30% DMG 5р'],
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
    ['Зов Стаи','R',['./assets/heroes/icon_zov_stai.jpg'],'🐾','Издает зов волка, который станит 1 врага, все остальные враги получают 200% урона, оглушенный враг получает урон 2 раза.','КД: 15 раундов - Мана: 20 - Волки: 200% АОЕ + стан'],
    ['Альфа Хищник','T',['./assets/heroes/icon_alfa_khishchnik.jpg'],'🌕','ULTIMATE: Превращается в волка на 5 раундов: +50% макс HP, +100% урона. Сам каст не наносит урона и крови. Все атаки во время волка наносят кровотечение 50% истинного урона.','КД: 20 раундов - Мана: 20 - +50% HP +100% урона + 50% истинная кровь от атак, без урона на касте'],
    ['Аптечка','Y',['./assets/heroes/icon_aptechka.webp'],'✚','Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.','КД: 0 раундов - Мана: 0 - +30% HP и маны, 1 раз за бой, не в PvP'],
    ['Панцирь','U',['./assets/heroes/icon_pantsiri.webp'],'🛡','+30% защиты на 5 раундов.','КД: 8 раундов - Мана: 20 - +30% DEF 5р'],
    ['Волчий Рывок','I',['./assets/heroes/icon_volchiy_ryvok.webp'],'🐺','200% урона и +20% шанс парирования на 2 раунда.','КД: 6 раундов - Мана: 10 - Урон 200% - +20% парирование 2р']
  ]
},
'warrior-m': {
  n:'LION WARDEN', role:'SHIELD TANK - Warrior - Male',
  img:'./assets/heroes/warrior-m.webp',
  st:{HP:1600,DEF:180,DMG:180,MANA:220,CRIT:8,PARRY:12,DODGE:0},
  sk:[
    ['Непоколебимая Стена','PASSIVE',['./assets/heroes/icon_nepokolebimaya_stena.jpg'],'🦁','За каждые 5% потерянного HP получает +3% защиты (до 30%). При HP меньше 30% получает щит 15% макс HP на 4 раунда (1 раз за бой).','КД: - - Мана: 0 - Бонус защиты: до 30% - Щит: 15%'],
    ['Удар Льва','W',['./assets/heroes/icon_udar_lva.jpg'],'⚔','Мощный удар щитом, наносит 200% урона + оглушение на 1 раунд.','КД: 8 раундов - Мана: 10 - Стан: 1 раунд - Урон 200%'],
    ['Имперский Бастион','E',['./assets/heroes/icon_imperskiy_bastion.jpg'],'🛡','Поднимает щит на 3 раунда, блокирует 50% урона и отражает 25% урона обратно. Союзники за спиной -20% урона.','КД: 15 раундов - Мана: 30 - Блок: 50% - Отражение 25%'],
    ['Рассекающий удар','R',['./assets/heroes/icon_rassekayushchiy_udar.jpg'],'📯','Удар мечом 200% урона по ближайшему противнику.','КД: 3 раунда - Мана: 5 - Урон 200%'],
    ['Аватар Империи','T',['./assets/heroes/icon_avatar_imperii.jpg'],'👑','ULTIMATE: Неуязвим на 2 раунда, +50% макс HP, +200% урона на 3 раунда. Все враги на поле боя получают 200% урона единожды.','КД: 35 раундов - Мана: 50 - Урон: +200% - HP: +50%'],
    ['Аптечка','Y',['./assets/heroes/icon_aptechka.webp'],'✚','Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.','КД: 0 раундов - Мана: 0 - +30% HP и маны, 1 раз за бой, не в PvP'],
    ['Панцирь','U',['./assets/heroes/icon_pantsiri.webp'],'🛡','+30% защиты на 5 раундов.','КД: 8 раундов - Мана: 20 - +30% DEF 5р'],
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
  tickFighterTimers(p1);
  tickFighterTimers(p2);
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
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function getBossKills(save, loc){
  try{
    var today = bossDayStr();
    var data = save.boss_kills_data;
    if(!data || data.date!==today) return 0;
    return parseInt((data.kills && data.kills[String(loc)])||0)||0;
  }catch(e){ return 0; }
}
function makeFighter(opts){
  return {
    hero: opts.hero||'', isMob: !!opts.isMob, name: opts.name||'',
    baseDmg: opts.baseDmg||0, baseDef: opts.baseDef||0,
    baseCrit: opts.baseCrit||0, baseDodge: opts.baseDodge||0, baseParry: opts.baseParry||0,
    baseMaxHp: opts.maxHp||1000, avatarBonusHp:0, wolfBonusHp:0,
    maxHp: opts.maxHp||1000, hp: opts.hp||1000, maxMana: opts.maxMana||0, mana: opts.mana||0,
    dmgBonus:0, defBonus:0, critBonus:0, dodgeBonus:0, parryBonus:0,
    shield:0, shieldExplodeMult:0, shieldExplodeDone:false,
    blockTurns:0, bastionTurns:0, invulnTurns:0, invisTurns:0,
    fearTurns:0, dmgDown:0, defDown:0, stunTurns:0, stunSkipped:false,
    poisonTurns:0, poisonPct:0, poisonSource:null, bleedTurns:0, bleedPct:0, bleedSource:null, burnTurns:0, burnPct:0,
    burnList:[], lavaList:[],
    lavaTurns:0, lavaPct:0, markTurns:0, hawkEyeTurns:0,
    stormTurns:0, stormPerHit:0, sphereTurns:0, spherePerHit:0,
    meteorTurns:0, meteorMult:0, doomsdayTurns:0, doomsdayCount:0,
    wolfTurns:0, avatarTurns:0, linkTurns:0, prisonTurns:0, prisonMult:0,
    attackCount:0, spellCount:0, nextCrit:false,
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
function effDmg(f, t){
  var m = f.baseDmg * (1 + (f.dmgBonus||0)/100);
  if(f.wolfTurns>0) m *= 2.0;
  if(f.avatarTurns>0) m *= 3.0;
  if(f.hero==='warrior-f' && f.hp < f.maxHp*0.3) m *= 1.5;
  if(f.timeWarpStacks>0) m *= (1 + 0.10*Math.min(5, f.timeWarpStacks));
  if(t && t.markTurns>0) m *= 2.0;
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
function applyStun(f, turns){ if(!f) return; f.stunTurns = Math.max(f.stunTurns||0, turns||1); f.stunSkipped = false; }
function consumeStunSkip(f){ if(!f || !(f.stunTurns>0)) return false; f.stunSkipped = true; return true; }
function applyReflectDamage(battle, attacker, defender, raw, label){
  if(defender && defender.invulnTurns>0) return 0;
  var dmg = Math.max(0, Math.floor(raw));
  if(defender.shield>0 && dmg>0){
    var absorbed = Math.min(defender.shield, dmg);
    defender.shield -= absorbed;
    dmg -= absorbed;
    battle.log.push({turn:battle.turn, msg:(label||'Отражение')+' '+absorbed+' -> '+defender.name+': щит поглотил '+absorbed+' [осталось '+defender.shield+']', type:'shield'});
    if(dmg<=0) return 0;
  }
  if(dmg<=0) return 0;
  defender.hp = Math.max(0, defender.hp - dmg);
  battle.log.push({turn:battle.turn, msg:(label||'Отражение')+' '+dmg+' -> '+defender.name+' [HP '+defender.hp+'/'+defender.maxHp+']', type:'reflect'});
  return dmg;
}

function dealDamage(battle, attacker, defender, raw, opts){
  opts = opts || {};
  var isCounter = !!opts.isCounter;
  var isBasic = !!opts.isBasic;
  var isTrue = !!opts.isTrue;
  var isSummon = !!opts.isSummon;
  var label = opts.label || 'Удар';
  if(defender.invulnTurns>0){
    if(battle) battle._lastCrit = false;
    if(battle) battle._lastMiss = 'invuln';
    if(isSummon) battle.log.push({turn:battle.turn, msg:label+' -> '+defender.name+' неуязвим, урон 0', type:'miss'});
    else battle.log.push({turn:battle.turn, msg:attacker.name+' использовал '+(label||'Атака')+' -> '+defender.name+' неуязвим, урон 0', type:'miss'});
    return 0;
  }
  if(defender.invisTurns>0 && attacker.hawkEyeTurns<=0 && !isTrue && !isCounter){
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
        var counterRaw = Math.floor(defender.baseDmg*3.5);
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
  var bastionRefl = 0;
  if(!isTrue && defender.bastionTurns>0){
    var orig = dmg;
    dmg = Math.floor(dmg*0.5);
    bastionRefl = Math.floor(orig*0.25);
  }
  if(attacker.invisTurns>0 && attacker.hero==='archer-m'){
    attacker.invisTurns = 0;
  }
  if(!isTrue && defender.shield>0 && dmg>0){
    var absorbed = Math.min(defender.shield, dmg);
    defender.shield -= absorbed;
    dmg -= absorbed;
    if(isSummon) battle.log.push({turn:battle.turn, msg:label+' -> '+defender.name+': щит поглотил '+absorbed+' [осталось '+defender.shield+']', type:'shield'});
    else battle.log.push({turn:battle.turn, msg:attacker.name+' использовал '+(label||'Атака')+' -> '+defender.name+': щит поглотил '+absorbed+' [осталось '+defender.shield+']', type:'shield'});
    if(defender.shield<=0 && defender.shieldExplodeMult>0 && !defender.shieldExplodeDone){
      defender.shieldExplodeDone = true;
      var expl = Math.floor(defender.baseDmg*defender.shieldExplodeMult);
      battle.log.push({turn:battle.turn, msg:'Щит взрывается '+expl+' [300%]', type:'skill'});
      applyReflectDamage(battle, defender, attacker, expl, 'Взрыв щита');
    }
    if(dmg<=0){
      if(bastionRefl>0){ applyReflectDamage(battle, defender, attacker, bastionRefl, 'Бастион отражение'); }
      return 0;
    }
  }
  defender.hp = Math.max(0, defender.hp - dmg);
  if(isSummon){ battle.log.push({turn:battle.turn, msg:label+' -> '+defender.name+' получил '+dmg+' урона'+(isCrit?' КРИТ!':'')+' [HP '+defender.hp+'/'+defender.maxHp+']', type: attacker.isMob?'enemy-hit':'hit'}); } else { battle.log.push({turn:battle.turn, msg:attacker.name+' использовал '+label+' -> '+defender.name+' получил '+dmg+' урона'+(isCrit?' КРИТ!':'')+' [HP '+defender.hp+'/'+defender.maxHp+']', type: attacker.isMob?'enemy-hit':'hit'}); }
  if(defender.ashTurns>0 && dmg>0 && attacker!==defender && !isTrue && !(opts && opts.isAsh)){
    var ashDmg = Math.max(1, Math.floor(effDmg(defender, attacker)*0.25));
    var prevCrit = battle ? battle._lastCrit : false;
    var prevMiss = battle ? battle._lastMiss : null;
    dealDamage(battle, defender, attacker, ashDmg, {isTrue:true, isCounter:true, isAsh:true, label:'Пепельный Покров [25% истинный]'});
    if(battle){ battle._lastCrit = prevCrit; battle._lastMiss = prevMiss; }
  }
  if(bastionRefl>0 && defender.hp>=0){ applyReflectDamage(battle, defender, attacker, bastionRefl, 'Бастион отражение'); }
  if(attacker.hero==='warrior-f' && attacker.hp < attacker.maxHp*0.3 && dmg>0){
    var heal = Math.floor(dmg*0.3);
    attacker.hp = Math.min(attacker.maxHp, attacker.hp+heal);
    battle.log.push({turn:battle.turn, msg:'Лайфстил Клятва Стаи +'+heal+' HP', type:'heal'});
  }
  if(defender.linkTurns>0 && dmg>0 && !isCounter){
    var refl2 = Math.floor(dmg*0.3);
    var heal2 = Math.floor(dmg*0.3);
    if(refl2>0) applyReflectDamage(battle, defender, attacker, refl2, 'Линк отражение');
    if(heal2>0){
      defender.hp = Math.min(defender.maxHp, defender.hp+heal2);
      battle.log.push({turn:battle.turn, msg:'Линк хил +'+heal2+' HP', type:'heal'});
    }
  }
  if(defender.hero==='warrior-m' && !defender.passiveShieldUsed && defender.hp < defender.maxHp*0.3 && defender.hp>0){
    defender.passiveShieldUsed = true;
    var sh = Math.floor(defender.maxHp*0.15);
    defender.shield = sh;
    battle.log.push({turn:battle.turn, msg:'Пассивка Непоколебимая Стена: щит '+sh+' на 4р', type:'skill'});
  }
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
  if(ex){ ex.pct=pct; ex.turns=turns; ex.sourceFighter=sourceFighter||null; }
  else f.burnList.push({source:source, pct:pct, turns:turns, sourceFighter:sourceFighter||null});
}
function addLavaDot(f, source, pct, turns, sourceFighter){
  if(!f) return;
  if(!Array.isArray(f.lavaList)) f.lavaList = [];
  var ex = null;
  for(var i=0;i<f.lavaList.length;i++){ if(f.lavaList[i] && f.lavaList[i].source===source){ ex=f.lavaList[i]; break; } }
  if(ex){ ex.pct=pct; ex.turns=turns; ex.sourceFighter=sourceFighter||null; }
  else f.lavaList.push({source:source, pct:pct, turns:turns, sourceFighter:sourceFighter||null});
}

function summonBonusPct(p){
  return (p.summonBonusTurns>0 ? (p.summonBonusPct||0) : 0);
}
function spiritAttack(battle, p, e, count, startIndex, mult){
  var bonus = summonBonusPct(p);
  var m = mult || 2.0;
  for(var i=0;i<count;i++){
    if(e.hp<=0) break;
    dealDamage(battle, p, e, Math.floor(p.baseDmg*m*(1+bonus/100)), {label:'Дух '+((startIndex||0)+i+1)+' ['+Math.round(m*100*(1+bonus/100))+'%]', isSummon:true});
  }
}
function legionAttack(battle, p, e){
  var bonus = summonBonusPct(p);
  for(var i=0;i<p.skeletons;i++){
    if(e.hp<=0) break;
    dealDamage(battle, p, e, Math.floor(p.baseDmg*(1+bonus/100)), {label:'Скелет Легион '+(i+1)+' ['+Math.round(100+bonus)+'%]', isSummon:true});
  }
}
function armyAttack(battle, p, e){
  var bonus = summonBonusPct(p);
  for(var i=0;i<p.skeletonsArmy;i++){
    if(e.hp<=0) break;
    dealDamage(battle, p, e, Math.floor(p.baseDmg*(1+bonus/100)), {label:'Скелет Армии '+(i+1)+' ['+Math.round(100+bonus)+'%]', isSummon:true});
  }
}
function sphereHit(battle, p, e){
  if(e.hp<=0) return;
  dealDamage(battle, p, e, Math.floor(effDmg(p, e)*(p.spherePerHit||160)/100), {label:'Сфера Бури ['+(p.spherePerHit||160)+'%]'} );
}
function stormAttack(battle, p, e){
  for(var i=0;i<3;i++){
    if(e.hp<=0) break;
    var sd = dealDamage(battle, p, e, Math.floor(p.baseDmg*1.5), {label:'Буря Стрел [150%]'} );
    if(sd>0 && e.hp>0 && Math.random()<0.25){
      applyStun(e, 1);
      battle.log.push({turn:battle.turn, msg:'Буря Стрел: стан 1р [25%]', type:'skill'});
    }
  }
}
function doomsdayHit(battle, p, e){
  if(e.hp<=0) return;
  p.doomsdayCount = (p.doomsdayCount||0)+1;
  if(p.doomsdayCount<4){
    dealDamage(battle, p, e, Math.floor(p.baseDmg*2.0), {label:'Судный День метеор '+p.doomsdayCount+' [200%]'} );
  } else {
    dealDamage(battle, p, e, Math.floor(p.baseDmg*4.0), {label:'Суперметеор [400%]'} );
    if(e.hp>0){
      battle.log.push({turn:battle.turn, msg:'Судный День: Поджог земли (Судный День) 50% 2р', type:'skill'});
      applyLavaDot(battle, p, e, 'Судный День', 50, 2);
    }
    p.doomsdayTurns = 0;
  }
}
function tickPoisonDot(battle, target){
  if(target.hp<=0 || target.poisonTurns<=0 || !target.poisonSource) return;
  var raw = Math.floor(target.poisonSource.baseDmg*(target.poisonPct||25)/100);
  dealDamage(battle, target.poisonSource, target, raw, {isTrue:true, label:'Яд ['+(target.poisonPct||25)+'% истинный]'});
}
function tickBleedDot(battle, target){
  if(target.hp<=0 || target.bleedTurns<=0 || !target.bleedSource) return;
  var raw = Math.floor(target.bleedSource.baseDmg*(target.bleedPct||25)/100);
  dealDamage(battle, target.bleedSource, target, raw, {isTrue:true, label:'Кровотечение ['+(target.bleedPct||25)+'% истинный]'});
}
function tickBurnEntry(battle, target, entry){
  if(target.hp<=0 || !entry || entry.turns<=0 || !entry.sourceFighter) return;
  var raw = Math.floor(effDmg(entry.sourceFighter, target)*(entry.pct||20)/100);
  dealDamage(battle, entry.sourceFighter, target, raw, {isTrue:true, label:'Поджог ('+(entry.source||'Огненный Шар')+') ['+(entry.pct||20)+'% истинный]'});
}
function tickLavaEntry(battle, target, entry){
  if(target.hp<=0 || !entry || entry.turns<=0 || !entry.sourceFighter) return;
  var raw = Math.floor(effDmg(entry.sourceFighter, target)*(entry.pct||50)/100);
  dealDamage(battle, entry.sourceFighter, target, raw, {isTrue:true, label:'Поджог земли ('+(entry.source||'Извержение')+') ['+(entry.pct||50)+'% истинный]'});
}
function applyPoisonDot(battle, source, target, pct, turns){
  target.poisonTurns = turns;
  target.poisonPct = pct;
  target.poisonSource = source;
  if(isMassPvp(battle)) tickPoisonDot(battle, target);
}
function applyBleedDot(battle, source, target, pct, turns){
  target.bleedTurns = turns;
  target.bleedPct = pct;
  target.bleedSource = source;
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
  dealDamage(battle, p, e, Math.floor(p.baseDmg*bomb.mult*(1+bonus/100)), {label:'Скелет Подрывник '+(bomb.id||(index+1))+' взрыв ['+Math.round(bomb.mult*100*(1+bonus/100))+'%]', isSummon:true});
}
function bombersTick(battle, p, e){
  if(!Array.isArray(p.skeletonsBomber) || p.skeletonsBomber.length===0) return;
  var left = [];
  for(var b=0;b<p.skeletonsBomber.length;b++){
    var bomb = p.skeletonsBomber[b];
    bomb.turns -= 1;
    if(bomb.turns<=0){
      if(e.hp>0) bomberExplode(battle, p, e, bomb, b);
    } else {
      left.push(bomb);
    }
  }
  p.skeletonsBomber = left;
}
function ownedEffectsBeginTurn(battle, p, e){
  if(!p || p.hp<=0 || !e || e.hp<=0) return;
  if(isMassPvp(battle)){
    if(p.prisonTurns>0){
      var expl = Math.floor(p.baseDmg * (p.prisonMult||3.0));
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
  }
  if(p.meteorTurns>0){
    p.meteorTurns -= 1;
    if(p.meteorTurns<=0){
      var mm = p.meteorMult||3.0;
      dealDamage(battle, p, e, Math.floor(effDmg(p, e)*mm), {label:'Метеор взрыв ['+Math.round(mm*100)+'%]'} );
      if(e.hp<=0) return;
    }
  }
  if(isMassPvp(battle) && p.doomsdayTurns>0) doomsdayHit(battle, p, e);
}
function ownedEffectsEndRound(battle, p, e){
  if(!p || p.hp<=0 || !e || e.hp<=0) return;
  if(p.prisonTurns>0){
    var expl = Math.floor(p.baseDmg * (p.prisonMult||3.0));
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
  var target = null;
  for(var i=0;i<list.length;i++){
    if(list[i] && list[i].hp>0){ target = list[i]; break; }
  }
  if(target) ownedEffectsBeginTurn(battle, fighter, target);
  if(isMassPvp(battle)){
    for(var j=0;j<list.length;j++) tickDotsFromSource(battle, fighter, list[j]);
  }
  return {ok:true, target:target};
}

function afterSkillPassive(battle, attacker, defender){
  if(attacker.hero==='necro-f'){
    if(attacker.spellCount%2===0 && attacker.spellCount>0){
      attacker.spirits = (attacker.spirits||0)+1;
      battle.log.push({turn:battle.turn, msg:'Пассивка Шепот Аметиста: дух '+attacker.spirits+' [200% до конца боя]', type:'skill'});
      if(isMassPvp(battle) && defender && defender.hp>0) spiritAttack(battle, attacker, defender, 1, attacker.spirits-1);
    }
  }
  if(attacker.hero==='mage-f'){
    if(attacker.spellCount%4===0 && attacker.spellCount>0){
      battle.log.push({turn:battle.turn, msg:'Пассивка Сердце Калдеры: Поджог земли (Сердце Калдеры) 100% 2р', type:'skill'});
      applyLavaDot(battle, attacker, defender, 'Сердце Калдеры', 100, 2);
    }
  }
  if(attacker.hero==='mage-m'){
    attacker.timeWarpStacks = Math.min(5, (attacker.timeWarpStacks||0)+1);
    battle.log.push({turn:battle.turn, msg:'Пассивка Искривление Времени: стак '+attacker.timeWarpStacks+' [+10% урона]', type:'skill'});
  }
}

function executeSkill(battle, attacker, defender, key, skillInfos){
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
  var baseDmg = effDmg(attacker, defender);
  if(key==='Q'){
    attacker.attackCount = (attacker.attackCount||0)+1;
    var dmgRaw = baseDmg;
    var dealt = dealDamage(battle, attacker, defender, dmgRaw, {isBasic:true, label:'Атака'});
    if(hero==='archer-m' && attacker.attackCount%4===0){
      defender.markTurns = 2;
      battle.log.push({turn:battle.turn, msg:'Пассивка Метка Тени: метка 2р [+100% урона]', type:'skill'});
    }
    if(hero==='warrior-f' && attacker.wolfTurns>0 && defender.hp>0){
      battle.log.push({turn:battle.turn, msg:'Волк: кровотечение 50% истинный 2р', type:'skill'});
      applyBleedDot(battle, attacker, defender, 50, 2);
    }
    if(defender.hp<=0 && defender.markTurns>0 && hero==='archer-m'){
      attacker.mana = Math.min(attacker.maxMana, attacker.mana+15);
      battle.log.push({turn:battle.turn, msg:'Метка: убийство +15 маны', type:'heal'});
    }
    return {ok:true, dealt:dealt};
  }
  if(key==='Y'){
    attacker.medkitUsed = true;
    var healHp = Math.floor(attacker.maxHp*0.30);
    var healMana = Math.floor(attacker.maxMana*0.30);
    attacker.hp = Math.min(attacker.maxHp, attacker.hp+healHp);
    attacker.mana = Math.min(attacker.maxMana, attacker.mana+healMana);
    battle.log.push({turn:battle.turn, msg:'Аптечка: +'+healHp+' HP и +'+healMana+' маны [HP '+attacker.hp+'/'+attacker.maxHp+', мана '+attacker.mana+'/'+attacker.maxMana+']', type:'heal'});
    return {ok:true};
  }
  if(key==='U'){
    if(isTankHero(hero)){
      attacker.pantsirTurns = 5;
      battle.log.push({turn:battle.turn, msg:'Панцирь: +30% защиты на 5р', type:'skill'});
    } else {
      attacker.furiaTurns = 5;
      battle.log.push({turn:battle.turn, msg:'Фурия: +30% урона на 5р', type:'skill'});
    }
    return {ok:true};
  }
  attacker.spellCount = (attacker.spellCount||0)+1;
  if(key==='I'){
    if(hero==='necro-f'){
      var spiritCount = attacker.spirits||0;
      if(spiritCount>0){
        battle.log.push({turn:battle.turn, msg:'Резонанс Душ: '+spiritCount+' дух(ов) бьют сразу, каждый 150%', type:'skill'});
        spiritAttack(battle, attacker, defender, spiritCount, 0, 1.5);
      } else {
        battle.log.push({turn:battle.turn, msg:'Резонанс Душ: духов пока нет', type:'skill'});
      }
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(hero==='necro-m'){
      var dChill = dealDamage(battle, attacker, defender, Math.floor(baseDmg*1.5), {label:'Могильный Холод [150%]'} );
      if(dChill>0 && defender.hp>0){ defender.graveChillTurns = 3; battle.log.push({turn:battle.turn, msg:'Могильный Холод: -15% урона врага 3р', type:'skill'}); }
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
        if(dArrow>0){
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
      afterSkillPassive(battle, attacker, defender);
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
      defender.fearTurns = 2;
      attacker.mana = Math.min(attacker.maxMana, attacker.mana+5);
      battle.log.push({turn:battle.turn, msg:'Страх Душ: -20% урона врага 2р +5 маны', type:'skill'});
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(key==='E'){
      applyStun(defender, 1);
      attacker.prisonMult = 3.0;
      if(isMassPvp(battle)){
        attacker.prisonTurns = 0;
        battle.log.push({turn:battle.turn, msg:'Аметистовая Тюрьма: взрыв 300% сразу + стан 1р', type:'skill'});
        dealDamage(battle, attacker, defender, Math.floor(attacker.baseDmg*3.0), {label:'Взрыв Тюрьмы [300%]'});
      } else {
        attacker.prisonTurns = 1;
        battle.log.push({turn:battle.turn, msg:'Аметистовая Тюрьма: клетка 1р, взрыв 300% в конце раунда + стан 1р', type:'skill'});
      }
      afterSkillPassive(battle, attacker, defender);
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
        if(d>0) anyHit=true;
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
      var dKop = dealDamage(battle, attacker, defender, Math.floor(baseDmg*1.5), {label:'Костяное Копьё [150%]'});
      if(dKop>0){ attacker.summonBonusTurns = 2; attacker.summonBonusPct = 25; battle.log.push({turn:battle.turn, msg:'Уязвимость Костей: +25% урона от саммонов 2р', type:'skill'}); }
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
        bomberExplode(battle, attacker, defender, {id:1, mult:2.0}, 0);
      } else {
        attacker.skeletonsBomber.push({id:1, turns:1, mult:2.0});
        attacker.skeletonsBomber.push({id:2, turns:2, mult:3.0});
        battle.log.push({turn:battle.turn, msg:'Поднять Мёртвых: 2 подрывника - взрыв 200% в конце 1 раунда и 300% в конце 2 раунда', type:'skill'});
      }
      return {ok:true};
    }
    if(key==='T'){
      attacker.skeletonsArmy = 5; attacker.skeletonsArmyTurns = 3;
      battle.log.push({turn:battle.turn, msg:'Армия Погибели: 5 скелетов на 3р [100% каждый, игнор 25% защиты]', type:'skill'});
      if(isMassPvp(battle)) armyAttack(battle, attacker, defender);
      return {ok:true};
    }
  }
  if(hero==='archer-f'){
    if(key==='W'){
      var d1 = dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Двойной Выстрел 1 [200%]'});
      var d2 = 0;
      if(defender.hp>0) d2 = dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Двойной Выстрел 2 [200%]'});
      if(d1>0 && d2>0 && defender.hp>0){
        battle.log.push({turn:battle.turn, msg:'Кровотечение 25% истинный 2р [обе стрелы попали]', type:'skill'});
        applyBleedDot(battle, attacker, defender, 25, 2);
      }
      return {ok:true};
    }
    if(key==='E'){
      var dLiana = dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Ядовитая Лиана [200%]'});
      if(dLiana>0){ applyStun(defender, 1); battle.log.push({turn:battle.turn, msg:'Яд 25% истинный 3р + стан 1р', type:'skill'}); applyPoisonDot(battle, attacker, defender, 25, 3); }
      return {ok:true};
    }
    if(key==='R'){
      attacker.hawkEyeTurns = 4;
      battle.log.push({turn:battle.turn, msg:'Глаз Ястреба 4р: +25% крит, игнор 20% брони, видит инвиз', type:'skill'});
      return {ok:true};
    }
    if(key==='T'){
      attacker.stormTurns = 3; attacker.stormPerHit = 150;
      battle.log.push({turn:battle.turn, msg:'Буря Стрел: 9 стрел за 3р, каждая 150% + 25% стан', type:'skill'});
      if(isMassPvp(battle)) stormAttack(battle, attacker, defender);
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
      var dPriz = dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Призрачная Стрела [200%]'});
      if(dPriz>0 && Math.random() < 0.33){
        applyStun(defender, 1);
        battle.log.push({turn:battle.turn, msg:'Призрачная Стрела: стан 1р [33%]', type:'skill'});
      }
      return {ok:true};
    }
    if(key==='T'){
      var tot=0;
      for(var j=0;j<7;j++){
        var dd = dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Стрела Бездны '+(j+1)+' [200%]'});
        tot+=dd;
        if(defender.hp<=0) break;
      }
      return {ok:true};
    }
  }
  if(hero==='mage-m'){
    if(key==='W'){
      var dLed = dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.5), {label:'Ледяное Копьё [250%]'});
      if(dLed>0){ defender.defDown = 20; battle.log.push({turn:battle.turn, msg:'Ледяное Копьё: защита врага -20%', type:'skill'}); }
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
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*3.0), {label:'Лавина [300%]'});
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(key==='T'){
      applyStun(defender, 2);
      attacker.meteorTurns = 2; attacker.meteorMult = 3.5;
      battle.log.push({turn:battle.turn, msg:'Аннигиляция Времени: стан 2р, взрыв 350% после двух раундов при ходе героя', type:'skill'});
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
  }
  if(hero==='mage-f'){
    if(key==='W'){
      var dOgn = dealDamage(battle, attacker, defender, Math.floor(baseDmg*1.5), {label:'Огненный Шар [150%]'});
      if(dOgn>0){
        if(battle._lastCrit){
          battle.log.push({turn:battle.turn, msg:'Поджог земли (Огненный Шар) 20% 2р', type:'skill'});
          applyLavaDot(battle, attacker, defender, 'Огненный Шар', 20, 2);
        } else {
          battle.log.push({turn:battle.turn, msg:'Поджог (Огненный Шар) 20% 2р', type:'skill'});
          applyBurnDot(battle, attacker, defender, 'Огненный Шар', 20, 2);
        }
      }
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(key==='E'){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Извержение [200%]'});
      battle.log.push({turn:battle.turn, msg:'Поджог земли (Извержение) 50% 3р', type:'skill'});
      applyLavaDot(battle, attacker, defender, 'Извержение', 50, 3);
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(key==='R'){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*5.0), {label:'Метеор [500%]'});
      attacker.meteorTurns = 1; attacker.meteorMult = 3.0;
      battle.log.push({turn:battle.turn, msg:'Ударная волна 300% в следующем раунде при ходе героя', type:'skill'});
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(key==='T'){
      attacker.doomsdayTurns = 4; attacker.doomsdayCount = 0;
      battle.log.push({turn:battle.turn, msg:'Судный День: 4 метеора за 4р, каждый 200%, последний 400% + поджог 50% 2р', type:'skill'});
      if(isMassPvp(battle)) doomsdayHit(battle, attacker, defender);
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
      var dZ1 = dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Зов Стаи 1 [200%]'});
      var dZ2 = 0;
      if(defender.hp>0) dZ2 = dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Зов Стаи 2 [200%]'});
      if(dZ1>0 || dZ2>0){ applyStun(defender, 1); battle.log.push({turn:battle.turn, msg:'Зов Стаи: стан 1р', type:'skill'}); }
      return {ok:true};
    }
    if(key==='T'){
      attacker.wolfTurns = 5;
      if(!attacker.wolfBonusHp){
        attacker.wolfBonusHp = Math.floor(baseMaxHpOf(attacker)*0.5);
        attacker.maxHp += attacker.wolfBonusHp;
        attacker.hp += attacker.wolfBonusHp;
      }
      battle.log.push({turn:battle.turn, msg:'Альфа Хищник 5р: +50% макс HP, +100% урона, атаки - кровотечение 50% истинный', type:'skill'});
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
      battle.log.push({turn:battle.turn, msg:'Имперский Бастион 3р: блок 50% урона, отражение 25%', type:'skill'});
      return {ok:true};
    }
    if(key==='R'){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Рассекающий удар [200%]'});
      return {ok:true};
    }
    if(key==='T'){
      attacker.invulnTurns = 2;
      attacker.avatarTurns = 3;
      if(!attacker.avatarBonusHp){
        attacker.avatarBonusHp = Math.floor(baseMaxHpOf(attacker)*0.5);
        attacker.maxHp += attacker.avatarBonusHp;
        attacker.hp += attacker.avatarBonusHp;
      }
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Аватар Империи [200%] всем'});
      battle.log.push({turn:battle.turn, msg:'Аватар Империи: неуязвим 2р, +50% HP, +200% урона 3р', type:'skill'});
      return {ok:true};
    }
  }
  battle.log.push({turn:battle.turn, msg:'Неизвестный скилл '+hero+' буква '+key, type:'miss'});
  return {ok:false, error:'Неизвестный скилл'};
}

function tickFighterTimers(ff){
  if(ff.stunTurns>0 && ff.stunSkipped){ ff.stunTurns -= 1; ff.stunSkipped = false; }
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
  if(ff.invulnTurns>0) ff.invulnTurns -= 1;
  if(ff.invisTurns>0) ff.invisTurns -= 1;
  if(ff.hawkEyeTurns>0) ff.hawkEyeTurns -= 1;
  if(ff.wolfTurns>0){
    ff.wolfTurns -= 1;
    if(ff.wolfTurns<=0 && ff.wolfBonusHp){
      ff.maxHp -= ff.wolfBonusHp;
      ff.wolfBonusHp = 0;
      if(ff.hp>ff.maxHp) ff.hp = ff.maxHp;
    }
  }
  if(ff.avatarTurns>0){
    ff.avatarTurns -= 1;
    if(ff.avatarTurns<=0 && ff.avatarBonusHp){
      ff.maxHp -= ff.avatarBonusHp;
      ff.avatarBonusHp = 0;
      if(ff.hp>ff.maxHp) ff.hp = ff.maxHp;
    }
  }
  if(ff.linkTurns>0) ff.linkTurns -= 1;
  if(ff.furiaTurns>0) ff.furiaTurns -= 1;
  if(ff.pantsirTurns>0) ff.pantsirTurns -= 1;
  if(ff.graveChillTurns>0) ff.graveChillTurns -= 1;
  if(ff.lionRoarTurns>0) ff.lionRoarTurns -= 1;
  if(ff.deathMarkTurns>0) ff.deathMarkTurns -= 1;
  if(ff.ashTurns>0) ff.ashTurns -= 1;
  if(ff.wolfLungeParryTurns>0) ff.wolfLungeParryTurns -= 1;
  if(ff.defDown>0) ff.defDown = 0;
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
  if(!isMassPvp(battle) && (!opts || !opts.skipEndRound)){
    if(p && e){
      ownedEffectsEndRound(battle, p, e);
      dotsEndRound(battle, p, e);
      ownedEffectsEndRound(battle, e, p);
      dotsEndRound(battle, e, p);
    }
  }
  if(!opts || !opts.skipTimers){
    if(p) tickFighterTimers(p);
    if(e) tickFighterTimers(e);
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
  var seen = [];
  for(var i=0;i<entries.length;i++){
    var fighter = entries[i] && entries[i].fighter;
    if(!fighter) continue;
    if(seen.indexOf(fighter)!==-1) continue;
    seen.push(fighter);
    tickFighterTimers(fighter);
    tickCooldowns(fighter);
  }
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
    var _expLvl = Math.max(0, newInfo.lvl-1) + Math.floor(newInfo.lvl/10);
    if(curPoints < _expLvl) curPoints = _expLvl;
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
    if(extraGold>0) save.gold = (parseInt(save.gold||0)||0) + extraGold;
    save.stat_points = curPoints;
    save.stat_milestones_claimed = claimed;
    out.leveled = true; out.points = diff; out.extraPoints = extraPoints; out.extraGold = extraGold; out.newMilestones = newMilestones; out.totalPoints = curPoints;
  }
  return out;
}
function ensureMissionStats(save){
  if(!save.mission_stats){
    var today = new Date().toISOString().slice(0,10);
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
    maxHp:cur.HP, hp:startHp, maxMana:cur.MANA, mana:startMana
  });
  var mob = makeFighter({
    hero:'mob', isMob:true, name:enemyData.name,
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
  if((guildBonus.XP||0)>0) xpReward = Math.round(xpReward*(1+(guildBonus.XP||0)/100));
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
  battle.rewards = {gold:goldReward, xp:xpReward, baseGold:baseGold, baseXp:baseXp, drops:drop, levelUp:lvlUp, kills:save.kills};
  battle.log.push({turn:battle.turn, msg:'ПОБЕДА! '+enemyData.name+' убит! +'+goldReward+' золота, +'+xpReward+' опыта', type:'win'});
  return battle.rewards;
}
function handleLose(battle){
  var p = battle.player;
  var save = battle.save;
  var enemyData = battle.enemyData;
  var xpReward = enemyData && enemyData.xp ? Math.floor(parseInt(enemyData.xp)*0.5) : 0;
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
  battle.rewards = {gold:0, xp:xpReward, baseGold:0, baseXp:xpReward, drops:{resources:[], potions:[]}, levelUp:lvlUp, kills:save.kills||0};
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
  if(key==='T'){
    try{
      var _ms = ensureMissionStats(battle.save);
      _ms.ult_uses = (_ms.ult_uses||0)+1;
      battle.save.mission_stats = _ms;
    }catch(err){}
  }
  if(p.hp<=0){ handleLose(battle); return {ok:true, state:getPublicState(battle)}; }
  if(e.hp<=0){ handleWin(battle); return {ok:true, state:getPublicState(battle)}; }
  beginFighterTurn(battle, p, [e]);
  if(e.hp<=0){ handleWin(battle); return {ok:true, state:getPublicState(battle)}; }
  if(p.hp<=0){ handleLose(battle); return {ok:true, state:getPublicState(battle)}; }
  var res = executeSkill(battle, p, e, key, battle.skillInfos);
  if(!res.ok){
    return {ok:false, error:res.error, state:getPublicState(battle)};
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
    player:{name:p.name, hp:p.hp, maxHp:p.maxHp, mana:p.mana, maxMana:p.maxMana, shield:p.shield, cd:{Q:p.cd.Q||0,W:p.cd.W||0,E:p.cd.E||0,R:p.cd.R||0,T:p.cd.T||0,Y:p.cd.Y||0,U:p.cd.U||0,I:p.cd.I||0}, spirits:p.spirits||0, skeletons:p.skeletons||0},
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
    makeFighter:makeFighter, executeSkill:executeSkill, beginFighterTurn:beginFighterTurn, isMassPvp:isMassPvp,
    isTankHero:isTankHero, applyStun:applyStun, consumeStunSkip:consumeStunSkip,
    tickRoundTimers:tickRoundTimers, tickRoundTimersMass:tickRoundTimersMass,
    pvpEndRoundEffects:pvpEndRoundEffects,
    endRoundEffects:endRoundEffects, endRoundEffectsMass:endRoundEffectsMass,
    HEROES:HEROES, ENEMIES:ENEMIES, STAMINA_COSTS:STAMINA_COSTS
  };
}

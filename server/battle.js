// ВОЛАНД - ДВИЖОК БОЯ НА СЕРВЕРЕ - версия 2
// Раунд это заголовок один раз, а не приписка к каждой строке. Дубль имени врага убран. Иконка атаки из файла.
// Один мозг боя на сервере. Без window, без document, без localStorage.
// Страницы только показывают и шлют действие. Сервер считает.
// Данные героев и врагов - из assets/js/db/heroes.js и enemies.js, как есть.
// Ядро боя - из pvp-engine версия 3: dealDamage плюс endRoundEffects.
// ПВЕ часть - из engine.js версия 1: локация, стадия, награды, лут, киллы, миссии, гильдия.
// Мана и КД - только из heroes.js, без запасных значений. Если нет в heroes.js - ошибка в лог, а не выдумка.

function rand(a,b){ return Math.floor(Math.random()*(b-a+1))+a; }

const HEROES = {
'necro-f': {
  n:'AMETHYST', role:'MAGE - Necro - Female',
  img:'./assets/heroes/necro-f.webp',
  st:{HP:1000,DEF:100,DMG:240,MANA:280,CRIT:15,PARRY:0,DODGE:12},
  sk:[
    ['Шепот Аметиста','PASSIVE',['./assets/heroes/icon_shepot_ametista.jpg'],'🔮','Каждое 2-е заклинание призывает аметистового духа до конца боя. Дух бьёт на 200% урона заклинателя.','Дух: 200% урона'],
    ['Проклятие Душ','1',['./assets/heroes/icon_proklyatie_dush.jpg'],'💜','Луч света наносит 200% урона + крадет 5 маны у врага и накладывает Страх Душ: -20% урона врага на 2 раунда.','КД: 3 раундов - Мана: 10 - -20% урона врага 2р'],
    ['Аметистовая Тюрьма','2',['./assets/heroes/icon_ametistovaya_tyurma.jpg'],'👻','Призыватель заключает всех врагов в клетку на 1 раунд. В конце раунда клетка взрывается нанося всем 300% урона.','КД: 10 раундов - Мана: 15 - Контроль: Стан АОЕ 1 раунд'],
    ['Похищение Жизни','3',['./assets/heroes/icon_pokhishchenie_zhizni.jpg'],'💀','Связь с врагом на 4 раунда: 30% урона, который ты получаешь, отражается во врага, и 30% урона врага хилит тебя.','КД: 18 раундов - Мана: 30 - 30% получаемого урона - отдача 30% лайфстил'],
    ['Аметистовый Закат','4',['./assets/heroes/icon_ametistovyy_zakat.jpg'],'🌌','ULTIMATE: Выпускает 5 аметистовых душ, каждая ищет врага и наносит 200% урона + станит на 1 раунд. Если враг один - все 5 попадают в него.','КД: 25 раундов - Мана: 100 - Урон: до 1000% + стан 1 раунд']
  ]
},
'necro-m': {
  n:'GRAVELORD', role:'TANK - Necro - Male',
  img:'./assets/heroes/necro-m.webp',
  st:{HP:1150,DEF:110,DMG:200,MANA:260,CRIT:10,PARRY:8,DODGE:0},
  sk:[
    ['Костяной Легион','PASSIVE',['./assets/heroes/icon_kostyanoy_legion.jpg'],'🦴','Каждый раунд призывается по 1 скелету помощнику (макс 3). Скелеты наследуют 100% твоего урона. Скелеты игнорируют 25% защиты противника. Скелеты бессмертны и воюют до конца боя.','Скелет 100% урона - Игнор 25% защиты - Макс скелетов: 3'],
    ['Костяное Копьё','1',['./assets/heroes/icon_kostyanoe_kopye.jpg'],'☠','Бросает кость, наносит +150% урона и накладывает Уязвимость Костей: +25% урон от саммонов на 2 раунда.','КД: 4 раунда - Мана: 15 - +25% урона от саммонов'],
    ['Костяной Щит','2',['./assets/heroes/icon_kostyanoy_shchit.jpg'],'🛡','Призывает щит из костей: 20% макс HP. При разрушении взрывается, нанося +300% урона всем врагам.','КД: 10 раундов - Мана: 30 - Щит: 20% HP - Урон +300% АОЕ'],
    ['Поднять Мёртвых','3',['./assets/heroes/icon_podnyat_mertvykh.jpg'],'👥','Воскрешает 2 скелетов подрывников. В 1 раунде 1 скелет взрывается и наносит 200% урона всем. Второй скелет взрывается во 2 раунде и наносит 300% урона всем.','КД: 18 раундов - Мана: 30 - Саммоны: 2'],
    ['Армия Погибели','4',['./assets/heroes/icon_armiya_pogibeli.jpg'],'💀','ULTIMATE: Призывает 5 скелетов на 3 раунда. Каждый скелет имеет 100% урона призывателя. Скелеты игнорируют 25% защиты противника.','КД: 25 раундов - Мана: 100 - Игнор 25% защиты - Титан 200% урона']
  ]
},
'archer-f': {
  n:'WILD PATH', role:'RANGER - Archer - Female',
  img:'./assets/heroes/archer-f.webp',
  st:{HP:980,DEF:90,DMG:210,MANA:200,CRIT:25,PARRY:0,DODGE:20},
  sk:[
    ['Тропы Зверя','PASSIVE',['./assets/heroes/icon_tropy_zverya.jpg'],'🐾','При уклонении, следующий удар 100% критический.','КД: - - Мана: 0'],
    ['Двойной Выстрел','1',['./assets/heroes/icon_dvoynoy_vystrel.jpg'],'🎯','Выстреливает 2 стрелы по 200% урона каждая. Если обе попали в одну цель - кровотечение 25% урона игнорируя защиту на 2 раунда.','КД: 3 раунда - Мана: 5 - Урон: 400% + дот истинный 2р'],
    ['Ядовитая Лиана','2',['./assets/heroes/icon_yadovitaya_liana.jpg'],'🌿','Бросает лиану в ближайшего врага нанося ему 200% урона. Враг оглушается на 1 раунд и отравляется на 3 раунда. Отравленный враг получает 25% урона игнорируя защиту в течение 3 раундов.','КД: 10 раундов - Мана: 15 - Урон 200% + стан 1р + яд 25% истинный 3р'],
    ['Глаз Ястреба','3',['./assets/heroes/icon_glaz_yastreba.jpg'],'🦅','На 4 раунда видит всех врагов в радиусе (даже в инвизе) и получает +25% крит шанс. Атаки игнорируют 20% брони.','КД: 20 раундов - Мана: 20 - Крит: +25%'],
    ['Буря Стрел','4',['./assets/heroes/icon_burya_strel.jpg'],'🌪','ULTIMATE: Прыжок в воздух, 9 стрел за 3 раунда по области. Каждая 150% урона + 25% шанс стана на 1 раунд.','КД: 25 раундов - Мана: 30 - Урон: до 1350% + стан']
  ]
},
'archer-m': {
  n:'DARK RANGER', role:'RANGER - Archer - Male',
  img:'./assets/heroes/archer-m.webp',
  st:{HP:1020,DEF:95,DMG:230,MANA:210,CRIT:20,PARRY:0,DODGE:18},
  sk:[
    ['Метка Тени','PASSIVE',['./assets/heroes/icon_metka_teni.jpg'],'👁','Каждая 4-я атака накладывает Метку Тени на 2 раунда. Отмеченные цели получают +100% урона от твоих стрел. Убийство отмеченной цели восстанавливает 15 маны.','КД: - - Мана: 0 - +100% 2 раунда'],
    ['Беглый выстрел','1',['./assets/heroes/icon_begliy_vistrel.jpg'],'🏹','Стреляет по ближайшему врагу, нанося 200% урона.','КД: 3 раунда - Мана: 5 - Урон: 200%'],
    ['Шаг в Ничто','2',['./assets/heroes/icon_shag_v_nichto.jpg'],'🌑','Становится невидимым на 3 раунда. Следующая атака в инвизе критует гарантированно и снимает эффект инвиза.','КД: 20 раундов - Мана: 25'],
    ['Призрачная Стрела','3',['./assets/heroes/icon_prizrachnaya_strela.jpg'],'💫','Выпускает стрелу, проходящую сквозь врагов. Наносит 200% урона и оглушает на 1 раунд с вероятностью 33%. Пронзает до 3 целей.','КД: 5 раундов - Мана: 20 - Урон: 200% + стан 33%'],
    ['Залп Бездны','4',['./assets/heroes/icon_zalp_bezdny.jpg'],'🌌','ULTIMATE: Выпускает 7 стрел. Каждая стрела наносит 200% урона одному противнику. Если цель одна - весь урон попадает в нее 1400% урона.','КД: 25 раундов - Мана: 40 - Урон: 1400% (7x200%)']
  ]
},
'mage-m': {
  n:'AZURE SAGE', role:'MAGE - Archmage - Male',
  img:'./assets/heroes/mage-m.webp',
  st:{HP:900,DEF:80,DMG:260,MANA:320,CRIT:18,PARRY:0,DODGE:10},
  sk:[
    ['Искривление Времени','PASSIVE',['./assets/heroes/icon_iskrivlenie_vremeni.jpg'],'⏳','Каждое заклинание увеличивает базовый урон на 10%, стакается 5 раундов. При 5 стаках все следующее заклинание кастуется +50% урона.','Стаки: 5 раундов - Бонус: +50% базового урона'],
    ['Ледяное Копьё','1',['./assets/heroes/icon_ledyanoe_kopye.jpg'],'❄','Бросает ледяное копьё в спину своего врага, нанося +250% урона и уменьшает его защиту на 20%.','КД: 3 раундов - Мана: 10 - Урон: 235x2,5 - Защита -20%'],
    ['Сфера Бури','2',['./assets/heroes/icon_sfera_buri.jpg'],'⚡','Создает сферу, которая 3 раунда бьёт молниями ближайших врагов (3 цели) по +160% урона каждый раунд.','КД: 10 раундов - Мана: 20 - Тиков: 3x235x160%'],
    ['Лавина','3',['./assets/heroes/icon_lavina.jpg'],'🏔','Вызывает лавину, которая наносит всем врагам +300% урона.','КД: 15 раундов - Мана: 30 - Урон: 235x3 всем врагам'],
    ['Аннигиляция Времени','4',['./assets/heroes/icon_annigilyatsiya_vremeni.jpg'],'🌌','ULTIMATE: Замораживает время на 2 раунда (враги не могут двигаться/атаковать) (стан), затем взрыв на +350% урона всем.','КД: 25 раундов - Мана: 50 - Урон: 350% + контроль 2 раундов']
  ]
},
'mage-f': {
  n:'VOLCANIC', role:'MAGE - Archmage - Female',
  img:'./assets/heroes/mage-f.webp',
  st:{HP:950,DEF:85,DMG:250,MANA:300,CRIT:22,PARRY:0,DODGE:11},
  sk:[
    ['Сердце Калдеры','PASSIVE',['./assets/heroes/icon_serdtse_kaldery.jpg'],'🌋','Каждое 4 заклинание поджигает землю на 2 раунда нанося 100% урона всем врагам.','КД: 4 - Мана: 20 - Урон: 100% 2 раунда'],
    ['Огненный Шар','1',['./assets/heroes/icon_ognennyy_shar.jpg'],'🔥','Огненный шар наносит 150% урона + поджог 20% урона на 2 раунда. При крите - все враги получают урон.','КД: 4 раунда - Мана: 15 - Урон: 150% + 20% дот'],
    ['Извержение','2',['./assets/heroes/icon_izverzhenie.jpg'],'💥','Взрыв под ногами, отбрасывает всех врагов и наносит 200% урона. Оставляет лаву на 3 раунда: 50% урона за раунд всем врагам.','КД: 12 раундов - Мана: 25 - Урон 200% АОЕ + дот'],
    ['Метеор','3',['./assets/heroes/icon_meteor.jpg'],'☄','Падает метеор нанося 500% урона всем врагам. В следующем раунде ударная волна наносит еще 300% урона всем врагам.','КД: 20 раундов - Мана: 50 - Урон 500% + 300% АОЕ'],
    ['Судный День','4',['./assets/heroes/icon_sudnyy_den.jpg'],'🌋','ULTIMATE: 4 метеора за 4 раунда по области, каждый 200% урона. Последний - суперметеор 400% + поджог земли 50% урона на 2 раунда.','КД: 25 раундов - Мана: 100 - Урон: 1000% АОЕ + дот']
  ]
},
'warrior-f': {
  n:'IRON VOW', role:'SHIELD TANK - Warrior - Female',
  img:'./assets/heroes/warrior-f.webp',
  st:{HP:1500,DEF:160,DMG:175,MANA:180,CRIT:12,PARRY:12,DODGE:0},
  sk:[
    ['Клятва Стаи','PASSIVE',['./assets/heroes/icon_klyatva_stai.jpg'],'🐺','При HP меньше 30% урон +50% и +30% лайфстил от нанесенного урона.','КД: - - Мана: 0'],
    ['Рассекающий Волк','1',['./assets/heroes/icon_rassekayushchiy_volk.jpg'],'🗡','2 удара мечом по 200% урона каждый.','КД: 3 раунда - Мана: 5 - Урон: 400%'],
    ['Щит Волчьего Вожака','2',['./assets/heroes/icon_shchit_volchego_vozhaka.jpg'],'🛡','Поднимает щит с волком на 4 раунда, блокирует урон с вероятностью 50%. Успешный блок дает контратаку на 350% урона.','КД: 15 раундов - Мана: 20 - Блок: 50%'],
    ['Зов Стаи','3',['./assets/heroes/icon_zov_stai.jpg'],'🐾','Издает зов волка, который станит 1 врага, все остальные враги получают 200% урона, оглушенный враг получает урон 2 раза.','КД: 15 раундов - Мана: 20 - Волки: 200% АОЕ + стан'],
    ['Альфа Хищник','4',['./assets/heroes/icon_alfa_khishchnik.jpg'],'🌕','ULTIMATE: Превращается в волка на 5 раундов: +50% макс HP, +30% урона. Сам каст не наносит урона и крови. Все атаки во время волка наносят кровотечение 50% истинного урона.','КД: 20 раундов - Мана: 20 - +50% HP +30% урона + 50% истинная кровь от атак, без урона на касте']
  ]
},
'warrior-m': {
  n:'LION WARDEN', role:'SHIELD TANK - Warrior - Male',
  img:'./assets/heroes/warrior-m.webp',
  st:{HP:1600,DEF:180,DMG:180,MANA:220,CRIT:8,PARRY:12,DODGE:0},
  sk:[
    ['Непоколебимая Стена','PASSIVE',['./assets/heroes/icon_nepokolebimaya_stena.jpg'],'🦁','За каждые 5% потерянного HP получает +3% защиты (до 30%). При HP меньше 30% получает щит 15% макс HP на 4 раунда (1 раз за бой).','КД: - - Мана: 0 - Бонус защиты: до 30% - Щит: 15%'],
    ['Удар Льва','1',['./assets/heroes/icon_udar_lva.jpg'],'⚔','Мощный удар щитом, наносит 200% урона + оглушение на 1 раунд.','КД: 8 раундов - Мана: 10 - Стан: 1 раунд - Урон 200%'],
    ['Имперский Бастион','2',['./assets/heroes/icon_imperskiy_bastion.jpg'],'🛡','Поднимает щит на 3 раунда, блокирует 50% урона и отражает 25% урона обратно. Союзники за спиной -20% урона.','КД: 15 раундов - Мана: 30 - Блок: 50% - Отражение 25%'],
    ['Рассекающий удар','3',['./assets/heroes/icon_rassekayushchiy_udar.jpg'],'📯','Удар мечом 200% урона по ближайшему противнику.','КД: 3 раунда - Мана: 5 - Урон 200%'],
    ['Аватар Империи','4',['./assets/heroes/icon_avatar_imperii.jpg'],'👑','ULTIMATE: Неуязвим на 2 раунда, +50% макс HP, +200% урона на 3 раунда. Все враги на поле боя получают 200% урона единожды.','КД: 35 раундов - Мана: 50 - Урон: +200% - HP: +50%']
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
  if(heroId==='warrior-f' || heroId==='warrior-m'){ cur.DODGE = 0; }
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
  var out = [];
  for(var i=0;i<hero.sk.length;i++){
    var sk = hero.sk[i];
    var full = (sk[4]||'')+' '+(sk[5]||'');
    var mana = null, cd = null;
    if(i===0){ mana = 0; cd = 0; }
    else { mana = parseMana(full); cd = parseCd(full); }
    out.push({name:sk[0], num:sk[1], icons:sk[2]||[], emoji:sk[3]||'', desc:sk[4]||'', short:sk[5]||'', mana:mana, cd:cd, full:full});
  }
  return out;
}


function pvpEndRoundEffects(battle){
  var p1 = battle.player;
  var p2 = battle.enemy;
  if(!p1 || !p2) return;
  var tmp1 = {player:p1, enemy:p2, turn:battle.turn, log:battle.log};
  endRoundEffects(tmp1, {skipTimers:true, skipMana:true, skipTurn:true});
  var tmp2 = {player:p2, enemy:p1, turn:battle.turn, log:battle.log};
  endRoundEffects(tmp2, {skipMana:true, skipTurn:true});
  [p1,p2].forEach(function(ff){ for(var ci=0;ci<ff.cd.length;ci++){ if(ff.cd[ci]>0) ff.cd[ci] -= 1; } });
  battle.turn += 1;
  if(p1 && p2 && p1.hp > 0 && p2.hp > 0 && !battle.isOver){
    battle.log.push({turn:battle.turn, msg:'Раунд ' + battle.turn, type:'round'});
  }
}
function getHeroBattleSkills(heroId){
  var infos = getSkillInfo(heroId);
  if(!infos || !infos.length) return null;
  var pas = infos[0]||{};
  var act = infos.slice(1);
  return { passive:{name:pas.name||'', icon:(pas.icons && pas.icons[0])||'', emoji:pas.emoji||'', desc:pas.desc||'', short:pas.short||'', num:pas.num||''}, attack:{name:'АТАКА', icon:'assets/heroes/icon_attack.webp', emoji:'', desc:'Обычная атака', short:'', mana:0, cd:0}, skills: act.map(function(s){ return {name:s.name||'', icon:(s.icons && s.icons[0])||'', emoji:s.emoji||'', desc:s.desc||'', short:s.short||'', mana:s.mana||0, cd:s.cd||0, num:s.num||''}; }) };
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
    maxHp: opts.maxHp||1000, hp: opts.hp||1000, maxMana: opts.maxMana||0, mana: opts.mana||0,
    dmgBonus:0, defBonus:0, critBonus:0, dodgeBonus:0, parryBonus:0,
    shield:0, shieldExplodeMult:0, shieldExplodeDone:false,
    blockTurns:0, bastionTurns:0, invulnTurns:0, invisTurns:0,
    fearTurns:0, dmgDown:0, defDown:0, stunTurns:0,
    poisonTurns:0, poisonPct:0, bleedTurns:0, bleedPct:0, burnTurns:0, burnPct:0,
    burnList:[], lavaList:[],
    lavaTurns:0, lavaPct:0, markTurns:0, hawkEyeTurns:0,
    stormTurns:0, stormPerHit:0, sphereTurns:0, spherePerHit:0,
    meteorTurns:0, meteorMult:0, doomsdayTurns:0, doomsdayCount:0,
    wolfTurns:0, avatarTurns:0, linkTurns:0, prisonTurns:0, prisonMult:0,
    attackCount:0, spellCount:0, nextCrit:false,
    passiveShieldUsed:false, skeletons:0, skeletonsArmy:0, skeletonsArmyTurns:0,
    spirits:0, timeWarpStacks:0, summonBonusTurns:0, summonBonusPct:0,
    cd:[0,0,0,0,0]
  };
}
function effDmg(f, t){
  var m = f.baseDmg * (1 + (f.dmgBonus||0)/100);
  if(f.wolfTurns>0) m *= 1.3;
  if(f.avatarTurns>0) m *= 3.0;
  if(f.hero==='warrior-f' && f.hp < f.maxHp*0.3) m *= 1.5;
  if(f.timeWarpStacks>0) m *= (1 + 0.10*Math.min(5, f.timeWarpStacks));
  if(t && t.markTurns>0) m *= 2.0;
  if(f.fearTurns>0) m *= 0.80;
  if(f.dmgDown) m *= (1 - f.dmgDown/100);
  return Math.floor(m);
}
function effDef(f){
  var d = f.baseDef * (1 + (f.defBonus||0)/100);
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
function effDodge(f){ if(f.hero==='warrior-f' || f.hero==='warrior-m') return 0; return f.baseDodge + (f.dodgeBonus||0); }
function effParry(f){ if(f && (f.hero==='mage-m' || f.hero==='mage-f')) return 0; return f.baseParry + (f.parryBonus||0); }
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
        defender.nextCrit = true;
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
  var dmg;
  if(isTrue){
    dmg = Math.max(1, Math.floor(raw));
  } else {
    var effDefVal = effDef(defender);
    if(attacker.hawkEyeTurns>0) effDefVal = Math.floor(effDefVal*0.8);
    if(opts.ignoreDefPct) effDefVal = Math.floor(effDefVal*(1 - opts.ignoreDefPct/100));
    if(isSummon && attacker.hero==='necro-m') effDefVal = Math.floor(effDefVal*0.75);
    dmg = Math.max(1, Math.floor(raw - effDefVal + rand(-10,10)));
  }
  var bastionRefl = 0;
  var isCrit = false;
  if(attacker.nextCrit){
    isCrit = true;
    attacker.nextCrit = false;
    battle.log.push({turn:battle.turn, msg:'Гарантированный крит из инвиза', type:'crit'});
  } else if(!isTrue){
    if(Math.random()*100 < effCrit(attacker)) isCrit = true;
  }
  if(battle) battle._lastCrit = !!isCrit;
  if(isCrit){
    var mult = isBasic ? 1.5 : 1.4;
    dmg = Math.floor(dmg*mult);
  }
  // Bastion: schitaem ot urona UJE s kritom, a ne ot bazovogo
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


function checkAndSpend(battle, attacker, skillInfo, idx){
  if(idx===0){
    attacker.cd[0]=0;
    return {ok:true};
  }
  if(!skillInfo) return {ok:false, error:'Нет скилла в heroes.js'};
  if(skillInfo.mana===null) return {ok:false, error:'Нет маны в heroes.js для '+skillInfo.name};
  if(skillInfo.cd===null) return {ok:false, error:'Нет КД в heroes.js для '+skillInfo.name};
  if(attacker.cd[idx]>0) return {ok:false, error:'Скилл на КД '+attacker.cd[idx]};
  if(attacker.mana < skillInfo.mana) return {ok:false, error:'Не хватает маны, нужно '+skillInfo.mana};
  attacker.mana -= skillInfo.mana;
  attacker.cd[idx] = (skillInfo.cd||1)+1;
  if(attacker.cd[idx]===0) attacker.cd[idx]=1;
  return {ok:true};
}
function addBurnDot(f, source, pct, turns){
  if(!f) return;
  if(!Array.isArray(f.burnList)) f.burnList = [];
  var ex = null;
  for(var i=0;i<f.burnList.length;i++){ if(f.burnList[i] && f.burnList[i].source===source){ ex=f.burnList[i]; break; } }
  if(ex){ ex.pct=pct; ex.turns=turns; }
  else f.burnList.push({source:source, pct:pct, turns:turns});
}
function addLavaDot(f, source, pct, turns){
  if(!f) return;
  if(!Array.isArray(f.lavaList)) f.lavaList = [];
  var ex = null;
  for(var i=0;i<f.lavaList.length;i++){ if(f.lavaList[i] && f.lavaList[i].source===source){ ex=f.lavaList[i]; break; } }
  if(ex){ ex.pct=pct; ex.turns=turns; }
  else f.lavaList.push({source:source, pct:pct, turns:turns});
}
function afterSkillPassive(battle, attacker, defender){
  if(attacker.hero==='necro-f'){
    if(attacker.spellCount%2===0 && attacker.spellCount>0){
      attacker.spirits = (attacker.spirits||0)+1;
      battle.log.push({turn:battle.turn, msg:'Пассивка Шепот Аметиста: дух '+attacker.spirits+' [200% до конца боя]', type:'skill'});
    }
  }
  if(attacker.hero==='mage-f'){
    if(attacker.spellCount%4===0 && attacker.spellCount>0){
      addLavaDot(defender, 'Сердце Калдеры', 100, 2);
      battle.log.push({turn:battle.turn, msg:'Пассивка Сердце Калдеры: Поджог земли (Сердце Калдеры) 100% 2р', type:'skill'});
    }
  }
  if(attacker.hero==='mage-m'){
    attacker.timeWarpStacks = Math.min(5, (attacker.timeWarpStacks||0)+1);
    battle.log.push({turn:battle.turn, msg:'Пассивка Искривление Времени: стак '+attacker.timeWarpStacks+' [+10% урона]', type:'skill'});
  }
}
function executeSkill(battle, attacker, defender, idx, skillInfos){
  var hero = attacker.hero;
  var skill = null;
  if(idx>0) skill = skillInfos[idx];
  var chk = checkAndSpend(battle, attacker, skill, idx);
  if(!chk.ok){
    battle.log.push({turn:battle.turn, msg:chk.error, type:'miss'});
    return chk;
  }
  if(idx>0 && skill){
    battle.log.push({turn:battle.turn, msg:attacker.name+' использовал '+skill.name, type:'skill'});
  }
  var baseDmg = effDmg(attacker, defender);
  if(idx===0){
    attacker.attackCount = (attacker.attackCount||0)+1;
    var dmgRaw = baseDmg;
    var dealt = dealDamage(battle, attacker, defender, dmgRaw, {isBasic:true, label:'Атака'});
    if(hero==='archer-m' && attacker.attackCount%4===0){
      defender.markTurns = 2;
      battle.log.push({turn:battle.turn, msg:'Пассивка Метка Тени: метка 2р [+100% урона]', type:'skill'});
    }
    if(hero==='warrior-f' && attacker.wolfTurns>0 && defender.hp>0){
      defender.bleedTurns = 2; defender.bleedPct = 50;
      battle.log.push({turn:battle.turn, msg:'Волк: кровотечение 50% истинный 2р', type:'skill'});
    }
    if(defender.hp<=0 && defender.markTurns>0 && hero==='archer-m'){
      attacker.mana = Math.min(attacker.maxMana, attacker.mana+15);
      battle.log.push({turn:battle.turn, msg:'Метка: убийство +15 маны', type:'heal'});
    }
    return {ok:true, dealt:dealt};
  }
  attacker.spellCount = (attacker.spellCount||0)+1;
  if(hero==='necro-f'){
    if(idx===1){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Проклятие Душ [200%]'});
      defender.fearTurns = 2;
      attacker.mana = Math.min(attacker.maxMana, attacker.mana+5);
      battle.log.push({turn:battle.turn, msg:'Страх Душ: -20% урона врага 2р +5 маны', type:'skill'});
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(idx===2){
      defender.stunTurns = 1;
      attacker.prisonTurns = 1; attacker.prisonMult = 3.0;
      battle.log.push({turn:battle.turn, msg:'Аметистовая Тюрьма: клетка 1р, взрыв 300% в конце раунда + стан 1р', type:'skill'});
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(idx===3){
      attacker.linkTurns = 4;
      battle.log.push({turn:battle.turn, msg:'Похищение Жизни: ЛИНК 4р - 30% отраж + 30% хил', type:'skill'});
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(idx===4){
      var total=0; var anyHit=false;
      for(var i=0;i<5;i++){
        var d = dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Душа '+(i+1)+' [200%]'});
        if(d>0) anyHit=true;
        total+=d;
        if(defender.hp<=0) break;
      }
      if(anyHit){ defender.stunTurns = 1; battle.log.push({turn:battle.turn, msg:'Аметистовый Закат: стан 1р', type:'skill'}); }
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
  }
  if(hero==='necro-m'){
    if(idx===1){
      var dKop = dealDamage(battle, attacker, defender, Math.floor(baseDmg*1.5), {label:'Костяное Копьё [150%]'});
      if(dKop>0){ attacker.summonBonusTurns = 2; attacker.summonBonusPct = 25; battle.log.push({turn:battle.turn, msg:'Уязвимость Костей: +25% урона от саммонов 2р', type:'skill'}); }
      return {ok:true};
    }
    if(idx===2){
      var sh = Math.floor(attacker.maxHp*0.20);
      attacker.shield = sh; attacker.shieldExplodeMult = 3.0; attacker.shieldExplodeDone = false;
      battle.log.push({turn:battle.turn, msg:'Костяной Щит '+sh+' [20% HP], взрыв 300% при разрушении', type:'skill'});
      return {ok:true};
    }
    if(idx===3){
      if(!attacker.skeletonsBomber) attacker.skeletonsBomber = [];
      attacker.skeletonsBomber.push({id:1, turns:1, mult:2.0});
      attacker.skeletonsBomber.push({id:2, turns:2, mult:3.0});
      battle.log.push({turn:battle.turn, msg:'Поднять Мёртвых: 2 подрывника - взрыв 200% в 1р и 300% во 2р', type:'skill'});
      return {ok:true};
    }
    if(idx===4){
      attacker.skeletonsArmy = 5; attacker.skeletonsArmyTurns = 3;
      battle.log.push({turn:battle.turn, msg:'Армия Погибели: 5 скелетов на 3р [100% каждый, игнор 25% защиты]', type:'skill'});
      return {ok:true};
    }
  }
  if(hero==='archer-f'){
    if(idx===1){
      var d1 = dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Двойной Выстрел 1 [200%]'});
      var d2 = 0;
      if(defender.hp>0) d2 = dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Двойной Выстрел 2 [200%]'});
      if(d1>0 && d2>0 && defender.hp>0){
        defender.bleedTurns = 2; defender.bleedPct = 25;
        battle.log.push({turn:battle.turn, msg:'Кровотечение 25% истинный 2р [обе стрелы попали]', type:'skill'});
      }
      return {ok:true};
    }
    if(idx===2){
      var dLiana = dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Ядовитая Лиана [200%]'});
      if(dLiana>0){ defender.stunTurns = 1; defender.poisonTurns = 3; defender.poisonPct = 25; battle.log.push({turn:battle.turn, msg:'Яд 25% истинный 3р + стан 1р', type:'skill'}); }
      return {ok:true};
    }
    if(idx===3){
      attacker.hawkEyeTurns = 4;
      battle.log.push({turn:battle.turn, msg:'Глаз Ястреба 4р: +25% крит, игнор 20% брони, видит инвиз', type:'skill'});
      return {ok:true};
    }
    if(idx===4){
      attacker.stormTurns = 3; attacker.stormPerHit = 150;
      battle.log.push({turn:battle.turn, msg:'Буря Стрел: 9 стрел за 3р, каждая 150% + 25% стан', type:'skill'});
      return {ok:true};
    }
  }
  if(hero==='archer-m'){
    if(idx===1){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Беглый выстрел [200%]'});
      return {ok:true};
    }
    if(idx===2){
      attacker.invisTurns = 3;
      attacker.nextCrit = true;
      battle.log.push({turn:battle.turn, msg:'Шаг в Ничто: инвиз 3р, следующая атака гарант крит', type:'skill'});
      return {ok:true};
    }
    if(idx===3){
      var dPriz = dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Призрачная Стрела [200%]'});
      if(dPriz>0 && Math.random() < 0.33){
        defender.stunTurns = 1;
        battle.log.push({turn:battle.turn, msg:'Призрачная Стрела: стан 1р [33%]', type:'skill'});
      }
      return {ok:true};
    }
    if(idx===4){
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
    if(idx===1){
      var dLed = dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.5), {label:'Ледяное Копьё [250%]'});
      if(dLed>0){ defender.defDown = 20; battle.log.push({turn:battle.turn, msg:'Ледяное Копьё: защита врага -20%', type:'skill'}); }
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(idx===2){
      attacker.sphereTurns = 3; attacker.spherePerHit = 160;
      battle.log.push({turn:battle.turn, msg:'Сфера Бури: 3р, каждый раунд 160%', type:'skill'});
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(idx===3){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*3.0), {label:'Лавина [300%]'});
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(idx===4){
      defender.stunTurns = 2;
      attacker.meteorTurns = 2; attacker.meteorMult = 3.5;
      battle.log.push({turn:battle.turn, msg:'Аннигиляция Времени: стан 2р, взрыв 350% через 1р', type:'skill'});
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
  }
  if(hero==='mage-f'){
    if(idx===1){
      var dOgn = dealDamage(battle, attacker, defender, Math.floor(baseDmg*1.5), {label:'Огненный Шар [150%]'});
      if(dOgn>0){
        if(battle._lastCrit){
          addLavaDot(defender, 'Огненный Шар', 20, 2);
          battle.log.push({turn:battle.turn, msg:'Поджог земли (Огненный Шар) 20% 2р', type:'skill'});
        } else {
          addBurnDot(defender, 'Огненный Шар', 20, 2);
          battle.log.push({turn:battle.turn, msg:'Поджог (Огненный Шар) 20% 2р', type:'skill'});
        }
      }
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(idx===2){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Извержение [200%]'});
      addLavaDot(defender, 'Извержение', 50, 3);
      battle.log.push({turn:battle.turn, msg:'Поджог земли (Извержение) 50% 3р', type:'skill'});
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(idx===3){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*5.0), {label:'Метеор [500%]'});
      attacker.meteorTurns = 2; attacker.meteorMult = 3.0;
      battle.log.push({turn:battle.turn, msg:'Ударная волна 300% в следующем раунде', type:'skill'});
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
    if(idx===4){
      attacker.doomsdayTurns = 4; attacker.doomsdayCount = 0;
      battle.log.push({turn:battle.turn, msg:'Судный День: 4 метеора за 4р, каждый 200%, последний 400% + поджог 50% 2р', type:'skill'});
      afterSkillPassive(battle, attacker, defender);
      return {ok:true};
    }
  }
  if(hero==='warrior-f'){
    if(idx===1){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Рассекающий Волк 1 [200%]'});
      if(defender.hp>0) dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Рассекающий Волк 2 [200%]'});
      return {ok:true};
    }
    if(idx===2){
      attacker.blockTurns = 4;
      battle.log.push({turn:battle.turn, msg:'Щит Волчьего Вожака 4р: блок 50%, контратака 350%', type:'skill'});
      return {ok:true};
    }
    if(idx===3){
      var dZ1 = dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Зов Стаи 1 [200%]'});
      var dZ2 = 0;
      if(defender.hp>0) dZ2 = dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Зов Стаи 2 [200%]'});
      if(dZ1>0 || dZ2>0){ defender.stunTurns = 1; battle.log.push({turn:battle.turn, msg:'Зов Стаи: стан 1р', type:'skill'}); }
      return {ok:true};
    }
    if(idx===4){
      attacker.wolfTurns = 5;
      var hpBonus = Math.floor(attacker.maxHp*0.5);
      attacker.maxHp += hpBonus;
      attacker.hp += hpBonus;
      battle.log.push({turn:battle.turn, msg:'Альфа Хищник 5р: +50% макс HP, +30% урона, атаки - кровотечение 50% истинный', type:'skill'});
      return {ok:true};
    }
  }
  if(hero==='warrior-m'){
    if(idx===1){
      var dUdar = dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Удар Льва [200%]'});
      // Stan tolko esli udar realno proshel: uklonenie / parirovanie / blok (Shchit Volchego Vozhaka 50% = parry) / inviz / neuyazvimost = net stana.
      // Esli uron ushel v HP-shchit - eto popadanie, stan est.
      if(!battle._lastMiss){ defender.stunTurns = 1; battle.log.push({turn:battle.turn, msg:'Удар Льва: стан 1р', type:'skill'}); }
      return {ok:true};
    }
    if(idx===2){
      attacker.bastionTurns = 3;
      battle.log.push({turn:battle.turn, msg:'Имперский Бастион 3р: блок 50% урона, отражение 25%', type:'skill'});
      return {ok:true};
    }
    if(idx===3){
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Рассекающий удар [200%]'});
      return {ok:true};
    }
    if(idx===4){
      attacker.invulnTurns = 2;
      attacker.avatarTurns = 3;
      var hpB = Math.floor(attacker.maxHp*0.5);
      attacker.maxHp += hpB;
      attacker.hp += hpB;
      dealDamage(battle, attacker, defender, Math.floor(baseDmg*2.0), {label:'Аватар Империи [200%] всем'});
      battle.log.push({turn:battle.turn, msg:'Аватар Империи: неуязвим 2р, +50% HP, +200% урона 3р', type:'skill'});
      return {ok:true};
    }
  }
  battle.log.push({turn:battle.turn, msg:'Неизвестный скилл '+hero+' индекс '+idx, type:'miss'});
  return {ok:false, error:'Неизвестный скилл'};
}


function endRoundEffects(battle, opts){
  var p = battle.player;
  var e = battle.enemy;
  if(p.prisonTurns>0){
    var expl = Math.floor(p.baseDmg * (p.prisonMult||3.0));
    battle.log.push({turn:battle.turn, msg:'Тюрьма взрывается '+expl+' [300%]', type:'skill'});
    dealDamage(battle, p, e, expl, {label:'Взрыв Тюрьмы'});
    p.prisonTurns = 0;
    if(e.hp<=0) return;
  }
  if(p.spirits>0 && e.hp>0){
    for(var i=0;i<p.spirits;i++){
      if(e.hp<=0) break;
      var spBonus = (p.summonBonusTurns>0?(p.summonBonusPct||0):0); dealDamage(battle, p, e, Math.floor(p.baseDmg*2.0*(1+spBonus/100)), {label:'Дух '+(i+1)+' ['+Math.round(200*(1+spBonus/100))+'%]', isSummon:true});
    }
  }
  if(p.hero==='necro-m' && e.hp>0){
    if(p.skeletons<3) p.skeletons = (p.skeletons||0)+1;
    var bonusPct = 0;
    if(p.summonBonusTurns>0) bonusPct = p.summonBonusPct||0;
    for(var s=0;s<p.skeletons;s++){
      if(e.hp<=0) break;
      var raw = Math.floor(p.baseDmg * (1 + bonusPct/100));
      dealDamage(battle, p, e, raw, {label:'Скелет Легион '+(s+1)+' ['+Math.round(100+bonusPct)+'%]', isSummon:true});
    }
  }
  if(p.skeletonsArmy>0 && e.hp>0){
    var bPct = 0;
    if(p.summonBonusTurns>0) bPct = p.summonBonusPct||0;
    for(var a=0;a<p.skeletonsArmy;a++){
      if(e.hp<=0) break;
      var r2 = Math.floor(p.baseDmg * (1 + bPct/100));
      dealDamage(battle, p, e, r2, {label:'Скелет Армии '+(a+1)+' ['+Math.round(100+bPct)+'%]', isSummon:true});
    }
  }
  if(p.skeletonsBomber && p.skeletonsBomber.length>0){
    var left = [];
    for(var b=0;b<p.skeletonsBomber.length;b++){
      var bomb = p.skeletonsBomber[b];
      bomb.turns -= 1;
      if(bomb.turns<=0){
        if(e.hp>0){
          var bBonus = (p.summonBonusTurns>0?(p.summonBonusPct||0):0); dealDamage(battle, p, e, Math.floor(p.baseDmg*bomb.mult*(1+bBonus/100)), {label:'Скелет Подрывник '+(bomb.id||(b+1))+' взрыв ['+Math.round(bomb.mult*100*(1+bBonus/100))+'%]', isSummon:true});
        }
      } else {
        left.push(bomb);
      }
    }
    p.skeletonsBomber = left;
  }
  if(p.sphereTurns>0 && e.hp>0){
    dealDamage(battle, p, e, Math.floor(effDmg(p, e)*(p.spherePerHit||160)/100), {label:'Сфера Бури ['+(p.spherePerHit||160)+'%]'});
  }
  if(p.stormTurns>0 && e.hp>0){
    for(var st=0;st<3;st++){
      if(e.hp<=0) break;
      var sd = dealDamage(battle, p, e, Math.floor(p.baseDmg*1.5), {label:'Буря Стрел [150%]'});
      if(sd>0 && e.hp>0 && Math.random()<0.25){
        e.stunTurns = 1;
        battle.log.push({turn:battle.turn, msg:'Буря Стрел: стан 1р [25%]', type:'skill'});
      }
    }
  }
  if(p.meteorTurns>0 && e.hp>0){
    p.meteorTurns -= 1;
    if(p.meteorTurns<=0){
      var mm = p.meteorMult||3.0;
      dealDamage(battle, p, e, Math.floor(effDmg(p, e)*mm), {label:'Метеор взрыв ['+Math.round(mm*100)+'%]'});
    }
  }
  if(p.doomsdayTurns>0 && e.hp>0){
    p.doomsdayCount = (p.doomsdayCount||0)+1;
    if(p.doomsdayCount<4){
      dealDamage(battle, p, e, Math.floor(p.baseDmg*2.0), {label:'Судный День метеор '+(p.doomsdayCount)+' [200%]'});
    } else {
      dealDamage(battle, p, e, Math.floor(p.baseDmg*4.0), {label:'Суперметеор [400%]'});
      if(e.hp>0){ addLavaDot(e, 'Судный День', 50, 2); battle.log.push({turn:battle.turn, msg:'Судный День: Поджог земли (Судный День) 50% 2р', type:'skill'}); }
      p.doomsdayTurns = 0;
    }
  }
  if(e.hp>0){
    if(e.poisonTurns>0){
      var pd = Math.floor(p.baseDmg*(e.poisonPct||25)/100);
      dealDamage(battle, p, e, pd, {isTrue:true, label:'Яд ['+(e.poisonPct||25)+'% истинный]'});
    }
    if(e.bleedTurns>0){
      var bd = Math.floor(p.baseDmg*(e.bleedPct||25)/100);
      dealDamage(battle, p, e, bd, {isTrue:true, label:'Кровотечение ['+(e.bleedPct||25)+'% истинный]'});
    }
    // Podzhogi - kajdyy istochnik tikanet otdelno, ne zatirya drug druga
    if(Array.isArray(e.burnList) && e.burnList.length>0){
      var bl = e.burnList.slice();
      for(var bi=0; bi<bl.length; bi++){
        var bDot = bl[bi];
        if(!bDot || bDot.turns<=0) continue;
        if(e.hp<=0) break;
        var br = Math.floor(effDmg(p, e)*(bDot.pct||20)/100);
        dealDamage(battle, p, e, br, {isTrue:true, label:'Поджог ('+(bDot.source||'Огненный Шар')+') ['+(bDot.pct||20)+'% истинный]'});
      }
    } else if(e.burnTurns>0){
      var br0 = Math.floor(effDmg(p, e)*(e.burnPct||20)/100);
      dealDamage(battle, p, e, br0, {isTrue:true, label:'Поджог (Огненный Шар) ['+(e.burnPct||20)+'% истинный]'});
    }
    if(Array.isArray(e.lavaList) && e.lavaList.length>0){
      var ll = e.lavaList.slice();
      for(var li=0; li<ll.length; li++){
        var lDot = ll[li];
        if(!lDot || lDot.turns<=0) continue;
        if(e.hp<=0) break;
        var lv = Math.floor(effDmg(p, e)*(lDot.pct||50)/100);
        dealDamage(battle, p, e, lv, {isTrue:true, label:'Поджог земли ('+(lDot.source||'Извержение')+') ['+(lDot.pct||50)+'% истинный]'});
      }
    } else if(e.lavaTurns>0){
      var lv0 = Math.floor(effDmg(p, e)*(e.lavaPct||50)/100);
      dealDamage(battle, p, e, lv0, {isTrue:true, label:'Поджог земли (Извержение) ['+(e.lavaPct||50)+'% истинный]'});
    }
  }
  if(!opts || !opts.skipTimers){
  var allFighters = [p, e];
  for(var fi=0;fi<allFighters.length;fi++){
    var ff = allFighters[fi];
    if(ff.fearTurns>0) ff.fearTurns -= 1;
    if(ff.poisonTurns>0) ff.poisonTurns -= 1;
    if(ff.bleedTurns>0) ff.bleedTurns -= 1;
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
    if(ff.wolfTurns>0) ff.wolfTurns -= 1;
    if(ff.avatarTurns>0) ff.avatarTurns -= 1;
    if(ff.linkTurns>0) ff.linkTurns -= 1;
    if(ff.defDown>0) ff.defDown = 0;
    if(ff.dmgDown>0) ff.dmgDown = 0;
    if(ff.summonBonusTurns>0) ff.summonBonusTurns -= 1;
    if(ff.sphereTurns>0) ff.sphereTurns -= 1;
    if(ff.stormTurns>0) ff.stormTurns -= 1;
    if(ff.skeletonsArmyTurns>0){
      ff.skeletonsArmyTurns -= 1;
      if(ff.skeletonsArmyTurns<=0) ff.skeletonsArmy = 0;
    }
  }
  }
  if(!opts || !opts.skipMana){
  p.mana = Math.min(p.maxMana, p.mana+8);
  for(var ci=0;ci<p.cd.length;ci++){ if(p.cd[ci]>0) p.cd[ci] -= 1; }
  }
  if(!opts || !opts.skipTurn){
  battle.turn += 1;
  if(p && e && p.hp > 0 && e.hp > 0 && !battle.isOver){
    battle.log.push({turn:battle.turn, msg:'Раунд ' + battle.turn, type:'round'});
  }
  }
}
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
    turn:1, isOver:false, result:null, log:[], rewards:null, skillInfos:skillInfos, save:save, guild:guild, items:items, lastActionIdx:-1
  };
  battle.log.push({turn:1, msg:'Бой: '+(save.name||heroData.n||'VOLAND')+' ['+heroData.n+'] против '+enemyData.name+' [ЛОК '+loc+' СТЕЙДЖ '+stage+']', type:''});
  battle.log.push({turn:1, msg:'Формула: урон = урон героя - защита моба + ранд, мин 10 - Мана +8 за ход', type:''});
  var passive = skillInfos[0];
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
  if(e.stunTurns>0){
    battle.log.push({turn:battle.turn, msg:e.name+' оглушен, пропускает ход [стан '+e.stunTurns+']', type:'hit'});
    e.stunTurns -= 1;
    return;
  }
  var raw = effDmg(e, p);
  dealDamage(battle, e, p, raw, {isBasic:true, label:'Атака'});
}
function doAction(battle, idx){
  idx = parseInt(idx);
  if(battle.isOver) return {ok:false, error:'Бой закончен'};
  if(isNaN(idx) || idx<0 || idx>4) return {ok:false, error:'Нет такого действия'};
  var p = battle.player;
  var e = battle.enemy;
  battle.lastActionIdx = idx;
  if(idx===4){
    try{
      var _ms = ensureMissionStats(battle.save);
      _ms.ult_uses = (_ms.ult_uses||0)+1;
      battle.save.mission_stats = _ms;
    }catch(e){}
  }
  if(p.hp<=0){ handleLose(battle); return {ok:true, state:getPublicState(battle)}; }
  if(e.hp<=0){ handleWin(battle); return {ok:true, state:getPublicState(battle)}; }
  var res = executeSkill(battle, p, e, idx, battle.skillInfos);
  if(!res.ok){
    return {ok:false, error:res.error, state:getPublicState(battle)};
  }
  if(e.hp<=0){ handleWin(battle); return {ok:true, state:getPublicState(battle)}; }
  if(p.hp<=0){ handleLose(battle); return {ok:true, state:getPublicState(battle)}; }
  enemyTurn(battle);
  if(p.hp<=0){ handleLose(battle); return {ok:true, state:getPublicState(battle)}; }
  if(e.hp<=0){ handleWin(battle); return {ok:true, state:getPublicState(battle)}; }
  endRoundEffects(battle);
  if(e.hp<=0){ handleWin(battle); return {ok:true, state:getPublicState(battle)}; }
  if(p.hp<=0){ handleLose(battle); return {ok:true, state:getPublicState(battle)}; }
  return {ok:true, state:getPublicState(battle)};
}
function getPublicState(battle){
  var p = battle.player;
  var e = battle.enemy;
  var skills = [];
  var infos = battle.skillInfos||[];
  skills.push({idx:0, name:'АТАКА', emoji:'', icon:'assets/heroes/icon_attack.webp', icons:['assets/heroes/icon_attack.webp'], mana:0, cd:p.cd[0]||0, canUse: (p.cd[0]||0)===0 && !battle.isOver, key:'Q'});
  var keys = ['W','E','R','T'];
  for(var i=1;i<=4;i++){
    var si = infos[i];
    if(!si) continue;
    var cd = p.cd[i]||0;
    var can = cd===0 && p.mana >= (si.mana||0) && !battle.isOver;
    skills.push({idx:i, name:si.name, emoji:si.emoji||'⚔', icon:(si.icons && si.icons[0])||'', icons:si.icons||[], mana:si.mana, cd:cd, canUse:can, key:keys[i-1], desc:si.desc, short:si.short, isUlt: i===4});
  }
  var heroData = HEROES[battle.heroId] || {};
  return {
    loc:battle.loc, stage:battle.stage, heroId:battle.heroId, heroName:battle.playerName, heroImg:heroData.img||'', heroRole:heroData.role||'', heroIcon:heroData.img||'',
    turn:battle.turn, isOver:!!battle.isOver, result:battle.result||null,
    player:{name:p.name, hp:p.hp, maxHp:p.maxHp, mana:p.mana, maxMana:p.maxMana, shield:p.shield, cd:p.cd.slice(), spirits:p.spirits||0, skeletons:p.skeletons||0},
    enemy:{name:e.name, eng:battle.enemyData.eng||'', icon:battle.enemyData.icon||'', img:battle.enemyData.img||'', hp:e.hp, maxHp:e.maxHp, def:effDef(e), dmg:effDmg(e,p), stun:e.stunTurns||0, boss:!!battle.enemyData.boss},
    skills:skills,
    log:battle.log.slice(-200),
    rewards:battle.rewards||null
  };
}

if(typeof module!=='undefined' && module.exports){
  module.exports = {startBattle:startBattle, doAction:doAction, getPublicState:getPublicState, calcStats:calcStats, getSkillInfo:getSkillInfo, getHeroBattleSkills:getHeroBattleSkills, pvpEndRoundEffects:pvpEndRoundEffects, HEROES:HEROES, ENEMIES:ENEMIES, STAMINA_COSTS:STAMINA_COSTS, makeFighter: (typeof makeFighter!=='undefined'?makeFighter:null), executeSkill: (typeof executeSkill!=='undefined'?executeSkill:null), endRoundEffects: (typeof endRoundEffects!=='undefined'?endRoundEffects:null)};
}

// Герои игры. Один источник для страницы 2 и страницы 3.
// Страницы не считают статы, сервер отдаёт готовые данные.
// Бейджи скиллов только буквами: PASSIVE, W, E, R, T, Y, U, I. Обычная атака в бою - Q.
// Версия 2: Y Аптечка у всех, U Панцирь танкам / Фурия остальным, I личный скилл героя.
// Версия 3: только Фурия и Панцирь понижены с 5 до 3 раундов.
// Версия 4: только описания Метки Тени и Альфа Хищника синхронизированы с battle v12.
// Версия 5: только описание Метки Тени синхронизировано с battle v25: +100% урона от всей команды, включая саммонов и DoT.
// Версия 6: описания синхронизированы с механикой battle v26: Тюрьма, Закат, подрывники, Сфера, Аннигиляция, стаки Искривления, Огненный Шар, Судный День, Зов Стаи и мета без Титана и старых 235 урона.
// Версия 7: описания синхронизированы с battle v29: цикл Искривления Времени только от Q/W/E/R/T, максимум 3 духа у necro-f, Ледяное Копьё -20% защиты в следующем раунде.
const HEROES = [
{
  id: 'necro-f', name: 'AMETHYST', role: 'MAGE • Necro - Female',
  img: './assets/heroes/necro-f.webp', thumb: './assets/heroes/necro-f.webp',
  stats: {HP: 1000, DEF: 100, DMG: 240, MANA: 280, CRIT: 15, PARRY: 0, DODGE: 12},
  auto: {HP: 30, DEF: 0, DMG: 0, MANA: 15, CRIT: 0, PARRY: 0, DODGE: 0},
  autoLabel: 'Некромант: +30 HP +15 MANA за уровень',
  skills: [
    {name: 'Шепот Аметиста', badge: 'PASSIVE', icon: './assets/heroes/icon_shepot_ametista.jpg', emoji: '🔮', desc: 'Каждое 2-е заклинание призывает аметистового духа до конца боя, максимум 3 духа. Дух бьёт на 200% урона заклинателя.', meta: 'Дух: 200% урона • Макс духов: 3'},
    {name: 'Проклятие Душ', badge: 'W', icon: './assets/heroes/icon_proklyatie_dush.jpg', emoji: '💜', desc: 'Луч света наносит 200% урона + крадет 5 маны у врага и накладывает Страх Душ: -20% урона врага на 2 раунда.', meta: 'КД: 3 раундов • Мана: 10 • -20% урона врага 2р'},
    {name: 'Аметистовая Тюрьма', badge: 'E', icon: './assets/heroes/icon_ametistovaya_tyurma.jpg', emoji: '👻', desc: 'В PvP клетка сразу взрывается на 300% по всем врагам, попавшие и выжившие оглушаются на 1 раунд. В PvE враг в клетке на 1 раунд, взрыв 300% в конце раунда.', meta: 'КД: 10 раундов • Мана: 15 • Взрыв 300% AOE + стан попавшим'},
    {name: 'Похищение Жизни', badge: 'R', icon: './assets/heroes/icon_pokhishchenie_zhizni.jpg', emoji: '💀', desc: 'Связь с врагом на 4 раунда: 30% урона, который ты получаешь, отражается во врага, и 30% урона врага хилит тебя.', meta: 'КД: 18 раундов • Мана: 30 • Отражение 30% • Хил 30% полученного урона'},
    {name: 'Аметистовый Закат', badge: 'T', icon: './assets/heroes/icon_ametistovyy_zakat.jpg', emoji: '🌌', desc: 'ULTIMATE: 5 аметистовых душ бьют выбранного врага, каждая наносит 200% урона. Если хотя бы одна попала и враг выжил, он оглушается на 1 раунд.', meta: 'КД: 25 раундов • Мана: 100 • Урон: до 1000% + стан 1 раунд'},
    {name: 'Аптечка', badge: 'Y', icon: './assets/heroes/icon_aptechka.webp', emoji: '✚', desc: 'Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.', meta: 'КД: 0 раундов • Мана: 0 • +30% HP и маны, 1 раз за бой, не в PvP'},
    {name: 'Фурия', badge: 'U', icon: './assets/heroes/icon_furia.webp', emoji: '🔥', desc: '+30% урона на 3 раунда.', meta: 'КД: 8 раундов • Мана: 20 • +30% DMG 3р'},
    {name: 'Резонанс Душ', badge: 'I', icon: './assets/heroes/icon_rezonans_dush.webp', emoji: '👻', desc: 'Все духи сразу атакуют, каждый наносит 150% урона. Духи не пропадают.', meta: 'КД: 6 раундов • Мана: 20 • Духи бьют сразу 150%'}
  ]
},
{
  id: 'necro-m', name: 'GRAVELORD', role: 'TANK • Necro - Male',
  img: './assets/heroes/necro-m.webp', thumb: './assets/heroes/necro-m.webp',
  stats: {HP: 1150, DEF: 110, DMG: 200, MANA: 260, CRIT: 10, PARRY: 8, DODGE: 0},
  auto: {HP: 30, DEF: 0, DMG: 0, MANA: 15, CRIT: 0, PARRY: 0, DODGE: 0},
  autoLabel: 'Некромант: +30 HP +15 MANA за уровень',
  skills: [
    {name: 'Костяной Легион', badge: 'PASSIVE', icon: './assets/heroes/icon_kostyanoy_legion.jpg', emoji: '🦴', desc: 'Каждый раунд призывается по 1 скелету помощнику (макс 3). Скелеты наследуют 100% твоего урона. Скелеты игнорируют 25% защиты противника. Скелеты бессмертны и воюют до конца боя.', meta: 'Скелет 100% урона • Игнор 25% DEF • Макс скелетов: 3'},
    {name: 'Костяное Копьё', badge: 'W', icon: './assets/heroes/icon_kostyanoe_kopye.jpg', emoji: '☠', desc: 'Бросает кость, наносит 150% урона. При попадании накладывает Уязвимость Костей: +25% урона от саммонов на 2 раунда.', meta: 'КД: 4 раунда • Мана: 15 • +25% урона от саммонов'},
    {name: 'Костяной Щит', badge: 'E', icon: './assets/heroes/icon_kostyanoy_shchit.jpg', emoji: '🛡', desc: 'Призывает щит из костей: 20% макс HP. При разрушении взрывается, нанося +300% урона всем врагам.', meta: 'КД: 10 раундов • Мана: 30 • Щит: 20% HP • Взрыв 300% AOE'},
    {name: 'Поднять Мёртвых', badge: 'R', icon: './assets/heroes/icon_podnyat_mertvykh.jpg', emoji: '👥', desc: 'Воскрешает 2 скелетов подрывников. В PvP первый сразу взрывается на 200% по выбранной цели, второй в начале твоего следующего хода на 300% по цели. В PvE взрывы в конце 1-го и 2-го раундов.', meta: 'КД: 18 раундов • Мана: 30 • 200% сразу + 300% следующим ходом'},
    {name: 'Армия Погибели', badge: 'T', icon: './assets/heroes/icon_armiya_pogibeli.jpg', emoji: '💀', desc: 'ULTIMATE: Призывает 5 скелетов на 3 раунда. Каждый скелет имеет 100% урона призывателя. Скелеты игнорируют 25% защиты противника.', meta: 'КД: 25 раундов • Мана: 100 • 5 скелетов 3р • Игнор 25% DEF'},
    {name: 'Аптечка', badge: 'Y', icon: './assets/heroes/icon_aptechka.webp', emoji: '✚', desc: 'Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.', meta: 'КД: 0 раундов • Мана: 0 • +30% HP и маны, 1 раз за бой, не в PvP'},
    {name: 'Панцирь', badge: 'U', icon: './assets/heroes/icon_pantsiri.webp', emoji: '🛡', desc: '+30% защиты на 3 раунда.', meta: 'КД: 8 раундов • Мана: 20 • +30% DEF 3р'},
    {name: 'Могильный Холод', badge: 'I', icon: './assets/heroes/icon_mogilinyi_holod.webp', emoji: '❄', desc: '150% урона и -15% урона врага на 3 раунда.', meta: 'КД: 6 раундов • Мана: 20 • Урон 150% • -15% DMG врага 3р'}
  ]
},
{
  id: 'archer-f', name: 'WILD PATH', role: 'RANGER • Archer - Female',
  img: './assets/heroes/archer-f.webp', thumb: './assets/heroes/archer-f.webp',
  stats: {HP: 980, DEF: 90, DMG: 210, MANA: 200, CRIT: 25, PARRY: 0, DODGE: 20},
  auto: {HP: 0, DEF: 0, DMG: 10, MANA: 0, CRIT: 0.5, PARRY: 0, DODGE: 0},
  autoLabel: 'Лук: +10 DMG +0,5% CRIT за уровень',
  skills: [
    {name: 'Тропы Зверя', badge: 'PASSIVE', icon: './assets/heroes/icon_tropy_zverya.jpg', emoji: '🐾', desc: 'При уклонении следующий попавший удар 100% критический.', meta: 'КД: — • Мана: 0'},
    {name: 'Двойной Выстрел', badge: 'W', icon: './assets/heroes/icon_dvoynoy_vystrel.jpg', emoji: '🎯', desc: 'Выстреливает 2 стрелы по 200% урона каждая. Если обе попали в одну цель — кровотечение 25% урона игнорируя защиту на 2 раунда.', meta: 'КД: 3 раунда • Мана: 5 • Урон: 400% + дот true 2р'},
    {name: 'Ядовитая Лиана', badge: 'E', icon: './assets/heroes/icon_yadovitaya_liana.jpg', emoji: '🌿', desc: 'Бросает лиану во врага, нанося 200% урона. При попадании враг оглушается на 1 раунд и отравляется на 3 раунда: яд 25% истинного урона за раунд.', meta: 'КД: 10 раундов • Мана: 15 • Урон 200% + стан 1р + яд 25% true 3р'},
    {name: 'Глаз Ястреба', badge: 'R', icon: './assets/heroes/icon_glaz_yastreba.jpg', emoji: '🦅', desc: 'На 4 раунда видит всех врагов в радиусе (даже в инвизе) и получает +25% крит шанс. Атаки игнорируют 20% брони.', meta: 'КД: 20 раундов • Мана: 20 • Крит +25% • Игнор 20% брони • Видит инвиз'},
    {name: 'Буря Стрел', badge: 'T', icon: './assets/heroes/icon_burya_strel.jpg', emoji: '🌪', desc: 'ULTIMATE: Прыжок в воздух, 9 стрел за 3 раунда по области. Каждая 150% урона + 25% шанс стана на 1 раунд.', meta: 'КД: 25 раундов • Мана: 30 • Урон: до 1350% + стан'},
    {name: 'Аптечка', badge: 'Y', icon: './assets/heroes/icon_aptechka.webp', emoji: '✚', desc: 'Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.', meta: 'КД: 0 раундов • Мана: 0 • +30% HP и маны, 1 раз за бой, не в PvP'},
    {name: 'Фурия', badge: 'U', icon: './assets/heroes/icon_furia.webp', emoji: '🔥', desc: '+30% урона на 3 раунда.', meta: 'КД: 8 раундов • Мана: 20 • +30% DMG 3р'},
    {name: 'Тройной Выстрел', badge: 'I', icon: './assets/heroes/icon_troynoy_vystrel.webp', emoji: '🎯', desc: '3 стрелы по 150% урона в случайных врагов. Если 2+ попали в одну цель — кровотечение 30% истинного урона на 2 раунда.', meta: 'КД: 6 раундов • Мана: 20 • 3×150% случайно + кровь 30% 2р'}
  ]
},
{
  id: 'archer-m', name: 'DARK RANGER', role: 'RANGER • Archer - Male',
  img: './assets/heroes/archer-m.webp', thumb: './assets/heroes/archer-m.webp',
  stats: {HP: 1020, DEF: 95, DMG: 230, MANA: 210, CRIT: 20, PARRY: 0, DODGE: 18},
  auto: {HP: 0, DEF: 0, DMG: 10, MANA: 0, CRIT: 0.5, PARRY: 0, DODGE: 0},
  autoLabel: 'Лук: +10 DMG +0,5% CRIT за уровень',
  skills: [
    {name: 'Метка Тени', badge: 'PASSIVE', icon: './assets/heroes/icon_metka_teni.jpg', emoji: '👁', desc: 'После 4 попаданий атаками или скиллами накладывает Метку Тени на 2 раунда. Промах счёт не сбрасывает. Вся твоя команда наносит отмеченной цели +100% урона, включая саммонов и DoT. Твоё убийство отмеченной цели восстанавливает 15 маны.', meta: 'КД: — • Мана: 0 • 4 попадания • +100% 2 раунда'},
    {name: 'Беглый выстрел', badge: 'W', icon: './assets/heroes/icon_begliy_vistrel.jpg', emoji: '🏹', desc: 'Стреляет по ближайшему врагу, нанося 200% урона.', meta: 'КД: 3 раунда • Мана: 5 • Урон: 200%'},
    {name: 'Шаг в Ничто', badge: 'E', icon: './assets/heroes/icon_shag_v_nichto.jpg', emoji: '🌑', desc: 'Становится невидимым на 3 раунда. Следующая попавшая атака критует гарантированно и снимает эффект инвиза.', meta: 'КД: 20 раундов • Мана: 25'},
    {name: 'Призрачная Стрела', badge: 'R', icon: './assets/heroes/icon_prizrachnaya_strela.jpg', emoji: '💫', desc: 'Выпускает стрелу, проходящую сквозь врагов. Наносит 200% урона и оглушает на 1 раунд с вероятностью 33%. Пронзает до 3 целей.', meta: 'КД: 5 раундов • Мана: 20 • Урон: 200% + стан 33%'},
    {name: 'Залп Бездны', badge: 'T', icon: './assets/heroes/icon_zalp_bezdny.jpg', emoji: '🌌', desc: 'ULTIMATE: Выпускает 7 стрел. Каждая стрела наносит 200% урона одному противнику. Если цель одна — весь урон попадает в неё 1400% урона.', meta: 'КД: 25 раундов • Мана: 40 • Урон: 1400% (7×200%)'},
    {name: 'Аптечка', badge: 'Y', icon: './assets/heroes/icon_aptechka.webp', emoji: '✚', desc: 'Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.', meta: 'КД: 0 раундов • Мана: 0 • +30% HP и маны, 1 раз за бой, не в PvP'},
    {name: 'Фурия', badge: 'U', icon: './assets/heroes/icon_furia.webp', emoji: '🔥', desc: '+30% урона на 3 раунда.', meta: 'КД: 8 раундов • Мана: 20 • +30% DMG 3р'},
    {name: 'Метка Смерти', badge: 'I', icon: './assets/heroes/icon_metka_teni.webp', emoji: '☠', desc: 'Метка на 3 раунда: цель получает +30% урона от твоих атак.', meta: 'КД: 8 раундов • Мана: 15 • +30% урона по цели 3р'}
  ]
},
{
  id: 'mage-m', name: 'AZURE SAGE', role: 'MAGE • Archmage - Male',
  img: './assets/heroes/mage-m.webp', thumb: './assets/heroes/mage-m.webp',
  stats: {HP: 900, DEF: 80, DMG: 260, MANA: 320, CRIT: 18, PARRY: 0, DODGE: 10},
  auto: {HP: 0, DEF: 0, DMG: 15, MANA: 15, CRIT: 0, PARRY: 0, DODGE: 0},
  autoLabel: 'Маг: +15 DMG +15 MANA за уровень',
  skills: [
    {name: 'Искривление Времени', badge: 'PASSIVE', icon: './assets/heroes/icon_iskrivlenie_vremeni.jpg', emoji: '⏳', desc: 'Действия Q/W/E/R/T продвигают цикл Искривления: бонус к урону +0%, +10%, +20%, +30%, +40%, +50%, после действия с +50% цикл сбрасывается. I, U и Y цикл не продвигают.', meta: 'Цикл Q/W/E/R/T: +0% до +50%, потом сброс'},
    {name: 'Ледяное Копьё', badge: 'W', icon: './assets/heroes/icon_ledyanoe_kopye.jpg', emoji: '❄', desc: 'Бросает ледяное копьё во врага, нанося 250% урона. При попадании защита врага -20% в следующем раунде.', meta: 'КД: 3 раундов • Мана: 10 • Урон 250% • DEF -20% в следующем раунде'},
    {name: 'Сфера Бури', badge: 'E', icon: './assets/heroes/icon_sfera_buri.jpg', emoji: '⚡', desc: 'Создаёт сферу, которая 3 раунда бьёт молнией одного врага на 160% урона каждый раунд. В PvP первый удар сразу при касте.', meta: 'КД: 10 раундов • Мана: 20 • 3 удара по 160% по одной цели'},
    {name: 'Лавина', badge: 'R', icon: './assets/heroes/icon_lavina.jpg', emoji: '🏔', desc: 'Вызывает лавину, которая наносит всем врагам 300% урона.', meta: 'КД: 15 раундов • Мана: 30 • Урон 300% всем врагам'},
    {name: 'Аннигиляция Времени', badge: 'T', icon: './assets/heroes/icon_annigilyatsiya_vremeni.jpg', emoji: '🌌', desc: 'ULTIMATE: Выбранный враг оглушается на 2 раунда. Через 2 раунда в начале твоего хода взрыв на 350% урона по одному врагу.', meta: 'КД: 25 раундов • Мана: 50 • Стан одной цели 2р + взрыв 350%'},
    {name: 'Аптечка', badge: 'Y', icon: './assets/heroes/icon_aptechka.webp', emoji: '✚', desc: 'Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.', meta: 'КД: 0 раундов • Мана: 0 • +30% HP и маны, 1 раз за бой, не в PvP'},
    {name: 'Фурия', badge: 'U', icon: './assets/heroes/icon_furia.webp', emoji: '🔥', desc: '+30% урона на 3 раунда.', meta: 'КД: 8 раундов • Мана: 20 • +30% DMG 3р'},
    {name: 'Временная Петля', badge: 'I', icon: './assets/heroes/icon_vremennaya_petlya.webp', emoji: '⏳', desc: 'Сразу уменьшает оставшийся КД скиллов W, E, R и U на 3 раунда и даёт +20% макс маны. Ульта T и этот скилл I не затрагиваются.', meta: 'КД: 20 раундов • Мана: 0 • -3 КД W/E/R/U • +20% макс маны'}
  ]
},
{
  id: 'mage-f', name: 'VOLCANIC', role: 'MAGE • Archmage - Female',
  img: './assets/heroes/mage-f.webp', thumb: './assets/heroes/mage-f.webp',
  stats: {HP: 950, DEF: 85, DMG: 250, MANA: 300, CRIT: 22, PARRY: 0, DODGE: 11},
  auto: {HP: 0, DEF: 0, DMG: 15, MANA: 15, CRIT: 0, PARRY: 0, DODGE: 0},
  autoLabel: 'Маг: +15 DMG +15 MANA за уровень',
  skills: [
    {name: 'Сердце Кальдеры', badge: 'PASSIVE', icon: './assets/heroes/icon_serdtse_kaldery.jpg', emoji: '🌋', desc: 'Каждое 4 заклинание поджигает землю на 2 раунда нанося 100% урона всем врагам.', meta: 'Каждое 4-е заклинание • Лава 100% 2р по всем врагам'},
    {name: 'Огненный Шар', badge: 'W', icon: './assets/heroes/icon_ognennyy_shar.jpg', emoji: '🔥', desc: 'Огненный шар наносит выбранной цели 150% урона и поджог 20% на 2 раунда. При крите остальные враги тоже получают 150% урона, а все враги вместо поджога получают лаву 20% на 2 раунда.', meta: 'КД: 4 раунда • Мана: 15 • Урон: 150% + 20% дот'},
    {name: 'Извержение', badge: 'E', icon: './assets/heroes/icon_izverzhenie.jpg', emoji: '💥', desc: 'Взрыв под ногами, отбрасывает всех врагов и наносит 200% урона. Оставляет лаву на 3 раунда: 50% урона за раунд всем врагам.', meta: 'КД: 12 раундов • Мана: 25 • Урон 200% AOE + дот'},
    {name: 'Метеор', badge: 'R', icon: './assets/heroes/icon_meteor.jpg', emoji: '☄', desc: 'Падает метеор нанося 500% урона всем врагам. В следующем раунде ударная волна наносит еще 300% урона всем врагам.', meta: 'КД: 20 раундов • Мана: 50 • Урон 500% + 300% AOE'},
    {name: 'Судный День', badge: 'T', icon: './assets/heroes/icon_sudnyy_den.jpg', emoji: '🌋', desc: 'ULTIMATE: 4 метеора за 4 раунда по всем врагам: первые 3 по 200% урона, последний суперметеор 400% + поджог земли 50% урона на 2 раунда выжившим.', meta: 'КД: 25 раундов • Мана: 100 • Урон: 1000% AOE + дот'},
    {name: 'Аптечка', badge: 'Y', icon: './assets/heroes/icon_aptechka.webp', emoji: '✚', desc: 'Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.', meta: 'КД: 0 раундов • Мана: 0 • +30% HP и маны, 1 раз за бой, не в PvP'},
    {name: 'Фурия', badge: 'U', icon: './assets/heroes/icon_furia.webp', emoji: '🔥', desc: '+30% урона на 3 раунда.', meta: 'КД: 8 раундов • Мана: 20 • +30% DMG 3р'},
    {name: 'Пепельный Покров', badge: 'I', icon: './assets/heroes/icon_pepelinyi_pokrov.webp', emoji: '🌋', desc: 'На 3 раунда: каждый враг, ударивший тебя, сразу получает 25% твоего урона истинным уроном.', meta: 'КД: 12 раундов • Мана: 25 • Истинный урон 25% атакующему 3р'}
  ]
},
{
  id: 'warrior-f', name: 'IRON VOW', role: 'SHIELD TANK • Warrior - Female',
  img: './assets/heroes/warrior-f.webp', thumb: './assets/heroes/warrior-f.webp',
  stats: {HP: 1500, DEF: 160, DMG: 175, MANA: 180, CRIT: 12, PARRY: 12, DODGE: 0},
  auto: {HP: 30, DEF: 5, DMG: 0, MANA: 0, CRIT: 0, PARRY: 0, DODGE: 0},
  autoLabel: 'Танк: +30 HP +5 DEF за уровень',
  skills: [
    {name: 'Клятва Стаи', badge: 'PASSIVE', icon: './assets/heroes/icon_klyatva_stai.jpg', emoji: '🐺', desc: 'При HP меньше 30% урон +50% и +30% лайфстил от нанесенного урона.', meta: 'КД: — • Мана: 0'},
    {name: 'Рассекающий Волк', badge: 'W', icon: './assets/heroes/icon_rassekayushchiy_volk.jpg', emoji: '🗡', desc: '2 удара мечом по 200% урона каждый.', meta: 'КД: 3 раунда • Мана: 5 • Урон: 400%'},
    {name: 'Щит Волчьего Вожака', badge: 'E', icon: './assets/heroes/icon_shchit_volchego_vozhaka.jpg', emoji: '🛡', desc: 'Поднимает щит с волком на 4 раунда, блокирует урон с вероятностью 50%. Успешный блок дает контратаку на 350% урона.', meta: 'КД: 15 раундов • Мана: 20 • Блок: 50%'},
    {name: 'Зов Стаи', badge: 'R', icon: './assets/heroes/icon_zov_stai.jpg', emoji: '🐾', desc: 'Волки бьют всех врагов на 200% урона. Первый попавший враг получает второй удар 200% и, если выжил, оглушается на 1 раунд.', meta: 'КД: 15 раундов • Мана: 20 • Волки: 200% AOE + стан'},
    {name: 'Альфа Хищник', badge: 'T', icon: './assets/heroes/icon_alfa_khishchnik.jpg', emoji: '🌕', desc: 'ULTIMATE: Превращается в волка на 5 раундов: +50% макс HP, +50% урона. Сам каст не наносит урона и крови. Каждое попадание во время волка сразу наносит кровотечение 50% базового урона истинным уроном.', meta: 'КД: 20 раундов • Мана: 20 • +50% HP +50% урона + кровь 50% базового от каждого попадания, без урона на касте'},
    {name: 'Аптечка', badge: 'Y', icon: './assets/heroes/icon_aptechka.webp', emoji: '✚', desc: 'Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.', meta: 'КД: 0 раундов • Мана: 0 • +30% HP и маны, 1 раз за бой, не в PvP'},
    {name: 'Панцирь', badge: 'U', icon: './assets/heroes/icon_pantsiri.webp', emoji: '🛡', desc: '+30% защиты на 3 раунда.', meta: 'КД: 8 раундов • Мана: 20 • +30% DEF 3р'},
    {name: 'Волчий Рывок', badge: 'I', icon: './assets/heroes/icon_volchiy_ryvok.webp', emoji: '🐺', desc: '200% урона и +20% шанс парирования на 2 раунда.', meta: 'КД: 6 раундов • Мана: 10 • Урон 200% • +20% парирование 2р'}
  ]
},
{
  id: 'warrior-m', name: 'LION WARDEN', role: 'SHIELD TANK • Warrior - Male',
  img: './assets/heroes/warrior-m.webp', thumb: './assets/heroes/warrior-m.webp',
  stats: {HP: 1600, DEF: 180, DMG: 180, MANA: 220, CRIT: 8, PARRY: 12, DODGE: 0},
  auto: {HP: 30, DEF: 5, DMG: 0, MANA: 0, CRIT: 0, PARRY: 0, DODGE: 0},
  autoLabel: 'Танк: +30 HP +5 DEF за уровень',
  skills: [
    {name: 'Непоколебимая Стена', badge: 'PASSIVE', icon: './assets/heroes/icon_nepokolebimaya_stena.jpg', emoji: '🦁', desc: 'За каждые 5% потерянного HP получает +3% защиты (до 30%). При HP меньше 30% получает щит 15% макс HP на 4 раунда (1 раз за бой).', meta: 'КД: - • Мана: 0 • DEF бонус: до 30% • Щит: 15%'},
    {name: 'Удар Льва', badge: 'W', icon: './assets/heroes/icon_udar_lva.jpg', emoji: '⚔', desc: 'Мощный удар щитом наносит 200% урона. При попадании оглушение на 1 раунд.', meta: 'КД: 8 раундов • Мана: 10 • Стан: 1 раунд • Урон 200%'},
    {name: 'Имперский Бастион', badge: 'E', icon: './assets/heroes/icon_imperskiy_bastion.jpg', emoji: '🛡', desc: 'Поднимает щит на 3 раунда, блокирует 50% урона и отражает 25% урона обратно. Союзники за спиной -20% урона.', meta: 'КД: 15 раундов • Мана: 30 • Блок: 50% • Отражение 25%'},
    {name: 'Рассекающий удар', badge: 'R', icon: './assets/heroes/icon_rassekayushchiy_udar.jpg', emoji: '📯', desc: 'Удар мечом 200% урона по ближайшему противнику.', meta: 'КД: 3 раунда • Мана: 5 • Урон 200%'},
    {name: 'Аватар Империи', badge: 'T', icon: './assets/heroes/icon_avatar_imperii.jpg', emoji: '👑', desc: 'ULTIMATE: Неуязвим на 2 раунда, +50% макс HP, +200% урона на 3 раунда. Все враги на поле боя получают 200% урона единожды.', meta: 'КД: 35 раундов • Мана: 50 • Урон: +200% • HP: +50%'},
    {name: 'Аптечка', badge: 'Y', icon: './assets/heroes/icon_aptechka.webp', emoji: '✚', desc: 'Восстанавливает 30% макс HP и 30% макс маны. Один раз за бой. Не работает в PvP.', meta: 'КД: 0 раундов • Мана: 0 • +30% HP и маны, 1 раз за бой, не в PvP'},
    {name: 'Панцирь', badge: 'U', icon: './assets/heroes/icon_pantsiri.webp', emoji: '🛡', desc: '+30% защиты на 3 раунда.', meta: 'КД: 8 раундов • Мана: 20 • +30% DEF 3р'},
    {name: 'Рык Льва', badge: 'I', icon: './assets/heroes/icon_ryk_liva.webp', emoji: '🦁', desc: '150% урона и -15% урона врага на 3 раунда.', meta: 'КД: 7 раундов • Мана: 15 • Урон 150% • -15% DMG врага 3р'}
  ]
}
];
function getHero(id){ return HEROES.find(h => h.id === id) || null; }
if(typeof module !== 'undefined' && module.exports){ module.exports = { HEROES, getHero }; }

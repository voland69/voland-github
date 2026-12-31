// Версия 30: бонус HP Аватара и Волка отдельным временным пулом через движок battle.js версии 24. В сохранение пишется только настоящее HP без остатка бонуса, сброс боя бонус не превращает в HP, зелье в бою с боссом лечит настоящее HP и пул не восстанавливает. Остальное как раньше.
// Версия 29: щит пассивки воина-мужчины отдельным пулом через движок battle.js версии 23: в карточке бойца щиты суммируются, сброс боя чистит пассивку, журнал понимает строку щита пассивки. Остальное как раньше.
// Версия 28: лимит масс-PvP 2 воина-мужчины в команде, с учётом идущих. Третий не войдёт в набор, в попапе сразу видна причина; автозащитники сверх лимита остаются защитниками штата, но в команду боя не попадают. Бастион союзников работает через движок battle.js версии 22. Остальное как раньше.
// Версия 27: Костяной Щит в PvP взрывается по всей вражеской команде владельца через движок battle.js версии 21. Страница даёт движку обе команды: battle.allies и battle.enemies в начале хода и в каждом действии, чтобы взрыв правильно уходил при обычном ударе, контратаке и эффектах начала хода. Остальные скиллы как раньше.
// Версия 26: Зов Стаи и Буря Стрел в PvP одним кастом через движок battle.js версии 20. Страница один раз вызывает executeSkill и даёт battle.enemies всех живых врагов; Зову Стаи список даётся танками вперёд для поиска первого попадания, Буря цель не выбирает и стреляет случайно. Флаг АОЕ для интерфейса добавлен по именам Судному Дню, Зову Стаи, Буре и Аватару, чтобы клиент не просил цель. Тюрьма, Извержение, Метеор, Судный День, Лавина и Аватар как раньше, остальные АОЕ по-прежнему циклом по целям.
// Версия 25: Лавина и Аватар Империи в PvP одним кастом через движок battle.js версии 19, страница один раз вызывает executeSkill и даёт battle.enemies всех живых врагов. Призрачная Стрела цель по-прежнему выбирает как обычный скилл с правилом танка, но страница даёт движку список врагов, чтобы стрела пронзила до 3 целей. Тюрьма, Извержение, Метеор и Судный День как раньше, остальные АОЕ по-прежнему циклом по целям.
// Версия 24: Судный День в PvP одним кастом через движок battle.js версии 17: страница один раз вызывает executeSkill и даёт battle.enemies всех живых врагов, первый метеор 200% по всем, дальше метеоры начала хода по всем живым, суперметеор 400% и лава по всем выжившим, мана/КД/счётчик заклинаний/пассивка один раз. Тюрьма, Извержение и Метеор как раньше, остальные АОЕ по-прежнему циклом по целям.
// Версия 23: Метеор в PvP одним кастом через движок battle.js версии 16: страница один раз вызывает executeSkill и даёт battle.enemies всех живых врагов, 500% по всем, мана/КД/счётчик заклинаний/пассивка один раз, ударная волна следующего раунда 300% по всем живым врагам. Тюрьма и Извержение как раньше, Судный День и остальные АОЕ по-прежнему циклом по целям.
// Версия 22: Извержение в PvP одним кастом через движок battle.js версии 15: страница один раз вызывает executeSkill и даёт battle.enemies всех живых врагов, взрыв 200% по всем, потом лава 50% по всем выжившим, мана/КД/счётчик заклинаний один раз. Огненному Шару маг-женщины страница тоже даёт список врагов, чтобы пассивка Сердце Калдеры била по всем, как в описании. Тюрьма как в версии 21, остальные АОЕ по-прежнему циклом по целям.
// Версия 21: Аметистовая Тюрьма в PvP одним кастом через движок battle.js версии 14: страница один раз вызывает executeSkill и даёт battle.enemies всех живых врагов, взрыв 300% по всем, стан только попавшим и выжившим, мана/КД/счётчик заклинаний/дух один раз. Остальные АОЕ по-прежнему циклом по целям, как было.
// Версия 20: физическое присутствие. В захваченном штате 1-5 защитников, они автоматически команда защиты. Свободный игрок без штата входит в бой сразу, защитник соседнего штата атакует/идёт к боссу сразу и покидает свой штат, защитник дальнего штата записывается только в наборе, резервирует место, 5 минут в переходе и присоединяется в конец очереди текущего раунда. После начала PvP набор закрыт. Нет присутствующих защитников к концу набора - штат переходит без босса; нет присутствующих атакующих - атака отменяется. Последний защитник ушёл вне боя - штат дикий. Смерть и уход - переход 5 минут. Босс: участники покидают свои штаты, дальний защитник может дойти через 5 минут, защитниками становятся 5 живых победителей с наибольшим личным уроном. Присутствие сохраняется в data/page19_states.json.
// Версия 19: PvP начинается с теми HP и маной, что были в наборе, без полного восстановления; после боя итоговые HP и мана всех участников сохраняются, мёртвым пишется 1 HP. В журнал PvP попадают весь урон и причины нулевого урона: саммоны, отражение, поглощение щитом, парирование, уклонение, блок, неуязвимость и инвиз; дубль строки каста перед результатом убран, цель указана в строке урона. Законченный бой хранится 35 секунд, чтобы клиент успел показать финал полные 30 секунд.
// Версия 18: карта сохраняется в data/page19_states.json и переживает рестарт. Ивент суббота и воскресенье по Лиссабону, сброс в субботу в 00:00, золото 100 за штат каждому члену гильдии с понедельника по пятницу в 01:00 по Лиссабону. Отрезанные земли: гильдия сохраняет самую большую часть, при равенстве самую старую, остальные штаты дикие, набор в отрезанном штате отменяется, идущий бой доигрывается. Мёртвые в PvP остаются в командах, бой после конца живёт ещё 20 секунд для финальной надписи и зрителей. Журнал карты по порядку сверху вниз.
// Версия 17: стан в PvP снимается в конце раунда через движок battle.js версии 7, при пропуске хода только consumeStunSkip, до конца раунда оглушённый не парирует и не уклоняется. Парирование только танкам, уклонение только остальным.
// Версия 16: статы, боец, скиллы и реген считает только центр в server.js. Страница берёт готовое из helpers.

// Сервер страницы 19, версия 15. Если в начале хода участника PvP ударная волна, поджог, яд или другой эффект начала хода убивает противника, ход на этом заканчивается: выбранный скилл не кастуется, мана и КД не тратятся, перехода на другую цель нет. Цель в PvP выбирается один раз в виде и не слетает, дальше нажимаются только скиллы.
// Версия 14. Действия только буквами Q, W, E, R, T, цифры и поиск скила по названию убраны. КД бойца объектом по буквам. Бой с боссом как 17-я v18 и 18-я v2: перед действием героя beginFighterTurn, ударная волна Метеора в следующем раунде при ходе героя, взрыв Аннигиляции после двух раундов при ходе героя, Тюрьма, Сфера и поджоги в конце раунда через tickRoundTimers, босс бьёт буквой Q и стан не получает. PvP 5 на 5 в режиме mass-pvp движка: beginFighterTurn в начале хода участника, поэтому Сфера после первого тика при касте, духи, легион, ударная волна и поджоги от источника бьют при ходе владельца, а Тюрьма в масс-режиме взрывается сразу при касте по движку, а в конце раунда, когда все живые сходили по разу, один раз тикают только таймеры и КД через tickRoundTimersMass. Нужен battle.js версии 15 для Тюрьмы и Извержения одним кастом (см. версии 21 и 22).
// Версия 12. PvP 5 на 5 на движке battle.js: боец из calcStats + makeFighter движка, скиллы героя из getSkillInfo, удар через executeSkill. АоЕ-скилл бьёт по всей вражеской команде, скилл танка прикрывает союзников щитом движка. Правило танка: одиночный удар только по живому танку, пока он есть. Очередь ходов защитник, атакующий по очереди.
// Бой с боссом копия механики 17-й: боец из движка, настоящие статы и скилы героя, журнал одна строка на удар, флоаты только по боссу. 1 этаж, смерть босса = территория гильдии с большим уроном. Смерть в бою с боссом выход, можно вернуться неограниченно.
// Тест: босс HP 500, DEF 100, DMG 100. Потом переделаем.
var TEST_MODE = true;
var BOSS_NAME = 'Моргуль, Пожиратель Света';
var BOSS_HP = 500;
var BOSS_DEF = 100;
var BOSS_DMG = 100;
var COUNTDOWN_MS = 5 * 60 * 1000;
var TRAVEL_MS = 5 * 60 * 1000;
var STATES_DEF = [{"id": 1, "name": "Мраколесье", "cx": 54, "cy": 62, "poly": [[4, -6], [54, 0], [104, -4], [98, 57], [105, 118], [55, 126], [6, 138], [9, 66]], "neighbors": [2, 11]}, {"id": 2, "name": "Тёмноводье", "cx": 146, "cy": 60, "poly": [[104, -4], [150, -6], [196, -2], [185, 63], [186, 128], [145, 127], [105, 118], [98, 57]], "neighbors": [1, 3, 12]}, {"id": 3, "name": "Кровавый Дол", "cx": 241, "cy": 67, "poly": [[196, -2], [247, -1], [298, 5], [292, 70], [288, 135], [236, 139], [186, 128], [185, 63]], "neighbors": [2, 4, 13]}, {"id": 4, "name": "Пепельные Пустоши", "cx": 349, "cy": 68, "poly": [[298, 5], [356, 4], [413, 0], [400, 65], [400, 131], [344, 130], [288, 135], [292, 70]], "neighbors": [3, 5, 14]}, {"id": 5, "name": "Шепчущие Холмы", "cx": 452, "cy": 66, "poly": [[413, 0], [453, -3], [493, 6], [501, 67], [503, 128], [452, 133], [400, 131], [400, 65]], "neighbors": [4, 6, 15]}, {"id": 6, "name": "Гнилая Топь", "cx": 548, "cy": 67, "poly": [[493, 6], [550, 12], [606, 1], [597, 64], [589, 127], [546, 133], [503, 128], [501, 67]], "neighbors": [5, 7, 16]}, {"id": 7, "name": "Чёрный Утёс", "cx": 652, "cy": 64, "poly": [[606, 1], [654, 7], [702, 1], [709, 63], [712, 126], [650, 121], [589, 127], [597, 64]], "neighbors": [6, 8, 17]}, {"id": 8, "name": "Проклятая Долина", "cx": 747, "cy": 60, "poly": [[702, 1], [747, -6], [793, -5], [781, 59], [786, 124], [749, 119], [712, 126], [709, 63]], "neighbors": [7, 9, 18]}, {"id": 9, "name": "Костяной Перевал", "cx": 845, "cy": 60, "poly": [[793, -5], [847, 4], [901, -2], [909, 60], [900, 122], [843, 119], [786, 124], [781, 59]], "neighbors": [8, 10, 19]}, {"id": 10, "name": "Туманные Болота", "cx": 951, "cy": 58, "poly": [[901, -2], [954, -2], [1006, -6], [997, 55], [995, 116], [947, 117], [900, 122], [909, 60]], "neighbors": [9, 20]}, {"id": 11, "name": "Плачущие Скалы", "cx": 51, "cy": 183, "poly": [[6, 138], [55, 126], [105, 118], [95, 180], [89, 242], [46, 238], [2, 237], [10, 188]], "neighbors": [12, 1, 21]}, {"id": 12, "name": "Забытый Лес", "cx": 147, "cy": 183, "poly": [[105, 118], [145, 127], [186, 128], [202, 183], [205, 240], [147, 247], [89, 242], [95, 180]], "neighbors": [11, 13, 2, 22]}, {"id": 13, "name": "Кровавая Гавань", "cx": 242, "cy": 188, "poly": [[186, 128], [236, 139], [288, 135], [280, 191], [289, 247], [247, 242], [205, 240], [202, 183]], "neighbors": [12, 14, 3, 23]}, {"id": 14, "name": "Мёртвые Земли", "cx": 341, "cy": 191, "poly": [[288, 135], [344, 130], [400, 131], [389, 191], [395, 252], [342, 250], [289, 247], [280, 191]], "neighbors": [13, 15, 4, 24]}, {"id": 15, "name": "Тёмный Край", "cx": 451, "cy": 187, "poly": [[400, 131], [452, 133], [503, 128], [509, 182], [509, 237], [452, 242], [395, 252], [389, 191]], "neighbors": [14, 16, 5, 25]}, {"id": 16, "name": "Огненные Пики", "cx": 553, "cy": 187, "poly": [[503, 128], [546, 133], [589, 127], [606, 186], [608, 248], [557, 252], [509, 237], [509, 182]], "neighbors": [15, 17, 6, 26]}, {"id": 17, "name": "Ледяные Врата", "cx": 655, "cy": 187, "poly": [[589, 127], [650, 121], [712, 126], [716, 186], [701, 245], [655, 255], [608, 248], [606, 186]], "neighbors": [16, 18, 7, 27]}, {"id": 18, "name": "Штормовой Берег", "cx": 750, "cy": 186, "poly": [[712, 126], [749, 119], [786, 124], [791, 186], [798, 248], [749, 250], [701, 245], [716, 186]], "neighbors": [17, 19, 8, 28]}, {"id": 19, "name": "Пылающая Пустыня", "cx": 844, "cy": 188, "poly": [[786, 124], [843, 119], [900, 122], [895, 189], [895, 257], [846, 256], [798, 248], [791, 186]], "neighbors": [18, 20, 9, 29]}, {"id": 20, "name": "Змеиный Яр", "cx": 947, "cy": 188, "poly": [[900, 122], [947, 117], [995, 116], [998, 185], [998, 255], [947, 266], [895, 257], [895, 189]], "neighbors": [19, 10, 30]}, {"id": 21, "name": "Волчья Пасть", "cx": 47, "cy": 303, "poly": [[2, 237], [46, 238], [89, 242], [96, 305], [99, 368], [50, 369], [2, 364], [-8, 300]], "neighbors": [22, 11, 31]}, {"id": 22, "name": "Воронья Башня", "cx": 153, "cy": 304, "poly": [[89, 242], [147, 247], [205, 240], [214, 300], [214, 360], [157, 372], [99, 368], [96, 305]], "neighbors": [21, 23, 12, 32]}, {"id": 23, "name": "Тихая Мгла", "cx": 250, "cy": 302, "poly": [[205, 240], [247, 242], [289, 247], [296, 304], [286, 361], [250, 366], [214, 360], [214, 300]], "neighbors": [22, 24, 13, 33]}, {"id": 24, "name": "Кровавый Трон", "cx": 343, "cy": 310, "poly": [[289, 247], [342, 250], [395, 252], [390, 318], [402, 384], [345, 366], [286, 361], [296, 304]], "neighbors": [23, 25, 14, 34]}, {"id": 25, "name": "Проклятый Крест", "cx": 455, "cy": 310, "poly": [[395, 252], [452, 242], [509, 237], [520, 300], [511, 364], [458, 380], [402, 384], [390, 318]], "neighbors": [24, 26, 15, 35]}, {"id": 26, "name": "Тёмная Чаща", "cx": 554, "cy": 305, "poly": [[509, 237], [557, 252], [608, 248], [590, 309], [586, 372], [550, 358], [511, 364], [520, 300]], "neighbors": [25, 27, 16, 36]}, {"id": 27, "name": "Пепельный Трон", "cx": 648, "cy": 312, "poly": [[608, 248], [655, 255], [701, 245], [697, 315], [699, 386], [644, 369], [586, 372], [590, 309]], "neighbors": [26, 28, 17, 37]}, {"id": 28, "name": "Мглистые Поля", "cx": 746, "cy": 316, "poly": [[701, 245], [749, 250], [798, 248], [788, 313], [789, 379], [744, 388], [699, 386], [697, 315]], "neighbors": [27, 29, 18, 38]}, {"id": 29, "name": "Чёрные Топи", "cx": 843, "cy": 314, "poly": [[798, 248], [846, 256], [895, 257], [897, 315], [891, 372], [840, 373], [789, 379], [788, 313]], "neighbors": [28, 30, 19, 39]}, {"id": 30, "name": "Кровавый Лес", "cx": 949, "cy": 316, "poly": [[895, 257], [947, 266], [998, 255], [1006, 313], [1006, 371], [949, 379], [891, 372], [897, 315]], "neighbors": [29, 20, 40]}, {"id": 31, "name": "Забытые Руины", "cx": 48, "cy": 433, "poly": [[2, 364], [50, 369], [99, 368], [99, 438], [94, 508], [47, 498], [0, 493], [-7, 428]], "neighbors": [32, 21, 41]}, {"id": 32, "name": "Тёмные Воды", "cx": 151, "cy": 431, "poly": [[99, 368], [157, 372], [214, 360], [212, 424], [192, 485], [143, 495], [94, 508], [99, 438]], "neighbors": [31, 33, 22, 42]}, {"id": 33, "name": "Костяной Лес", "cx": 249, "cy": 429, "poly": [[214, 360], [250, 366], [286, 361], [285, 434], [304, 505], [247, 500], [192, 485], [212, 424]], "neighbors": [32, 34, 23, 43]}, {"id": 34, "name": "Шепчущий Дол", "cx": 344, "cy": 438, "poly": [[286, 361], [345, 366], [402, 384], [392, 445], [391, 507], [348, 505], [304, 505], [285, 434]], "neighbors": [33, 35, 24, 44]}, {"id": 35, "name": "Мёртвый Край", "cx": 451, "cy": 437, "poly": [[402, 384], [458, 380], [511, 364], [511, 427], [498, 488], [446, 504], [391, 507], [392, 445]], "neighbors": [34, 36, 25, 45]}, {"id": 36, "name": "Огненный Дол", "cx": 553, "cy": 429, "poly": [[511, 364], [550, 358], [586, 372], [600, 434], [614, 497], [556, 492], [498, 488], [511, 427]], "neighbors": [35, 37, 26, 46]}, {"id": 37, "name": "Ледяной Трон", "cx": 650, "cy": 440, "poly": [[586, 372], [644, 369], [699, 386], [692, 448], [703, 509], [658, 508], [614, 497], [600, 434]], "neighbors": [36, 38, 27, 47]}, {"id": 38, "name": "Штормовая Долина", "cx": 748, "cy": 446, "poly": [[699, 386], [744, 388], [789, 379], [789, 442], [808, 502], [756, 512], [703, 509], [692, 448]], "neighbors": [37, 39, 28, 48]}, {"id": 39, "name": "Пылающие Холмы", "cx": 845, "cy": 435, "poly": [[789, 379], [840, 373], [891, 372], [890, 432], [900, 491], [853, 489], [808, 502], [789, 442]], "neighbors": [38, 40, 29, 49]}, {"id": 40, "name": "Змеиная Топь", "cx": 948, "cy": 432, "poly": [[891, 372], [949, 379], [1006, 371], [1008, 434], [995, 496], [948, 485], [900, 491], [890, 432]], "neighbors": [39, 30, 50]}, {"id": 41, "name": "Волчий Дол", "cx": 45, "cy": 560, "poly": [[0, 493], [47, 498], [94, 508], [88, 567], [89, 626], [46, 612], [2, 618], [-9, 556]], "neighbors": [42, 31]}, {"id": 42, "name": "Воронья Долина", "cx": 144, "cy": 560, "poly": [[94, 508], [143, 495], [192, 485], [199, 553], [203, 621], [146, 628], [89, 626], [88, 567]], "neighbors": [41, 43, 32]}, {"id": 43, "name": "Тихий Край", "cx": 250, "cy": 560, "poly": [[192, 485], [247, 500], [304, 505], [306, 566], [299, 626], [251, 622], [203, 621], [199, 553]], "neighbors": [42, 44, 33]}, {"id": 44, "name": "Кровавая Топь", "cx": 349, "cy": 565, "poly": [[304, 505], [348, 505], [391, 507], [389, 565], [406, 620], [352, 623], [299, 626], [306, 566]], "neighbors": [43, 45, 34]}, {"id": 45, "name": "Проклятые Земли", "cx": 446, "cy": 560, "poly": [[391, 507], [446, 504], [498, 488], [502, 552], [490, 616], [448, 626], [406, 620], [389, 565]], "neighbors": [44, 46, 35]}, {"id": 46, "name": "Тёмный Дол", "cx": 554, "cy": 554, "poly": [[498, 488], [556, 492], [614, 497], [619, 557], [605, 615], [547, 612], [490, 616], [502, 552]], "neighbors": [45, 47, 36]}, {"id": 47, "name": "Пепельная Долина", "cx": 653, "cy": 558, "poly": [[614, 497], [658, 508], [703, 509], [688, 560], [691, 614], [648, 608], [605, 615], [619, 557]], "neighbors": [46, 48, 37]}, {"id": 48, "name": "Мглистый Лес", "cx": 748, "cy": 562, "poly": [[703, 509], [756, 512], [808, 502], [798, 559], [794, 616], [742, 625], [691, 614], [688, 560]], "neighbors": [47, 49, 38]}, {"id": 49, "name": "Чёрный Дол", "cx": 848, "cy": 556, "poly": [[808, 502], [853, 489], [900, 491], [888, 557], [895, 624], [845, 611], [794, 616], [798, 559]], "neighbors": [48, 50, 39]}, {"id": 50, "name": "Забытый Край", "cx": 945, "cy": 558, "poly": [[900, 491], [948, 485], [995, 496], [991, 558], [995, 621], [945, 631], [895, 624], [888, 557]], "neighbors": [49, 40]}];

var fs = require('fs');
var path = require('path');
var MAP_FILE = path.join(__dirname, '..', 'data', 'page19_states.json');
var GOLD_PER_STATE = 100;
var FINISHED_KEEP_MS = 35 * 1000;
var schedule = { lastResetWeek: null, lastPayoutDate: null };
var states = {};
for (var i = 0; i < STATES_DEF.length; i++) { states[STATES_DEF[i].id] = { owner: null, ownerKey: null, color: null, pattern: null, color1: null, color2: null, status: 'wild', capturedAt: null }; }
var battles = {}; // stateId -> battle
var presence = {}; // username -> {status:'guard'|'transit'|'battle', stateId, guildKey, heroName, purpose, fromStateId, toStateId, battleStateId, side, arrivesAt}
var legacyPresenceMigration = false;
var mapLog = [{ hero_name: 'СИСТЕМА', message: 'Карта мира открыта. Пятьдесят штатов ждут.', time: Date.now(), kind: 'normal' }];
var globalChat = [];
var guildChats = {};

function addMapLog(message){
  mapLog.push({ hero_name:'СИСТЕМА', message:message, time:Date.now(), kind:'normal' });
  if(mapLog.length > 100) mapLog = mapLog.slice(-100);
}
// --- Расписание по Лиссабону и сохранение карты ---
function lisbonParts(nowMs){
  var fmt = new Intl.DateTimeFormat('en-CA', { timeZone:'Europe/Lisbon', weekday:'short', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23' });
  var parts = {};
  fmt.formatToParts(new Date(nowMs)).forEach(function(p){ parts[p.type] = p.value; });
  var wd = { Sun:0, Mon:1, Tue:2, Wed:3, Thu:4, Fri:5, Sat:6 }[parts.weekday];
  return { date: parts.year + '-' + parts.month + '-' + parts.day, weekday: wd, hour: parseInt(parts.hour, 10) % 24, minute: parseInt(parts.minute, 10) };
}
function dateAddDays(dateStr, delta){
  var p = dateStr.split('-');
  var d = new Date(Date.UTC(parseInt(p[0],10), parseInt(p[1],10)-1, parseInt(p[2],10) + delta));
  return d.toISOString().slice(0,10);
}
function weekdayOfDate(dateStr){
  var p = dateStr.split('-');
  return new Date(Date.UTC(parseInt(p[0],10), parseInt(p[1],10)-1, parseInt(p[2],10))).getUTCDay();
}
function cycleSaturday(dateStr, weekday){
  return dateAddDays(dateStr, -((weekday + 1) % 7));
}
function payoutDatesBetween(afterDate, upToDate){
  var out = [];
  if(!afterDate || !upToDate || afterDate >= upToDate) return out;
  var d = dateAddDays(afterDate, 1);
  while(d <= upToDate){
    var wd = weekdayOfDate(d);
    if(wd >= 1 && wd <= 5) out.push(d);
    d = dateAddDays(d, 1);
  }
  return out;
}
function latestDuePayoutDate(parts){
  if(parts.weekday >= 1 && parts.weekday <= 5 && parts.hour >= 1) return parts.date;
  var d = dateAddDays(parts.date, -1);
  while(weekdayOfDate(d) === 0 || weekdayOfDate(d) === 6) d = dateAddDays(d, -1);
  return d;
}
function initSchedule(parts){
  schedule.lastResetWeek = cycleSaturday(parts.date, parts.weekday);
  schedule.lastPayoutDate = latestDuePayoutDate(parts);
}
function saveMapState(){
  try{
    var dir = path.dirname(MAP_FILE);
    if(!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive:true });
    var data = { version:2, lastResetWeek:schedule.lastResetWeek, lastPayoutDate:schedule.lastPayoutDate, states:{}, presence:{} };
    for(var id in states){
      var s = states[id];
      data.states[id] = { owner:s.owner, ownerKey:s.ownerKey, color:s.color, pattern:s.pattern, color1:s.color1, color2:s.color2, status:s.status, capturedAt:s.capturedAt || null };
    }
    for(var un in presence){
      var pr = presence[un];
      if(pr && pr.status && pr.status !== 'free') data.presence[un] = pr;
    }
    var tmp = MAP_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
    fs.renameSync(tmp, MAP_FILE);
  }catch(e){ console.error('page19 save map', e); }
}
function loadMapState(){
  try{
    if(fs.existsSync(MAP_FILE)){
      var data = JSON.parse(fs.readFileSync(MAP_FILE, 'utf8'));
      if(data && data.states){
        for(var id in states){
          var s = data.states[id];
          if(s && s.status === 'taken' && s.ownerKey){
            states[id] = { owner:s.owner || null, ownerKey:s.ownerKey, color:s.color || null, pattern:s.pattern || null, color1:s.color1 || null, color2:s.color2 || null, status:'taken', capturedAt:s.capturedAt || null };
          }
        }
      }
      if(data && data.presence && typeof data.presence === 'object'){
        presence = {};
        for(var un2 in data.presence){
          var pr2 = data.presence[un2];
          if(pr2 && (pr2.status === 'guard' || pr2.status === 'transit' || pr2.status === 'battle')) presence[un2] = pr2;
        }
      } else {
        legacyPresenceMigration = true;
      }
      if(data && typeof data.lastResetWeek === 'string' && typeof data.lastPayoutDate === 'string'){
        schedule.lastResetWeek = data.lastResetWeek;
        schedule.lastPayoutDate = data.lastPayoutDate;
        return;
      }
    }
  }catch(e){ console.error('page19 load map', e); }
  initSchedule(lisbonParts(Date.now()));
}
loadMapState();
function guildKeyOfGuild(g){
  if(!g) return null;
  if(g.id) return 'guild:' + g.id;
  if(g.name) return 'guild:' + g.name;
  return null;
}
function guildMemberUsernames(g){
  var out = [];
  var seen = {};
  function add(u){ if(u && !seen[u]){ seen[u] = true; out.push(u); } }
  if(g && Array.isArray(g.members)){
    g.members.forEach(function(m){ add(typeof m === 'string' ? m : (m && m.username)); });
  } else if(g && g.members && typeof g.members === 'object'){
    Object.keys(g.members).forEach(add);
  }
  return out;
}
function payGoldForDate(dateStr, helpers){
  var countByKey = {};
  for(var id in states){
    var s = states[id];
    if(s.status === 'taken' && s.ownerKey && guardCount(id) > 0) countByKey[s.ownerKey] = (countByKey[s.ownerKey] || 0) + 1;
  }
  var guilds = helpers.battleGetGuilds() || {};
  Object.keys(guilds).forEach(function(gid){
    var g = guilds[gid];
    var key = guildKeyOfGuild(g);
    var count = key ? (countByKey[key] || 0) : 0;
    if(!count) return;
    var amount = count * GOLD_PER_STATE;
    var paid = 0;
    guildMemberUsernames(g).forEach(function(username){
      var loaded = loadActive19(username, helpers);
      if(loaded && !loaded.error && loaded.active){
        loaded.active.gold = (typeof loaded.active.gold === 'number' ? loaded.active.gold : 0) + amount;
        saveUser19(username, helpers, loaded.userData);
        paid++;
      }
    });
    if(paid) addMapLog('Золото за штаты ' + dateStr + ': гильдия ' + (g.name || key) + ', штатов ' + count + ', каждому члену +' + amount + ' золота.');
  });
}
function wildState(stateId){
  states[stateId] = { owner:null, ownerKey:null, color:null, pattern:null, color1:null, color2:null, status:'wild', capturedAt:null };
}
function resetMap(){
  for(var id in states) wildState(id);
  battles = {};
  presence = {};
  addMapLog('Карта сброшена. Все пятьдесят штатов снова дикие. Ивент начался.');
  saveMapState();
}
function cancelBattlesWeekday(){
  var ids = Object.keys(battles);
  if(!ids.length) return;
  var changed = false;
  ids.forEach(function(id){
    var b = battles[id];
    if(!b) return;
    if(b.type === 'pvp'){
      (b.attackers || []).forEach(function(row){
        if(row.pending) convertPendingRowPresence(b, row, 'leave');
        else if(row.fighter && row.fighter.hp > 0) setFreePresence(row.username);
      });
      (b.defenders || []).forEach(function(row){
        if(row.pending) convertPendingRowPresence(b, row, 'guard');
      });
    } else if(b.type === 'boss' && b.players){
      Object.keys(b.players).forEach(function(un){
        var row = b.players[un];
        if(row && row.pending) convertPendingBossPresence(b, un, 'leave');
        else if(row && row.fighter && row.fighter.hp > 0) setFreePresence(un);
      });
    }
    if(b.cutPending){ cleanupGuardsOfState(b.stateId, true); wildState(b.stateId); changed = true; }
  });
  battles = {};
  addMapLog('Ивент окончен. Незаконченные бои отменены, карта только для просмотра до субботы.');
  saveMapState();
}
function checkSchedule(helpers, nowMs){
  var parts = lisbonParts(nowMs || Date.now());
  if(!schedule.lastResetWeek || !schedule.lastPayoutDate) initSchedule(parts);
  var sat = cycleSaturday(parts.date, parts.weekday);
  if(schedule.lastResetWeek !== sat){
    var prevMon = dateAddDays(sat, -5);
    var prevFri = dateAddDays(sat, -1);
    var after = schedule.lastPayoutDate > dateAddDays(prevMon, -1) ? schedule.lastPayoutDate : dateAddDays(prevMon, -1);
    var dueBeforeReset = payoutDatesBetween(after, prevFri);
    schedule.lastPayoutDate = prevFri;
    saveMapState();
    dueBeforeReset.forEach(function(d){ payGoldForDate(d, helpers); });
    schedule.lastResetWeek = sat;
    resetMap();
  }
  var end = latestDuePayoutDate(parts);
  var cycleMon = dateAddDays(sat, 2);
  var cycleFri = dateAddDays(sat, 6);
  var due = payoutDatesBetween(schedule.lastPayoutDate, end).filter(function(d){ return d >= cycleMon && d <= cycleFri; });
  if(due.length){
    schedule.lastPayoutDate = end;
    saveMapState();
    due.forEach(function(d){ payGoldForDate(d, helpers); });
  }
  if(parts.weekday >= 1 && parts.weekday <= 5) cancelBattlesWeekday();
  return parts;
}
function eventInfo(parts){
  var active = parts.weekday === 0 || parts.weekday === 6;
  return {
    active: active,
    weekday: parts.weekday,
    date: parts.date,
    text: active ? 'Ивент идёт: суббота и воскресенье. Сброс карты в субботу в 00:00 по Лиссабону.' : 'Ивент в субботу и воскресенье. В будни карта только для просмотра, золото за штаты в 01:00 по Лиссабону.'
  };
}

// --- Бой с боссом: копия 17-й (v17). PvP этот блок не трогает. ---
var battleEngine = null;
try { battleEngine = require('./battle.js'); } catch(e) { try { battleEngine = require('../battle.js'); } catch(e2) { battleEngine = null; } }
var floatSeq = 0;
var POTION_DEFS = {};
(function(){
  var amounts = { xs:{hp:50, mana:20, stam:5}, s:{hp:100, mana:40, stam:10}, m:{hp:200, mana:80, stam:15}, l:{hp:400, mana:150, stam:25} };
  var types = { hp:{label:'HP'}, mana:{label:'МАНА'}, stam:{label:'СТАМИНА'} };
  var sizes = { xs:'МАЛОЕ', s:'СРЕДНЕЕ', m:'БОЛЬШОЕ', l:'ОГРОМНОЕ' };
  Object.keys(types).forEach(function(tp){
    Object.keys(amounts).forEach(function(sz){
      var id = 'potion-' + tp + '-' + sz;
      var amt = amounts[sz][tp];
      POTION_DEFS[id] = { id:id, name:'Зелье ' + types[tp].label + ' ' + sizes[sz], desc:'Восстанавливает ' + amt + ' ' + types[tp].label, icon:'./assets/ui/potions/' + tp + '-' + sz + '.webp', isPotion:true, potionType:tp, amount:amt, slot:'', rarity:'common', bonus:{} };
    });
  });
})();
function invId(entry){
  if(entry && typeof entry === 'object' && entry.id) return entry.id;
  return entry;
}
function calcForActive(active, helpers, username){
  var pack = helpers.battleCalcForActive(username, active);
  return pack ? pack.calc : null;
}

function applyRegenToActive(active, calc, helpers){
  return helpers.battleApplyRegen(active, calc);
}
function heroView(active, helpers, username){
  return helpers.battleHeroView(username, active);
}
function potionsForHero(active){
  var out = [];
  var inv = [];
  try{
    if(Array.isArray(active.inventory)) inv = active.inventory;
    else if(Array.isArray(active.items)) inv = active.items;
  }catch(e){}
  for(var i=0;i<inv.length;i++){
    var entry = inv[i];
    var id = invId(entry);
    if(!id || !POTION_DEFS[id]) continue;
    var def = POTION_DEFS[id];
    var idx = -1;
    for(var j=0;j<out.length;j++){ if(out[j].id === id) idx = j; }
    if(idx >= 0){
      out[idx].count += 1;
    } else {
      out.push({ id:id, name:def.name, desc:def.desc, icon:def.icon, type:def.potionType === 'hp' ? 'HP' : (def.potionType === 'mana' ? 'MANA' : 'STAM'), amount:def.amount, heal:def.amount, count:1 });
    }
  }
  return out;
}
function newFloat(id, target, kind, value, attacker, crit, label){
  floatSeq += 1;
  return { id:'f' + floatSeq + '_' + Date.now() + '_' + Math.random().toString(36).slice(2,6), target:target, kind:kind, value:value, attacker:attacker || '', crit:!!crit, label:label || '', at: Date.now() };
}
function isPoisonText(txt){
  var t = String(txt || '').toLowerCase();
  return t.indexOf('яд') !== -1 || t.indexOf('отрав') !== -1 || t.indexOf('поисон') !== -1 || t.indexOf('ожог') !== -1 || t.indexOf('горен') !== -1 || t.indexOf('огонь') !== -1 || t.indexOf('poison') !== -1 || t.indexOf('burn') !== -1;
}
function parseEngineLog(txt, bossName){
  var raw = String(txt || '').trim();
  if(!raw) return null;
  var low = raw.toLowerCase();
  if(low.indexOf('раунд') !== -1) return null;
  if(low.indexOf('пропускает ход') !== -1) return null;
  var boss = bossName || BOSS_NAME;
  if(low.indexOf('от яда') !== -1 || low.indexOf('от ожога') !== -1 || low.indexOf('от отравления') !== -1 || low.indexOf('от горения') !== -1){
    var dm = raw.match(/(\d+)\s*урона/);
    if(!dm) return null;
    var hm = raw.match(/HP\s*(\d+)\s*\/\s*(\d+)/) || raw.match(/\[(\d+)\/(\d+)\]/);
    var label = (low.indexOf('ожог') !== -1 || low.indexOf('горен') !== -1 || low.indexOf('огонь') !== -1) ? 'Ожог' : 'Яд';
    var msg = label + ' - ' + dm[1] + (hm ? ' - ' + hm[1] + '/' + hm[2] : '');
    return { message: msg, kind: 'poison' };
  }
  if(raw.indexOf('получил') === -1 || raw.indexOf('урона') === -1) return null;
  var arrow = raw.indexOf('->');
  if(arrow !== -1){
    var target = raw.slice(arrow + 2, raw.indexOf(' получил', arrow)).trim();
    if(target && target !== boss && target.indexOf('БОСС') === -1 && target.indexOf('Моргуль') === -1) return null;
  }
  var attacker = '';
  var skill = '';
  var useIdx = raw.indexOf(' использовал ');
  if(useIdx !== -1){
    attacker = raw.slice(0, useIdx).trim();
    if(attacker === boss || attacker.indexOf('БОСС') !== -1 || attacker.indexOf('Моргуль') !== -1) return null;
    var afterUse = raw.slice(useIdx + ' использовал '.length);
    var endSkill = afterUse.indexOf(' ->');
    if(endSkill === -1) endSkill = afterUse.indexOf(' [');
    if(endSkill === -1) endSkill = afterUse.length;
    skill = afterUse.slice(0, endSkill).trim();
    skill = skill.split(' [')[0].trim();
    skill = skill.split(' (')[0].trim();
  } else {
    return null;
  }
  if(!attacker || !skill) return null;
  var dmgM = raw.match(/(\d+)\s*урона/);
  if(!dmgM) return null;
  var hpM = raw.match(/HP\s*(\d+)\s*\/\s*(\d+)/) || raw.match(/\[(\d+)\/(\d+)\]/);
  var kind = 'normal';
  if(raw.indexOf('КРИТ') !== -1) kind = 'crit';
  else if(isPoisonText(raw) || isPoisonText(skill)) kind = 'poison';
  var outMsg = attacker + ' - ' + skill + ' - ' + dmgM[1] + (hpM ? ' - ' + hpM[1] + '/' + hpM[2] : '');
  return { message: outMsg, kind: kind };
}
function cleanStoredLog(entries, bossName){
  var out = [];
  var list = entries || [];
  for(var i=0;i<list.length;i++){
    var e = list[i];
    if(!e) continue;
    if(e.hero_name === 'СИСТЕМА'){
      out.push({ hero_name: 'СИСТЕМА', message: e.message || '', time: e.time || Date.now(), kind: e.kind || 'normal' });
      continue;
    }
    if(e.kind && e.message && String(e.message).indexOf(' - ') !== -1){
      out.push({ hero_name: '', message: e.message, time: e.time || Date.now(), kind: e.kind });
      continue;
    }
    var parsed = parseEngineLog(e.message || e.msg || e.text || '', bossName);
    if(!parsed) continue;
    out.push({ hero_name: '', message: parsed.message, time: e.time || Date.now(), kind: parsed.kind });
  }
  return out;
}
function appendBattleSystem(battle, message, kind){
  try{
    if(!battle) return;
    if(!Array.isArray(battle.log)) battle.log = [];
    battle.log.push({ hero_name:'СИСТЕМА', message:message, time:Date.now(), kind:kind || 'normal' });
  }catch(e){}
}
function appendBossLog(battle, engineLog, bossName){
  try{
    if(!battle || !engineLog) return;
    if(!Array.isArray(battle.log)) battle.log = [];
    var raw = [];
    for(var i=0;i<engineLog.length;i++){
      var lm = engineLog[i];
      var ltxt = lm && (lm.msg || lm.text || '');
      if(ltxt) raw.push({ hero_name: 'БОЙ', message: ltxt, time: Date.now() });
    }
    var cleaned = cleanStoredLog(raw, bossName);
    for(var j=0;j<cleaned.length;j++){ battle.log.push(cleaned[j]); }
  }catch(e){}
}

// --- PvP 5 на 5: хелперы движка battle.js. Бой с боссом их НЕ использует. ---
function skillText(info){
  if(!info) return '';
  return String((info.name||'') + ' ' + (info.desc||'') + ' ' + (info.short||'')).toLowerCase();
}
function isAoeSkill(info){
  if(!info) return false;
  // Эти скиллы сервер уже кастует по всем, но в описании нет фраз-триггеров ниже.
  if(info.name === 'Судный День' || info.name === 'Зов Стаи' || info.name === 'Буря Стрел' || info.name === 'Аватар Империи') return true;
  if(info.aoe === true || info.isAoe === true || info.targetAll === true || info.multi === true || info.type === 'aoe' || info.target === 'all' || info.target === 'enemies') return true;
  var t = skillText(info);
  if(t.indexOf('леч') !== -1 || t.indexOf('восстанавливает') !== -1 || t.indexOf('heal') !== -1) return false;
  return t.indexOf('всем врагам') !== -1 || t.indexOf('по всем') !== -1 || t.indexOf('всех врагов') !== -1 || t.indexOf('всем противникам') !== -1 || t.indexOf('по площади') !== -1 || t.indexOf('aoe') !== -1 || t.indexOf('массовый урон') !== -1;
}
function isBuffSkill(info){
  if(!info) return false;
  if(info.buff === true || info.isBuff === true || info.type === 'buff' || info.type === 'heal' || info.self === true) return true;
  var t = skillText(info);
  if(t.indexOf('леч') !== -1 || t.indexOf('восстанавливает') !== -1 || t.indexOf('heal') !== -1) return true;
  if(t.indexOf('снижает урон') !== -1 || t.indexOf('урон по союзникам') !== -1 || t.indexOf('прикры') !== -1) return true;
  if(t.indexOf('урон') !== -1 || t.indexOf('damage') !== -1 || t.indexOf('наносит') !== -1) return false;
  return t.indexOf('щит') !== -1 || t.indexOf('защи') !== -1 || t.indexOf('иммун') !== -1 || t.indexOf('очищ') !== -1 || t.indexOf('бафф') !== -1;
}
function isProtectSkill(info){
  if(!info) return false;
  if(info.protect === true || info.protectAllies === true) return true;
  var t = skillText(info);
  return t.indexOf('союзник') !== -1 || t.indexOf('команд') !== -1 || t.indexOf('прикры') !== -1 || t.indexOf('урон по союзникам') !== -1 || (t.indexOf('щит') !== -1 && t.indexOf('всем') !== -1);
}

function parseSkillKey(body){
  var key = body.skill !== undefined ? body.skill : body.action;
  return ['Q', 'W', 'E', 'R', 'T'].indexOf(key) === -1 ? null : key;
}
function cleanPvpLabel(label){
  return String(label || '').replace(/\s*\[[^\]]*\]/g, '').replace(/\s+\)/g, ')').replace(/\s+/g, ' ').trim();
}
function pvpLogKind(raw, label, crit){
  if(crit) return 'crit';
  var t = String(raw || '') + ' ' + String(label || '');
  if(isPoisonText(t) || /кровотеч|поджог/i.test(t)) return 'poison';
  return 'normal';
}
function parsePvpEngineLog(txt){
  var raw = String(txt || '').trim();
  if(!raw) return null;
  var low = raw.toLowerCase();
  if(/^раунд\s+\d+$/i.test(raw)) return null;
  if(low.indexOf('пропускает ход') !== -1) return null;
  if(low.indexOf('гарантированный крит') === 0) return null;
  if(low.indexOf('не хватает маны') === 0 || low.indexOf('нет такого действия') === 0 || low.indexOf('нет скилла') === 0 || low.indexOf('нет маны в heroes.js') === 0 || low.indexOf('нет кд в heroes.js') === 0 || /^скилл\s+[qwert]\s+на кд/i.test(raw)) return null;
  var m = null;
  // Обычный урон: атакующий, скилл, цель, урон и остаток HP цели.
  m = raw.match(/^(.+?) использовал (.+?) -> (.+?) получил (\d+) урона( КРИТ!)? \[HP (\d+)\/(\d+)\]$/);
  if(m){
    var skill1 = cleanPvpLabel(m[2]);
    return { message: m[1].trim() + ' - ' + skill1 + ' -> ' + m[3].trim() + ' - ' + m[4] + (m[5] ? ' КРИТ' : '') + ' - ' + m[6] + '/' + m[7], kind: pvpLogKind(raw, skill1, !!m[5]), isResult: true };
  }
  // Урон саммона или эффекта без слова «использовал».
  m = raw.match(/^(.+?) -> (.+?) получил (\d+) урона( КРИТ!)? \[HP (\d+)\/(\d+)\]$/);
  if(m){
    var label2 = cleanPvpLabel(m[1]);
    return { message: label2 + ' -> ' + m[2].trim() + ' - ' + m[3] + (m[4] ? ' КРИТ' : '') + ' - ' + m[5] + '/' + m[6], kind: pvpLogKind(raw, label2, !!m[4]), isResult: true };
  }
  // Отражение, частично или полностью поглощённое щитом. Проверяется раньше обычного щита.
  m = raw.match(/^(.+?) (\d+) -> (.+?): (щит(?: пассивки)?) поглотил (\d+) \[осталось (\d+)\]$/);
  if(m){
    var label3 = cleanPvpLabel(m[1]);
    return { message: label3 + ' -> ' + m[3].trim() + ': ' + m[4] + ' поглотил ' + m[5] + ', осталось ' + m[6], kind: pvpLogKind(raw, label3, false), isResult: true };
  }
  // Щит поглотил обычный удар.
  m = raw.match(/^(.+?) использовал (.+?) -> (.+?): (щит(?: пассивки)?) поглотил (\d+) \[осталось (\d+)\]$/);
  if(m){
    var skill4 = cleanPvpLabel(m[2]);
    return { message: m[1].trim() + ' - ' + skill4 + ' -> ' + m[3].trim() + ': ' + m[4] + ' поглотил ' + m[5] + ', осталось ' + m[6], kind: pvpLogKind(raw, skill4, false), isResult: true };
  }
  // Щит поглотил урон саммона или эффекта.
  m = raw.match(/^(.+?) -> (.+?): (щит(?: пассивки)?) поглотил (\d+) \[осталось (\d+)\]$/);
  if(m){
    var label5 = cleanPvpLabel(m[1]);
    return { message: label5 + ' -> ' + m[2].trim() + ': ' + m[3] + ' поглотил ' + m[4] + ', осталось ' + m[5], kind: pvpLogKind(raw, label5, false), isResult: true };
  }
  // Отражение по HP: бастион, линк, взрыв щита и подобные строки движка.
  m = raw.match(/^(.+?) (\d+) -> (.+?) \[HP (\d+)\/(\d+)\]$/);
  if(m){
    var label6 = cleanPvpLabel(m[1]);
    return { message: label6 + ' -> ' + m[3].trim() + ' - ' + m[2] + ' - ' + m[4] + '/' + m[5], kind: pvpLogKind(raw, label6, false), isResult: true };
  }
  // Нулевой урон из-за неуязвимости или инвиза.
  m = raw.match(/^(.+?) использовал (.+?) -> (.+?) (неуязвим, урон 0|в инвизе, промах)$/);
  if(m){
    var skill7 = cleanPvpLabel(m[2]);
    return { message: m[1].trim() + ' - ' + skill7 + ' -> ' + m[3].trim() + ': ' + m[4], kind: pvpLogKind(raw, skill7, false), isResult: true };
  }
  m = raw.match(/^(.+?) -> (.+?) (неуязвим, урон 0|в инвизе, промах)$/);
  if(m){
    var label8 = cleanPvpLabel(m[1]);
    return { message: label8 + ' -> ' + m[2].trim() + ': ' + m[3], kind: pvpLogKind(raw, label8, false), isResult: true };
  }
  // Парирование, уклонение и блок движок пишет готовой фразой. Имена могут быть из нескольких слов, поэтому фразу не режем.
  if(/(парирует|уклоняется|блокирует)/i.test(raw)){
    return { message: cleanPvpLabel(raw), kind: pvpLogKind(raw, '', false), isResult: true };
  }
  // Старый формат периодического урона, если он встретится.
  if(low.indexOf('от яда') !== -1 || low.indexOf('от ожога') !== -1 || low.indexOf('от отравления') !== -1 || low.indexOf('от горения') !== -1){
    var dm = raw.match(/(\d+)\s*урона/);
    if(!dm) return null;
    var hm = raw.match(/HP\s*(\d+)\s*\/\s*(\d+)/) || raw.match(/\[(\d+)\/(\d+)\]/);
    var dotLabel = (low.indexOf('ожог') !== -1 || low.indexOf('горен') !== -1 || low.indexOf('огонь') !== -1) ? 'Ожог' : 'Яд';
    return { message: dotLabel + ' - ' + dm[1] + (hm ? ' - ' + hm[1] + '/' + hm[2] : ''), kind: 'poison', isResult: true };
  }
  // Отдельная строка каста. В cleanPvpLog она убирается, если следом сразу идёт результат этого каста.
  m = raw.match(/^(.+?) использовал ([^>]+)$/);
  if(m && raw.indexOf(' -> ') === -1){
    return { message: raw, kind: pvpLogKind(raw, m[2], false), isCast: true };
  }
  // Баффы, пассивки, лечение, стан, призывы и объявления эффектов показываем как написал движок.
  return { message: raw, kind: pvpLogKind(raw, '', false) };
}
function cleanPvpLog(entries){
  var out = [];
  var list = entries || [];
  var pendingCast = null;
  function pushEntry(heroName, message, time, kind){
    out.push({ hero_name: heroName, message: message, time: time || Date.now(), kind: kind || 'normal' });
  }
  function flushCast(){
    if(!pendingCast) return;
    pushEntry('', pendingCast.message, pendingCast.time, pendingCast.kind);
    pendingCast = null;
  }
  for(var i=0;i<list.length;i++){
    var e = list[i];
    if(!e) continue;
    if(e.hero_name === 'СИСТЕМА'){
      flushCast();
      pushEntry('СИСТЕМА', e.message || '', e.time, e.kind);
      continue;
    }
    if(e.kind && e.message && String(e.message).indexOf(' - ') !== -1){
      flushCast();
      pushEntry('', e.message, e.time, e.kind);
      continue;
    }
    var parsed = parsePvpEngineLog(e.message || e.msg || e.text || '');
    if(!parsed) continue;
    if(parsed.isCast){
      flushCast();
      pendingCast = { message: parsed.message, kind: parsed.kind, time: e.time || Date.now() };
      continue;
    }
    if(pendingCast){
      if(!parsed.isResult) flushCast();
      else pendingCast = null;
    }
    pushEntry('', parsed.message, e.time, parsed.kind);
  }
  flushCast();
  return out;
}
function appendPvpLog(battle, engineLog){
  try{
    if(!battle || !engineLog) return;
    if(!Array.isArray(battle.log)) battle.log = [];
    var raw = [];
    for(var i=0;i<engineLog.length;i++){
      var lm = engineLog[i];
      var ltxt = lm && (lm.msg || lm.text || '');
      if(ltxt) raw.push({ hero_name: 'БОЙ', message: ltxt, time: Date.now() });
    }
    var cleaned = cleanPvpLog(raw);
    for(var j=0;j<cleaned.length;j++){ battle.log.push(cleaned[j]); }
  }catch(e){}
}
function pvpRowView(row){
  if(!row) return null;
  var f = row.fighter || {};
  return { username: row.username, heroName: row.heroName || row.username, heroId: row.heroId || '', img: row.img || '', guildKey: row.guildKey || '', guildName: row.guildName || '', guildColor: row.guildColor || '', guildPattern: row.guildPattern || null, guildColor1: row.guildColor1 || null, guildColor2: row.guildColor2 || null, hp: f.hp || 0, maxHp: f.maxHp || 0, mana: f.mana || 0, maxMana: f.maxMana || 0, alive: !!(!row.pending && f.hp > 0), pending: !!row.pending, arrivesAt: row.arrivesAt || null, travelLeftMs: row.pending && row.arrivesAt ? Math.max(0, row.arrivesAt - Date.now()) : 0, deadAt: row.deadAt || null, isTank: !!row.isTank, className: row.className || '', stunned: (f.stunTurns || 0) > 0, shield: (f.shield || 0) + (f.passiveShield || 0) };
}
function bonusHpLeft(f){
  if(!f) return 0;
  return Math.max(0, (f.avatarBonusHpRemaining || 0) + (f.wolfBonusHpRemaining || 0));
}
function realHpLeft(f){
  if(!f) return 0;
  return Math.max(0, (f.hp || 0) - bonusHpLeft(f));
}
function healCapHp(f){
  if(!f) return 0;
  var base = f.baseMaxHp || ((f.maxHp || 0) - (f.avatarBonusHp || 0) - (f.wolfBonusHp || 0));
  return base + bonusHpLeft(f);
}
function resetPvpFighter(row){
  if(!row || !row.fighter) return;
  var f = row.fighter;
  if(!f.baseMaxHp) f.baseMaxHp = (f.maxHp || 0) - (f.avatarBonusHp || 0) - (f.wolfBonusHp || 0);
  var startHp = parseInt(realHpLeft(f), 10);
  f.maxHp = f.baseMaxHp;
  f.avatarBonusHp = 0;
  f.avatarBonusHpRemaining = 0;
  f.wolfBonusHp = 0;
  f.wolfBonusHpRemaining = 0;
  f.avatarTurns = 0;
  f.wolfTurns = 0;
  f.invulnTurns = 0;
  if(isNaN(startHp)) startHp = f.maxHp;
  var startMana = parseInt(f.mana, 10);
  if(isNaN(startMana)) startMana = f.maxMana;
  f.hp = Math.max(1, Math.min(f.maxHp, startHp));
  f.mana = Math.max(0, Math.min(f.maxMana || 0, startMana));
  f.cd = { Q:0, W:0, E:0, R:0, T:0 };
  f.turnBegun = false;
  f.meteorTurns = 0; f.meteorMult = 0; f.doomsdayTurns = 0; f.doomsdayCount = 0;
  f.prisonTurns = 0; f.sphereTurns = 0; f.stormTurns = 0;
  f.spirits = 0; f.skeletons = 0; f.skeletonsArmy = 0; f.skeletonsArmyTurns = 0; f.skeletonsBomber = [];
  f.fearTurns = 0; f.markTurns = 0; f.blockTurns = 0; f.bastionTurns = 0; f.invisTurns = 0; f.hawkEyeTurns = 0;
  f.linkTurns = 0; f.defDown = 0; f.dmgDown = 0; f.summonBonusTurns = 0; f.spellCount = 0;
  f.shield = 0; f.shieldExplodeMult = 0; f.shieldExplodeDone = false;
  f.passiveShield = 0; f.passiveShieldTurns = 0; f.passiveShieldUsed = false;
  f.stunTurns = 0; f.stunSkipped = false;
  f.poisonTurns = 0;
  f.poisonSource = null;
  f.bleedTurns = 0;
  f.bleedSource = null;
  if(Array.isArray(f.burnList)) f.burnList = [];
  if(Array.isArray(f.lavaList)) f.lavaList = [];
  row.alive = true; row.deadAt = null; row.deathSaved = false;
  row.hp = f.hp; row.maxHp = f.maxHp; row.mana = f.mana; row.maxMana = f.maxMana;
}
function killPvpFighterSave(username, helpers){
  try{
    var loaded = loadActive19(username, helpers);
    if(loaded && !loaded.error && loaded.active){
      loaded.active.hp_current = 1;
      loaded.active.lastHPUpdate = Date.now();
      saveUser19(username, helpers, loaded.userData);
    }
  }catch(e){}
}
function savePvpFighterState(row, helpers){
  try{
    if(!row || !row.fighter || !helpers) return;
    var loaded = loadActive19(row.username, helpers);
    if(loaded && !loaded.error && loaded.active){
      loaded.active.hp_current = row.fighter.hp > 0 ? Math.max(1, Math.floor(realHpLeft(row.fighter))) : 1;
      loaded.active.mana_current = Math.max(0, Math.floor(row.fighter.mana || 0));
      loaded.active.lastHPUpdate = Date.now();
      loaded.active.lastMANAUpdate = Date.now();
      saveUser19(row.username, helpers, loaded.userData);
    }
  }catch(e){}
}

function floatsForPhase(phase, heroBefore, heroAfter, bossBefore, bossAfter, heroName, bossName, bossLog, heroLog){
  var out = [];
  var bossDelta = bossBefore - bossAfter;
  if(bossDelta <= 0) return out;
  var isCrit = false;
  var isPoison = false;
  try{
    var last = (bossLog || []).slice(-3);
    for(var i=0;i<last.length;i++){
      var txt = String((last[i] && (last[i].msg || last[i].text || '')) || '');
      if(txt.indexOf('КРИТ') !== -1) isCrit = true;
      if(isPoisonText(txt)) isPoison = true;
    }
  }catch(e){}
  var kind = 'dmg';
  if(isCrit) kind = 'crit';
  else if(isPoison) kind = 'poison';
  out.push(newFloat(null, 'boss', kind, bossDelta, heroName, isCrit, 'Урон по боссу'));
  return out;
}
function ensureBossFighter19(battle, helpers){
  if(battle.bossFighter){
    helpers.battleEnsureCd(battle.bossFighter);
    return battle.bossFighter;
  }
  var bf = helpers.battleMakeMobFighter({ hero:'boss', name:BOSS_NAME, dmg:BOSS_DMG, def:BOSS_DEF, hp:BOSS_HP });
  battle.bossFighter = bf;
  battle.boss = { name:BOSS_NAME, hp:bf.hp, maxHp:bf.maxHp, def:BOSS_DEF, dmg:BOSS_DMG };
  battle.bossMaxHp = bf.maxHp;
  battle.bossHp = bf.hp;
  battle.bossName = BOSS_NAME;
  return bf;
}
function ensurePlayerFighter(username, active, helpers){
  return helpers.battleMakePlayerFighter(username, active);
}
function loadActive19(username, helpers){
  var userData = null;
  try{ if(helpers && helpers.battleGetUserData) userData = helpers.battleGetUserData(username); }catch(e){}
  if(!userData) return { userData:null, active:null, error:'Нет сейва' };
  var active = null;
  try{ if(helpers && helpers.battleGetActiveSave) active = helpers.battleGetActiveSave(userData); }catch(e){}
  if(!active) return { userData:userData, active:null, error:'Нет активного героя' };
  return { userData:userData, active:active, error:null };
}
function saveUser19(username, helpers, userData){
  try{ if(helpers && helpers.battleSaveUserData) helpers.battleSaveUserData(username, userData); }catch(e){}
}
function bossAttackersForView(battle){
  var out = [];
  if(!battle || !battle.players) return out;
  Object.keys(battle.players).forEach(function(un){
    var r = battle.players[un];
    if(!r || !r.fighter) return;
    out.push({ username: un, heroName: r.name || un, img: r.img || '', guildKey: r.guildKey || '', guildName: r.guildName || '', guildColor: r.guildColor || '', hp: r.fighter.hp, maxHp: r.fighter.maxHp, mana: r.fighter.mana, maxMana: r.fighter.maxMana, alive: !r.pending && r.fighter.hp > 0, pending: !!r.pending, arrivesAt: r.arrivesAt || null, travelLeftMs: r.pending && r.arrivesAt ? Math.max(0, r.arrivesAt - Date.now()) : 0, damage: r.damage || 0, isTank: false, className: '' });
  });
  return out;
}
function ensureBossPlayer(username, active, helpers, battle){
  var row = battle.players[username];
  if(row && row.fighter) return row;
  var hv = heroView(active, helpers, username);
  var fighter = ensurePlayerFighter(username, active, helpers);
  if(fighter.hp < 1) fighter.hp = 1;
  var skillInfos = null;
  skillInfos = helpers.battleGetSkillInfos(active.hero || active.heroId || '');
  var emb2 = guildEmblemForUser(username, helpers);
  if(!battle.damageByPlayer) battle.damageByPlayer = {};
  row = { name: active.name || username, img: hv.img, fighter: fighter, skillInfos: skillInfos, guildKey: guildKeyForUser(username, helpers), guildName: guildNameForUser(username, helpers), guildColor: guildColorForUser(username, helpers), guildPattern: emb2 ? emb2.pattern : null, guildColor1: emb2 ? emb2.color1 : null, guildColor2: emb2 ? emb2.color2 : null, joinedAt: Date.now(), pending:false, arrivesAt:null, damage:battle.damageByPlayer[username] || 0 };
  battle.players[username] = row;
  if(!battle.guildInfo) battle.guildInfo = {};
  battle.guildInfo[row.guildKey] = { name: row.guildName, color: row.guildColor, pattern: row.guildPattern, color1: row.guildColor1, color2: row.guildColor2 };
  return row;
}
function newBossBattle(stateId, myKey, myName){
  return { stateId: stateId, type:'boss', phase:'fight', endsAt:null, players:{}, attackers:[], defenders:[], boss:{ name:BOSS_NAME, hp:BOSS_HP, maxHp:BOSS_HP, def:BOSS_DEF, dmg:BOSS_DMG }, bossFighter:null, bossName:BOSS_NAME, bossMaxHp:BOSS_HP, bossHp:BOSS_HP, damageByGuild:{}, damageByPlayer:{}, guildInfo:{}, log:[], floats:[], turn:null, turnQueue:[], attackerGuildKey:myKey||null, attackerGuildName:myName||'', defenderGuildKey:null, defenderGuildName:'' };
}

function dayStr(d){ var dt = d || new Date(); return dt.getFullYear() + '-' + String(dt.getMonth()+1).padStart(2,'0') + '-' + String(dt.getDate()).padStart(2,'0'); }

function guildKeyForUser(username, helpers){
  try{ if(helpers && helpers.battleGetGuildForUser){ var g = helpers.battleGetGuildForUser(username); if(g){ if(g.id) return 'guild:'+g.id; if(g.name) return 'guild:'+g.name; } } }catch(e){}
  return 'solo:'+username;
}
function guildObjForUser(username, helpers){
  try{ if(helpers && helpers.battleGetGuildForUser){ var g = helpers.battleGetGuildForUser(username); if(g) return g; } }catch(e){}
  return null;
}
function guildNameForUser(username, helpers){
  var g = guildObjForUser(username, helpers);
  if(g && g.name) return g.name;
  var k = guildKeyForUser(username, helpers);
  if(k.indexOf('guild:')===0) return k.slice(6);
  return username;
}
var PALETTE = ['#2980B9','#27AE60','#8E44AD','#D35400','#16A085','#F1C40F','#E67E22','#2ECC71','#3498DB'];
function guildColorForUser(username, helpers){
  var g = guildObjForUser(username, helpers);
  if(g){
    var em0 = readGuildEmblem(g);
    if(em0 && em0.color1) return em0.color1;
    if(g.color1) return g.color1;
    if(g.color) return g.color;
    if(g.emblemColor) return g.emblemColor;
    if(g.emblem_color) return g.emblem_color;
    if(g.colour) return g.colour;
    if(g.guildColor) return g.guildColor;
    if(g.emblem && g.emblem.color) return g.emblem.color;
  }
  var k = guildKeyForUser(username, helpers);
  var h = 0; for(var i=0;i<k.length;i++) h = (h*31 + k.charCodeAt(i)) % 100000;
  return PALETTE[h % PALETTE.length];
}
function cleanEmblemColor(c){
  if(c == null) return null;
  if(typeof c === 'number'){ var h = c.toString(16); while(h.length < 6) h = '0' + h; return '#' + h; }
  var s = String(c).trim();
  if(!s) return null;
  if(/^[0-9a-fA-F]{6}$/.test(s) || /^[0-9a-fA-F]{3}$/.test(s)) return '#' + s;
  return s;
}
function readGuildEmblem(g){
  if(!g || typeof g !== 'object') return null;
  var pat = null, c1 = null, c2 = null;
  function pick(obj){
    if(!obj || typeof obj !== 'object') return;
    if(pat == null){
      var p = obj.pattern; if(p == null) p = obj.type; if(p == null) p = obj.style; if(p == null) p = obj.kind; if(p == null) p = obj.emblemType; if(p == null) p = obj.emblemPattern;
      if(p != null) pat = p;
    }
    if(c1 == null){
      var a = obj.color1; if(a == null) a = obj.color_1; if(a == null) a = obj.colour1; if(a == null) a = obj.c1; if(a == null) a = obj.mainColor; if(a == null) a = obj.primary; if(a == null) a = obj.color; if(a == null) a = obj.firstColor;
      if(a != null) c1 = a;
    }
    if(c2 == null){
      var b = obj.color2; if(b == null) b = obj.color_2; if(b == null) b = obj.colour2; if(b == null) b = obj.c2; if(b == null) b = obj.secondColor; if(b == null) b = obj.secondary; if(b == null) b = obj.colorB;
      if(b != null) c2 = b;
    }
    var arr = null;
    if(Array.isArray(obj.colors)) arr = obj.colors;
    else if(Array.isArray(obj.colours)) arr = obj.colours;
    if(arr){
      if(c1 == null && arr[0] != null) c1 = arr[0];
      if(c2 == null && arr[1] != null) c2 = arr[1];
    }
  }
  pick(g);
  if(g.emblem){
    if(typeof g.emblem === 'string' || typeof g.emblem === 'number'){ if(pat == null) pat = g.emblem; }
    else pick(g.emblem);
  }
  if(g.emblemColor && c1 == null) c1 = g.emblemColor;
  if(g.emblem_color && c1 == null) c1 = g.emblem_color;
  if(g.emblemColor1 && c1 == null) c1 = g.emblemColor1;
  if(g.emblemColor2 && c2 == null) c2 = g.emblemColor2;
  if(g.guildColor && c1 == null) c1 = g.guildColor;
  if(g.color && c1 == null) c1 = g.color;
  c1 = cleanEmblemColor(c1); c2 = cleanEmblemColor(c2);
  if(pat == null && !c1 && !c2) return null;
  return { pattern: pat, color1: c1, color2: c2 };
}
function guildEmblemForUser(username, helpers){
  return readGuildEmblem(guildObjForUser(username, helpers));
}
function normalizeEmblemPattern(p){
  if(typeof p === 'number'){ if(p === 1) return 'stripes'; if(p === 2) return 'checker'; return 'solid'; }
  var s = String(p == null ? '' : p).toLowerCase().trim();
  if(!s) return 'solid';
  if(s === '1') return 'stripes';
  if(s === '2') return 'checker';
  if(s.indexOf('strip') !== -1 || s.indexOf('полос') !== -1 || s.indexOf('line') !== -1) return 'stripes';
  if(s.indexOf('check') !== -1 || s.indexOf('chess') !== -1 || s.indexOf('шах') !== -1 || s.indexOf('шаш') !== -1 || s.indexOf('клет') !== -1 || s.indexOf('доск') !== -1 || s.indexOf('square') !== -1 || s.indexOf('board') !== -1) return 'checker';
  return 'solid';
}
function classForUser(active, userData){
  var c = null;
  if(active){
    c = active.class || active.className || active.heroClass || active.characterClass || active.profession || active.hero_class || (active.hero && active.hero.class) || null;
  }
  if(!c && userData){
    c = userData.class || userData.className || userData.heroClass || null;
  }
  return c ? String(c) : '';
}
function isTankClass(cls){
  var n = String(cls||'').toLowerCase().replace(/_/g,'-').trim();
  return n==='warrior-m' || n==='warrior-f' || n==='necromancer-m';
}
// PvP-only. Бой с боссом его НЕ использует — там ensurePlayerFighter как на 17-й.
// PvP-боец: боец движка battle.js, как на 11-й (calcStats + makeFighter движка), плюс скиллы героя и флаг танка.
function makeFighter(username, helpers, active, userData){
  var hv = null;
  try{ hv = heroView(active, helpers, username); }catch(e){ hv = null; }
  var fighter = ensurePlayerFighter(username, active, helpers);
  var skillInfos = null;
  skillInfos = helpers.battleGetSkillInfos(active.hero || active.heroId || '');
  var heroId = active.hero || active.heroId || '';
  var cls = classForUser(active, userData);
  var emb = guildEmblemForUser(username, helpers);
  return {
    username: username,
    heroName: (active && active.name) || username,
    heroId: heroId,
    img: (hv && hv.img) || '',
    guildKey: guildKeyForUser(username, helpers),
    guildName: guildNameForUser(username, helpers),
    guildColor: guildColorForUser(username, helpers),
    guildPattern: emb ? emb.pattern : null,
    guildColor1: emb ? emb.color1 : null,
    guildColor2: emb ? emb.color2 : null,
    fighter: fighter,
    skillInfos: skillInfos,
    hp: fighter.hp, maxHp: fighter.maxHp,
    mana: fighter.mana, maxMana: fighter.maxMana,
    className: cls,
    isTank: isTankClass(cls) || isTankClass(heroId),
    alive: fighter.hp > 0
  };
}
function buildRating(){
  var byGuild = {};
  for(var i=0;i<STATES_DEF.length;i++){ var st = states[STATES_DEF[i].id]; if(st.status==='taken' && st.owner){ byGuild[st.owner] = (byGuild[st.owner]||0)+1; } }
  var arr = Object.keys(byGuild).map(function(k){ return { guildName: k, states: byGuild[k], damage: byGuild[k]*100, heroName: k }; });
  arr.sort(function(a,b){ return b.states - a.states; });
  return arr;
}
function isAdjacentToGuild(stateId, guildKey){
  var def = STATES_DEF[stateId-1];
  if(!def) return false;
  for(var i=0;i<def.neighbors.length;i++){
    var nb = states[def.neighbors[i]];
    if(nb && nb.status==='taken' && nb.ownerKey===guildKey) return true;
  }
  return false;
}
function guildHasAnyState(guildKey){
  for(var id in states){ if(states[id].status==='taken' && states[id].ownerKey===guildKey) return true; }
  return false;
}

// --- Физическое присутствие ---
function fmtTravelLeft(ms){
  var sec = Math.max(0, Math.ceil((ms || 0) / 1000));
  var m = Math.floor(sec / 60);
  var ss = sec % 60;
  return m + ':' + (ss < 10 ? '0' : '') + ss;
}
function presenceOf(username){
  return presence[username] || { status:'free', stateId:null, guildKey:null, heroName:username };
}
function guardUsernames(stateId){
  var out = [];
  Object.keys(presence).forEach(function(un){
    var pr = presence[un];
    if(pr && pr.status === 'guard' && pr.stateId === stateId) out.push(un);
  });
  out.sort(function(a,b){
    var pa = presence[a] || {}, pb = presence[b] || {};
    return (pa.since || pa.updatedAt || 0) - (pb.since || pb.updatedAt || 0);
  });
  return out;
}
function guardCount(stateId){ return guardUsernames(stateId).length; }
function incomingReservedCount(stateId){
  var n = 0;
  Object.keys(presence).forEach(function(un){
    var pr = presence[un];
    if(!pr || pr.status !== 'transit') return;
    if(pr.purpose === 'move' && pr.toStateId === stateId) n++;
    else if(pr.purpose === 'battle' && pr.side === 'defender' && (pr.battleStateId === stateId || pr.toStateId === stateId)) n++;
  });
  return n;
}
function stateReservedCount(stateId){ return guardCount(stateId) + incomingReservedCount(stateId); }
function guardsView(stateId){
  return guardUsernames(stateId).map(function(un){
    var pr = presence[un] || {};
    return { username:un, heroName:pr.heroName || un };
  });
}
function presenceView(username){
  var pr = presenceOf(username);
  var now = Date.now();
  function nameOf(id){ return id && STATES_DEF[id-1] ? STATES_DEF[id-1].name : ''; }
  return {
    status: pr.status || 'free',
    stateId: pr.stateId || null,
    stateName: nameOf(pr.stateId),
    fromStateId: pr.fromStateId || null,
    fromStateName: nameOf(pr.fromStateId),
    toStateId: pr.toStateId || pr.battleStateId || null,
    toStateName: nameOf(pr.toStateId || pr.battleStateId),
    battleStateId: pr.battleStateId || null,
    side: pr.side || null,
    purpose: pr.purpose || null,
    arrivesAt: pr.arrivesAt || null,
    leftMs: pr.arrivesAt ? Math.max(0, pr.arrivesAt - now) : 0,
    leftText: pr.arrivesAt ? fmtTravelLeft(pr.arrivesAt - now) : ''
  };
}
function setPresenceRecord(username, rec){
  if(!rec || rec.status === 'free') delete presence[username];
  else {
    rec.updatedAt = Date.now();
    if(rec.status === 'guard' && !rec.since) rec.since = rec.updatedAt;
    presence[username] = rec;
  }
  saveMapState();
}
function setFreePresence(username){ setPresenceRecord(username, null); }
function setGuardPresence(username, stateId, guildKey, heroName){
  var old = presenceOf(username);
  setPresenceRecord(username, { status:'guard', stateId:stateId, guildKey:guildKey, heroName:heroName || old.heroName || username, since:(old.status === 'guard' && old.stateId === stateId ? (old.since || old.updatedAt || Date.now()) : Date.now()) });
}
function setTransitPresence(username, purpose, toStateId, side, battleStateId, arrivesAt, guildKey, heroName, fromStateId){
  setPresenceRecord(username, { status:'transit', purpose:purpose, fromStateId:fromStateId || null, toStateId:toStateId || null, battleStateId:battleStateId || null, side:side || null, arrivesAt:arrivesAt, guildKey:guildKey, heroName:heroName || username });
}
function setBattlePresence(username, stateId, side, guildKey, heroName){
  setPresenceRecord(username, { status:'battle', stateId:stateId, battleStateId:stateId, side:side, guildKey:guildKey, heroName:heroName || username });
}
function cleanupEmptyOwnedState(stateId){
  var st = states[stateId];
  if(!st || st.status !== 'taken') return false;
  var b = battles[stateId];
  if(b && b.phase !== 'finished') return false;
  if(guardCount(stateId) > 0 || incomingReservedCount(stateId) > 0) return false;
  var ownerKey = st.ownerKey;
  wildState(stateId);
  addMapLog('В ' + STATES_DEF[stateId-1].name + ' не осталось защитников. Штат стал диким.');
  saveMapState();
  if(ownerKey) enforceCutLands(ownerKey);
  return true;
}
function leaveGuardPresence(username, nextRecord){
  var old = presenceOf(username);
  var oldStateId = old.status === 'guard' ? old.stateId : null;
  if(nextRecord) setPresenceRecord(username, nextRecord);
  else setFreePresence(username);
  if(oldStateId) cleanupEmptyOwnedState(oldStateId);
  return oldStateId;
}
function cleanupGuardsOfState(stateId, toTransit){
  guardUsernames(stateId).forEach(function(un){
    var pr = presenceOf(un);
    if(toTransit) setTransitPresence(un, 'leave', null, null, null, Date.now() + TRAVEL_MS, pr.guildKey, pr.heroName || un, stateId);
    else setFreePresence(un);
  });
}
function makeFighterForUsername(username, helpers){
  var loaded = loadActive19(username, helpers);
  if(loaded && loaded.active) return makeFighter(username, helpers, loaded.active, loaded.userData);
  var pr = presenceOf(username);
  var fighter = { hero:'unknown', name:pr.heroName || username, hp:1, maxHp:1, baseMaxHp:1, mana:0, maxMana:0, baseDmg:1, baseDef:0, cd:{ Q:0, W:0, E:0, R:0, T:0 }, turnBegun:false, shield:0, stunTurns:0, poisonTurns:0, bleedTurns:0, burnList:[], lavaList:[] };
  return { username:username, heroName:pr.heroName || username, heroId:'', img:'', guildKey:pr.guildKey || '', guildName:'', guildColor:'', guildPattern:null, guildColor1:null, guildColor2:null, fighter:fighter, skillInfos:null, hp:1, maxHp:1, mana:0, maxMana:0, className:'', isTank:false, alive:true };
}
function rowForTeam(username, helpers, pending, arrivesAt){
  var row = makeFighterForUsername(username, helpers);
  row.pending = !!pending;
  row.arrivesAt = pending ? arrivesAt : null;
  row.joinedAt = Date.now();
  return row;
}
function heroIdForUsername(username, helpers){
  try{
    var loaded = loadActive19(username, helpers);
    if(loaded && loaded.active) return loaded.active.hero || loaded.active.heroId || '';
  }catch(e){}
  return '';
}
function isWarriorMRow(row){
  return !!(row && (row.heroId === 'warrior-m' || (row.fighter && row.fighter.hero === 'warrior-m')));
}
function warriorMCount(team){
  return (team || []).filter(isWarriorMRow).length;
}
function warriorMLimitError(team, heroId){
  if(heroId === 'warrior-m' && warriorMCount(team) >= 2) return 'В команде уже 2 воина-мужчины: лимит 2 в масс-PvP.';
  return '';
}
function findTeamRow(b, username){
  if(!b) return null;
  var i;
  var at = b.attackers || [];
  for(i=0;i<at.length;i++) if(at[i].username === username) return { row:at[i], side:'attacker', list:at };
  var df = b.defenders || [];
  for(i=0;i<df.length;i++) if(df[i].username === username) return { row:df[i], side:'defender', list:df };
  return null;
}
function presentRows(list){ return (list || []).filter(function(row){ return row && !row.pending; }); }
function convertPendingRowPresence(b, row, outcome){
  var pr = presenceOf(row.username);
  if(pr.status !== 'transit') return;
  if(outcome === 'guard'){
    setTransitPresence(row.username, 'move', b.stateId, null, null, pr.arrivesAt || (Date.now() + TRAVEL_MS), pr.guildKey || row.guildKey, pr.heroName || row.heroName || row.username, pr.fromStateId || null);
  } else {
    setTransitPresence(row.username, 'leave', null, null, null, pr.arrivesAt || (Date.now() + TRAVEL_MS), pr.guildKey || row.guildKey, pr.heroName || row.heroName || row.username, pr.fromStateId || null);
  }
}
function convertPendingBossPresence(b, username, outcome){
  var pr = presenceOf(username);
  if(pr.status !== 'transit') return;
  setTransitPresence(username, 'leave', null, null, null, pr.arrivesAt || (Date.now() + TRAVEL_MS), pr.guildKey, pr.heroName || username, pr.fromStateId || null);
}
function cleanupInvalidGuards(helpers){
  Object.keys(presence).slice().forEach(function(un){
    var pr = presence[un];
    if(!pr || pr.status !== 'guard') return;
    var st = states[pr.stateId];
    var invalid = !st || st.status !== 'taken' || st.ownerKey !== pr.guildKey;
    if(!invalid && helpers){
      var curKey = guildKeyForUser(un, helpers);
      if(curKey && pr.guildKey && curKey !== pr.guildKey) invalid = true;
    }
    if(invalid){
      var oldStateId = pr.stateId;
      setTransitPresence(un, 'leave', null, null, null, Date.now() + TRAVEL_MS, pr.guildKey, pr.heroName || un, oldStateId);
      if(oldStateId) cleanupEmptyOwnedState(oldStateId);
    }
  });
}
function processPresence(helpers){
  cleanupInvalidGuards(helpers);
  Object.keys(presence).slice().forEach(function(un){
    var pr = presence[un];
    if(!pr) return;
    if(pr.status === 'battle'){
      var b = battles[pr.battleStateId || pr.stateId];
      if(!b || b.phase === 'finished') delete presence[un];
    } else if(pr.status === 'transit' && pr.purpose === 'battle'){
      var tb = battles[pr.battleStateId || pr.toStateId];
      if(!tb || tb.phase === 'finished'){
        if(pr.side === 'defender'){
          pr.purpose = 'move';
          pr.toStateId = pr.battleStateId || pr.toStateId;
        } else {
          pr.purpose = 'leave';
          pr.toStateId = null;
        }
        pr.battleStateId = null;
        pr.side = null;
      }
    }
  });
  var now = Date.now();
  var changed = false;
  Object.keys(presence).slice().forEach(function(username){
    var pr = presence[username];
    if(!pr || pr.status !== 'transit' || !pr.arrivesAt || pr.arrivesAt > now) return;
    var guildKey = pr.guildKey || guildKeyForUser(username, helpers);
    var heroName = pr.heroName || username;
    if(pr.purpose === 'move'){
      var dest = pr.toStateId;
      var st = dest ? states[dest] : null;
      delete presence[username];
      changed = true;
      if(dest && st && st.status === 'taken' && st.ownerKey === guildKey && guardCount(dest) < 5){
        presence[username] = { status:'guard', stateId:dest, guildKey:guildKey, heroName:heroName, since:now, updatedAt:now };
        var b = battles[dest];
        if(b && b.type === 'pvp' && b.phase === 'countdown' && b.defenderGuildKey === guildKey && !findTeamRow(b, username) && b.defenders.length < 5){
          var row = rowForTeam(username, helpers, false, null);
          if(warriorMLimitError(b.defenders, row.heroId || (row.fighter && row.fighter.hero))){
            appendBattleSystem(b, heroName + ' прибыл в ' + STATES_DEF[dest-1].name + ', но в команду не попал: уже 2 воина-мужчины.');
            addMapLog(heroName + ' прибыл в ' + STATES_DEF[dest-1].name + ' и стал защитником, но в команду боя не попал из-за лимита воинов.');
          } else {
          b.defenders.push(row);
          appendBattleSystem(b, heroName + ' прибыл и встал в защиту ' + STATES_DEF[dest-1].name + '.');
          addMapLog(heroName + ' прибыл в ' + STATES_DEF[dest-1].name + ' и встал в защиту.');
          }
        } else {
          addMapLog(heroName + ' прибыл в ' + STATES_DEF[dest-1].name + ' и стал защитником.');
        }
      } else {
        if(dest && STATES_DEF[dest-1]) addMapLog(heroName + ' прибыл к ' + STATES_DEF[dest-1].name + ', но штат уже не принадлежит его гильдии или полон. Игрок без штата.');
        if(dest && st && st.status === 'taken' && st.ownerKey === guildKey) cleanupEmptyOwnedState(dest);
      }
      return;
    }
    if(pr.purpose === 'battle'){
      var target = pr.battleStateId || pr.toStateId;
      var battle = target ? battles[target] : null;
      if(battle && battle.type === 'pvp' && (battle.phase === 'countdown' || battle.phase === 'fight')){
        var found = findTeamRow(battle, username);
        if(found && found.row.pending){
          var fresh = rowForTeam(username, helpers, false, null);
          var joinedAt = found.row.joinedAt;
          Object.keys(fresh).forEach(function(k){ found.row[k] = fresh[k]; });
          found.row.pending = false;
          found.row.arrivesAt = null;
          found.row.arrivedAt = now;
          found.row.joinedAt = joinedAt || now;
          resetPvpFighter(found.row);
          if(found.side === 'defender') presence[username] = { status:'guard', stateId:target, guildKey:guildKey, heroName:heroName, since:now, updatedAt:now };
          else presence[username] = { status:'battle', stateId:target, battleStateId:target, side:'attacker', guildKey:guildKey, heroName:heroName, updatedAt:now };
          if(battle.phase === 'fight'){
            if(!Array.isArray(battle.turnQueue)) battle.turnQueue = [];
            battle.turnQueue.push({ side:found.side, username:username });
            appendBattleSystem(battle, heroName + ' прибыл в бой и добавлен в конец очереди текущего раунда.');
          } else {
            appendBattleSystem(battle, heroName + ' прибыл в набор за ' + STATES_DEF[target-1].name + '.');
          }
          addMapLog(heroName + ' прибыл в ' + STATES_DEF[target-1].name + '.');
          changed = true;
          return;
        }
      }
      if(battle && battle.type === 'boss' && battle.phase === 'fight' && battle.players && battle.players[username] && battle.players[username].pending){
        var prow = battle.players[username];
        var loaded = loadActive19(username, helpers);
        if(loaded && loaded.active){
          var hv = heroView(loaded.active, helpers, username);
          prow.name = loaded.active.name || username;
          prow.img = hv.img || prow.img || '';
          prow.fighter = ensurePlayerFighter(username, loaded.active, helpers);
          if(prow.fighter.hp < 1) prow.fighter.hp = 1;
          prow.skillInfos = helpers.battleGetSkillInfos(loaded.active.hero || loaded.active.heroId || '');
        }
        prow.pending = false;
        prow.arrivesAt = null;
        prow.arrivedAt = now;
        presence[username] = { status:'battle', stateId:target, battleStateId:target, side:'boss', guildKey:guildKey, heroName:heroName, updatedAt:now };
        appendBattleSystem(battle, heroName + ' прибыл к боссу в ' + STATES_DEF[target-1].name + '.');
        addMapLog(heroName + ' прибыл к боссу в ' + STATES_DEF[target-1].name + '.');
        changed = true;
        return;
      }
      delete presence[username];
      changed = true;
      if(pr.side === 'defender' && target && states[target] && states[target].status === 'taken' && states[target].ownerKey === guildKey && guardCount(target) < 5){
        presence[username] = { status:'guard', stateId:target, guildKey:guildKey, heroName:heroName, since:now, updatedAt:now };
      }
      return;
    }
    delete presence[username];
    changed = true;
  });
  if(changed) saveMapState();
}
function joinEligibility(username, targetStateId, side){
  var pr = presenceOf(username);
  if(pr.status === 'transit'){
    return { ok:false, error:'Вы в переходе ещё ' + fmtTravelLeft((pr.arrivesAt || Date.now()) - Date.now()) + '. Вступить в бой нельзя.' };
  }
  if(pr.status === 'battle'){
    return { ok:false, error:'Вы уже в бою за ' + (STATES_DEF[(pr.battleStateId || pr.stateId)-1] ? STATES_DEF[(pr.battleStateId || pr.stateId)-1].name : 'другой штат') + '.' };
  }
  if(pr.status === 'guard'){
    if(side === 'defender' && pr.stateId === targetStateId) return { ok:true, present:true, auto:true, fromStateId:pr.stateId };
    var def = STATES_DEF[targetStateId-1];
    if((side === 'attacker' || side === 'boss') && def && def.neighbors.indexOf(pr.stateId) !== -1){
      return { ok:true, present:true, pending:false, fromStateId:pr.stateId };
    }
    return { ok:true, present:false, pending:true, fromStateId:pr.stateId, arrivesAt:Date.now() + TRAVEL_MS };
  }
  return { ok:true, present:true, pending:false, fromStateId:null };
}
function applyJoinPresence(username, targetStateId, side, elig, guildKey, heroName){
  if(side === 'defender' && elig.auto) return;
  if(elig.pending){
    var rec = { status:'transit', purpose:'battle', fromStateId:elig.fromStateId || null, toStateId:targetStateId, battleStateId:targetStateId, side:side, arrivesAt:elig.arrivesAt, guildKey:guildKey, heroName:heroName || username };
    if(elig.fromStateId) leaveGuardPresence(username, rec);
    else setPresenceRecord(username, rec);
    return;
  }
  if(side === 'defender'){
    setGuardPresence(username, targetStateId, guildKey, heroName);
    return;
  }
  var battleRec = { status:'battle', stateId:targetStateId, battleStateId:targetStateId, side:side, guildKey:guildKey, heroName:heroName || username };
  if(elig.fromStateId) leaveGuardPresence(username, battleRec);
  else setPresenceRecord(username, battleRec);
}
function reverseBattleForClick(stateId, myKey){
  var def = STATES_DEF[stateId-1];
  if(!def) return null;
  var st = states[stateId];
  for(var id in battles){
    var b = battles[id];
    if(!b || b.type !== 'pvp' || (b.phase !== 'countdown' && b.phase !== 'fight')) continue;
    if(def.neighbors.indexOf(b.stateId) === -1) continue;
    if(st && st.ownerKey === b.attackerGuildKey && myKey === b.defenderGuildKey) return b;
  }
  return null;
}

function guildComponents(guildKey){
  var visited = {};
  var comps = [];
  STATES_DEF.forEach(function(def){
    var st = states[def.id];
    if(visited[def.id] || !st || st.status !== 'taken' || st.ownerKey !== guildKey) return;
    var comp = [];
    var queue = [def.id];
    visited[def.id] = true;
    while(queue.length){
      var id = queue.shift();
      comp.push(id);
      STATES_DEF[id-1].neighbors.forEach(function(nb){
        var nst = states[nb];
        if(!visited[nb] && nst && nst.status === 'taken' && nst.ownerKey === guildKey){
          visited[nb] = true;
          queue.push(nb);
        }
      });
    }
    comps.push(comp);
  });
  return comps;
}
function keptComponent(comps){
  function capturedList(comp){
    return comp.map(function(id){ return states[id].capturedAt || 0; }).sort(function(a,b){ return a-b; });
  }
  var best = null;
  comps.forEach(function(comp){
    if(!best){ best = comp; return; }
    if(comp.length !== best.length){ if(comp.length > best.length) best = comp; return; }
    var a = capturedList(comp);
    var b = capturedList(best);
    for(var i=0;i<a.length;i++){
      if(a[i] !== b[i]){ if(a[i] < b[i]) best = comp; return; }
    }
    if(Math.min.apply(null, comp) < Math.min.apply(null, best)) best = comp;
  });
  return best;
}
function enforceCutLands(guildKey){
  if(!guildKey || guildKey.indexOf('solo:') === 0) return;
  var comps = guildComponents(guildKey);
  if(comps.length <= 1) return;
  var kept = keptComponent(comps);
  var changed = false;
  comps.forEach(function(comp){
    if(comp === kept) return;
    comp.forEach(function(id){
      var def = STATES_DEF[id-1];
      var b = battles[id];
      if(b && b.phase === 'countdown'){
        (b.defenders || []).forEach(function(row){
          if(row.pending) convertPendingRowPresence(b, row, 'leave');
        });
        (b.attackers || []).forEach(function(row){
          if(row.pending) convertPendingRowPresence(b, row, 'leave');
          else setTransitPresence(row.username, 'leave', null, null, null, Date.now() + TRAVEL_MS, row.guildKey, row.heroName || row.username, null);
        });
        cleanupGuardsOfState(id, true);
        delete battles[id];
        wildState(id);
        changed = true;
        addMapLog('Штат ' + def.name + ' отрезан от земель гильдии. Набор команд отменён, штат стал диким.');
      } else if(b && b.phase === 'fight'){
        if(!b.cutPending){
          b.cutPending = true;
          b.cutGuildKey = guildKey;
          appendBattleSystem(b, 'Штат ' + def.name + ' отрезан от земель гильдии. Бой доиграется: если защитники победят, штат станет диким.');
          addMapLog('Штат ' + def.name + ' отрезан от земель гильдии. Идущий бой доиграется.');
        }
      } else {
        Object.keys(presence).slice().forEach(function(un){
          var pr = presence[un];
          if(pr && pr.status === 'transit' && ((pr.purpose === 'move' && pr.toStateId === id) || (pr.purpose === 'battle' && pr.side === 'defender' && pr.battleStateId === id))){
            setTransitPresence(un, 'leave', null, null, null, pr.arrivesAt || (Date.now() + TRAVEL_MS), pr.guildKey, pr.heroName || un, pr.fromStateId || null);
          }
        });
        cleanupGuardsOfState(id, true);
        wildState(id);
        changed = true;
        addMapLog('Штат ' + def.name + ' отрезан от земель гильдии и стал диким.');
      }
    });
  });
  if(changed) saveMapState();
}
function recheckCutPending(guildKey){
  if(!guildKey) return;
  var comps = guildComponents(guildKey);
  var kept = comps.length ? keptComponent(comps) : null;
  Object.keys(battles).forEach(function(id){
    var b = battles[id];
    if(!b || !b.cutPending || b.cutGuildKey !== guildKey) return;
    var comp = null;
    comps.forEach(function(c){ if(c.indexOf(b.stateId) !== -1) comp = c; });
    if(comp && comp === kept){
      b.cutPending = false;
      b.cutGuildKey = null;
      appendBattleSystem(b, 'Штат снова соединён с землями гильдии. Отрезание отменено.');
      addMapLog('Штат ' + STATES_DEF[b.stateId-1].name + ' снова соединён с землями гильдии.');
    }
  });
}
function findMyBattle(username){
  var found = [];
  for(var id in battles){
    var b = battles[id];
    if(!b) continue;
    if(b.type==='boss'){
      if(b.players && b.players[username]) found.push(b);
    } else {
      var at = b.attackers || [];
      var df = b.defenders || [];
      var mine = false;
      for(var i=0;i<at.length;i++) if(at[i].username===username) mine = true;
      for(var j=0;j<df.length;j++) if(df[j].username===username) mine = true;
      if(mine) found.push(b);
    }
  }
  function rank(b){
    if(b.phase === 'countdown') return 0;
    if(b.phase === 'fight'){
      if(b.type === 'boss'){
        var br = b.players && b.players[username];
        return br && !br.pending && br.fighter && br.fighter.hp > 0 ? 1 : (br && br.pending ? 1 : 2);
      }
      var rows = (b.attackers || []).concat(b.defenders || []);
      for(var i=0;i<rows.length;i++) if(rows[i].username === username && !rows[i].pending && rows[i].fighter && rows[i].fighter.hp > 0) return 1;
      for(var j=0;j<rows.length;j++) if(rows[j].username === username && rows[j].pending) return 1;
      return 2;
    }
    return 3;
  }
  found.sort(function(a,b){ return rank(a) - rank(b); });
  return found.length ? found[0] : null;
}
function buildTurnQueue(b){
  var q = [];
  var d = b.defenders.filter(function(p){ return !p.pending && p.alive && p.fighter && p.fighter.hp > 0; });
  var a = b.attackers.filter(function(p){ return !p.pending && p.alive && p.fighter && p.fighter.hp > 0; });
  var max = Math.max(d.length, a.length);
  for(var i=0;i<max;i++){
    if(i<d.length) q.push({ side:'defender', username:d[i].username });
    if(i<a.length) q.push({ side:'attacker', username:a[i].username });
  }
  b.turnQueue = q;
  b.turnIndex = 0;
  b.turn = q.length ? q[0] : null;
}
function advanceTurn(b){
  if(!b.turnQueue || !b.turnQueue.length){ b.turn = null; return; }
  var tries = 0;
  while(tries < b.turnQueue.length + 2){
    b.turnIndex = (b.turnIndex + 1) % b.turnQueue.length;
    var cand = b.turnQueue[b.turnIndex];
    var list = cand.side==='defender' ? b.defenders : b.attackers;
    var found = null;
    for(var i=0;i<list.length;i++) if(list[i].username===cand.username && !list[i].pending && list[i].alive && list[i].fighter && list[i].fighter.hp > 0 && !(b.acted && b.acted[cand.username])){ found = list[i]; break; }
    if(found){ b.turn = cand; return; }
    tries++;
  }
  b.turn = null;
}
function pvpAliveRows(b){
  var out = [];
  var all = (b.defenders || []).concat(b.attackers || []);
  for(var i=0;i<all.length;i++){
    if(all[i] && !all[i].pending && all[i].fighter && all[i].fighter.hp > 0) out.push(all[i]);
  }
  return out;
}
function markPvpActed(b, username){
  if(!b.acted) b.acted = {};
  b.acted[username] = true;
}
function pvpRoundComplete(b){
  var alive = pvpAliveRows(b);
  if(!alive.length) return false;
  for(var i=0;i<alive.length;i++){
    if(!b.acted || !b.acted[alive[i].username]) return false;
  }
  return true;
}
function markKillingBlowsRed(b, count){
  var marked = 0;
  if(!Array.isArray(b.log)) return;
  for(var i=b.log.length-1; i>=0 && marked<count; i--){
    var e = b.log[i];
    if(!e || e.hero_name === 'СИСТЕМА' || e.kind === 'death') continue;
    if(!/ - 0\/\d+$/.test(String(e.message || ''))) continue;
    e.kind = 'death';
    marked++;
  }
  for(var j=b.log.length-1; j>=0 && marked<count; j--){
    var e2 = b.log[j];
    if(!e2 || e2.hero_name === 'СИСТЕМА' || e2.kind === 'death') continue;
    e2.kind = 'death';
    marked++;
  }
}
function collectPvpDeaths(b, helpers){
  var deadNames = [];
  function collect(list){
    (list || []).forEach(function(row){
      if(!row || !row.fighter) return;
      if(row.fighter.hp <= 0){
        row.fighter.hp = 0;
        if(!row.deadAt){
          row.deadAt = Date.now();
          deadNames.push(row.heroName || row.username);
          setTransitPresence(row.username, 'death', null, null, null, row.deadAt + TRAVEL_MS, row.guildKey, row.heroName || row.username, b.stateId);
        }
        row.alive = false;
        if(!row.deathSaved){
          row.deathSaved = true;
          killPvpFighterSave(row.username, helpers);
        }
      } else {
        row.alive = true;
      }
    });
  }
  collect(b.attackers || []);
  collect(b.defenders || []);
  if(deadNames.length){
    markKillingBlowsRed(b, deadNames.length);
    deadNames.forEach(function(name){ appendBattleSystem(b, name + ' погиб. Переход 5 минут, вернуться в этот бой нельзя.', 'death'); });
  }
  return deadNames;
}
function finishPvpBattleIfEnded(b, def, helpers){
  if(b.phase === 'finished') return true;
  var attPresent = presentRows(b.attackers || []);
  var defPresent = presentRows(b.defenders || []);
  var attAlive = attPresent.some(function(p){ return p.fighter && p.fighter.hp > 0; });
  var defAlive = defPresent.some(function(p){ return p.fighter && p.fighter.hp > 0; });
  if(attAlive && defAlive) return false;
  var bothWiped = !attAlive && !defAlive;
  var attackersWin = attAlive && !defAlive;
  var defendersWin = defAlive && !attAlive;
  var winnerGuildKey = bothWiped ? null : (attackersWin ? b.attackerGuildKey : b.defenderGuildKey);
  var winnerGuildName = bothWiped ? '' : (attackersWin ? b.attackerGuildName : b.defenderGuildName);
  var resultText = '';
  var cutWild = false;
  var prevOwnerKey = states[b.stateId] ? states[b.stateId].ownerKey : null;
  if(bothWiped){
    cleanupGuardsOfState(b.stateId, true);
    wildState(b.stateId);
    saveMapState();
    resultText = 'Обе команды погибли. Штат ' + def.name + ' стал диким.';
    addMapLog(resultText);
    (b.attackers || []).concat(b.defenders || []).forEach(function(row){
      if(row.pending) convertPendingRowPresence(b, row, 'leave');
    });
  } else if(attackersWin){
    transferState(b.stateId, b.attackerGuildKey, b.attackerGuildName, b.attackerGuildColor || '', b.attackerEmblem || null);
    resultText = 'Победа атакующих. Штат ' + def.name + ' перешёл гильдии ' + b.attackerGuildName + '.';
    attPresent.forEach(function(row){
      if(row.fighter && row.fighter.hp > 0) setGuardPresence(row.username, b.stateId, b.attackerGuildKey, row.heroName || row.username);
    });
    (b.attackers || []).forEach(function(row){
      if(row.pending) convertPendingRowPresence(b, row, 'guard');
    });
    (b.defenders || []).forEach(function(row){
      if(row.pending) convertPendingRowPresence(b, row, 'leave');
    });
    guardUsernames(b.stateId).forEach(function(un){
      var pr = presenceOf(un);
      if(pr.guildKey !== b.attackerGuildKey){
        setTransitPresence(un, 'leave', null, null, null, Date.now() + TRAVEL_MS, pr.guildKey, pr.heroName || un, b.stateId);
      }
    });
  } else if(b.cutPending && b.defenderGuildKey === b.cutGuildKey){
    defPresent.forEach(function(row){
      if(row.fighter && row.fighter.hp > 0){
        setTransitPresence(row.username, 'leave', null, null, null, Date.now() + TRAVEL_MS, row.guildKey, row.heroName || row.username, b.stateId);
      }
    });
    (b.defenders || []).forEach(function(row){
      if(row.pending) convertPendingRowPresence(b, row, 'leave');
    });
    attPresent.forEach(function(row){
      if(row.fighter && row.fighter.hp > 0) setFreePresence(row.username);
    });
    (b.attackers || []).forEach(function(row){
      if(row.pending) convertPendingRowPresence(b, row, 'leave');
    });
    cleanupGuardsOfState(b.stateId, true);
    wildState(b.stateId);
    saveMapState();
    cutWild = true;
    resultText = 'Защитники удержали ' + def.name + ', но штат отрезан от земель гильдии и стал диким.';
    addMapLog(resultText);
  } else {
    resultText = 'Защитники удержали ' + def.name + '.';
    addMapLog(resultText);
    defPresent.forEach(function(row){
      if(row.fighter && row.fighter.hp > 0) setGuardPresence(row.username, b.stateId, b.defenderGuildKey, row.heroName || row.username);
    });
    (b.defenders || []).forEach(function(row){
      if(row.pending) convertPendingRowPresence(b, row, 'guard');
    });
    attPresent.forEach(function(row){
      if(row.fighter && row.fighter.hp > 0) setFreePresence(row.username);
    });
    (b.attackers || []).forEach(function(row){
      if(row.pending) convertPendingRowPresence(b, row, 'leave');
    });
  }
  if(helpers){
    presentRows(b.attackers || []).concat(presentRows(b.defenders || [])).forEach(function(row){ savePvpFighterState(row, helpers); });
  }
  b.phase = 'finished';
  b.finishedAt = Date.now();
  b.expiresAt = b.finishedAt + FINISHED_KEEP_MS;
  b.winnerGuildKey = winnerGuildKey;
  b.winnerGuildName = winnerGuildName;
  b.resultText = resultText;
  b.turn = null;
  appendBattleSystem(b, resultText);
  if(attackersWin && prevOwnerKey && prevOwnerKey !== b.attackerGuildKey) enforceCutLands(prevOwnerKey);
  else if(bothWiped && prevOwnerKey) enforceCutLands(prevOwnerKey);
  else if(cutWild) enforceCutLands(b.defenderGuildKey);
  if(winnerGuildKey) recheckCutPending(winnerGuildKey);
  saveMapState();
  return true;
}
function runPvpEndRound(b){
  var order = [];
  var seen = {};
  function addRow(row){
    if(!row || row.pending || !row.fighter || row.fighter.hp <= 0) return;
    if(seen[row.username]) return;
    seen[row.username] = true;
    order.push(row);
  }
  if(Array.isArray(b.turnQueue)){
    for(var qi=0; qi<b.turnQueue.length; qi++){
      var cand = b.turnQueue[qi];
      var list = cand.side==='defender' ? (b.defenders || []) : (b.attackers || []);
      for(var li=0; li<list.length; li++){
        if(list[li].username===cand.username) addRow(list[li]);
      }
    }
  }
  var allRows = (b.defenders || []).concat(b.attackers || []);
  for(var ai=0; ai<allRows.length; ai++) addRow(allRows[ai]);
  var entries = [];
  for(var oi=0; oi<order.length; oi++){
    var row = order[oi];
    var isDefender = (b.defenders || []).indexOf(row) !== -1;
    var enemyRows = (isDefender ? (b.attackers || []) : (b.defenders || [])).filter(function(p){ return !p.pending && p.fighter && p.fighter.hp > 0; });
    var targetRow = null;
    for(var ti=0; ti<enemyRows.length; ti++){
      if(enemyRows[ti].isTank){ targetRow = enemyRows[ti]; break; }
    }
    if(!targetRow && enemyRows.length) targetRow = enemyRows[0];
    entries.push({
      fighter: row.fighter,
      target: targetRow ? targetRow.fighter : null,
      enemies: enemyRows.map(function(p){ return p.fighter; })
    });
  }
  var engineLog = [];
  try{
    if(battleEngine && battleEngine.tickRoundTimersMass){
      battleEngine.tickRoundTimersMass({ mode:'mass-pvp', turn: b.round || 1, log: engineLog, isOver: false }, entries);
    }
  }catch(e){}
  appendPvpLog(b, engineLog);
}
function afterPvpAction(b, helpers, def){
  collectPvpDeaths(b, helpers);
  if(finishPvpBattleIfEnded(b, def, helpers)) return;
  if(pvpRoundComplete(b)){
    runPvpEndRound(b);
    collectPvpDeaths(b, helpers);
    if(finishPvpBattleIfEnded(b, def, helpers)) return;
    b.round = (b.round || 1) + 1;
    b.acted = {};
    buildTurnQueue(b);
    appendBattleSystem(b, 'Раунд ' + b.round);
  } else {
    advanceTurn(b);
  }
  if(mapLog.length>100) mapLog = mapLog.slice(-100);
}
function checkCountdown(b, helpers){
  if(!b || b.phase!=='countdown') return;
  if(Date.now() < b.endsAt) return;
  var def = STATES_DEF[b.stateId-1];
  var attPresent = presentRows(b.attackers || []);
  var defPresent = presentRows(b.defenders || []);
  if(!attPresent.length){
    (b.attackers || []).forEach(function(row){
      if(row.pending) convertPendingRowPresence(b, row, 'leave');
    });
    (b.defenders || []).forEach(function(row){
      if(row.pending) convertPendingRowPresence(b, row, 'guard');
    });
    mapLog.push({ hero_name:'СИСТЕМА', message:'Атака на '+def.name+' отменена: присутствующих атакующих нет.', time:Date.now(), kind:'normal' });
    appendBattleSystem(b, 'Атака отменена: присутствующих атакующих нет. Игроки в переходе никого не ждут.');
    delete battles[b.stateId];
    cleanupEmptyOwnedState(b.stateId);
    saveMapState();
    return;
  }
  if(!defPresent.length){
    var prevOwnerKey = states[b.stateId] ? states[b.stateId].ownerKey : null;
    transferState(b.stateId, b.attackerGuildKey, b.attackerGuildName, b.attackerGuildColor || '', b.attackerEmblem || null);
    attPresent.forEach(function(row){
      if(row.fighter && row.fighter.hp > 0) setGuardPresence(row.username, b.stateId, b.attackerGuildKey, row.heroName || row.username);
    });
    (b.attackers || []).forEach(function(row){
      if(row.pending) convertPendingRowPresence(b, row, 'guard');
    });
    (b.defenders || []).forEach(function(row){
      if(row.pending) convertPendingRowPresence(b, row, 'leave');
    });
    guardUsernames(b.stateId).forEach(function(un){
      var pr = presenceOf(un);
      if(pr.guildKey !== b.attackerGuildKey){
        setTransitPresence(un, 'leave', null, null, null, Date.now() + TRAVEL_MS, pr.guildKey, pr.heroName || un, b.stateId);
      }
    });
    b.phase = 'finished';
    b.finishedAt = Date.now();
    b.expiresAt = b.finishedAt + FINISHED_KEEP_MS;
    b.winnerGuildKey = b.attackerGuildKey;
    b.winnerGuildName = b.attackerGuildName;
    b.resultText = 'В ' + def.name + ' не оказалось присутствующих защитников. Штат сразу перешёл гильдии ' + b.attackerGuildName + ' без боя с боссом.';
    b.turn = null;
    appendBattleSystem(b, b.resultText);
    mapLog.push({ hero_name:'СИСТЕМА', message:b.resultText, time:Date.now(), kind:'normal' });
    if(prevOwnerKey && prevOwnerKey !== b.attackerGuildKey) enforceCutLands(prevOwnerKey);
    recheckCutPending(b.attackerGuildKey);
    saveMapState();
    return;
  }
  b.phase = 'fight';
  b.round = 1;
  b.acted = {};
  if(!Array.isArray(b.log)) b.log = [];
  attPresent.forEach(function(row){ resetPvpFighter(row); });
  defPresent.forEach(function(row){ resetPvpFighter(row); });
  buildTurnQueue(b);
  appendBattleSystem(b, 'Бой за ' + def.name + ' начался. Ход защитников. Игроки в переходе присоединятся по прибытии в конец очереди текущего раунда.');
  mapLog.push({ hero_name:'СИСТЕМА', message:'Бой за '+def.name+' начался. Ход защитников.', time:Date.now(), kind:'normal' });
}
function checkAllCountdowns(helpers){
  for(var id in battles){
    var b = battles[id];
    if(b && b.phase === 'finished' && b.expiresAt && Date.now() >= b.expiresAt){ delete battles[id]; continue; }
    checkCountdown(b, helpers);
  }
  processPresence(helpers);
}
function transferState(stateId, winnerGuildKey, winnerGuildName, winnerGuildColor, winnerEmblem){
  var st = states[stateId];
  st.status = 'taken';
  st.owner = winnerGuildName;
  st.ownerKey = winnerGuildKey;
  st.color = winnerGuildColor;
  var em = winnerEmblem || null;
  st.pattern = em ? normalizeEmblemPattern(em.pattern) : 'solid';
  st.color1 = (em && em.color1) || winnerGuildColor || null;
  st.color2 = (em && em.color2) || null;
  st.capturedAt = Date.now();
  saveMapState();
  var def = STATES_DEF[stateId-1];
  mapLog.push({ hero_name:'СИСТЕМА', message:'Штат '+def.name+' перешёл гильдии '+winnerGuildName+'.', time:Date.now(), kind:'normal' });
  if(mapLog.length>100) mapLog = mapLog.slice(-100);
}

function battleView(b, username, helpers){
  if(!b) return null;
  var myPresence = presenceOf(username);
  var myGuildKey = helpers ? guildKeyForUser(username, helpers) : null;
  if(b.type === 'boss'){
    var bf = b.bossFighter;
    var boss = bf ? { name:BOSS_NAME, hp:bf.hp, maxHp:bf.maxHp, def:BOSS_DEF, dmg:BOSS_DMG } : (b.boss || { name:BOSS_NAME, hp:BOSS_HP, maxHp:BOSS_HP, def:BOSS_DEF, dmg:BOSS_DMG });
    var myBossRow = b.players && b.players[username] ? b.players[username] : null;
    var bossElig = joinEligibility(username, b.stateId, 'boss');
    return { stateId:b.stateId, stateName:STATES_DEF[b.stateId-1].name, type:b.type, phase:b.phase, endsAt:b.endsAt || null, countdownLeft:0,
      attackers:bossAttackersForView(b), defenders:[], boss:boss, turn:null,
      attackerGuildKey:b.attackerGuildKey || null, attackerGuildName:b.attackerGuildName || '',
      defenderGuildKey:b.defenderGuildKey || null, defenderGuildName:b.defenderGuildName || '',
      mySide:myBossRow ? 'attacker' : null,
      myAlive:!!(myBossRow && !myBossRow.pending && myBossRow.fighter && myBossRow.fighter.hp > 0),
      myPending:!!(myBossRow && myBossRow.pending),
      myArrivesAt:myBossRow && myBossRow.pending ? (myBossRow.arrivesAt || null) : null,
      canJoin:!!(!myBossRow && bossElig.ok),
      joinPending:!!(!myBossRow && bossElig.ok && bossElig.pending),
      joinError:!myBossRow && !bossElig.ok ? bossElig.error : '',
      deadAt:null, finishedAt:null, winnerGuildKey:null, winnerGuildName:'', resultText:'', cutPending:!!b.cutPending };
  }
  var mySide = null;
  var myRow = null;
  (b.attackers || []).forEach(function(r){ if(r.username === username){ mySide = 'attacker'; myRow = r; } });
  (b.defenders || []).forEach(function(r){ if(r.username === username){ mySide = 'defender'; myRow = r; } });
  var canJoin = false;
  var joinPending = false;
  var joinError = '';
  if(b.phase === 'countdown' && !myRow && myGuildKey){
    var side = myGuildKey === b.attackerGuildKey ? 'attacker' : (myGuildKey === b.defenderGuildKey ? 'defender' : null);
    if(!side) joinError = 'В этом бою участвуют другие гильдии.';
    else {
      var team = side === 'attacker' ? (b.attackers || []) : (b.defenders || []);
      var elig = joinEligibility(username, b.stateId, side);
      if(team.length >= 5) joinError = 'Команда полна (5).';
      else if(warriorMLimitError(team, heroIdForUsername(username, helpers))) joinError = warriorMLimitError(team, heroIdForUsername(username, helpers));
      else if(side === 'defender' && stateReservedCount(b.stateId) >= 5) joinError = 'В штате уже 5 защитников с учётом идущих.';
      else if(!elig.ok) joinError = elig.error;
      else { canJoin = true; joinPending = !!elig.pending; }
    }
  }
  return { stateId:b.stateId, stateName:STATES_DEF[b.stateId-1].name, type:b.type, phase:b.phase, endsAt:b.endsAt || null,
    countdownLeft:b.phase === 'countdown' ? Math.max(0, b.endsAt - Date.now()) : 0,
    attackers:(b.attackers || []).map(pvpRowView), defenders:(b.defenders || []).map(pvpRowView), boss:b.boss || null, turn:b.turn || null,
    attackerGuildKey:b.attackerGuildKey || null, attackerGuildName:b.attackerGuildName || '',
    defenderGuildKey:b.defenderGuildKey || null, defenderGuildName:b.defenderGuildName || '',
    mySide:mySide,
    myAlive:!!(myRow && !myRow.pending && myRow.fighter && myRow.fighter.hp > 0),
    myPending:!!(myRow && myRow.pending),
    myArrivesAt:myRow && myRow.pending ? (myRow.arrivesAt || null) : null,
    canJoin:canJoin, joinPending:joinPending, joinError:joinError,
    deadAt:myRow ? (myRow.deadAt || null) : null,
    finishedAt:b.finishedAt || null, winnerGuildKey:b.winnerGuildKey || null, winnerGuildName:b.winnerGuildName || '',
    resultText:b.resultText || '', cutPending:!!b.cutPending };
}
function buildStateForUser(username, helpers, active, now, spectateStateId){
  var parts = checkSchedule(helpers, now ? now.getTime() : Date.now());
  checkAllCountdowns(helpers);
  var spectateBattle = null;
  var spectateId = parseInt(spectateStateId || 0, 10);
  if(spectateId && battles[spectateId] && battles[spectateId].type === 'pvp') spectateBattle = battles[spectateId];
  var gKey = guildKeyForUser(username, helpers);
  var chats = { globalChat: globalChat, guildChat: guildChats[gKey] || [] };
  var stArr = STATES_DEF.map(function(def){ var s = states[def.id]; var guards = guardsView(def.id); return { id: def.id, name: def.name, cx: def.cx, cy: def.cy, poly: def.poly, neighbors: def.neighbors, owner: s.owner, ownerKey: s.ownerKey, color: s.color, pattern: s.pattern || 'solid', color1: s.color1 || s.color, color2: s.color2 || null, status: s.status, capturedAt: s.capturedAt || null, guards:guards, guardCount:guards.length, incomingCount:incomingReservedCount(def.id) }; });
  var myBattle = findMyBattle(username);
  var heroBase = heroView(active, helpers, username);
  var hero = heroBase;
  var skills = [];
  var players = [];
  var bossOut = { name: BOSS_NAME, hp: BOSS_HP, maxHp: BOSS_HP, hpPct: 100 };
  var recentFloats = [];
  var playersInBattleCount = 0;
  if(myBattle && myBattle.type==='boss'){
    var bf = myBattle.bossFighter;
    if(bf){ bossOut = { name: BOSS_NAME, hp: bf.hp, maxHp: bf.maxHp, hpPct: Math.max(0, Math.round(bf.hp / Math.max(1, bf.maxHp) * 100)) }; }
    else if(myBattle.boss){ bossOut = { name: myBattle.boss.name || BOSS_NAME, hp: myBattle.boss.hp, maxHp: myBattle.boss.maxHp || BOSS_HP, hpPct: Math.max(0, Math.round((myBattle.boss.hp||0) / Math.max(1, (myBattle.boss.maxHp||BOSS_HP)) * 100)) }; }
    var row = myBattle.players[username];
    if(row && row.pending){
      skills = helpers.battleGetHeroSkills(heroBase.heroId, null, { disabled:true });
      hero.skills = skills;
    } else if(row && row.fighter){
      var f = row.fighter;
      hero = { name: heroBase.name, img: heroBase.img, hp: f.hp, maxHp: f.maxHp, hpPct: f.maxHp ? Math.round(f.hp / f.maxHp * 100) : 0, mana: f.mana, maxMana: f.maxMana, manaPct: f.maxMana ? Math.round(f.mana / f.maxMana * 100) : 0, level: heroBase.level, skills: [] };
      skills = helpers.battleGetHeroSkills(heroBase.heroId, f);
      hero.skills = skills;
    } else {
      skills = helpers.battleGetHeroSkills(heroBase.heroId, null, { disabled:true });
      hero.skills = skills;
    }
    Object.keys(myBattle.players).forEach(function(un){
      var r = myBattle.players[un];
      if(!r || !r.fighter) return;
      players.push({ name: r.name || un, username: un, img: r.img || '', isMe: (un===username), pending:!!r.pending, arrivesAt:r.arrivesAt || null, damage:r.damage || 0, hp: r.fighter.hp, maxHp: r.fighter.maxHp, hpPct: r.fighter.maxHp ? Math.round(r.fighter.hp / r.fighter.maxHp * 100) : 0, mana: r.fighter.mana, maxMana: r.fighter.maxMana, manaPct: r.fighter.maxMana ? Math.round(r.fighter.mana / r.fighter.maxMana * 100) : 0 });
    });
    playersInBattleCount = players.filter(function(pl){ return !pl.pending; }).length;
    try{ var nowMs = Date.now(); if(Array.isArray(myBattle.floats)){ for(var fi=0;fi<myBattle.floats.length;fi++){ var ff = myBattle.floats[fi]; if(ff && ff.target==='boss' && ff.at && (nowMs - ff.at <= 3000)) recentFloats.push(ff); } } }catch(e){}
  } else if(myBattle && myBattle.type==='pvp'){
    var myRow = null;
    for(var mi=0;mi<myBattle.attackers.length;mi++) if(myBattle.attackers[mi].username===username) myRow = myBattle.attackers[mi];
    if(!myRow) for(var mj=0;mj<myBattle.defenders.length;mj++) if(myBattle.defenders[mj].username===username) myRow = myBattle.defenders[mj];
    if(myRow && myRow.pending){
      skills = helpers.battleGetHeroSkills(heroBase.heroId, null, { disabled:true }).map(function(s){ s.aoe = false; s.buff = false; return s; });
      hero.skills = skills;
    } else if(myRow && myRow.fighter){
      var mf = myRow.fighter;
      hero = { name: heroBase.name, img: myRow.img || heroBase.img, hp: mf.hp, maxHp: mf.maxHp, hpPct: mf.maxHp ? Math.round(mf.hp / mf.maxHp * 100) : 0, mana: mf.mana, maxMana: mf.maxMana, manaPct: mf.maxMana ? Math.round(mf.mana / mf.maxMana * 100) : 0, level: heroBase.level, skills: [], stunned: (mf.stunTurns||0) > 0, dead: mf.hp <= 0 };
      if(mf.hp <= 0 || myBattle.phase === 'finished'){
        skills = helpers.battleGetHeroSkills(heroBase.heroId, null, { disabled:true }).map(function(s){ s.aoe = false; s.buff = false; return s; });
      } else {
        skills = helpers.battleGetHeroSkills(heroBase.heroId, mf, { stunned:(mf.stunTurns||0) > 0 }).map(function(s){ var inf = (s.key !== 'Q' && myRow.skillInfos && myRow.skillInfos[s.key]) || null; s.aoe = isAoeSkill(inf); s.buff = isBuffSkill(inf); return s; });
      }
      hero.skills = skills;
    } else {
      skills = helpers.battleGetHeroSkills(heroBase.heroId, null, { disabled:true }).map(function(s){ s.aoe = false; s.buff = false; return s; });
      hero.skills = skills;
    }
    var allRows = (myBattle.attackers || []).concat(myBattle.defenders || []);
    for(var pi=0; pi<allRows.length; pi++){
      var pr2 = allRows[pi];
      var pv = pvpRowView(pr2);
      if(pv) players.push({ name: pv.heroName, username: pv.username, img: pv.img, isMe: (pv.username===username), pending:!!pv.pending, arrivesAt:pv.arrivesAt || null, hp: pv.hp, maxHp: pv.maxHp, hpPct: pv.maxHp ? Math.round(pv.hp / pv.maxHp * 100) : 0, mana: pv.mana, maxMana: pv.maxMana, manaPct: pv.maxMana ? Math.round(pv.mana / pv.maxMana * 100) : 0 });
    }
    playersInBattleCount = players.filter(function(pl){ return !pl.pending; }).length;
  } else {
    skills = helpers.battleGetHeroSkills(heroBase.heroId, null, { disabled:true });
    hero.skills = skills;
    if(myBattle && myBattle.type==='pvp' && myBattle.boss){
      bossOut = { name: myBattle.boss.name || BOSS_NAME, hp: myBattle.boss.hp, maxHp: myBattle.boss.maxHp || BOSS_HP, hpPct: Math.max(0, Math.round((myBattle.boss.hp||0) / Math.max(1, (myBattle.boss.maxHp||BOSS_HP)) * 100)) };
    }
  }
  var battlesArr = Object.keys(battles).map(function(id){ return battleView(battles[id], username, helpers); });
  var myBattleOut = myBattle ? battleView(myBattle, username, helpers) : null;
  var spectateBattleOut = spectateBattle ? battleView(spectateBattle, username, helpers) : null;
  var logBattle = spectateBattle || myBattle;
  var inBattle = !!(myBattle && myBattle.phase !== 'finished' && ((myBattle.type === 'boss' && myBattleOut && myBattleOut.myAlive) || myBattle.phase === 'countdown' || (myBattleOut && myBattleOut.myAlive)));
  return { ok: true, states: stArr, view: 'lobby', inBattle: inBattle, event: eventInfo(parts), username: username,
    myGuildKey: gKey, myGuildName: guildNameForUser(username, helpers), myGuildColor: guildColorForUser(username, helpers), myPresence: presenceView(username),
    hero: hero,
    boss: bossOut, players: players, playersInBattleCount: playersInBattleCount, log: mapLog, battleLog: (logBattle && logBattle.log) ? logBattle.log : [], chats: chats,
    guildRating: buildRating(), clanRating: [],
    checkpoint: { hits: 0, hitsNeed: 1, entries: 0, entriesNeed: 0, done: false },
    gold: (active && typeof active.gold === 'number') ? active.gold : 0,
    countdown: { text: '' }, floor: 1, maxFloor: 1, entriesLeft: 999, entriesMax: 0, entryCost: 0, canEnter: true, canClaim: false, claimed: false, bossKilled: false,
    floats: recentFloats, potions: potionsForHero(active), serverTime: now.getTime(),
    battles: battlesArr, myBattle: myBattleOut, spectateBattle: spectateBattleOut };
}
function authUser(reqBody, query, helpers){
  var username = (reqBody && (reqBody.username || reqBody.user)) || (query && (query.user || query.username)) || '';
  var token = (reqBody && reqBody.token) || (query && query.token) || '';
  if(!username) return { error: 'Нет имени' };
  if(helpers.checkToken && !helpers.checkToken(username, token)) return { error: 'Нет доступа' };
  var userData = null;
  try{ userData = helpers.battleGetUserData(username); }catch(e){}
  if(!userData) return { error: 'Нет сейва' };
  var active = null;
  try{ active = helpers.battleGetActiveSave(userData); }catch(e){}
  if(!active) return { error: 'Нет активного сейва' };
  return { username: username, userData: userData, active: active };
}
function registerPage19(app, helpers){
  checkSchedule(helpers, Date.now());
  if(legacyPresenceMigration){
    legacyPresenceMigration = false;
    var unguarded = Object.keys(states).filter(function(id){ return states[id].status === 'taken' && guardCount(id) === 0; }).length;
    if(unguarded) addMapLog('Включено физическое присутствие. Старые штаты не сброшены, но защитники в них не назначены: ' + unguarded + '. Игрокам нужно занять свои штаты, иначе при атаке без присутствующих защитников штат перейдёт без босса.');
    saveMapState();
  }
  checkAllCountdowns(helpers);
  var scheduleTimer = setInterval(function(){ checkSchedule(helpers, Date.now()); checkAllCountdowns(helpers); }, 5 * 1000);
  if(scheduleTimer.unref) scheduleTimer.unref();
  app.get('/api/page19', (req, res) => {
    var a = authUser(null, req.query, helpers);
    if(a.error) return res.json({ ok:false, error:a.error });
    return res.json(buildStateForUser(a.username, helpers, a.active, new Date(), req.query.spectate));
  });
  // клик - только инфо для окна, бой не начинаем
  app.post('/api/page19/click', (req, res) => {
    var body = req.body || {};
    var a = authUser(body, null, helpers);
    if(a.error) return res.json({ ok:false, error:a.error });
    var stateId = parseInt(body.stateId || body.id || 0, 10);
    if(!stateId || !states[stateId]) return res.json({ ok:false, error:'Нет штата' });
    var parts = checkSchedule(helpers, Date.now());
    checkAllCountdowns(helpers);
    var ev = eventInfo(parts);
    var st = states[stateId];
    var def = STATES_DEF[stateId-1];
    var myKey = guildKeyForUser(a.username, helpers);
    var battle = battles[stateId] || null;
    var guards = guardsView(stateId);
    var guardNames = guards.map(function(g){ return g.heroName; }).join(', ');
    var myPr = presenceOf(a.username);
    var popup = { stateId: stateId, name: def.name, status: st.status, owner: st.owner, ownerName: st.owner, color: st.color, pattern: st.pattern || 'solid', color1: st.color1 || st.color, color2: st.color2 || null, eventActive: ev.active, canJoin:false, canAttack:false, canSpectate:false, canMove:false, canLeaveTerritory:false, canLeaveTeam:false, action:null, actionLabel:'', spectateStateId:null, guards:guards, guardCount:guards.length, incomingCount:incomingReservedCount(stateId), myPresence:presenceView(a.username) };
    var guardText = st.status === 'taken' ? ('\nЗащитники (' + guards.length + '/5): ' + (guardNames || 'нет') + (popup.incomingCount ? '\nВ пути в этот штат: ' + popup.incomingCount : '')) : '';
    var reverse = ev.active && !battle ? reverseBattleForClick(stateId, myKey) : null;
    if(reverse){
      popup.kind = 'reverseBattle';
      popup.warning = 'Встречную атаку между соседними штатами открыть нельзя: уже идёт ' + (reverse.phase === 'countdown' ? 'набор' : 'бой') + ' за ' + STATES_DEF[reverse.stateId-1].name + '. Можно только смотреть существующий бой.' + guardText;
      popup.canSpectate = true;
      popup.action = 'spectate';
      popup.actionLabel = 'СМОТРЕТЬ БОЙ';
      popup.spectateStateId = reverse.stateId;
    } else if(battle){
      var bv = battleView(battle, a.username, helpers);
      popup.inBattle = true; popup.battleType = battle.type; popup.phase = battle.phase;
      popup.endsAt = battle.endsAt || null;
      popup.attackers = bv.attackers; popup.defenders = bv.defenders;
      if(battle.phase === 'finished'){
        popup.kind = 'finished';
        popup.warning = (battle.resultText || 'Бой только закончился.') + guardText;
        popup.canSpectate = true;
        popup.action = 'spectate';
        popup.actionLabel = 'СМОТРЕТЬ';
        popup.spectateStateId = stateId;
      } else if(battle.type === 'boss'){
        popup.kind = 'bossBattle';
        if(bv.myPending){
          popup.warning = 'Вы уже идёте к боссу в ' + def.name + '. Прибытие через ' + fmtTravelLeft((bv.myArrivesAt || Date.now()) - Date.now()) + '. Место в бою с боссом не ограничено.';
        } else if(bv.mySide){
          popup.warning = 'Вы уже в бою с боссом в ' + def.name + '.';
        } else if(!ev.active){
          popup.warning = 'Территория охраняется боссом. ' + ev.text;
        } else if(bv.canJoin){
          popup.warning = bv.joinPending ? 'Бой с боссом уже идёт. Вы покинете свой штат и дойдёте через 5 минут. Присоединиться?' : 'Территория охраняется боссом. Бой уже идёт. Присоединиться сразу?';
          popup.canJoin = true;
          popup.action = 'join';
          popup.actionLabel = bv.joinPending ? 'ИДТИ 5 МИНУТ' : 'ПРИСОЕДИНИТЬСЯ';
        } else {
          popup.warning = bv.joinError || 'Присоединиться к бою с боссом сейчас нельзя.';
        }
      } else if(battle.phase === 'countdown'){
        popup.kind = 'countdown';
        if(bv.mySide){
          popup.warning = 'Вы уже в команде ' + (bv.mySide === 'defender' ? 'защитников' : 'атакующих') + (bv.myPending ? ', в пути ещё ' + fmtTravelLeft((bv.myArrivesAt || Date.now()) - Date.now()) : '') + '. Набор 5 минут, максимум 5+5 с учётом идущих.' + guardText;
          popup.canLeaveTeam = true;
          popup.action = 'leaveTeam';
          popup.actionLabel = 'ВЫЙТИ ИЗ КОМАНДЫ';
          popup.canSpectate = true;
        } else if(bv.canJoin){
          var sideName = myKey === battle.defenderGuildKey ? 'защитников' : 'атакующих';
          popup.warning = 'Идёт набор команд. ' + (bv.joinPending ? 'Вы покинете свой штат, зарезервируете место и дойдёте через 5 минут, уже после начала боя.' : 'Вы войдёте в команду ' + sideName + ' сразу.') + guardText;
          popup.canJoin = true;
          popup.action = 'join';
          popup.actionLabel = bv.joinPending ? 'ИДТИ 5 МИНУТ' : 'В КОМАНДУ';
          popup.canSpectate = true;
        } else {
          popup.warning = 'Идёт набор команд. ' + (bv.joinError || 'Войти в команду нельзя.') + ' Можно смотреть.' + guardText;
          popup.canSpectate = true;
          popup.action = 'spectate';
          popup.actionLabel = 'СМОТРЕТЬ';
          popup.spectateStateId = stateId;
        }
      } else {
        popup.kind = 'pvpBattle';
        popup.warning = 'Бой за штат уже идёт. Набор закрыт, присоединиться нельзя, но можно смотреть.' + guardText;
        popup.canSpectate = true;
        popup.action = 'spectate';
        popup.actionLabel = 'СМОТРЕТЬ';
        popup.spectateStateId = stateId;
      }
    } else if(!ev.active){
      popup.kind = 'view';
      popup.warning = (st.status === 'wild' ? 'Дикая территория, охраняется боссом. ' : 'Территория гильдии ' + (st.owner||'') + '. ') + ev.text + guardText;
    } else if(st.status==='wild'){
      popup.kind = 'wild';
      var bossElig = joinEligibility(a.username, stateId, 'boss');
      var bossAdj = !guildHasAnyState(myKey) || isAdjacentToGuild(stateId, myKey);
      if(myKey.indexOf('solo:')===0) popup.warning = 'Дикая территория охраняется боссом. Захватывать штаты может только гильдия.';
      else if(!bossAdj) popup.warning = 'Дикая территория охраняется боссом. Начать бой можно только в штате, соседнем с землями вашей гильдии.';
      else if(!bossElig.ok) popup.warning = 'Дикая территория охраняется боссом. ' + bossElig.error;
      else {
        popup.warning = bossElig.pending ? 'Территория охраняется боссом. Вы покинете свой штат и дойдёте к боссу через 5 минут. Бой начнётся сразу, без набора. Напасть?' : 'Территория охраняется боссом. Бой начнётся сразу, без набора. Хотите напасть?';
        popup.canAttack = true;
        popup.action = 'attack';
        popup.actionLabel = bossElig.pending ? 'ИДТИ 5 МИНУТ' : 'ДА';
      }
    } else if(st.ownerKey===myKey){
      popup.kind = 'own';
      if(myPr.status === 'guard' && myPr.stateId === stateId){
        popup.warning = 'Это ваша территория. Вы один из защитников.' + guardText + (guards.length === 1 ? '\nВы последний защитник: если уйдёте, штат станет диким.' : '');
        popup.canLeaveTerritory = true;
        popup.action = 'leaveTerritory';
        popup.actionLabel = 'ПОКИНУТЬ ШТАТ';
      } else if(myPr.status === 'transit'){
        popup.warning = 'Это ваша территория.' + guardText + '\nВы в переходе ещё ' + fmtTravelLeft((myPr.arrivesAt || Date.now()) - Date.now()) + '. Изменить направление нельзя.';
      } else if(myPr.status === 'battle'){
        popup.warning = 'Это ваша территория.' + guardText + '\nВы уже в бою за другой штат.';
      } else if(stateReservedCount(stateId) >= 5){
        popup.warning = 'Это ваша территория.' + guardText + '\nМест защитников нет: 5 с учётом идущих.';
      } else {
        popup.warning = 'Это ваша территория.' + guardText + '\nПереход займёт 5 минут.' + (myPr.status === 'guard' ? ' Свой нынешний штат вы покинете сразу.' : '');
        popup.canMove = true;
        popup.action = 'move';
        popup.actionLabel = 'ИДТИ СЮДА 5 МИНУТ';
      }
    } else {
      popup.kind = 'enemy';
      var attElig = joinEligibility(a.username, stateId, 'attacker');
      var attAdj = !guildHasAnyState(myKey) || isAdjacentToGuild(stateId, myKey);
      if(myKey.indexOf('solo:')===0) popup.warning = 'Территория принадлежит гильдии ' + (st.owner||'') + '. Атаковать может только гильдия.' + guardText;
      else if(!attAdj) popup.warning = 'Территория принадлежит гильдии ' + (st.owner||'') + '. Атаковать можно только соседние с землями вашей гильдии штаты.' + guardText;
      else if(!attElig.ok) popup.warning = 'Территория принадлежит гильдии ' + (st.owner||'') + '. ' + attElig.error + guardText;
      else {
        popup.warning = 'Территория принадлежит гильдии ' + (st.owner||'') + '. Защитники штата автоматически в команде защиты. Набор 5 минут, максимум 5+5 с учётом идущих.' + guardText + (guards.length ? '' : '\nПрисутствующих защитников нет: если к концу набора они не появятся, штат перейдёт без боя с боссом.') + (attElig.pending ? '\nВы покинете свой штат и дойдёте через 5 минут, уже после начала боя. Если присутствующих атакующих к концу набора не будет, атака отменится.' : '\nВы войдёте в атакующие сразу' + (attElig.fromStateId ? ' и покинете свой штат.' : '.'));
        popup.canAttack = true;
        popup.action = 'attack';
        popup.actionLabel = attElig.pending ? 'ИДТИ 5 МИНУТ' : 'ДА';
      }
    }
    var out = buildStateForUser(a.username, helpers, a.active, new Date(), body.spectateStateId);
    out.popup = popup;
    return res.json(out);
  });
  // подтверждение Да - начать / присоединиться
  app.post('/api/page19/attack', (req, res) => {
    var body = req.body || {};
    var a = authUser(body, null, helpers);
    if(a.error) return res.json({ ok:false, error:a.error });
    var stateId = parseInt(body.stateId || body.id || 0, 10);
    if(!stateId || !states[stateId]) return res.json({ ok:false, error:'Нет штата' });
    var parts = checkSchedule(helpers, Date.now());
    if(!eventInfo(parts).active) return res.json({ ok:false, error:'Ивент в субботу и воскресенье. В будни карта только для просмотра.' });
    checkAllCountdowns(helpers);
    var st = states[stateId];
    var def = STATES_DEF[stateId-1];
    var myKey = guildKeyForUser(a.username, helpers);
    var myName = guildNameForUser(a.username, helpers);
    var myColor = guildColorForUser(a.username, helpers);
    var heroName = (a.active && a.active.name) || a.username;
    if(myKey.indexOf('solo:')===0) return res.json({ ok:false, error:'Только для гильдии' });
    var existing = findMyBattle(a.username);
    if(existing && existing.phase !== 'finished' && existing.stateId!==stateId){
      var existingRow = existing.type === 'pvp' ? findTeamRow(existing, a.username) : null;
      var deadAndFree = existing.type === 'pvp' && existing.phase === 'fight' && existingRow && !existingRow.row.pending && existingRow.row.fighter && existingRow.row.fighter.hp <= 0 && presenceOf(a.username).status === 'free';
      if(!deadAndFree) return res.json({ ok:false, error:'Вы уже в бою или наборе за другой штат' });
    }
    var battle = battles[stateId];
    if(!battle){
      var reverse = reverseBattleForClick(stateId, myKey);
      if(reverse) return res.json({ ok:false, error:'Встречную атаку открыть нельзя: уже идёт бой за ' + STATES_DEF[reverse.stateId-1].name + '. Можно только смотреть.' });
      if(guildHasAnyState(myKey) && st.ownerKey!==myKey && !isAdjacentToGuild(stateId, myKey)){
        return res.json({ ok:false, error:'Можно атаковать только штаты, соседние с землями гильдии' });
      }
      if(st.status==='wild'){
        var bossElig = joinEligibility(a.username, stateId, 'boss');
        if(!bossElig.ok) return res.json({ ok:false, error:bossElig.error });
        var nb0 = newBossBattle(stateId, myKey, myName);
        battles[stateId] = nb0;
        ensureBossFighter19(nb0, helpers);
        var bossRow0 = ensureBossPlayer(a.username, a.active, helpers, nb0);
        bossRow0.pending = !!bossElig.pending;
        bossRow0.arrivesAt = bossElig.pending ? bossElig.arrivesAt : null;
        saveUser19(a.username, helpers, a.userData);
        nb0.damageByGuild[myKey] = 0;
        applyJoinPresence(a.username, stateId, 'boss', bossElig, myKey, heroName);
        if(bossElig.pending){
          mapLog.push({ hero_name:'СИСТЕМА', message: heroName + ' вышел к боссу в ' + def.name + ', прибытие через 5 минут. Бой с боссом начался.', time:Date.now(), kind:'normal' });
          appendBattleSystem(nb0, heroName + ' идёт к боссу в ' + def.name + ', прибытие через 5 минут.');
        } else {
          mapLog.push({ hero_name:'СИСТЕМА', message: heroName + ' напал на ' + def.name + '. Бой с боссом начался.', time:Date.now(), kind:'normal' });
          appendBattleSystem(nb0, heroName + ' напал на ' + def.name + '. Бой с боссом начался.');
        }
      } else if(st.ownerKey===myKey){
        return res.json({ ok:false, error:'Это ваша территория. Используйте переход в штат.' });
      } else {
        var attElig = joinEligibility(a.username, stateId, 'attacker');
        if(!attElig.ok) return res.json({ ok:false, error:attElig.error });
        var fa = rowForTeam(a.username, helpers, attElig.pending, attElig.arrivesAt);
        var defenders = [];
        guardUsernames(stateId).forEach(function(un){
          if(defenders.length >= 5) return;
          var row = rowForTeam(un, helpers, false, null);
          if(warriorMLimitError(defenders, row.heroId || (row.fighter && row.fighter.hero))) return;
          row.autoDefender = true;
          defenders.push(row);
        });
        battles[stateId] = {
          stateId: stateId, type: 'pvp', phase: 'countdown', endsAt: Date.now() + COUNTDOWN_MS,
          attackers: [fa], defenders: defenders,
          boss: null, damageByGuild: {}, turn: null, turnQueue: [], round: 1, acted: {}, log: [],
          attackerGuildKey: myKey, attackerGuildName: myName,
          attackerGuildColor: myColor, attackerEmblem: (function(){ var em0 = guildEmblemForUser(a.username, helpers); return em0 ? { pattern: em0.pattern, color1: em0.color1, color2: em0.color2 } : null; })(),
          defenderGuildKey: st.ownerKey, defenderGuildName: st.owner || ''
        };
        applyJoinPresence(a.username, stateId, 'attacker', attElig, myKey, heroName);
        appendBattleSystem(battles[stateId], heroName + ' открыл атаку на ' + def.name + '. Защитники штата автоматически в команде защиты: ' + defenders.length + '/5. Набор 5 минут.');
        if(attElig.pending) appendBattleSystem(battles[stateId], heroName + ' в переходе, прибытие через 5 минут уже после начала боя.');
        mapLog.push({ hero_name:'СИСТЕМА', message: heroName + ' напал на ' + def.name + ' (' + (st.owner||'') + '). Отсчёт 5 минут, набор команд. Защитников в штате: ' + defenders.length + '/5.', time:Date.now(), kind:'normal' });
      }
    } else {
      if(battle.phase==='finished'){
        return res.json({ ok:false, error:'Бой только закончился. Подожди несколько секунд.' });
      } else if(battle.phase==='fight'){
        if(battle.type==='boss'){
          var alreadyRow = battle.players && battle.players[a.username] ? battle.players[a.username] : null;
          if(!alreadyRow){
            var joinBossElig = joinEligibility(a.username, stateId, 'boss');
            if(!joinBossElig.ok) return res.json({ ok:false, error:joinBossElig.error });
            ensureBossFighter19(battle, helpers);
            var joinBossRow = ensureBossPlayer(a.username, a.active, helpers, battle);
            joinBossRow.pending = !!joinBossElig.pending;
            joinBossRow.arrivesAt = joinBossElig.pending ? joinBossElig.arrivesAt : null;
            saveUser19(a.username, helpers, a.userData);
            if(!battle.damageByGuild[myKey]) battle.damageByGuild[myKey] = 0;
            applyJoinPresence(a.username, stateId, 'boss', joinBossElig, myKey, heroName);
            appendBattleSystem(battle, heroName + (joinBossElig.pending ? ' вышел к боссу в ' + def.name + ', прибытие через 5 минут.' : ' присоединился к бою с боссом в ' + def.name + '.'));
            mapLog.push({ hero_name:'СИСТЕМА', message: heroName + (joinBossElig.pending ? ' идёт к боссу в ' + def.name + '.' : ' присоединился к бою с боссом в ' + def.name + '.'), time:Date.now(), kind:'normal' });
          }
        } else {
          return res.json({ ok:false, error:'Бой уже начался, набор закрыт. Присоединиться нельзя, можно смотреть.' });
        }
      } else if(battle.phase==='countdown'){
        var found = findTeamRow(battle, a.username);
        if(found) return res.json(buildStateForUser(a.username, helpers, a.active, new Date(), body.spectateStateId));
        var side = myKey===battle.attackerGuildKey ? 'attacker' : (myKey===battle.defenderGuildKey ? 'defender' : null);
        if(!side) return res.json({ ok:false, error:'В этом бою участвуют другие гильдии. Можно только смотреть.' });
        var team = side === 'attacker' ? battle.attackers : battle.defenders;
        if(team.length>=5) return res.json({ ok:false, error:'Команда полна (5) с учётом идущих' });
        if(side === 'defender' && stateReservedCount(stateId) >= 5) return res.json({ ok:false, error:'В штате уже 5 защитников с учётом идущих' });
        var elig = joinEligibility(a.username, stateId, side);
        if(!elig.ok) return res.json({ ok:false, error:elig.error });
        var newRow = rowForTeam(a.username, helpers, elig.pending, elig.arrivesAt);
        var warriorErr = warriorMLimitError(team, newRow.heroId || (newRow.fighter && newRow.fighter.hero));
        if(warriorErr) return res.json({ ok:false, error:warriorErr });
        team.push(newRow);
        applyJoinPresence(a.username, stateId, side, elig, myKey, heroName);
        appendBattleSystem(battle, heroName + ' вошёл в команду ' + (side === 'defender' ? 'защитников' : 'атакующих') + (elig.pending ? ', в пути 5 минут.' : ' сразу.'));
        mapLog.push({ hero_name:'СИСТЕМА', message: heroName + ' вошёл в команду ' + (side === 'defender' ? 'защитников' : 'атакующих') + ' за ' + def.name + (elig.pending ? ', в пути 5 минут.' : '.'), time:Date.now(), kind:'normal' });
      }
    }
    if(mapLog.length>100) mapLog = mapLog.slice(-100);
    return res.json(buildStateForUser(a.username, helpers, a.active, new Date(), body.spectateStateId));
  });
  // выход из набора - только в отсчёте. Путь уже идущего игрока не отменяется.
  app.post('/api/page19/leave', (req, res) => {
    var body = req.body || {};
    var a = authUser(body, null, helpers);
    if(a.error) return res.json({ ok:false, error:a.error });
    checkSchedule(helpers, Date.now());
    checkAllCountdowns(helpers);
    var stateId = parseInt(body.stateId || body.id || 0, 10);
    var battle = stateId ? battles[stateId] : findMyBattle(a.username);
    if(!battle || battle.phase!=='countdown') return res.json({ ok:false, error:'Выйти можно только из набора команд' });
    var found = findTeamRow(battle, a.username);
    if(!found) return res.json({ ok:false, error:'Вы не в наборе' });
    var heroName = found.row.heroName || a.username;
    var pr = presenceOf(a.username);
    found.list.splice(found.list.indexOf(found.row), 1);
    if(found.row.pending){
      convertPendingRowPresence(battle, found.row, 'guard');
      appendBattleSystem(battle, heroName + ' вышел из команды, но переход не отменён: он продолжит путь к ' + STATES_DEF[battle.stateId-1].name + '.');
    } else if(found.side === 'defender'){
      leaveGuardPresence(a.username, { status:'transit', purpose:'leave', fromStateId:battle.stateId, toStateId:null, battleStateId:null, side:null, arrivesAt:Date.now() + TRAVEL_MS, guildKey:pr.guildKey || found.row.guildKey, heroName:heroName });
      appendBattleSystem(battle, heroName + ' покинул штат и команду защитников. Переход 5 минут.');
    } else {
      setTransitPresence(a.username, 'leave', null, null, null, Date.now() + TRAVEL_MS, pr.guildKey || found.row.guildKey, heroName, null);
      appendBattleSystem(battle, heroName + ' вышел из атакующих. Переход 5 минут, в прежний штат он не возвращается.');
    }
    mapLog.push({ hero_name:'СИСТЕМА', message: heroName + ' вышел из набора за ' + STATES_DEF[battle.stateId-1].name + '.', time:Date.now(), kind:'normal' });
    if(!battle.attackers.length){
      (battle.defenders || []).forEach(function(row){
        if(row.pending) convertPendingRowPresence(battle, row, 'guard');
      });
      appendBattleSystem(battle, 'Атака отменена: атакующих не осталось.');
      mapLog.push({ hero_name:'СИСТЕМА', message:'Атака на ' + STATES_DEF[battle.stateId-1].name + ' отменена: атакующих не осталось.', time:Date.now(), kind:'normal' });
      delete battles[battle.stateId];
      cleanupEmptyOwnedState(battle.stateId);
    }
    if(mapLog.length>100) mapLog = mapLog.slice(-100);
    saveMapState();
    return res.json(buildStateForUser(a.username, helpers, a.active, new Date(), body.spectateStateId));
  });

  // обычный переход в свой штат или уход из штата без боя
  app.post('/api/page19/move', (req, res) => {
    var body = req.body || {};
    var a = authUser(body, null, helpers);
    if(a.error) return res.json({ ok:false, error:a.error });
    var parts = checkSchedule(helpers, Date.now());
    if(!eventInfo(parts).active) return res.json({ ok:false, error:'Ивент в субботу и воскресенье. В будни карта только для просмотра.' });
    checkAllCountdowns(helpers);
    var action = String(body.action || 'move');
    var myKey = guildKeyForUser(a.username, helpers);
    var heroName = (a.active && a.active.name) || a.username;
    var pr = presenceOf(a.username);
    var existing = findMyBattle(a.username);
    if(existing && existing.phase !== 'finished'){
      var existingRow = existing.type === 'pvp' ? findTeamRow(existing, a.username) : null;
      var deadAndFree = existing.type === 'pvp' && existing.phase === 'fight' && existingRow && !existingRow.row.pending && existingRow.row.fighter && existingRow.row.fighter.hp <= 0 && pr.status === 'free';
      if(!deadAndFree) return res.json({ ok:false, error:'Сначала выйдите из набора или дождитесь конца боя' });
    }
    if(action === 'leaveTerritory'){
      if(pr.status !== 'guard') return res.json({ ok:false, error:'Вы не защитник штата' });
      var fromId = pr.stateId;
      leaveGuardPresence(a.username, { status:'transit', purpose:'leave', fromStateId:fromId, toStateId:null, battleStateId:null, side:null, arrivesAt:Date.now() + TRAVEL_MS, guildKey:myKey, heroName:heroName });
      mapLog.push({ hero_name:'СИСТЕМА', message: heroName + ' покинул ' + STATES_DEF[fromId-1].name + '. Переход 5 минут.', time:Date.now(), kind:'normal' });
      return res.json(buildStateForUser(a.username, helpers, a.active, new Date(), body.spectateStateId));
    }
    if(pr.status === 'transit') return res.json({ ok:false, error:'Вы в переходе ещё ' + fmtTravelLeft((pr.arrivesAt || Date.now()) - Date.now()) + '. Изменить направление нельзя.' });
    if(pr.status === 'battle') return res.json({ ok:false, error:'Вы уже в бою' });
    var stateId = parseInt(body.stateId || body.id || 0, 10);
    if(!stateId || !states[stateId]) return res.json({ ok:false, error:'Нет штата' });
    var st = states[stateId];
    if(st.status !== 'taken' || st.ownerKey !== myKey) return res.json({ ok:false, error:'Перейти можно только в штат своей гильдии' });
    if(battles[stateId] && battles[stateId].phase !== 'finished') return res.json({ ok:false, error:'В этом штате идёт набор или бой. В защиту входят через набор.' });
    if(pr.status === 'guard' && pr.stateId === stateId) return res.json({ ok:false, error:'Вы уже защитник этого штата' });
    if(stateReservedCount(stateId) >= 5) return res.json({ ok:false, error:'В штате уже 5 защитников с учётом идущих' });
    var rec = { status:'transit', purpose:'move', fromStateId:pr.status === 'guard' ? pr.stateId : null, toStateId:stateId, battleStateId:null, side:null, arrivesAt:Date.now() + TRAVEL_MS, guildKey:myKey, heroName:heroName };
    if(pr.status === 'guard') leaveGuardPresence(a.username, rec);
    else setPresenceRecord(a.username, rec);
    mapLog.push({ hero_name:'СИСТЕМА', message: heroName + ' вышел в ' + STATES_DEF[stateId-1].name + ', прибытие через 5 минут.', time:Date.now(), kind:'normal' });
    return res.json(buildStateForUser(a.username, helpers, a.active, new Date(), body.spectateStateId));
  });

    app.post('/api/page19/fight', (req, res) => {
    var body = req.body || {};
    var a = authUser(body, null, helpers);
    if(a.error) return res.json({ ok:false, error:a.error });
    checkSchedule(helpers, Date.now());
    var stateId = parseInt(body.stateId || body.id || 0, 10);
    var battle = stateId ? battles[stateId] : findMyBattle(a.username);
    if(!battle) return res.json({ ok:false, error:'Нет боя' });
    checkCountdown(battle, helpers);
    processPresence(helpers);
    // отсчёт мог перевести PvP в босса или удалить бой — перечитать
    if(battle.stateId && battles[battle.stateId]) battle = battles[battle.stateId];
    else if(battle.stateId && !battles[battle.stateId]) return res.json({ ok:false, error:'Бой отменён: атакующие ушли' });
    if(battle.phase==='countdown') return res.json({ ok:false, error:'Идёт набор команд, бой ещё не начался' });
    if(battle.phase!=='fight') return res.json({ ok:false, error:'Бой не идёт' });
    var def = STATES_DEF[battle.stateId-1];
    if(battle.type==='boss'){
      // --- Бой с боссом: точная копия 17-й, 1 этаж, без перехода на следующий ---
      var row = battle.players ? battle.players[a.username] : null;
      if(!row || !row.fighter) return res.json({ ok:false, error:'Вы не в бою с боссом. Нажми на штат и ДА.' });
      if(row.pending) return res.json({ ok:false, error:'Вы ещё в пути к боссу: ' + fmtTravelLeft((row.arrivesAt || Date.now()) - Date.now()) });
      var fighter = row.fighter;
      var bossFighter = ensureBossFighter19(battle, helpers);
      bossFighter.stunTurns = 0; // босс стан не получает, как на 17-й
      if(fighter.hp <= 0){
        delete battle.players[a.username];
        setTransitPresence(a.username, 'death', null, null, null, Date.now() + TRAVEL_MS, row.guildKey, row.name || a.username, battle.stateId);
        return res.json({ ok:false, error:'Вы мертвы. Переход 5 минут.' });
      }
      helpers.battleEnsureCd(fighter);
      var key = parseSkillKey(body);
      if(!key) return res.json({ ok:false, error:'Нет такого действия: нужна буква Q, W, E, R или T' });
      var skillInfos = row.skillInfos || null;
      if(!skillInfos){
        skillInfos = helpers.battleGetSkillInfos(a.active.hero || a.active.heroId || '');
        row.skillInfos = skillInfos;
      }
      if(!skillInfos) return res.json({ ok:false, error:'Нет скиллов в движке для героя' });
      if(key !== 'Q'){
        var si = skillInfos[key];
        if(!si) return res.json({ ok:false, error:'Нет скилла ' + key + ' в heroes.js' });
        if(si.mana === null) return res.json({ ok:false, error:'Нет маны в heroes.js для ' + si.name });
        if(si.cd === null) return res.json({ ok:false, error:'Нет КД в heroes.js для ' + si.name });
        if(fighter.cd[key] > 0) return res.json({ ok:false, error:'Скилл на перезарядке ' + fighter.cd[key] });
        if(fighter.mana < si.mana) return res.json({ ok:false, error:'Не хватает маны, нужно ' + si.mana });
      }
      if(!battleEngine || !battleEngine.executeSkill || !battleEngine.beginFighterTurn || !battleEngine.tickRoundTimers){
        return res.json({ ok:false, error:'Нет движка боя' });
      }
      var bossHp0 = bossFighter.hp;
      var heroHp0 = fighter.hp;
      var allFloats = [];
      var battleLog = { mode:'world-boss', player: fighter, enemy: bossFighter, turn: 1, log: [] };
      var myGuildKey = row.guildKey || guildKeyForUser(a.username, helpers);
      if(!battle.damageByGuild[myGuildKey]) battle.damageByGuild[myGuildKey] = 0;
      var accountedHp = bossHp0;
      function accountBossDamage(){
        var delta = Math.max(0, accountedHp - Math.max(0, bossFighter.hp));
        if(delta > 0){
          battle.damageByGuild[myGuildKey] += delta;
          if(!battle.damageByPlayer) battle.damageByPlayer = {};
          battle.damageByPlayer[a.username] = (battle.damageByPlayer[a.username] || 0) + delta;
          row.damage = battle.damageByPlayer[a.username];
        }
        accountedHp = Math.max(0, bossFighter.hp);
        battle.bossHp = bossFighter.hp;
        return delta;
      }
      function bossWin(message){
        accountBossDamage();
        var bestKey = null, bestDmg = -1;
        for(var gk in battle.damageByGuild){ if(battle.damageByGuild[gk] > bestDmg){ bestDmg = battle.damageByGuild[gk]; bestKey = gk; } }
        var winInfo = (battle.guildInfo && battle.guildInfo[bestKey]) || null;
        var winName = winInfo ? winInfo.name : myGuildKey;
        var winColor = winInfo ? winInfo.color : row.guildColor;
        var winEmblem = winInfo ? { pattern: winInfo.pattern, color1: winInfo.color1, color2: winInfo.color2 } : { pattern: row.guildPattern, color1: row.guildColor1, color2: row.guildColor2 };
        var aliveWinners = Object.keys(battle.players || {}).map(function(un){
          var r = battle.players[un];
          return { username:un, row:r, damage:(battle.damageByPlayer && battle.damageByPlayer[un]) || r.damage || 0 };
        }).filter(function(x){
          return x.row && !x.row.pending && x.row.fighter && x.row.fighter.hp > 0 && x.row.guildKey === bestKey;
        }).sort(function(x,y){ return y.damage - x.damage; });
        var newGuards = aliveWinners.slice(0,5);
        appendBossLog(battle, battleLog.log, bossFighter.name);
        var resultMessage = message;
        if(newGuards.length){
          resultMessage += ' Штат перешёл гильдии ' + winName + '. Защитники: ' + newGuards.map(function(x){ return x.row.name || x.username; }).join(', ') + '.';
        } else {
          resultMessage += ' Живых победителей в штате не осталось, штат остался диким.';
        }
        mapLog.push({ hero_name:'СИСТЕМА', message:resultMessage, time:Date.now(), kind:'normal' });
        battle.floats = allFloats.slice();
        var floatsToReturn = allFloats.slice();
        var prevOwnerKey = states[battle.stateId] ? states[battle.stateId].ownerKey : null;
        var bossStateId = battle.stateId;
        var guardNames = {};
        newGuards.forEach(function(x){ guardNames[x.username] = true; });
        Object.keys(battle.players || {}).forEach(function(un){
          var r = battle.players[un];
          if(!r) return;
          if(r.pending){
            convertPendingBossPresence(battle, un, 'leave');
          } else if(r.fighter && r.fighter.hp <= 0){
            setTransitPresence(un, 'death', null, null, null, Date.now() + TRAVEL_MS, r.guildKey, r.name || un, bossStateId);
          } else if(guardNames[un]){
            setGuardPresence(un, bossStateId, bestKey, r.name || un);
          } else {
            setFreePresence(un);
          }
        });
        if(newGuards.length) transferState(bossStateId, bestKey, winName, winColor, winEmblem);
        delete battles[bossStateId];
        if(newGuards.length && prevOwnerKey && prevOwnerKey !== bestKey) enforceCutLands(prevOwnerKey);
        if(newGuards.length) recheckCutPending(bestKey);
        if(mapLog.length>100) mapLog = mapLog.slice(-100);
        a.active.hp_current = Math.max(1, realHpLeft(fighter));
        a.active.mana_current = Math.max(0, fighter.mana);
        a.active.lastHPUpdate = Date.now(); a.active.lastMANAUpdate = Date.now();
        fighter.turnBegun = false;
        saveUser19(a.username, helpers, a.userData);
        saveMapState();
        var outWin = buildStateForUser(a.username, helpers, a.active, new Date(), body.spectateStateId);
        outWin.ok = true; outWin.floats = floatsToReturn;
        return outWin;
      }
      battleEngine.beginFighterTurn(battleLog, fighter, [bossFighter]);
      allFloats = allFloats.concat(floatsForPhase('hero', heroHp0, fighter.hp, bossHp0, bossFighter.hp, fighter.name, bossFighter.name, battleLog.log, []));
      accountBossDamage();
      if(bossFighter.hp <= 0){
        return res.json(bossWin('Босс в ' + def.name + ' убит!'));
      }
      var bossHpAfterBegin = bossFighter.hp;
      var heroHpAfterBegin = fighter.hp;
      var logLenAfterBegin = battleLog.log.length;
      var resHero = battleEngine.executeSkill(battleLog, fighter, bossFighter, key, skillInfos);
      if(!resHero || !resHero.ok){
        appendBossLog(battle, battleLog.log, bossFighter.name);
        battle.floats = allFloats.slice();
        a.active.hp_current = Math.max(0, realHpLeft(fighter));
        a.active.mana_current = Math.max(0, fighter.mana);
        a.active.lastHPUpdate = Date.now(); a.active.lastMANAUpdate = Date.now();
        saveUser19(a.username, helpers, a.userData);
        var outErr = buildStateForUser(a.username, helpers, a.active, new Date(), body.spectateStateId);
        outErr.ok = false; outErr.error = (resHero && resHero.error) || 'Скилл не сработал'; outErr.floats = allFloats;
        return res.json(outErr);
      }
      allFloats = allFloats.concat(floatsForPhase('hero', heroHpAfterBegin, fighter.hp, bossHpAfterBegin, bossFighter.hp, fighter.name, bossFighter.name, battleLog.log.slice(logLenAfterBegin), []));
      accountBossDamage();
      if(bossFighter.hp <= 0){
        return res.json(bossWin('Босс в ' + def.name + ' убит!'));
      }
      var heroHp1 = fighter.hp;
      var bossHp1 = bossFighter.hp;
      var logLenBeforeBoss = battleLog.log.length;
      bossFighter.stunTurns = 0;
      var bossLog2 = { mode:'world-boss', player: bossFighter, enemy: fighter, turn: 1, log: [] };
      battleEngine.beginFighterTurn(bossLog2, bossFighter, [fighter]);
      if(fighter.hp > 0 && bossFighter.hp > 0){
        battleEngine.executeSkill(bossLog2, bossFighter, fighter, 'Q', null);
      }
      battleLog.log = battleLog.log.concat(bossLog2.log);
      allFloats = allFloats.concat(floatsForPhase('enemy', heroHp1, fighter.hp, bossHp1, bossFighter.hp, fighter.name, bossFighter.name, battleLog.log.slice(logLenBeforeBoss), []));
      accountBossDamage();
      var bossHp2 = bossFighter.hp;
      var endBattle = { mode:'world-boss', player: fighter, enemy: bossFighter, turn: 1, log: battleLog.log, isOver: false };
      battleEngine.tickRoundTimers(endBattle);
      var endFloats = [];
      if(bossHp2 - bossFighter.hp > 0) endFloats.push(newFloat(null, 'boss', 'poison', bossHp2 - bossFighter.hp, fighter.name, false, 'Урон в конце раунда'));
      allFloats = allFloats.concat(endFloats);
      bossFighter.stunTurns = 0;
      accountBossDamage();
      if(bossFighter.hp <= 0){
        return res.json(bossWin('Босс в ' + def.name + ' убит в конце раунда!'));
      }
      if(fighter.hp <= 0){
        fighter.hp = 1;
        delete battle.players[a.username];
        setTransitPresence(a.username, 'death', null, null, null, Date.now() + TRAVEL_MS, row.guildKey, row.name || a.username, battle.stateId);
        a.active.hp_current = 1;
        a.active.mana_current = Math.max(0, fighter.mana);
        a.active.lastHPUpdate = Date.now(); a.active.lastMANAUpdate = Date.now();
        appendBattleSystem(battle, (a.active.name || a.username) + ' пал в бою с боссом в ' + def.name + '. Переход 5 минут, потом можно вернуться.');
        appendBossLog(battle, battleLog.log, bossFighter.name);
        battle.floats = allFloats.slice();
        saveUser19(a.username, helpers, a.userData);
        var outDie = buildStateForUser(a.username, helpers, a.active, new Date(), body.spectateStateId);
        outDie.ok = true; outDie.floats = allFloats;
        return res.json(outDie);
      }
      a.active.hp_current = Math.max(0, realHpLeft(fighter));
      a.active.mana_current = Math.max(0, fighter.mana);
      a.active.lastHPUpdate = Date.now(); a.active.lastMANAUpdate = Date.now();
      appendBossLog(battle, battleLog.log, bossFighter.name);
      battle.floats = allFloats.slice();
      saveUser19(a.username, helpers, a.userData);
      var out = buildStateForUser(a.username, helpers, a.active, new Date(), body.spectateStateId);
      out.ok = true; out.floats = allFloats;
      return res.json(out);
    } else {
      // --- PvP 5 на 5: движок battle.js, как 1 на 1 на 11-й. Плоского урона v6 здесь больше нет. ---
      var me = null, mySide = null;
      for(var i=0;i<battle.attackers.length;i++) if(battle.attackers[i].username===a.username){ me = battle.attackers[i]; mySide='attacker'; break; }
      if(!me) for(var j=0;j<battle.defenders.length;j++) if(battle.defenders[j].username===a.username){ me = battle.defenders[j]; mySide='defender'; break; }
      if(!me) return res.json({ ok:false, error:'Вы не в этом бою' });
      if(me.pending) return res.json({ ok:false, error:'Вы ещё в пути: ' + fmtTravelLeft((me.arrivesAt || Date.now()) - Date.now()) });
      if(!me.fighter || me.fighter.hp <= 0) return res.json({ ok:false, error:'Вы мертвы, вернуться нельзя' });
      if(!battle.turn || battle.turn.username!==a.username) return res.json({ ok:false, error:'Сейчас не ваш ход. Ход: ' + (battle.turn ? battle.turn.username : '-') });
      helpers.battleEnsureCd(me.fighter);
      var key = parseSkillKey(body);
      if(body.skip !== true && !key){
        return res.json({ ok:false, error:'Нет такого действия: нужна буква Q, W, E, R или T' });
      }
      var infos = me.skillInfos || null;
      if(!infos){
        infos = helpers.battleGetSkillInfos(me.heroId || '');
        me.skillInfos = infos;
      }
      var enemies = presentRows(mySide==='attacker' ? battle.defenders : battle.attackers);
      var allies = presentRows(mySide==='attacker' ? battle.attackers : battle.defenders);
      function aliveEnemyRows(){
        return enemies.filter(function(p){ return p.fighter && p.fighter.hp > 0; });
      }
      function aliveAllyFighters(){
        return allies.filter(function(p){ return p.fighter && p.fighter.hp > 0; }).map(function(p){ return p.fighter; });
      }
      function orderedEnemyFighters(){
        var alive = aliveEnemyRows();
        var tanks = alive.filter(function(p){ return p.isTank; });
        var rest = alive.filter(function(p){ return !p.isTank; });
        return tanks.concat(rest).map(function(p){ return p.fighter; });
      }
      if(!battleEngine || !battleEngine.executeSkill || !battleEngine.beginFighterTurn){
        return res.json({ ok:false, error:'Нет движка боя' });
      }
      if(me.fighter.stunTurns > 0){
        var stunLog = [];
        var stunEnemies = orderedEnemyFighters();
        battleEngine.beginFighterTurn({ mode:'mass-pvp', player: me.fighter, enemy: stunEnemies[0] || null, allies: aliveAllyFighters(), enemies: stunEnemies, turn: battle.round || 1, log: stunLog, isOver: false }, me.fighter, stunEnemies);
        appendPvpLog(battle, stunLog);
        appendBattleSystem(battle, (me.heroName||a.username) + ' оглушён и пропускает ход.');
        battleEngine.consumeStunSkip(me.fighter);
        markPvpActed(battle, a.username);
        afterPvpAction(battle, helpers, def);
        return res.json(buildStateForUser(a.username, helpers, a.active, new Date(), body.spectateStateId));
      }
      if(body.skip === true){
        return res.json({ ok:false, error:'Пропуск хода только в стане' });
      }
      if(!infos) return res.json({ ok:false, error:'Нет скиллов в движке для героя' });
      var info = key === 'Q' ? null : infos[key];
      var cost = 0;
      if(key !== 'Q'){
        if(!info) return res.json({ ok:false, error:'Нет скилла ' + key + ' в heroes.js' });
        if(info.mana === null) return res.json({ ok:false, error:'Нет маны в heroes.js для ' + info.name });
        if(info.cd === null) return res.json({ ok:false, error:'Нет КД в heroes.js для ' + info.name });
        cost = info.mana;
        if(me.fighter.cd[key] > 0) return res.json({ ok:false, error:'Скилл на перезарядке ' + me.fighter.cd[key] });
        if(me.fighter.mana < cost) return res.json({ ok:false, error:'Нет маны' });
      }
      var aliveEnemies = aliveEnemyRows();
      if(!aliveEnemies.length) return res.json({ ok:false, error:'Врагов не осталось' });
      var aoe = isAoeSkill(info);
      var buff = isBuffSkill(info);
      var isPrisonSkill = (me.fighter && me.fighter.hero === 'necro-f' && key === 'E') || (info && info.name === 'Аметистовая Тюрьма');
      var isEruptionSkill = (me.fighter && me.fighter.hero === 'mage-f' && key === 'E') || (info && info.name === 'Извержение');
      var isMeteorSkill = (me.fighter && me.fighter.hero === 'mage-f' && key === 'R') || (info && info.name === 'Метеор');
      var isDoomsdaySkill = (me.fighter && me.fighter.hero === 'mage-f' && key === 'T') || (info && info.name === 'Судный День');
      var isAvalancheSkill = (me.fighter && me.fighter.hero === 'mage-m' && key === 'R') || (info && info.name === 'Лавина');
      var isAvatarSkill = (me.fighter && me.fighter.hero === 'warrior-m' && key === 'T') || (info && info.name === 'Аватар Империи');
      var isGhostSkill = (me.fighter && me.fighter.hero === 'archer-m' && key === 'R') || (info && info.name === 'Призрачная Стрела');
      var isCallSkill = (me.fighter && me.fighter.hero === 'warrior-f' && key === 'R') || (info && info.name === 'Зов Стаи');
      var isStormSkill = (me.fighter && me.fighter.hero === 'archer-f' && key === 'T') || (info && info.name === 'Буря Стрел');
      if(isPrisonSkill || isEruptionSkill || isMeteorSkill || isDoomsdaySkill || isAvalancheSkill || isAvatarSkill || isCallSkill || isStormSkill){ aoe = true; buff = false; }
      var target = null;
      if(!aoe && !buff){
        var targetName = body.target || body.targetUsername || '';
        if(!targetName) return res.json({ ok:false, error:'Выберите цель' });
        for(var t2=0;t2<enemies.length;t2++) if(enemies[t2].username===targetName){ target = enemies[t2]; break; }
        if(!target) return res.json({ ok:false, error:'Нет такой цели' });
        if(!target.fighter || target.fighter.hp <= 0) return res.json({ ok:false, error:'Цель уже мертва' });
        var aliveTanks = enemies.filter(function(p){ return p.fighter && p.fighter.hp > 0 && p.isTank; });
        if(aliveTanks.length && !target.isTank){
          return res.json({ ok:false, error:'Сначала бей танка' });
        }
      }
      var engineLog = [];
      var manaBefore = me.fighter.mana;
      var primary = target || aliveEnemies[0];
      var beginEnemies = orderedEnemyFighters();
      var aliveBeforeBegin = {};
      for(var bi=0;bi<enemies.length;bi++){
        if(enemies[bi].fighter && enemies[bi].fighter.hp > 0) aliveBeforeBegin[enemies[bi].username] = true;
      }
      battleEngine.beginFighterTurn({ mode:'mass-pvp', player: me.fighter, enemy: beginEnemies[0] || primary.fighter, allies: aliveAllyFighters(), enemies: beginEnemies, turn: battle.round || 1, log: engineLog, isOver: false }, me.fighter, beginEnemies);
      var killedAtBegin = false;
      for(var bj=0;bj<enemies.length;bj++){
        if(aliveBeforeBegin[enemies[bj].username] && (!enemies[bj].fighter || enemies[bj].fighter.hp <= 0)) killedAtBegin = true;
      }
      if(killedAtBegin || me.fighter.hp <= 0){
        // Убийство эффектом начала хода заканчивает ход. Выбранный скилл не кастуется и на другую цель не переходит.
        appendPvpLog(battle, engineLog);
        markPvpActed(battle, a.username);
        afterPvpAction(battle, helpers, def);
        return res.json(buildStateForUser(a.username, helpers, a.active, new Date(), body.spectateStateId));
      }
      aliveEnemies = aliveEnemyRows();
      if(!target) primary = aliveEnemies[0];
      function runEngineSkill(att, defF, enemyFighters){
        var bl = { mode:'mass-pvp', player: att, enemy: defF, allies: aliveAllyFighters(), turn: battle.round || 1, log: engineLog, isOver: false };
        bl.enemies = (enemyFighters && enemyFighters.length) ? enemyFighters : aliveEnemies.map(function(row){ return row.fighter; });
        var r = null;
        try{
          r = battleEngine.executeSkill(bl, att, defF, key, infos);
        }catch(e){ r = { ok:false, error: String(e && e.message || e) }; }
        return r;
      }
      var resSkill = null;
      if(isPrisonSkill || isEruptionSkill || isMeteorSkill || isDoomsdaySkill || isAvalancheSkill || isAvatarSkill || isCallSkill || isStormSkill){
        // Один каст движка по всем живым врагам, без цикла по целям.
        // Зову Стаи список танками вперёд, остальным в порядке команды.
        var castEnemies = isCallSkill ? orderedEnemyFighters() : aliveEnemies.map(function(row){ return row.fighter; });
        resSkill = runEngineSkill(me.fighter, primary.fighter, castEnemies);
      } else if(aoe){
        var targets = aliveEnemies.slice();
        var aoeOk = true;
        for(var ei=0; ei<targets.length; ei++){
          if(!targets[ei].fighter || targets[ei].fighter.hp <= 0) continue;
          me.fighter.cd[key] = 0;
          me.fighter.mana = manaBefore;
          resSkill = runEngineSkill(me.fighter, targets[ei].fighter);
          if(!resSkill || !resSkill.ok){ aoeOk = false; break; }
        }
        if(aoeOk){ me.fighter.mana = Math.max(0, manaBefore - cost); }
        else { me.fighter.mana = manaBefore; }
      } else {
        // Маг-женщине даём список врагов для пассивки Сердце Калдеры,
        // Призрачной Стреле для пронзания до 3 целей.
        var engineEnemies = ((me.fighter && me.fighter.hero === 'mage-f') || isGhostSkill) ? aliveEnemies.map(function(row){ return row.fighter; }) : null;
        resSkill = runEngineSkill(me.fighter, primary.fighter, engineEnemies);
      }
      if(!resSkill || !resSkill.ok){
        appendPvpLog(battle, engineLog);
        var outErr = buildStateForUser(a.username, helpers, a.active, new Date(), body.spectateStateId);
        outErr.ok = false; outErr.error = (resSkill && resSkill.error) || 'Скилл не сработал';
        return res.json(outErr);
      }
      appendPvpLog(battle, engineLog);
      if(buff && isProtectSkill(info)){
        var myShield = me.fighter.shield || 0;
        if(myShield > 0){
          for(var ai=0; ai<allies.length; ai++){
            var al = allies[ai];
            if(al === me) continue;
            if(!al.fighter) continue;
            if((al.fighter.shield || 0) < myShield) al.fighter.shield = myShield;
          }
          appendBattleSystem(battle, (me.heroName||a.username) + ' прикрыл команду щитом.');
        }
      }
      markPvpActed(battle, a.username);
      afterPvpAction(battle, helpers, def);
      return res.json(buildStateForUser(a.username, helpers, a.active, new Date(), body.spectateStateId));
    }
  });

    app.post('/api/page19/use-potion', (req, res) => {
    try{
      var body = req.body || {};
      var a = authUser(body, null, helpers);
      if(a.error) return res.json({ ok:false, error:a.error });
      checkSchedule(helpers, Date.now());
      checkAllCountdowns(helpers);
      var myB = findMyBattle(a.username);
      var myPvpRow = myB && myB.type==='pvp' ? findTeamRow(myB, a.username) : null;
      if(myB && myB.type==='pvp' && myPvpRow && !myPvpRow.row.pending && myB.phase==='fight') return res.json({ ok:false, error:'Зелья только в бою с боссом' });
      var potionId = body.potionId || body.id || body.potion || '';
      if(!potionId || !POTION_DEFS[potionId]) return res.json({ ok:false, error:'Нет такого зелья' });
      var pdef = POTION_DEFS[potionId];
      var inv = Array.isArray(a.active.inventory) ? a.active.inventory : [];
      var idxInInv = -1;
      for(var i=0;i<inv.length;i++){ if(invId(inv[i]) === potionId){ idxInInv = i; break; } }
      if(idxInInv < 0) return res.json({ ok:false, error:'Зелья нет в инвентаре' });
      inv.splice(idxInInv, 1);
      a.active.inventory = inv;
      if(myB && myB.type==='boss' && myB.players && myB.players[a.username] && !myB.players[a.username].pending && myB.players[a.username].fighter){
        var fighter = myB.players[a.username].fighter;
        if(pdef.potionType === 'hp'){ fighter.hp = Math.min(healCapHp(fighter), fighter.hp + pdef.amount); }
        else if(pdef.potionType === 'mana'){ fighter.mana = Math.min(fighter.maxMana, fighter.mana + pdef.amount); }
        a.active.hp_current = Math.max(0, realHpLeft(fighter));
        a.active.mana_current = Math.max(0, fighter.mana);
      } else {
        var calc0 = calcForActive(a.active, helpers, a.username);
        var maxHp0 = calc0.cur.HP;
        var maxMana0 = calc0.cur.MANA;
        var curHp0 = parseInt(a.active.hp_current); if(isNaN(curHp0)) curHp0 = maxHp0;
        var curMana0 = parseInt(a.active.mana_current); if(isNaN(curMana0)) curMana0 = maxMana0;
        if(pdef.potionType === 'hp'){ a.active.hp_current = Math.min(maxHp0, Math.max(1, curHp0) + pdef.amount); }
        else if(pdef.potionType === 'mana'){ a.active.mana_current = Math.min(maxMana0, curMana0 + pdef.amount); }
      }
      a.active.lastHPUpdate = Date.now(); a.active.lastMANAUpdate = Date.now();
      saveUser19(a.username, helpers, a.userData);
      var out = buildStateForUser(a.username, helpers, a.active, new Date(), body.spectateStateId);
      out.ok = true; out.floats = [];
      return res.json(out);
    }catch(e){ return res.json({ ok:false, error:String(e && e.message || e) }); }
  });
app.post('/api/page19/chat', (req, res) => {
    var body = req.body || {};
    var a = authUser(body, null, helpers);
    if(a.error) return res.json({ ok:false, error:a.error });
    var text = String(body.text || body.message || '').trim(); if(!text) return res.json({ ok:false, error:'Пустое сообщение' });
    if(text.length>200) text = text.slice(0,200);
    var entry = { hero_name: (a.active && a.active.name) || a.username, message: text, time: Date.now() };
    var tab = body.tab || 'guildChat';
    if(tab==='globalChat'){ globalChat.push(entry); if(globalChat.length>100) globalChat = globalChat.slice(-100); }
    else { var gk = guildKeyForUser(a.username, helpers); if(!Array.isArray(guildChats[gk])) guildChats[gk]=[]; guildChats[gk].push(entry); if(guildChats[gk].length>100) guildChats[gk]=guildChats[gk].slice(-100); }
    return res.json(buildStateForUser(a.username, helpers, a.active, new Date(), body.spectateStateId));
  });
};
if(typeof module !== 'undefined' && module.exports){ module.exports = registerPage19; module.exports.registerPage19 = registerPage19; }

// Цензура для всего: имя героя, гильдия, чат, P2P. Стандарт RU + ENG.
// Чат — заменяем на ***, имя героя / гильдии — блокируем.
const FORBIDDEN_RU = [
  'хуй','хуя','хуе','хуё','хую','хуем','хуев','хуйло','хуйня','нахуй','похуй','охуй','хуярить',
  'бля','бляд','блять','блядь','блядина',
  'пизд','пизда','пиздец','пиздюк','пиздабол',
  'пидор','пидар','пидр','педик',
  'еба','ёба','ебать','ёбать','ебал','еблан','ебан','ебну','ебт','ёбт','заеб','проеб','отъеб',
  'сука','сук','сучк','сучка',
  'мудак','муд','мудила',
  'дроч','дрочить','дрочка',
  'залуп','залупа',
  'говно','говн','говнюк',
  'срать','срал','срака','сраный','засранец',
  'манда','мандавошка',
  'уебок','уёбок','уеби',
  'шлюх','шлюха','блуд',
  'сперм','конч',
  'наци','фашист','гитлер','гитлер',
  'ниггер','негр'
];
const FORBIDDEN_EN = [
  'fuck','fuk','fucker','fucking','motherfucker',
  'shit','shitty','bullshit',
  'bitch','bitches',
  'whore','whores',
  'dick','dickhead',
  'cock','cocksucker',
  'pussy','pussies',
  'asshole','assholes','arsehole',
  'cunt','cunts',
  'bastard','bastards',
  'nigga','nigger','niggers',
  'fag','faggot','faggots',
  'wank','wanker',
  'porn','porno',
  'nazi','hitler',
  'sex','sexy'
];
const FORBIDDEN_NAME_EXTRA = [
  'admin','админ','administrator','администратор',
  'moderator','модератор','moder','модер',
  'support','саппорт','сапорт','поддержка',
  'voland','воланд',
  'gm','гм','game','игра'
];
function normalizeWord(w){
  let s = String(w || '').toLowerCase();
  // Leet / символы: 0->o, 1->i, 3->з, 4->а, 5->s, @->a, $->s, *->, .->, -->_
  s = s.replace(/0/g,'o').replace(/1/g,'i').replace(/3/g,'з').replace(/4/g,'а').replace(/5/g,'s').replace(/@/g,'a').replace(/\$/g,'s');
  s = s.replace(/[\s\.\-\_\*\+\=\|\/\\\(\)\[\]\{\}<>!?:;,\"'`~^]/g,'');
  // Латиница похожая на кириллицу -> кириллица
  const map = {a:'а', b:'в', e:'е', k:'к', m:'м', h:'н', o:'о', p:'р', c:'с', t:'т', x:'х', y:'у'};
  let out = '';
  for(const ch of s){ out += map[ch] || ch; }
  // Кириллица похожая на латиницу для англ проверки — делаем второй вариант
  return out;
}
function normalizeLatin(w){
  let s = String(w || '').toLowerCase();
  s = s.replace(/0/g,'o').replace(/1/g,'i').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s').replace(/@/g,'a').replace(/\$/g,'s');
  s = s.replace(/[\s\.\-\_\*\+\=\|\/\\\(\)\[\]\{\}<>!?:;,\"'`~^]/g,'');
  const map = {'а':'a','в':'b','е':'e','к':'k','м':'m','н':'h','о':'o','р':'p','с':'c','т':'t','х':'x','у':'y','ё':'e','з':'3'};
  let out = '';
  for(const ch of s){ out += map[ch] || ch; }
  return out;
}
function containsForbidden(text, forName){
  const words = String(text || '').split(/[\s,;:.!?()\[\]{}<>\"'`]+/).filter(Boolean);
  const list = forName ? FORBIDDEN_RU.concat(FORBIDDEN_EN).concat(FORBIDDEN_NAME_EXTRA) : FORBIDDEN_RU.concat(FORBIDDEN_EN);
  for(const w of words){
    const nRu = normalizeWord(w);
    const nEn = normalizeLatin(w);
    for(const f of list){
      const fRu = normalizeWord(f);
      const fEn = normalizeLatin(f);
      if(nRu.includes(fRu) || nEn.includes(fEn)) return true;
      // Проверка без гласных для обхода типа х*й
      if(nRu.length >= 3 && fRu.length >= 3 && nRu.includes(fRu.slice(0,3))) {
        // Не блокируем короткие совпадения вроде 'sex' в 'секс' случайно — только если слово длинное
      }
    }
  }
  // Проверка всей строки без разделителей (на хуй, п*зда)
  const wholeRu = normalizeWord(text);
  const wholeEn = normalizeLatin(text);
  for(const f of list){
    const fRu = normalizeWord(f);
    const fEn = normalizeLatin(f);
    if(fRu.length >= 4 && wholeRu.includes(fRu)) return true;
    if(fEn.length >= 4 && wholeEn.includes(fEn)) return true;
  }
  return false;
}
function censorText(text){
  if(!text) return '';
  // Заменяем каждое слово, где есть запрет, на ***
  const parts = String(text).split(/(\s+)/);
  const list = FORBIDDEN_RU.concat(FORBIDDEN_EN);
  const out = parts.map(function(part){
    if(/^\s+$/.test(part)) return part;
    const clean = part.replace(/[.,!?;:()\[\]{}<>\"'`]+/g, '');
    if(!clean) return part;
    const nRu = normalizeWord(clean);
    const nEn = normalizeLatin(clean);
    for(const f of list){
      const fRu = normalizeWord(f);
      const fEn = normalizeLatin(f);
      if((fRu.length >= 3 && nRu.includes(fRu)) || (fEn.length >= 3 && nEn.includes(fEn))) return '***';
    }
    return part;
  });
  return out.join('');
}
module.exports = { containsForbidden: containsForbidden, censorText: censorText, normalizeWord: normalizeWord };
// Страница 5 на сервере. Только показ скилов, без механик.
// Страница только показывает готовое.
const { getHero } = require('./heroes.js');
const battle = require('./battle.js');
const { VOLAND_ITEMS } = require('./items.js');

function buildPage5(username, userData, active, helpers){
  const heroId = active.hero || active.heroId || '';
  const hero = getHero(heroId);
  if(!hero) return { ok:false, error:'Герой не найден' };
  let guild = null;
  try{ if(helpers.battleGetGuildForUser) guild = helpers.battleGetGuildForUser(username); }catch(e){}
  const heroForCalc = { st: hero.stats };
  const calc = battle.calcStats(active, heroId, heroForCalc, VOLAND_ITEMS, guild);
  const cur = calc.cur || {};
  const profileName = active.name || active.heroName || username || '';
  return {
    ok:true,
    hero:{ img: hero.img, name: String(profileName).toUpperCase(), title: hero.name + ' • ' + hero.role },
    stats:{ HP: cur.HP || 0, DMG: cur.DMG || 0, DEF: cur.DEF || 0 },
    skills: hero.skills || []
  };
}
module.exports = function registerPage5(app, helpers){
  app.get('/api/page5', (req, res) => {
    const username = req.query.user || req.query.username || '';
    if(!username) return res.json({ ok:false, error:'Нет имени' });
    const userData = helpers.battleGetUserData(username);
    if(!userData) return res.json({ ok:false, error:'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if(!active) return res.json({ ok:false, error:'Нет активного сейва' });
    if(!active.hero && !active.heroId) return res.json({ ok:false, error:'Нет героя в сейве' });
    return res.json(buildPage5(username, userData, active, helpers));
  });
};
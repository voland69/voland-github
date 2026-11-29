// Страница 7 на сервере. Только показ врагов, стамины и лимита босса.
// Стамину не снимает, снимает бой на странице 8 при старте.
const battle = require('./battle.js');
const ENEMIES = battle.ENEMIES || {};
const STAMINA_COSTS = battle.STAMINA_COSTS || {};
const STAMINA_REGEN_MS = 90*1000;
const BOSS_DAILY_LIMIT = 10;
const LOC_NAMES = {
  1:{name:'ПУСТЫНЯ', eng:'DESERT', img:'./assets/enemies/bg-desert-dark.jpg'},
  2:{name:'ТЕМНЫЙ ЛЕС', eng:'DARK FOREST', img:'./assets/enemies/bg-dark-forest.webp'},
  3:{name:'ЛЕДЯНЫЕ ЗЕМЛИ', eng:'FROSTLANDS', img:'./assets/enemies/bg-frostlands.webp'},
  4:{name:'БОЛОТО', eng:'SWAMP', img:'./assets/enemies/bg-swamp.webp'},
  5:{name:'ВУЛКАН', eng:'VOLCANO', img:'./assets/enemies/bg-volcano.webp'},
  6:{name:'РУИНЫ', eng:'RUINS', img:'./assets/enemies/bg-ruins.webp'}
};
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
function getStaminaWithRegen(save, maxStam){
  var now = Date.now();
  var cur = save.stamina;
  var last = save.lastStaminaUpdate;
  if(typeof cur!=='number' || typeof last!=='number') return maxStam;
  var elapsed = now - last;
  if(elapsed<0) elapsed=0;
  var regen = Math.floor(elapsed / STAMINA_REGEN_MS);
  if(regen>0) return Math.min(maxStam, cur+regen);
  return cur;
}
module.exports = function registerPage7(app, helpers){
  app.get('/api/page7', (req, res) => {
    const username = req.query.user || req.query.username || '';
    const loc = parseInt(req.query.loc || req.query.location || '1') || 1;
    if(!username) return res.json({ ok:false, error:'Нет имени' });
    const userData = helpers.battleGetUserData(username);
    if(!userData) return res.json({ ok:false, error:'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if(!active) return res.json({ ok:false, error:'Нет активного сейва' });
    if(!active.hero && !active.heroId) return res.json({ ok:false, error:'Нет героя в сейве' });
    const locInfo = LOC_NAMES[loc] || LOC_NAMES[1];
    const list = (ENEMIES[loc] || ENEMIES[1] || []).map(function(e){
      const cost = (STAMINA_COSTS[loc] && STAMINA_COSTS[loc][e.stage]) ? STAMINA_COSTS[loc][e.stage] : loc;
      return { stage:e.stage, name:e.name, eng:e.eng, icon:e.icon, img:e.img, hp:e.hp, def:e.def, dmg:e.dmg, boss:!!e.boss, cost:cost };
    });
    const maxStam = 100;
    const curStam = getStaminaWithRegen(active, maxStam);
    const bossKills = getBossKills(active, loc);
    return res.json({ ok:true, loc:loc, locName:locInfo.name, locEng:locInfo.eng, locImg:locInfo.img, stamina:{cur:curStam, max:maxStam}, boss:{kills:bossKills, limit:BOSS_DAILY_LIMIT, canFight: bossKills < BOSS_DAILY_LIMIT}, enemies:list });
  });
};
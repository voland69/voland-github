// Страница 6 на сервере. Только список локаций, без механик.
// Страница только показывает готовое.
const LOCATIONS = [
  {id:1, name:'ПУСТЫНЯ', eng:'DESERT', icon:'🏜', img:'./assets/enemies/bg-desert-dark.jpg', type:'Жара • Песок', lvl:1, active:true},
  {id:2, name:'ТЕМНЫЙ ЛЕС', eng:'DARK FOREST', icon:'🌲', img:'./assets/enemies/bg-dark-forest.webp', type:'Тень • Яд', lvl:5, active:true},
  {id:3, name:'ЛЕДЯНЫЕ ЗЕМЛИ', eng:'FROSTLANDS', icon:'❄', img:'./assets/enemies/bg-frostlands.webp', type:'Холод • Лед', lvl:10, active:true},
  {id:4, name:'БОЛОТО', eng:'SWAMP', icon:'🐊', img:'./assets/enemies/bg-swamp.webp', type:'Токсин • Вода', lvl:15, active:true},
  {id:5, name:'ВУЛКАН', eng:'VOLCANO', icon:'🌋', img:'./assets/enemies/bg-volcano.webp', type:'Огонь • Лава', lvl:20, active:true},
  {id:6, name:'РУИНЫ', eng:'RUINS', icon:'🏛', img:'./assets/enemies/bg-ruins.webp', type:'Кость • Камень', lvl:25, active:true},
  {id:7, name:'НЕБЕСА', eng:'SKY ISLANDS', icon:'☁', img:'', type:'', lvl:0, active:false},
  {id:8, name:'БЕЗДНА', eng:'ABYSS', icon:'🕳', img:'', type:'', lvl:0, active:false}
];
module.exports = function registerPage6(app, helpers){
  app.get('/api/page6', (req, res) => {
    const username = req.query.user || req.query.username || '';
    if(!username) return res.json({ ok:false, error:'Нет имени' });
    const userData = helpers.battleGetUserData(username);
    if(!userData) return res.json({ ok:false, error:'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if(!active) return res.json({ ok:false, error:'Нет активного сейва' });
    if(!active.hero && !active.heroId) return res.json({ ok:false, error:'Нет героя в сейве' });
    return res.json({ ok:true, locations: LOCATIONS });
  });
};
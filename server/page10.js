// Страница 10 на сервере. Рынок, обмен, P2P между игроками. Страница только показывает готовое.
const fs = require('fs');
const path = require('path');
const MARKET_PRICES = {
  quartz: {buy:50, sell:20},
  wood: {buy:50, sell:20},
  diamond: {buy:50, sell:20},
  water: {buy:50, sell:20},
  stone: {buy:50, sell:20},
  bone: {buy:50, sell:20},
  fang: {buy:100, sell:40},
  essence: {buy:100, sell:40}
};
const POTION_PRICES = {
  'potion-hp-xs':{buy:50,sell:20,desc:'+250 HP'},
  'potion-hp-s':{buy:150,sell:60,desc:'+500 HP'},
  'potion-hp-m':{buy:400,sell:160,desc:'+1000 HP'},
  'potion-hp-l':{buy:1000,sell:400,desc:'100% HP'},
  'potion-hp-xl':{buy:2500,sell:1000,desc:'200% HP 1ч'},
  'potion-mana-xs':{buy:50,sell:20,desc:'+100 MANA'},
  'potion-mana-s':{buy:150,sell:60,desc:'+200 MANA'},
  'potion-mana-m':{buy:400,sell:160,desc:'+400 MANA'},
  'potion-mana-l':{buy:1000,sell:400,desc:'100% MANA'},
  'potion-mana-xl':{buy:2500,sell:1000,desc:'100% MANA +100% HP 1ч'},
  'potion-stam-xs':{buy:50,sell:20,desc:'+10 STAM'},
  'potion-stam-s':{buy:150,sell:60,desc:'+20 STAM'},
  'potion-stam-m':{buy:400,sell:160,desc:'+30 STAM'},
  'potion-stam-l':{buy:1000,sell:400,desc:'100% STAM'},
  'potion-stam-xl':{buy:2500,sell:1000,desc:'100% STAM +1000% реген 1ч'},
};
const RES_ICONS = {
  quartz:'./assets/ui/loot/quartz.webp',
  wood:'./assets/ui/loot/wood.webp',
  diamond:'./assets/ui/loot/diamond.webp',
  water:'./assets/ui/loot/water.webp',
  stone:'./assets/ui/loot/stone.webp',
  bone:'./assets/ui/loot/bone.webp',
  fang:'./assets/ui/loot/fang.webp',
  essence:'./assets/ui/loot/essence.webp'
};
const RES_NAMES = {quartz:'КВАРЦ', wood:'ДЕРЕВО', diamond:'АЛМАЗ', water:'ВОДА', stone:'КАМЕНЬ', bone:'КОСТЬ', fang:'КЛЫК', essence:'ЭССЕНЦИЯ'};
function potionIcon(id){
  const pid = String(id).replace('potion-','');
  return './assets/ui/potions/' + pid + '.webp';
}
function itemName(id){
  if(RES_NAMES[id]) return RES_NAMES[id];
  if(POTION_PRICES[id]) return String(id).toUpperCase();
  return String(id||'').toUpperCase();
}
function itemIcon(id){
  if(RES_ICONS[id]) return RES_ICONS[id];
  if(POTION_PRICES[id]) return potionIcon(id);
  return './assets/ui/loot/quartz.webp';
}
function itemType(id){
  if(MARKET_PRICES[id]) return 'res';
  if(POTION_PRICES[id]) return 'potion';
  return 'res';
}
function getExchangeRate(fromId, toId){
  if(fromId===toId) return 1;
  const base = ['quartz','wood','diamond','water','stone','bone'];
  const rare = ['fang','essence'];
  const isBaseFrom = base.includes(fromId);
  const isBaseTo = base.includes(toId);
  const isRareFrom = rare.includes(fromId);
  const isRareTo = rare.includes(toId);
  if(isBaseFrom && isBaseTo) return 2;
  if(isRareFrom && isRareTo) return 1;
  if(isBaseFrom && isRareTo) return 4;
  if(isRareFrom && isBaseTo) return 0.25;
  return 2;
}
function invCount(inv, id){
  let c = 0;
  for(const e of (inv||[])){
    const eid = (typeof e==='string') ? e : (e.id || e.itemId || '');
    if(eid===id) c++;
  }
  return c;
}
function p2pFile(){
  return path.join(__dirname, '..', 'data', 'p2p.json');
}
function historyFile(){
  return path.join(__dirname, '..', 'data', 'p2p_history.json');
}
function loadP2P(){
  try{
    const p = p2pFile();
    if(!fs.existsSync(p)) return [];
    const raw = fs.readFileSync(p, 'utf8');
    if(!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  }catch(e){ return []; }
}
function saveP2P(list){
  try{ fs.writeFileSync(p2pFile(), JSON.stringify(list, null, 2)); }catch(e){}
}
function loadHistory(){
  try{
    const p = historyFile();
    if(!fs.existsSync(p)) return [];
    const raw = fs.readFileSync(p, 'utf8');
    if(!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  }catch(e){ return []; }
}
function saveHistory(list){
  try{ fs.writeFileSync(historyFile(), JSON.stringify(list, null, 2)); }catch(e){}
}
function heroNameFor(username, helpers){
  try{
    const ud = helpers.battleGetUserData(username);
    if(!ud) return username;
    const active = helpers.battleGetActiveSave(ud);
    if(!active) return username;
    return active.name || username;
  }catch(e){ return username; }
}
function enrichLot(lot, helpers){
  const out = Object.assign({}, lot);
  if(!out.type) out.type = itemType(out.resId);
  out.name = itemName(out.resId);
  out.icon = itemIcon(out.resId);
  if(!out.sellerName) out.sellerName = heroNameFor(out.seller, helpers);
  delete out.sellerHero;
  delete out.buyerHero;
  return out;
}
function buildPage10(active, guild, username, helpers){
  const disc = guild ? 10 : 0;
  const gold = parseInt(active.gold||0)||0;
  const res = active.resources || {};
  const inv = active.inventory || [];
  const items = [];
  Object.keys(MARKET_PRICES).forEach(function(id){
    const baseBuy = MARKET_PRICES[id].buy;
    const buy = Math.round(baseBuy * (1 - disc/100));
    items.push({id:id, type:'res', name:RES_NAMES[id]||id.toUpperCase(), icon:RES_ICONS[id], buy:buy, baseBuy:baseBuy, sell:MARKET_PRICES[id].sell, have:parseInt(res[id]||0)||0, desc:'РЕСУРС', price:buy});
  });
  Object.keys(POTION_PRICES).forEach(function(id){
    const baseBuy = POTION_PRICES[id].buy;
    const buy = Math.round(baseBuy * (1 - disc/100));
    items.push({id:id, type:'potion', name:id.toUpperCase(), icon:potionIcon(id), buy:buy, baseBuy:baseBuy, sell:POTION_PRICES[id].sell, have:invCount(inv, id), desc:POTION_PRICES[id].desc, price:buy});
  });
  const resList = Object.keys(MARKET_PRICES).map(function(id){ return {id:id, type:'res', name:RES_NAMES[id]||id, icon:RES_ICONS[id], amount:parseInt(res[id]||0)||0, buy:Math.round(MARKET_PRICES[id].buy*(1-disc/100)), baseBuy:MARKET_PRICES[id].buy, sell:MARKET_PRICES[id].sell}; });
  const potionsInBag = Object.keys(POTION_PRICES).map(function(id){
    const have = invCount(inv, id);
    return {id:id, type:'potion', name:id.toUpperCase(), icon:potionIcon(id), amount:have, buy:Math.round(POTION_PRICES[id].buy*(1-disc/100)), baseBuy:POTION_PRICES[id].buy, sell:POTION_PRICES[id].sell, desc:POTION_PRICES[id].desc};
  }).filter(function(x){ return x.amount > 0; });
  const bagList = resList.concat(potionsInBag);
  const p2pOptions = items.map(function(it){ return {id:it.id, type:it.type, name:it.name, icon:it.icon, have:it.have, desc:it.desc}; });
  let totalRes = 0; for(const k in res) totalRes += parseInt(res[k]||0)||0;
  let totalPotions = 0; potionsInBag.forEach(function(x){ totalPotions += x.amount; });
  const all = loadP2P();
  const myListings = all.filter(function(l){ return l.seller === username; }).map(function(l){ return enrichLot(l, helpers); });
  const otherListings = all.filter(function(l){ return l.seller !== username; }).map(function(l){ return enrichLot(l, helpers); });
  const histAll = loadHistory();
  const myHistory = histAll.filter(function(h){ return h.seller===username || h.buyer===username; }).slice(-10).reverse();
  const myHistEnriched = myHistory.map(function(h){
    const out = Object.assign({}, h);
    out.name = itemName(h.resId);
    out.icon = itemIcon(h.resId);
    out.type = h.type || itemType(h.resId);
    return out;
  });
  return {gold:gold, totalRes:totalRes, totalPotions:totalPotions, discount:disc, items:items, resList:resList, bagList:bagList, potionsInBag:potionsInBag, p2pOptions:p2pOptions, listings:myListings, otherListings:otherListings, history:myHistEnriched};
}
module.exports = function registerPage10(app, helpers){
  app.get('/api/page10', (req, res) => {
    const username = req.query.user || req.query.username || '';
    if(!username) return res.json({ ok:false, error:'Нет имени' });
    if(!helpers.checkToken(username, req.query.token)) return res.json({ ok:false, error:'Нет доступа' });
    const userData = helpers.battleGetUserData(username);
    if(!userData) return res.json({ ok:false, error:'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if(!active) return res.json({ ok:false, error:'Нет активного сейва' });
    if(!active.hero && !active.heroId) return res.json({ ok:false, error:'Нет героя в сейве' });
    const guild = helpers.battleGetGuildForUser ? helpers.battleGetGuildForUser(username) : null;
    return res.json({ ok:true, ...buildPage10(active, guild, username, helpers) });
  });
  app.post('/api/page10/buy', (req, res) => {
    const body = req.body || {};
    const username = body.username || '';
    if(!username) return res.json({ ok:false, error:'Нет имени' });
    if(!helpers.checkToken(username, body.token)) return res.json({ ok:false, error:'Нет доступа' });
    const userData = helpers.battleGetUserData(username);
    if(!userData) return res.json({ ok:false, error:'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if(!active) return res.json({ ok:false, error:'Нет активного сейва' });
    const guild = helpers.battleGetGuildForUser ? helpers.battleGetGuildForUser(username) : null;
    const disc = guild ? 10 : 0;
    const id = String(body.id||'');
    const qty = Math.max(1, Math.min(999, parseInt(body.qty||1)||1));
    const gold = parseInt(active.gold||0)||0;
    if(MARKET_PRICES[id]){
      const unit = Math.round(MARKET_PRICES[id].buy * (1 - disc/100));
      const price = unit * qty;
      if(gold < price) return res.json({ ok:false, error:'Недостаточно GOLD: ' + gold + '/' + price });
      if(!active.resources) active.resources = {};
      active.resources[id] = (parseInt(active.resources[id]||0)||0) + qty;
      active.gold = gold - price;
    } else if(POTION_PRICES[id]){
      const unit = Math.round(POTION_PRICES[id].buy * (1 - disc/100));
      const price = unit * qty;
      if(gold < price) return res.json({ ok:false, error:'Недостаточно золота' });
      if(!active.inventory) active.inventory = [];
      for(let i=0;i<qty;i++) active.inventory.push({id:id});
      active.gold = gold - price;
    } else {
      return res.json({ ok:false, error:'Нет такого товара' });
    }
    helpers.battleSaveUserData(username, userData);
    return res.json({ ok:true, ...buildPage10(active, guild, username, helpers) });
  });
  app.post('/api/page10/sell', (req, res) => {
    const body = req.body || {};
    const username = body.username || '';
    if(!username) return res.json({ ok:false, error:'Нет имени' });
    if(!helpers.checkToken(username, body.token)) return res.json({ ok:false, error:'Нет доступа' });
    const userData = helpers.battleGetUserData(username);
    if(!userData) return res.json({ ok:false, error:'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if(!active) return res.json({ ok:false, error:'Нет активного сейва' });
    const guild = helpers.battleGetGuildForUser ? helpers.battleGetGuildForUser(username) : null;
    const id = String(body.id||'');
    const qty = Math.max(1, Math.min(999, parseInt(body.qty||1)||1));
    const gold = parseInt(active.gold||0)||0;
    if(MARKET_PRICES[id]){
      const have = parseInt((active.resources||{})[id]||0)||0;
      if(have < qty) return res.json({ ok:false, error:'Недостаточно ' + (RES_NAMES[id]||id) });
      const price = MARKET_PRICES[id].sell * qty;
      active.resources[id] = have - qty;
      active.gold = gold + price;
    } else if(POTION_PRICES[id]){
      const have = invCount(active.inventory||[], id);
      if(have < qty) return res.json({ ok:false, error:'Недостаточно банок' });
      const price = POTION_PRICES[id].sell * qty;
      let toRemove = qty;
      const next = [];
      for(const e of (active.inventory||[])){
        const eid = (typeof e==='string') ? e : (e.id || e.itemId || '');
        if(eid===id && toRemove>0){ toRemove--; continue; }
        next.push(e);
      }
      active.inventory = next;
      active.gold = gold + price;
    } else {
      return res.json({ ok:false, error:'Нет такого товара' });
    }
    helpers.battleSaveUserData(username, userData);
    return res.json({ ok:true, ...buildPage10(active, guild, username, helpers) });
  });
  app.post('/api/page10/exchange', (req, res) => {
    const body = req.body || {};
    const username = body.username || '';
    if(!username) return res.json({ ok:false, error:'Нет имени' });
    if(!helpers.checkToken(username, body.token)) return res.json({ ok:false, error:'Нет доступа' });
    const userData = helpers.battleGetUserData(username);
    if(!userData) return res.json({ ok:false, error:'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if(!active) return res.json({ ok:false, error:'Нет активного сейва' });
    const guild = helpers.battleGetGuildForUser ? helpers.battleGetGuildForUser(username) : null;
    const fromId = String(body.fromId||'');
    const toId = String(body.toId||'');
    const amount = parseInt(body.amount||1)||1;
    if(fromId===toId) return res.json({ ok:false, error:'Выбери разные ресурсы' });
    if(!MARKET_PRICES[fromId] || !MARKET_PRICES[toId]) return res.json({ ok:false, error:'Нет такого ресурса' });
    if(!active.resources) active.resources = {};
    const have = parseInt(active.resources[fromId]||0)||0;
    if(have < amount) return res.json({ ok:false, error:'Недостаточно ' + (RES_NAMES[fromId]||fromId) + ': ' + have + '/' + amount });
    const rate = getExchangeRate(fromId, toId);
    const receive = rate >= 1 ? Math.floor(amount / rate) : Math.floor(amount * (1 / rate));
    if(receive < 1) return res.json({ ok:false, error:'Слишком мало для обмена, увеличь количество' });
    active.resources[fromId] = have - amount;
    active.resources[toId] = (parseInt(active.resources[toId]||0)||0) + receive;
    helpers.battleSaveUserData(username, userData);
    return res.json({ ok:true, ...buildPage10(active, guild, username, helpers), exchanged:{from:fromId, amount:amount, to:toId, receive:receive} });
  });
  app.post('/api/page10/p2p/create', (req, res) => {
    const body = req.body || {};
    const username = body.username || '';
    if(!username) return res.json({ ok:false, error:'Нет имени' });
    if(!helpers.checkToken(username, body.token)) return res.json({ ok:false, error:'Нет доступа' });
    const userData = helpers.battleGetUserData(username);
    if(!userData) return res.json({ ok:false, error:'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if(!active) return res.json({ ok:false, error:'Нет активного сейва' });
    const guild = helpers.battleGetGuildForUser ? helpers.battleGetGuildForUser(username) : null;
    const resId = String(body.resId||'');
    const amount = Math.max(1, parseInt(body.amount||1)||1);
    const pricePer = Math.max(1, parseInt(body.pricePer||1)||1);
    if(!MARKET_PRICES[resId] && !POTION_PRICES[resId]) return res.json({ ok:false, error:'Нет такого товара' });
    const type = itemType(resId);
    if(type==='res'){
      if(!active.resources) active.resources = {};
      const have = parseInt(active.resources[resId]||0)||0;
      if(have < amount) return res.json({ ok:false, error:'Недостаточно ' + (RES_NAMES[resId]||resId) + ': ' + have + '/' + amount });
      active.resources[resId] = have - amount;
    } else {
      const have = invCount(active.inventory||[], resId);
      if(have < amount) return res.json({ ok:false, error:'Недостаточно зелий: ' + have + '/' + amount });
      let toRemove = amount;
      const next = [];
      for(const e of (active.inventory||[])){
        const eid = (typeof e==='string') ? e : (e.id || e.itemId || '');
        if(eid===resId && toRemove>0){ toRemove--; continue; }
        next.push(e);
      }
      active.inventory = next;
    }
    helpers.battleSaveUserData(username, userData);
    const list = loadP2P();
    const sellerName = heroNameFor(username, helpers);
    const lot = {id:'p2p_' + Date.now() + '_' + Math.floor(Math.random()*1000), seller:username, sellerName:sellerName, resId:resId, type:type, name:itemName(resId), icon:itemIcon(resId), amount:amount, pricePer:pricePer, ts:Date.now()};
    list.push(lot);
    saveP2P(list);
    return res.json({ ok:true, ...buildPage10(active, guild, username, helpers) });
  });
  app.post('/api/page10/p2p/remove', (req, res) => {
    const body = req.body || {};
    const username = body.username || '';
    if(!username) return res.json({ ok:false, error:'Нет имени' });
    if(!helpers.checkToken(username, body.token)) return res.json({ ok:false, error:'Нет доступа' });
    const userData = helpers.battleGetUserData(username);
    if(!userData) return res.json({ ok:false, error:'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if(!active) return res.json({ ok:false, error:'Нет активного сейва' });
    const guild = helpers.battleGetGuildForUser ? helpers.battleGetGuildForUser(username) : null;
    const lotId = String(body.lotId || body.idx || '');
    const list = loadP2P();
    const idx = list.findIndex(function(l){ return String(l.id)===lotId || String(list.indexOf(l))===lotId; });
    if(idx < 0) return res.json({ ok:false, error:'Нет такого лота' });
    const lot = list[idx];
    if(lot.seller !== username) return res.json({ ok:false, error:'Это не твой лот' });
    const type = lot.type || itemType(lot.resId);
    if(type==='res'){
      if(!active.resources) active.resources = {};
      active.resources[lot.resId] = (parseInt(active.resources[lot.resId]||0)||0) + parseInt(lot.amount||0);
    } else {
      if(!active.inventory) active.inventory = [];
      for(let i=0;i<parseInt(lot.amount||0);i++) active.inventory.push({id:lot.resId});
    }
    helpers.battleSaveUserData(username, userData);
    list.splice(idx, 1);
    saveP2P(list);
    return res.json({ ok:true, ...buildPage10(active, guild, username, helpers) });
  });
  app.post('/api/page10/p2p/buy', (req, res) => {
    const body = req.body || {};
    const username = body.username || '';
    if(!username) return res.json({ ok:false, error:'Нет имени' });
    if(!helpers.checkToken(username, body.token)) return res.json({ ok:false, error:'Нет доступа' });
    const userData = helpers.battleGetUserData(username);
    if(!userData) return res.json({ ok:false, error:'Нет сейва' });
    const active = helpers.battleGetActiveSave(userData);
    if(!active) return res.json({ ok:false, error:'Нет активного сейва' });
    const guild = helpers.battleGetGuildForUser ? helpers.battleGetGuildForUser(username) : null;
    const lotId = String(body.lotId || '');
    const list = loadP2P();
    const idx = list.findIndex(function(l){ return String(l.id)===lotId; });
    if(idx < 0) return res.json({ ok:false, error:'Лот уже куплен или снят' });
    const lot = list[idx];
    if(lot.seller === username) return res.json({ ok:false, error:'Свой лот купить нельзя' });
    const total = parseInt(lot.amount||0) * parseInt(lot.pricePer||0);
    const gold = parseInt(active.gold||0)||0;
    if(gold < total) return res.json({ ok:false, error:'Недостаточно GOLD: ' + gold + '/' + total });
    const type = lot.type || itemType(lot.resId);
    active.gold = gold - total;
    if(type==='res'){
      if(!active.resources) active.resources = {};
      active.resources[lot.resId] = (parseInt(active.resources[lot.resId]||0)||0) + parseInt(lot.amount||0);
    } else {
      if(!active.inventory) active.inventory = [];
      for(let i=0;i<parseInt(lot.amount||0);i++) active.inventory.push({id:lot.resId});
    }
    helpers.battleSaveUserData(username, userData);
    try{
      const sellerData = helpers.battleGetUserData(lot.seller);
      if(sellerData){
        const sellerActive = helpers.battleGetActiveSave(sellerData);
        if(sellerActive){
          sellerActive.gold = (parseInt(sellerActive.gold||0)||0) + total;
          helpers.battleSaveUserData(lot.seller, sellerData);
        }
      }
    }catch(e){}
    try{
      const buyerName = heroNameFor(username, helpers);
      const sellerName = lot.sellerName || heroNameFor(lot.seller, helpers);
      const hist = loadHistory();
      hist.push({seller:lot.seller, sellerName:sellerName, buyer:username, buyerName:buyerName, resId:lot.resId, type:type, amount:parseInt(lot.amount||0), pricePer:parseInt(lot.pricePer||0), total:total, ts:Date.now()});
      if(hist.length>200) hist.splice(0, hist.length-200);
      saveHistory(hist);
    }catch(e){}
    list.splice(idx, 1);
    saveP2P(list);
    return res.json({ ok:true, ...buildPage10(active, guild, username, helpers) });
  });
};
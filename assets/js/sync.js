// VOLAND SYNC - 100% ONLINE, сервер - источник правды
function volandCollectProgress(){
  var out = {};
  try{
    for(var i=0;i<localStorage.length;i++){
      var k = localStorage.key(i);
      if(!k) continue;
      if(k.indexOf('voland_v1_') !== 0) continue;
      if(k === 'voland_v1_token' || k === 'voland_v1_username') continue;
      out[k] = localStorage.getItem(k);
    }
  }catch(e){}
  return out;
}
function volandRestoreProgress(data){
  try{
    if(!data) return;
    var toDelete = [];
    for(var i=0;i<localStorage.length;i++){
      var k = localStorage.key(i);
      if(k && k.indexOf('voland_v1_') === 0 && k !== 'voland_v1_token' && k !== 'voland_v1_username') toDelete.push(k);
    }
    for(var j=0;j<toDelete.length;j++) localStorage.removeItem(toDelete[j]);
    for(var k2 in data){
      if(k2 === 'voland_v1_token' || k2 === 'voland_v1_username') continue;
      localStorage.setItem(k2, data[k2]);
    }
  }catch(e){}
}
var _volandSyncTimer = null;
function volandPushProgress(){
  try{
    var token = localStorage.getItem('voland_v1_token');
    if(!token) return;
    var data = volandCollectProgress();
    fetch('/api/save', {method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+token}, body: JSON.stringify({data: data})}).catch(function(){});
  }catch(e){}
}
function volandPushProgressDebounced(){
  if(_volandSyncTimer) clearTimeout(_volandSyncTimer);
  _volandSyncTimer = setTimeout(volandPushProgress, 800);
}
async function volandPullProgress(){
  try{
    var token = localStorage.getItem('voland_v1_token');
    if(!token) return false;
    var r = await fetch('/api/load', {headers:{'Authorization':'Bearer '+token}});
    var d = await r.json();
    if(!r.ok) return false;
    if(!d.data){
      volandPushProgress();
      return false;
    }
    // не перезагружаем бесконечно: если локальный кеш уже равен серверу - ничего не меняем
    try{
      var cur = JSON.stringify(volandCollectProgress());
      var srv = JSON.stringify(d.data);
      if(cur === srv) return false;
    }catch(e){}
    volandRestoreProgress(d.data);
    return true;
  }catch(e){ return false; }
}
function volandRequireAuth(){
  try{
    var token = localStorage.getItem('voland_v1_token');
    if(!token){
      var path = window.location.pathname || '';
      if(path.indexOf('index.html') !== -1 || path === '/' || path.endsWith('/')) return false;
      window.location.href = './index.html';
      return false;
    }
    return true;
  }catch(e){ return false; }
}
(function(){
  try{
    var _orig = window.volandSaveSaves;
    if(_orig && !window.__volandSyncHooked){
      window.__volandSyncHooked = true;
      window.volandSaveSaves = function(saves){ _orig(saves); volandPushProgressDebounced(); };
    }
  }catch(e){}
})();

import {buildings,resourceIcons,weapons} from '../data/economy.js';
import {Motion} from './rendering/motion.js';
import {Scene} from './rendering/scene.js';
import {addIcon,addPortrait,disasterIcons,interfaceIcons,terrainIcons} from './ui/icons.js';
import {species,races,animals,resources,tech,eras,disasters,traits} from '../data/content.js?v=20261205-war';
import {TERRAIN,SPEEDS,CHUNK} from '../data/terrain.js?v=20261205-war';import {Camera,line} from './rendering/camera.js?v=20261205-war';import {Renderer} from './rendering/renderer.js?v=20261205-war';import {EN} from './ui/locales.js?v=20261205-war';import {put,get} from './storage/saves.js?v=20261205-war';
const $=id=>document.getElementById(id),canvas=$('map'),camera=new Camera(),renderer=new Renderer(canvas,camera),worker=new Worker(new URL('./workers/simulation.js?v=20261205-war',import.meta.url),{type:'module'});const send=m=>worker.postMessage(m);let lang='zh',speed=0,lastSpeed=1,clock={year:1,month:1,day:1,season:0},tile=null,tool='terrain',id=3,shape='circle',radius=5,drag=null,last=null,worldName='新世界',request=0,toastTimer,saveBusy=false,ready=false;const pending=new Map(),keys=new Set(),motion=new Motion(),scene=new Scene();let unitInfo=new Map(),activeTab='terrain',spawnCount=10,inspectPoint=null;const tr=(zh,en)=>lang==='zh'?zh:en;const zhText=new Map([...document.querySelectorAll('[data-i]')].map(e=>[e,e.textContent]));
function toast(zh,en=zh){const dialog=document.querySelector('dialog[open]');if(dialog){let msg=dialog.querySelector('.dialog-message');if(!msg){msg=document.createElement('p');msg.className='dialog-message';msg.setAttribute('role','status');dialog.querySelector('.dialog-body').append(msg);}msg.textContent=tr(zh,en);}$('toast').textContent=tr(zh,en);$('toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').style.display='none',3500);}
function event(zh,en){const e=document.createElement('div');e.className='event';e.dataset.zh=zh;e.dataset.en=en;e.textContent=tr(zh,en);$('events').prepend(e);while($('events').children.length>8)$('events').lastChild.remove();}
function status(){ $('worldName').textContent=worldName;$('date').textContent=tr(`${clock.year}年 ${clock.month}月 ${clock.day}日`,`Y${clock.year} · M${clock.month} · D${clock.day}`);$('season').textContent=(lang==='zh'?['春季','夏季','秋季','冬季']:['Spring','Summer','Autumn','Winter'])[clock.season];document.querySelectorAll('[data-speed]').forEach(b=>b.classList.toggle('active',+b.dataset.speed===speed));}
function inspectAt(p){inspectPoint=p;send({type:'inspect',...p});}
function inspect(){if(!tile)return;const t=TERRAIN[tile.terrain];$('tileName').textContent=t[lang];$('tileColor').style.background=t.color;$('tilePos').textContent=`${tile.x}, ${tile.y}`;$('tileHeight').textContent=`${tile.elevation} m`;$('tileWalk').textContent=tile.walk?tr('可通行','Passable'):tr('不可通行','Blocked');
 const list=$('tileResources');list.replaceChildren();
 for(const [key,amount] of Object.entries(tile.resources??{})){
  const entry=el('span',`${resourceName(key)} · ${amount}`,list);
  addIcon(entry,resourceIcons[key]?.[1]??'◆');
 }
}
function palette(){ $('palette').replaceChildren();for(const t of TERRAIN){const b=document.createElement('button');b.className='tile';b.dataset.terrain=t.id;b.setAttribute('aria-label',t[lang]);const s=document.createElement('span');s.className='sample';s.style.background=t.color;s.textContent=terrainIcons[t.id];s.setAttribute('aria-hidden','true');const n=document.createElement('span');n.textContent=t[lang];b.append(s,n);b.onclick=()=>{id=t.id;tool='terrain';refreshTools();};$('palette').append(b);}refreshTools();}
function refreshTools(){document.querySelectorAll('[data-terrain]').forEach(b=>b.classList.toggle('active',tool==='terrain'&&+b.dataset.terrain===id));for(const t of ['raise','lower','river','select'])$(t).classList.toggle('active',tool===t);for(const s of ['circle','square'])$(s).classList.toggle('active',shape===s);$('brushValue').value=radius;$('brush').value=radius;renderer.brush={radius:tool==='select'||tool==='life'&&lifeTool.action==='resource'?1:radius,shape};renderer.dirty=true;}
function translate(){for(const [e,zh] of zhText){
  e.textContent=lang==='zh'?zh:EN[e.dataset.i]||zh;
  const icon=interfaceIcons[e.dataset.i];
  if(icon&&e.matches('button'))addIcon(e,icon);
 }
 for(const [id,zh,en] of [['follow','追蹤','Follow'],['territory','領土','Territory'],['historyButton','歷史','History']]){
  $(id).textContent=tr(zh,en);addIcon($(id),interfaceIcons[id]);
 }document.documentElement.lang=lang==='zh'?'zh-Hant':'en';$('lang').textContent=lang==='zh'?'EN':'中文';for(const e of $('events').children)e.textContent=e.dataset[lang];if(activeTab==='terrain')palette();
 else if(!['climate','diplomacy'].includes(activeTab))showTools(activeTab);
 for(const name of $('raceChecks').querySelectorAll('[data-race]'))name.textContent=label(species[+name.dataset.race]);
 status();inspect();if(ready)updateLife();}
let protocolOK=false;worker.onmessage=({data:m})=>{switch(m.type){case 'protocol':protocolOK=m.version==='20261205-war';if(m.version!=='20261205-war')toast('模擬引擎版本不符，請重新部署完整專案','Worker version mismatch');break;case 'world':if(!protocolOK){ready=false;toast('模擬引擎版本不符，請重新部署完整專案','Worker version mismatch');break;}life={units:[],nations:[],cities:[],history:[],stats:[],hazards:[]};selected=null;followId=null;ready=true;worldName=m.name;tile=null;$('tilePos').textContent=$('tileHeight').textContent=$('tileWalk').textContent='—';motion.clear();scene.clear();unitInfo.clear();$('tileResources').replaceChildren();renderer.reset(m.size,m.terrain,m.resources);$('mapSize').textContent=`${m.size} × ${m.size}`;$('events').replaceChildren();event('世界已就緒','World ready');inspectAt({x:0,y:0});break;case 'motion':motion.update(m,performance.now());renderer.dirty=true;break;case 'patch':m.patches.forEach(p=>renderer.patch(p));if(inspectPoint&&m.patches.some(p=>inspectPoint.x>=p.x&&inspectPoint.x<p.x+CHUNK&&inspectPoint.y>=p.y&&inspectPoint.y<p.y+CHUNK))inspectAt(inspectPoint);break;case 'spawned':toast(`已生成 ${m.count} / ${m.requested} 隻`,`Spawned ${m.count} of ${m.requested}`);break;case 'preview':drawPreview(m);break;case 'status':if(m.life){life=m.life;lifeTick=m.tick;updateLife();}speed=m.speed;clock=m.clock;status();$('effective').textContent=speed?`${speed}× / ${(m.effective??speed).toFixed(1)}×`:'II';$('undo').disabled=speed!==0;break;case 'inspect':if(m.tile&&m.tile.x===inspectPoint?.x&&m.tile.y===inspectPoint?.y){tile=m.tile;inspect();}break;case 'save':pending.get(m.request)?.(m.save);pending.delete(m.request);break;case 'error':toast(m.message);break;}};worker.onerror=e=>toast('模擬引擎錯誤','Simulation engine error');
function setSpeed(s){if(s)lastSpeed=s;send({type:'speed',speed:s});}document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>setSpeed(+b.dataset.speed));$('lang').onclick=()=>{lang=lang==='zh'?'en':'zh';translate();};$('new').onclick=()=>$('newDialog').showModal();$('newForm').onsubmit=e=>{e.preventDefault();send({type:'new',size:+$('size').value,name:$('name').value,mode:$('generation').value,opts:options()});$('newDialog').close();};$('saves').onclick=()=>$('saveDialog').showModal();document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());$('fit').onclick=()=>{camera.fit(renderer.w,renderer.h);renderer.dirty=true;};$('undo').onclick=()=>send({type:'undo'});for(const t of ['raise','lower','river','select'])$(t).onclick=()=>{tool=t;refreshTools();};for(const s of ['circle','square'])$(s).onclick=()=>{shape=s;refreshTools();};$('brush').oninput=e=>{radius=+e.target.value;refreshTools();};for(const side of ['Left','Right'])$('hide'+side).onclick=()=>{const b=$(side.toLowerCase());b.classList.toggle('collapsed');$('hide'+side).textContent=b.classList.contains('collapsed')?'+':'−';};
function pos(e){const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}function valid(p){return p.x>=0&&p.y>=0&&p.x<camera.size&&p.y<camera.size;}function paint(p){if(!valid(p)){last=null;return;}const points=last?line(last,p).slice(1):[p];last=p;if(points.length)send({type:'paint',points,brush:{radius,shape,tool,id}});inspectAt(p);}
canvas.oncontextmenu=e=>{e.preventDefault();tool='select';refreshTools();};canvas.onpointerdown=e=>{if(!ready||![0,1].includes(e.button))return;e.preventDefault();canvas.setPointerCapture(e.pointerId);const p=pos(e);if(e.button===1){drag='pan';last=p;return;}const t=camera.tile(p.x,p.y);if(!valid(t))return;if(tool==='life'){send({type:'life',...lifeTool,...t,radius,count:spawnCount});if(lifeTool.action==='resource')inspectAt(t);return;}if(tool==='select'){inspectAt(t);selectLife(t,p);return;}drag='paint';last=null;send({type:'begin'});paint(t);};canvas.onpointermove=e=>{const p=pos(e),t=camera.tile(p.x,p.y);renderer.hover=t;$('coords').textContent=valid(t)?`X ${t.x} · Y ${t.y}`:'—';if(drag==='pan'){camera.pan(p.x-last.x,p.y-last.y);last=p;}else if(drag==='paint')paint(t);renderer.dirty=true;};function release(){if(drag==='paint')send({type:'end'});drag=null;last=null;}canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release;canvas.onpointerleave=()=>{renderer.hover=null;renderer.dirty=true;};canvas.addEventListener('wheel',e=>{e.preventDefault();const p=pos(e);camera.zoom(p.x,p.y,Math.exp(-e.deltaY*.0015));renderer.dirty=true;},{passive:false});
window.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select')||document.querySelector('dialog[open]'))return;const k=e.key.toLowerCase();if(['w','a','s','d'].includes(k)){keys.add(k);e.preventDefault();}if(e.repeat)return;if(k===' '){e.preventDefault();setSpeed(speed?0:lastSpeed);}if(k==='escape'){tool='select';refreshTools();}if(k==='['||k===']'){radius=Math.max(1,Math.min(64,radius+(k==='['?-1:1)));refreshTools();}if(k==='+'||k==='=')setSpeed(SPEEDS[Math.min(4,SPEEDS.indexOf(speed)+1)]);if(k==='-')setSpeed(SPEEDS[Math.max(0,SPEEDS.indexOf(speed)-1)]);if(e.ctrlKey&&k==='z'){e.preventDefault();send({type:'undo'});}if(e.ctrlKey&&k==='s'){e.preventDefault();saveLocal();}if(k==='tab'&&e.target===document.body){e.preventDefault();document.body.classList.toggle('hide-ui');}});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{keys.clear();release();});document.addEventListener('visibilitychange',()=>{if(document.hidden)setSpeed(0);});
renderer.resize();camera.fit(renderer.w,renderer.h);new ResizeObserver(()=>{renderer.resize();if(!ready)camera.fit(renderer.w,renderer.h);}).observe(canvas);let previous=performance.now(),frames=0,slow=0;function frame(now){const dt=Math.min(50,now-previous);previous=now;if(keys.size){camera.pan(((keys.has('a')?1:0)-(keys.has('d')?1:0))*dt*.45,((keys.has('w')?1:0)-(keys.has('s')?1:0))*dt*.45);renderer.dirty=true;}if(followId){const u=motion.units.get(followId);if(u){const p=motion.displayPosition(u,now);camera.x=renderer.w/2-(p.x+.5)*camera.scale;camera.y=renderer.h/2-(p.y+.5)*camera.scale;renderer.dirty=true;}else followId=null;}if(motion.units.size&&speed||motion.deaths.length)renderer.dirty=true;
 if(renderer.dirty){renderer.draw();scene.draw(renderer,life,motion,now,territory,lang,selected,unitInfo);renderer.drawHover();}$('zoom').textContent=`${Math.round(camera.scale*100)}%`;if(dt>30)slow++;frames++;if(frames>=120){if(slow>80&&renderer.quality>0.5){renderer.quality=.5;renderer.resize();}frames=slow=0;}requestAnimationFrame(frame);}requestAnimationFrame(frame);
function snapshot(){return new Promise((resolve,reject)=>{const n=++request;pending.set(n,resolve);send({type:'save',request:n});setTimeout(()=>{if(pending.delete(n))reject(Error('Snapshot timeout'));},15000);});}async function saveLocal(slot=$('slot').value){if(saveBusy||!ready)return;saveBusy=true;try{await put(slot,await snapshot());toast('存檔完成','Saved');}catch(e){toast('存檔失敗：'+e.message,'Save failed: '+e.message);}finally{saveBusy=false;}}$('saveLocal').onclick=()=>saveLocal();$('loadLocal').onclick=async()=>{try{const r=await get($('slot').value);if(!r){toast('此欄位沒有存檔','Empty slot');return;}if(confirm(tr('確定載入並替換目前世界？','Replace current world?'))){send({type:'load',save:r.save});$('saveDialog').close();}}catch(e){toast(e.message);}};$('export').onclick=async()=>{try{const s=await snapshot(),url=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='world-v1-preview.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(e){toast(e.message);}};$('import').onclick=()=>$('file').click();$('file').onchange=async()=>{const f=$('file').files[0];if(!f)return;try{if(f.size>128*1024*1024)throw Error('File too large');const s=JSON.parse(await f.text());if(confirm(tr('確定匯入並替換目前世界？','Replace current world?'))){send({type:'load',save:s});$('saveDialog').close();}}catch(e){toast(e.message);}finally{$('file').value='';}};setInterval(()=>saveLocal('auto'),300000);
let life={units:[],nations:[],cities:[],history:[],stats:[],hazards:[]},lifeTool={},selected=null,followId=null,territory=false,lifeTick=0;
const label=o=>o[lang]||o.zh;const pair=s=>s.split('|')[lang==='zh'?0:1];
const resourceName=key=>tr(resourceIcons[key]?.[0]??key,key.charAt(0).toUpperCase()+key.slice(1));
const nationName=n=>tr(n.name,n.nameEn??n.name);
const cityName=c=>tr(c.name,c.nameEn??c.name);
const activities={
 march:['行軍','Marching','⚑'],pursue:['追擊','Pursuing','➜'],retreat:['撤離','Retreating','↶'],
 explore:['探索','Exploring','🧭'],travel:['前往工作區','Heading to work','➜'],attack:['攻擊','Attacking','⚔️'],
 king:['君主','Monarch','♛'],gather:['採集者','Gatherer','🧺'],mine:['礦工','Miner','⛏️'],
 soldier:['士兵','Soldier','🛡️'],wood:['伐木','Logging','🪓'],food:['採集食物','Gathering food','🥕'],water:['取水','Fetching water','💧'],
};

function options(){return {seed:$('seed').value,land:+$('land').value,islands:+$('islands').value,rich:+$('rich').value,initial:+$('initial').value,mode:$('worldMode').value,natural:$('natural').checked,cap:+$('cap').value,species:[...$('raceChecks').querySelectorAll('input:checked')].map(e=>+e.value)};}
for(const r of races){let l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.value=r.id;i.checked=r.id<4;l.append(i);addPortrait(l,r.id);const name=el('span',label(r),l);name.dataset.race=r.id;$('raceChecks').append(l);}
$('previewBtn').onclick=()=>send({type:'preview',size:+$('size').value,name:$('name').value,mode:$('generation').value,opts:options()});
function drawPreview(m){const c=$('previewMap'),g=c.getContext('2d'),w=c.width;for(let y=0;y<w;y++)for(let x=0;x<w;x++){g.fillStyle=TERRAIN[m.terrain[Math.floor(y*m.size/w)*m.size+Math.floor(x*m.size/w)]].color;g.fillRect(x,y,1,1);}}
function el(tag,text,parent){let e=document.createElement(tag);e.textContent=text;parent.append(e);return e;}
function selectBox(parent,items){let s=el('select','',parent);for(const [v,t] of items){let o=el('option',t,s);o.value=v;}return s;}
function btn(parent,t,fn,icon){const b=el('button',t,parent);b.onclick=fn;if(icon)addIcon(b,icon);return b;}
function dialog(title){$('lifeTitle').textContent=title;$('lifeBody').replaceChildren();$('lifeDialog').showModal();return $('lifeBody');}
function choose(action,id,s){lifeTool={action,id,s,key:action==='resource'?id:undefined};tool='life';
 for(const button of $('palette').querySelectorAll('button'))button.classList.toggle('active',button===document.activeElement);
 refreshTools();toast('已選擇工具，點擊地圖使用','Tool selected; click the map');}
function showTools(tab){
 $('palette').replaceChildren();const p=$('palette');
 if(tab==='terrain'){palette();return;}
 if(tab==='species'||tab==='animals'){
  const count=el('label','',p);count.className='spawn-setting';
  el('span',tr('生成數量','Spawn count'),count);
  const input=el('input','',count);input.id='spawnCount';input.type='number';input.min=1;input.max=1000;input.value=spawnCount;
  input.onchange=()=>{spawnCount=Math.min(1000,Math.max(1,Math.trunc(+input.value)||1));input.value=spawnCount;};
  for(const r of tab==='species'?races:animals){
   const b=btn(p,label(r),()=>choose('spawn',null,r.id));b.className='tile';
   b.classList.toggle('active',tool==='life'&&lifeTool.s===r.id);
   addPortrait(b,r.id);
  }
  return;
 }
 if(tab==='resources'){
  for(const key of resources){
   const b=btn(p,resourceName(key),()=>choose('resource',key),resourceIcons[key][1]);b.className='tile';
   b.classList.toggle('active',tool==='life'&&lifeTool.key===key);
  }
  return;
 }
 if(tab==='disasters'){
  for(let i=0;i<disasters.length;i++){
   const b=btn(p,pair(disasters[i]),()=>choose('hazard',i),disasterIcons[i]);b.className='tile';
   b.classList.toggle('active',tool==='life'&&lifeTool.action==='hazard'&&lifeTool.id===i);
  }
  return;
 }
 if(tab==='powers'){for(const [id,t] of [['heal','治療 / Heal'],['bless','祝福 / Bless'],['curse','詛咒 / Curse'],['kill','消除 / Remove']])btn(p,t,()=>choose('power',id),{heal:'✚',bless:'✦',curse:'☾',kill:'✕'}[id]);let n=selectBox(p,life.nations.map(n=>[n.id,'⚑ '+nationName(n)])),t=selectBox(p,tech.map(t=>[t.id,'⚙ '+label(t)])),e=selectBox(p,eras.map((s,i)=>[i,'◴ '+pair(s)]));btn(p,'解鎖 / Unlock',()=>send({type:'life',action:'tech',n:+n.value,id:t.value}));btn(p,'升級時代 / Era',()=>send({type:'life',action:'tech',n:+n.value,era:+e.value}));return;}if(tab==='climate'){let p=dialog('世界設定 / World settings'),m=selectBox(p,[['normal','正常 / Normal'],['peace','和平 / Peace'],['chaos','混亂 / Chaos']]);m.value=life.opts?.mode||'normal';let c=el('input','',p);c.type='checkbox';c.checked=life.opts?.natural??true;el('span','自然災害 / Natural disasters',p);let cap=el('input','',p);cap.type='number';cap.value=life.opts?.cap||2000;btn(p,'套用 / Apply',()=>{send({type:'life',action:'settings',mode:m.value,natural:c.checked,cap:+cap.value});$('lifeDialog').close();});return;}if(tab==='diplomacy'){let p=dialog('外交 / Diplomacy'),mode=selectBox(p,[['nation','國家 / Nations'],['race','種族 / Species']]),a=selectBox(p,[]),b=selectBox(p,[]);function fill(){for(const s of [a,b]){s.replaceChildren();for(const n of mode.value==='race'?races:life.nations){let o=el('option',n.name?'⚑ '+nationName(n):'♟ '+label(n),s);o.value=n.id;}}if(b.options.length>1)b.selectedIndex=1;}mode.onchange=fill;fill();for(const [state,t] of [['war','開戰 / War'],['peace','和平或解除同盟 / Peace'],['ally','同盟 / Alliance']])btn(p,t,()=>send({type:'life',action:'diplomacy',a:+a.value,b:+b.value,state,byRace:mode.value==='race'}));}}
for(const b of document.querySelectorAll('.tool-tabs button[data-i]'))if(b.id!=='undo')b.onclick=()=>{document.querySelectorAll('.tool-tabs button').forEach(x=>x.classList.remove('active'));b.classList.add('active');activeTab=b.dataset.i;tool=activeTab==='terrain'?'terrain':'select';refreshTools();showTools(activeTab);};
let kingdomSignature='';
function renderKingdoms(){
 const roster=$('kingdomRoster');
 roster.hidden=!life.nations.length;
 $('creationHelp').hidden=!roster.hidden;
 const signature=JSON.stringify([lang,...life.nations.map(n=>[n.id,n.pop,n.subjects,n.king])]);
 if(signature===kingdomSignature)return;
 kingdomSignature=signature;
 roster.querySelector('h2').textContent=tr('王國','Kingdoms');
 const list=$('kingdomList');list.replaceChildren();
 for(const n of life.nations){
  const entry=btn(list,nationName(n),()=>{
   const city=life.cities.find(c=>c.n===n.id);
   if(!city)return;
   const scale=Math.max(6,camera.scale);
   camera.scale=scale;camera.x=renderer.w/2-(city.x+.5)*scale;camera.y=renderer.h/2-(city.y+.5)*scale;
   followId=null;selected={city:city.id};tool='select';refreshTools();
   inspectAt({x:city.x,y:city.y});details();
  },'⚑');
  entry.style.setProperty('--nation-color',n.color);
  el('small',String(n.pop+n.subjects),entry);
 }
}
function updateLife(){
 unitInfo=new Map(life.units.map(u=>[u.id,u]));
 renderKingdoms();
 $('popCount').textContent=life.units.length;$('nationCount').textContent=life.nations.length;
 renderer.dirty=true;$('events').replaceChildren();
 for(const h of [...life.history].reverse().slice(0,8))el('div',`${Math.floor(h.day/360)+1} · ${h[lang]}`,$('events')).className='event';
 if(selected)details();
}
function selectLife(tile,point){
 const now=performance.now(),scale=camera.scale;
 let unit,best=Infinity;
 for(const u of motion.units.values()){
  const p=motion.displayPosition(u,now),x=camera.x+(p.x+.5)*scale,y=camera.y+(p.y+.43)*scale;
  const d=Math.hypot(point.x-x,point.y-y);
  if(d<best&&d<Math.max(9,scale*.72)){best=d;unit=u;}
 }
 const city=life.cities.find(c=>(c.x===tile.x&&c.y===tile.y)||
  c.sites?.some(s=>s.x===tile.x&&s.y===tile.y)||(c.project?.x===tile.x&&c.project?.y===tile.y));
 const building=city?.sites?.find(s=>s.x===tile.x&&s.y===tile.y)?.type??(city?.project?.x===tile.x&&city.project.y===tile.y?city.project.type:'hall');
 selected=city?{city:city.id,building}:unit?{unit:unit.id}:null;
 renderer.dirty=true;details();
}
function details(){
 const p=$('lifeDetail');p.replaceChildren();if(!selected)return;
 const u=unitInfo.get(selected.unit),c=life.cities.find(c=>c.id===selected.city),n=life.nations.find(n=>n.id===(u?.n||c?.n));
 if(u){
  addPortrait(el('h3',`${label(species[u.s])} #${u.id}`,p),u.s);
  el('p',`HP ${Math.round(u.hp)}/${u.maxHp} · Lv ${u.level} · ${Math.floor(u.age/360)}${tr('歲','y')}`,p);
  el('p',`${tr('食物','Food')} ${Math.round(u.food)} · ${tr('水分','Water')} ${Math.round(u.water)} · ${tr('體力','Energy')} ${Math.round(u.energy)}`,p);
  for(const id of [u.job,u.combatUntil>lifeTick?'attack':u.action]){
   const entry=activities[id]??[resourceName(id),resourceName(id),resourceIcons[id]?.[1]??'⚙'];
   addIcon(el('p',tr(entry[0],entry[1]),p),entry[2]);
  }
  if(u.combatTarget){
   const target=unitInfo.get(u.combatTarget);
   const targetName=target?`${label(species[target.s])} #${target.id}`:`#${u.combatTarget}`;
   addIcon(el('p',tr(`交戰目標：${targetName}`,`Combat target: ${targetName}`),p),'🎯');
  }
  if(u.traits.length)el('p',u.traits.map(i=>label(traits[i])).join(' · '),p);
  if(u.equip.length)addIcon(el('p',u.equip.map(id=>weapons[id]?label(weapons[id]):id).join(' · '),p),'⚔️');
 }
 if(c){
  const site=buildings[selected.building??'hall'];
  addIcon(el('h3',site?label(site):cityName(c),p),site?.icon??'🏛️');
  el('p',cityName(c),p);
  if(c.siege)addIcon(el('p',tr(`圍城中 · 守方尚有 ${c.siege.remaining} 名居民`,`Under siege · ${c.siege.remaining} defending residents left`),p),'⚔️');
  el('p',`${tr('住宅','Houses')} ${c.houses} · ${tr('幸福度','Happiness')} ${Math.round(c.happy)} · ${tr('忠誠度','Loyalty')} ${Math.round(c.loyalty)}`,p);
  for(const type of c.buildings)if(buildings[type])addIcon(el('p',label(buildings[type]),p),buildings[type].icon);
  if(c.project&&buildings[c.project.type]){
   const item=buildings[c.project.type],progress=tr(`建造中：${item.zh}（${c.project.left} 天）`,`Building ${item.en} · ${c.project.left} days`);
   addIcon(el('p',progress,p),'🔨');
  }
 }
 if(n){
  const title=el('h3',nationName(n),p);title.style.color=n.color;addIcon(title,'⚑');
  el('p',`${pair(eras[n.era])} · ♛ #${n.king} · ${n.pop} + ${n.subjects} ${tr('名附庸','subjects')}`,p);
  el('p',`${tr('軍隊','Army')} ${n.army.length} · ${tr('科技','Tech')} ${n.tech.length} · ${tr('魔法','Spells')} ${n.magic.length}`,p);
  btn(p,tr('國庫與城市','Treasury & cities'),()=>{
   const d=dialog(nationName(n)),stock=el('div','',d);stock.className='stock-grid';
   const entries=Object.entries(n.stock).filter(([,amount])=>amount>0);
   for(const [key,value] of entries)addIcon(el('p',`${resourceName(key)} · ${Math.floor(value)}`,stock),resourceIcons[key]?.[1]??'◆');
   if(!entries.length)el('p',tr('庫存為空','Treasury empty'),stock);
   if(n.tech.length)addIcon(el('p',n.tech.map(id=>tech.find(t=>t.id===id)).filter(Boolean).map(label).join(' · '),d),'⚙');
   for(const city of life.cities.filter(c=>c.n===n.id))addIcon(el('p',`${cityName(city)} · ${city.houses} ${tr('棟住宅','houses')}`,d),'🏘️');
  },'▣');
 }
}
$('follow').onclick=()=>{followId=followId?null:selected?.unit||null;};$('territory').onclick=()=>{territory=!territory;$('territory').classList.toggle('active',territory);$('territory').setAttribute('aria-pressed',territory);renderer.dirty=true;};$('historyButton').onclick=()=>{let p=dialog('歷史及人口 / History & population');let c=el('canvas','',p);c.width=320;c.height=140;let g=c.getContext('2d'),max=Math.max(1,...life.stats.map(s=>s.pop));g.strokeStyle='#8ed8ab';g.beginPath();life.stats.forEach((s,i)=>{let x=i*319/Math.max(1,life.stats.length-1),y=139-s.pop/max*130;i?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();for(const n of [...life.nations].sort((a,b)=>b.pop-a.pop))el('p',`${nationName(n)} · ${n.pop}`,p);for(const h of [...life.history].reverse())el('p',`${h.day}: ${h[lang]}`,p);};
translate();

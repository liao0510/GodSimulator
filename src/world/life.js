import {resolveProjectiles,updateCombat} from './combat.js';
import {explore} from './travel.js';
import {buildings, visibleResources} from '../../data/economy.js';
import {available, capacity, craftWeapon, developCity, movementTicks, placeStarterHomes, planWork, resourceLayer, resourcePatch, supportsCity, validStep} from './economy.js';
import {World} from './world.js?v=20261205-war';import {TERRAIN} from '../../data/terrain.js?v=20261205-war';import {species,races,traits,tech,spells,resources} from '../../data/content.js?v=20261205-war';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));const dist=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));const stock=()=>Object.fromEntries(resources.map(k=>[k,0]));
export class LifeWorld extends World{
 constructor(size=256,name='新世界',opts={}){super(size,name);this.opts={seed:'world',mode:'normal',natural:true,cap:2000,land:45,islands:4,rich:100,...opts};this.rng=2166136261;for(const c of String(this.opts.seed))this.rng=Math.imul(this.rng^c.charCodeAt(0),16777619)>>>0;this.units=[];this.nations=[];this.cities=[];this.history=[];this.stats=[];this.hazards=[];this.nextCombatEvent=1;this.projectiles=[];this.combatEffects=[];this.relations={};this.next=1;this.nodes={};this.placedResources={};this.kingdomNumbers=Array(races.length).fill(0);this.climate=[];this.lastDay=0;}
 rand(){this.rng=(Math.imul(1664525,this.rng)+1013904223)>>>0;return this.rng/4294967296;}
 log(zh,en=zh){this.history.push({day:Math.floor(this.tick/20),zh,en});if(this.history.length>2000)this.history.shift();}
 generate(){const n=this.size,centers=Array.from({length:clamp(+this.opts.islands||4,1,16)},()=>[.12+.76*this.rand(),.12+.76*this.rand()]);const phase=this.rand()*20;const scores=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let d=Infinity;for(const [a,b] of centers)d=Math.min(d,Math.hypot(x/n-a,y/n-b));scores[y*n+x]=d+.024*Math.sin(x*.13+phase)*Math.cos(y*.11)+.012*Math.sin(x*.37+y*.2); }const sorted=scores.slice().sort(),cut=sorted[Math.floor((scores.length-1)*clamp(+this.opts.land,5,90)/100)];for(let i=0;i<scores.length;i++){const x=i%n,y=i/n|0,h=cut-scores[i],r=this.rand();let t=h<-.025?0:h<0?1:h<.006?2:h>.17&&r>.35?5:y<n*.13?7:y>n*.72&&r>.35?6:r<.38?4:r<.40?9:3;if(t===3&&Math.abs(x/n-.5+.08*Math.sin(y*.05))<.006)t=8;this.terrain[i]=t;this.elevation[i]=TERRAIN[t].elevation;this.walk[i]=TERRAIN[t].walk;}this.revision++;}
 pass(u,x,y){let i=this.index(x,y);if(i<0)return false;let t=this.terrain[i],s=species[u.s];if(u.s===10&&u.energy>8||s.diet==='fly')return true;if(u.s===5||s.diet==='water'||u.vehicle==='ship')return [0,1,8,2].includes(t);return !!this.walk[i]||t===2||(u.s===2||u.s===7)&&t===5;}
 spawn(s,x,y,count=1,radius=1){if(!species[s]||this.index(x,y)<0)return 0;let done=0;for(let k=0;k<Math.min(1000,count)&&this.units.length<this.opts.cap;k++){let a=x,b=y;for(let j=0;j<40;j++){a=x+Math.round((this.rand()-.5)*(radius-1));b=y+Math.round((this.rand()-.5)*(radius-1));if(this.pass({s,energy:0},a,b))break;}if(!this.pass({s,energy:0},a,b))continue;let q=species[s],ts=[];for(let j=0,m=Math.floor(this.rand()*6);j<m;j++){let v=this.rand(),tier=[.5,.8,.95,.99,.999,1].findIndex(t=>v<t),pool=traits.filter(t=>t.tier===tier&&!ts.includes(t.id)&&!(t.id<4&&ts.includes(t.id^1)));if(pool.length)ts.push(pool[Math.floor(this.rand()*pool.length)].id);}this.units.push({id:this.next++,s,x:a,y:b,hp:q.hp,maxHp:q.hp,age:18*360,food:100,water:100,energy:100,happy:80,level:1,xp:0,skill:0,traits:ts,n:0,c:0,job:'gather',action:'explore',birth:0,equip:[],effect:0});done++;}return done;}
 airborne(u){return u.s===10&&u.energy>8||species[u.s].diet==='fly';}
 move(u,target){
  const dx=target?Math.sign(target.x-u.x):Math.floor(this.rand()*3)-1;
  const dy=target?Math.sign(target.y-u.y):Math.floor(this.rand()*3)-1;
  const choices=[[dx,dy],[dx,0],[0,dy]];
  if(target)choices.push([1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]);
  for(const [a,b] of choices){
   if((!a&&!b)||!validStep(this,u,u.x,u.y,a,b))continue;
   if(target&&dist({x:u.x+a,y:u.y+b},target)>dist(u,target))continue;
   return this.advance(u,u.x+a,u.y+b);
  }
  return false;
 }
 advance(u,x,y){
  if(u.s===10){
   const walk=this.walk[this.index(x,y)];
   if(!walk&&u.energy<25)return false;
   u.energy=clamp(u.energy-(walk?1:4),0,100);
  }
  u.x=x;u.y=y;
  return true;
 }
 take(i,key,amount){
  const before=available(this,i,key),taken=Math.min(amount,before);
  if(!taken)return 0;
  this.nodes[i+':'+key]=before-taken;
  if(before===taken&&visibleResources.includes(key))this.mark(i);
  return taken;
 }
 inspect(x,y){
  const tile=super.inspect(x,y);
  if(!tile)return tile;
  const i=this.index(x,y);
  tile.resources=Object.fromEntries(resources.map(key=>[key,available(this,i,key)]).filter(([,amount])=>amount>0));
  return tile;
 }
 patches(){return super.patches().map(p=>({...p,resources:resourcePatch(this,p)}));}
 resourceLayer(){return resourceLayer(this);}
 found(group){
  const u=group[0],number=++this.kingdomNumbers[u.s],id=this.next++;
  const n={id,s:u.s,number,name:`${species[u.s].zh}王國 ${number}`,nameEn:`${species[u.s].en} Kingdom ${number}`,color:`hsl(${id*137.508%360},72%,63%)`,king:0,stock:stock(),tech:[],research:{},magic:[],mp:0,era:0,army:[],born:this.tick};
  const c={id:this.next++,n:n.id,s:u.s,x:u.x,y:u.y,name:`城 ${n.id}`,nameEn:`City ${n.id}`,houses:2,buildings:['hall'],sites:[],happy:80,loyalty:100};
  this.nations.push(n);this.cities.push(c);placeStarterHomes(this,c);
  for(const member of group){member.n=n.id;member.c=c.id;delete member.work;}
  this.king(n);
  this.log(`${n.name} 建立`,`${n.nameEn} founded`);
  return n;
 }
 king(n){let a=this.units.filter(u=>u.n===n.id&&u.s===n.s&&u.hp>0).sort((a,b)=>(b.level+species[b.s].int+b.skill+Number(b.traits.includes(11))*20)-(a.level+species[a.s].int+a.skill+Number(a.traits.includes(11))*20)||a.id-b.id);if(!a.some(u=>u.id===n.king)){n.king=a[0]?.id||0;if(n.king)this.log(`${n.name} 新君主 #${n.king}`,`New monarch #${n.king}`);}}
 relation(a,b){return this.relations[[a,b].sort((x,y)=>x-y).join(':')]||'peace';}
 diplomacy(a,b,state,byRace=false){if(a===b||!['peace','war','ally'].includes(state))return;for(const x of this.nations.filter(n=>byRace?n.s===a:n.id===a))for(const y of this.nations.filter(n=>byRace?n.s===b:n.id===b)){if(x===y)continue;this.relations[[x.id,y.id].sort((a,b)=>a-b).join(':')]=state;this.log(`${x.name} / ${y.name}: ${state}`);}}
 unlock(n,id){let t=tech.find(t=>t.id===id);if(!t||t.field==='dragon'&&n.s!==10||n.tech.includes(id))return;for(const p of t.pre)this.unlock(n,p);n.tech.push(id);this.log(`${n.name}：${t.zh}`,`${n.name}: ${t.en}`);this.era(n);}
 era(n){for(let i=1;i<=6;i++)if(tech.filter(t=>t.era===i&&t.field!=='dragon').every(t=>n.tech.includes(t.id)))n.era=Math.max(n.era,i);}
 command(m){if(m.action==='spawn')return this.spawn(m.s,m.x,m.y,m.count,m.radius);if(m.action==='diplomacy')return this.diplomacy(m.a,m.b,m.state,m.byRace);if(m.action==='tech'){let n=this.nations.find(n=>n.id===m.n);if(n){if(m.id)this.unlock(n,m.id);else for(const t of tech.filter(t=>t.era<=m.era))this.unlock(n,t.id);}return;}if(m.action==='resource'){const i=this.index(m.x,m.y);
  if(i<0||!resources.includes(m.key))return;
  if(this.terrain[i]===0)throw Error('資源需要陸地或淺水 / Place resources on land or in shallow water');
  this.nodes[i+':'+m.key]=500;
  if(visibleResources.includes(m.key))this.placedResources[i]=m.key;
  this.mark(i);return;}if(m.action==='hazard'){if(this.index(m.x,m.y)>=0)this.hazards.push({id:m.id,x:m.x,y:m.y,r:clamp(m.radius||5,1,64),left:15});return;}if(m.action==='power'){for(const u of this.units.filter(u=>dist(u,m)<=m.radius/2)){if(m.id==='heal')u.hp=u.maxHp;if(m.id==='kill')u.hp=0;if(m.id==='bless')u.effect=1;if(m.id==='curse')u.effect=-1;}this.cleanup();return;}if(m.action==='settings'){this.opts.natural=!!m.natural;this.opts.mode=m.mode;this.opts.cap=clamp(+m.cap||2000,100,20000);return;}throw Error("Unknown life action: "+m.action);}
 cleanup(){
  this.combatEffects=this.combatEffects.filter(e=>this.tick-e.start<=20);
  this.units=this.units.filter(u=>u.hp>0);
  for(const n of this.nations)this.king(n);
  const living=this.nations.filter(n=>n.king||this.cities.some(c=>c.n===n.id)&&
   this.nations.some(other=>this.relation(n.id,other.id)==='war'&&other.king));
  const ids=new Set(living.map(n=>n.id));
  for(const n of this.nations)if(!ids.has(n.id))this.log(`${n.name} 滅亡`,`${n.nameEn??n.name} fell`);
  for(const u of this.units)if(u.n&&!ids.has(u.n)){u.n=0;u.c=0;}
  this.cities=this.cities.filter(c=>ids.has(c.n));
  if(living.length!==this.nations.length){
   for(const key of Object.keys(this.relations)){
    const [a,b]=key.split(':').map(Number);
    if(!ids.has(a)||!ids.has(b))delete this.relations[key];
   }
  }
  this.nations=living;
 }
 step(count=1){
  if(!this.speed)return;
  for(let j=0;j<count;j++){
   this.tick++;
   resolveProjectiles(this);
   if(this.tick%movementTicks===0){
    const busy=updateCombat(this);
    const cities=new Map(this.cities.map(c=>[c.id,c]));
    for(const u of this.units){
     if(u.hp<=0||busy.has(u.id))continue;
     const c=cities.get(u.c);
     delete u.combatTarget;
     const onLand=this.walk[this.index(u.x,u.y)];
     if(u.s===10&&u.energy<30&&onLand){u.energy=Math.min(100,u.energy+10);continue;}
     if(u.combatUntil>this.tick||u.workUntil>this.tick)continue;
     if(u.work){
      const p=u.work.route.at(-1);
      if(!p)continue;
      if(u.work.revision!==this.navRevision||!validStep(this,u,u.x,u.y,p.x-u.x,p.y-u.y)||!this.advance(u,p.x,p.y))delete u.work;
      else u.work.route.pop();
      continue;
     }
     if(u.s<11)explore(this,u,c);
     else this.move(u,null);
    }
    if(this.units.some(u=>u.hp<=0))this.cleanup();
   }
   if(this.tick%20===0)this.day();
  }
 }
 day(){const day=this.tick/20,season=Math.floor(day%360/90);this.lastDay=day;const groups=new Map();for(const u of this.units){let key=`${u.s}:${u.x>>4}:${u.y>>4}`;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(u);}if(day%10===0){for(const g of groups.values()){let free=g.filter(u=>u.s<11&&!u.n&&u.hp>0&&u.age>=18*360);
 const site=free.find(u=>supportsCity(this,u,u.x,u.y)&&available(this,this.index(u.x,u.y),'food')>0
  &&!this.cities.some(c=>dist(c,u)<5));
 if(site&&free.length>=5)this.found([site,...free.filter(u=>u!==site)]);}this.climate=[];for(let y=0;y<this.size;y+=32)for(let x=0;x<this.size;x+=32){let i=this.index(x+16,y+16),temp=25+Math.sin(season*Math.PI/2)*10-this.elevation[i]*.0065-Math.abs(y/this.size-.5)*20,old=this.climatePrevious?.[this.climate.length],water=clamp((old?.water??60)+this.rand()*12-6,0,100);this.climate.push({x,y,temp,water,rain:water>65,snow:temp<0});}this.climatePrevious=this.climate;for(const id in this.nodes){let [i,k]=id.split(':');if(['food','water','wood'].includes(k)){
 const max=capacity(this,+i,k),before=this.nodes[id];
 if(before<max){this.nodes[id]=Math.min(max,before+Math.max(2,Math.round(max*.12)));if(!before&&k==='wood')this.mark(+i);}
 }}}
 const map=new Map(this.nations.map(n=>[n.id,n]));for(const u of [...this.units]){if(u.hp<=0)continue;let s=species[u.s],n=map.get(u.n),c=this.cities.find(c=>c.id===u.c),i=this.index(u.x,u.y),t=this.terrain[i];u.age++;u.food-=u.s===8?.1:u.s===10?2.5:1;u.water-=1;if(u.s>=11&&['pred','omn'].includes(s.diet)){
 let prey=this.units.find(a=>a.id!==u.id&&a.s>=11&&species[a.s].diet==='herb'&&a.hp>0&&dist(a,u)<=1);
 if(prey){prey.hp-=s.str;u.food=Math.min(100,u.food+8);u.combatUntil=this.tick+7;u.combatDirection=Math.sign(prey.x-u.x);}
 }
 if(n&&!['soldier','king'].includes(u.job)&&!['march','pursue','attack','retreat'].includes(u.action)){
  if(!u.work||u.work.revision!==this.navRevision||available(this,this.index(u.work.x,u.work.y),u.work.key)===0){
   u.work=planWork(this,u,n,c);
  }
  if(u.work&&u.x===u.work.x&&u.y===u.work.y){
   const key=u.work.key,bonus=(key==='food'&&c?.buildings.includes('farm')||key==='wood'&&c?.buildings.includes('lumberyard')
    ||(!['food','water','wood'].includes(key)&&c?.buildings.includes('quarry'))?2:0);
   const amount=this.take(i,key,4+bonus);
   n.stock[key]+=amount;u.xp+=amount*.2;u.skill+=amount*.01;u.action=key;
   if(amount)u.workUntil=this.tick+5;
   delete u.work;
  }else u.action=u.work?'travel':'explore';
 }
 if(u.food<85){let v=n?Math.min(n.stock.food,5):this.take(i,'food',5);if(n)n.stock.food-=v;if(!v)v=this.take(i,'food',3);u.food+=v;}if(u.water<85){let v=n?Math.min(n.stock.water,5):this.take(i,'water',5);if(n)n.stock.water-=v;if(!v)v=this.take(i,'water',3);u.water+=v;}u.food=clamp(u.food,0,100);u.water=clamp(u.water,0,100);let cl=this.climate[(u.y>>5)*(this.size>>5)+(u.x>>5)],temp=cl?.temp??20;let harm=(u.food<=0||u.water<=0?2:0)+(temp<0&&!u.traits.includes(4)&&u.s!==7?1:0)+(temp>38&&!u.traits.includes(5)&&![4,9,10].includes(u.s)?1:0);u.hp=clamp(u.hp-harm+(harm?0:.15)+u.effect*.2,0,u.maxHp);if(s.life&&u.age>s.life*360&&!u.traits.includes(13))u.hp=0;u.happy=clamp(u.happy+(harm?-2:.1)+u.effect*.1,0,100);u.level=1+Math.floor(Math.sqrt(u.xp/10));if(day%30===0&&!c?.siege&&u.hp>0&&u.food>75&&u.water>75&&u.happy>60&&u.age>=18*360&&this.rand()<(u.s===10?.025:.12)&&(!c||this.units.filter(a=>a.c===c.id).length<c.houses*8)&&this.units.length<this.opts.cap){let before=this.units.length;if(this.spawn(u.s,u.x,u.y,1,3)){let baby=this.units[before];baby.age=0;baby.n=u.n;baby.c=u.c;u.food-=15;u.water-=10;}}}
 for(const n of this.nations){let pop=this.units.filter(u=>u.n===n.id),cities=this.cities.filter(c=>c.n===n.id);for(let i=0;i<pop.length;i++){
 let u=pop[i];
 if(day%10===0||u.id===n.king){
  const job=u.id===n.king?'king':i%6===1?'wood':i%6===2?'mine':
   i%6===3?'water':i%6===5&&(n.stock.food>=pop.length||this.nations.some(other=>this.relation(n.id,other.id)==='war'))?'soldier':'gather';
  if(u.job!==job){u.job=job;delete u.work;}
 }
 if(day%5===0)craftWeapon(u,n,cities.find(c=>c.id===u.c));
 }for(const c of cities){
 let members=pop.filter(u=>u.c===c.id);
 developCity(this,n,c,members);
 if(day%10!==0)continue;
 c.happy=members.reduce((a,u)=>a+u.happy,0)/Math.max(1,members.length);
 if(c.s!==n.s||cities.length>1)c.loyalty=clamp(c.loyalty+(c.happy-60)/10,0,100);if(c.loyalty<20&&members.length>=5&&this.rand()<.15){this.cities=this.cities.filter(a=>a!==c);this.found(members);}}if(day%10!==0)continue;for(const t of tech){if(n.tech.includes(t.id)||t.field==='dragon'&&n.s!==10||!t.pre.every(p=>n.tech.includes(p)))continue;if(Object.keys(n.research).some(id=>id!==t.id&&tech.find(a=>a.id===id)?.field===t.field))continue;n.research[t.id]=(n.research[t.id]||0)+Math.max(.1,pop.length*.08);if(n.research[t.id]>=t.cost){delete n.research[t.id];this.unlock(n,t.id);}}n.mp+=pop.length*.1;if(n.mp>30&&n.magic.length<spells.length){n.mp-=30;n.magic.push(n.magic.length);}n.army=pop.filter(u=>u.job==='soldier').map(u=>u.id);}
 if(day%30===0){for(let i=0;i<this.nations.length;i++)for(let j=i+1;j<this.nations.length;j++){let a=this.nations[i],b=this.nations[j],ca=this.cities.find(c=>c.n===a.id),cb=this.cities.find(c=>c.n===b.id);if(!ca||!cb||dist(ca,cb)>40||this.relation(a.id,b.id)!=='peace')continue;if(this.opts.mode!=='peace'&&this.rand()<(races[a.s].aggression+races[b.s].aggression)/4000*(this.opts.mode==='chaos'?3:1))this.diplomacy(a.id,b.id,'war');else if(Math.abs(a.era-b.era)<=1){let t=tech.find(t=>a.tech.includes(t.id)&&!b.tech.includes(t.id)&&t.pre.every(p=>b.tech.includes(p))&&t.field!=='dragon');if(t&&b.stock.food>=5){b.stock.food-=5;a.stock.food+=5;this.unlock(b,t.id);}}}if(this.opts.natural&&this.rand()<(this.opts.mode==='chaos'?.35:.06))this.hazards.push({id:Math.floor(this.rand()*14),x:Math.floor(this.rand()*this.size),y:Math.floor(this.rand()*this.size),r:8,left:10});this.stats.push({day,pop:this.units.length,nations:this.nations.length,races:races.map(r=>this.units.filter(u=>u.s===r.id).length)});if(this.stats.length>1000)this.stats.shift();}
 for(const h of this.hazards){for(const u of this.units.filter(u=>dist(u,h)<=h.r)){u.hp-=h.id===7?20:2;if(h.id===9&&u.hp<10)u.s=31;}if(h.left===15&&[0,2,7,12].includes(h.id))this.paint({x:h.x,y:h.y,radius:Math.min(h.r,64),id:h.id===12?11:h.id===2?10:6});h.left--;}this.hazards=this.hazards.filter(h=>h.left>0);this.cleanup();}
 view(){return {units:this.units.map(({work,...u})=>u),nations:this.nations.map(n=>({...n,pop:this.units.filter(u=>u.n===n.id&&u.s===n.s).length,subjects:this.units.filter(u=>u.n===n.id&&u.s!==n.s).length})),cities:this.cities,history:this.history.slice(-30),stats:this.stats,hazards:this.hazards,relations:this.relations,opts:this.opts};}
 save(){return {...super.save(),gameVersion:'1.0-preview',life:{opts:this.opts,rng:this.rng,units:this.units,nations:this.nations,cities:this.cities,history:this.history,stats:this.stats,hazards:this.hazards,relations:this.relations,next:this.next,nodes:this.nodes,placedResources:this.placedResources,kingdomNumbers:this.kingdomNumbers,climate:this.climate,navRevision:this.navRevision,nextCombatEvent:this.nextCombatEvent,projectiles:this.projectiles,combatEffects:this.combatEffects}};}
 static load(s){let base=World.load({...s,gameVersion:'0.1.0'}),w=new LifeWorld(base.size,base.name,s.life?.opts);Object.assign(w,base);if(s.life){for(const k of ['rng','units','nations','cities','history','stats','hazards','relations','next','nodes','placedResources','kingdomNumbers','climate','nextCombatEvent','projectiles','combatEffects'])if(s.life[k]!==undefined)w[k]=s.life[k];w.climatePrevious=w.climate;if(!Array.isArray(w.units)||w.units.length>20000||w.units.some(u=>!species[u.s]||w.index(u.x,u.y)<0||!Number.isFinite(u.hp)))throw Error('Invalid entities');
 if(!s.life.kingdomNumbers){
  for(const n of w.nations){
   n.number=++w.kingdomNumbers[n.s];
   n.name=`${species[n.s].zh}王國 ${n.number}`;
   n.nameEn=`${species[n.s].en} Kingdom ${n.number}`;
  }
 }
 if(!s.life.placedResources)for(const [id,amount] of Object.entries(w.nodes)){
  const [i,key]=id.split(':');
  if(amount>0&&visibleResources.includes(key)&&capacity(w,+i,key)===0)w.placedResources[i]=key;
 }
 for(const c of w.cities){
  const legacy=!s.life.nextCombatEvent;
  c.sites??=[];
  if(!Array.isArray(c.buildings)||!Array.isArray(c.sites)||c.sites.some(site=>
   !Object.hasOwn(buildings,site.type)||w.index(site.x,site.y)<0)||
   c.project&&(!Object.hasOwn(buildings,c.project.type)||!buildings[c.project.type].cost||
   w.index(c.project.x,c.project.y)<0||!Number.isInteger(c.project.left)||c.project.left<1))
   throw Error('Invalid city sites or construction');
  c.buildings=c.buildings.filter(type=>Object.hasOwn(buildings,type));
  if(legacy)placeStarterHomes(w,c);
 }
 w.navRevision=s.life.navRevision??0;
 }return w;}
}

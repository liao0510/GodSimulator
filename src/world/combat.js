import {species} from '../../data/content.js?v=20261205-visual-war';
import {combatRules as rules,unarmed} from '../../data/combat.js';
import {line} from '../rendering/camera.js?v=20261205-visual-war';
import {distance} from './economy.js';
import {itemById,equipmentStats} from '../../data/items.js';
import {weapons} from '../../data/economy.js';

function weaponFor(unit){
 const id=unit.equip.find(key=>itemById[key]?.slot==='weapon'||Object.hasOwn(weapons,key));
 const item=itemById[id];
 if(item)return {...unarmed,...item,damage:item.attack,range:item.range??1};
 return id?weapons[id]:unarmed;
}

function hostile(world,a,b){return a&&b&&a!==b&&world.relation(a,b)==='war';}

function closest(origin,choices,accept=()=>true){
 let best=null,nearest=Infinity;
 for(const a of choices){
  const d=distance(origin,a);
  if(d<nearest&&accept(a)){best=a;nearest=d;}
 }
 return best;
}

function clearShot(world,u,target,weapon){
 if(weapon.range===1)return !distance(u,target)||world.pass(u,target.x,target.y)&&
  (u.x===target.x||u.y===target.y||u.flying||world.pass(u,target.x,u.y)&&world.pass(u,u.x,target.y));
 return line(u,target).slice(1,-1).every(p=>![5,10].includes(world.terrain[world.index(p.x,p.y)]));
}

function strike(world,event,byId){
 const target=byId.get(event.target);
 if(!target||target.hp<=0||target.n!==event.defending||!hostile(world,event.nation,target.n))return;
 if(event.kind!=='melee'&&distance(target,{x:event.tx,y:event.ty})>1)return;
 target.hp=Math.max(0,target.hp-event.damage);
 target.hitUntil=world.tick+10;
 const actor=byId.get(event.actor);
 if(actor)actor.xp+=target.hp===0?5:1;
 if(target.hp===0){
  const name=species[target.s],attacker=species[event.species];
  world.log(`${attacker.zh} #${event.actor} 擊敗 ${name.zh} #${target.id}`,`${attacker.en} #${event.actor} defeated ${name.en} #${target.id}`);
 }
}

export function resolveProjectiles(world){
 if(!world.projectiles.length||!world.projectiles.some(event=>event.impact<=world.tick))return;
 const byId=new Map(world.units.map(u=>[u.id,u]));
 world.projectiles=world.projectiles.filter(event=>{
  if(event.impact>world.tick)return true;
  strike(world,event,byId);
  return false;
 });
}

export function updateCombat(world){
 const busy=new Set();
 if(!Object.values(world.relations).includes('war')){
  for(const c of world.cities)delete c.siege;
  return busy;
 }
 const towns=new Map(world.cities.map(c=>[c.id,c]));
 const units=world.units.filter(u=>u.hp>0&&u.n);
 for(const n of world.nations){
  if(!world.cities.some(c=>hostile(world,n.id,c.n)))continue;
  const own=units.filter(u=>u.n===n.id);
  if(own.some(u=>u.job==='soldier'))continue;
  const volunteer=own.find(u=>u.id!==n.king&&u.s<11&&u.age>=rules.adultAge);
  if(volunteer)volunteer.job='soldier';
 }
 const byId=new Map(units.map(u=>[u.id,u])),members=new Map(),armies=new Map(),bins=new Map();
 const span=rules.engagementRadius;
 const bucket=(x,y)=>`${x}:${y}`;
 function add(map,key,u){if(!map.has(key))map.set(key,[]);map.get(key).push(u);}
 for(const u of units){
  add(members,u.c,u);
  add(bins,bucket(Math.floor(u.x/span),Math.floor(u.y/span)),u);
  if(u.job==='soldier')add(armies,u.n,u);
 }
 const orders=new Map(),melee=[];
 for(const n of world.nations)orders.set(n.id,world.cities.filter(c=>hostile(world,n.id,c.n)));
 for(const u of units){
  if(u.s>=11)continue;
  const enemies=orders.get(u.n);
  if(!enemies?.length)continue;
  const soldier=u.job==='soldier';
  const bx=Math.floor(u.x/span),by=Math.floor(u.y/span),nearby=[];
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
   for(const candidate of bins.get(bucket(bx+dx,by+dy))??[])nearby.push(candidate);
  }
  const weapon=weaponFor(u);
  const limit=Math.max(span,weapon.range);
  let target=closest(u,nearby,a=>distance(u,a)<=limit&&hostile(world,u.n,a.n)&&(soldier||a.job==='soldier'));
  const objective=soldier&&u.mission!=='defend'?closest(u,enemies):null;
  const previous=byId.get(u.combatTarget);
  if(!target&&soldier&&previous&&hostile(world,u.n,previous.n))target=previous;
  if(!target&&objective&&distance(u,objective)<=span)target=closest(u,members.get(objective.id)??[],a=>hostile(world,u.n,a.n));
  if(!target&&!objective){delete u.combatTarget;continue;}
  busy.add(u.id);
  delete u.work;
  u.combatTarget=target?.id??null;
  if(!soldier&&u.age<rules.adultAge){
   const away={x:u.x+Math.sign(u.x-target.x)*4,y:u.y+Math.sign(u.y-target.y)*4};
   u.action='retreat';
   if(world.tick%10===0&&!world.move(u,away))world.move(u,null);
   continue;
  }
  if(!target){
   u.action='march';
   if(distance(u,objective)>rules.occupationRadius)world.move(u,objective);
   u.action='march';
   continue;
  }
  const canHit=distance(u,target)<=weapon.range&&clearShot(world,u,target,weapon);
  if(!canHit){if(u.combatUntil<=world.tick||!u.combatUntil)world.move(u,target);u.action='pursue';continue;}
  u.action='attack';
  if((u.nextAttack??0)>world.tick)continue;
  const city=towns.get(target.c);
  const fortification=city?.buildings.some(id=>id==='wall'||id==='watchtower')&&distance(target,city)<=4&&target.n===city.n?15:0;
  const defense=equipmentStats(target).defense+fortification;
  const bonus=u.equip.reduce((sum,key)=>sum+(itemById[key]?.slot!=='weapon'?(itemById[key]?.attack??0):0),0);
  const vehicle=u.vehicle==='tank'?20:u.vehicle==='ship'?10:0;
  const strength=u.traits.includes(0)?1.2:u.traits.includes(1)?.8:1;
  const critical=u.traits.includes(12)?1.5:1;
  const damage=Math.max(1,Math.round((species[u.s].str*strength+weapon.damage+bonus+vehicle)*critical*100/(100+defense)));
  const event={id:world.nextCombatEvent++,actor:u.id,target:target.id,nation:u.n,defending:target.n,species:u.s,
   x:u.x,y:u.y,tx:target.x,ty:target.y,kind:weapon.kind,start:world.tick,impact:world.tick+(weapon.flight??0),damage};
  u.nextAttack=world.tick+weapon.cooldown;u.combatUntil=world.tick+rules.meleeRecovery;
  u.combatDirection=Math.sign(target.x-u.x);
  u.facing=u.combatDirection||u.facing;
  u.attackTick=world.tick;
  world.combatEffects.push(event);
  if(weapon.kind==='melee')melee.push(event);else world.projectiles.push(event);
 }
 for(const event of melee)strike(world,event,byId);
 for(const c of world.cities){
  const attacker=closest(c,units,u=>u.job==='soldier'&&u.hp>0&&distance(u,c)<=rules.occupationRadius&&hostile(world,c.n,u.n));
  if(!attacker){delete c.siege;continue;}
  const garrison=members.get(c.id)??[];
  const remaining=garrison.filter(u=>u.hp>0&&u.n===c.n).length;
  const relief=(armies.get(c.n)??[]).some(u=>u.hp>0&&distance(u,c)<=span);
  if(c.siege?.nation!==attacker.n)c.siege={nation:attacker.n,remaining,clearSince:null};
  c.siege.remaining=remaining;
  if(remaining||relief){c.siege.clearSince=null;continue;}
  c.siege.clearSince??=world.tick;
  if(world.tick-c.siege.clearSince<rules.occupationTicks)continue;
  const victor=world.nations.find(n=>n.id===attacker.n);
  c.n=victor.id;c.loyalty=45;attacker.c=c.id;delete c.siege;
  world.log(`${victor.name} 占領 ${c.name}`,`${victor.nameEn??species[victor.s].en+' Kingdom '+(victor.number??victor.id)} captured ${c.nameEn??'City '+c.id}`);
 }
 return busy;
}

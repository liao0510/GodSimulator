import {CHUNK} from '../../data/terrain.js?v=20261205-visual-war';
import {resources} from '../../data/content.js?v=20261205-visual-war';
import {buildings, visibleResources, weapons} from '../../data/economy.js';

const ores = ['copper','tin','iron','gold','silver','gem','coal','clay','oil','gas','silicon','lithium','titanium','rare','uranium','crystal'];
const localDirections = [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]];
export const movementTicks = 5;
export const workRadius = 9;
export const distance = (a,b) => Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));

function hash(x,y) {
 return (Math.imul(x+11,73856093)^Math.imul(y+17,19349663))>>>0;
}

export function naturalDeposit(terrain,x,y) {
 const value=hash(x,y);
 if ((terrain===4 && value%5===0) || (terrain===3 && value%31===0)) return 'wood';
 if (terrain===2&&value%13===0) return 'wood';
 if (terrain===1&&value%19===0) return value%2?'stone':ores[(value>>>7)%ores.length];
 if (![3,4,5,6,7,10,11].includes(terrain)) return null;
 if (value%(terrain===5||terrain===10?7:37)===0) return ores[(value>>>7)%ores.length];
 if (value%(terrain===5||terrain===10?5:19)===0) return 'stone';
 return null;
}

export function capacity(world,i,key) {
 const terrain=world.terrain[i];
 let base=0;
 if (key==='food') base=({1:65,2:45,3:85,4:95,7:30,8:65,9:80})[terrain]??0;
 else if (key==='water') base=({1:65,2:55,3:60,4:75,5:35,6:20,7:55,8:100,9:100})[terrain]??0;
 else if (key==='wood'&&world.placedResources[i]==='wood'&&[2,3,4,7,9].includes(terrain)) base=120;
 else if (key===naturalDeposit(terrain,i%world.size,Math.floor(i/world.size))) base=key==='wood'?120:85;
 return Math.round(base*world.opts.rich/100);
}

export function available(world,i,key) {
 return i<0?0:world.nodes[i+':'+key]??capacity(world,i,key);
}

export function resourceLayer(world) {
 const layer=new Uint8Array(world.terrain.length);
 for (let i=0;i<layer.length;i++) {
  const key=naturalDeposit(world.terrain[i],i%world.size,Math.floor(i/world.size));
  if (key) layer[i]=available(world,i,key)>0?visibleResources.indexOf(key)+1:0;
 }
 for (const [i,key] of Object.entries(world.placedResources)) {
  if (available(world,+i,key)>0) layer[i]=visibleResources.indexOf(key)+1;
 }
 return layer;
}

export function resourcePatch(world,{x,y}) {
 const cells=new Uint8Array(CHUNK**2);
 for (let row=0;row<CHUNK;row++) for (let col=0;col<CHUNK;col++) {
  const i=world.index(x+col,y+row), natural=naturalDeposit(world.terrain[i],x+col,y+row);
  const key=world.placedResources[i]??natural;
  if (key&&available(world,i,key)>0) cells[row*CHUNK+col]=visibleResources.indexOf(key)+1;
  else if (natural&&available(world,i,natural)>0) cells[row*CHUNK+col]=visibleResources.indexOf(natural)+1;
 }
 return cells;
}

export function validStep(world,u,x,y,dx,dy) {
 return world.pass(u,x+dx,y+dy) && (!dx||!dy||world.airborne(u)||
  (world.pass(u,x+dx,y)&&world.pass(u,x,y+dy)));
}

function workKeys(unit,nation) {
 if (unit.job==='wood') return ['wood'];
 if (unit.job==='water') return ['water'];
 if (unit.job==='mine') {
  if (!nation.tech.includes('bronze')) return ['stone','copper','tin',...ores.filter(key=>!['copper','tin'].includes(key))];
  const essential=['stone','copper','tin','iron','coal'];
  essential.sort((a,b)=>nation.stock[a]-nation.stock[b]);
  const shortage=essential.filter(key=>nation.stock[key]<30);
  const other=resources.filter(key=>!['food','water','wood',...essential].includes(key));
  return [...shortage,...other,...essential.filter(key=>!shortage.includes(key))];
 }
 return ['food'];
}

export function planWork(world,unit,nation,city) {
 const keys=workKeys(unit,nation), queue=[{x:unit.x,y:unit.y,parent:-1}];
 const visited=new Set([world.index(unit.x,unit.y)]);
 const matches=new Map();
 for (let cursor=0;cursor<queue.length&&cursor<420;cursor++) {
  const p=queue[cursor],i=world.index(p.x,p.y);
  if (!nation || !city || distance(p,city)<=workRadius) {
   for (const key of keys) if (!matches.has(key)&&available(world,i,key)>0) matches.set(key,cursor);
   if (matches.has(keys[0])) break;
  }
  for (const [dx,dy] of localDirections) {
   const x=p.x+dx,y=p.y+dy,index=world.index(x,y);
   if (index<0||visited.has(index)||distance({x,y},unit)>workRadius||!validStep(world,unit,p.x,p.y,dx,dy)) continue;
   visited.add(index);
   queue.push({x,y,parent:cursor});
  }
 }
 const key=keys.find(k=>matches.has(k));
 if (!key) return null;
 let cursor=matches.get(key);
 const {x,y}=queue[cursor], route=[];
 while (queue[cursor].parent>=0) {
  const step=queue[cursor];
  route.push({x:step.x,y:step.y});
  cursor=step.parent;
 }
 return {key,x,y,route,revision:world.navRevision};
}

function spend(stock,cost) {
 if (!Object.entries(cost).every(([key,amount])=>stock[key]>=amount)) return false;
 for (const [key,amount] of Object.entries(cost)) stock[key]-=amount;
 return true;
}

export function supportsCity(world,city,x,y) {
 const tile=world.index(x,y);
 return tile>=0&&(city.s===5?[1,2,8].includes(world.terrain[tile]):!!world.walk[tile]);
}

function buildingSite(world,city) {
 const occupied=new Set();
 for (const town of world.cities) {
  occupied.add(world.index(town.x,town.y));
  for (const site of town.sites??[]) occupied.add(world.index(site.x,site.y));
  if (town.project) occupied.add(world.index(town.project.x,town.project.y));
 }
 for (let radius=1;radius<=5;radius++) {
  for (let y=city.y-radius;y<=city.y+radius;y++) for (let x=city.x-radius;x<=city.x+radius;x++) {
   if (distance({x,y},city)!==radius||!supportsCity(world,city,x,y)||occupied.has(world.index(x,y))) continue;
   return {x,y};
  }
 }
 return null;
}

export function placeStarterHomes(world,city) {
 const existing=city.sites.filter(site=>site.type==='house').length;
 for(let count=existing;count<Math.min(2,city.houses);count++){
  const site=buildingSite(world,city);
  if(!site)break;
  city.sites.push({...site,type:'house'});
 }
}

export function developCity(world,nation,city,members) {
 if (city.project) {
  const project=city.project;
  if (!supportsCity(world,city,project.x,project.y)) {
   for (const [key,amount] of Object.entries(buildings[project.type].cost)) nation.stock[key]+=amount;
   delete city.project;
   return;
  }
  if (!members.some(u=>u.hp>0&&u.age>=18*360)) return;
  if (--project.left>0) return;
  const {x,y,type}=project;
  city.sites.push({x,y,type});
  if (type==='house') city.houses++;
  else city.buildings.push(type);
  const b=buildings[type];
  world.log(`${city.name} 完成${b.zh}`,`${city.nameEn??city.name} completed a ${b.en}`);
  delete city.project;
  return;
 }
 const preferred=members.length>=city.houses*5?'house':null;
 const choices=[preferred,'farm','lumberyard','quarry','workshop','watchtower','forge','roost'].filter(Boolean);
 for (const type of choices) {
  const b=buildings[type];
  if (type!=='house'&&city.buildings.includes(type)||b.tech&&!nation.tech.includes(b.tech)||
    b.requires&&!city.buildings.includes(b.requires)||b.race!==undefined&&b.race!==city.s) continue;
  const site=buildingSite(world,city);
  if (site&&spend(nation.stock,b.cost)) {
   city.project={...site,type,left:b.days};
   return;
  }
 }
}

export function craftWeapon(unit,nation,city) {
 if (!city||unit.job!=='soldier') return;
 const ranged=unit.id%3!==0;
 const loadout=item=>unit.s===10?item.race===10:item.race===undefined&&(item.kind==='melee'||ranged);
 const current=equippedWeapon(unit);
 const score=item=>item.damage+(ranged&&item.range>1?8:0);
 for (const [name,item] of Object.entries(weapons).filter(([,item])=>loadout(item)).sort((a,b)=>score(b[1])-score(a[1]))) {
  if (current&&score(item)<=score(current)||
      item.tech&&!nation.tech.includes(item.tech)||!city.buildings.includes(item.building)) continue;
  if (spend(nation.stock,item.cost)) {
   unit.equip=unit.equip.filter(name=>!Object.hasOwn(weapons,name));
   unit.equip.push(name);
   return;
  }
 }
}

export function equippedWeapon(unit) {
 const id=unit.equip.find(name=>Object.hasOwn(weapons,name));
 return id?{id,...weapons[id]}:null;
}

export function weaponDamage(unit) {
 return equippedWeapon(unit)?.damage??(unit.equip.length?4:0);
}

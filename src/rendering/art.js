import {buildings} from '../../data/buildings.js?v=20261205-visual-war';
// Original local pixel atlases. Discrete simulation coordinates, interpolated presentation only.
const load=(url)=>{if(typeof Image==='undefined')return null;let i=new Image();i.src=url;return i;};
export const creatureAtlas=load(new URL('../../assets/creatures.png?v=20261205-visual-war',import.meta.url)),objectAtlas=load(new URL('../../assets/objects.png?v=20261205-visual-war',import.meta.url));
export function sprite(g,img,col,row,x,y,w,h,flip=false){if(!img?.complete||!img.naturalWidth){g.fillStyle="#d9b77a";g.fillRect(x-w/4,y-h/2,w/2,h/2);return;}g.save();g.translate(x,y);if(flip)g.scale(-1,1);g.drawImage(img,col*32,row*32,32,32,-w/2,-h,w,h);g.restore();}
export class Motion {
 constructor(){this.units=new Map();this.tick=0;}
 clear(){this.units.clear();this.tick=0;}
 update(units,tick,now,speed){this.tick=tick;const ids=new Set();for(const u of units){ids.add(u.id);let a=this.units.get(u.id);if(!a){a={x:u.x,y:u.y,fromX:u.x,fromY:u.y,toX:u.x,toY:u.y,start:now,duration:1};this.units.set(u.id,a);}if(!speed){Object.assign(a,{fromX:u.x,fromY:u.y,toX:u.x,toY:u.y,start:now,duration:1});}else if(a.toX!==u.x||a.toY!==u.y){const p=this.position(u.id,now);Object.assign(a,{fromX:p.x,fromY:p.y,toX:u.x,toY:u.y,start:now,duration:Math.max(50,Math.min(500,500/Math.max(1,speed)))});}Object.assign(a,{action:u.action,facing:u.facing,attackTick:u.attackTick,workTick:u.workTick,energy:u.energy,vehicle:u.vehicle,flying:u.flying});}for(const id of this.units.keys())if(!ids.has(id))this.units.delete(id);}
 position(id,now){let a=this.units.get(id);if(!a)return null;let t=Math.max(0,Math.min(1,(now-a.start)/a.duration));return {x:a.fromX+(a.toX-a.fromX)*t,y:a.fromY+(a.toY-a.fromY)*t,moving:t<1&&(a.fromX!==a.toX||a.fromY!==a.toY),...{action:a.action,facing:a.facing,attackTick:a.attackTick,workTick:a.workTick,energy:a.energy,vehicle:a.vehicle,flying:a.flying}};}
}
export const resourceIcon=k=>k==='wood'?0:k==='stone'?1:['gold','silver'].includes(k)?3:['gem','crystal','element'].includes(k)?4:k==='food'?5:k==='water'?6:2;
export const buildingIcon=k=>(buildings[k]?.art??7);

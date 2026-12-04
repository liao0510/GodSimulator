import {movementTicks} from '../world/economy.js';

export class Motion {
 constructor(){this.clear();}
 clear(){this.units=new Map();this.deaths=[];this.effects=[];this.lastEffect=0;this.lastPacket=null;this.speed=0;}
 update(packet,now){
  const {units,speed,tick}=packet;
  if(speed)for(const effect of packet.effects??[]){
   if(effect.id<=this.lastEffect)continue;
   this.effects.push({...effect,shown:now,duration:Math.max(115,(effect.impact-effect.start)*50/speed)});
   this.lastEffect=effect.id;
  }
  const nominal=movementTicks*50/Math.max(1,speed);
  const elapsed=this.lastPacket?now-this.lastPacket.now:nominal;
  const duration=Math.max(nominal*.78,Math.min(nominal*1.4,elapsed));
  const next=new Map();
  for(let i=0;i<units.length;i+=6){
   const [id,x,y,s,action,face]=units.subarray(i,i+6);
   const last=this.units.get(id);
   const changed=last&&(last.x!==x||last.y!==y);
   const animating=last&&speed>0;
   const origin=changed&&animating?this.position(last,now):{x,y};
   const travel=changed&&animating?{fromX:origin.x,fromY:origin.y,start:now,end:now+duration}:
    animating?{fromX:last.fromX,fromY:last.fromY,start:last.start,end:last.end}:
    {fromX:x,fromY:y,start:now,end:now};
   const flip=action===2&&face?face<0:changed&&x!==last.x?x<last.x:last?.flip??id%2===0;
   const acted=last?.action===action&&last.actStart!==undefined?last.actStart:now;
   next.set(id,{id,x,y,s,action,actStart:acted,flip,...travel});
  }
  for(const [id,u] of this.units)if(!next.has(id)){
   const {x,y}=this.position(u,now);
   this.deaths.push({s:u.s,x,y,flip:u.flip,start:now});
  }
  this.units=next;
  this.speed=speed;
  if(!this.lastPacket||tick!==this.lastPacket.tick)this.lastPacket={now,tick};
 }
 displayPosition(u,now){
  const p=this.position(u,now);
  return {x:p.x+((u.id*7)%11-5)*.036,y:p.y+((u.id*5)%13-6)*.031};
 }
 position(u,now){
  if(now>=u.end)return {x:u.x,y:u.y};
  const t=Math.max(0,(now-u.start)/(u.end-u.start));
  return {x:u.fromX+(u.x-u.fromX)*t,y:u.fromY+(u.y-u.fromY)*t};
 }
}

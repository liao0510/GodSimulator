import {buildings,weapons} from '../../data/economy.js';
import {species} from '../../data/content.js?v=20261205-visual-war';
import {TERRAIN} from '../../data/terrain.js?v=20261205-visual-war';
import {drawBuilding,drawSprite,sprite} from './sprites.js';

const neighbors=[[1,0],[-1,0],[0,1],[0,-1]];

export class Scene {
 constructor(){this.clear();}
 clear(){this.territories=new Map();this.signature='';}
 updateTerritories(renderer,life){
  const signature=renderer.terrainVersion+'|'+life.cities.map(c=>[c.id,c.n,c.x,c.y,c.houses,c.sites?.length].join(':')).join('|');
  if(signature===this.signature)return;
  this.signature=signature;
  const size=renderer.camera.size,terrain=renderer.terrain,occupied=new Map();
  this.territories=new Map();
  for(const c of life.cities){
   const radius=Math.min(13,5+Math.floor((c.houses+(c.sites?.length??0))/3));
   const queue=[[c.x,c.y,0]],seen=new Set([c.y*size+c.x]);
   for(let i=0;i<queue.length;i++){
    const [x,y,d]=queue[i],index=y*size+x;
    const old=occupied.get(index);
    if(!old||d<old.distance)occupied.set(index,{nation:c.n,distance:d});
    if(d===radius)continue;
    for(const [dx,dy] of neighbors){
     const a=x+dx,b=y+dy,key=b*size+a;
     if(a<0||b<0||a>=size||b>=size||seen.has(key))continue;
     const ground=terrain[key];
     if(c.s===5?![1,2,8].includes(ground):!TERRAIN[ground].walk&&ground!==2)continue;
     seen.add(key);queue.push([a,b,d+1]);
    }
   }
  }
  for(const [index,{nation}] of occupied){
   if(!this.territories.has(nation))this.territories.set(nation,[]);
   this.territories.get(nation).push(index);
  }
 }
 draw(renderer,life,motion,now,territory,language,selected,unitInfo){
  const g=renderer.ctx,{x,y,scale,size}=renderer.camera;
  const visible=(px,py)=>px>=-80&&py>=-80&&px<renderer.w+80&&py<renderer.h+80;
  const nations=new Map(life.nations.map(n=>[n.id,n]));
  this.updateTerritories(renderer,life);
  g.globalAlpha=territory?.44:.19;
  for(const [id,tiles] of this.territories){
   g.fillStyle=nations.get(id)?.color??'#d8bb78';
   for(const tile of tiles){
    const px=x+(tile%size)*scale,py=y+Math.floor(tile/size)*scale;
    if(visible(px,py))g.fillRect(px,py,scale+.3,scale+.3);
   }
  }
  g.globalAlpha=1;
  const objects=[], banners=[], siteLabels=[], labels=new Set();
  for(const c of life.cities){
   const nation=nations.get(c.n),color=nation?.color??'#c49a70';
   const px=x+(c.x+.5)*scale,py=y+(c.y+.65)*scale;
   if(!visible(px,py))continue;
   const k=Math.max(11,scale*1.2);
   objects.push({py,draw:()=>drawBuilding(g,'hall',px,py,k*1.15,color)});
   if(c.siege){
    g.strokeStyle='#f3926a';g.lineWidth=2;g.beginPath();g.arc(px,py,Math.max(10,scale*2.45),0,Math.PI*2);g.stroke();
    banners.push({x:px,y:py+Math.max(15,scale*3),color:'#fa8c70',label:language==='zh'?`圍城 · 尚有 ${c.siege.remaining} 人`:`Siege · ${c.siege.remaining} remaining`});
   }
   if(scale>=22)siteLabels.push({x:px,y:py+7,type:'hall'});
   for(const site of c.sites??[]){
    const sx=x+(site.x+.5)*scale,sy=y+(site.y+.65)*scale;
    objects.push({py:sy,draw:()=>drawBuilding(g,site.type,sx,sy,k,color)});
    if(scale>=22)siteLabels.push({x:sx,y:sy+7,type:site.type});
   }
   if(c.project){
    const sx=x+(c.project.x+.5)*scale,sy=y+(c.project.y+.65)*scale;
    objects.push({py:sy,draw:()=>drawBuilding(g,c.project.type,sx,sy,k,color,true)});
   }
   if(nation&&!labels.has(nation.id)){
    labels.add(nation.id);banners.push({x:px,y:py-Math.max(16,k*1.35),color,label:language==='zh'?nation.name:nation.nameEn??nation.name});
   }
  }
  motion.deaths=motion.deaths.filter(u=>now-u.start<330);
  if(scale>=2)for(const u of motion.deaths){
   const px=x+(u.x+.5)*scale,py=y+(u.y+.85)*scale;
   if(visible(px,py))objects.push({py,draw:()=>drawSprite(g,sprite(u.s,'death',Math.floor((now-u.start)/110)),px,py,Math.max(15,scale*1.4),u.flip)});
  }
  motion.effects=motion.effects.filter(e=>now-e.shown<e.duration+130);
  const attacks=new Map(motion.effects.map(e=>[e.actor,e]));
  for(const u of motion.units.values()){
   const point=motion.displayPosition(u,now),px=x+(point.x+.5)*scale,py=y+(point.y+.84)*scale;
   if(!visible(px,py))continue;
   const flying=species[u.s].diet==='fly'||(u.s===10&&[0,1,5,8,10].includes(renderer.terrain[u.y*size+u.x]));
   const moving=motion.speed&&now<u.end;
   const pose=u.action===2?'attack':u.action===1?'work':moving?(flying?'fly':'walk'):'idle';
   const phase=u.action?Math.min(3,Math.floor((now-u.actStart)/Math.max(18,100/Math.sqrt(motion.speed||1)))):Math.floor((now+u.id*37)/(moving?92/Math.sqrt(motion.speed):460));
   const k=Math.max(scale<2?11:16,scale*(u.s===10||u.s===28?2.35:u.s===7?1.85:1.43));
   const health=unitInfo.get(u.id);
   const weapon=attacks.get(u.id)?.kind??health?.equip.map(id=>weapons[id]?.kind).find(Boolean)??'melee';
   const color=nations.get(health?.n)?.color;

   objects.push({py,draw:()=>{
    const shadow=Math.max(2,k*.22);
    if(selected?.unit===u.id){g.strokeStyle='#ffdf85';g.lineWidth=1.5;g.beginPath();g.ellipse(px,py,shadow+4,3.5,0,0,Math.PI*2);g.stroke();}
    g.fillStyle='#1e29366b';g.beginPath();g.ellipse(px,py,shadow,Math.max(1.4,k*.09),0,0,Math.PI*2);g.fill();
    if(color&&(health?.job==='soldier'||pose==='attack')){
     g.fillStyle=color;g.fillRect(px-shadow,py,shadow*2,2);
    }
    drawSprite(g,sprite(u.s,pose,phase,pose==='attack'?weapon:'melee'),px,py+(flying?-k*.14:1),k,u.flip);
    if(scale>=5&&health&&health.hp<health.maxHp){
     g.fillStyle='#743d49';g.fillRect(px-k*.22,py-k-1,k*.44,2);
     g.fillStyle='#a5e58b';g.fillRect(px-k*.22,py-k-1,k*.44*health.hp/health.maxHp,2);
    }
   }});
  }
  objects.sort((a,b)=>a.py-b.py);
  for(const object of objects)object.draw();
  for(const e of motion.effects){
   const fromX=x+(e.x+.5)*scale,fromY=y+(e.y+.15)*scale;
   const toX=x+(e.tx+.5)*scale,toY=y+(e.ty+.15)*scale;
   if(!visible(fromX,fromY)&&!visible(toX,toY))continue;
   const t=Math.min(1,(now-e.shown)/e.duration);
   const headX=fromX+(toX-fromX)*t,headY=fromY+(toY-fromY)*t;
   const palette={arrow:'#f5de9d',bullet:'#ff9f59',pulse:'#6ef6fa',melee:'#ffecd2'};
   g.strokeStyle=palette[e.kind]??palette.melee;g.lineWidth=e.kind==='pulse'?3:1.5;
   g.beginPath();
   if(e.kind==='melee'){
    const r=Math.max(4,scale*.22);
    g.arc(toX,toY,r,-1.1,1.2);
   }else if(t<1){
    const tail=Math.max(0,t-(e.kind==='arrow'?.24:.45));
    g.moveTo(fromX+(toX-fromX)*tail,fromY+(toY-fromY)*tail);
    g.lineTo(headX,headY);
   }else{
    g.moveTo(toX-3,toY-3);g.lineTo(toX+3,toY+3);
    g.moveTo(toX+3,toY-3);g.lineTo(toX-3,toY+3);
   }
   g.stroke();
  }
  g.font='600 11px system-ui, sans-serif';g.textBaseline='middle';
  g.textAlign='center';
  for(const sign of siteLabels){
   const label=buildings[sign.type]?.[language];
   if(!label)continue;
   g.lineWidth=3;g.strokeStyle='#1b232b';g.strokeText(label,sign.x,sign.y);
   g.fillStyle='#fff0c9';g.fillText(label,sign.x,sign.y);
  }
  g.textAlign='left';
  const drawn=[];
  for(const mark of banners){
   const width=g.measureText(mark.label).width+18,left=mark.x-width/2;
   if(drawn.some(b=>Math.abs(b.y-mark.y)<17&&left<b.right&&left+width>b.left))continue;
   drawn.push({left,right:left+width,y:mark.y});
   g.fillStyle='#16272de8';g.fillRect(left,mark.y-8,width,16);
   g.fillStyle=mark.color;g.fillRect(left,mark.y-8,3,16);
   g.fillStyle='#f7efd5';g.fillText(mark.label,left+10,mark.y);
  }
  for(const h of life.hazards){
   g.strokeStyle='#ff7955';g.beginPath();g.arc(x+(h.x+.5)*scale,y+(h.y+.5)*scale,h.r*scale,0,Math.PI*2);g.stroke();
  }
 }
}

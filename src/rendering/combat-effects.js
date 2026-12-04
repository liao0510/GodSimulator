export class CombatEffects {
 constructor(){this.clear();}
 clear(){this.effects=[];this.last=0;}
 update(events,now,speed){
  if(!speed)return;
  for(const effect of events??[]){
   if(effect.id<=this.last)continue;
   this.effects.push({...effect,shown:now,duration:Math.max(115,(effect.impact-effect.start)*50/speed)});
   this.last=effect.id;
  }
 }
 draw(g,{x,y,scale},now){
  this.effects=this.effects.filter(e=>now-e.shown<e.duration+130);
  const effects=this.effects;
  for(const e of effects){
   const fromX=x+(e.x+.5)*scale,fromY=y+(e.y+.15)*scale;
   const toX=x+(e.tx+.5)*scale,toY=y+(e.ty+.15)*scale;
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
 }
}

import {combatRules} from '../../data/combat.js';
import {distance,validStep} from './economy.js';

const steps=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]];

// Bounded best-first search can step away from the goal to go around local obstacles.
function route(world,u,target) {
 const start={x:u.x,y:u.y,steps:0,parent:null};
 const queue=[start],seen=new Set([world.index(u.x,u.y)]);
 let best=start,budget=combatRules.routeSearchBudget;
 while(queue.length&&budget-- >0){
  const p=queue.shift();
  if(distance(p,target)<distance(best,target))best=p;
  if(!distance(p,target))break;
  if(p.steps>=combatRules.routeHorizon)continue;
  for(const [dx,dy] of steps){
   const x=p.x+dx,y=p.y+dy,index=world.index(x,y);
   if(seen.has(index)||!validStep(world,u,p.x,p.y,dx,dy))continue;
   seen.add(index);
   const next={x,y,steps:p.steps+1,parent:p};
   const score=next.steps+distance(next,target)*1.6;
   const at=queue.findIndex(a=>a.steps+distance(a,target)*1.6>score);
   if(at<0)queue.push(next);else queue.splice(at,0,next);
  }
 }
 const path=[];
 while(best.parent){path.push({x:best.x,y:best.y});best=best.parent;}
 return path;
}

export function travel(world,u,target){
 if(!distance(u,target))return false;
 let trip=u.trip;
 if(!trip||trip.revision!==world.navRevision||distance(trip,target)>1||world.tick>=trip.retry){
  const path=route(world,u,target);
  trip=u.trip={x:target.x,y:target.y,path,revision:world.navRevision,retry:world.tick+(path.length?45:20)};
 }
 const step=trip.path.at(-1);
 if(!step)return false;
 if(!validStep(world,u,u.x,u.y,step.x-u.x,step.y-u.y)||!world.advance(u,step.x,step.y)){
  delete u.trip;return false;
 }
 trip.path.pop();
 return true;
}

export function explore(world,u,city){
 let goal=u.exploreGoal;
 if(!goal||world.tick>=goal.until||!distance(u,goal)){
  const center=city??u,radius=city?12:8;
  goal=null;
  for(let attempt=0;attempt<8;attempt++){
   const x=center.x+Math.floor(world.rand()*(radius*2+1))-radius;
   const y=center.y+Math.floor(world.rand()*(radius*2+1))-radius;
   if(distance(u,{x,y})>=3&&world.pass(u,x,y)){goal={x,y,until:world.tick+90};break;}
  }
  u.exploreGoal=goal;
 }
 u.action='explore';
 if(!goal||!travel(world,u,goal))world.move(u,city&&distance(u,city)>12?city:null);
}

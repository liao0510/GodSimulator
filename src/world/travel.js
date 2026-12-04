import {distance} from './economy.js';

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
 if(!goal||!world.move(u,goal))world.move(u,city&&distance(u,city)>12?city:null);
 u.action='explore';
}

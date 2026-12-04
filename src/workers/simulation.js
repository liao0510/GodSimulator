import {movementTicks} from '../world/economy.js';
import {LifeWorld as World} from '../world/life.js?v=20261205-war';import {Scheduler} from '../core/clock.js?v=20261205-war';
let world=new World(),scheduler=new Scheduler(),lastReport=performance.now(),count=0;
function full(){postMessage({type:'protocol',version:'20261205-war'});const terrain=world.terrain.slice(), resources=world.resourceLayer();postMessage({type:'world',...world.snapshot(),terrain,resources},[terrain.buffer,resources.buffer]);}
function patches(){const patches=world.patches();if(patches.length)postMessage({type:'patch',patches,revision:world.revision},patches.flatMap(p=>[p.terrain.buffer,p.resources.buffer]));}
function status(){postMessage({type:'status',...world.snapshot(),life:world.view(),clock:world.clock()});motion();}
function motion(){
 const units=new Int32Array(world.units.length*6);
 for(let i=0;i<world.units.length;i++){
  const u=world.units[i];
  const action=u.combatUntil>world.tick?2:u.workUntil>world.tick?1:0;
  units.set([u.id,u.x,u.y,u.s,action,u.combatDirection??0],i*6);
 }
 postMessage({type:'motion',units,tick:world.tick,speed:world.speed,effects:world.combatEffects.filter(e=>world.tick-e.start<=16)},[units.buffer]);
}
self.onmessage=({data:m})=>{try{switch(m.type){case 'new':world=new World(m.size,m.name,m.opts);if(m.mode!==undefined&&m.mode!=="blank")world.generate();if(m.mode==="full"){for(const r of m.opts.species||[]){for(let j=0;j<100;j++){let x=Math.floor(world.rand()*world.size),y=Math.floor(world.rand()*world.size);if(world.spawn(r,x,y,m.opts.initial||15,8)>=5)break;}}for(const r of [11,12,13,14,16,23,26])for(let j=0;j<40;j++){if(world.spawn(r,Math.floor(world.rand()*world.size),Math.floor(world.rand()*world.size),5,5))break;}}scheduler.reset();full();status();break;case 'life':{
 const result=world.command(m);
 patches();status();
 if(m.action==='spawn')postMessage({type:'spawned',count:result,requested:m.count});
 break;
 }case 'preview':{const w=new World(m.size,m.name,m.opts);if(m.mode!=='blank')w.generate();postMessage({type:'preview',size:w.size,terrain:w.terrain});break;}case 'begin':world.begin();break;case 'end':world.end();break;case 'paint':for(const p of m.points)world.paint({...m.brush,...p});patches();break;case 'undo':world.undoLast();patches();break;case 'speed':world.setSpeed(m.speed);scheduler.reset();count=0;lastReport=performance.now();status();break;case 'inspect':postMessage({type:'inspect',tile:world.inspect(m.x,m.y)});break;case 'save':postMessage({type:'save',request:m.request,save:world.save()});break;case 'load':world=World.load(m.save);scheduler.reset();full();status();break;default:throw Error('Unknown worker command: '+m.type);}}catch(e){postMessage({type:'error',message:e.message});}};
setInterval(()=>{const now=performance.now();const tick=world.tick;count+=scheduler.update(now,world);if(Math.floor(world.tick/movementTicks)!==Math.floor(tick/movementTicks))motion();patches();if(now-lastReport>=500){postMessage({type:'status',...world.snapshot(),life:world.view(),clock:world.clock(),effective:count/20/((now-lastReport)/1000)});count=0;lastReport=now;}},20);full();status();

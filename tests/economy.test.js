import test from 'node:test';
import assert from 'node:assert/strict';
import {LifeWorld} from '../src/world/life.js';
import {equipmentStats} from '../data/items.js';
import {findPath} from '../src/world/pathfinding.js';
import {Motion} from '../src/rendering/motion.js';

function settlement(){
 const world=new LifeWorld(128,'test',{mode:'peace',natural:false});
 world.paint({x:50,y:50,id:4,radius:35,shape:'square'});
 return world;
}

test('work routes reach placed deposits and avoid invalid corners',()=>{
 const world=settlement();
 const actor={x:50,y:50,s:0,energy:100,job:'wood'};
 world.paint({x:50,y:50,id:6,radius:17,shape:'square'});
 world.paint({x:50,y:51,id:0});
 world.paint({x:51,y:50,id:0});
 world.command({action:'resource',key:'cement',x:51,y:51});
 const work=world.targetResource(actor,'cement');
 assert.equal(work.node,world.index(51,51));
 const route=findPath(actor,work,(x,y)=>world.pass(actor,x,y));
 assert.deepEqual(route.at(-1),{x:work.x,y:work.y});
 assert.notDeepEqual(route[0],{x:51,y:51});
 world.command({action:'resource',key:'wood',x:1,y:1});
 assert.equal(world.available(world.index(1,1),'wood'),0);
});

test('visible timber renews, mined ore stays depleted, and both survive a reload',()=>{
 const world=settlement();
 for(const [x,key] of [[48,'wood'],[49,'iron']])world.command({action:'resource',key,x,y:50});
 const wood=world.index(48,50),ore=world.index(49,50);
 assert(world.available(wood,'wood')>0&&world.available(ore,'iron')>0);
 assert.equal(world.take(wood,'wood',600),500);
 assert.equal(world.take(ore,'iron',600),500);
 assert.equal(world.available(ore,'iron'),0);
 world.setSpeed(1);world.step(200);
 assert(world.available(wood,'wood')>0);
 assert.equal(world.available(ore,'iron'),0);
 const loaded=LifeWorld.load(JSON.parse(JSON.stringify(world.save())));
 assert.deepEqual(loaded.nodes,world.nodes);
});

test('settlement workers fund housing, production buildings and battle equipment',()=>{
 const world=settlement();
 for(const [i,key] of ['wood','stone','iron','copper','tin','coal'].entries()){
  world.command({action:'resource',key,x:52+i,y:50});
 }
 world.spawn(0,50,50,24,3);
 const nation=world.found(world.units);
 world.unlock(nation,'iron');world.unlock(nation,'farm');
 world.setSpeed(10);world.step(20*320);
 const [city]=world.cities;
 assert(city.houses>2);
 for(const type of ['farm','lumberyard','quarry','workshop','forge','watchtower']){
  assert(city.buildings.includes(type),type);
  assert(city.structures.some(site=>site.kind===type),type);
 }
 assert(world.units.some(u=>u.equip.includes('iron sword')&&equipmentStats(u).attack>=12));
 assert(Object.values(nation.stock).every(value=>value>=0));
 assert(world.available(world.index(52,50),'wood')<500);
 const resumed=LifeWorld.load(JSON.parse(JSON.stringify(world.save())));
 resumed.setSpeed(1);world.step(200);resumed.step(200);
 assert.deepEqual(resumed.save(),world.save());
});

test('kingdom numbers are per species and stay monotonic after removal and save',()=>{
 const world=settlement();
 const found=s=>{world.spawn(s,50,50,1);return world.found([world.units.at(-1)]);};
 assert.equal(found(0).name,'人類王國1');
 assert.equal(found(3).name,'獸人王國1');
 assert.equal(found(0).name,'人類王國2');
 world.units.find(u=>u.n===world.nations.at(-1).id).hp=0;world.cleanup();
 const loaded=LifeWorld.load(JSON.parse(JSON.stringify(world.save())));
 loaded.spawn(0,50,50,1);
 assert.equal(loaded.found([loaded.units.at(-1)]).number,3);
});

test('an older life save receives numbered nations and keeps manual resources',()=>{
 const world=settlement();
 world.spawn(0,50,50,5);
 world.found(world.units);
 world.command({action:'resource',key:'iron',x:50,y:50});
 const save=JSON.parse(JSON.stringify(world.save()));
 delete save.life.raceCounts;
 delete save.life.placedResources;
 delete save.life.cities[0].structures;
 delete save.life.nations[0].number;
 delete save.life.nations[0].nameEn;
 save.life.nations[0].name='人類王國 999';
 const loaded=LifeWorld.load(save);
 assert.equal(loaded.nations[0].name,'人類王國1');
 assert.equal(loaded.cities[0].structures[0].kind,'hall');
 assert.equal(loaded.available(loaded.index(50,50),'iron'),500);
});

test('render position moves continuously at 10× and pause snaps to the current tile',()=>{
 const motion=new Motion();
 const packet=(x,tick,speed=10)=>({units:Int32Array.of(1,x,3,0,0,0),tick,speed});
 motion.update(packet(2,0),0);
 motion.update(packet(3,5),25);
 const u=motion.units.get(1);
 assert.equal(motion.position(u,25).x,2);
 assert.equal(motion.position(u,37.5).x,2.5);
 assert.equal(motion.position(u,50).x,3);
 motion.update(packet(4,10),50);
 assert.equal(motion.position(motion.units.get(1),62.5).x,3.5);
 motion.update(packet(4,10,0),65);
 assert.deepEqual(motion.position(motion.units.get(1),65),{x:4,y:3});
});

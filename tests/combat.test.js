import test from 'node:test';
import assert from 'node:assert/strict';
import {LifeWorld} from '../src/world/life.js';
import {craftWeapon} from '../src/world/economy.js';

function battle(){
 const w=new LifeWorld(128,'Test',{natural:false,mode:'peace'});
 w.paint({x:55,y:55,id:4,radius:50,shape:'square'});
 w.spawn(0,52,55,2);
 const attackers=w.units.slice(),red=w.found(attackers);
 w.spawn(3,61,55,2);
 const defenders=w.units.slice(2),blue=w.found(defenders);
 const city=w.cities[1], soldier=attackers[1];
 soldier.job='soldier';soldier.x=59;soldier.equip=['iron blade'];
 w.diplomacy(red.id,blue.id,'war');w.setSpeed(1);
 return {w,red,blue,city,soldier,defenders};
}

test('melee pursuits target individual defenders, and an absent resident blocks occupation',()=>{
 const {w,red,blue,city,soldier,defenders}=battle();
 defenders[0].hp=1;defenders[1].hp=1;
 defenders[1].x=75;
 w.step(15);
 assert.equal(city.n,blue.id);
 assert(w.combatEffects.some(e=>e.actor===soldier.id&&e.target===defenders[0].id&&e.kind==='melee'));
 assert(defenders[1].hp>0);
 for(let i=0;i<90&&city.n===blue.id;i++)w.step(5);
 assert.equal(city.n,red.id);
 assert.equal(defenders[1].hp,0);
 assert(w.history.some(e=>e.en.includes(`defeated Orc #${defenders[1].id}`)));
});

test('bow impact is delayed, survives reload and is cancelled by peace',()=>{
 const {w,red,blue,soldier,defenders}=battle();
 soldier.x=56;soldier.equip=['longbow'];
 for(const u of defenders){u.equip=['longbow'];u.nextAttack=100;}
 const health=defenders[0].hp;
 w.step(5);
 const arrow=w.projectiles.find(e=>e.actor===soldier.id);
 assert.equal(arrow.kind,'arrow');
 assert.equal(arrow.target,defenders[0].id);
 assert.equal(defenders[0].hp,health);
 const loaded=LifeWorld.load(JSON.parse(JSON.stringify(w.save())));
 loaded.setSpeed(1);loaded.step(arrow.impact-w.tick);
 assert(loaded.units.find(u=>u.id===arrow.target).hp<health);
 w.diplomacy(red.id,blue.id,'peace');
 w.step(arrow.impact-w.tick);
 assert.equal(defenders[0].hp,health);
});

test('ranged attacks cannot fire through mountain cover',()=>{
 const {w,soldier}=battle();
 soldier.x=55;soldier.equip=['rifle'];
 w.paint({x:58,y:55,id:5,radius:9,shape:'square'});
 w.step(5);
 assert(!w.projectiles.some(e=>e.actor===soldier.id));
});

test('arsenal respects technology and resources and keeps melee and ranged roles',()=>{
 const {w,red,soldier}=battle();
 const city=w.cities[0];
 city.buildings.push('forge','workshop');
 for(const key of ['wood','iron','coal','copper','stone'])red.stock[key]=30;
 const old=red.stock.iron;
 craftWeapon(soldier,red,city);
 assert.deepEqual(soldier.equip,['iron blade']);
 assert.equal(red.stock.iron,old);
 w.unlock(red,'gun');craftWeapon(soldier,red,city);
 assert.deepEqual(soldier.equip,['rifle']);
 assert(red.stock.iron<old);
});

test('workers leave an exhausted work animation and visibly explore between shifts',()=>{
 const {w,red,blue,soldier}=battle();
 soldier.job='gather';
 w.diplomacy(red.id,blue.id,'peace');
 w.step(25);
 const worker=w.units.find(u=>u.n===red.id&&u.job==='gather');
 assert(worker);
 const position=[worker.x,worker.y];
 w.step(10);
 assert.notDeepEqual([worker.x,worker.y],position);
 assert.equal(worker.action,'explore');
});

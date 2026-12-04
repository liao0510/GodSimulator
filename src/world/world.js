import {TERRAIN,SIZES,CHUNK,TICKS_PER_DAY} from '../../data/terrain.js?v=20261205-visual-war';
export class World {
 constructor(size=256,name='新世界') {
  if(!SIZES.includes(size)) throw Error('Invalid world size');
  this.size=size; this.name=String(name).slice(0,80); this.tick=0; this.speed=0; this.revision=0; this.navRevision=0;
  this.terrain=new Uint8Array(size*size); this.elevation=new Int16Array(size*size).fill(-120); this.walk=new Uint8Array(size*size); this.dirty=new Set(); this.undo=[]; this.stroke=null;
 }
 index(x,y){return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<this.size&&y<this.size?y*this.size+x:-1;}
 mark(i){const x=i%this.size,y=Math.floor(i/this.size),n=this.size/CHUNK;this.dirty.add(Math.floor(y/CHUNK)*n+Math.floor(x/CHUNK));}
 begin(){this.stroke=new Map();}
 end(){if(this.stroke?.size&&this.speed===0){this.undo.push(this.stroke);if(this.undo.length>20)this.undo.shift();}this.stroke=null;}
 paint({x,y,radius=1,shape='circle',tool='terrain',id=3}){
  if(this.index(x,y)<0||!Number.isInteger(radius)||radius<1||radius>64||!['circle','square'].includes(shape)||!['terrain','raise','lower','river'].includes(tool)||!TERRAIN[id])throw Error('Invalid brush');
  const own=!this.stroke;if(own)this.begin();let changed=0;const half=(radius-1)/2,lo=-Math.floor(radius/2),hi=lo+radius-1,offset=radius%2?0:.5;
  for(let dy=lo;dy<=hi;dy++)for(let dx=lo;dx<=hi;dx++){
   if(shape==='circle'&&Math.hypot(dx+offset,dy+offset)>radius/2)continue;
   const i=this.index(x+dx,y+dy);if(i<0)continue;let t=this.terrain[i],e=this.elevation[i];
   if(tool==='terrain'||tool==='river'){t=tool==='river'?8:id;e=TERRAIN[t].elevation;}
   else{e=Math.max(-2000,Math.min(4000,e+(tool==='raise'?25:-25))); if(e< -30)t=0;else if(e<0)t=1;else if(e<5)t=2;else if(e>=600)t=5;else if(t===0||t===1||t===2||t===5||t===8)t=3;}
   if(t===this.terrain[i]&&e===this.elevation[i])continue;
   if(!this.stroke.has(i))this.stroke.set(i,[this.terrain[i],this.elevation[i]]);this.terrain[i]=t;this.elevation[i]=e;this.walk[i]=TERRAIN[t].walk;this.mark(i);changed++;
  }
  if(changed){this.revision++;this.navRevision++;}if(own)this.end();return changed;
 }
 undoLast(){if(this.speed!==0)return false;this.end();const stroke=this.undo.pop();if(!stroke)return false;for(const [i,[t,e]] of stroke){this.terrain[i]=t;this.elevation[i]=e;this.walk[i]=TERRAIN[t].walk;this.mark(i);}this.revision++;this.navRevision++;return true;}
 setSpeed(s){if(![0,1,2,5,10].includes(s))throw Error('Invalid speed');this.end();if(s)this.undo=[];this.speed=s;}
 step(n=1){if(this.speed)this.tick+=n;}
 clock(){const d=Math.floor(this.tick/TICKS_PER_DAY);return {year:1+Math.floor(d/360),month:1+Math.floor(d%360/30),day:1+d%30,season:Math.floor(d%360/90),hour:Math.floor(this.tick%20*24/20)};}
 inspect(x,y){const i=this.index(x,y);return i<0?null:{x,y,terrain:this.terrain[i],elevation:this.elevation[i],walk:!!this.walk[i]};}
 snapshot(){return {size:this.size,name:this.name,tick:this.tick,speed:this.speed,revision:this.revision,navRevision:this.navRevision};}
 patches(){const result=[];const n=this.size/CHUNK;for(const key of this.dirty){const x=key%n*CHUNK,y=Math.floor(key/n)*CHUNK,terrain=new Uint8Array(CHUNK*CHUNK);for(let j=0;j<CHUNK;j++)terrain.set(this.terrain.subarray((y+j)*this.size+x,(y+j)*this.size+x+CHUNK),j*CHUNK);result.push({x,y,terrain});}this.dirty.clear();return result;}
 save(){return {schemaVersion:1,gameVersion:'0.1.0',generatorVersion:0,metadata:{name:this.name},worldSettings:{size:this.size},tick:this.tick,terrain:Array.from(this.terrain),elevation:Array.from(this.elevation)};}
 static load(s){if(!s||s.schemaVersion!==1||s.gameVersion!=='0.1.0'||!SIZES.includes(s.worldSettings?.size)||typeof s.metadata?.name!=='string'||!Number.isSafeInteger(s.tick)||s.tick<0)throw Error('Invalid or unsupported save');const n=s.worldSettings.size**2;if(!Array.isArray(s.terrain)||!Array.isArray(s.elevation)||s.terrain.length!==n||s.elevation.length!==n)throw Error('Invalid map length');for(let i=0;i<n;i++)if(!Number.isInteger(s.terrain[i])||!TERRAIN[s.terrain[i]]||!Number.isInteger(s.elevation[i])||s.elevation[i]<-2000||s.elevation[i]>4000)throw Error('Invalid tile');const w=new World(s.worldSettings.size,s.metadata.name);w.tick=s.tick;w.terrain.set(s.terrain);w.elevation.set(s.elevation);for(let i=0;i<n;i++)w.walk[i]=TERRAIN[w.terrain[i]].walk;return w;}
}

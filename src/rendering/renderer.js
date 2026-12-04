import {TERRAIN,CHUNK} from '../../data/terrain.js?v=20261204-life2';
import {deposits,visibleResources} from '../../data/economy.js';
import {drawResource} from './sprites.js';

export class Renderer {
 constructor(canvas,camera){
  this.canvas=canvas;this.ctx=canvas.getContext('2d');this.camera=camera;
  this.chunks=new Map();this.terrainVersion=0;this.hover=null;
  this.brush={radius:5,shape:'circle'};this.dirty=true;this.w=1;this.h=1;this.quality=1;
 }
 resize(){
  const r=this.canvas.getBoundingClientRect();
  this.w=r.width;this.h=r.height;
  const d=Math.min(devicePixelRatio||1,2)*this.quality;
  this.canvas.width=Math.max(1,Math.round(r.width*d));
  this.canvas.height=Math.max(1,Math.round(r.height*d));
  this.ctx.setTransform(d,0,0,d,0,0);this.dirty=true;
 }
 reset(size,terrain,resources){
  this.chunks.clear();this.camera.size=size;this.terrain=terrain;
  for(let y=0;y<size;y+=CHUNK)for(let x=0;x<size;x+=CHUNK){
   const tile=new Uint8Array(CHUNK**2),deposits=new Uint8Array(CHUNK**2);
   for(let j=0;j<CHUNK;j++){
    const start=(y+j)*size+x;
    tile.set(terrain.subarray(start,start+CHUNK),j*CHUNK);
    if(resources)deposits.set(resources.subarray(start,start+CHUNK),j*CHUNK);
   }
   this.patch({x,y,terrain:tile,resources:deposits});
  }
  this.terrainVersion++;
  this.camera.fit(this.w,this.h);this.dirty=true;
 }
 patch({x,y,terrain,resources}){
  const c=document.createElement('canvas');c.width=c.height=CHUNK*4;
  const g=c.getContext('2d'),markers=[],size=this.camera.size;
  let changed=false;
  for(let j=0;j<CHUNK;j++)for(let i=0;i<CHUNK;i++){
   const at=j*CHUNK+i,index=(y+j)*size+x+i,t=TERRAIN[terrain[at]];
   if(this.terrain[index]!==t.id){this.terrain[index]=t.id;changed=true;}
   const hash=(Math.imul(x+i+1,73856093)^Math.imul(y+j+1,19349663))>>>0;
   g.fillStyle=t.color;g.fillRect(i*4,j*4,4,4);
   if(t.id<=1||t.id===8){
    if(hash%29===0){
     g.fillStyle=t.id===0?'#5481a449':'#a0e1e454';
     g.fillRect(i*4,j*4+(hash>>>3&3),3,1);
    }
   }else if(t.id===5||t.id===10){
    g.fillStyle=t.id===5?'#c4ccd0':'#d57558';g.fillRect(i*4+1,j*4,2,1);
    g.fillStyle=t.id===5?'#61737e':'#734b56';g.fillRect(i*4+2,j*4+2,2,1);
   }else if(hash%5===0){
    g.fillStyle=hash%2?'#ffffff19':'#18233329';
    g.fillRect(i*4+hash%3,j*4+(hash>>>3&3),2,1);
   }
   if(resources?.[at]){
    const key=visibleResources[resources[at]-1];
    if(key){
     const color=deposits[key].color;
     markers.push({i,j,key,color});
     g.fillStyle=key==='wood'?'#315b42':color;
     g.fillRect(i*4+1,j*4+1,2,2);
    }
   }
  }
  if(changed)this.terrainVersion++;
  this.chunks.set(`${x},${y}`,{x,y,c,markers});this.dirty=true;
 }
 draw(){
  if(!this.dirty)return;
  this.dirty=false;
  const g=this.ctx,{x,y,scale,size}=this.camera;
  g.imageSmoothingEnabled=false;g.fillStyle='#132832';g.fillRect(0,0,this.w,this.h);
  const span=CHUNK*scale;
  for(const a of this.chunks.values()){
   const px=x+a.x*scale,py=y+a.y*scale;
   if(px+span<0||py+span<0||px>this.w||py>this.h)continue;
   const l=Math.round(px),t=Math.round(py);
   g.drawImage(a.c,l,t,Math.round(px+span)-l,Math.round(py+span)-t);
   if(scale>=5)for(const marker of a.markers){
    const left=px+marker.i*scale,top=py+marker.j*scale;
    if(left+scale<0||top+scale<0||left>this.w||top>this.h)continue;
    drawResource(g,marker.key,left-scale*.1,top-scale*.2,scale*1.2,marker.color);
   }
  }
  g.strokeStyle='#9fbcce70';g.lineWidth=1;g.strokeRect(x,y,size*scale,size*scale);
 }
 drawHover(){
  const p=this.hover,{x,y,scale,size}=this.camera;
  if(!p||p.x<0||p.y<0||p.x>=size||p.y>=size)return;
  const g=this.ctx,d=this.brush.radius*scale;
  const cx=x+(p.x+.5-(this.brush.radius%2?0:.5))*scale,cy=y+(p.y+.5-(this.brush.radius%2?0:.5))*scale;
  g.strokeStyle='#f8e6aa';g.fillStyle='#fff3b013';g.lineWidth=1;
  g.beginPath();
  if(this.brush.shape==='circle')g.arc(cx,cy,d/2,0,Math.PI*2);
  else g.rect(cx-d/2,cy-d/2,d,d);
  g.fill();g.stroke();
 }
}

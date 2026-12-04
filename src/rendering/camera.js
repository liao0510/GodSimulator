export class Camera {
 constructor(size=256){this.size=size;this.scale=1;this.x=0;this.y=0;}
 fit(w,h){this.scale=Math.min(w,h)/this.size*.88;this.x=(w-this.size*this.scale)/2;this.y=(h-this.size*this.scale)/2;}
 tile(x,y){return {x:Math.floor((x-this.x)/this.scale),y:Math.floor((y-this.y)/this.scale)};}
 zoom(x,y,f){const old=this.scale;this.scale=Math.max(.15,Math.min(48,old*f));this.x=x-(x-this.x)*this.scale/old;this.y=y-(y-this.y)*this.scale/old;}
 pan(x,y){this.x+=x;this.y+=y;}
}
export function line(a,b){const points=[];let x=a.x,y=a.y;const dx=Math.abs(b.x-x),dy=-Math.abs(b.y-y),sx=x<b.x?1:-1,sy=y<b.y?1:-1;let err=dx+dy;while(true){points.push({x,y});if(x===b.x&&y===b.y)break;const e=2*err;if(e>=dy){err+=dy;x+=sx;}if(e<=dx){err+=dx;y+=sy;}}return points;}

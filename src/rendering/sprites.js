// Original pixel art drawn into reusable 28×24 frames at native resolution.
const frames = new Map();
const ink = '#202737';
const humanoids = [
 ['#dfad7e','#426caf','#805338','cap'], ['#f0cc9d','#3c9069','#ebd796','ears'],
 ['#d49a75','#905348','#ca7040','beard'], ['#86af5d','#754a38','#3c5b3f','tusks'],
 ['#8eb663','#366c68','#d2b356','crest'], ['#79c8d1','#356aa6','#b7eddd','fins'],
 ['#a3c859','#8d6735','#566b3a','ears'], ['#d5aa91','#78717d','#685447','beard'],
 ['#ece1be','#68678d','#b7b4a4','bones'], ['#e4776d','#713369','#492e52','horns'],
 null,
];
const creatures = [
 ['#a28065','#f1e1c1','cow'], ['#e8e1ce','#aa9c88','sheep'], ['#c59360','#f5d6ac','deer'],
 ['#d9c5b9','#fae8da','rabbit'], ['#a36948','#d7a577','horse'], ['#79899b','#bdc8cd','wolf'],
 ['#d9a34f','#98593e','lion'], ['#e9a053','#fae7cb','tiger'], ['#638f59','#bac77b','croc'],
 ['#80584c','#b8896e','bear'], ['#d997a7','#f2b5bd','pig'], ['#827071','#c4a79a','boar'],
 ['#73cfd0','#dbfaa6','fish'], ['#7b9cb6','#d9e2df','shark'], ['#5e82c2','#bdd7ec','whale'],
 ['#e8d58c','#c57256','bird'], ['#946e5d','#f1e0af','eagle'], null,
 ['#76d684','#d3f4a1','slime'], ['#754d78','#d27f8f','spider'],
 ['#aabc82','#646980','zombie'], ['#c685be','#ea9f76','monster'], ['#9dbacb','#6ef5dc','machine'],
];

const poses = {idle:2, walk:4, attack:4, work:4, fly:4, death:3};
function brush(ctx) {
 return (color,x,y,w,h) => {ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
}

function person(p,[skin,coat,hair,kind],bob,stride,reach,action,big=false,weapon='melee') {
 const x=big?7:9,w=big?12:10,y=(big?3:6)+bob;
 p(ink,x+1,17,4,4+stride);p(ink,x+w-5,17,4,4-stride);
 p(coat,x+2,17,2,2+stride);p(coat,x+w-4,17,2,2-stride);
 p(ink,x, y+7,w,12-y);p(coat,x+1,y+8,w-2,10-y);
 p('#fff3ba',x+2,16,w-4,1);
 p(ink,x+1,y,w-2,8);p(skin,x+2,y+1,w-4,6);
 p(hair,x+1,y,w-2,2);p(ink,x+w-4,y+3,1,2);
 if(kind==='cap'){p(coat,x+1,y-1,w-2,2);p('#edc982',x+2,y+1,w-4,1);}
 if(kind==='ears'||kind==='fins'){p(skin,x-1,y+2,4,2);p(skin,x+w-3,y+2,4,2);}
 if(kind==='beard')p(hair,x+2,y+5,w-3,4);
 if(kind==='tusks'){p('#fff3c7',x+2,y+5,1,2);p('#fff3c7',x+w-3,y+5,1,2);}
 if(kind==='crest'||kind==='horns'){p(hair,x+1,y-2,2,3);p(hair,x+w-3,y-2,2,3);}
 if(kind==='bones'){p(ink,x+3,y+3,2,2);p(skin,x+3,13,w-6,1);p(skin,x+3,15,w-6,1);}
 p(ink,x+w-1,13-reach,3+reach,3);p(skin,x+w,14-reach,2+reach,1);
 if(action==='attack'&&weapon==='arrow'){
  p('#b27942',x+w+3,8-reach,2,9);p('#b27942',x+w+1,7-reach,3,1);p('#b27942',x+w+1,17-reach,3,1);
  p('#e5dfb6',x+w+1,8-reach,1,9);
 }else if(action==='attack'&&['bullet','pulse'].includes(weapon)){
  p('#303b4a',x+w-1,12-reach,8,3);p(weapon==='pulse'?'#76f6ff':'#c7b398',x+w+1,12-reach,6,1);
 }else if(action==='work'||action==='attack'){
  p('#744b45',x+w+2+reach,11-reach,1,6);
  p(action==='attack'?'#ffe4b2':'#c6d9db',x+w+1+reach,9-reach,3,2);
 }
}

function animal(p,[body,light,kind],bob,stride,reach,action) {
 const y=11+bob;
 if(kind==='zombie'||kind==='monster'||kind==='machine'){
  person(p,[body,light,kind==='machine'?'#4e6b82':'#514252',kind==='monster'?'horns':'bones'],bob,stride,reach,action,kind==='monster');
  return;
 }
 if(['fish','shark','whale'].includes(kind)){
  const large=kind!=='fish',w=large?16:11;
  p(ink,3,y-2,4,8);p(body,4,y-1,3,6);p(ink,6,y-2,w,9);p(body,7,y-1,w-2,6);
  p(light,9,y+4,w-4,2);p(ink,4+w,y,1,1);
  if(large){p(ink,11,y-6,5,5);p(body,12,y-5,3,5);}
  return;
 }
 if(kind==='bird'||kind==='eagle'){
  p(ink,8,y,13,7);p(body,9,y+1,11,5);p(light,17,y-1,5,5);
  p('#edb15f',22,y+1,3,2);p(ink,20,y,1,1);
  p(ink,5,y+stride*2-2,12,3);p(body,6,y+stride*2-1,10,2);
  return;
 }
 if(kind==='slime'){
  p(ink,6,y,16,10);p(body,7,y+1,14,8);p(light,9,y+2,8,2);p(ink,12,y+5,2,2);p(ink,17,y+5,2,2);
  return;
 }
 if(kind==='spider'){
  p(ink,7,y,14,8);p(body,8,y+1,12,6);p(light,17,y+2,3,2);
  for(let j=0;j<4;j++){p(body,3+j,y+j,5,1);p(body,20-j,y+j,5,1);p(ink,3+j,y+j+1,1,3+stride);p(ink,24-j,y+j+1,1,3-stride);}
  return;
 }
 const short=['rabbit','pig','croc','boar'].includes(kind), belly=short?y+2:y;
 const head=kind==='croc'?belly+1:belly-3, face=18+Math.min(reach,2);
 p(ink,7,belly+5,3,5+stride);p(ink,15,belly+5,3,5-stride);
 p(ink,5,belly-1,14,8);p(body,6,belly,12,6);p(light,7,belly+4,10,2);
 p(body,3,belly+1,4,2);
 p(ink,face-2,head,kind==='croc'?10:7,7);p(body,face-1,head+1,kind==='croc'?8:5,5);p(ink,face+2,head+2,1,1);
 if(kind==='deer'||kind==='cow'){p(light,face-2,head-4,1,5);p(light,face+3,head-3,1,4);p(light,face-4,head-3,2,1);}
 if(kind==='rabbit'){p(body,face,head-6,2,7);p(light,face+3,head-5,1,5);}
 if(kind==='lion')p(light,face-3,head,2,8);
 if(kind==='tiger'||kind==='cow')for(let j=0;j<3;j++)p(kind==='cow'?light:ink,7+j*3,belly,1,3+j%2);
 if(kind==='horse'||kind==='boar')p(ink,10,belly-2,7,2);
 if(kind==='pig'||kind==='boar')p(light,face+4,head+3,2,2);
}

function dragon(p,wild,bob,stride,reach) {
 const body=wild?'#89a5de':'#e49155', light=wild?'#c0c6ef':'#f6c581';
 const y=13+bob;
 p(ink,1,y+3,10,4);p(body,2,y+4,10,2);p(ink,7,y-2,15,10);p(body,8,y-1,13,8);
 p(light,12,y+3,8,3);p(ink,19+reach,y-6,7-reach,8);p(body,20+reach,y-5,5-reach,6);
 p(light,20+reach,y-8,2,3);p('#fff8c1',23+reach,y-4,1,1);
 p(ink,9,y+6,3,4);p(ink,16,y+6,3,4);
 p(ink,8,y-7+stride*2,10,3);p(body,7,y-6+stride*2,10,2);
 p(body,4,y-8+stride*2,5,3);p(light,9,y-5+stride*2,7,2);
}

export function sprite(id,action='idle',index=0,weapon='melee') {
 const frame=index%poses[action], key=`${id}:${action}:${frame}:${weapon}`;
 if(frames.has(key))return frames.get(key);
 const canvas=document.createElement('canvas');canvas.width=28;canvas.height=24;
 const ctx=canvas.getContext('2d'),p=brush(ctx);
 const moving=action==='walk'||action==='fly', stride=moving?[0,1,0,-1][frame]:0;
 const bob=moving?-Math.abs(stride):action==='idle'?-frame:0;
 const reach=action==='attack'||action==='work'?[0,1,2,1][frame]:0;
 if(action==='death'){
  ctx.globalAlpha=1-frame*.23;
  ctx.translate(21,3+frame*2);ctx.rotate(Math.PI/2);ctx.translate(-13,-12);
 }
 if(id===10||id===28)dragon(p,id===28,bob,stride,reach);
 else if(id<11)person(p,humanoids[id],bob,stride,reach,action,id===7,weapon);
 else animal(p,creatures[id-11],bob,stride,reach,action);
 if(action==='attack'&&frame===2){p('#fff2ba',24,9,3,1);p('#f4bd6e',25,12,2,1);}
 if(action==='work'&&frame===2){p('#e7d096',23,15,2,2);p('#ffecad',26,13,1,1);}
 frames.set(key,canvas);
 return canvas;
}

export function drawSprite(ctx,image,x,y,size,flip=false) {
 const width=size*image.width/image.height;
 if(flip){
  ctx.save();ctx.translate(x,0);ctx.scale(-1,1);
  ctx.drawImage(image,-width/2,y-size,width,size);ctx.restore();
 }else ctx.drawImage(image,x-width/2,y-size,width,size);
}

export function drawResource(ctx,key,x,y,size,color) {
 const p=brush(ctx);
 const block=(c,l,t,w,h)=>p(c,x+l*size,y+t*size,w*size,h*size);
 if(key==='wood'){
  block('#494339',.44,.51,.14,.42);block('#275747',.16,.24,.7,.43);
  block('#46875a',.24,.16,.56,.43);block(color,.36,.13,.31,.33);block('#a3c375',.32,.22,.15,.11);
 }else{
  block('#414e57',.15,.48,.72,.39);block('#697684',.24,.34,.57,.4);
  block('#9ba69e',.28,.38,.22,.14);block(color,.52,.48,.24,.17);block(color,.35,.63,.17,.1);
 }
}

export function drawBuilding(ctx,type,x,y,size,color,project=false) {
 const k=size/16,p=brush(ctx);
 const b=(c,l,t,w,h)=>p(c,x+(l-8)*k,y+(t-14)*k,w*k,h*k);
 b('#21392a90',0,12,16,3);
 if(project){
  b('#87664f',1,9,14,5);b('#d3b382',2,6,1,8);b('#d3b382',13,6,1,8);b('#e9ca8c',2,7,12,1);return;
 }
 const stone='#90a5a8',wood='#895d49',glow='#ffdf8b';
 switch(type){
  case 'hall':
   b('#4b5362',0,12,16,2);b('#dec49b',1,6,14,6);b('#364c62',0,5,16,2);b('#58788b',2,4,12,1);b('#86a4a8',5,3,6,1);
   for(const i of [2,5,10,13])b('#f1dbc1',i,7,1,5);
   b('#434959',7,7,2,5);b('#eed5a7',8,0,1,4);b(color,9,0,5,2);break;
  case 'forge':
   b('#424855',1,9,14,5);b(stone,2,9,12,4);b('#604857',0,7,15,2);b('#844b4b',2,6,11,1);
   b('#3d4254',11,2,4,7);b('#596474',10,2,6,1);b('#a7b5b3',11,0,3,1);
   b('#352e39',4,9,5,4);b('#e47c47',5,11,3,2);b(glow,6,10,1,2);b('#bbc6cc',11,11,4,1);break;
  case 'house':
   b(wood,3,8,10,6);b('#f4cf9d',4,9,8,4);b('#733c37',1,8,14,2);
   b('#a94f44',3,6,10,2);b('#d68364',5,4,6,2);b('#ebb898',7,3,2,1);
   b('#684737',7,10,2,4);b(glow,4,10,2,2);b(glow,10,10,2,2);break;
  case 'farm':
   b('#715540',0,5,16,9);
   for(let i=1;i<16;i+=4){b('#a8bf61',i,6,2,7);b('#d9cc75',i,6,1,5);}
   break;
  case 'lumberyard':
   b('#70523b',0,8,16,5);b('#b58a58',1,7,12,2);b('#cda471',2,10,3,3);b('#cda471',7,9,3,3);b('#d7b981',12,10,3,3);
   break;
  case 'quarry':
   b('#5c6875',0,9,16,5);b(stone,2,6,5,6);b('#ccd1c5',3,6,3,2);b('#77838a',9,8,6,5);b('#384652',7,11,5,3);
   break;
  case 'watchtower':
   b('#464f5c',5,4,7,10);b(stone,6,5,5,8);b('#adbdbe',4,3,9,3);b('#4a5260',8,7,2,2);b(color,9,1,6,2);
   break;
  case 'roost':
   b('#554961',1,9,14,5);b('#8f7099',3,6,10,7);b('#392e49',5,9,6,5);b('#d3aac0',4,5,2,3);b('#d3aac0',11,5,2,3);
   break;
  default:
   b(wood,1,7,14,7);b('#cead78',2,8,12,5);b('#72516c',0,6,16,2);b('#ad8089',2,4,12,2);b('#526877',6,9,5,2);b(glow,3,9,2,2);
 }
}

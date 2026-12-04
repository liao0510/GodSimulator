// Original palette and provisional elevations, in metres. Stable numeric IDs.
export const TERRAIN = [
 ['deep','深海','Deep ocean','#244e78',-120,0],['shallow','淺海','Shallow water','#397fa0',-8,0],['beach','沙灘','Beach','#d8bd83',2,0],['grass','平原','Grassland','#80a858',20,1],['forest','森林','Forest','#477e48',25,1],['mountain','山脈','Mountain','#91989b',850,0],['desert','沙漠','Desert','#d0a65f',35,1],['snow','雪地','Snow','#dbe8e7',100,1],['river','河流／湖泊','River / lake','#58a9ca',0,0],['swamp','沼澤','Swamp','#75865a',3,1],['volcano','火山','Volcano','#a65442',950,0],['corrupt','腐化地','Corrupted land','#88629a',25,1]
].map(([key,zh,en,color,elevation,walk],id)=>({id,key,zh,en,color,elevation,walk}));
export const SIZES=[128,256,512,1024];
export const SPEEDS=[0,1,2,5,10];
export const TICKS_PER_DAY=20;
export const CHUNK=32;

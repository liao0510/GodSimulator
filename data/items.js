// Data-driven fixed equipment stats; no durability.
export const items=[
 {id:'stone tool',tech:'stone',slot:'tool',attack:4,efficiency:1.15,cost:{wood:1,stone:1}},
 {id:'bronze sword',tech:'bronze',slot:'weapon',attack:8,cost:{copper:2,tin:1,wood:1}},
 {id:'longbow',tech:'bronze',slot:'weapon',attack:10,range:6,cooldown:15,flight:8,kind:'arrow',cost:{wood:6,stone:2}},
 {id:'iron sword',tech:'iron',slot:'weapon',attack:12,cost:{iron:3,wood:1}},
 {id:'steel armor',tech:'steam',slot:'armor',defense:18,cost:{steel:3}},
 {id:'rifle',tech:'gun',slot:'weapon',attack:22,range:9,cooldown:15,flight:4,kind:'bullet',cost:{iron:4,wood:2}},
 {id:'beam weapon',tech:'beam',slot:'weapon',attack:45,range:11,cooldown:10,flight:3,kind:'pulse',cost:{steel:3,silicon:2,crystal:1}},
 {id:'claw',tech:'stone',slot:'weapon',attack:6,dragon:true,cost:{stone:2}},
 {id:'dragon armor',tech:'iron',slot:'armor',defense:24,dragon:true,cost:{iron:4}},
 {id:'dragon talon',tech:'dragonflight',slot:'weapon',attack:18,dragon:true,cost:{iron:3,crystal:1}},
 {id:'fire enchantment',tech:'iron',slot:'charm',attack:8,magic:0,cost:{crystal:1}},
 {id:'dragon amulet',tech:'dragonflight',slot:'charm',attack:12,dragon:true,magic:0,cost:{crystal:2,gem:1}}
];
export const recipes=[{id:'steel',tech:'iron',in:{iron:2,coal:1},out:1},{id:'cement',tech:'steam',in:{stone:2,clay:1},out:2},{id:'plastic',tech:'steam',in:{oil:2},out:1}];
export const itemById=Object.fromEntries(items.map(i=>[i.id,i]));
export const canPay=(stock,cost)=>Object.entries(cost).every(([k,v])=>(stock[k]??0)>=v);
export function pay(stock,cost){if(!canPay(stock,cost))return false;for(const [k,v] of Object.entries(cost))stock[k]-=v;return true;}
export function equipmentStats(u){let attack=0,defense=0,range=1,efficiency=1;for(const id of u.equip||[]){let a=itemById[id];if(!a)continue;attack+=a.attack||0;defense+=a.defense||0;range=Math.max(range,a.range||1);efficiency*=a.efficiency||1;}return {attack,defense,range,efficiency};}

export const resourceIcons = {
 food:['食物','🥕'], water:['淡水','💧'], wood:['木材','🌲'], stone:['石材','🪨'],
 clay:['黏土','🏺'], copper:['銅礦','🟠'], tin:['錫礦','◽'], iron:['鐵礦','⛏️'],
 gold:['金礦','🟡'], silver:['銀礦','⚪'], gem:['寶石','💎'], coal:['煤礦','⚫'],
 oil:['原油','🛢️'], gas:['天然氣','♨️'], steel:['鋼','🔩'], cement:['水泥','🧱'],
 plastic:['塑膠','🧴'], silicon:['矽','◈'], lithium:['鋰','🔋'], titanium:['鈦','⚙️'],
 rare:['稀土','🔮'], uranium:['鈾','☢️'], fusion:['核融合燃料','⚛️'], crystal:['水晶','🔷'], element:['元素精華','✦'],
};

export const deposits = {
 wood: {color:'#76ad5e', renewable:true},
 stone: {color:'#b1b9b7'},
 copper: {color:'#f09766'},
 tin: {color:'#c2e3da'},
 iron: {color:'#dd8576'},
 gold: {color:'#ffda63'},
 silver: {color:'#d9ecff'},
 gem: {color:'#72efdf'},
 coal: {color:'#817892'},
 clay: {color:'#cc9270'},
 oil: {color:'#827890'},
 gas: {color:'#adb2ed'},
 silicon: {color:'#a8a1dd'},
 lithium: {color:'#e8a7dd'},
 titanium: {color:'#93cced'},
 rare: {color:'#e198e5'},
 uranium: {color:'#bdf276'},
 crystal: {color:'#61d8f6'},
};
export const visibleResources = Object.keys(deposits);

export const buildings = {
 hall: {zh:'議事廳', en:'Hall', icon:'🏛️'},
 house: {zh:'住宅', en:'House', icon:'🏠', cost:{wood:10,stone:4}, days:5},
 farm: {zh:'農田', en:'Farm', icon:'🌾', cost:{wood:8}, days:4, tech:'farm'},
 lumberyard: {zh:'伐木場', en:'Lumberyard', icon:'🪵', cost:{wood:12,stone:6}, days:5},
 quarry: {zh:'礦場', en:'Quarry', icon:'⛏️', cost:{wood:12,stone:10}, days:6},
 workshop: {zh:'工坊', en:'Workshop', icon:'⚒️', cost:{wood:16,stone:10}, days:7, tech:'stone'},
 forge: {zh:'鐵匠鋪', en:'Forge', icon:'🔥', cost:{wood:16,stone:20,iron:4}, days:9, tech:'iron', requires:'workshop'},
 watchtower: {zh:'瞭望塔', en:'Watchtower', icon:'🛡️', cost:{wood:20,stone:16}, days:8},
 roost: {zh:'龍巢', en:'Dragon roost', icon:'🐉', cost:{wood:14,stone:18}, days:8, tech:'dragonflight', race:10},
};

export const weapons = {
 'stone blade': {zh:'石刃', en:'Stone blade', damage:4, cost:{wood:2,stone:3}, building:'workshop'},
 'bronze blade': {zh:'青銅刃', en:'Bronze blade', damage:8, cost:{wood:2,copper:3,tin:1}, building:'workshop', tech:'bronze'},
 'iron blade': {zh:'鐵劍', en:'Iron sword', damage:13, cost:{wood:2,iron:4,coal:1}, building:'forge', tech:'iron'},
 talons: {zh:'鍛造龍爪', en:'Forged talons', damage:15, cost:{iron:4,stone:4}, building:'roost', race:10},
};

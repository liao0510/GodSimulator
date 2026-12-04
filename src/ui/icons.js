import {sprite} from '../rendering/sprites.js';

export const interfaceIcons={
 terrain:'🏔️',climate:'🌦️',species:'👑',animals:'🐾',resources:'🌲',disasters:'🌋',powers:'✦',diplomacy:'🤝',
 undo:'↶',circle:'◯',square:'□',raise:'↑',lower:'↓',river:'≈',select:'🔍',new:'✧',saves:'▣',
 fit:'⊞',follow:'◎',territory:'⚑',historyButton:'◴',saveLocal:'↓',loadLocal:'↑',export:'↗',import:'↙',
};
export const terrainIcons=['🌊','◈','🏖️','🌿','🌲','🏔️','☀️','❄️','💧','🍃','🌋','🔮'];
export const disasterIcons=['🔥','◫','🌋','🌊','💦','☀️','❄️','☄️','☣️','🧟','☢️','👹','🔮','⚙️'];

export function addIcon(element,value){
 const icon=document.createElement('span');
 icon.className='option-icon';
 icon.setAttribute('aria-hidden','true');
 icon.textContent=value;
 element.prepend(icon);
}
export function addPortrait(element,id){
 const image=sprite(id),portrait=document.createElement('canvas');
 portrait.width=image.width;portrait.height=image.height;
 portrait.className='portrait';
 portrait.setAttribute('aria-hidden','true');
 portrait.getContext('2d').drawImage(image,0,0);
 element.prepend(portrait);
}

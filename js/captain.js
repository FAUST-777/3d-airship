export const nameLimit=20;
export const factions={
  boss:'荒闆財團',cat:'吸貓嚕狗集團',rift:'天空洞開採實業',bio:'兩隻雨傘生醫科技',
  tsmc:'TSMC台雞店餐飲集團',eco:'馬爾地夫環保集團',heavy:'2B9S生化重工',
};
export const fields={
  gender:['male','female'],
  hair:['shortHair','longHair','spikeHair','bobHair','braidHair'],
  hat:['none','pilotCap','goggles','catEars','crown'],
  glasses:['none','squareGlasses','roundGlasses','visor'],
  mask:['none','clothMask','respirator','scarf'],
  necklace:['none','goldChain','bluePendant','choker'],
};
export const avatarDefaults={gender:0,hair:0,hat:0,glasses:0,mask:0,necklace:0,eyes:'#73dae8',background:'#263f59'};
export function captainName(value){return typeof value==='string'?Array.from(value.trim()).slice(0,nameLimit).join('').trimEnd():'';}
export function normalizeCaptain(value){
  const name=captainName(value?.name);
  if(!name)return null;
  const avatar={...avatarDefaults};
  for(const [key,choices] of Object.entries(fields)){
    if(Number.isInteger(value.avatar?.[key])&&choices[value.avatar[key]]) avatar[key]=value.avatar[key];
  }
  for(const key of ['eyes','background'])if(typeof value.avatar?.[key]==='string'&&/^#[\da-f]{6}$/i.test(value.avatar[key]))avatar[key]=value.avatar[key];
  return {name,avatar,faction:Object.hasOwn(factions,value.faction)?value.faction:''};
}
export function paintAvatar(canvas,a,transparent=false){
  const c=canvas.getContext('2d'),r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  canvas.width=canvas.height=80;c.scale(2,2);c.imageSmoothingEnabled=false;
  if(!transparent){
    r(0,0,40,40,a.background);
    r(0,30,40,10,'#08152640');r(3,8,2,2,'#ffffff36');r(33,6,2,2,'#ffffff51');r(30,13,1,1,'#ffffff64');r(8,26,1,1,'#ffffff36');
  }
  const line='#192131',skin='#edb88e',shadow='#b77964',hair=['#473341','#442d40','#814e38','#252c47','#593d34'][a.hair];
  r(10,12,20,a.hair===1||a.hair===4?21:10,line);r(11,12,18,a.hair===1||a.hair===4?20:9,hair);
  r(9,33,22,7,line);r(6,36,28,4,line);r(10,34,20,6,'#43687d');r(7,37,26,3,'#345467');
  r(11,34,5,6,'#658499');r(24,34,5,6,'#658499');r(18,30,4,8,shadow);
  r(12,14,16,15,line);r(14,29,12,3,line);r(13,15,14,13,skin);r(15,28,10,2,skin);
  r(11,21,2,4,shadow);r(27,21,2,4,shadow);r(13,25,1,3,shadow);r(26,25,1,3,shadow);
  r(14,13,12,4,hair);
  if(a.hair===0){r(14,10,12,3,hair);r(12,14,3,5,hair);r(24,14,4,4,hair);}
  if(a.hair===1){r(10,15,3,17,hair);r(27,15,3,17,hair);r(14,12,8,5,hair);r(13,15,4,5,hair);r(11,28,2,4,'#78505d');}
  if(a.hair===2){for(const [x,y,h] of [[13,11,5],[16,8,7],[20,9,7],[24,11,5]])r(x,y,4,h,hair);r(13,15,4,3,'#a9714d');}
  if(a.hair===3){r(11,13,4,10,hair);r(25,13,4,10,hair);r(12,13,15,5,hair);r(21,14,5,2,'#485175');}
  if(a.hair===4){r(12,13,13,4,hair);for(let i=0;i<4;i++)r(27+i%2,20+i*3,4,3,i%2?'#9b6a51':hair);}
  for(const x of [15,22]){r(x,21,4,3,'#fff0d4');r(x+1,21,2,3,a.eyes);r(x+2,22,1,2,line);if(a.gender)r(x,20,4,1,line);}
  r(19,25,2,2,shadow);r(18,28,4,1,a.gender?'#ab545e':'#85534d');
  if(a.glasses===1||a.glasses===2){
    for(const x of [14,22]){
      r(x+(a.glasses===2?1:0),20,a.glasses===2?5:6,1,line);r(x,21,1,3,line);
      r(x+5,21,1,3,line);r(x+1,24,4,1,line);
    }
    r(20,21,2,1,line);
  }
  if(a.glasses===3){r(13,20,14,5,'#26364b');r(14,21,12,2,'#5c9cba');r(17,21,5,1,'#afe6ef');}
  if(a.mask===1){r(13,25,14,4,'#566e85');r(16,29,8,2,'#566e85');r(16,26,8,1,'#96acbe');}
  if(a.mask===2){r(13,25,14,5,'#29394b');r(16,27,8,4,'#586b7e');r(18,27,1,3,line);r(21,27,1,3,line);}
  if(a.mask===3){r(13,27,14,3,'#a85555');r(16,29,10,2,'#793a47');r(23,31,3,5,'#a85555');}
  if(a.necklace){const color=['','#f0c160','#74d4f0','#302f43'][a.necklace];r(16,34,2,1,color);r(22,34,2,1,color);r(18,35,4,1,color);r(19,36,2,2,color);}
  r(14.5,18.5,4,.5,'#9a6559');r(21.5,18.5,4,.5,'#9a6559');
  r(14.5,24.5,2.5,.5,'#eda08f');r(23,24.5,2.5,.5,'#eda08f');
  if(a.glasses!==3)for(const x of [16,23])r(x,21.5,.5,.5,'#ffffff');
  r(19.5,25,.5,1,'#ffd0aa');r(12.5,35.5,1,.5,'#bfdbe7');r(26,37,1,.5,'#a3c5d6');
  if(a.hat===1){r(12,8,16,7,line);r(13,9,14,5,'#708eaf');r(10,14,20,2,'#304960');r(19,10,2,2,'#f5c980');}
  if(a.hat===2){r(12,12,16,4,'#674743');for(const x of [13,22]){r(x,10,5,5,line);r(x+1,11,3,3,'#72c1d4');}}
  if(a.hat===3){r(11,7,5,7,line);r(24,7,5,7,line);r(12,9,3,3,'#d77e8d');r(25,9,3,3,'#d77e8d');r(13,13,14,2,line);}
  if(a.hat===4){r(13,10,14,5,'#c99342');for(const x of [13,19,25])r(x,7,2,4,'#e7b95a');r(19,11,2,2,'#ff7683');}
}

export function paintFullCaptain(canvas,a){
  const head=document.createElement('canvas');paintAvatar(head,a,true);
  canvas.width=80;canvas.height=124;
  const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
  c.drawImage(head,0,0);
  const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  for(const x of [14,52]){
    r(x,78,12,20,'#192131');r(x+2,78,8,15,'#496d82');r(x+2,93,8,6,'#c39777');
  }
  r(22,79,36,18,'#172635');r(24,79,32,14,'#41647a');
  r(24,87,32,4,'#1d2739');r(37,86,6,6,'#ddb87d');
  for(const x of [24,44]){
    r(x,95,13,19,'#202c41');r(x+2,96,8,12,'#45546b');
    r(x-2,110,16,10,'#192131');r(x,112,11,3,'#5d7685');
  }
  r(28,77,6,2,'#79a1b1');r(47,77,4,2,'#79a1b1');
}

// Airship port of Meowoof Knights' Nautilus dive mode.
// The original 3D flight, ship catalog, upgrade tree, skills and combat loop are reused.
let mode;
let confirmTarget=null;
const MONSTERS = [
  'frogking','hydra','bigworm','mspider','cerberus','lavacrab','firespider','tortoise','amm','isopod','nautilus','rjelly','angler','cwhale','bdragon','wdragon','tardi','gshark','plobster','soctopus','seaslug','deepdread','steamClam','steamCrab','steamMantis',
  'pjelly','octo','ammo','urchin','crabby','miniammo','tropfish','archer','lionfish','blowfish','coela','moray','mstar','barnspider','frog','croc'
];
const NAMES={
  frogking:'雲沼蛙王',hydra:'多首雲蛇',bigworm:'浮島巨蟲',mspider:'機械蛛王',cerberus:'三首天犬',lavacrab:'熔岩蟹王',firespider:'焰絲蛛王',tortoise:'古岩龜王',amm:'彈殼蜂母',isopod:'巨型甲蟲王',nautilus:'鸚鵡螺守衛',rjelly:'雷光水母王',angler:'深空燈籠魚王',cwhale:'雲海巨鯨',bdragon:'黑龍',wdragon:'白龍王',tardi:'星際水熊蟲',gshark:'蒸氣大白鯊',plobster:'蒸氣紫龍蝦',soctopus:'蒸氣大章魚',seaslug:'蒸氣海蛞蝓',deepdread:'遠古深海恐懼',steamClam:'蒸氣蚌殼精',steamCrab:'蒸氣螃蟹',steamMantis:'蒸氣螳螂蝦',
  pjelly:'浮雲水母',octo:'小章魚',ammo:'砲彈蟲',urchin:'刺球怪',crabby:'小螃蟹',miniammo:'迷你砲彈蟲',tropfish:'彩鰭飛魚',archer:'雲箭魚',lionfish:'獅子魚',blowfish:'氣球河豚',coela:'古代腔棘魚',moray:'裂隙海鰻',mstar:'機械海星',barnspider:'藤壺蛛',frog:'浮島蛙',croc:'天空鱷'
};
const TREES={msl:'飛彈蜂巢',drone:'列印無人艇',main:'主炮歡迎',gun:'副炮白刃戰',whale:'鯨魚堡壘'};
function pixelMonster(id,frame=0,pose='idle'){
  const c=document.createElement('canvas');c.width=80;c.height=52;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
  const seed=[...id].reduce((a,ch)=>a+ch.charCodeAt(0),0),pal=['#6c526a','#8e6b7e','#b78683','#d6a58a','#4a4059'];
  const main=pal[seed%pal.length],shade=pal[(seed+2)%pal.length],ink='#352b3b',step=frame%4,walk=pose==='walk'||pose==='run';
  const r=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
  // Crisp, stepped cloud-creature silhouette shared across the enemy roster.
  r(18,18,43,23,ink);r(22,16,35,24,main);r(26,12,26,8,ink);r(29,14,20,6,shade);
  r(9,22,13,9,ink);r(12,24,9,5,main);r(55,21,17,8,ink);r(60,23,13,4,shade);
  r(24,37,8,7,ink);r(27,39,4,6,walk&&step%2?shade:main);r(43,37,8,7,ink);r(46,39,4,6,walk&&step%2?main:shade);
  r(29,20,6,7,'#fff1cf');r(31,22,3,4,'#281f30');r(42,20,6,7,'#fff1cf');r(44,22,3,4,'#281f30');
  if(id.includes('dragon')||id==='frogking'){r(16,11,11,9,ink);r(19,13,7,7,shade);r(48,11,13,9,ink);r(50,13,9,7,main);}
  if(pose==='attack'||pose==='hurt'){r(65,29,9,5,'#9bf4ff');r(68,26,4,3,'#fff0aa');}
  if(pose==='hurt')r(20,10,6,3,'#ff7d85');
  return c;
}
function missileArt(kind='s_swarm'){
  const c=document.createElement('canvas');c.width=48;c.height=24;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
  x.fillStyle='#273847';x.fillRect(8,7,28,10);x.fillRect(4,10,7,4);x.fillRect(32,5,6,4);x.fillRect(32,15,6,4);
  const col=kind.includes('drill')?'#e3b359':kind.includes('bio')?'#7bdd83':kind.includes('cruise')?'#eaa6df':'#80dcf5';
  x.fillStyle=col;x.fillRect(13,9,21,6);x.fillRect(35,9,7,6);x.fillStyle='#fff0c2';x.fillRect(40,10,4,4);x.fillStyle='#f4744e';x.fillRect(6,11,4,3);return c;
}
function modalRoot(){return document.querySelector('#flight-modal');}
function modal(html){const d=modalRoot();document.querySelector('#flight-modal-content').innerHTML=html;if(!d.open)d.showModal();}
function closeModal(){const d=modalRoot();if(d.open)d.close();}
function interior(){
  modal(`<section class="sky-interior"><header><div><small>FLOATING KINGDOM · AIRSHIP</small><h2>🛠 船內整備間</h2><p>飛空艇停泊在雲島上。和船員交談、調整裝備，再從甲板出發。</p></div><button class="btn" data-close>×</button></header>
  <div class="sky-npcs">
    <button data-flight="parts"><span>🧑‍🔧</span><b>卡蒂雅</b><small>船體與配件商店</small></button>
    <button data-flight="weapons"><span>🧑‍✈️</span><b>約翰斯</b><small>武器工坊</small></button>
    <button data-flight="skills"><span>🧑‍💻</span><b>歌迪斯</b><small>技能配置與技能點</small></button>
    <button data-flight="upgrades"><span>🪖</span><b>機殼 99 課</b><small>飛艇性能強化</small></button>
    <button data-flight="training"><span>🪵</span><b>木頭訓練場</b><small>木人試射與傷害測試</small></button>
    <button data-flight="records"><span>📜</span><b>航行紀錄</b><small>深度、戰果與獎金</small></button>
  </div><footer><p>🧑‍✈️ 船長「${escapeText((window.G.S.abyssCaptainName)||'船長')}」：所有船件、技能與升級都會記錄在你的本機存檔。</p><button class="btn gold" data-flight="launch">☁️ 駛向天空群島</button></footer></section>`);
}
function escapeText(s){return String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function training(){
  const A=mode?.state();const st=mode?.stats?.()||{},eq=A?.equipment||{};
  const weapons=['main','gun','missile'].reduce((n,s)=>n+(Array.isArray(eq[s])?eq[s].filter(Boolean).length:Number(!!eq[s])),0);
  modal(`<section class="sky-training"><header><div><small>WOODEN TARGET RANGE</small><h2>🪵 木頭訓練場</h2></div><button class="btn" data-close>×</button></header>
    <p>在安全空域測試目前船裝火力。訓練木人不會反擊，也不會掉落金幣或任務物品。</p>
    <div class="sky-dummy" aria-label="木頭訓練人形靶"><i></i><b>✦</b><i></i><span>木頭訓練木人</span></div>
    <div class="sky-teststats"><span>船體 HP <b>${Math.round(st.hp||0)}</b></span><span>基礎攻擊 <b>${Math.round(st.atk||0)}</b></span><span>武器 DPS <b id="sky-dps">0</b></span><span>累計傷害 <b id="sky-total">0</b></span></div>
    <div class="mbtns"><button class="btn" data-close>返回整備間</button><button class="btn gold" id="sky-fire">🚀 試射 10 秒</button></div></section>`);
  const btn=document.querySelector('#sky-fire');let timer,damage=0;
  btn.onclick=()=>{btn.disabled=true;btn.textContent='試射中…';const dps=Math.max(0,Number(st.atk||20)*((st.dmgP||0)+1)*((st.aspd||0)+1)*(1+(st.crit||.05)*((st.critDmg||1.5)-1))*weapons*.72);document.querySelector('#sky-dps').textContent=Math.round(dps).toLocaleString();let elapsed=0;timer=setInterval(()=>{elapsed+=.25;damage+=dps*.25;const total=document.querySelector('#sky-total');if(total)total.textContent=Math.round(damage).toLocaleString();if(elapsed>=10){clearInterval(timer);if(btn.isConnected){btn.disabled=false;btn.textContent='🚀 再試射 10 秒';}}},250);};
}
export function installSkyMode(api){
  const G=window.G=window.G||{};
  const labels=new Map([['鸚鵡螺號 II・深淵下潛','浮空國度・天空遠航'],['鸚鵡螺號 II','浮空國度飛空艇'],['鸚鵡螺號','飛空艇'],['開始下潛','開始遠航'],['下潛深度','航行高度'],['下潛紀錄','航行紀錄'],['最深紀錄','最高航行紀錄'],['危險度','空域危險度'],['鸚鵡螺技能','飛空艇技能'],['深淵 Boss','天空 Boss'],['深淵','雲海'],['下潛','飛行']]);
  G.t=(s,p={})=>String(s).replace(/\{(\w+)\}/g,(_,k)=>p[k]??`{${k}}`).replace(/鸚鵡螺號 II・深淵下潛|鸚鵡螺號 II|鸚鵡螺號|開始下潛|下潛深度|下潛紀錄|最深紀錄|危險度|鸚鵡螺技能|深淵 Boss|深淵|下潛/g,m=>labels.get(m)||m);
  const save=()=>api.save();
  const S={get gold(){return api.getState().credits;},set gold(v){api.getState().credits=Math.max(0,Math.floor(Number(v)||0));save();},get abyss(){const s=api.getState();return s.flightMode||(s.flightMode={});},set abyss(v){api.getState().flightMode=v||{};save();},get abyssCaptainName(){return api.getState().captain?.name||'船長';}};
  G.S=S;
  G.D={MOBS:Object.fromEntries(MONSTERS.map(id=>[id,{n:NAMES[id]||id,h:id==='deepdread'||id.includes('dragon')?4:2}]))};
  G.A={mob:(id,frame,pose)=>pixelMonster(id,frame,pose),missile:missileArt};
  G.UI={modal,closeModal,busy:()=>modalRoot().open||document.querySelector('#settings-dialog').open||document.querySelector('#captain-dialog').open,settings:()=>{closeModal();api.openSettings();},toast:message=>api.toast(message),confirm:(message,button)=>{confirmTarget=button;modal(`<section class="sky-confirm"><h2>請確認</h2><p>${escapeText(message)}</p><div class="mbtns"><button class="btn" data-close>取消</button><button class="btn gold" data-confirm-yes>確認</button></div></section>`);return false;}};
  G.game=G.game||{};G.game.save=save;
  let ready;
  const load=()=>ready||(ready=import('../abyss/js/dive.js').then(m=>{mode=m;G.AD={startMenu:m.startMenu,start:(d)=>m.begin(d),stop:m.stop,active:m.active,shop:m.shop,skills:m.skills,upgrades:m.upgrades,records:m.records,tick:m.tick,state:m.state,stats:m.stats};return m;}));
  document.addEventListener('click',async e=>{
    if(e.target.closest('[data-confirm-yes]')){const retry=confirmTarget;confirmTarget=null;closeModal();retry?.click();return;}
    if(e.target.closest('[data-close]')){e.preventDefault();closeModal();return;}
    const b=e.target.closest('[data-flight]');if(!b)return;
    e.preventDefault();const action=b.dataset.flight;
    if(action==='training'){await load();training();return;}
    if(action==='launch'){const m=await load();closeModal();m.startMenu();return;}
    const m=await load();closeModal();
    if(action==='parts')m.shop('parts');else if(action==='weapons')m.shop('weapons');else if(action==='skills')m.skills();else if(action==='upgrades')m.upgrades();else if(action==='records')m.records();
  });
  document.querySelector('#flight-modal').addEventListener('click',e=>{if(e.target===e.currentTarget)closeModal();});
  let badge;
  function showCaptain(){
    const c=api.captain();if(!c)return;
    let root=document.querySelector('#abyss');if(!root)return;
    badge=root.querySelector('.sky-captain');if(!badge){badge=document.createElement('div');badge.className='sky-captain';badge.innerHTML='<canvas width="64" height="64"></canvas><b></b>';root.append(badge);}
    api.paintAvatar(badge.querySelector('canvas'),c.avatar);badge.querySelector('b').textContent=c.name;
  }
  return {interior,active:()=>!!mode?.active(),tick(){if(mode?.active()){showCaptain();mode.tick();}}};
}

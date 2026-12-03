// 浮空國度：讓《貓狗裝盔甲》新鸚鵡螺號的程式（abyss/js/*、knight/*）直接在這裡跑
//   G.S 存檔、G.UI（視窗、提示、確認、輸入）、G.game.save、設定（語言、配樂、匯出入）、天空用語
window.G = window.G || {};
(function () {
const G = window.G, $ = s => document.querySelector(s);
const SAVE = 'floating-kingdom-save-v1', PREF = 'floating-kingdom-settings', OLD = 'neon-freight-3d.save.v1';
const t = (s, p) => G.t(s, p);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
G.esc = esc;

// ── 天空用語：深淵 → 雲海、下潛 → 遠航、鸚鵡螺號 → 飛空艇 ─────────────────────
const KEY = { '浮上返回': { 'zh-TW': '船內整備', 'zh-CN': '船内整备', en: 'Ship interior', ja: '船内整備', ko: '선내 정비' },
  '鸚鵡螺號 II・深淵下潛': { 'zh-TW': '浮空國度・天空遠航', 'zh-CN': '浮空国度・天空远航', en: 'Floating Kingdom · Sky Voyage', ja: '浮空国度・天空の航海', ko: '부유 왕국 · 하늘 항해' } };
const SWAP = {
  'zh-TW': [['新鸚鵡螺號', '飛空艇'], ['鸚鵡螺號 II', '飛空艇'], ['鸚鵡螺號', '飛空艇'], ['鸚鵡螺', '飛空艇'], ['深淵下潛', '天空遠航'], ['下潛深度', '航行高度'], ['最深紀錄', '最遠紀錄'], ['下潛', '遠航'], ['深淵', '雲海'], ['深海', '天空'], ['海底', '雲端'], ['潛艇', '飛艇'], ['浮上', '返航']],
  'zh-CN': [['新鹦鹉螺号', '飞空艇'], ['鹦鹉螺号 II', '飞空艇'], ['鹦鹉螺号', '飞空艇'], ['鹦鹉螺', '飞空艇'], ['深渊下潜', '天空远航'], ['下潜深度', '航行高度'], ['最深纪录', '最远纪录'], ['下潜', '远航'], ['深渊', '云海'], ['深海', '天空'], ['海底', '云端'], ['潜艇', '飞艇'], ['浮上', '返航']],
  en: [['new Nautilus', 'airship'], ['New Nautilus', 'Airship'], ['The Nautilus II', 'The airship'], ['Nautilus II', 'Airship'], ['The Nautilus', 'The airship'], ['Nautilus', 'Airship'], ['Dive depth', 'Altitude'], ['Best depth', 'Best altitude'], ['Deep-Sea', 'Sky'], ['deep sea', 'sky'], ['Abyss', 'Sky'], ['abyss', 'sky'], ['Dive', 'Voyage'], ['dive', 'voyage'], ['submarine', 'airship'], ['Submarine', 'Airship']],
  ja: [['新ノーチラス号', '飛空艇'], ['ノーチラス号', '飛空艇'], ['ノーチラス', '飛空艇'], ['深淵', '雲海'], ['潜航深度', '航行高度'], ['潜航', '航海'], ['深海', '天空'], ['潜水艦', '飛空艇']],
  ko: [['새 노틸러스호', '비공정'], ['노틸러스호', '비공정'], ['노틸러스', '비공정'], ['심연', '구름바다'], ['잠항', '항해'], ['심해', '하늘'], ['잠수함', '비공정']],
};
const t0 = G.t;
G.t = (s, p) => {
  if (s != null && KEY[s]) { let r = KEY[s][G.lang] || KEY[s].en; if (p) r = r.replace(/\{(\w+)\}/g, (m, k) => (p[k] == null ? m : p[k])); return r; }
  let r = t0(s, p); for (const [a, b] of SWAP[G.lang] || []) if (r.includes(a)) r = r.split(a).join(b); return r;
};

// ── 存檔 ─────────────────────────────────────────────────────────
const getLocal = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const NEW = () => ({ v: 1, gold: 77777, abyss: {}, hero: null, seen: {} });
G.game = {
  load() {
    let S = getLocal(SAVE);
    if (!S) { S = NEW(); const old = getLocal(OLD); if (old && old.state) { S.gold = Math.max(S.gold, old.state.credits | 0); if (old.state.flightMode && old.state.flightMode.equipment) S.abyss = old.state.flightMode; } }
    G.S = Object.assign(NEW(), S); delete G.S.cans; G.S.seen ||= {};
    const AB = G.S.abyss; // 第 9 輪：艦隊改照騎士版——舊的 4～6 號船 key（fourth／fifth／sixth）換成 ship4～6，陣形拿掉
    if (AB) { for (const [o, n] of [['fourth', 'ship4'], ['fifth', 'ship5'], ['sixth', 'ship6']]) if (AB[o]) { if (!(AB[n] && AB[n].owned)) AB[n] = AB[o]; delete AB[o]; } delete AB.formation; }
    return G.S;
  },
  save() { try { localStorage.setItem(SAVE, JSON.stringify(G.S)); } catch (e) { /* 無痕模式 */ } },
  mood() { return G.AD && G.AD.active() ? G.AD.mood() : 'service'; },
  reset() { localStorage.removeItem(SAVE); location.reload(); },
};
G.settings = Object.assign({ bgmOn: true, bgmVol: 50 }, getLocal(PREF) || {});
const savePref = () => { try { localStorage.setItem(PREF, JSON.stringify(Object.assign({}, G.settings, { lang: G.lang }))); } catch (e) { /* */ } };

// ── 介面：視窗、提示、確認（不用瀏覽器原生 confirm）──────────────────────
const UI = G.UI = { lock: false };
UI.toast = (m, cls) => { const box = $('#toast'), el = document.createElement('div'); el.className = cls || ''; el.textContent = m; box.appendChild(el); while (box.children.length > 4) box.firstChild.remove(); setTimeout(() => el.remove(), 3000); };
UI.modal = (html, lock) => { $('#modalBody').innerHTML = html; $('#modal').hidden = false; UI.lock = !!lock; };
UI.closeModal = () => { $('#modal').hidden = true; UI.lock = false; };
let askPass = null, askBox = null;
const sameEl = el => { if (el.isConnected) return el; const sel = [...el.attributes].filter(a => a.name.startsWith('data-')).map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join(''); return sel ? document.querySelector(sel) : null; };
function ask(msg, el, input) {
  if (!askBox) { askBox = document.createElement('div'); askBox.id = 'askbox'; askBox.hidden = true; document.body.appendChild(askBox); for (const k of ['pointerdown', 'pointerup', 'click', 'keydown']) askBox.addEventListener(k, e => e.stopPropagation()); }
  askBox.innerHTML = `<div class="askin"><p>${esc(msg).replace(/\n/g, '<br>')}</p>${input != null ? `<input class="askinput" maxlength="40" value="${esc(input)}">` : ''}<div class="mbtns"><button class="btn" data-ask="0">${t('取消')}</button><button class="btn gold" data-ask="1">${t('確定')}</button></div></div>`;
  askBox.hidden = false; const inp = askBox.querySelector('.askinput'); if (inp) { inp.focus(); inp.select(); }
  const done = ok => { const v = inp ? inp.value : true; askBox.hidden = true; askBox.innerHTML = ''; if (!ok) return; const b = sameEl(el); if (!b) return; askPass = { el: b, v }; b.click(); askPass = null; };
  askBox.onclick = e => { const b = e.target.closest('[data-ask]'); if (b) done(b.dataset.ask === '1'); else if (e.target === askBox) done(false); };
  askBox.onkeydown = e => { if (e.key === 'Enter') done(true); if (e.key === 'Escape') done(false); };
}
UI.confirm = (msg, el) => { if (askPass && askPass.el === el) return true; ask(msg, el); return false; };
UI.prompt = (msg, def, el) => { if (askPass && askPass.el === el) return askPass.v; ask(msg, el, def || ''); return null; };
UI.asking = () => !!(askBox && !askBox.hidden);
UI.busy = () => UI.asking() || !$('#modal').hidden;
// 拖曳被動技能：「被動」學了就有效（最多跳 3 次）
let pasW = null;
UI.pasWatch = (e, key) => { if ((G.S.seen?.[key] || 0) < 3) pasW = { x: e.clientX, y: e.clientY, key }; };
addEventListener('pointermove', e => {
  if (!pasW || Math.hypot(e.clientX - pasW.x, e.clientY - pasW.y) < 8) return;
  const seen = (G.S.seen ||= {}), key = pasW.key; pasW = null; seen[key] = (seen[key] || 0) + 1; G.game.save();
  document.querySelector('.pas-tip')?.remove();
  const tip = Object.assign(document.createElement('div'), { className: 'pas-tip', innerHTML: `<b>「${t('被動')}」${t('學了就有效')}</b><small>${t('不用拖進技能列')}</small>` });
  tip.style.left = Math.min(innerWidth - 120, Math.max(120, e.clientX)) + 'px'; tip.style.top = Math.max(60, e.clientY - 20) + 'px'; document.body.appendChild(tip); setTimeout(() => tip.remove(), 2400);
});
addEventListener('pointerup', () => { pasW = null; });
UI.hud = () => { const g = $('#gold'); if (g && G.S) g.textContent = `💰 ${Math.floor(G.S.gold).toLocaleString()}`; };

// ── 設定：語言、配樂、存檔匯出／匯入、重新開始 ───────────────────────────
UI.settings = () => {
  UI.modal(`<h2>⚙ ${t('設定')}</h2>
    <div class="krow"><b>🌐 ${t('語言')}</b><div class="chips">${G.LANGS.map(l => `<button class="chip2 ${G.lang === l.id ? 'on' : ''}" data-set="lang:${l.id}">${l.n}</button>`).join('')}</div></div>
    <div class="krow"><b>🎵 ${t('背景音樂')}</b><div class="chips"><button class="chip2 ${G.settings.bgmOn !== false ? 'on' : ''}" data-set="bgm:1">${t('開')}</button><button class="chip2 ${G.settings.bgmOn === false ? 'on' : ''}" data-set="bgm:0">${t('關')}</button>
      <input type="range" min="0" max="100" value="${G.settings.bgmVol}" data-setvol></div></div>
    <div class="krow"><b>💾 ${t('存檔')}</b><div class="chips"><button class="btn sm" data-set="export">⬇ ${t('匯出存檔')}</button><button class="btn sm" data-set="import">⬆ ${t('匯入存檔')}</button><button class="btn sm" data-set="reset">🗑 ${t('重新開始')}</button></div></div>
    <div class="krow"><b>🔮 ${t('神秘模式')}</b><div class="chips"><button class="btn sm" data-set="secret">${t('輸入神秘代碼')}</button></div></div>
    <p class="dim small">${t('浮空國度：玩法、船件、技能、NPC、美術都來自《貓狗裝盔甲》的新鸚鵡螺號，只是改在天空與浮空島之間航行。')}</p>
    <div class="ogames"><div class="oglabel">🎮 ${t('作者其他遊戲')}</div><div class="oglist"><a class="oglink" href="https://meowoof-knights.vercel.app" target="_blank" rel="noopener noreferrer">🛡️ ${t('貓狗裝盔甲')}</a><a class="oglink" href="https://meowoof-shop-2.vercel.app" target="_blank" rel="noopener noreferrer">🐱 ${t('喵汪星人吸貓擼狗店')}</a><a class="oglink" href="https://star-freight-game.vercel.app" target="_blank" rel="noopener noreferrer">🚀 ${t('星際貨運')}</a><a class="oglink" href="https://maldives-before-i-die.vercel.app" target="_blank" rel="noopener noreferrer">🏝️ ${t('死前去一趟馬爾地夫')}</a><a class="oglink" href="https://zombie-king.vercel.app" target="_blank" rel="noopener noreferrer">🧟 ${t('殭屍之王')}</a><a class="oglink" href="https://sky-rift-idle.vercel.app" target="_blank" rel="noopener noreferrer">☁️ ${t('天空裂洞物語')}</a></div></div><div class="mbtns"><button class="btn gold" data-close>${t('關閉')}</button></div>`);
};
document.addEventListener('click', e => {
  if (e.target.closest('[data-close]')) { UI.closeModal(); return; }
  const b = e.target.closest('[data-set]'); if (!b) return;
  const [k, v] = b.dataset.set.split(':');
  if (k === 'lang') { G.lang = v; savePref(); location.reload(); }
  if (k === 'bgm') { G.settings.bgmOn = v === '1'; savePref(); UI.settings(); }
  if (k === 'export') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(G.S)], { type: 'application/json' })); a.download = 'floating-kingdom-save.json'; a.click(); }
  if (k === 'import') { const inp = Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json' }); inp.onchange = async () => { try { const S = JSON.parse(await inp.files[0].text()); if (!S || typeof S !== 'object') throw 0; localStorage.setItem(SAVE, JSON.stringify(S)); location.reload(); } catch (err) { UI.toast(t('存檔格式不對')); } }; inp.click(); }
  if (k === 'secret') { const v = UI.prompt(t('輸入神秘代碼'), '', b); if (v == null) return; if (String(v).trim() === '7777777') secret(); else UI.toast(t('代碼不對')); }
  if (k === 'reset') { if (!UI.confirm(t('確定要刪除存檔、重新開始嗎？'), b)) return; G.game.reset(); }
});
// ── 神秘模式：代碼 7777777 → 💰999,999＋全部船件／武器買好＋技能全點滿＋機殼99課全滿 ──────────
async function secret() {
  try {
    const m = await G.AD.load(), SD = await import('../abyss/js/skilldata.js'), { parts } = await import('../abyss/js/catalog.js');
    const A = m.state();
    G.S.gold = (G.S.gold || 0) + 999999;
    A.owned = [...new Set([...A.owned, ...Object.keys(parts)])];
    for (const id of Object.keys(SD.SKILLS)) A.skills[id] = SD.SKILL_MAX;
    const need = SD.spUsed(A); if (SD.spTotal(A) < need) A.spBought += need - SD.spTotal(A);
    for (const u of SD.UPG) A.upg[u.id] = u.max;
    A.hp = m.stats(A.equipment).hp;
    G.game.save(); UI.hud(); UI.closeModal();
    UI.toast(t('🔮 神秘模式啟動：💰999,999、全部船件買好、技能全點滿'));
  } catch (e) { console.error(e); UI.toast(t('神秘模式啟動失敗')); }
}
G.secret = secret;
document.addEventListener('input', e => { if (e.target.matches('[data-setvol]')) { G.settings.bgmVol = +e.target.value; savePref(); } });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal' && !UI.lock) UI.closeModal(); });
})();

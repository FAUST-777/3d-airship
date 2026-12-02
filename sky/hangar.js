// 浮空國度：船內整備（G.HG）——走進飛空艇的船艙，跟船員說話買零件、配技能、強化、去木頭訓練場、出航
//   船艙的 3D 場景、機器、NPC 像素圖、對話都是《貓狗裝盔甲》新鸚鵡螺號的原版（sky/gen-ship.js 自動抽出來的）
//   主角＝騎士遊戲的「夥伴」紙娃娃（男／女、膚色、髮色、盔甲、身體、披風、頭飾）
window.G = window.G || {};
(function () {
const T = window.THREE, HG = G.HG = {}, t = (s, p) => G.t(s, p), $ = s => document.querySelector(s);
const ROOM = { x0: -48, x1: 48, z0: -1040, z1: -976 }, START = [0, -981];
let renderer, scene, camera, view, ray = new T.Raycaster(), cloudBanks = [], cloudGeo, cloudMat;
const solids = [], picks = [], labels = [], sprites = [];
// ── 給 gen-ship.js 用的小工具（跟騎士遊戲 world.js 的 W 一樣的寫法）────────────
const texCache = new Map();
function tex(canvas, repeat) {
  if (!repeat && texCache.has(canvas)) return texCache.get(canvas);
  const x = new T.CanvasTexture(canvas); x.magFilter = x.minFilter = T.NearestFilter; x.generateMipmaps = false; x.colorSpace = T.SRGBColorSpace;
  if (repeat) { x.wrapS = x.wrapT = T.RepeatWrapping; x.repeat.set(repeat[0], repeat[1]); } else texCache.set(canvas, x);
  return x;
}
function spr(canvas, h, x, z, y = 0) { const s = new T.Sprite(new T.SpriteMaterial({ map: tex(canvas), alphaTest: .5 })); s.center.set(.5, 0); s.scale.set(h * canvas.width / canvas.height, h, 1); s.position.set(x, y, z); s.userData.h = h; scene.add(s); sprites.push(s); return s; }
function setSpr(s, canvas) { const m = tex(canvas); if (s.material.map !== m) s.material.map = m; s.scale.set(s.userData.h * canvas.width / canvas.height, s.userData.h, 1); }
function shadow(x, z, r) { const m = new T.Mesh(new T.CircleGeometry(r, 12), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .18, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .03, z); scene.add(m); return m; }
function box(x, y, z, w, h, d, color, solid) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color })); m.position.set(x, y + h / 2, z); scene.add(m); if (solid) solids.push({ x0: x - w / 2 - .2, x1: x + w / 2 + .2, z0: z - d / 2 - .2, z1: z + d / 2 + .2 }); return m; }
function patch(canvas, x, z, w, d, rep, y = .01) { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshLambertMaterial({ map: tex(canvas, rep) })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); scene.add(m); return m; }
G.W = { box, patch, spr, setSpr, shadow, tex, solid: o => solids.push(o), pickable: (obj, k) => picks.push({ obj, k }), unpick: () => {}, get scene() { return scene; } };

// ── NPC ─────────────────────────────────────────────────────────
const FN = { abDusk: '🌊', abKatya: '🛠', abJohns: '🔫', abGordis: '⚓', abShop: '🚢' };
const npcs = [];
function addNpc(k, p, art) {
  const s = spr(art(0), p.h || 1.6, p.x, p.z); shadow(p.x, p.z, .4); picks.push({ obj: s, k });
  solids.push({ x0: p.x - .35, x1: p.x + .35, z0: p.z - .3, z1: p.z + .3 });
  npcs.push({ k, p, s, art, f: 0 });
  label(k, (FN[k] || (k.startsWith('abSq_') ? '🔧' : '')) + ' ' + t(p.n), p.x, Math.max(p.labelH || 2.6, (p.h || 1.6) + 1.2), p.z, !!(FN[k] || k.startsWith('abSq_')));
}
function label(k, text, x, y, z, fn) {
  const el = document.createElement('div'); el.className = 'wlabel' + (fn ? ' fn-npc' : ''); el.textContent = text; $('#labels').appendChild(el);
  el.addEventListener('pointerdown', e => { if (G.UI.busy()) return; e.stopPropagation(); go(k); });
  labels.push({ el, v: new T.Vector3(x, y, z) });
}
const sqName = id => (G.D.TD_SQUAD?.[id]?.n || id).replace(/^「.*?」/, '');

// ── 主角（夥伴紙娃娃）─────────────────────────────────────────────
let hero = null, heroSh = null;
const P = { x: START[0], z: START[1], path: [], face: 1, ft: 0, f: 0, want: null };
const heroFrameCache = new Map();
const heroArt = (pose, f) => {
  const cfg = G.S.hero || G.D.MATE_DEFAULT, key = JSON.stringify([cfg, P.face, pose, f]);
  if (!heroFrameCache.has(key)) {
    const c = G.A.mate(cfg, f, pose); heroFrameCache.set(key, P.face < 0 ? G.A.flip(c) : c);
  }
  return heroFrameCache.get(key);
};
HG.refreshHero = () => { if (hero) setSpr(hero, heroArt('idle', 0)); };

// ── 找路：0.5 公尺一格，船艙裡的家具、欄杆、NPC 都繞開 ───────────────────────
const CELL = .5, GW = Math.round((ROOM.x1 - ROOM.x0) / CELL), GH = Math.round((ROOM.z1 - ROOM.z0) / CELL);
let grid = null;
const blockedAt = (x, z) => x < ROOM.x0 + 1 || x > ROOM.x1 - 1 || z < ROOM.z0 + 1 || z > ROOM.z1 - 1 || solids.some(s => x > s.x0 - .25 && x < s.x1 + .25 && z > s.z0 - .25 && z < s.z1 + .25);
function buildGrid() { grid = new Uint8Array(GW * GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) grid[j * GW + i] = blockedAt(ROOM.x0 + (i + .5) * CELL, ROOM.z0 + (j + .5) * CELL) ? 1 : 0; }
const cellOf = (x, z) => [Math.max(0, Math.min(GW - 1, Math.floor((x - ROOM.x0) / CELL))), Math.max(0, Math.min(GH - 1, Math.floor((z - ROOM.z0) / CELL)))];
function nearestFree(i, j) { if (!grid[j * GW + i]) return [i, j]; for (let r = 1; r < 12; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < GW && b < GH && !grid[b * GW + a]) return [a, b]; } return [i, j]; }
function findPath(x, z) {
  const [si, sj] = nearestFree(...cellOf(P.x, P.z)), [ti, tj] = nearestFree(...cellOf(x, z)), prev = new Int32Array(GW * GH).fill(-1), q = [sj * GW + si];
  prev[q[0]] = q[0];
  for (let h = 0; h < q.length; h++) {
    const c = q[h]; if (c === tj * GW + ti) break; const ci = c % GW, cj = (c / GW) | 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const a = ci + di, b = cj + dj; if (a < 0 || b < 0 || a >= GW || b >= GH) continue; const n = b * GW + a;
      if (grid[n] || prev[n] >= 0 || (di && dj && (grid[cj * GW + a] || grid[b * GW + ci]))) continue; prev[n] = c; q.push(n);
    }
  }
  let c = tj * GW + ti; if (prev[c] < 0) return [];
  const out = []; while (c !== prev[c]) { out.push([ROOM.x0 + (c % GW + .5) * CELL, ROOM.z0 + (((c / GW) | 0) + .5) * CELL]); c = prev[c]; }
  out.reverse();
  for (let i = out.length - 2; i > 0; i--) { const [ax, az] = out[i - 1], [bx, bz] = out[i + 1]; if (Math.abs((out[i][0] - ax) * (bz - az) - (out[i][1] - az) * (bx - ax)) < .01) out.splice(i, 1); } // 直線上的點拿掉
  return out;
}
function walkTo(x, z, want = null) { P.path = findPath(x, z); P.want = want; if (!P.path.length && want) talk(want); }
function go(k) { const n = npcs.find(o => o.k === k); const d = n ? [n.p.x, n.p.z + 1.4] : k === 'exit' ? [0, -978.8] : null; if (d) walkTo(d[0], d[1], k); }

// ── 對話（照新鸚鵡螺號的台詞）────────────────────────────────────────
const face = (k, h = 72) => { const n = npcs.find(o => o.k === k); return n ? `<img class="pxi" style="height:${h}px" src="${n.art(0).toDataURL()}" alt="">` : ''; };
const close = () => `<button class="btn" data-close>${t('關閉')}</button>`;
const say = (k, title, lines, btns = close()) => G.UI.modal(`<h2>${title}</h2><div class="story talk">${face(k)}<p>${lines.map(s => s.startsWith('（') ? `<small class="dim">${t(s)}</small>` : `「${t(s)}」`).join('<br>')}</p></div><div class="mbtns">${btns}</div>`);
const EXTRA = {
  abDusk: () => `<button class="btn gold" data-hg="start">🌊 ${t('開始下潛')}</button><button class="btn" data-hg="log">📜 ${t('下潛紀錄')}</button><button class="btn" data-hg="train">🪵 ${t('去木頭訓練場')}</button>`,
  abKatya: () => `<button class="btn gold" data-hg="parts">🛠 ${t('購買船體與配件')}</button>`,
  abJohns: () => `<button class="btn gold" data-hg="weapons">🔫 ${t('購買武器')}</button>`,
  abGordis: () => `<button class="btn gold" data-hg="skills">⚓ ${t('鸚鵡螺技能')}</button>`,
};
function talk(k) {
  P.want = null;
  if (k === 'exit') { G.UI.modal(`<h2>🚀 ${t('出航')}</h2><p>${t('打開艙門，飛空艇隨時可以出發。')}</p><div class="mbtns">${close()}<button class="btn gold" data-hg="start">🌊 ${t('開始下潛')}</button></div>`); return; }
  if (k.startsWith('abSq_')) { say(k, '🚓 ' + t(sqName(k.slice(5))) + '・' + t('機殼99課'), ['機殼99課奉命隨艦護航。', '深淵裡要是有什麼東西敢靠近這艘船……就讓它嚐嚐 99 課的厲害。', '（草刈肉子按了按耳邊的通訊器。）', '潛艇的性能，99 課可以幫你調校。'], close() + `<button class="btn gold" data-hg="upg">🔧 ${t('潛艇性能優化')}</button>`); return; }
  if (k === 'abShop') { // 艦隊：照搬貓狗裝盔甲第 141～142 輪（2～6 號船、同本船裝備、60～90%）
    const A = G.S.abyss || {}, n = ['escort', 'third', 'ship4', 'ship5', 'ship6'].filter(key => A[key] && A[key].owned).length;
    say('abShop', '🚢 ' + t('吸貓嚕狗店長'), n ? ['艦隊還順利嗎？', n < 5 ? '再多一艘船，下潛會更安心喔！最多可以買到 6 號船！' : '五艘護航船都在你身邊了，真是威風的大艦隊！',
      '想讓護航船更強的話，我也可以幫你強化，最高到本船的 90%！（70% 以上要花更多錢喔）'] : ['你好呀～我是吸貓嚕狗店長！地上的店開得好好的，可是我一直有個夢想……',
      '打造一支龐大的艦隊，跟著鸚鵡螺號一起下潛冒險！',
      '2～6 號船的船體、零件、武器、技能都跟本船一模一樣——本船裝什麼，它們就裝什麼，只有外觀可以不同。',
      '能力是本船的 60%，之後還能在我這裡強化到 90%。一艘 💰777,777……很貴，但絕對值得！'],
      `<button class="btn" data-close>${t('關閉')}</button><button class="btn gold" data-hg="escort">🚢 ${t('打造艦隊')}</button>`);
    return;
  }
  const T_ = G.NA.TALK[k]; if (!T_) return;
  const [title, lines] = T_, [icon, ...n] = title.split(' ');
  say(k, icon + ' ' + t(n.join(' ')), lines, close() + (EXTRA[k] ? EXTRA[k]() : ''));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-hg]'); if (!b) return;
  const a = b.dataset.hg, AD = G.AD; G.UI.closeModal();
  if (a === 'start') AD.start(); else if (a === 'log') AD.records(); else if (a === 'train') AD.train(); else if (a === 'parts') AD.shop('parts'); else if (a === 'weapons') AD.shop('weapons');
  else if (a === 'skills') AD.skills(); else if (a === 'upg') AD.upgrades(); else if (a === 'escort') AD.escort();
});

// ── 建場景 ───────────────────────────────────────────────────────
HG.init = el => {
  view = el;
  renderer = new T.WebGLRenderer({ antialias: false }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputColorSpace = T.SRGBColorSpace; el.appendChild(renderer.domElement);
  scene = new T.Scene(); scene.background = new T.Color(0xa7cede); scene.fog = new T.Fog(0xa7cede, 45, 85);
  camera = new T.PerspectiveCamera(38, 1, .5, 200);
  scene.add(new T.HemisphereLight(0xffffff, 0xe3e5ca, 2.4)); const sun = new T.DirectionalLight(0xfff2d6, 1.5); sun.position.set(-10, 20, 12); scene.add(sun);
  // 雲團放在船殼左右舷窗外，艙內地板與家具不會被雲遮住。
  const cloud = new T.Mesh(new T.PlaneGeometry(400, 300), new T.MeshBasicMaterial({ color: 0xbfdcea })); cloud.rotation.x = -Math.PI / 2; cloud.position.set(0, -7, -1008); scene.add(cloud);
  // 舷窗外的雲層共用幾何與材質，沿船身快速掠過，不逐幀建立物件。
  cloudGeo = new T.SphereGeometry(1, 8, 5); cloudMat = new T.MeshBasicMaterial({ color: 0xf5fcff, transparent: true, opacity: .38, depthWrite: false });
  for (let i = 0; i < 24; i++) {
    const side = i % 2 ? 1 : -1, bank = new T.Group(); bank.position.set(side * (57 + (i % 3) * 3), 1.5 + (i % 4) * 1.25, -1039 + Math.floor(i / 2) * 5.4);
    const r = 5 + (i % 4) * 1.4;
    for (let j = 0; j < 4; j++) { const puff = new T.Mesh(cloudGeo, cloudMat); puff.position.set(side * (j - 1.5) * r * .7, (j % 2) * .35, (j % 3 - 1) * r * .18); puff.scale.set(r * .8, 1.25, r * .42); bank.add(puff); }
    bank.userData.speed = 24 + (i % 5) * 5; bank.userData.side = side; cloudBanks.push(bank); scene.add(bank);
  }
  G.NA.build();
  const PL = G.NA.PLACES;
  for (const k of ['abDusk', 'abKatya', 'abKing', 'abJohns', 'abGordis', 'abSam', 'abHans', 'abShop']) if (PL[k] && G.NA.ART[k]) addNpc(k, PL[k], f => G.NA.ART[k](f % 2));
  G.NA.SQUAD.forEach((id, i) => { const [x, z] = G.NA.sqSpots[i]; addNpc('abSq_' + id, { n: sqName(id), x, z, h: 1.9, labelH: 2.9 }, f => G.TDRosterArt(id, f % 2, 'idle') || G.NA.ART.abSam(0)); });
  label('exit', '🚀 ' + t('出航'), 0, 2.4, -977.6, true);
  buildGrid();
  hero = spr(heroArt('idle', 0), 3.15, P.x, P.z); heroSh = shadow(P.x, P.z, .68);
  el.addEventListener('pointerup', e => {
    if (G.UI.busy() || !HG.on) return;
    const r = renderer.domElement.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
    const hit = ray.intersectObjects(picks.map(p => p.obj))[0];
    if (hit) { go(picks.find(p => p.obj === hit.object).k); return; }
    const pt = new T.Vector3(); if (ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), pt)) walkTo(pt.x, pt.z);
  });
  addEventListener('resize', resize); resize();
};
function resize() { if (!renderer) return; const w = view.clientWidth || innerWidth, h = view.clientHeight || innerHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
HG.on = true;
HG.show = on => { HG.on = on; view.hidden = !on; $('#labels').hidden = !on; $('#hud').hidden = !on; if (on) { resize(); G.UI.hud(); } };
// 鍵盤：WASD 走路
const keys = new Set();
addEventListener('keydown', e => { if (!HG.on || G.UI.busy() || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) { keys.add(e.code); P.path = []; } });
addEventListener('keyup', e => keys.delete(e.code));
const tv = new T.Vector3();
let animT = 0;
HG.tick = dt => {
  if (!HG.on || !renderer) return;
  for (const b of cloudBanks) { b.position.z += b.userData.speed * dt; if (b.position.z > -972) b.position.z = -1044; }
  let moving = false;
  const kx = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0), kz = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
  const sp = 21 * dt; // 走路速度 +200%
  if (kx || kz) { const l = Math.hypot(kx, kz), x = P.x + kx / l * sp, z = P.z + kz / l * sp; if (!blockedAt(x, P.z)) P.x = x; if (!blockedAt(P.x, z)) P.z = z; moving = true; if (kx) P.face = kx; }
  else if (P.path.length) {
    const [x, z] = P.path[0], dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz);
    if (d <= sp) { P.x = x; P.z = z; P.path.shift(); if (!P.path.length && P.want) talk(P.want); } else { P.x += dx / d * sp; P.z += dz / d * sp; }
    moving = true; if (Math.abs(dx) > .05) P.face = dx > 0 ? 1 : -1;
  }
  animT += dt; if (animT > .18) { animT = 0; P.f = (P.f + 1) % 4; for (const n of npcs) if (P.f % 2 === 0) { n.f = 1 - n.f; setSpr(n.s, n.art(n.f)); } }
  setSpr(hero, heroArt(moving ? 'walk' : 'idle', moving ? P.f : 0));
  hero.position.set(P.x, 0, P.z); heroSh.position.set(P.x, .03, P.z);
  camera.position.set(P.x, 21, P.z + 19); camera.lookAt(P.x, .5, P.z - 1.5);
  renderer.render(scene, camera);
  const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
  for (const l of labels) { tv.copy(l.v).project(camera); const ok = tv.z < 1 && Math.abs(tv.x) < 1.2 && Math.abs(tv.y) < 1.2; l.el.style.display = ok ? '' : 'none'; if (ok) l.el.style.transform = `translate(${(tv.x * .5 + .5) * w}px, ${(-tv.y * .5 + .5) * h}px) translate(-50%, -50%)`; }
};
HG.debug = () => ({ P, npcs: npcs.map(n => n.k), grid: grid && grid.reduce((a, b) => a + b, 0), walkTo, talk });
})();

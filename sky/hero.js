// 浮空國度：主角＝《貓狗裝盔甲》的「夥伴」紙娃娃（男／女、膚色、髮色、盔甲、身體、披風、頭飾、名字）
window.G = window.G || {};
(function () {
const t = (s, p) => G.t(s, p), D = G.D, A = G.A;
const img = (c, h) => `<img class="pxi" style="height:${h}px" src="${c.toDataURL()}" alt="">`;
const HERO = G.HERO = {};
HERO.get = () => (G.S.hero ||= Object.assign({}, D.MATE_DEFAULT, { name: '' }));
HERO.open = (first) => {
  const m = HERO.get();
  const sw = (k, list) => list.map(c => `<button class="sw ${m[k] === c ? 'on' : ''}" data-hero="${k}:${c}" style="background:${c || 'repeating-linear-gradient(45deg,#ddd 0 4px,#fff 4px 8px)'}"></button>`).join('');
  const hats = [['', { n: '不戴' }], ...Object.entries(D.HATS)].map(([id, h]) => `<button class="chip2 ${(m.hat || '') === id ? 'on' : ''}" data-hero="hat:${id}">${t(h.n)}</button>`).join('');
  G.UI.modal(`<h2>🧑‍✈️ ${first ? t('建立主角') : t('主角外觀')}</h2>
    ${first ? `<p class="dim small">${t('你是飛空艇的新船長。外觀隨時可以在右上角的「主角」改。')}</p>` : ''}
    <div class="mate"><div class="mprev">${img(A.mate(m, 0, 'idle'), 120)}${img(A.mate(m, 0, 'attack'), 80)}</div>
    <div class="kform">
      <div class="krow"><b>${t('名字')}</b><input id="heroName" maxlength="20" value="${G.esc(m.name || '')}" placeholder="${t('船長')}" autocomplete="off"></div>
      <div class="krow"><b>${t('性別')}</b><div class="chips"><button class="chip2 ${m.gender !== 'f' ? 'on' : ''}" data-hero="gender:m">👦 ${t('男生')}</button><button class="chip2 ${m.gender === 'f' ? 'on' : ''}" data-hero="gender:f">👧 ${t('女生')}</button></div></div>
      <div class="krow"><b>${t('膚色')}</b><div class="chips">${sw('skin', D.MATE_SKINS)}</div><b>${t('髮色')}</b><div class="chips">${sw('hairCol', D.MATE_HAIRS)}</div></div>
      <div class="krow"><b>🛡 ${t('盔甲顏色')}</b><div class="chips">${sw('armor', D.ARMOR_COLORS)}</div><b>👕 ${t('身體顏色')}</b><div class="chips">${sw('tabard', D.DOLL_COLORS)}</div><b>🧣 ${t('披風顏色')}</b><div class="chips">${sw('cape', D.DOLL_COLORS)}</div></div>
      <div class="krow"><b>👑 ${t('頭飾')}</b><div class="chips">${hats}</div></div>
    </div></div>
    <div class="mbtns">${first ? '' : `<button class="btn" data-close>${t('關閉')}</button>`}<button class="btn gold" data-hero="ok">✅ ${t('確定')}</button></div>`, !!first);
  const n = document.getElementById('heroName'); n.oninput = e => { m.name = e.target.value.slice(0, 20); };
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-hero]'); if (!b) return;
  const [k, v] = b.dataset.hero.split(':'), m = HERO.get(), first = G.UI.lock;
  if (k === 'ok') { m.name = (m.name || '').trim() || t('船長'); G.S.seen.hero = 1; G.game.save(); G.UI.closeModal(); G.HG.refreshHero(); G.SKY.hud(); return; }
  m[k] = v; G.game.save(); HERO.open(first); G.HG.refreshHero();
});
})();

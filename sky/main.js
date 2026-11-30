// 浮空國度：開機、主迴圈（船內整備 ⇄ 天空遠航）
window.G = window.G || {};
(function () {
const t = (s, p) => G.t(s, p), $ = s => document.querySelector(s), SKY = G.SKY = {};
G.game.load();
document.documentElement.lang = G.lang;
SKY.hud = () => {
  const h = G.S.hero || {};
  $('#heroBtn').innerHTML = `<img class="pxi" src="${G.A.mate(h.gender ? h : G.D.MATE_DEFAULT, 0, 'idle').toDataURL()}" alt=""><b>${G.esc(h.name || t('船長'))}</b>`;
  G.UI.hud();
};
for (const [id, txt] of [['btnGo', '🌊 ' + t('開始下潛')], ['btnSet', '⚙']]) $('#' + id).textContent = txt;
$('#btnHero').textContent = '🧑‍✈️'; $('#btnHero').title = t('主角外觀'); $('#heroBtn').title = t('主角外觀');
$('#hint').textContent = t('點地板走路・點船員說話（有圖示的會賣東西或強化）・走到艙門出航');
$('#btnGo').onclick = () => G.AD.start();
$('#btnSet').onclick = () => G.UI.settings();
$('#btnHero').onclick = $('#heroBtn').onclick = () => G.HERO.open(false);
G.HG.init($('#view'));
SKY.hud();
if (!G.S.seen.hero) G.HERO.open(true);
if (G.BGM) G.BGM.init();
// 飛行畫面：右上角「浮上返回」改成「🛠 船內整備」；左上角放主角頭像
function flightHud() {
  const root = document.getElementById('abyss'); if (!root) return;
  const ex = root.querySelector('#abExit'); if (ex && ex.textContent.startsWith('⬆')) ex.textContent = '🛠 ' + t('浮上返回');
  let badge = root.querySelector('.sky-hero');
  if (!badge) { badge = document.createElement('div'); badge.className = 'sky-hero'; root.querySelector('.ab-l')?.prepend(badge); badge.dataset.k = ''; }
  const h = G.S.hero || G.D.MATE_DEFAULT, k = JSON.stringify(h);
  if (badge.dataset.k !== k) { badge.dataset.k = k; badge.innerHTML = `<img class="pxi" src="${G.A.mate(h, 0, 'idle').toDataURL()}" alt=""><b>${G.esc(h.name || t('船長'))}</b>`; }
}
let last = performance.now(), wasFlying = false;
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  const flying = !!(G.AD && G.AD.active());
  if (flying !== wasFlying) { wasFlying = flying; G.HG.show(!flying); if (!flying) SKY.hud(); }
  if (flying) { G.AD.tick(); flightHud(); } else G.HG.tick(dt);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
})();

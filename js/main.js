import { Ascii, Painter, REDUCED, clamp } from './ascii.js';
import { Scene, READY, GIFTS_AT } from './scene.js';
import { VIEWS } from './views.js';
const $ = s => document.querySelector(s), Q = new URLSearchParams(location.search);
const NAMES = ['Lời chúc', 'Ném tuyết', 'iPhone 18 Pro', 'Nặn người tuyết', 'Lời chúc'];
const scene = new Scene(new Ascii($('#scene'))), box = $('#gifts'), dlg = $('#dlg'), skip = $('#skip'), hint = $('#hint');
const btns = NAMES.map((_, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'gift'; b.setAttribute('aria-label', `Mở hộp quà ${i + 1}`); b.innerHTML = '<span></span>';
  const g = scene.gifts[i], on = v => () => g.want = v;
  b.onpointerenter = on(1); b.onpointerleave = on(0); b.onfocus = on(1); b.onblur = on(0);
  b.onclick = () => { if (busy) return; busy = true; scene.openGift(i); label(i); setTimeout(() => { busy = false; open(i); }, REDUCED ? 0 : 620); };
  box.append(b); return b;
});
let busy = false, ready = false, frozen = Q.has('t');
const label = i => { btns[i].firstChild.textContent = NAMES[i]; btns[i].setAttribute('aria-label', `Mở lại hộp quà ${i + 1}: ${NAMES[i]}`); btns[i].classList.add('seen'); };
function layout() {
  scene.layout(innerWidth, innerHeight);
  scene.giftRects().forEach((r, i) => { const s = btns[i].style, h = r.h * 1.4, w = Math.max(44, r.w + 8); s.left = r.x - w / 2 + 'px'; s.top = r.y - h + 'px'; s.width = w + 'px'; s.height = h + 'px'; });
}
function setReady(v) {
  if (v === ready) return; ready = v; document.body.classList.toggle('ready', v); box.inert = !v;
  skip.textContent = v ? 'Dựng lại cây' : 'Bỏ qua'; hint.textContent = v ? 'Chạm vào một hộp quà để mở. Kéo cây để xoay.' : 'Phép màu đang dựng cây thông…';
}
const jump = () => { if (scene.t < GIFTS_AT - .8) scene.t = GIFTS_AT - .8; };
skip.onclick = () => { if (ready) { scene.replay(); setReady(false); btns.forEach(b => { b.firstChild.textContent = ''; b.classList.remove('seen'); }); if (REDUCED) scene.t = READY + 2; } else jump(); };
let px = null, moved = 0; const cv = $('#scene');
cv.onpointerdown = e => { px = e.clientX; moved = 0; };
addEventListener('pointermove', e => { if (px === null) return; const d = e.clientX - px; px = e.clientX; moved += Math.abs(d); scene.drag -= d * .009; });
addEventListener('pointerup', () => { if (px !== null && moved < 6 && !ready) jump(); px = null; });
addEventListener('pointercancel', () => px = null);

/* vòng lặp cảnh chính: ~36 khung/giây, dừng khi đang mở quà */
let last = 0, slow = 0;
function loop(now) {
  requestAnimationFrame(loop); if (dlg.open || now - last < 26) return;
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  scene.frame(frozen ? 0 : dt); setReady(scene.t >= READY);
}

/* hộp thoại quà */
let view, va, vp, vt = 0, raf = 0, vl = 0, back, timers = [];
const stage = $('#stage'), vc = $('#view'), panel = $('#panel'), hud = $('#hud');
function decode(node, text, delay) { // chữ chạy loạn rồi hiện dần
  node.setAttribute('aria-label', text); if (REDUCED) { node.textContent = text; return; }
  const G = '#%&@*+=xXVW', t0 = performance.now() + delay, ghost = document.createElement('span'), live = document.createElement('span');
  ghost.className = 'ghost'; ghost.textContent = text; live.className = 'live'; ghost.ariaHidden = live.ariaHidden = 'true'; node.replaceChildren(ghost, live);
  const id = setInterval(() => { const n = Math.max(0, (performance.now() - t0) / 17 | 0); let s = text.slice(0, n); for (let i = n; i < Math.min(text.length, n + 9) && n; i++) s += text[i] === ' ' ? ' ' : G[Math.random() * G.length | 0]; live.textContent = s; if (n >= text.length) { clearInterval(id); node.textContent = text; } }, 40);
  timers.push(id);
}
function open(i) {
  back = btns[i]; view = VIEWS[i](); vt = 0; dlg.dataset.kind = view.wide ? 'game' : 'card';
  $('#title').textContent = view.title; hud.innerHTML = view.hud || ''; panel.innerHTML = view.panel || ''; vc.style.cursor = view.cursor || '';
  dlg.showModal(); va ||= new Ascii(vc, [.012, .024, .05]); vp ||= new Painter(va);
  view.mount?.(dlg); panel.querySelectorAll('[data-decode]').forEach((n, k) => decode(n, view.texts[k], 200 + k * 500));
  vl = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(vloop);
}
function vloop(now) {
  if (!dlg.open) return; raf = requestAnimationFrame(vloop); if (now - vl < 22) return;
  const dt = Math.min(.05, (now - vl) / 1000), W = stage.clientWidth, H = stage.clientHeight; vl = now; if (W < 2 || H < 2) return;
  va.resize(W, H, view.cell ? clamp(H / view.cell, 4, 6) : clamp(H / 78, 5, 7.5)); vt += dt; va.clear(); view.frame(va, vp, vt, dt, W, H); va.flush();
}
const pt = ty => e => { const r = vc.getBoundingClientRect(); if (ty === 'down') { try { vc.setPointerCapture(e.pointerId); } catch { } } view?.pointer?.(ty, e.clientX - r.left, e.clientY - r.top); };
vc.onpointerdown = pt('down'); vc.onpointermove = pt('move'); vc.onpointerup = vc.onpointercancel = pt('up');
addEventListener('keydown', e => { if (!dlg.open || (e.key === ' ' && e.target.tagName === 'BUTTON')) return; if (view?.key?.(e)) e.preventDefault(); });
$('#close').onclick = () => dlg.close();
dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
dlg.onclose = () => { timers.forEach(clearInterval); timers = []; view = null; hud.innerHTML = panel.innerHTML = ''; last = performance.now(); back?.focus({ preventScroll: true }); };

await Promise.race([Promise.all([document.fonts.load('600 12px "JetBrains Mono"'), document.fonts.load('800 20px "Be Vietnam Pro"', '0')]).catch(() => { }), new Promise(r => setTimeout(r, 1800))]);
layout(); addEventListener('resize', layout); box.inert = true;
if (REDUCED) scene.t = READY + 2; if (Q.has('t')) scene.t = +Q.get('t') || 0; // ?t=4 dừng ở giây thứ 4
last = performance.now(); requestAnimationFrame(loop);
if (Q.has('open')) { scene.t = READY + 2; const i = Math.min(4, Math.max(0, Q.get('open') - 1 | 0)); scene.gifts[i].open = true; label(i); open(i); } // ?open=3 mở thẳng hộp số 3
export const debug = () => view?.debug?.(); export const current = () => view;

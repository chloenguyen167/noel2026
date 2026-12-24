import { clamp, ease, hash } from './ascii.js?v=5';
const TAU = Math.PI * 2;
const disc = (g, x, y, r, r2 = r) => { g.beginPath(); g.ellipse(x, y, Math.max(0, r), Math.max(0, r2), 0, 0, TAU); g.fill(); };
const tri = (g, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.lineTo(p[4], p[5]); g.closePath(); g.fill(); };
const SCARF = ['#e22f3c', '#2f9a5c', '#f2b632', '#3f7fe0'];
const ball = (g, x, y, r) => { g.fillStyle = '#9fb0cc'; disc(g, x, y, r); g.fillStyle = '#f4f7fd'; disc(g, x - r * .1, y - r * .1, r * .88); };
function ground(g, W, H, y) {
  g.fillStyle = '#33415f'; g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(W * .25, y - H * .08, W * .5, y); g.quadraticCurveTo(W * .78, y + H * .06, W, y - H * .03); g.lineTo(W, H); g.lineTo(0, H); g.fill();
}
function pine(g, x, y, s) { for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? '#1d6b40' : '#25824e'; tri(g, x, y - s * (1 - i * .24), x - s * (.17 + i * .08), y - s * (.55 - i * .22), x + s * (.17 + i * .08), y - s * (.55 - i * .22)); } g.fillStyle = '#6d4527'; g.fillRect(x - s * .04, y - s * .12, s * .08, s * .12); }
function sky(a, t) { for (let i = 0; i < a.cols * a.rows * .011; i++) { const h = hash(i, 9), y = ((h >> 8) % 997 / 997 * a.rows + t * (2 + (h & 7))) % a.rows, v = 60 + (h & 63) * 1.5; a.put((h >> 4) % a.cols, y | 0, h & 4 ? 46 : 42, v, v, v + 8); } }

/* ---------- Ném tuyết ---------- */
export function snowballGame() {
  const TIME = 40; let state = 'ready', left = TIME, score = 0, combo = 0, T = [], balls = [], bits = [], pops = [], next = 0, cool = 0, aim = null, W = 0, H = 0, el, best = 0, ended = -1e4;
  try { best = +localStorage.getItem('noel-best') || 0; } catch { }
  const K = { man: { p: 1, w: 26, h: 78 }, bell: { p: 3, w: 23, h: 46 }, santa: { p: -2, w: 27, h: 82 } };
  const size = o => Math.min(W / 420, H / 330, 1.7) * [.72, .92, 1.15][o.lane];
  const laneY = l => H * [.5, .68, .88][l];
  const hud = () => { if (!el) return; el.querySelector('#s').textContent = score; el.querySelector('#t').textContent = Math.ceil(left); el.querySelector('#b').textContent = best; };
  const start = () => { state = 'play'; left = TIME; score = combo = 0; T = []; balls = []; bits = []; pops = []; next = 0; el.querySelector('.over').hidden = true; hud(); };
  const finish = () => { state = 'over'; ended = performance.now(); const rec = score > best; best = Math.max(best, score); try { localStorage.setItem('noel-best', best); } catch { } const o = el.querySelector('.over'); o.hidden = false; o.querySelector('strong').textContent = `${score} điểm`; o.querySelector('span').textContent = rec ? 'Kỷ lục mới của bạn!' : score > 0 ? 'Tay ném không tệ. Thử phá kỷ lục nhé?' : 'Lạnh tay quá phải không? Thử lại nào.'; o.querySelector('button').textContent = 'Chơi lại'; o.querySelector('button').focus({ preventScroll: true }); hud(); };
  const toss = (x, y) => { if (state !== 'play' || cool > 0) return; cool = .2; balls.push({ x0: W / 2 + (x - W / 2) * .15, y0: H * 1.05, x, y, t: 0 }); };
  function man(g, o) { ball(g, 0, -19, 21); ball(g, 0, -48, 15); g.fillStyle = '#e22f3c'; g.fillRect(-14, -40, 28, 6); g.fillStyle = '#10131c'; g.fillRect(-13, -65, 26, 4); g.fillStyle = '#5d6b8e'; g.fillRect(-9, -80, 18, 16); g.fillStyle = '#10131c'; disc(g, -5, -51, 2.6); disc(g, 5, -51, 2.6); g.fillStyle = '#ff8a2a'; tri(g, 0, -49, 0, -44, 12 * o.dir, -46); }
  function santa(g) { g.fillStyle = '#d62331'; disc(g, 0, -24, 25, 25); g.fillStyle = '#181a22'; g.fillRect(-24, -22, 48, 6); g.fillStyle = '#ffd34e'; g.fillRect(-5, -24, 10, 10); g.fillStyle = '#f3c3a0'; disc(g, 0, -56, 13); g.fillStyle = '#fff'; disc(g, 0, -47, 14, 11); g.fillStyle = '#d62331'; tri(g, -14, -64, 14, -64, 9, -88); g.fillStyle = '#fff'; g.fillRect(-16, -67, 32, 6); disc(g, 10, -88, 5); g.fillStyle = '#10131c'; disc(g, -5, -58, 2.2); disc(g, 5, -58, 2.2); }
  function bell(g, o) { g.save(); g.translate(0, -42); g.rotate(Math.sin(o.a * 9) * .3); g.fillStyle = '#ffd34e'; g.beginPath(); g.moveTo(-7, 0); g.bezierCurveTo(-18, 14, -12, 26, -24, 36); g.lineTo(24, 36); g.bezierCurveTo(12, 26, 18, 14, 7, 0); g.fill(); g.fillStyle = '#c98a1c'; disc(g, 0, 40, 6); g.fillStyle = '#e22f3c'; disc(g, -7, -2, 8, 5); disc(g, 7, -2, 8, 5); g.restore(); }
  return {
    title: 'Ném tuyết', cursor: 'crosshair', wide: true,
    hud: `<dl class="score"><div><dt>Điểm</dt><dd id="s">0</dd></div><div><dt>Giây</dt><dd id="t">${TIME}</dd></div><div><dt>Kỷ lục</dt><dd id="b">0</dd></div></dl><div class="over"><strong>Sẵn sàng chưa?</strong><span>Chạm vào chỗ muốn ném. Bóng bay mất nửa giây, nhớ ném đón đầu!</span><button class="go" type="button">Bắt đầu</button></div>`,
    panel: `<p class="keys"><b class="w">Người tuyết +1</b> <b class="y">Chuông vàng +3</b> <b class="r">Ông già Noel −2</b></p>`,
    mount(r) { el = r; r.querySelector('.go').onclick = () => { if (performance.now() - ended > 700) start(); }; hud(); },
    pointer(ty, x, y) { aim = { x, y }; if (ty === 'down') toss(x, y); },
    key(e) { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; aim ||= { x: W / 2, y: H * .6 }; if (d) { aim.x = clamp(aim.x + d[0] * 22, 0, W); aim.y = clamp(aim.y + d[1] * 18, 0, H); return true; } if (e.key === ' ' && state === 'play') { toss(aim.x, aim.y); return true; } },
    debug: () => ({ state, score, left, T: T.map(o => ({ x: o.x, y: laneY(o.lane), s: size(o), v: o.v * o.dir, k: o.k, dead: o.dead })) }), fast(n) { left = Math.min(left, n); },
    frame(a, p, t, dt, w, h) {
      W = w; H = h; sky(a, t); const g = p.begin(); cool -= dt;
      ground(g, W, H, H * .44); for (const [x, s] of [[.06, .3], [.2, .2], [.83, .22], [.95, .34]]) pine(g, W * x, H * .47, H * s);
      if (state === 'play') { left -= dt; next -= dt; if (next <= 0) { const r = Math.random(), k = r < .62 ? 'man' : r < .8 ? 'santa' : 'bell', dir = Math.random() < .5 ? 1 : -1; T.push({ k, dir, lane: Math.random() * 3 | 0, x: dir > 0 ? -40 : W + 40, a: 0, v: W * (.13 + Math.random() * .08 + (TIME - left) * .0022) * (k === 'bell' ? 1.5 : 1), dead: 0 }); next = .95 - (TIME - left) * .012; } if (Math.ceil(left) !== Math.ceil(left + dt)) hud(); if (left <= 0) finish(); }
      for (const b of balls) if ((b.t += dt / .45) >= 1) {
        b.hit = true; let got = null; for (const o of T) { if (o.dead) continue; const s = size(o), k = K[o.k]; if (Math.abs(b.x - o.x) < (k.w + 9) * s && b.y > laneY(o.lane) - (k.h + 9) * s && b.y < laneY(o.lane) + 7 * s && (!got || o.lane > got.lane)) got = o; }
        for (let i = 0; i < 16; i++) { const an = Math.random() * TAU, v = 40 + Math.random() * 110; bits.push({ x: b.x, y: b.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 50, t: 0 }); }
        if (got && state === 'play') { got.dead = .001; const pt = K[got.k].p; combo = pt > 0 ? combo + 1 : 0; const add = pt > 0 ? pt + (combo && combo % 5 === 0 ? 2 : 0) : pt; score = Math.max(0, score + add); pops.push({ x: b.x, y: b.y, t: 0, s: add > 0 ? '+' + add : String(add), good: add > 0 }); hud(); } else combo = 0;
      }
      balls = balls.filter(b => !b.hit);
      T.sort((x, y) => x.lane - y.lane);
      T = T.filter(o => o.x > -70 && o.x < W + 70 && o.dead < .5);
      for (const o of T) {
        if (o.dead) o.dead += dt; else o.x += o.v * o.dir * dt; o.a += dt; const s = size(o), y = laneY(o.lane);
        g.save(); g.translate(o.x, y - Math.abs(Math.sin(o.a * 7)) * 5 * s); g.scale(s, s); if (o.dead) { g.rotate(o.dir * o.dead * 3); g.scale(1, 1 - o.dead * 1.6); }
        ({ man, santa, bell })[o.k](g, o); g.restore();
      }
      for (const b of balls) { const u = b.t, x = b.x0 + (b.x - b.x0) * u, y = b.y0 + (b.y - b.y0) * u - Math.sin(u * Math.PI) * H * .16; ball(g, x, y, (26 - 15 * u) * Math.min(1, W / 420)); }
      bits = bits.filter(q => (q.t += dt) < .5); g.fillStyle = '#fff'; for (const q of bits) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 260 * dt; disc(g, q.x, q.y, 4.5 * (1 - q.t * 1.6)); }
      pops = pops.filter(q => (q.t += dt) < .8); g.font = `800 ${Math.min(44, W * .09)}px "Be Vietnam Pro",sans-serif`; g.textAlign = 'center'; for (const q of pops) { g.fillStyle = q.good ? '#ffd34e' : '#ff4b58'; g.fillText(q.s, q.x, q.y - 26 - q.t * 40); }
      p.end(t, .32);
      if (aim && state === 'play') { const c = aim.x / a.cw | 0, r = aim.y / a.ch | 0; for (const [i, j, ch] of [[-3, 0, 45], [-2, 0, 45], [2, 0, 45], [3, 0, 45], [0, -2, 124], [0, 2, 124], [0, 0, 43]]) { a.put(c + i, r + j, ch, 255, 214, 90); a.glow(c + i, r + j, 255, 180, 60, 1); } }
    },
  };
}

/* ---------- Nặn người tuyết ---------- */
export function snowmanGame() {
  const NAMES = ['thân', 'bụng', 'đầu'], MAX = [.17, .128, .096]; let W = 0, H = 0, el, step = 0, size = 0, bx = null, roll = 0, target = null, drag = false, R = [], fly = null, trail = [], done = 0, acc = {}, scarf = -1, flakes = [];
  const S = () => Math.min(H * .88, W * 1.1), gy = () => H * .88, rad = i => MAX[i] * S() * (.42 + .58 * size);
  const ACC = [['eyes', 'Mắt than'], ['nose', 'Mũi cà rốt'], ['arms', 'Tay cành cây'], ['scarf', 'Khăn quàng'], ['hat', 'Mũ'], ['btn', 'Cúc áo']];
  const pos = i => { let y = gy(); for (let k = 0; k < i; k++) y -= R[k] * S() * 1.68; return y - (R[i] ?? 0) * S(); };
  const setPanel = () => {
    const p = el.querySelector('#sm');
    if (step < 3) p.innerHTML = `<p>Kéo quả cầu qua lại trên tuyết để nặn phần <b>${NAMES[step]}</b>.</p><div class="bar" role="progressbar" aria-label="Kích thước" aria-valuemin="0" aria-valuemax="100"><i></i></div><button id="place" type="button" disabled>Đặt lên</button>`;
    else p.innerHTML = `<div class="acc">${ACC.map(([k, n]) => `<button type="button" id="a-${k}" aria-pressed="${!!acc[k]}">${n}</button>`).join('')}</div><div class="acc"><button type="button" id="done" class="go">Hoàn thành</button><button type="button" id="again">Nặn lại</button></div>`;
    const q = s => p.querySelector(s);
    if (step < 3) q('#place').onclick = place;
    else {
      for (const [k] of ACC) q('#a-' + k).onclick = e => { if (k === 'scarf') { scarf = scarf === 3 ? -1 : scarf + 1; acc.scarf = scarf >= 0; } else acc[k] = !acc[k]; e.currentTarget.setAttribute('aria-pressed', !!acc[k]); };
      q('#done').onclick = () => { for (const [k] of ACC) if (!acc[k]) { acc[k] = true; if (k === 'scarf') scarf = 0; q('#a-' + k).setAttribute('aria-pressed', true); } done = .001; el.querySelector('#msg').textContent = 'Người tuyết của bạn đang vẫy tay chào kìa!'; };
      q('#again').onclick = reset;
    }
  };
  const reset = () => { step = 0; size = 0; R = []; acc = {}; scarf = -1; done = 0; fly = null; trail = []; bx = target = null; el.querySelector('#msg').textContent = ''; setPanel(); };
  const place = () => { if (size < .5 || fly) return; R[step] = rad(step) / S(); fly = { x: bx, y: gy() - rad(step), t: 0 }; el.querySelector('#place').disabled = true; };
  return {
    title: 'Nặn người tuyết', cursor: 'grab', wide: true, hud: `<p id="msg" role="status"></p>`, panel: `<div id="sm"></div>`,
    mount(r) { el = r; setPanel(); },
    pointer(ty, x) { if (step > 2 || fly) return; if (ty === 'down') { drag = true; target = x; } else if (ty === 'up') drag = false; else if (drag) target = x; },
    key(e) { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && step < 3 && !fly) { target = clamp((target ?? bx) + d * W * .09, W * .08, W * .92); return true; } },
    debug: () => ({ step, size, done, acc: { ...acc } }),
    frame(a, p, t, dt, w, h) {
      if (W && w !== W) { bx = target = null; trail = []; } W = w; H = h; sky(a, t); const g = p.begin(), cx = W / 2; bx ??= W * .24;
      ground(g, W, H, H * .72); for (const [x, s] of [[.07, .42], [.2, .28], [.86, .3], [.95, .46]]) pine(g, W * x, H * .76, H * s);
      g.fillStyle = '#6b7ba0'; g.fillRect(0, gy(), W, H); g.fillStyle = '#3f4d70'; for (const [x, r] of trail) g.fillRect(x - r * .5, gy() + 2, r, H * .035);
      if (step < 3 && !fly && target !== null) {
        const d = clamp(target, W * .06, W * .94) - bx, m = Math.sign(d) * Math.min(Math.abs(d), W * 1.5 * dt); bx += m; roll += m / Math.max(8, rad(step));
        if (m) { size = Math.min(1, size + Math.abs(m) / (W * 3.4)); trail.push([bx, rad(step)]); if (trail.length > 160) trail.shift(); const i = el.querySelector('.bar i'); i.style.width = size * 100 + '%'; i.parentNode.setAttribute('aria-valuenow', Math.round(size * 100)); el.querySelector('#place').disabled = size < .5; }
      }
      const hop = done ? Math.abs(Math.sin(done * 5)) * H * .035 : 0; if (done) done += dt;
      const n = fly ? R.length - 1 : R.length;
      if (n >= 1 && acc.arms) { const y = pos(1) - hop, r = R[1] * S(); g.strokeStyle = '#a8683a'; g.lineWidth = Math.max(5, r * .13); g.lineCap = 'round'; for (const k of [-1, 1]) { const wv = done ? Math.sin(done * 9) * .35 * (k > 0) + .5 : .2, x1 = cx + k * r * .85, x2 = x1 + k * r * 1.15, y2 = y - r * 1.25 * wv - r * .15; g.beginPath(); g.moveTo(x1, y); g.lineTo(x2, y2); g.moveTo(x1 + k * r * .75, y + (y2 - y) * .65); g.lineTo(x1 + k * r * .95, y + (y2 - y) * .65 - r * .5); g.stroke(); } }
      for (let i = 0; i < n; i++) ball(g, cx, pos(i) - hop, R[i] * S());
      if (step > 2) {
        const r = R[2] * S(), y = pos(2) - hop, rb = R[1] * S(), yb = pos(1) - hop;
        if (acc.btn) { g.fillStyle = '#e22f3c'; for (let i = -1; i < 2; i++) disc(g, cx, yb + i * rb * .42 + rb * .2, Math.max(4, rb * .1)); }
        if (acc.eyes) { g.fillStyle = '#0a0c14'; disc(g, cx - r * .38, y - r * .2, Math.max(5, r * .19)); disc(g, cx + r * .38, y - r * .2, Math.max(5, r * .19)); for (let i = -2; i <= 2; i++) disc(g, cx + i * r * .2, y + r * (.58 - i * i * .05), Math.max(2.5, r * .07)); }
        if (acc.nose) { g.fillStyle = '#ff8420'; tri(g, cx - r * .05, y - r * .08, cx - r * .05, y + r * .26, cx + r * 1.05, y + r * .16); }
        if (acc.scarf) { g.fillStyle = SCARF[scarf]; disc(g, cx, y + r * .92, r * .98, r * .27); g.fillRect(cx - r * .72, y + r * .95, r * .4, r * 1.15); }
        if (acc.hat) { g.fillStyle = '#55638a'; g.fillRect(cx - r * .72, y - r * 1.95, r * 1.44, r * 1.2); g.fillRect(cx - r * 1.15, y - r * .9, r * 2.3, r * .24); g.fillStyle = '#e22f3c'; g.fillRect(cx - r * .72, y - r * 1.2, r * 1.44, r * .28); }
      }
      if (fly) { fly.t += dt / .55; const i = R.length - 1, r = R[i] * S(), u = ease(fly.t), y = fly.y + (pos(i) - fly.y) * u - Math.sin(Math.min(1, fly.t) * Math.PI) * H * .12; ball(g, fly.x + (cx - fly.x) * u, y, r); if (fly.t >= 1) { fly = null; step++; size = 0; trail = []; bx = target = null; setPanel(); el.querySelector(step < 3 ? '.bar' : '#a-eyes').focus?.({ preventScroll: true }); } }
      else if (step < 3) { const r = rad(step), y = gy() - r; ball(g, bx, y, r); g.fillStyle = '#b4c2da'; for (let i = 0; i < 4; i++) disc(g, bx + Math.cos(roll + i * 1.57) * r * .55, y + Math.sin(roll + i * 1.57) * r * .55, r * .13); }
      p.end(t, .3);
      if (done) { for (let i = 0; i < 60; i++) { const h2 = hash(i, 77), y = ((h2 >> 6) % 1000 / 1000 + done * (.12 + (h2 & 15) / 80)) % 1, c = (h2 >> 3) % a.cols, k = [[255, 210, 80], [235, 48, 56], [90, 214, 130]][i % 3]; a.put(c, y * a.rows | 0, i % 2 ? 42 : 43, ...k); a.glow(c, y * a.rows | 0, ...k, 1.3); } }
    },
  };
}

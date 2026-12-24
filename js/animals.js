// Gấu mèo nhảy múa và mèo mướp ngố. Hai con dùng chung một bộ khung, khác lông, tai, đuôi và động tác.
// Gốc toạ độ của khung: giữa hai chân, mặt đất y = 0, cao khoảng 215.
import { REDUCED, clamp } from './ascii.js?v=5';
const { sin, cos, PI, abs } = Math, TAU = PI * 2;
const oval = (g, x, y, rx, ry = rx, r = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, TAU); g.fill(); };
const tri = (g, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.lineTo(p[4], p[5]); g.closePath(); g.fill(); };
const line = (g, w, ...p) => { g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); p.length > 4 ? g.quadraticCurveTo(p[2], p[3], p[4], p[5]) : g.lineTo(p[2], p[3]); g.stroke(); };

const RACCOON = { cat: false, fur: '#8492ab', light: '#eef2f8', dark: '#3d475d', paw: '#5d6982', ring: '#525d74', ear: '#dfe5ef', scarf: '#2fae66', eye: '#ffffff', tailW: 31 };
const TABBY = { cat: true, fur: '#565b67', light: '#a8adb9', dark: '#22242c', paw: '#8a909d', ring: '#343842', ear: '#c98a93', scarf: '#e23a48', eye: '#b9f26a', tailW: 17 };

// Tư thế: arm/leg là góc (0 = buông xuống, dương = dang ra ngoài), sx = lật khi xoay người.
const REST = { x: 0, y: 0, rot: 0, sx: 1, sq: 0, hip: 0, head: 0, hx: 0, hy: 0, aL: .5, aR: .5, lL: 0, lR: 0, tail: 0, hat: 0, flop: 0, open: 1, wink: 0, cross: 0, tongue: 0, mouth: 0, look: 0 };

function tail(g, s, p) {
  const n = 16, pts = []; let x = s.cat ? 26 : 20, y = -22, a = .25 + p.tail * .25;
  for (let i = 0; i <= n; i++) { pts.push([x, y]); x += cos(a) * 7.6; y -= sin(a) * 7.6; a += (s.cat ? .13 : .105) + p.tail * .055; }
  pts.forEach(([x, y], i) => { const u = i / n, w = s.cat ? s.tailW * (1 - u * .25) : s.tailW * (.62 + .55 * sin(u * PI * .82)); g.fillStyle = i === n || (i >> 1) % 2 ? s.ring : s.fur; oval(g, x, y, w / 2); });
}
function limb(g, s, x, y, a, len, w) {
  const ex = x + sin(a) * len, ey = y + cos(a) * len; g.strokeStyle = s.fur; line(g, w, x, y, ex, ey);
  if (s.cat) { g.strokeStyle = s.dark; const c = cos(a), n = sin(a); for (const k of [.38, .62]) line(g, 4, x + n * len * k - c * w * .42, y + c * len * k + n * w * .42, x + n * len * k + c * w * .42, y + c * len * k - n * w * .42); }
  g.fillStyle = s.paw; oval(g, ex, ey, w * .62);
}
function eyes(g, s, p) {
  for (const k of [-1, 1]) {
    const o = k < 0 ? p.open * (1 - p.wink) : p.open, x = k * 21, y = -2;
    if (o < .3) { g.strokeStyle = s.cat ? '#15171d' : '#ffffff'; line(g, 4.5, x - 9, y + 3, x, y - 9, x + 9, y + 3); continue; }
    g.fillStyle = s.eye; oval(g, x, y, 11, 12 * o); g.fillStyle = '#11131c'; const dx = p.look * 4 - k * p.cross * 6; oval(g, x + dx, y + 1, s.cat ? 5.5 : 7, 8.5 * o); g.fillStyle = '#ffffff'; oval(g, x + dx + 2.5, y - 3, 2.6);
  }
}
function head(g, s, p, back) {
  for (const k of [-1, 1]) { // tai
    if (s.cat) { g.fillStyle = s.fur; tri(g, k * 52, -8, k * 50, -62, k * 12, -34); if (!back) { g.fillStyle = s.ear; tri(g, k * 44, -20, k * 45, -48, k * 24, -33); } }
    else { g.fillStyle = s.ear; oval(g, k * 42, -31, 17); g.fillStyle = s.paw; oval(g, k * 42, -29, back ? 14 : 10.5); }
  }
  g.fillStyle = s.fur; oval(g, 0, 0, 56, 43); 
  if (s.cat) {
    g.strokeStyle = s.dark;
    for (const k of [-1, 1]) { line(g, 5, k * 55, -4, k * 44, -1); line(g, 5, k * 53, 11, k * 41, 11); }
    for (const x of [-13, 0, 13]) line(g, 5, x, -36, x * .8, -17);
    if (!back) { g.fillStyle = s.light; oval(g, -10, 18, 16, 13); oval(g, 10, 18, 16, 13); oval(g, 0, 28, 12, 9); }
  } else {
    g.fillStyle = s.light; for (const k of [-1, 1]) tri(g, k * 40, -18, k * 66, 14, k * 28, 34); // má xù
    if (!back) {
      for (const k of [-1, 1]) oval(g, k * 25, -4, 25, 17, k * .35); oval(g, 0, 18, 30, 19); g.fillStyle = s.dark; for (const k of [-1, 1]) oval(g, k * 25, 2, 24, 15, k * .45);
      g.fillStyle = s.fur; tri(g, -8, -38, 8, -38, 0, 8); g.fillStyle = s.light; oval(g, 0, 19, 19, 15);
    }
  }
  if (!back) {
    eyes(g, s, p);
    if (p.tongue > .05) { g.fillStyle = '#ff5f7c'; oval(g, 3, 24 + p.tongue * 7, 7, 4 + p.tongue * 8); }
    if (p.mouth > .05) { g.fillStyle = '#b3203a'; oval(g, 0, 26, 9, 9 * p.mouth); }
    g.strokeStyle = '#4a2a2a'; line(g, 3, -12, 21, -5, 28, 0, 20); line(g, 3, 12, 21, 5, 28, 0, 20);
    g.fillStyle = s.cat ? '#ff7f8c' : '#141824'; oval(g, 0, 13, s.cat ? 6.5 : 9, s.cat ? 5 : 6.5);
    if (s.cat) { g.strokeStyle = '#ffffff'; for (const k of [-1, 1]) for (const j of [-1, 0, 1]) line(g, 2.6, k * 30, 17 + j * 5, k * 74, 14 + j * 13); }
  }
  // nón Noel: chóp nón đổ theo quán tính
  g.save(); g.translate(0, (s.cat ? -27 : -33) + p.hat * 34); g.rotate(p.flop * .12);
  const tx = 34 + p.flop * 26, ty = -46 + abs(p.flop) * 8;
  g.fillStyle = '#e3202f'; g.beginPath(); g.moveTo(-34, -4); g.quadraticCurveTo(-22, -62, 8, -62); g.quadraticCurveTo(30, -62, tx + 5, ty); g.lineTo(tx - 7, ty + 5); g.quadraticCurveTo(26, -34, 34, -4); g.closePath(); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-41, -13, 82, 18, 9); g.fill(); oval(g, tx, ty + 5, 11.5); g.restore();
}
function draw(g, s, p) {
  const back = p.sx < 0; g.lineCap = 'round'; g.lineJoin = 'round'; g.save();
  g.translate(p.x, p.y); g.translate(0, -52); g.rotate(p.rot); g.translate(0, 52);
  g.scale((back ? -1 : 1) * Math.max(.22, abs(p.sx)) * (1 + p.sq * .5), 1 - p.sq);
  if (!back) tail(g, s, p);
  for (const k of [-1, 1]) { const a = k < 0 ? p.lL : p.lR; limb(g, s, k * 21 + p.hip * 8, -28, k * (.12 + a), 21, 24); }
  g.fillStyle = s.fur; g.beginPath(); g.moveTo(-30, -96); g.bezierCurveTo(-52 + p.hip * 6, -66, -52 + p.hip * 14, -12, p.hip * 10, -12); g.bezierCurveTo(52 + p.hip * 14, -12, 52 + p.hip * 6, -66, 30, -96); g.fill();
  if (s.cat) { g.strokeStyle = s.dark; for (const k of [-1, 1]) for (let i = 0; i < 3; i++) line(g, 6, k * (36 + i * 3) + p.hip * 6, -76 + i * 18, k * 27 + p.hip * 7, -72 + i * 18); }
  if (!back) { g.fillStyle = s.light; oval(g, p.hip * 7, -48, 25, 30); }
  const L = s.cat ? 42 : 50; limb(g, s, -34, -84, -p.aL, L, 18); limb(g, s, 34, -84, p.aR, L, 18);
  if (back) tail(g, s, p);
  g.strokeStyle = s.scarf; line(g, 13, -29, -93, 0, -82, 29, -93); if (!back) line(g, 12, 17, -86, 22, -64);
  g.translate(p.hx, -128 + p.hy); g.rotate(p.head); head(g, s, p, back); g.restore();
}

/* Động tác: mỗi hàm nhận u (0→1 trong động tác) và s (giây), trả về phần khác với tư thế nghỉ. */
const bump = (u, a, b, e = .1) => { const f = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }; return f((u - a) / e) * f((b - u) / e); };
const turn = (u, n) => cos(TAU * n * (u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)));
const B = TAU / .98; // một nhịp lắc trái phải
const DANCE = [
  [3.92, (u, s) => { const w = sin(s * B); return { x: w * 14, y: -abs(sin(s * B)) * 9, hip: w, head: -w * .2, aL: 1.55 + w * .75, aR: 1.55 - w * .75, lL: Math.max(0, w) * .7, lR: Math.max(0, -w) * .7, tail: -w, flop: -w, open: .1, mouth: .8 }; }], // vẫy tay so le
  [3.92, (u, s) => { const j = abs(sin(s * B)), w = sin(s * B / 2); return { y: -j * 24, sq: (1 - j) * .1, aL: 2.1 + w * .3, aR: 2.1 - w * .3, lL: j * .7, lR: j * .7, head: w * .16, tail: j * 2 - 1, flop: j * 1.4 - .7, mouth: 1 }; }], // nhún nhảy
  [2.94, (u, s) => ({ sx: turn(u, 2), y: -abs(sin(s * B)) * 8, aL: 1.6, aR: 1.6, tail: sin(s * B), flop: sin(u * PI) * 1.2, open: .1, mouth: .6 })], // xoay vòng
  [3.92, (u, s) => { const w = sin(s * B * 2), v = sin(s * B / 2); return { x: v * 16, hip: w * 1.3, aL: 1.15 + v * 1.3, aR: 1.15 - v * 1.3, head: v * .22, hy: abs(w) * 4, tail: -w * .9, flop: -v, wink: +(v > .2), look: v }; }], // lắc hông, nháy mắt
];
const GOOFY = [
  [3.2, (u, s) => { const k = bump(u, .05, .95); return { head: .42 * k, hx: 6 * k, tongue: k, cross: .9 * k, tail: sin(s * 4), flop: .9 * k, aL: .5, aR: .5 }; }], // nghiêng đầu, lè lưỡi, mắt lé
  [3.2, (u, s) => { const c = bump(u, 0, .6, .12), j = clamp((u - .6) / .3, 0, 1), h = sin(j * PI); return { sq: c * .24 + bump(u, .88, 1, .06) * .2, hip: c * sin(s * 17) * 1.4, y: -h * 44, aL: .4 + h * 2.1, aR: .4 + h * 2.1, lL: h * .9, lR: h * .9, tail: c * sin(s * 13) + h, flop: c * sin(s * 17) * .4 - h, look: c * sin(s * 3) * .6, mouth: h }; }], // lắc mông rồi vồ
  [3.4, (u, s) => { const k = bump(u, .02, .98, .16), q = s * 11; return { rot: 1.5 * k, x: -44 * k, y: -8 * k, aL: .5 + k * (1 + sin(q) * .6), aR: .5 + k * (1 + cos(q) * .6), lL: k * (.6 + sin(q + 1) * .6), lR: k * (.6 + cos(q + 1) * .6), head: -.2 * k + sin(s * 6) * .07 * k, tongue: k * .7, open: 1 - k * .95, tail: sin(s * 6), flop: .6 * k }; }], // ngã lăn đạp chân
  [3.6, (u, s) => { const k = bump(u, .08, .68, .08), sh = bump(u, .3, .55, .05); return { hat: k * .95, head: sin(s * 20) * .16 * sh, hx: sin(s * 20) * 5 * sh, aL: .5 + 1.5 * bump(u, .2, .6), aR: .5 + 2.1 * bump(u, .52, .78, .08), mouth: k * .9, flop: sin(s * 20) * sh - .5 * k, cross: bump(u, .7, 1, .06), tail: k * sin(s * 9) }; }], // nón sụp che mắt
  [3.0, (u, s) => ({ sx: turn(u, 3), y: -abs(sin(s * 10)) * 7, hip: sin(s * 10) * .6, aL: 1.2, aR: 1.2, lL: abs(sin(s * 10)) * .5, lR: abs(cos(s * 10)) * .5, tail: 1.2, flop: 1.2 * sin(u * PI), mouth: .8 })], // đuổi theo đuôi
  [3.2, (u, s) => { const k = bump(u, 0, 1, .12); return { aL: .5 + k * .3, aR: .5 + k * (2 + sin(s * 11) * .45), head: -.2 * k, wink: +(u > .35 && u < .7), mouth: k * .7, tail: sin(s * 5), flop: -.8 * k, x: sin(s * 5.5) * 5 * k, hip: sin(s * 5.5) * .5 * k }; }], // vẫy tay chào
];
function pose(moves, t) {
  const total = moves.reduce((n, m) => n + m[0], 0); let s = t % total, i = 0; while (s >= moves[i][0]) s -= moves[i++][0];
  const at = (m, s) => ({ ...REST, ...m[1](s / m[0], s) }), p = at(moves[i], s), k = Math.min(1, s / .35);
  if (k < 1 && t > 1) { const m = moves[(i || moves.length) - 1], q = at(m, m[0] - 1e-4), e = k * k * (3 - 2 * k); for (const f in p) p[f] = q[f] + (p[f] - q[f]) * e; }
  return p;
}
function stage(g, s, p, W, H) {
  const k = Math.min(W / 262, H / 275); g.save(); g.translate(W / 2, H * .5 + 118 * k); g.scale(k, k);
  g.fillStyle = '#dfe7f4'; oval(g, 0, 5, 126, 12); g.fillStyle = '#93a2bd'; oval(g, p.x, 3, 50 + p.y * .5, 6); draw(g, s, p); g.restore();
}
export const raccoon = (g, t, W, H) => stage(g, RACCOON, pose(DANCE, REDUCED ? .72 : t), W, H);
export const tabby = (g, t, W, H) => stage(g, TABBY, pose(GOOFY, REDUCED ? 1.5 : t), W, H);

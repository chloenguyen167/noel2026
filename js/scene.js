// Đêm tuyết, cây thông 3D, ngôi sao và 5 hộp quà.
import { hash, clamp, ease, REDUCED } from './ascii.js';
const cc = s => [...s].map(c => c.charCodeAt(0));
const NEEDLE = cc('VWXxvxv&%*xVXWv&x+'), GAR = cc('~+=o*-+~+='), TRUNK = cc('HHH|H|'), BOX = cc('#%&XW#8#'), SPARK = cc('*+*.');
const AT = 64, HASHC = 35, STAR = 42, O = 79, TAU = Math.PI * 2;
export const BUILD = 9.2, GIFTS_AT = 9.7, READY = 11;
const FLY = 1.25;
export const GIFT_COLORS = [ // [hộp, ruy băng]
  [[214, 38, 48], [255, 206, 96]], [[36, 146, 84], [255, 226, 170]], [[246, 190, 72], [206, 26, 44]],
  [[232, 236, 244], [214, 38, 48]], [[150, 24, 48], [240, 240, 246]]];
const frac = x => x - Math.floor(x);
const radius = h => (Math.pow(1 - h, .9) * .95 + .035) * (1.09 - .2 * frac(h * 7));

export class Scene {
  constructor(a) { this.a = a; this.t = 0; this.drag = 0; this.bursts = []; this.gifts = GIFT_COLORS.map(() => ({ hover: 0, want: 0, open: false, hop: 9 })); this.flakes = []; }
  layout(W, H) {
    const a = this.a, tall = W / H < .85, small = Math.min(W, H) < 480;
    const want = clamp(H / (tall ? 128 : 112), small && !tall ? 5 : 6, 12);
    if (!a.resize(W, H, want)) return;
    const row = Math.min(W - 28, tall ? 620 : H * .95), slot = row / 5;
    const gw = Math.min(slot * .76, H * .13), gh = gw * .82, bottom = H - (tall ? 94 : small ? 34 : 58);
    const top = tall ? Math.max(92, H * .125) : small ? 8 : 26;
    const ground = bottom - gh * (tall ? 1.02 : .98);
    const starR = clamp(H * .052, 19, 60), y1 = top + starR * 1.75;
    const total = ground - y1, trunk = total * .125;
    this.L = { W, H, tall, cx: W / 2, y0: ground - trunk, y1, Ht: total - trunk, ground, starY: top + starR, starR,
      hw: Math.min(W * .435, (total - trunk) * .46), horizon: H * .56,
      gifts: this.gifts.map((_, i) => ({ x: W / 2 + (i - 2) * slot, y: bottom - (i % 2 ? gh * .16 : 0), w: gw, h: gh })) };
    this.make();
  }
  make() {
    const { L, a } = this, rnd = Math.random;
    const cells = L.hw * L.Ht / (a.cw * a.ch), N = Math.round(clamp(cells * 6, 2500, 30000));
    const P = [];
    const add = (kind, h, th, r, y, seed) => P.push({ kind, h, c: Math.cos(th), s: Math.sin(th), th, r, y, b: .7 + h * (BUILD - 2.6) + rnd() * .9 + (kind ? .6 : 0), v: rnd(), w: 1 + rnd() * 2.4, i: P.length, seed });
    for (let n = 0; n < N;) {
      const h = rnd() * .995, R = radius(h); if (rnd() > R * 1.05) continue;
      const th = rnd() * TAU, f = frac(h * 7);
      const wave = 1 + .055 * Math.sin(th * 9 + Math.floor(h * 7) * 2.1) + .03 * Math.sin(th * 23);
      const deep = rnd() < .22 ? .72 + rnd() * .2 : .92 + rnd() * .1;
      add(0, h, th, R * wave * deep, (1 - f) * .018 * Math.sin(th * 9 + 1) - h, deep); n++;
    }
    const G = Math.round(clamp(cells * .62, 380, 2600)), turns = 5.5;
    for (let n = 0; n < G; n++) { // dây kim tuyến xoắn ốc
      const u = (n + rnd()) / G, h = 1 - Math.pow(u, .62) * .93; // dày hơn ở phần đáy rộng
      const th = h * turns * TAU + (rnd() - .5) * .05; add(1, h, th, radius(h) * 1.03, -h + .012 * Math.sin(th * 6) + (rnd() - .5) * .012, 1);
    }
    const NL = Math.round(clamp(cells * .07, 90, 230));
    for (let n = 0; n < NL; n++) { // đèn vàng
      const u = (n + .5) / NL, h = 1 - Math.pow(u, .62) * .95, on = n % 3, th = on ? h * turns * TAU : rnd() * TAU;
      add(2, h, th, radius(h) * 1.06, -h, 1);
    }
    for (let n = 0; n < 30; n++) { // trái châu, chủ yếu màu đỏ
      const h = 1 - Math.pow((n + .6) / 30, .6) * .93; add(3, h, n * 2.39996, radius(h) * 1.04, -h, n % 5 === 1 ? 1 : n % 5 === 3 ? 2 : 0);
    }
    for (let n = 0; n < 46; n++) { const h = 1 - Math.pow(rnd(), .6) * .95; add(4, h, rnd() * TAU, radius(h) * 1.03, -h, 0); } // quả mọng đỏ
    this.P = P;
    const F = Math.round(a.cols * a.rows * .017);
    this.flakes = Array.from({ length: F }, () => ({ x: rnd(), y: rnd(), d: Math.pow(rnd(), 1.4), p: rnd() * 9 }));
  }
  giftRects() { return this.L.gifts; }
  burst(x, y, n, col, sp = 1) {
    for (let i = 0; i < n; i++) { const an = Math.random() * TAU, v = (.25 + Math.random()) * sp * this.L.H * .22; this.bursts.push({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, t: 0, l: .7 + Math.random() * .8, col, g: sp < 0 ? 0 : 60 }); }
  }
  openGift(i) { const g = this.gifts[i], b = this.L.gifts[i]; g.open = true; g.hop = 0; this.burst(b.x, b.y - b.h, 44, GIFT_COLORS[i][1], .8); }
  replay() { this.t = 0; this.starred = false; this.bursts = []; this.gifts.forEach(g => g.open = false); }
  frame(dt) {
    const { a, L } = this; this.t += dt; const t = this.t; a.clear();
    this.sky(t, dt); this.tree(t); this.star(t);
    for (let i = 0; i < 5; i++) this.gift(i, t, dt);
    this.snow(t, dt, true); this.sparks(dt); a.flush();
  }
  sky(t) {
    const { a, L } = this, r0 = Math.floor(L.horizon / a.ch), tick = Math.floor(t * 1.5);
    const lit = clamp((t - 1) / 8), gx = L.cx / a.cw, gy = (L.ground + 8) / a.ch, rx = L.hw * 1.25 / a.cw, ry = L.Ht * .16 / a.ch;
    for (let r = r0; r < a.rows; r++) {
      const d = (r - r0) / (a.rows - r0);
      for (let c = 0; c < a.cols; c++) {
        const h = hash(c, r * 131); if (h % 100 > 34 + d * 30) continue;
        const tw = hash(c + r * a.cols, tick + (h % 7)) % 9 === 0 ? 1.5 : 1;
        const q = Math.max(0, 1 - ((c - gx) / rx) ** 2 - ((r - gy) / ry) ** 2) * lit;
        const v = (44 + d * 62) * tw * (.7 + (h >> 9 & 31) / 60);
        const k = d < .14 ? 46 : (h >> 5) % 10 < 5 + d * 2 ? 46 : 45;
        a.put(c, r, k, v + q * 130, v * 1.04 + q * 92, v * 1.16 + q * 30);
      }
    }
    if (lit > 0) for (let i = -8; i <= 8; i++) a.glow(gx + i * rx / 9 | 0, gy | 0, 110, 70, 20, lit * 2.2);
    this.snow(t, 0, false);
  }
  snow(t, dt, front) {
    const { a } = this;
    for (const f of this.flakes) {
      if (front && dt) {
        f.y += dt * (.022 + f.d * .075) * (REDUCED ? 0 : 1); f.x += dt * .012 * Math.sin(t * .5 + f.p) + dt * .006 * f.d;
        if (f.y > 1) { f.y -= 1; f.x = Math.random(); } f.x = frac(f.x);
      }
      if (front !== (f.d > .8)) continue;
      const c = f.x * a.cols | 0, r = f.y * a.rows | 0, v = 80 + f.d * 175;
      a.put(c, r, f.d > .62 ? 42 : f.d > .36 ? 43 : 46, v, v, v + 6);
      if (f.d > .7) a.glow(c, r, 120, 130, 160, .8);
    }
  }
  tree(t) {
    const { a, L } = this, { cw, ch } = a;
    const phi = this.drag + (REDUCED ? .6 : t * .36 + 8 * (1 - Math.exp(-t / 3.6))), C = Math.cos(phi), S = Math.sin(phi);
    const tk = REDUCED ? 0 : t * 5;
    // thân cây
    const tw = Math.max(L.hw * .085, cw * 2.5), rows = Math.ceil((L.ground - L.y0) / ch) + 3, r0 = Math.floor(L.y0 / ch) - 2, up = clamp(t / .9) * rows;
    for (let k = 0; k < up; k++) {
      const r = r0 + rows - 1 - k, f = k / rows, w = tw * (1 + .45 * (1 - f) ** 3);
      for (let c = Math.round((L.cx - w) / cw); c <= (L.cx + w) / cw; c++) {
        const u = (c * cw - L.cx) / w, v = (.95 - .45 * u) * (.75 + (hash(c * 7 + (phi * 3 | 0), r) % 50) / 120);
        a.putZ(c, r, -L.hw * .2, TRUNK[hash(c, r * 3 + (tk * .5 | 0)) % TRUNK.length], 205 * v, 128 * v, 70 * v);
      }
    }
    for (const p of this.P) {
      const age = t - p.b; if (age < 0) continue;
      const e = age > FLY ? 1 : ease(age / FLY), q = 1 - e;
      let cs = p.c, sn = p.s, R = p.r;
      if (q > 0) { const th = p.th - q * 3.4; cs = Math.cos(th); sn = Math.sin(th); R += q * (.55 + p.v * .5); }
      const x = (cs * C - sn * S) * R, z = (cs * S + sn * C) * R; // xoay quanh trục đứng
      const X = L.cx + x * L.hw, Y = L.y0 + p.y * L.Ht + z * L.hw * .13 + q * L.Ht * .2;
      const c = Math.floor(X / cw), r = Math.floor(Y / ch), zz = z * L.hw;
      const n = hash(p.i, tk + p.v * 8 | 0);
      if (q > .02) { // đang bay vào: bụi sáng
        const k = .45 + .55 * e;
        if (a.putZ(c, r, zz, SPARK[n % 4], 255 * k, 226 * k, 150 * k) && n % 5 === 0) a.glow(c, r, 255, 190, 90, 1.2);
        continue;
      }
      const frost = Math.exp(-(age - FLY) / .55), nz = z / (R || 1), nx = x / (R || 1);
      if (p.kind === 0) {
        const lam = clamp(.36 + .42 * nz - .3 * nx), v = (.3 + .85 * lam) * (.62 + p.v * .55) * (p.seed < .92 ? .55 : 1) * (z < 0 ? .5 : 1);
        const f = frost > .04 ? frost : 0, R0 = 84 * v, G0 = 214 * v, B0 = 122 * v;
        if (a.putZ(c, r, zz, f > .34 ? HASHC : NEEDLE[n % NEEDLE.length], R0 + (255 - R0) * f, G0 + (255 - G0) * f, B0 + (255 - B0) * f)) {
          if (f > .2) a.glow(c, r, 210, 225, 255, f * .55); else a.glow(c, r, 8, 34, 18, v * .7);
        }
      } else if (z < -.12 * p.r) continue;
      else if (p.kind === 1) {
        const v = .62 + .38 * nz + (n & 31) / 120;
        if (a.putZ(c, r, zz + L.hw * .02, GAR[n % GAR.length], 255 * v, 214 * v, 122 * v)) a.glow(c, r, 255, 160, 50, .55 * v);
      } else if (p.kind === 2) {
        const pulse = REDUCED ? .75 : (.5 + .5 * Math.sin(t * p.w + p.v * 20)) ** 1.5, v = .55 + .45 * pulse;
        if (a.putZ(c, r, zz + L.hw * .07, AT, 255 * v, 240 * v, 196 * v)) { a.glow(c, r, 255, 188, 84, .9 + 8.5 * pulse); if (pulse > .75) a.putZ(c + 1, r, zz + L.hw * .05, STAR, 255, 220, 140); }
      } else if (p.kind === 3) {
        const [Rr, Gg, Bb] = p.seed === 0 ? [246, 44, 56] : p.seed === 1 ? [255, 190, 62] : [226, 234, 248];
        const w = p.h > .8 ? 2 : 3, hh = p.h > .8 ? 2 : 3;
        for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
          const v = 1.12 - .16 * j - .1 * i; if (a.putZ(c + i - 1, r + j - 1, zz + L.hw * .05, j === 0 || (i === 1 && hash(p.i + i, tk | 0) % 2) ? AT : O, Rr * v, Gg * v, Bb * v)) a.glow(c + i - 1, r + j - 1, Rr, Gg, Bb, .55);
        }
      } else if (a.putZ(c, r, zz + L.hw * .04, 111, 235, 48, 56)) a.glow(c, r, 235, 30, 40, .5);
    }
    // ba vệt phép thuật xoắn quanh cây lúc đang dựng
    if (t < BUILD + .8 && !REDUCED) for (let k = 0; k < 3; k++) for (let j = 0; j < 46; j++) {
      const tt = t - j * .022; if (tt < .1) break;
      const h = clamp(tt / BUILD, 0, 1.02), R = (Math.max(0, 1 - h) * .98 + .06) * (1.16 + .05 * Math.sin(tt * 5 + k)), th = tt * 3.1 + k * TAU / 3, z = Math.sin(th) * R, f = 1 - j / 46;
      const c = Math.floor((L.cx + Math.cos(th) * R * L.hw) / cw), r = Math.floor((L.y0 - h * L.Ht + z * L.hw * .2) / ch);
      if (a.putZ(c, r, z * L.hw, j < 3 ? AT : SPARK[(hash(j, tk | 0)) % 4], 255 * f + 20, 225 * f + 10, 150 * f)) a.glow(c, r, 255, 180, 70, f * f * (j < 3 ? 9 : 2.2));
    }
  }
  star(t) {
    const { a, L } = this, k = REDUCED ? 1 : t - BUILD + .5; if (k <= 0) return;
    const e = clamp(k / .6), pop = e + Math.sin(e * Math.PI) * .45, R = L.starR * pop, wob = REDUCED ? 1 : .86 + .14 * Math.cos(t * .9);
    if (!this.starred && k > .3) { this.starred = true; if (!REDUCED && k < 1) this.burst(L.cx, L.starY, 110, [255, 214, 110], 1.3); }
    const { cw, ch } = a, c0 = Math.round(L.cx / cw), rr = Math.ceil(R / ch) + 1, cr = Math.ceil(R / cw) + 1, r0 = Math.round(L.starY / ch);
    const flash = Math.exp(-Math.max(0, k - .3) * 1.6), pulse = .85 + .15 * Math.sin(t * 2.2);
    for (let j = -rr; j <= rr; j++) for (let i = -cr; i <= cr; i++) {
      const x = i * cw / wob, y = j * ch, d = Math.hypot(x, y) / R, an = Math.abs(((Math.atan2(x, -y) / TAU * 5 + 10.5) % 1) - .5) * TAU / 5;
      // khoảng cách tới cạnh sao 5 cánh
      const inner = .44, edge = inner * Math.sin(Math.PI / 5) / (Math.sin(an) * (1 - inner * Math.cos(Math.PI / 5)) + inner * Math.sin(Math.PI / 5) * Math.cos(an));
      if (d > edge * 1.04) continue;
      const s = d / edge, v = (s < .5 ? 1.05 : s < .8 ? .95 : .82) * pulse;
      a.putZ(c0 + i, r0 + j, 1e6, s < .5 ? AT : s < .82 ? HASHC : STAR, 255 * v, (s < .5 ? 232 : 200) * v, (s < .5 ? 140 : 66) * v);
      a.glow(c0 + i, r0 + j, 255, 186, 50, .75 + flash * 3);
    }
    if (e >= 1) for (let j = 0; j < 2; j++) for (let i = -2 + j; i <= 2 - j; i++) { // nơ đỏ ở đỉnh, ngay dưới sao
      a.putZ(c0 + i, Math.round((L.starY + L.starR * .95) / ch) + j, 2e6, i ? O : AT, 250, 40, 52); a.glow(c0 + i, r0 + rr, 255, 30, 40, .5);
    }
  }
  gift(i, t, dt) {
    const { a, L } = this, g = this.gifts[i], b = L.gifts[i], { cw, ch } = a;
    const born = REDUCED ? 9 : t - GIFTS_AT - i * .16; if (born <= 0) return;
    g.hover += (g.want - g.hover) * Math.min(1, dt * 12); g.hop += dt;
    const e = clamp(born / .55), fall = (1 - e * e) * L.H * .22, bounce = born > .55 ? Math.abs(Math.sin((born - .55) * 11)) * Math.exp(-(born - .55) * 6) * b.h * .3 : 0;
    const hop = g.hop < .5 ? Math.sin(g.hop / .5 * Math.PI) * b.h * .3 : 0;
    const y1 = Math.round((b.y - fall - bounce - hop - g.hover * b.h * .12) / ch), W = Math.round(b.w / cw / 2), Hh = Math.max(4, Math.round(b.h / ch)), c0 = Math.round(b.x / cw);
    const [col, rib] = GIFT_COLORS[i], lid = Math.max(2, Math.round(Hh * .24)), rw = Math.max(1, Math.round(W * .16)), lift = g.open ? Math.round(clamp(g.hop / .3) * Hh * .34) : 0;
    const tk = REDUCED ? 0 : t * 6, z = 1e7 + (i % 2 ? 0 : 1), boost = 1 + g.hover * .22;
    for (let c = -W; c <= W; c++) { const r = Math.round(b.y / ch); a.put(c0 + c, r, 95, 90, 84, 84); } // bóng
    for (let j = 0; j < Hh; j++) {
      const top = j >= Hh - lid, w = top ? W + 1 : W, r = y1 - 1 - j - (top ? lift : 0);
      for (let c = -w; c <= w; c++) {
        const isR = Math.abs(c) <= rw || (!top && j === Math.round((Hh - lid) * .42)), h = hash((c + 40) * 97 + j * 13 + i * 999, tk + (c * .37 + j * .61 & 3) | 0);
        const u = c / w, v = (top ? 1.08 : .9 - .1 * (Hh - j) / Hh) * (u > .62 ? .62 : 1 - .12 * u) * (.88 + (h & 31) / 130) * boost, k = isR ? rib : col;
        a.putZ(c0 + c, r, z, isR ? (h % 3 ? 72 : 124) : top && j === Hh - lid ? 61 : BOX[h % BOX.length], k[0] * v, k[1] * v, k[2] * v);
        a.glow(c0 + c, r, k[0], k[1], k[2], .26 + g.hover * .4);
      }
    }
    if (lift) for (let k = 0; k < lift; k++) for (let c = -W + 1; c < W; c++) { a.putZ(c0 + c, y1 - 1 - (Hh - lid) - k, z, hash(c, k + tk | 0) % 2 ? 42 : 43, 255, 232, 160); a.glow(c0 + c, y1 - 1 - (Hh - lid) - k, 255, 200, 90, 1); }
    const by = y1 - 1 - Hh - lift, bw = Math.max(2, Math.round(W * .52)); // nơ
    for (let s = -1; s <= 1; s += 2) for (let c = 0; c <= bw; c++) { a.putZ(c0 + s * c, by, z, c === 0 ? AT : c === bw ? (s < 0 ? 40 : 41) : 111, ...rib); if (c && c < bw) a.putZ(c0 + s * c, by - 1, z, c === bw - 1 ? 111 : 95, ...rib); }
  }
  sparks(dt) {
    const { a } = this;
    this.bursts = this.bursts.filter(p => (p.t += dt) < p.l);
    for (const p of this.bursts) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 1.8; p.vy += p.g * dt - p.vy * dt * 1.8;
      const f = 1 - p.t / p.l, c = p.x / a.cw | 0, r = p.y / a.ch | 0;
      a.put(c, r, f > .6 ? STAR : f > .3 ? 43 : 46, p.col[0] * f + 40, p.col[1] * f + 30, p.col[2] * f + 20); a.glow(c, r, ...p.col, f * 2);
    }
  }
}

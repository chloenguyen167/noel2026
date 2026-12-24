// Nội dung bên trong hộp quà. Mỗi view: { hud, panel, frame(g,t,dt,W,H), pointer(type,x,y), key(e) }
import { REDUCED, clamp, hash } from './ascii.js?v=5';
import { WISHES, PHONE } from './content.js?v=5';
import { raccoon, tabby } from './animals.js?v=5';
import { snowballGame, snowmanGame } from './games.js?v=5';
const TAU = Math.PI * 2;
const night = (a, t) => { // tuyết nền
  for (let i = 0; i < a.cols * a.rows * .012; i++) {
    const h = hash(i, 5), sp = 2 + (h & 7), y = ((h >> 8) % 997 / 997 * a.rows + (REDUCED ? 0 : t * sp)) % a.rows, x = ((h >> 4) % 991 / 991 * a.cols + Math.sin(t * .6 + i) * 1.5 + a.cols) % a.cols, v = 50 + (h & 63) * 1.6;
    a.put(x | 0, y | 0, (h & 7) > 5 ? 42 : (h & 7) > 3 ? 43 : 46, v, v, v + 8);
  }
};
export const poly = (g, pts) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); };
export const disc = (g, x, y, r, r2 = r) => { g.beginPath(); g.ellipse(x, y, r, r2, 0, 0, TAU); g.fill(); };

function wish(i) {
  return { title: 'Lời chúc', panel: '<p data-decode></p>', texts: [WISHES[i]], cell: 150, frame(a, p, t, dt, W, H) { night(a, t); (i ? tabby : raccoon)(p.begin(), t, W, H); p.end(t, .4); } };
}

// iPhone 18 Pro xoay 3D, hai mặt + cạnh máy
function phone() {
  let rot = -.5, vel = 0, last = null;
  const cv = [document.createElement('canvas'), document.createElement('canvas')], FW = 150, FH = 314;
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill(); };
  const faces = cv.map(c => { c.width = FW * 2; c.height = FH * 2; const g = c.getContext('2d'); g.scale(2, 2); return g; });
  function front(g, t) {
    g.clearRect(0, 0, FW, FH); g.fillStyle = '#dfe4ec'; rr(g, 0, 0, FW, FH, 25); g.fillStyle = '#07080c'; rr(g, 3.5, 3.5, FW - 7, FH - 7, 22);
    const s = g.createLinearGradient(0, 0, 0, FH); s.addColorStop(0, '#1c2c5c'); s.addColorStop(.55, '#5c2a5c'); s.addColorStop(1, '#b83244'); g.fillStyle = s; rr(g, 9, 9, FW - 18, FH - 18, 17);
    g.fillStyle = '#010102'; rr(g, 55, 15, 40, 14, 7);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 40px "Be Vietnam Pro",system-ui,sans-serif'; g.fillText('00:00', FW / 2, 78);
    g.fillStyle = '#ffd978'; g.font = '800 30px "Be Vietnam Pro",system-ui,sans-serif'; g.fillText('25.12', FW / 2, 110);
    for (let i = 0; i < 4; i++) { const y = 146 + i * 23, w = 16 + i * 11; g.fillStyle = i % 2 ? '#38b06c' : '#54d489'; poly(g, [[75, y - 12], [75 - w, y + 30], [75 + w, y + 30]]); }
    g.fillStyle = '#ffd34e'; disc(g, 75, 132, 7); g.fillStyle = '#a8683a'; g.fillRect(68, 242, 14, 18);
    for (let i = 0; i < 9; i++) { g.fillStyle = (i + (REDUCED ? 0 : t * 2 | 0)) % 3 ? '#ffe28a' : '#ff4b58'; disc(g, 75 + Math.sin(i * 2.4) * (8 + i * 4), 152 + i * 9.5, 4); }
    g.fillStyle = '#fff'; rr(g, 48, 291, 54, 5, 2);
  }
  function back(g) {
    const b = g.createLinearGradient(0, 0, FW, FH); b.addColorStop(0, '#a3acbb'); b.addColorStop(.5, '#7d8696'); b.addColorStop(1, '#596273');
    g.clearRect(0, 0, FW, FH); g.fillStyle = b; rr(g, 0, 0, FW, FH, 25); g.fillStyle = '#f4f7fb'; rr(g, 6, 9, FW - 12, 87, 24); g.fillStyle = '#8c95a6'; rr(g, 8.5, 11.5, FW - 17, 82, 22);
    for (const [x, y] of [[33, 33], [33, 73], [70, 53]]) { g.fillStyle = '#ffffff'; disc(g, x, y, 18.5); g.fillStyle = '#0c0d14'; disc(g, x, y, 15); g.fillStyle = '#34508c'; disc(g, x, y, 8); g.fillStyle = '#e8f1ff'; disc(g, x - 4, y - 5, 3.4); }
    g.fillStyle = '#fff3cf'; disc(g, 125, 31, 7); g.fillStyle = '#1a1016'; disc(g, 125, 73, 6.5);
    g.fillStyle = '#ffffff'; disc(g, 68, 187, 13, 16); disc(g, 82, 187, 13, 16); g.save(); g.translate(80, 163); g.rotate(.6); disc(g, 0, 0, 4, 8); g.restore(); g.fillStyle = '#7d8696'; disc(g, 99, 184, 8);
  }
  return {
    title: PHONE.title, panel: `<h3 data-decode></h3><p data-decode></p>`, texts: [PHONE.title, PHONE.text], cursor: 'grab', cell: 118,
    pointer(ty, x) { if (ty === 'down') last = x; else if (ty === 'move' && last !== null) { vel = (x - last) * .5; rot += (x - last) * .012; last = x; } else if (ty === 'up') last = null; },
    key(e) { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { rot += d * .25; return true; } },
    frame(a, p, t, dt, W, H) {
      night(a, t); if (last === null) { vel *= 1 - Math.min(1, dt * 2.5); rot += (REDUCED ? 0 : .75 * dt) + vel * dt * .4; }
      front(faces[0], t); back(faces[1]);
      const g = p.begin(), s = Math.min(H * .9 / FH, W * .72 / FW), c = Math.cos(rot), sn = Math.sin(rot), w = FW * s * Math.abs(c), th = 17 * s * Math.abs(sn), h = FH * s;
      const y = H / 2 - h / 2 + (REDUCED ? 0 : Math.sin(t * 1.3) * 4), side = (c > 0 ? 1 : -1) * (sn > 0 ? 1 : -1), x = W / 2 - w / 2;
      const m = g.createLinearGradient(0, y, 0, y + h); m.addColorStop(0, '#ffffff'); m.addColorStop(.4, '#8d96a6'); m.addColorStop(1, '#d5dbe5'); g.fillStyle = m;
      const sc = Math.max(.02, Math.abs(c)); // thân máy dày: xếp chồng nhiều lớp bo góc
      for (let k = 0; k <= 10; k++) { g.save(); g.translate(x + side * th * (k / 10 - .5), y); g.scale(sc, 1); rr(g, 0, 0, FW * s, h, 25 * s); g.restore(); }
      g.drawImage(cv[c > 0 ? 0 : 1], x - side * th * .5, y, w, h);
      const gx = x + ((t * .22) % 1.6 - .3) * w; if (!REDUCED) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,.16)'; poly(g, [[gx, y], [gx + w * .16, y], [gx - w * .1, y + h], [gx - w * .26, y + h]]); g.globalCompositeOperation = 'source-over'; }
      p.end(t, .5);
    },
  };
}
export const VIEWS = [() => wish(0), snowballGame, phone, snowmanGame, () => wish(1)];
export { night, clamp };

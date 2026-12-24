// Đĩa than bằng ký tự: vẽ đĩa lên Painter rồi in từng ô thành chữ, nền trong suốt.
import { Painter, REDUCED } from './ascii.js?v=5';
const TAU = Math.PI * 2;
export function vinyl(cv, state) { // state() -> { on, track }
  const c = cv.getContext('2d'), a = { cols: 0, rows: 0, cw: 0, ch: 0, glow() { } }, p = new Painter(a);
  a.put = (x, y, code, r, g, b) => { r *= 1.55; g *= 1.55; b *= 1.55; c.fillStyle = `rgb(${Math.min(255, r) | 0},${Math.min(255, g) | 0},${Math.min(255, b) | 0})`; c.fillText(String.fromCharCode(code), (x + .5) * a.cw, (y + .5) * a.ch); };
  let ang = .5, speed = 0, last = 0, D = 0, t = 0;
  function draw() {
    const R = D / 2, g = p.begin(), ring = (r, w, col) => { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.arc(0, 0, r * R, 0, TAU); g.stroke(); }, disc = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x * R, y * R, r * R, 0, TAU); g.fill(); };
    g.translate(R, R); g.rotate(ang); disc(0, 0, .97, '#465372'); ring(.92, R * .09, '#8c9cc0'); ring(.68, R * .05, '#64749a');
    for (const k of [0, Math.PI]) { g.fillStyle = '#dfe8fb'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R * .94, k - .3, k + .3); g.fill(); } // vệt sáng để thấy đĩa đang quay
    disc(0, 0, .43, state().track === 'box' ? '#2fbf6c' : '#f0283c'); disc(.25, 0, .11, '#ffe28a'); disc(0, 0, .09, '#ffffff');
    c.clearRect(0, 0, D, D); p.end(t);
  }
  function size() {
    D = cv.clientWidth; if (!D) return; const k = Math.min(2, devicePixelRatio || 1); cv.width = cv.height = D * k; c.setTransform(k, 0, 0, k, 0, 0);
    a.ch = D / Math.round(D / 4.4); a.cw = D / Math.round(D / 2.9); a.rows = Math.round(D / a.ch); a.cols = Math.round(D / a.cw);
    c.font = `600 ${a.ch * 1.15}px "JetBrains Mono",monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; draw();
  }
  function loop(now) {
    requestAnimationFrame(loop); if (now - last < 48) return; const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (!D || document.querySelector('dialog[open]')) return;
    speed += ((state().on ? 2.6 : 0) - speed) * Math.min(1, dt * 4); ang = (ang + speed * dt) % TAU; t += dt; draw();
  }
  new ResizeObserver(size).observe(cv); document.fonts.ready.then(size); if (!REDUCED) requestAnimationFrame(loop);
  return { redraw: () => D && draw(), angle: () => ang };
}

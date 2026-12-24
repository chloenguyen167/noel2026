// Nhạc nền: mặc định phát file mp3, kèm một hộp nhạc tự tổng hợp để đổi bài / dự phòng.
import { MUSIC } from './content.js?v=5';
import { vinyl } from './vinyl.js?v=5';
const $ = s => document.querySelector(s), btn = $('#music'), swap = $('#swap');
const store = { get: k => { try { return localStorage.getItem(k); } catch { } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
let on = true, track = (store.get('noel-track') || MUSIC.first) === 'box' ? 'box' : 'file', failed = false;

/* ---------- hộp nhạc: Jingle Bells (1857) ---------- */
const N = { G: 67, A: 69, B: 71, C: 72, D: 74, E: 76, F: 77, g: 79, a: 81 };
const VERSE = 'G1 E1 D1 C1 G3 G.5 G.5 G1 E1 D1 C1 A4 A1 F1 E1 D1 B4 g1 g1 F1 D1 E4 G1 E1 D1 C1 G4 G1 E1 D1 C1 A3 A1 A1 F1 E1 D1 g1 g1 g1 g1 a1 g1 F1 D1 C2 g2 ';
const HALF = 'E1 E1 E2 E1 E1 E2 E1 g1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 ';
const TUNE = (VERSE + HALF + 'E1 D1 D1 E1 D2 g2 ' + HALF + 'g1 g1 F1 D1 C4').split(' ').map(s => [N[s[0]], +s.slice(1)]);
const BARS = 'CCCFFGGCCCCFFGGCCCCCFCDGCCCCFCGC', CH = { C: [48, 55, 64], F: [53, 60, 69], G: [55, 62, 71], D: [50, 57, 66] };
const BEAT = .56, SONG = []; { let b = 0; for (const [m, d] of TUNE) { SONG.push([b, m + 12, .5]); b += d; } [...BARS].forEach((c, i) => CH[c].concat(CH[c][1]).forEach((m, k) => SONG.push([i * 4 + k, m, .2]))); SONG.sort((x, y) => x[0] - y[0]); }
const LEN = BARS.length * 4 * BEAT;
let ac, out, timer = 0, idx = 0, t0 = 0;
function ping(m, t, v) {
  const f = 440 * 2 ** ((m - 69) / 12);
  for (const [k, a, d] of [[1, 1, 1.9], [3.01, .22, .7], [5.4, .07, .25]]) {
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * k;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(out); o.start(t); o.stop(t + d + .05);
  }
}
function boxPlay() {
  if (!out) {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain();
    const d = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain(); d.delayTime.value = .27; fb.gain.value = .32; wet.gain.value = .3;
    out.connect(ac.destination); out.connect(d); d.connect(fb).connect(d); d.connect(wet).connect(ac.destination);
  }
  ac.resume(); clearInterval(timer); idx = 0; t0 = ac.currentTime + .15;
  out.gain.cancelScheduledValues(0); out.gain.setValueAtTime(0, ac.currentTime); out.gain.linearRampToValueAtTime(MUSIC.volume / 100 * 1.1, ac.currentTime + 2);
  timer = setInterval(() => { // xếp trước 1,5 giây để không bị vấp
    while (t0 + SONG[idx][0] * BEAT < ac.currentTime + 1.5) { const [b, m, v] = SONG[idx]; ping(m, Math.max(ac.currentTime, t0 + b * BEAT), v); if (++idx === SONG.length) { idx = 0; t0 += LEN + BEAT * 2; } }
  }, 250);
}
function boxStop() { clearInterval(timer); timer = 0; if (out) { out.gain.cancelScheduledValues(0); out.gain.setTargetAtTime(0, ac.currentTime, .08); setTimeout(() => { if (!timer && audio.paused) ac.suspend(); }, 400); } }

/* ---------- file nhạc ---------- */
const audio = new Audio(); audio.loop = true; audio.preload = 'none'; audio.src = MUSIC.file;
let route = null;
function filePlay() {
  // Đi qua Web Audio để chỉnh được âm lượng cả trên iPhone (iOS bỏ qua audio.volume).
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    if (!route) { route = ac.createGain(); ac.createMediaElementSource(audio).connect(route).connect(ac.destination); }
    route.gain.cancelScheduledValues(0); route.gain.setValueAtTime(0, ac.currentTime); route.gain.linearRampToValueAtTime(MUSIC.volume / 100, ac.currentTime + 2.5);
  } catch { audio.volume = MUSIC.volume / 100; }
  audio.play().catch(e => { if (e.name !== 'AbortError' && e.name !== 'NotAllowedError') fileFail(); });
}
function fileStop() { audio.pause(); }
function fileFail() { failed = true; if (track === 'file') { track = 'box'; if (on) boxPlay(); draw(); } }
audio.onerror = fileFail;

const disk = vinyl(swap.querySelector('canvas'), () => ({ on, track }));
function draw() {
  btn.setAttribute('aria-pressed', on); btn.title = on ? 'Tắt nhạc' : 'Bật nhạc';
  const other = track === 'file' ? 'Hộp nhạc' : MUSIC.title; const say = on ? 'Đổi nhạc sang ' + other : 'Bật nhạc'; swap.title = say; swap.setAttribute('aria-label', say);
  swap.hidden = failed; disk.redraw();
}
const play = () => track === 'file' ? filePlay() : boxPlay(), stop = () => { fileStop(); boxStop(); };
function set(v) { on = v; draw(); v ? play() : stop(); }
btn.onclick = () => { if (on && !sounding()) play(); else set(!on); }; // đang chờ được phép phát thì lần bấm đầu là để phát
// Đĩa than: đang tắt thì bật nhạc, đang phát thì đổi bài.
swap.onclick = () => { if (!on || !sounding()) { set(true); return; } stop(); track = track === 'file' ? 'box' : 'file'; store.set('noel-track', track); draw(); play(); };
// Vào trang là phát luôn. Nếu trình duyệt chặn tự phát tiếng thì phát ngay ở lần chạm / bấm phím đầu tiên.
const sounding = () => ac?.state === 'running' && (track === 'file' ? !audio.paused : !!timer);
const EV = ['pointerup', 'touchend', 'click', 'keydown'];
const wake = e => {
  if (sounding()) { EV.forEach(n => removeEventListener(n, wake, true)); return; }
  if (on && !btn.contains(e.target) && !swap.contains(e.target)) play();
};
EV.forEach(n => addEventListener(n, wake, true));
document.addEventListener('visibilitychange', () => { if (on) document.hidden ? stop() : play(); });
draw(); play();
export const state = () => ({ on, track, failed, file: !audio.paused, at: audio.currentTime, gain: route?.gain.value, ac: ac?.state, box: !!timer, angle: disk.angle() });
export const seek = s => { audio.currentTime = s; };

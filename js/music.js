// Nhạc nền: mặc định phát từ YouTube, kèm một hộp nhạc tự tổng hợp để đổi bài / dự phòng.
import { MUSIC } from './content.js';
const $ = s => document.querySelector(s), btn = $('#music'), card = $('#player'), swap = $('#swap'), note = $('#note');
const store = { get: k => { try { return localStorage.getItem(k); } catch { } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
let on = false, track = (store.get('noel-track') || MUSIC.first) === 'box' ? 'box' : 'yt', yt = null, ytReady = false, failed = false, fade = 0, watch = 0;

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
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain();
    const d = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain(); d.delayTime.value = .27; fb.gain.value = .32; wet.gain.value = .3;
    out.connect(ac.destination); out.connect(d); d.connect(fb).connect(d); d.connect(wet).connect(ac.destination);
  }
  ac.resume(); clearInterval(timer); idx = 0; t0 = ac.currentTime + .15;
  out.gain.cancelScheduledValues(0); out.gain.setValueAtTime(0, ac.currentTime); out.gain.linearRampToValueAtTime(MUSIC.volume / 100 * 1.1, ac.currentTime + 2);
  timer = setInterval(() => { // xếp trước 1,5 giây để không bị vấp
    while (t0 + SONG[idx][0] * BEAT < ac.currentTime + 1.5) { const [b, m, v] = SONG[idx]; ping(m, Math.max(ac.currentTime, t0 + b * BEAT), v); if (++idx === SONG.length) { idx = 0; t0 += LEN + BEAT * 2; } }
  }, 250);
}
function boxStop() { clearInterval(timer); timer = 0; if (ac) { out.gain.cancelScheduledValues(0); out.gain.setTargetAtTime(0, ac.currentTime, .08); setTimeout(() => { if (!timer) ac.suspend(); }, 400); } }

/* ---------- YouTube ---------- */
function loadYT() {
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = ytFail; document.head.append(s);
  window.onYouTubeIframeAPIReady = () => {
    yt = new YT.Player('yt', {
      host: 'https://www.youtube-nocookie.com', videoId: MUSIC.youtube, width: '100%', height: '100%',
      playerVars: { playsinline: 1, controls: 1, rel: 0, start: MUSIC.start },
      events: {
        onReady: () => { ytReady = true; yt.getIframe().title = MUSIC.title; if (on && track === 'yt') ytPlay(); },
        onStateChange: e => { const want = on && track === 'yt' && !document.hidden; card.dataset.song = e.data === 1; if (e.data === 0 && want) { yt.seekTo(0); yt.playVideo(); } if (e.data === 1) { note.hidden = true; if (!want) yt.pauseVideo(); } },
        onError: ytFail,
      },
    });
  };
}
function ytPlay() {
  if (!ytReady) return; clearInterval(fade); let v = 4; yt.setVolume(v); yt.playVideo();
  fade = setInterval(() => { v += 2; yt.setVolume(Math.min(v, MUSIC.volume)); if (v >= MUSIC.volume) clearInterval(fade); }, 120);
  clearTimeout(watch); watch = setTimeout(() => { const s = yt.getPlayerState(); if (!on || track !== 'yt' || s === 1) return; const t = yt.getCurrentTime(); setTimeout(() => { if (!on || track !== 'yt' || yt.getPlayerState() === 1) return; note.textContent = yt.getCurrentTime() > t ? 'YouTube đang phát quảng cáo' : 'Chạm ▶ để nghe'; note.hidden = false; }, 700); }, 2500); // iOS có thể bắt chạm thẳng vào khung
}
function ytStop() { clearInterval(fade); clearTimeout(watch); if (ytReady) yt.pauseVideo(); }
// Lỗi 5 là lỗi phát tạm thời: chuyển sang hộp nhạc nhưng vẫn cho quay lại; các lỗi khác là không phát được.
function ytFail(e) { clearInterval(fade); clearTimeout(watch); if (e?.data !== 5) failed = true; if (track === 'yt') { track = 'box'; if (on) boxPlay(); draw(); } }

function draw() {
  btn.setAttribute('aria-pressed', on); btn.title = on ? 'Tắt nhạc' : 'Bật nhạc';
  card.dataset.on = on; card.inert = !on; card.dataset.track = track; swap.hidden = failed;
  const other = track === 'yt' ? 'Hộp nhạc' : MUSIC.title; swap.textContent = other; swap.setAttribute('aria-label', 'Đổi nhạc sang ' + other); if (!on || track === 'box') note.hidden = true;
}
const play = () => track === 'yt' ? ytPlay() : boxPlay(), stop = () => { ytStop(); boxStop(); };
function set(v) { on = v; draw(); v ? play() : stop(); }
btn.onclick = () => { set(!on); store.set('noel-music', on ? 'on' : 'off'); };
swap.onclick = () => { stop(); track = track === 'yt' ? 'box' : 'yt'; store.set('noel-track', track); draw(); play(); };
// Trình duyệt chỉ cho phát tiếng sau lần chạm đầu tiên.
const first = e => { if (e.type === 'keydown' && ['Tab', 'Escape', 'Shift'].includes(e.key)) return; removeEventListener('pointerup', first, true); removeEventListener('keydown', first, true); if (!on && store.get('noel-music') !== 'off' && !btn.contains(e.target)) set(true); };
addEventListener('pointerup', first, true); addEventListener('keydown', first, true);
document.addEventListener('visibilitychange', () => { if (on) document.hidden ? stop() : play(); });
draw(); setTimeout(loadYT, 600);
export const state = () => ({ on, track, failed, ytReady, yt: ytReady ? yt.getPlayerState() : null, vol: ytReady ? yt.getVolume() : null, at: ytReady ? yt.getCurrentTime() : null, ac: ac?.state, box: !!timer });
export const seek = s => yt.seekTo(s);

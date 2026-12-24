// Bộ vẽ ký tự: một lưới ô, mỗi ô có ký tự + màu + quầng sáng, vẽ bằng WebGL.
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D data,glow,atlas;uniform vec2 res,cs,grid;uniform vec3 bg;
void main(){
  vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
  vec2 cell=floor(p/cs),q=p-cell*cs;
  vec4 d=texture2D(data,(cell+.5)/grid);
  float i=floor(d.a*255.+.5);
  vec2 ac=vec2(mod(i,16.),floor(i/16.));
  float a=i<.5?0.:texture2D(atlas,(ac*cs+q)/(cs*vec2(16.,6.))).a;
  vec3 g=texture2D(glow,p/cs/grid).rgb;
  gl_FragColor=vec4(bg+g*.62+(d.rgb*1.08+g*.35)*a,1.);
}`;

export const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const hash = (a, b) => {
  let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
};
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const ease = x => 1 - (1 - clamp(x)) ** 3;

export class Ascii {
  constructor(canvas, bg = [0.008, 0.016, 0.034]) {
    this.canvas = canvas; this.bg = bg;
    this.setup();
    canvas.addEventListener('webglcontextlost', e => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => { this.setup(); this.key = ''; this.resize(this.W, this.H, this.want); });
  }
  setup() {
    const gl = this.gl = this.canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
    if (!gl) { this.g2 = this.canvas.getContext('2d', { alpha: false }); return; }
    const prog = this.prog = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
      const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(prog, sh);
    }
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p');
    gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
    this.tex = ['data', 'glow', 'atlas'].map((n, i) => {
      const t = gl.createTexture(), f = n === 'glow' ? gl.LINEAR : gl.NEAREST;
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(gl.getUniformLocation(prog, n), i);
      return t;
    });
  }
  // W,H: kích thước CSS px; want: chiều cao ô mong muốn (CSS px)
  resize(W, H, want) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), key = [W, H, want, dpr].join();
    if (key === this.key || W < 2 || H < 2) return false;
    this.key = key; this.W = W; this.H = H; this.want = want;
    const ch = this.dh = Math.max(6, Math.round(want * dpr)), cw = this.dw = Math.max(4, Math.round(ch * .67));
    this.ch = ch / dpr; this.cw = cw / dpr;
    const pw = Math.round(W * dpr), ph = Math.round(H * dpr);
    this.canvas.width = pw; this.canvas.height = ph;
    this.cols = Math.ceil(pw / cw); this.rows = Math.ceil(ph / ch);
    const n = this.cols * this.rows;
    this.px = new Uint8Array(n * 4); this.z = new Float32Array(n);
    this.gl3 = new Float32Array(n * 3); this.tmp = new Float32Array(n * 3); this.gb = new Uint8Array(n * 4).fill(255);
    const a = document.createElement('canvas'); a.width = cw * 16; a.height = ch * 6;
    const c = a.getContext('2d');
    c.font = `600 ${cw / .6}px "JetBrains Mono",Menlo,Consolas,monospace`;
    c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff';
    for (let i = 1; i < 95; i++) {
      const x = (i % 16) * cw, y = (i >> 4) * ch;
      c.save(); c.beginPath(); c.rect(x, y, cw, ch); c.clip();
      c.fillText(String.fromCharCode(32 + i), x + cw / 2, y + ch * .84); c.restore();
    }
    this.fontCss = c.font;
    const gl = this.gl; if (!gl) return true;
    gl.viewport(0, 0, pw, ph);
    gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, a);
    const u = (n, ...v) => gl['uniform' + v.length + 'f'](gl.getUniformLocation(this.prog, n), ...v);
    u('res', pw, ph); u('cs', cw, ch); u('grid', this.cols, this.rows); u('bg', ...this.bg);
    return true;
  }
  clear() { this.px.fill(0); this.gl3.fill(0); this.z.fill(-1e9); }
  // toạ độ ô
  put(c, r, code, R, G, B) {
    if (c < 0 || r < 0 || c >= this.cols || r >= this.rows) return;
    const i = (r * this.cols + c) * 4, p = this.px;
    p[i] = R > 255 ? 255 : R; p[i + 1] = G > 255 ? 255 : G; p[i + 2] = B > 255 ? 255 : B; p[i + 3] = code - 32;
  }
  // có kiểm tra độ sâu
  putZ(c, r, z, code, R, G, B) {
    if (c < 0 || r < 0 || c >= this.cols || r >= this.rows) return false;
    const i = r * this.cols + c; if (z < this.z[i]) return false;
    this.z[i] = z; this.put(c, r, code, R, G, B); return true;
  }
  glow(c, r, R, G, B, k = 1) {
    if (c < 0 || r < 0 || c >= this.cols || r >= this.rows) return;
    const i = (r * this.cols + c) * 3; this.gl3[i] += R * k; this.gl3[i + 1] += G * k; this.gl3[i + 2] += B * k;
  }
  text(c, r, s, R, G, B) { for (let i = 0; i < s.length; i++) if (s[i] !== ' ') this.put(c + i, r, s.charCodeAt(i), R, G, B); }
  blur(rx, ry) {
    const { cols: C, rows: R, gl3: A, tmp: T } = this;
    const nx = 1 / (2 * rx + 1), ny = 1 / (2 * ry + 1);
    for (let k = 0; k < 3; k++) {
      for (let r = 0; r < R; r++) {
        const o = r * C * 3 + k; let s = 0;
        for (let c = 0; c < rx && c < C; c++) s += A[o + c * 3];
        for (let c = 0; c < C; c++) {
          if (c + rx < C) s += A[o + (c + rx) * 3];
          if (c - rx - 1 >= 0) s -= A[o + (c - rx - 1) * 3];
          T[o + c * 3] = s * nx;
        }
      }
      for (let c = 0; c < C; c++) {
        const o = c * 3 + k, w = C * 3; let s = 0;
        for (let r = 0; r < ry && r < R; r++) s += T[o + r * w];
        for (let r = 0; r < R; r++) {
          if (r + ry < R) s += T[o + (r + ry) * w];
          if (r - ry - 1 >= 0) s -= T[o + (r - ry - 1) * w];
          A[o + r * w] = s * ny;
        }
      }
    }
  }
  flush() {
    this.blur(3, 2); this.blur(2, 1);
    const gl = this.gl, { gl3, gb, cols, rows } = this;
    if (!gl) return this.flush2d();
    for (let i = 0, j = 0, n = cols * rows * 4; i < n; i += 4, j += 3) {
      gb[i] = Math.min(255, gl3[j]); gb[i + 1] = Math.min(255, gl3[j + 1]); gb[i + 2] = Math.min(255, gl3[j + 2]);
    }
    gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.px);
    gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, gb);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  flush2d() { // máy không có WebGL
    const g = this.g2, { px, gl3, cols, rows, dw, dh } = this;
    g.fillStyle = '#020409'; g.fillRect(0, 0, this.canvas.width, this.canvas.height);
    g.font = this.fontCss;
    for (let i = 0, n = cols * rows; i < n; i++) {
      const x = i % cols * dw, y = (i / cols | 0) * dh, k = i * 3;
      if (gl3[k] + gl3[k + 1] + gl3[k + 2] > 24) { g.fillStyle = `rgb(${gl3[k] * .6 | 0},${gl3[k + 1] * .6 | 0},${gl3[k + 2] * .6 | 0})`; g.fillRect(x, y, dw, dh); }
      const j = i * 4; if (px[j + 3]) { g.fillStyle = `rgb(${px[j]},${px[j + 1]},${px[j + 2]})`; g.fillText(String.fromCharCode(px[j + 3] + 32), x, y + dh * .84); }
    }
  }
}

// Vẽ hình vector bình thường lên canvas tí hon rồi đổi từng điểm ảnh thành ký tự.
const RAMP = '.:-=+*ovxXVW%#&@';
export class Painter {
  constructor(ascii) {
    this.a = ascii; this.c = document.createElement('canvas');
    this.g = this.c.getContext('2d', { willReadFrequently: true });
  }
  begin() {
    const { a, c, g } = this;
    if (c.width !== a.cols || c.height !== a.rows) { c.width = a.cols; c.height = a.rows; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
    g.setTransform(1 / a.cw, 0, 0, 1 / a.ch, 0, 0);
    return g;
  }
  end(t, glow = .5) {
    const { a, c, g } = this, d = g.getImageData(0, 0, c.width, c.height).data;
    const tick = REDUCED ? 0 : t * 6;
    for (let i = 0, n = c.width * c.height; i < n; i++) {
      const j = i * 4, al = d[j + 3]; if (al < 70) continue;
      const R = d[j], G = d[j + 1], B = d[j + 2], L = (R * .35 + G * .5 + B * .15) / 255;
      const h = hash(i, tick + (i * .618 % 1) | 0);
      const k = clamp(Math.round(2 + L * 11 + (h % 5) - 2), 0, 15), m = al / 255 * (.86 + (h >> 8 & 63) / 220);
      const x = i % c.width, y = i / c.width | 0;
      a.put(x, y, RAMP.charCodeAt(k), R * m, G * m, B * m);
      a.glow(x, y, R, G, B, glow * al / 255);
    }
  }
}

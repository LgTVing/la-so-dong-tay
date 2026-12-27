// Mặt nước và đàn cá. Nước vẽ bằng WebGL (máy không có thì còn nền màu), cá vẽ trên canvas 2D. Tất cả chỉ để trang trí.
import { frame, calm } from './ui.js';
import { pose } from './decor.js';

const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;
uniform vec2 r;uniform float t;uniform float m;uniform vec4 w[8];uniform vec3 vat;uniform vec3 c0;uniform vec3 c1;uniform vec3 c2;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float web(vec2 p,float s){for(int i=0;i<4;i++){float k=float(i);p+=vec2(sin(p.y*1.3+s*.55+k*1.7),cos(p.x*1.2-s*.47+k*2.3))*.62;p=p*1.13+.7;}return 1.-abs(sin(p.x)*cos(p.y));}
void main(){
  vec2 px=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y);
  if(m>1.5){ // trời đêm cho Phương Tây
    float n=noise(px*.006+t*.02)*.6+noise(px*.016-t*.03)*.4;vec3 c=mix(c0,c1,smoothstep(.25,.95,n)*smoothstep(0.,.8,px.x/r.x));
    for(int k=0;k<3;k++){float s=22.+float(k)*17.;vec2 q=(px+vec2(t*(1.5+float(k)*1.2),0.))/s,i=floor(q),f=fract(q)-.5;float h=hash(i+float(k)*7.);if(h>.72){vec2 o=(vec2(hash(i+3.1),hash(i+9.7))-.5)*.7;float d=length(f-o)*s;c+=vec3(.8,.87,1.)*smoothstep(1.7,.2,d)*(.35+.65*abs(sin(t*(.5+h)+h*40.)))*(.4+.25*float(k));}}
    c*=mix(.72,1.,smoothstep(0.,.6,px.x/r.x));gl_FragColor=vec4(c,1.);return;}
  vec2 off=vec2(0.);float lit=0.;
  for(int i=0;i<8;i++){float age=w[i].z;if(age<0.||age>5.)continue;vec2 d=px-w[i].xy;float l=length(d),x=l-age*74.,e=exp(-x*x/900.)*exp(-age*.95)*w[i].w,s=sin(x*.21);off+=normalize(d+.001)*s*e*15.;lit+=s*e*.24;}
  if(vat.z>0.){float l=length(px-vat.xy)-vat.z;if(l>0.){float e=exp(-l/70.),s=sin(l*.14-t*1.5);off+=normalize(px-vat.xy)*s*e*5.;lit+=s*e*.05;}}
  vec2 p=(px+off)/150.;float a=web(p,t),b=web(p*1.6+4.,t*1.25);float ca=pow(a*b,7.);
  float depth=noise(px*.0032+vec2(t*.015,0.));vec3 c=mix(c0,c1,depth*.75+.12);
  if(m<.5){float v=distance(px/r,vec2(.62,.4));c*=1.12-.42*v;}else c=mix(c*.72,c*1.12,smoothstep(.15,.85,px.x/r.x));
  c+=c2*(ca*(m<.5?.34:.26)+lit);gl_FragColor=vec4(c,1.);}`;

/** Một mặt nước. mode: 0 hồ ở trang đầu, 1 nước ở đầu mục, 2 trời đêm. Trả về hàm tạo gợn sóng tại (x, y). */
export function surface(host, mode, vatOf) {
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); cv.className = 'surface'; cv.setAttribute('aria-hidden', 'true'); if (!gl) return { cv, ripple() {}, setMode() {} };
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(pr, n), u = Object.fromEntries(['r', 't', 'm', 'vat', 'c0', 'c1', 'c2'].map((n) => [n, U(n)])), uw = U('w'), waves = new Float32Array(32).fill(-1), born = Array(8).fill(-99); let k = 0, now = 0, lost = false; host.prepend(cv);
  cv.addEventListener('webglcontextlost', () => { lost = true; cv.hidden = true; });
  const COLOR = { 0: [[.012, .118, .094], [.035, .275, .212], [.42, .86, .68]], 1: [[.018, .13, .102], [.05, .3, .226], [.42, .86, .68]], 2: [[.07, .1, .23], [.19, .27, .53], [1, 1, 1]] };
  const paint = (s) => {
    if (lost) return; now = s; const W = host.clientWidth, H = host.clientHeight, q = mode === 0 ? .6 : 1; if (!W || !H) return; const cw = Math.round(W * q), ch = Math.round(H * q); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    gl.viewport(0, 0, cw, ch); for (let i = 0; i < 8; i++) waves[i * 4 + 2] = s - born[i]; const v = vatOf?.() || [0, 0, 0], C = COLOR[mode], out = new Float32Array(waves); for (let i = 0; i < 8; i++) { out[i * 4] *= q; out[i * 4 + 1] *= q; }
    gl.uniform2f(u.r, cw, ch); gl.uniform1f(u.t, s % 3600); gl.uniform1f(u.m, mode); gl.uniform4fv(uw, out); gl.uniform3f(u.vat, v[0] * q, v[1] * q, v[2] * q); gl.uniform3fv(u.c0, C[0]); gl.uniform3fv(u.c1, C[1]); gl.uniform3fv(u.c2, C[2]); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  frame(cv, paint);
  return { cv, setMode(x) { mode = x; paint(now); }, ripple(x, y, power = 1) { const i = (k = (k + 1) % 8); waves.set([x, y, 0, power], i * 4); born[i] = now; } };
}

// ---------- Đàn cá ----------
const SKIN = [ // thân, mảng, vây, vây lưng
  { body: '#fff7ef', patch: '#dc4a20', fin: '#ffe9dc', dorsal: '#f3b392' }, { body: '#fff3df', patch: '#e8871e', fin: '#ffe6c2', dorsal: '#f5c07c' }, { body: '#f6c14d', patch: '#e39a1f', fin: '#ffe3a3', dorsal: '#e9a93a' },
  { body: '#fbf6f0', patch: '#23211f', fin: '#ece7e0', dorsal: '#8c867e' }, { body: '#e8572a', patch: '#c43a14', fin: '#ffb592', dorsal: '#d8481c' }];
const PARTS = ['shade', 'fins', 'tail', 'finrays', 'body', 'patch', 'edge', 'scales', 'light', 'dorsal', 'lips', 'eye1', 'eye2'], wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const part = () => ({ setAttribute(k, v) { this[k] = v; } });

/** Cá bơi khắp hồ, tránh chum ngọc và tấm biểu mẫu. zones() trả về {vat:[x,y,r], card:{l,t,r,b}} theo tọa độ khung nhìn. */
export function shoal(host, zones, ripple) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.className = 'shoal'; cv.setAttribute('aria-hidden', 'true'); host.append(cv);
  let W = 0, H = 0, D = 1, last = 0, call = null, z = zones(), tick = 0, placed = false; const R = Math.random;
  const fish = Array.from({ length: 8 }, (_, i) => ({ kind: i % 2, skin: SKIN[[0, 1, 2, 0, 3, 4, 1, 0][i]], len: 0, k: [1, .86, .78, 1.08, .92, .7, .66, .74][i], deep: i > 4, x: 0, y: 0, h: R() * 6.28, om: 0, bend: 0, t: R() * 9, v: 30 + R() * 14, p: R() * 6.28, q: .22 + R() * .16, el: Object.fromEntries(PARTS.map((n) => [n, part()])) }));
  const size = () => { const w = host.clientWidth, h = host.clientHeight, d = Math.min(devicePixelRatio || 1, 1.5); if (w === W && h === H && d === D) return; W = w; H = h; D = d; cv.width = W * D; cv.height = H * D; const base = W < 600 ? 92 : Math.max(104, Math.min(168, W * .11)); for (const f of fish) { f.len = base * f.k; f.wide = f.len * .135; }
  };
  // Thả cá quanh chum, chừa phía có tấm biểu mẫu
  const place = () => { const [vx, vy, vr] = z.vat; placed = true; fish.forEach((f, i) => { const a = [-.75, 2.35, .62, -2.35, 1.95, 1.2, -1.5, .1][i], d = vr + 48 + (i % 3) * 26; f.x = vx + d * Math.cos(a); f.y = vy + d * Math.sin(a); if (f.x < 0 || f.x > W || f.y < 0 || f.y > H) { f.x = W * R(); f.y = H * R(); } f.h = a + Math.PI / 2; f.bend = -f.len / d; }); };
  /** Chỗ nước trống nhất trong khung nhìn, để gọi cá về khi chúng ra khỏi khung. */
  const open = () => { const [vx, vy, vr] = z.vat; if (W > 960) return [W * .62, H * .5]; return [[.25, .1], [.75, .12], [.25, .9], [.75, .88], [.5, .5]].map(([x, y]) => [x * W, y * H]).sort((a, b) => Math.hypot(b[0] - vx, b[1] - vy) - Math.hypot(a[0] - vx, a[1] - vy))[vy + vr < 0 || vy - vr > H ? 4 : 0]; };
  const steer = (f, dt, s) => {
    let want = Math.sin(s * f.q + f.p) * .34 + Math.sin(s * f.q * 2.7 + f.p * 2) * .16, rush = 1; const toward = (x, y, k) => { want += Math.max(-1, Math.min(1, wrap(Math.atan2(y - f.y, x - f.x) - f.h))) * k; };
    const [vx, vy, vr] = z.vat, d = Math.hypot(f.x - vx, f.y - vy), gap = d - vr - f.wide; if (gap < 120) { const side = Math.sign(Math.cos(f.h) * (f.y - vy) - Math.sin(f.h) * (f.x - vx)) || 1, tan = Math.atan2(f.y - vy, f.x - vx) + side * -Math.PI / 2 * (gap < 24 ? .55 : 1); want += Math.max(-1, Math.min(1, wrap(tan - f.h))) * (1.5 - gap / 100); }
    const m = 30; if (f.x < m || f.x > W - m || f.y < m || f.y > H - m) { const [ox, oy] = open(); toward(ox, oy, .9); rush = f.x < -f.len || f.x > W + f.len || f.y < -f.len || f.y > H + f.len ? 3 : 1; }
    const c = z.card; if (c && f.x > c.l && f.x < c.r - 50 && f.y > c.t && f.y < c.b) toward(c.r + 160, f.y, .8);
    for (const o of fish) if (o !== f && o.deep === f.deep) { const e = Math.hypot(o.x - f.x, o.y - f.y); if (e < f.len * .8) toward(2 * f.x - o.x, 2 * f.y - o.y, .5 * (1 - e / (f.len * .8))); }
    if (call && s - call.s < 5 && !f.deep) { const e = Math.hypot(call.x - f.x, call.y - f.y); if (e > 60) { toward(call.x, call.y, 1.3); rush = 1.9; } }
    want = Math.max(-1.05, Math.min(1.05, want)); f.om += (want - f.om) * Math.min(1, dt * 1.6); f.h = wrap(f.h + f.om * dt); f.go = (f.go || 1) + (rush - (f.go || 1)) * dt; const v = f.v * f.go * (1 + .28 * Math.sin(s * .5 + f.p)) * (f.len / 140 + .25);
    f.x += Math.cos(f.h) * v * dt; f.y += Math.sin(f.h) * v * dt; f.t += dt * (2.1 + v * .045); f.bend += (Math.max(-1.25, Math.min(1.25, -f.om * f.len / Math.max(v, 26) * .5)) - f.bend) * Math.min(1, dt * 2.2);
  };
  const paintFish = (f) => {
    pose(f, { x: f.x, y: f.y, heading: f.h, bend: f.bend, t: f.t }); const P = (n) => new Path2D(f.el[n].d), C = f.skin, fill = (n, c, a = 1) => { g.globalAlpha = a * al; g.fillStyle = c; g.fill(P(n)); }, line = (n, c, w, a) => { g.globalAlpha = a * al; g.strokeStyle = c; g.lineWidth = w; g.stroke(P(n)); }, al = f.deep ? .5 : 1, s = f.len / 200;
    g.save(); g.translate(9 * s + 4, 17 * s + 6); fill('shade', '#01120d', f.deep ? .2 : .34); g.restore();
    fill('fins', C.fin, .72); fill('tail', C.fin, .72); line('finrays', '#a5583a', .7, .4); fill('body', C.body); fill('patch', C.patch); fill('edge', '#4a1d0c', .16); line('scales', '#7a3218', .7, .26); fill('light', '#fff', .2); fill('dorsal', C.dorsal, .95); line('lips', C.fin, 1.3, 1);
    g.globalAlpha = al; g.fillStyle = '#191816'; for (const n of ['eye1', 'eye2']) { g.beginPath(); g.arc(+f.el[n].cx, +f.el[n].cy, 2.6 * s + .5, 0, 7); g.fill(); } g.globalAlpha = 1;
  };
  const paint = (s) => {
    if (tick++ % 12 === 0) z = zones(); size(); if (!W) return; if (!placed) { z = zones(); if (!z.vat[2]) return; place(); } const dt = Math.min(.06, Math.max(0, s - last)); last = s; if (!calm()) fish.forEach((f) => steer(f, dt, s)); g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); for (const f of [...fish].sort((a, b) => b.deep - a.deep)) paintFish(f);
    if (!calm() && R() < .006) { const f = fish[Math.floor(R() * 5)]; ripple(f.x, f.y, .55); }
  };
  frame(cv, paint);
  return { call(x, y) { call = { x, y, s: last }; ripple(x, y, 1.2); } };
}

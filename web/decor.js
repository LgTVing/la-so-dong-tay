// Hình trang trí phong thủy, vẽ hoàn toàn bằng SVG trong trang. Tất cả chỉ để trang trí nên trình đọc màn hình bỏ qua.
// Mỗi vật giữ đúng một chất liệu: ngọc, đá, gỗ đào, đồng. Ánh sáng luôn từ phía trên bên trái.
import { calm } from './ui.js';
const NS = 'http://www.w3.org/2000/svg', f1 = (n) => Math.round(n * 10) / 10;
const draw = (box, cls, inner) => { const e = document.createElementNS(NS, 'svg'); e.setAttribute('viewBox', box); e.setAttribute('class', 'deco ' + cls); e.setAttribute('aria-hidden', 'true'); e.innerHTML = inner; return e; }; // chỉ nhận chuỗi viết sẵn trong file này
const range = (n) => Array.from({ length: n }, (_, i) => i), polar = (cx, cy, r, deg) => { const a = (deg * Math.PI) / 180; return [f1(cx + r * Math.sin(a)), f1(cy - r * Math.cos(a))]; };
const lin = (id, stops, dir = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${dir}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const rad = (id, stops, at = 'cx=".36" cy=".3" r=".8"') => `<radialGradient id="${id}" ${at}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;

/** Chất liệu dùng chung, chèn một lần vào đầu trang. */
export function materials() {
  if (document.getElementById('chat-lieu')) return;
  const e = draw('0 0 1 1', 'defs', `<defs>
  <filter id="m-ngoc" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".006 .011" numOctaves="3" seed="11" result="n"/>
    <feColorMatrix in="n" values="0 0 0 0 .86  0 0 0 0 .97  0 0 0 0 .9  2.1 0 0 0 -.98" result="van"/>
    <feColorMatrix in="n" values="0 0 0 0 .01  0 0 0 0 .3  0 0 0 0 .19  0 2.4 0 0 -1.12" result="dam"/>
    <feMerge result="mau"><feMergeNode in="SourceGraphic"/><feMergeNode in="dam"/><feMergeNode in="van"/></feMerge>
    <feComposite in="mau" in2="SourceAlpha" operator="in" result="than"/>
    <feGaussianBlur in="SourceAlpha" stdDeviation="8" result="cao"/>
    <feDiffuseLighting in="cao" surfaceScale="9" diffuseConstant="1.18" lighting-color="#fff" result="sang"><feDistantLight azimuth="235" elevation="54"/></feDiffuseLighting>
    <feComposite in="than" in2="sang" operator="arithmetic" k1=".82" k2=".24" result="khoi"/>
    <feSpecularLighting in="cao" surfaceScale="8" specularConstant=".95" specularExponent="34" lighting-color="#f4fff8" result="bong"><feDistantLight azimuth="235" elevation="50"/></feSpecularLighting>
    <feMerge result="het"><feMergeNode in="khoi"/><feMergeNode in="bong"/></feMerge>
    <feComposite in="het" in2="SourceAlpha" operator="in"/>
  </filter>
  <filter id="m-da" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n"/>
    <feColorMatrix in="n" values="0 0 0 0 .16  0 0 0 0 .2  0 0 0 0 .19  0 1.1 0 0 -.44" result="hat"/>
    <feMerge result="m"><feMergeNode in="SourceGraphic"/><feMergeNode in="hat"/></feMerge><feComposite in="m" in2="SourceAlpha" operator="in"/>
  </filter>
  <filter id="m-go" x="-2%" y="-10%" width="104%" height="120%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".008 .24" numOctaves="3" seed="9" result="n"/>
    <feColorMatrix in="n" values="0 0 0 0 .24  0 0 0 0 .08  0 0 0 0 .03  0 2.6 0 0 -1.05" result="tho"/>
    <feMerge result="m"><feMergeNode in="SourceGraphic"/><feMergeNode in="tho"/></feMerge><feComposite in="m" in2="SourceAlpha" operator="in"/>
  </filter>
  <filter id="m-mo"><feGaussianBlur stdDeviation="6"/></filter>
  ${lin('g-ngoc', [[0, '#5cc795'], [.5, '#1f9264'], [1, '#0b6343']], 'x1="0" y1="0" x2="1" y2="1"')}
  ${rad('g-da', [[0, '#dfe3dd'], [.55, '#a9b1a9'], [1, '#6c766f']])}
  ${lin('g-da2', [[0, '#c9cfc7'], [1, '#7d877f']])}
  ${lin('g-go', [[0, '#d08a58'], [.48, '#b0663a'], [.52, '#8d4a27'], [1, '#6d3419']])}
  ${rad('g-dong', [[0, '#f3d48c'], [.55, '#c08f3c'], [1, '#7c5519']])}
  ${rad('g-dong2', [[0, '#dcb566'], [.6, '#a97a2d'], [1, '#6e4a14']])}
  ${lin('g-do', [[0, '#d9472f'], [1, '#97210f']])}
  ${lin('g-sen', [[0, '#e58ba0'], [.45, '#f6cdd3'], [1, '#fff6f3']])}
  ${rad('g-la', [[0, '#3f9b74'], [1, '#12563d']])}
  ${rad('g-holo', [[0, '#f7dc9a'], [.5, '#cf9440'], [1, '#7f4d17']])}
  </defs>`);
  e.id = 'chat-lieu'; document.body.prepend(e);
}

// ---------- Vòng phỉ thúy ----------
const ring = (cx, cy, r, w) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="url(#g-ngoc)" stroke-width="${w}" filter="url(#m-ngoc)"/>`;
/** Vòng ôm quanh vòng trời. Khung rộng hơn vòng trời 50 đơn vị mỗi bên. */
export const skyBangle = () => draw('-50 -50 700 700', 'bangle', ring(300, 300, 324, 42));
const bangle = () => draw('0 0 300 230', 'd-bangle', `<ellipse cx="150" cy="208" rx="104" ry="11" fill="#021d14" opacity=".45" filter="url(#m-mo)"/>${ring(150, 112, 80, 30)}`);

// ---------- Cá chép ----------
// Thân cá dựng theo một đường sống lưng, nên uốn được theo mọi thế bơi.
const WIDE = [[0, .2], [.03, .46], [.08, .7], [.16, .92], [.28, 1], [.42, .93], [.58, .72], [.74, .46], [.88, .25], [1, .17]];
const wideAt = (u) => { for (let i = 1; i < WIDE.length; i++) if (u <= WIDE[i][0]) { const [a, x] = WIDE[i - 1], [b, y] = WIDE[i], t = (u - a) / (b - a), s = t * t * (3 - 2 * t); return x + (y - x) * (i === 1 ? Math.sqrt(t) : s); } return WIDE.at(-1)[1]; };
const PATCH = [ // mảng màu trên lưng: tâm u, tâm v, bán kính u, bán kính v
  [[.09, 0, .075, .62], [.33, .25, .12, .85], [.62, -.2, .1, 1], [.88, .1, .05, .8]],
  [[.16, -.1, .1, .95], [.46, .3, .1, .8], [.74, 0, .08, 1]]];
/** Cập nhật một con cá: x, y, heading là đầu cá, bend là độ uốn toàn thân, t là nhịp quẫy. */
function pose(k, { x, y, heading, bend, t }) {
  const N = 30, L = k.len, W = k.wide, P = []; let px = x, py = y;
  for (let i = 0; i <= N; i++) { const u = i / N, a = heading + bend * u + .34 * u * u * Math.sin(t - 3.2 * u); P.push([px, py, a]); px -= (L / N) * Math.cos(a); py -= (L / N) * Math.sin(a); }
  const at = (u, v, off = 0) => { const q = Math.max(0, Math.min(N, u * N)), i = Math.min(N - 1, Math.floor(q)), f = q - i, [x0, y0, a0] = P[i], [x1, y1, a1] = P[i + 1], a = a0 + (a1 - a0) * f, r = v * wideAt(Math.min(1, Math.max(0, u))) * W + off; return [x0 + (x1 - x0) * f - Math.sin(a) * r, y0 + (y1 - y0) * f + Math.cos(a) * r, a]; };
  const p = (q) => `${f1(q[0])} ${f1(q[1])}`, poly = (a) => 'M' + a.map(p).join('L') + 'Z', side = (s, a = 0, b = 1) => range(25).map((i) => at(a + ((b - a) * i) / 24, s));
  const from = (o, ang, d) => [o[0] + d * Math.cos(ang), o[1] + d * Math.sin(ang)];
  const body = poly([...side(-1), ...side(1).reverse()]), sw = Math.sin(t - 1.2) * .16;
  // Vây: gốc trên thân, xòe ra sau
  const fin = (u, s, len, open, rays) => { const o = at(u, .86 * s), o2 = at(u + .06, .86 * s), back = o[2] + Math.PI, tip = back - s * (open + sw * s), e1 = from(o, tip, len), e2 = from(o2, back - s * .28, len * .72), c = from(o, tip + s * .05, len * .55); return [`M${p(o)}Q${p(from(o, tip - s * .35, len * .6))} ${p(e1)}Q${p(from(o, back - s * open * .62, len * 1.04))} ${p(e2)}L${p(o2)}Z`, range(rays).map((i) => `M${p(at(u + .012 * i, .86 * s))}L${p(from(o, tip + (s * (open - .25) * i) / rays, len * (.92 - .05 * i)))}`).join('') + `M${p(o)}L${p(c)}`]; };
  const f = [fin(.2, 1, L * .24, 1.05, 6), fin(.2, -1, L * .24, 1.05, 6), fin(.58, 1, L * .13, .8, 4), fin(.58, -1, L * .13, .8, 4)];
  const T = at(1, 0), tb = T[2] + Math.PI + .3 * Math.sin(t - 3.9), lobe = (s) => { const o = at(.97, .7 * s); return `M${p(o)}C${p(from(T, tb - s * .62, L * .13))} ${p(from(T, tb - s * .5, L * .26))} ${p(from(T, tb - s * .36, L * .36))}C${p(from(T, tb - s * .2, L * .3))} ${p(from(T, tb - s * .06, L * .24))} ${p(from(T, tb, L * .17))}L${p(at(.97, -.2 * s))}Z`; };
  const rays = range(9).map((i) => { const a = -.4 + i * .1; return `M${p(T)}Q${p(from(T, tb + a * 1.25, L * .14))} ${p(from(T, tb + a, L * (.18 + .33 * Math.abs(a))))}`; }).join('');
  const patch = PATCH[k.kind].map(([cu, cv, ru, rv]) => poly(range(26).map((i) => { const a = (i / 26) * 2 * Math.PI, w = 1 + .16 * Math.sin(3 * a + cu * 40) + .08 * Math.sin(5 * a + cu * 90); return at(Math.max(.012, Math.min(.985, cu + ru * w * Math.cos(a))), Math.max(-1, Math.min(1, cv + rv * w * Math.sin(a)))); }))).join('');
  let scales = ''; for (let r = 0; r < 17; r++) for (let c = -3; c <= 3; c++) { const u = .2 + r * .043, v = (c + (r % 2 ? .5 : 0)) * .29; if (Math.abs(v) > .84) continue; scales += `M${p(at(u, v - .145))}Q${p(at(u + .048, v))} ${p(at(u, v + .145))}`; }
  const dorsal = poly([...range(9).map((i) => at(.32 + i * .042, 0, -1.6)), ...range(9).map((i) => at(.69 - i * .046, 0, 1.5 + W * .3 * Math.sin((Math.PI * i) / 8) * (1 + sw)))]);
  const nose = P[0], lip = (s) => { const o = at(.03, .8 * s); return `M${p(o)}Q${p(from(o, nose[2] + s * 1.1, L * .035))} ${p(from(o, nose[2] + s * .75, L * .065))}`; };
  const set = (n, d) => k.el[n].setAttribute('d', d);
  set('shade', body); set('fins', f.map((q) => q[0]).join('')); set('finrays', f.map((q) => q[1]).join('') + rays); set('tail', lobe(1) + lobe(-1)); set('body', body); set('patch', patch); set('scales', scales);
  set('edge', poly([...side(.62, .1), ...side(1, .1).reverse()])); set('light', poly([...side(-.5, .1, .85), ...side(-.12, .1, .85).reverse()])); set('dorsal', dorsal); set('lips', lip(1) + lip(-1));
  for (const [n, s] of [['eye1', 1], ['eye2', -1]]) { const q = at(.075, .8 * s); k.el[n].setAttribute('cx', f1(q[0])); k.el[n].setAttribute('cy', f1(q[1])); }
}
const FISH = '<path data-p="shade" class="k-shade"/><path data-p="fins" class="k-fin"/><path data-p="tail" class="k-fin"/><path data-p="finrays" class="k-ray"/><path data-p="body" class="k-body"/><path data-p="patch" class="k-patch"/><path data-p="edge" class="k-edge"/><path data-p="scales" class="k-scale"/><path data-p="light" class="k-light"/><path data-p="dorsal" class="k-dorsal"/><path data-p="lips" class="k-lip"/><circle data-p="eye1" r="2.3" class="k-eye"/><circle data-p="eye2" r="2.3" class="k-eye"/>';
const fishOf = (g, kind, len, wide) => ({ kind, len, wide, el: Object.fromEntries([...g.querySelectorAll('[data-p]')].map((x) => [x.dataset.p, x])) });

/** Hai con cá lượn quanh vòng ngọc ở trang đầu. Đứng yên khi người dùng tắt chuyển động. */
export function skyKoi() {
  const e = draw('-50 -50 700 700', 'koi', `<g class="k0">${FISH}</g><g class="k1f">${FISH}</g>`), pair = [fishOf(e.querySelector('.k0'), 0, 190, 25), fishOf(e.querySelector('.k1f'), 1, 172, 23)], R = 404;
  const show = (s) => pair.forEach((k, i) => { const deg = (i ? 237 : 57) + 7 * Math.sin(s * .23 + i * 2), a = (deg * Math.PI) / 180; pose(k, { x: 300 + R * Math.sin(a), y: 300 - R * Math.cos(a), heading: a, bend: -k.len / R, t: s * 1.9 + i * 2.4 }); });
  show(0); if (!calm()) { let last = 0; const loop = (ms) => { if (e.isConnected) requestAnimationFrame(loop); if (ms - last < 32 || !e.getClientRects().length) return; last = ms; show(ms / 1000); }; requestAnimationFrame(loop); }
  return e;
}
const leaf = (x, y, r, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(1 .62)"><path d="M0 0L${f1(r * .16)} ${-r}A${r} ${r} 0 1 1 ${f1(-r * .2)} ${f1(-r * .98)}Z" fill="url(#g-la)"/><path d="${range(9).map((i) => { const [a, b] = polar(0, 0, r * .9, 36 + i * 36); return `M0 0L${a} ${b}`; }).join('')}" stroke="#0c4430" stroke-opacity=".55" fill="none"/></g>`;
function carp() {
  const e = draw('0 0 300 230', 'd-carp', `<g fill="none" stroke="#bfe6d3" stroke-opacity=".28" stroke-width="1.4">${[62, 82, 102].map((r) => `<ellipse cx="152" cy="118" rx="${r * 1.3}" ry="${r * .86}"/>`).join('')}</g>${leaf(250, 48, 40, 20)}${leaf(52, 190, 33, 200)}<g>${FISH}</g>`), k = fishOf(e, 0, 196, 30);
  pose(k, { x: 236, y: 66, heading: -1.15, bend: 1.75, t: .6 }); return e;
}

// ---------- Sư tử đá ----------
/** kind: 'cau' là con đực giữ quả cầu, 'con' là con cái giữ sư tử con. */
export function lion(kind) {
  const D = 'stroke="#46504a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"', S = `fill="url(#g-da)" ${D}`, two = (s) => s + `<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;
  const curl = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" ${S}/><path d="M${f1(x + r * .55)} ${f1(y + r * .1)}A${f1(r * .56)} ${f1(r * .56)} 0 1 1 ${f1(x - r * .1)} ${f1(y - r * .5)}A${f1(r * .32)} ${f1(r * .32)} 0 1 1 ${f1(x - r * .12)} ${f1(y + r * .14)}" fill="none" ${D} stroke-width="1.5"/>`;
  const mane = (r, size, list) => list.map((d) => { const [x, y] = polar(100, 82, r, d); return curl(x, y, size); }).join('');
  const base = `<path d="M18 238h164v18H18z" fill="url(#g-da2)" ${D}/><path d="M28 222h144l6 16H22z" fill="url(#g-da2)" ${D}/><path d="${range(9).map((i) => `M${30 + i * 16} 252v-9h10v6h-5v-2.5`).join('')}" fill="none" ${D} stroke-width="1.5"/>`;
  const haunch = two(`<path d="M66 150C40 152 26 176 28 202c0 14 6 21 18 21h34z" ${S}/><path d="M40 186c4-12 12-19 24-20" fill="none" ${D}/>${curl(43, 176, 8)}`);
  const chest = `<path d="M60 126c-4 34 4 68 18 96h44c14-28 22-62 18-96z" ${S}/>`;
  const leg = `<path d="M62 142c-4 22-2 46 0 62-8 3-12 10-10 19h36c2-9 0-15-3-20 3-20 4-38 2-54z" ${S}/><path d="M62 223v-7M70 223v-8M78 223v-7" fill="none" ${D}/>`;
  const collar = `<path d="M58 138c14 18 70 18 84 0l3 10c-16 20-74 20-90 0z" fill="url(#g-da2)" ${D}/><circle cx="100" cy="164" r="10" ${S}/><path d="M91 164h18M100 166v6" fill="none" ${D}/>`;
  const face = `<path d="M100 38c30 0 48 20 48 46 0 30-20 48-48 48S52 114 52 84c0-26 18-46 48-46z" ${S}/>` +
    `<path d="M70 104c8 6 52 6 60 0 3 16-10 27-30 27s-33-11-30-27z" fill="#3a2a26" ${D}/><path d="M78 108l4 9 5-8zM122 108l-4 9-5-8z" fill="#eef0ea"/><path d="M86 124c8-6 20-6 28 0-8 6-20 6-28 0z" fill="#a4574a"/>` +
    two(`<path d="M100 92c-6-3-14-3-22 1-9 4-14 9-11 13 6 6 24 4 33-3z" ${S}/><circle cx="80" cy="101" r="1.3" fill="#46504a"/><circle cx="87" cy="102" r="1.3" fill="#46504a"/>`) +
    `<path d="M84 92c0-8 7-9 9-16h14c2 7 9 8 9 16-3 6-29 6-32 0z" ${S}/><path d="M89 92c2-3 6-3 8 0M103 92c2-3 6-3 8 0" fill="none" ${D}/>` +
    two(`<path d="M66 78c2-11 20-13 26-1-5 10-22 11-26 1z" fill="#f1f3ee" ${D}/><circle cx="80" cy="77" r="6.2" fill="#2b332f"/><circle cx="78" cy="75" r="1.9" fill="#fff"/><path d="M94 66c-6-12-24-14-34-3-3 4 1 8 5 5 7-6 16-5 24 2 3 2 7 0 5-4z" ${S}/>${curl(62, 60, 7)}`) + `<path d="M100 44v20M94 48c0 6 3 9 3 14M106 48c0 6-3 9-3 14" fill="none" ${D} stroke-width="1.5"/>`;
  const ears = two(`<path d="M50 60C36 56 30 66 36 76c4 6 12 6 16 2z" ${S}/>`);
  const beard = two(curl(76, 134, 8.5)) + curl(100, 139, 9.5) + two(curl(88, 138, 7.5));
  const ball = `<circle cx="140" cy="205" r="19" ${S}/><path d="M121 205h38M140 186v38M127 192c8 8 18 8 26 0M127 218c8-8 18-8 26 0" fill="none" ${D} stroke-width="1.4"/><path d="M114 150c14 4 24 14 28 32 6 2 10 7 9 12h-24c-2-8-8-14-17-18z" ${S}/><path d="M134 194v-5M142 194v-6" fill="none" ${D}/>`;
  const cub = `<path d="M34 223c-3-14 4-24 16-26 14-2 26 8 26 26z" ${S}/><circle cx="52" cy="196" r="14" ${S}/>${curl(41, 186, 5)}${curl(52, 182, 5.5)}${curl(63, 186, 5)}<circle cx="47" cy="196" r="2" fill="#2b332f"/><circle cx="57" cy="196" r="2" fill="#2b332f"/><path d="M48 202c2 3 6 3 8 0" fill="none" ${D}/><path d="M86 150c-14 3-22 10-26 20-6 1-10 6-9 11h24c2-6 8-10 15-12z" ${S}/><path d="M59 181v-4M66 181v-5" fill="none" ${D}/>`;
  const right = `<g transform="matrix(-1 0 0 1 200 0)">${leg}</g>`;
  return draw('10 8 180 250', 'd-lion', `<g filter="url(#m-da)">${base}${haunch}${chest}${kind === 'cau' ? leg + ball : right + cub}${collar}${mane(58, 12, [-112, -88, -64, -40, -14, 14, 40, 64, 88, 112])}${ears}${mane(45, 10.5, [-126, 126])}${face}${mane(49, 9.5, [-26, 0, 26])}${beard}</g>`);
}

// ---------- Kiếm gỗ đào ----------
const STARS = [[250, 41], [284, 31], [318, 37], [352, 35], [366, 44], [412, 43], [424, 32]]; // Bắc Đẩu thất tinh
const TASSEL = `<g fill="none" stroke="#b5321f" stroke-width="3" stroke-linecap="round"><path d="M30 38C12 40 8 54 16 62"/></g><g><circle cx="17" cy="66" r="6.5" fill="url(#g-do)"/><path d="M11 71h12l3 23H8z" fill="url(#g-do)"/><path d="M13 74v19M17 74v20M21 74v19" stroke="#7d1a0b" stroke-width="1"/></g>`;
const blade = () => `<g filter="url(#m-go)"><path d="M186 22L582 25C604 27 622 32 634 38C622 44 604 49 582 51L186 54Z" fill="url(#g-go)"/><circle cx="38" cy="38" r="13" fill="url(#g-go)"/><path d="M48 29h112v18H48z" fill="url(#g-go)"/><path d="M160 38C150 26 146 12 156 3C160 12 172 15 184 9C181 20 184 30 194 38C184 46 181 56 184 67C172 61 160 64 156 73C146 64 150 50 160 38Z" fill="url(#g-go)"/></g>
  <path d="M196 38H626" stroke="#e8ae7e" stroke-opacity=".55" stroke-width="1.2"/><path d="${range(11).map((i) => `M${56 + i * 9} 28l6 20`).join('')}" stroke="#b5321f" stroke-width="3.4"/><circle cx="38" cy="38" r="6" fill="none" stroke="#5d2912" stroke-width="1.6"/><path d="M174 27c-7 4-7 18 0 22M180 27c5 4 5 18 0 22" fill="none" stroke="#5d2912" stroke-width="1.6"/>
  <path d="M${STARS.map((s) => s.join(' ')).join('L')}" fill="none" stroke="#4c1f0c" stroke-width="1.5"/>${STARS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#f0c886" stroke="#4c1f0c" stroke-width="1.4"/>`).join('')}`;
export const sword = () => draw('0 0 640 96', 'd-sword', TASSEL + blade());
/** Thế chéo cho đầu trang: lưỡi hướng lên, tua vẫn rủ thẳng theo trọng lực. */
const swordHead = () => draw('0 0 300 230', 'd-swordhead', `<g transform="translate(18.5 152) scale(.75)">${TASSEL}</g><g transform="translate(30 186) rotate(-37) scale(.5 .66) translate(-12 -38)">${blade()}</g>`);

// ---------- Hồ lô, la bàn, sen, tiền cổ ----------
const gourd = () => draw('0 0 300 230', 'd-gourd', `<ellipse cx="152" cy="212" rx="70" ry="9" fill="#021d14" opacity=".45" filter="url(#m-mo)"/><path d="M150 34c-3-12 4-20 14-24" fill="none" stroke="#5f7a33" stroke-width="6" stroke-linecap="round"/><path d="M150 30c22 0 33 15 33 33 0 14-8 22-10 32 24 9 39 30 39 55 0 36-26 60-62 60s-62-24-62-60c0-25 15-46 39-55-2-10-10-18-10-32 0-18 11-33 33-33z" fill="url(#g-holo)"/><path d="M128 52c4-9 10-13 17-14M106 136c3-15 11-24 24-29" fill="none" stroke="#fff4d2" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/><path d="M125 97c14 6 36 6 50 0M126 103c14 6 34 6 48 0" fill="none" stroke="#c23a22" stroke-width="4.5" stroke-linecap="round"/><path d="M168 103c14 4 24 12 22 24-2 9-12 6-10-2 3-10 20-6 26 6M190 127l4 26" fill="none" stroke="#c23a22" stroke-width="3" stroke-linecap="round"/><path d="M188 152h12l3 34h-18z" fill="url(#g-do)"/><path d="M191 155v30M194 155v31M197 155v30" stroke="#7d1a0b"/>
  <g transform="translate(142 156)"><circle r="25" fill="none" stroke="#7a4a14" stroke-width="2"/><path d="M0-19A19 19 0 0 1 0 19 9.5 9.5 0 0 0 0 0 9.5 9.5 0 0 1 0-19Z" fill="#7a4a14"/><circle r="19" fill="none" stroke="#7a4a14" stroke-width="1.6"/><circle cy="-9.5" r="2.6" fill="#7a4a14"/><circle cy="9.5" r="2.6" fill="#f1cd86"/></g>`);
const QUE = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [1, 1, 0], [1, 0, 1], [0, 0, 0], [0, 1, 1], [1, 1, 1]]; // Hậu Thiên, từ chính Bắc theo chiều kim đồng hồ: Khảm, Cấn, Chấn, Tốn, Ly, Khôn, Đoài, Càn. Hào trên ở ngoài, hào dưới sát tâm
function luopan() {
  const C = 150, M = 115, t = (r1, r2, n, w, c = '#5a3c10') => `<path d="${range(n).map((i) => { const [a, b] = polar(C, M, r1, (i * 360) / n), [x, y] = polar(C, M, r2, (i * 360) / n); return `M${a} ${b}L${x} ${y}`; }).join('')}" stroke="${c}" stroke-width="${w}"/>`;
  const que = QUE.map((q, i) => `<g transform="rotate(${i * 45} ${C} ${M})">${q.map((y, j) => { const top = M - 51 + j * 5.4; return y ? `<path d="M${C - 9} ${top}h18" stroke="#4a2f0a" stroke-width="2.8"/>` : `<path d="M${C - 9} ${top}h7.4M${C + 1.6} ${top}h7.4" stroke="#4a2f0a" stroke-width="2.8"/>`; }).join('')}</g>`).join('');
  const han = [...'子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬'].map((c, i) => { const [x, y] = polar(C, M, 72, i * 15); return `<text x="${x}" y="${y}" transform="rotate(${i * 15} ${x} ${y})" text-anchor="middle" dominant-baseline="central" font-size="11" class="han">${c}</text>`; }).join('');
  return draw('0 0 300 230', 'd-luopan', `<g transform="rotate(-8 150 115)"><rect x="46" y="11" width="208" height="208" rx="9" fill="url(#g-do)"/><rect x="53" y="18" width="194" height="194" rx="5" fill="none" stroke="#e7b15b" stroke-width="1.6"/>${[[62, 27], [238, 27], [62, 203], [238, 203]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#e7b15b"/>`).join('')}<circle cx="${C}" cy="${M}" r="93" fill="url(#g-dong)"/><g fill="none" stroke="#5a3c10">${[93, 82, 62, 57, 34].map((r) => `<circle cx="${C}" cy="${M}" r="${r}" stroke-width="1.4"/>`).join('')}</g>${t(82, 93, 72, 1)}<g transform="rotate(7.5 ${C} ${M})">${t(62, 82, 24, .9)}</g>${han}${que}<circle cx="${C}" cy="${M}" r="26" fill="#f7f4e8" stroke="#5a3c10" stroke-width="2.4"/><g transform="rotate(11 ${C} ${M})"><path d="M${C} ${M - 23}l4.4 23h-8.8z" fill="#b5321f"/><path d="M${C} ${M + 23}l4.4-23h-8.8z" fill="#22302a"/></g><circle cx="${C}" cy="${M}" r="3.4" fill="#e7b15b" stroke="#5a3c10"/></g>`);
}
function lotus() {
  const petal = (rot, len, w, op = 1) => `<path transform="translate(150 164) rotate(${rot})" d="M0 0C${-w} ${f1(-len * .3)} ${f1(-w * .9)} ${f1(-len * .74)} 0 ${-len}C${f1(w * .9)} ${f1(-len * .74)} ${w} ${f1(-len * .3)} 0 0Z" fill="url(#g-sen)" stroke="#c9637c" stroke-opacity=".55" opacity="${op}"/>`;
  return draw('0 0 300 230', 'd-lotus', `<path d="M150 160C146 184 152 206 148 232" stroke="#2c7a56" stroke-width="7" fill="none"/>${leaf(60, 196, 52, 178)}${leaf(240, 200, 46, 160)}${[-78, 78].map((r) => petal(r, 104, 20)).join('')}${[-58, 58].map((r) => petal(r, 116, 25)).join('')}${[-38, 38].map((r) => petal(r, 124, 29)).join('')}${[-18, 18].map((r) => petal(r, 130, 30)).join('')}${petal(0, 128, 30)}${[-64, 64].map((r) => petal(r, 78, 21)).join('')}${[-34, 34].map((r) => petal(r, 88, 26)).join('')}${petal(0, 90, 28)}`);
}
const cash = (x, y, r, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${r / 50})"><path fill-rule="evenodd" d="M0-50A50 50 0 1 0 0 50 50 50 0 1 0 0-50ZM-13-13H13V13H-13Z" fill="url(#g-dong)" stroke="#5f400f" stroke-width="2.4"/><circle r="42" fill="none" stroke="#6e4a14" stroke-width="2"/><path d="M-17-17H17V17H-17Z" fill="none" stroke="#6e4a14" stroke-width="2"/>${[[0, -30, '乾'], [0, 30, '隆'], [30, 0, '通'], [-30, 0, '寶']].map(([a, b, c]) => `<text x="${a}" y="${b}" text-anchor="middle" dominant-baseline="central" font-size="19" class="han">${c}</text>`).join('')}</g>`;
const coins = () => draw('0 0 300 230', 'd-coins', `<path d="M150-10V34M150 34c-34-24-46 16 0 12 46 4 34-36 0-12M150 46V210" fill="none" stroke="#c8371f" stroke-width="4.5" stroke-linecap="round"/>${cash(104, 92, 41, -14)}${cash(196, 92, 41, 12)}${cash(150, 160, 44, 3)}<path d="M150 46L104 92M150 46l46 46M104 92l46 68M196 92l-46 68" fill="none" stroke="#c8371f" stroke-width="3.6" stroke-linecap="round"/><path d="M142 204h16l4 30h-24z" fill="url(#g-do)"/>`);

// ---------- Phương Tây: vòng thiên cầu, giữ riêng khỏi bộ phong thủy ----------
const sphere = () => draw('0 0 300 230', 'd-sphere', `<g fill="none" stroke="#c9d3f2">${range(26).map((i) => `<circle cx="${(i * 71 + 13) % 296}" cy="${(i * 47 + 9) % 224}" r="${i % 5 ? .8 : 1.7}" fill="#c9d3f2" stroke="none" opacity="${i % 3 ? .5 : .95}"/>`).join('')}</g><g transform="translate(150 108)" fill="none" stroke="url(#g-dong)"><circle r="84" stroke-width="7"/><ellipse rx="84" ry="25" transform="rotate(-23)" stroke-width="9"/><ellipse rx="84" ry="25" transform="rotate(-23)" stroke="#5f400f" stroke-width="1.2" stroke-dasharray="1.5 7"/><ellipse rx="30" ry="84" transform="rotate(14)" stroke-width="4"/><ellipse rx="84" ry="14" transform="rotate(18)" stroke-width="3"/><path d="M-34-92L34 92" stroke-width="3"/></g><circle cx="150" cy="108" r="15" fill="url(#g-holo)"/><path d="M150 194v20M118 222c10-10 54-10 64 0z" stroke="url(#g-dong)" stroke-width="7" fill="url(#g-dong2)"/>`);

const OF = { luan: carp, bazi: gourd, tuvi: luopan, time: bangle, days: swordHead, kieu: lotus, cast: coins };
/** Vật trang trí ở đầu mỗi mục. */
export const emblem = (school, id) => (school === 'west' ? sphere() : (OF[id] || bangle)());

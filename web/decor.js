// Hình trang trí phong thủy, vẽ hoàn toàn bằng SVG trong trang. Tất cả chỉ để trang trí nên trình đọc màn hình bỏ qua.
// Mỗi vật giữ đúng một chất liệu: ngọc, đá, gỗ đào, đồng. Ánh sáng luôn từ phía trên bên trái.
import { frame, calm } from './ui.js';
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
  <filter id="m-mo2" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="13"/></filter>
  ${rad('g-than', [[.8, '#0b5139'], [.9, '#17805a'], [1, '#063526']], 'cx=".47" cy=".46" r=".54"')}
  ${rad('g-nuoc', [[0, '#14604a'], [.62, '#0b4333'], [1, '#042319']], 'cx=".46" cy=".4" r=".62"')}
  ${rad('g-lasen', [[0, '#9fd38f'], [.16, '#4d9c62'], [1, '#1c6142']], 'cx=".5" cy=".5" r=".52"')}
  ${rad('g-lasung', [[0, '#7fb565'], [.7, '#2f7a4c'], [.93, '#2a5f3b'], [1, '#6d3b32']], 'cx=".5" cy=".5" r=".52"')}
  ${lin('g-sung', [[0, '#7d57c4'], [.6, '#b79ae6'], [1, '#efe6fb']])}
  ${lin('g-sungtrang', [[0, '#f4dfe6'], [.5, '#fff'], [1, '#fffbe8']])}
  ${rad('g-quang', [[.7, '#fff6d6', .5], [1, '#fff6d6', 0]], 'cx=".5" cy=".5" r=".5"')}
  ${lin('g-vay', [[0, '#e88aa0'], [.55, '#f3b6c0'], [1, '#fbe3e3']])}
  ${rad('g-trang', [[0, '#fbf6e4'], [.7, '#e2d7b4'], [1, '#b9a878']])}
  ${lin('g-bai', [[0, '#2f4690'], [1, '#182552']])}
  ${rad('g-lam', [[0, '#8fa9f2'], [.5, '#3c559f'], [1, '#1a2757']])}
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
/** Chum ngọc nhìn từ trên xuống: bóng, thân chum, miệng chum là vòng phỉ thúy, bên trong là nước. Khung rộng hơn vòng trời 50 đơn vị mỗi bên. */
export const skyVat = () => draw('-50 -50 700 700', 'vat', `<circle cx="312" cy="326" r="368" fill="#010f0a" opacity=".5" filter="url(#m-mo2)"/><circle cx="300" cy="300" r="361" fill="url(#g-than)"/><circle cx="300" cy="300" r="352" fill="none" stroke="#7fd6ae" stroke-opacity=".28" stroke-width="2"/><circle cx="300" cy="300" r="306" fill="url(#g-nuoc)"/>${ring(300, 300, 324, 42)}<circle cx="300" cy="300" r="302" fill="none" stroke="#01140d" stroke-opacity=".45" stroke-width="7"/>`);
const bangle = () => draw('0 0 300 230', 'd-bangle', `<ellipse cx="150" cy="208" rx="104" ry="11" fill="#021d14" opacity=".45" filter="url(#m-mo)"/>${ring(150, 112, 80, 30)}`);

// ---------- Cá chép ----------
// Thân cá dựng theo một đường sống lưng, nên uốn được theo mọi thế bơi.
const WIDE = [[0, .2], [.03, .46], [.08, .7], [.16, .92], [.28, 1], [.42, .93], [.58, .72], [.74, .46], [.88, .25], [1, .17]];
const wideAt = (u) => { for (let i = 1; i < WIDE.length; i++) if (u <= WIDE[i][0]) { const [a, x] = WIDE[i - 1], [b, y] = WIDE[i], t = (u - a) / (b - a), s = t * t * (3 - 2 * t); return x + (y - x) * (i === 1 ? Math.sqrt(t) : s); } return WIDE.at(-1)[1]; };
const PATCH = [ // mảng màu trên lưng: tâm u, tâm v, bán kính u, bán kính v
  [[.09, 0, .075, .62], [.33, .25, .12, .85], [.62, -.2, .1, 1], [.88, .1, .05, .8]],
  [[.16, -.1, .1, .95], [.46, .3, .1, .8], [.74, 0, .08, 1]]];
/** Cập nhật một con cá: x, y, heading là đầu cá, bend là độ uốn toàn thân, t là nhịp quẫy. */
export function pose(k, { x, y, heading, bend, t }) {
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

const leaf = (x, y, r, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(1 .62)"><path d="M0 0L${f1(r * .16)} ${-r}A${r} ${r} 0 1 1 ${f1(-r * .2)} ${f1(-r * .98)}Z" fill="url(#g-la)"/><path d="${range(9).map((i) => { const [a, b] = polar(0, 0, r * .9, 36 + i * 36); return `M0 0L${a} ${b}`; }).join('')}" stroke="#0c4430" stroke-opacity=".55" fill="none"/></g>`;
function carp() {
  const e = draw('0 0 300 230', 'd-carp', `<g fill="none" stroke="#bfe6d3" stroke-opacity=".28" stroke-width="1.4">${[62, 82, 102].map((r) => `<ellipse cx="152" cy="118" rx="${r * 1.3}" ry="${r * .86}"/>`).join('')}</g>${leaf(250, 48, 40, 20)}${leaf(52, 190, 33, 200)}<g>${FISH}</g>`), k = fishOf(e, 0, 196, 30), rings = [...e.querySelectorAll('ellipse')];
  const show = (s) => { pose(k, { x: 236 + 5 * Math.sin(s * .5), y: 66 + 4 * Math.sin(s * .37), heading: -1.15 + .13 * Math.sin(s * .5 + 1), bend: 1.75 + .28 * Math.sin(s * .62), t: .6 + s * 2.3 }); rings.forEach((r, i) => { const q = (s * .16 + i / 3) % 1; r.setAttribute('rx', f1(66 + 86 * q)); r.setAttribute('ry', f1(44 + 58 * q)); r.setAttribute('stroke-opacity', f1((1 - q) * 4) / 10); }); };
  show(0); frame(e, show); return e;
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
  return draw('0 0 300 230', 'd-luopan', `<g transform="rotate(-8 150 115)"><rect x="46" y="11" width="208" height="208" rx="9" fill="url(#g-do)"/><rect x="53" y="18" width="194" height="194" rx="5" fill="none" stroke="#e7b15b" stroke-width="1.6"/>${[[62, 27], [238, 27], [62, 203], [238, 203]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#e7b15b"/>`).join('')}<circle cx="${C}" cy="${M}" r="93" fill="url(#g-dong)"/><g fill="none" stroke="#5a3c10">${[93, 82, 62, 57, 34].map((r) => `<circle cx="${C}" cy="${M}" r="${r}" stroke-width="1.4"/>`).join('')}</g>${t(82, 93, 72, 1)}<g transform="rotate(7.5 ${C} ${M})">${t(62, 82, 24, .9)}</g>${han}${que}<circle cx="${C}" cy="${M}" r="26" fill="#f7f4e8" stroke="#5a3c10" stroke-width="2.4"/><g class="needle" style="transform-origin:150px 115px"><path d="M${C} ${M - 23}l4.4 23h-8.8z" fill="#b5321f"/><path d="M${C} ${M + 23}l4.4-23h-8.8z" fill="#22302a"/></g><circle cx="${C}" cy="${M}" r="3.4" fill="#e7b15b" stroke="#5a3c10"/></g>`);
}
function lotus() {
  const petal = (rot, len, w, op = 1) => `<path transform="translate(150 164) rotate(${rot})" d="M0 0C${-w} ${f1(-len * .3)} ${f1(-w * .9)} ${f1(-len * .74)} 0 ${-len}C${f1(w * .9)} ${f1(-len * .74)} ${w} ${f1(-len * .3)} 0 0Z" fill="url(#g-sen)" stroke="#c9637c" stroke-opacity=".55" opacity="${op}"/>`;
  return draw('0 0 300 230', 'd-lotus', `<path d="M150 160C146 184 152 206 148 232" stroke="#2c7a56" stroke-width="7" fill="none"/>${leaf(60, 196, 52, 178)}${leaf(240, 200, 46, 160)}${[-78, 78].map((r) => petal(r, 104, 20)).join('')}${[-58, 58].map((r) => petal(r, 116, 25)).join('')}${[-38, 38].map((r) => petal(r, 124, 29)).join('')}${[-18, 18].map((r) => petal(r, 130, 30)).join('')}${petal(0, 128, 30)}${[-64, 64].map((r) => petal(r, 78, 21)).join('')}${[-34, 34].map((r) => petal(r, 88, 26)).join('')}${petal(0, 90, 28)}`);
}
const cash = (x, y, r, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${r / 50})"><path fill-rule="evenodd" d="M0-50A50 50 0 1 0 0 50 50 50 0 1 0 0-50ZM-13-13H13V13H-13Z" fill="url(#g-dong)" stroke="#5f400f" stroke-width="2.4"/><circle r="42" fill="none" stroke="#6e4a14" stroke-width="2"/><path d="M-17-17H17V17H-17Z" fill="none" stroke="#6e4a14" stroke-width="2"/>${[[0, -30, '乾'], [0, 30, '隆'], [30, 0, '通'], [-30, 0, '寶']].map(([a, b, c]) => `<text x="${a}" y="${b}" text-anchor="middle" dominant-baseline="central" font-size="19" class="han">${c}</text>`).join('')}</g>`;
const coins = () => draw('0 0 300 230', 'd-coins', `<path d="M150-10V34M150 34c-34-24-46 16 0 12 46 4 34-36 0-12M150 46V210" fill="none" stroke="#c8371f" stroke-width="4.5" stroke-linecap="round"/>${cash(104, 92, 41, -14)}${cash(196, 92, 41, 12)}${cash(150, 160, 44, 3)}<path d="M150 46L104 92M150 46l46 46M104 92l46 68M196 92l-46 68" fill="none" stroke="#c8371f" stroke-width="3.6" stroke-linecap="round"/><path d="M142 204h16l4 30h-24z" fill="url(#g-do)"/>`);

// ---------- Sen và súng nhìn từ trên xuống, cho hồ ở trang đầu ----------
const petals = (n, len, w, fill, turn, edge) => range(n).map((i) => `<path transform="rotate(${f1(turn + (i * 360) / n)})" d="M0 0C${-w} ${f1(-len * .35)} ${f1(-w * .85)} ${f1(-len * .72)} 0 ${-len}C${f1(w * .85)} ${f1(-len * .72)} ${w} ${f1(-len * .35)} 0 0Z" fill="url(#${fill})" stroke="${edge}" stroke-opacity=".4"/>`).join('');
const blob = (n, f) => 'M' + range(n).map((i) => polar(0, 0, f((i / n) * 2 * Math.PI), (i * 360) / n).join(' ')).join('L') + 'Z';
const veins = (n, from, to, turn = 0) => `<path d="${range(n).map((i) => { const d = from + ((to - from) * i) / (n - 1) + turn, [x, y] = polar(0, 0, 84, d), [a, b] = polar(0, 0, 52, d), [c, e] = polar(0, 0, 86, d - 5.5), [g, h] = polar(0, 0, 86, d + 5.5); return `M0 0L${x} ${y}M${a} ${b}L${c} ${e}M${a} ${b}L${g} ${h}`; }).join('')}" fill="none" stroke="#c9f0c4" stroke-opacity=".26" stroke-width="1.1"/>`;
const drops = (l) => l.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#eafff4" opacity=".34"/><circle cx="${x - r * .3}" cy="${y - r * .35}" r="${r * .32}" fill="#fff" opacity=".9"/>`).join('');
const TOP = {
  lasen: () => `<path d="${blob(90, (a) => 91 + 3.4 * Math.sin(7 * a) + 2 * Math.sin(12 * a + 1))}" fill="url(#g-lasen)"/>${veins(20, 0, 342)}<circle r="6" fill="#d8efb8" opacity=".75"/>${drops([[24, -34, 5], [33, -24, 3], [-38, 22, 4]])}`,
  lasung: () => { const [x1, y1] = polar(0, 0, 93, 13), [x2, y2] = polar(0, 0, 93, -13); return `<path d="M0 6L${x1} ${y1}A93 93 0 1 1 ${x2} ${y2}Z" fill="url(#g-lasung)"/>${veins(15, 28, 332)}${drops([[-30, 34, 4]])}`; },
  sen: () => `${petals(9, 95, 31, 'g-sen', 0, '#b84a66')}${petals(9, 78, 28, 'g-sen', 20, '#b84a66')}${petals(7, 56, 23, 'g-sen', 6, '#b84a66')}<path d="${range(30).map((i) => { const [a, b] = polar(0, 0, 15, i * 12), [x, y] = polar(0, 0, 27 + (i % 3) * 2, i * 12); return `M${a} ${b}L${x} ${y}`; }).join('')}" stroke="#f1b93c" stroke-width="2.2" stroke-linecap="round"/><circle r="17" fill="#c9d368"/><circle r="17" fill="none" stroke="#8d9a3a" stroke-width="1.5"/>${[[0, 0], ...range(6).map((i) => polar(0, 0, 10, i * 60))].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.3" fill="#6f7a2a"/>`).join('')}`,
  sung: (fill = 'g-sung') => `${petals(10, 95, 17, fill, 0, '#5b3c9a')}${petals(10, 82, 17, fill, 18, '#5b3c9a')}${petals(9, 62, 14, fill, 8, '#5b3c9a')}${petals(7, 42, 11, fill, 0, '#5b3c9a')}<path d="${range(22).map((i) => { const [x, y] = polar(0, 0, 21 + (i % 2) * 5, i * 16.4); return `M0 0L${x} ${y}`; }).join('')}" stroke="#f3b52f" stroke-width="3" stroke-linecap="round"/><circle r="8" fill="#ffd866"/>`,
  sungtrang: () => TOP.sung('g-sungtrang'),
};
/** Rải lá và hoa: [loại, trái %, trên %, cỡ rem, xoay]. Tâm hình nằm đúng tọa độ đã cho. */
export function lilies(host, list) {
  host.append(...list.map(([kind, x, y, size, turn], i) => { const e = draw('-100 -100 200 200', 'lily ' + kind, `<g transform="rotate(${turn})">${TOP[kind]()}</g>`); e.style.cssText = `left:${x}%;top:${y}%;width:${size}rem;height:${size}rem;margin:${-size / 2}rem;animation-delay:${-i * 1.7}s;animation-duration:${8 + (i % 4) * 1.6}s`; return e; }));
}

// ---------- Phương Tây: mỗi mục một vật, giữ riêng khỏi bộ phong thủy ----------
/** Chiêm tinh: quả cầu thiên văn, các vòng kinh tuyến xoay quanh trục. */
function sphere() {
  const e = draw('0 0 300 230', 'd-sphere', `<g transform="translate(150 108)" fill="none" stroke="url(#g-dong)"><g transform="rotate(20)"><g data-p="back" opacity=".55" stroke-width="3"><path/><path/><path/></g></g></g><circle cx="150" cy="108" r="15" fill="url(#g-holo)"/><g transform="translate(150 108)" fill="none" stroke="url(#g-dong)"><g transform="rotate(20)"><g data-p="front" stroke-width="4"><path/><path/><path/></g><path d="M0-98V98" stroke-width="3"/><ellipse rx="84" ry="16" stroke-width="3"/></g><ellipse rx="84" ry="25" transform="rotate(-23)" stroke-width="9"/><ellipse rx="84" ry="25" transform="rotate(-23)" stroke="#5f400f" stroke-width="1.2" stroke-dasharray="1.5 7"/><circle r="84" stroke-width="7"/></g><path d="M150 194v20M118 222c10-10 54-10 64 0z" stroke="url(#g-dong)" stroke-width="7" fill="url(#g-dong2)"/>`), B = e.querySelectorAll('[data-p=back] path'), F = e.querySelectorAll('[data-p=front] path');
  const show = (s) => range(3).forEach((i) => { const c = Math.cos(s * .32 + (i * Math.PI) / 3), rx = f1(Math.abs(84 * c)) || .1, d = (k) => `M0-84A${rx} 84 0 0 ${k} 0 84`; F[i].setAttribute('d', d(c > 0 ? 1 : 0)); B[i].setAttribute('d', d(c > 0 ? 0 : 1)); });
  show(.8); frame(e, show); return e;
}
/** Thần số học: tetractys, mười điểm xếp 1, 2, 3, 4 của trường phái Pythagoras. */
function tetractys() {
  const P = range(4).flatMap((r) => range(r + 1).map((c) => [150 + (c - r / 2) * 58, 34 + r * 52])), at = (r, c) => (r * (r + 1)) / 2 + c, L = []; for (let r = 0; r < 3; r++) for (let c = 0; c <= r; c++) L.push([at(r, c), at(r + 1, c)], [at(r, c), at(r + 1, c + 1)], [at(r + 1, c), at(r + 1, c + 1)]);
  return draw('0 0 300 230', 'd-tetra', `<path d="${L.map(([a, b]) => `M${P[a].join(' ')}L${P[b].join(' ')}`).join('')}" stroke="#d9b160" stroke-opacity=".75" stroke-width="2"/>${P.map(([x, y], i) => `<g class="orb" style="animation-delay:${f1(i * .32)}s;transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="19" fill="url(#g-lam)" stroke="url(#g-dong)" stroke-width="3"/><text x="${x}" y="${y + .5}" text-anchor="middle" dominant-baseline="central" font-size="19" class="num">${i + 1}</text></g>`).join('')}`);
}
const lit = (r, p) => { const k = Math.cos(2 * Math.PI * p), wax = p < .5; return `M0 ${-r}A${r} ${r} 0 0 ${wax ? 1 : 0} 0 ${r}A${f1(Math.abs(k) * r) || .1} ${r} 0 0 ${(k > 0) === wax ? 0 : 1} 0 ${-r}Z`; };
/** Xem theo ngày: đồng hồ trăng, trăng giữa đổi pha, tám pha nhỏ đứng quanh. */
function moonClock() {
  const e = draw('0 0 300 230', 'd-moon', `<g transform="translate(150 115)"><circle r="93" fill="none" stroke="url(#g-dong)" stroke-width="2.5"/><circle r="62" fill="none" stroke="url(#g-dong)" stroke-width="1.4" stroke-dasharray="2 6"/>${range(8).map((i) => { const [x, y] = polar(0, 0, 93, i * 45); return `<g transform="translate(${x} ${y})" class="ph"><circle r="13" fill="#111a3b" stroke="url(#g-dong)" stroke-width="2"/><path d="${i ? lit(10, i / 8) : ''}" fill="url(#g-trang)"/></g>`; }).join('')}<circle r="51" fill="#172349"/><path data-p="m" fill="url(#g-trang)"/><g fill="#a89668" opacity=".28"><circle cx="-16" cy="-17" r="10"/><circle cx="15" cy="-5" r="7"/><circle cx="-5" cy="19" r="12"/><circle cx="24" cy="23" r="5"/><circle cx="19" cy="-28" r="4"/></g></g>`), m = e.querySelector('[data-p=m]'), ph = [...e.querySelectorAll('.ph')];
  // Pha trăng của ngày đang chọn, do máy chủ tính. Đổi ngày thì trăng chuyển dần sang pha mới theo đường ngắn.
  let at = null, goal = null; const show = () => { if (at == null) return; m.setAttribute('d', lit(51, at)); const n = Math.round(at * 8) % 8; ph.forEach((x, i) => x.setAttribute('opacity', i === n ? 1 : .45)); };
  frame(e, () => { if (at === goal) return; const d = ((goal - at + 1.5) % 1) - .5; at = calm() || Math.abs(d) < .002 ? goal : (at + d * .09 + 1) % 1; show(); });
  e.setDay = (iso, x) => { if (x?.phase == null) return; goal = x.phase; if (at == null || calm()) at = goal; show(); }; return e;
}
/** Tarot: ba lá xòe quạt, mặt lưng có mặt trời, ngôi sao, trăng. */
function cards() {
  const star = (n, a, b) => 'M' + range(n * 2).map((i) => polar(0, 0, i % 2 ? b : a, (i * 180) / n).join(' ')).join('L') + 'Z', G = 'fill="url(#g-holo)"', face = [`<path d="${star(12, 30, 17)}" ${G}/><circle r="13" fill="#22347a" stroke="#f3d48c" stroke-width="2"/>`, `<path d="${star(8, 31, 9)}" ${G}/><circle r="5" fill="#fff6d8"/>`, `<path d="M9-26A28 28 0 1 0 9 26 21 21 0 1 1 9-26Z" ${G}/><path d="${star(5, 8, 3.4)}" transform="translate(14 0)" ${G}/>`];
  return draw('0 0 300 230', 'd-cards', [[-1, 0], [1, 2], [0, 1]].map(([k, f]) => `<g class="lá l${k + 1}" style="--k:${k}"><rect x="107" y="40" width="86" height="142" rx="9" fill="url(#g-bai)" stroke="url(#g-dong)" stroke-width="3"/><rect x="114" y="47" width="72" height="128" rx="5" fill="none" stroke="#e7c680" stroke-opacity=".7"/><g transform="translate(150 111)">${face[f]}</g>${[[122, 55], [178, 55], [122, 167], [178, 167]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#f3d48c"/>`).join('')}</g>`).join('').replace(/class="lá/g, 'class="la'));
}

// ---------- Phương Đông: hình chủ đạo nói đúng nội dung từng mục ----------
const HAN_HANH = { moc: '甲乙寅卯', hoa: '丙丁巳午', tho: '戊己丑辰未戌', kim: '庚辛申酉', thuy: '壬癸子亥' }, mau = (c) => `var(--${Object.keys(HAN_HANH).find((k) => HAN_HANH[k].includes(c)) || 'mute'})`;
const chu = (x, y, t, size, fill, cls = 'hv') => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${size}" class="${cls}" style="fill:${fill}">${t}</text>`;
/** Bát Tự: bốn thẻ trụ năm, tháng, ngày, giờ. Có lá số thì ghi đúng can chi của người xem, màu theo năm hành. */
function pillars4({ pillars }) {
  const P = ['Năm', 'Tháng', 'Ngày', 'Giờ'], N = '年月日時';
  return draw('0 0 300 230', 'd-tru', `<rect x="10" y="16.5" width="280" height="7" fill="url(#g-dong)"/><circle cx="10" cy="20" r="6" fill="url(#g-dong)"/><circle cx="290" cy="20" r="6" fill="url(#g-dong)"/>${P.map((t, i) => { const x = 47 + i * 68.7, p = pillars?.[i], me = i === 2; return `<g class="the" style="transform-origin:${f1(x)}px 20px;animation-delay:${-i * 1.1}s"><path d="M${f1(x)} 20V44" stroke="#c8371f" stroke-width="3"/><path d="M${f1(x - 28)} 52a8 8 0 0 1 8-8h40a8 8 0 0 1 8 8v152a8 8 0 0 1-8 8h-40a8 8 0 0 1-8-8z" fill="${me ? '#fff8e4' : '#f3ead2'}" stroke="${me ? '#c8371f' : '#b98a35'}" stroke-width="${me ? 3.5 : 2}"/>${chu(x, 62, t, 14, '#5d5140', 'nhan')}<path d="M${f1(x - 18)} 75h36" stroke="#b98a35" stroke-opacity=".6"/>${p ? chu(x, 107, p.hanziCan, 43, mau(p.hanziCan)) + chu(x, 171, p.hanziChi, 43, mau(p.hanziChi)) : pillars ? chu(x, 139, '?', 40, '#a89a7c', 'nhan') : chu(x, 139, N[i], 46, '#7a4a14')}</g>`; }).join('')}`);
}
const O = [[2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3]]; // chỗ của mười hai chi trên bàn, từ Tý
/** Tử Vi: bàn mười hai cung với sao Tử Vi ở giữa. Có lá số thì đánh dấu đúng cung Mệnh, tam hợp và cung đối. */
function board12({ menh }) {
  const c = (b) => { const [x, y] = O[b]; return [50 + x * 50, 15 + y * 50]; }, inner = (b) => { const [x, y] = c(b); return [Math.max(100, Math.min(200, x + 25)), Math.max(65, Math.min(165, y + 25))]; }, m = menh ?? 6, on = menh != null, tri = [m, (m + 4) % 12, (m + 8) % 12], opp = (m + 6) % 12;
  return draw('0 0 300 230', 'd-ban', `<rect x="42" y="7" width="216" height="216" rx="8" fill="url(#g-go)"/><rect x="50" y="15" width="200" height="200" fill="#b98a35"/>${range(12).map((b) => { const [x, y] = c(b), k = on && b === m; return `<rect x="${x + .8}" y="${y + .8}" width="48.400" height="48.400" fill="${k ? '#c23a22' : on && tri.includes(b) ? '#dff0e4' : '#fbf4e0'}"/>${chu(x + 25, y + 25, k ? '命' : '子丑寅卯辰巳午未申酉戌亥'[b], k ? 29 : 23, k ? '#fff' : '#4a3a1c')}<circle class="sao" style="animation-delay:${f1(-b * .55)}s" cx="${x + 9}" cy="${y + 9}" r="2.300" fill="${k ? '#ffe2a0' : '#b98a35'}"/>`; }).join('')}<rect x="100.800" y="65.800" width="98.400" height="98.400" fill="#0a3a2c"/>
  <path d="M${tri.map((b) => inner(b).join(' ')).join('L')}Z" fill="none" stroke="#7fd6ae" stroke-width="1.800"/><path d="M${inner(m).join(' ')}L${inner(opp).join(' ')}" stroke="#e7c680" stroke-width="1.500" stroke-dasharray="4 4"/><g transform="translate(150 115)"><g class="tuvi"><path d="${'M' + range(16).map((i) => polar(0, 0, i % 2 ? 9 : i % 4 ? 21 : 34, i * 22.5).join(' ')).join('L') + 'Z'}" fill="url(#g-holo)"/><circle r="6" fill="#fffbe8"/></g></g>`.replace(/(\d\.\d)00\b/g, '$1'));
}
/** Xem theo ngày: nhật quỹ, bóng kim chỉ canh giờ lúc này. */
function sundial() {
  const e = draw('0 0 300 230', 'd-quy', `<circle cx="150" cy="115" r="101" fill="url(#g-dong2)"/><circle cx="150" cy="115" r="94" fill="url(#g-da)"/><circle cx="150" cy="115" r="58" fill="none" stroke="#56615a" stroke-width="1.6"/><path d="${range(96).map((i) => { const [a, b] = polar(150, 115, 93, i * 3.75), [x, y] = polar(150, 115, i % 8 === 4 ? 58 : i % 4 ? 88 : 84, i * 3.75); return `M${a} ${b}L${x} ${y}`; }).join('')}" stroke="#56615a" stroke-width="1.1"/>${range(12).map((i) => { const [x, y] = polar(150, 115, 72, 180 + i * 30); return `<g class="gio">${chu(x, y, '子丑寅卯辰巳午未申酉戌亥'[i], 21, '#2c3631')}</g>`; }).join('')}<g data-p="bong" style="transform-origin:150px 115px"><path d="M146 115L150 38L154 115Z" fill="#16211c" opacity=".62"/></g><circle cx="150" cy="115" r="12" fill="url(#g-dong)" stroke="#5f400f" stroke-width="1.6"/><circle cx="147" cy="111" r="4" fill="#fff3cf"/><g data-p="sun" style="transform-origin:150px 115px"><circle cx="150" cy="8" r="10" fill="#ffcf5c"/><circle cx="150" cy="8" r="15" fill="#ffcf5c" opacity=".25"/></g>`), [bong, sun] = ['bong', 'sun'].map((n) => e.querySelector(`[data-p=${n}]`)), gio = [...e.querySelectorAll('.gio text')];
  const show = (s) => { const d = new Date(), h = d.getHours() + d.getMinutes() / 60, a = 180 + h * 15 + 1.6 * Math.sin(s * .8); bong.style.transform = `rotate(${a}deg)`; sun.style.transform = `rotate(${a + 180}deg)`; const k = Math.floor(((h + 1) % 24) / 2); gio.forEach((x, i) => { x.style.fill = i === k ? '#b5321f' : '#2c3631'; x.style.fontWeight = i === k ? 700 : 400; }); };
  show(0); frame(e, show); return e;
}
/** Tờ lịch bloc đứng yên ở ngày đang chọn. setDay(ngày) lật tới hoặc lật lui cho đúng chiều; cách nhiều ngày thì lướt vài tờ rồi dừng. */
function blockCalendar({ today, date, mark }) {
  const DAY = 864e5, T = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'], ms = (iso) => Date.parse(iso + 'T00:00Z');
  const page = (t) => { const x = new Date(t); return `<path d="M70 58H230V204a6 6 0 0 1-6 6H76a6 6 0 0 1-6-6Z" fill="#fffaf0" stroke="#d8c9a6"/>${chu(150, 79, `Tháng ${x.getUTCMonth() + 1}, ${x.getUTCFullYear()}`, 15, '#5d5140', 'nhan')}${chu(150, 134, x.getUTCDate(), 78, x.getUTCDay() ? '#0c6a49' : '#b5321f', 'so')}<path d="M88 177h124" stroke="#d8c9a6"/>${chu(150, 193, T[x.getUTCDay()], 15, '#5d5140', 'nhan')}`; };
  let cur = ms(date || today || new Date().toISOString().slice(0, 10)), goal = cur, busy = false, left = 0; // left: số tờ còn lướt
  const e = draw('0 0 300 230', 'd-lich', `<path d="M78 212H236V68" fill="none" stroke="#e8dcc0" stroke-width="5"/><path d="M74 209H233V64" fill="none" stroke="#fffaf0" stroke-width="4"/><g data-p="duoi">${page(cur)}</g><g data-p="tren" style="transform-origin:150px 58px"></g><path d="M62 26a8 8 0 0 1 8-8H230a8 8 0 0 1 8 8V60H62Z" fill="url(#g-do)"/><path d="M62 54h176" stroke="#7d1a0b" stroke-opacity=".5" stroke-width="2"/>${[105, 195].map((x) => `<circle cx="${x}" cy="38" r="7" fill="#5e1409"/><rect x="${x - 3.5}" y="6" width="7" height="33" rx="3.5" fill="url(#g-dong)"/>`).join('')}${mark ? '<circle cx="216" cy="176" r="25" fill="none" stroke="#c8371f" stroke-width="4"/><path d="M204 177l9 9 16-20" fill="none" stroke="#c8371f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' : ''}`), [under, top] = ['duoi', 'tren'].map((n) => e.querySelector(`[data-p=${n}]`));
  const turn = async () => {
    if (busy) return; busy = true;
    while (cur !== goal && e.isConnected && !calm()) {
      const gap = Math.round((goal - cur) / DAY), next = left <= 1 ? goal : cur + Math.trunc(gap / left) * DAY, last = next === goal, on = gap > 0, flat = { transform: 'scaleY(1)' }, up = { transform: 'scaleY(.02)' };
      under.innerHTML = page(on ? next : cur); top.innerHTML = page(on ? cur : next); await top.animate(on ? [flat, up] : [up, flat], { duration: last ? 420 : 130, easing: on ? 'ease-in' : 'ease-out' }).finished.catch(() => {}); cur = next; left--; under.innerHTML = page(cur); top.innerHTML = '';
    }
    cur = goal; under.innerHTML = page(cur); top.innerHTML = ''; busy = false;
  };
  e.setDay = (iso) => { const t = ms(iso); if (Number.isNaN(t)) return; goal = t; left = Math.min(5, Math.abs(Math.round((goal - cur) / DAY))); turn(); }; return e;
}
/** Bói Kiều: Thúy Kiều ngồi bên hồ sen dưới trăng. */
function kieu() {
  const petal = (x, y, r, len, w, f = 'g-sen') => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0C${-w} ${f1(-len * .3)} ${f1(-w * .9)} ${f1(-len * .74)} 0 ${-len}C${f1(w * .9)} ${f1(-len * .74)} ${w} ${f1(-len * .3)} 0 0Z" fill="url(#${f})" stroke="#c9637c" stroke-opacity=".5" stroke-width=".8"/>`;
  const bloom = (x, y, k) => [[-74, 34, 7], [74, 34, 7], [-50, 40, 9], [50, 40, 9], [-26, 43, 10], [26, 43, 10], [0, 44, 10], [-40, 28, 8], [40, 28, 8], [0, 30, 9]].map(([r, l, w]) => petal(x, y, r, l * k, w * k)).join('');
  return draw('0 0 300 230', 'd-thuykieu', `<circle cx="146" cy="96" r="98" fill="url(#g-quang)" class="quang"/><circle cx="146" cy="96" r="76" fill="url(#g-trang)"/><g fill="#a89668" opacity=".16"><circle cx="104" cy="62" r="13"/><circle cx="192" cy="58" r="9"/><circle cx="188" cy="132" r="15"/></g>
  <path d="M14 200C70 190 220 190 288 201C270 219 40 220 14 200Z" fill="#0a4a37"/><path d="M40 206q40-6 80 0M170 210q40-6 84-1" fill="none" stroke="#9fe0c1" stroke-opacity=".4" stroke-width="1.4"/>
  <path d="M44 203C44 186 62 178 92 177C130 172 176 176 190 186C202 193 200 204 192 207C150 213 80 213 52 209Z" fill="url(#g-da2)"/><path d="M60 200q20-12 44-12M140 184q24 2 38 12" fill="none" stroke="#56615a" stroke-opacity=".6" stroke-width="1.4"/>
  <g class="sen-hoa"><path d="M236 206C240 176 232 150 236 118" fill="none" stroke="#2c7a56" stroke-width="4"/>${bloom(236, 122, 1)}</g><g class="sen-hoa s2"><path d="M262 206C264 186 266 172 262 156" fill="none" stroke="#2c7a56" stroke-width="3.4"/>${petal(262, 162, -16, 32, 8)}${petal(262, 162, 16, 32, 8)}${petal(262, 162, 0, 35, 9)}</g>
  <path class="toc" d="M124 50C110 62 108 88 104 112C101 132 96 146 90 158C100 156 108 150 113 140C120 124 124 104 130 84Z" fill="#1b1917"/>
  <path d="M121 128C96 140 74 164 62 194C92 206 168 207 208 196C214 193 213 188 208 184C188 166 172 148 153 130Z" fill="url(#g-vay)"/><path d="M118 142C104 158 94 176 90 199M130 142C124 162 122 182 124 203M142 140C148 160 156 182 160 202M152 144C168 160 182 176 190 198" fill="none" stroke="#b55d74" stroke-opacity=".5" stroke-width="1.3"/><path d="M62 194C92 206 168 207 208 196" fill="none" stroke="#e7b15b" stroke-width="2.4"/>
  <path d="M133 74h12l2 16h-17z" fill="#efcdb2"/><path d="M118 92C124 86 131 84 134 83L140 92L147 83C152 85 157 88 160 94C158 108 154 120 154 134C144 139 128 139 119 134C122 120 118 106 118 92Z" fill="#fdf3ec"/><path d="M134 83L141 106L147 83" fill="none" stroke="#c8506a" stroke-width="3.4"/><path d="M127 88h26l-2 26q-11 5-22 0z" fill="#d95f79" opacity="0"/>
  <path d="M119 124C130 129 144 129 154 124L155 138C144 143 128 143 118 138Z" fill="#1f8a60"/><path class="dai" d="M146 138C152 152 150 166 158 180C164 178 166 174 167 170C160 160 160 150 154 137Z" fill="#2aa574"/><path class="dai d2" d="M142 140C142 156 136 168 140 184C146 184 149 181 151 178C147 166 150 154 149 139Z" fill="#1f8a60"/>
  <path d="M119 92C108 100 104 118 108 132C112 146 130 152 150 150L152 143C138 142 128 136 127 126C126 114 128 104 128 95Z" fill="#fbe6e4" stroke="#d99aa8" stroke-width=".9"/><path d="M149 143C156 142 163 145 168 149C163 152 156 152 150 151Z" fill="#f6dcc4"/>
  <g class="tay"><path d="M154 91C166 94 180 98 197 99L198 108C196 122 190 138 180 146C174 134 166 122 152 113Z" fill="#fdf0ee" stroke="#d99aa8" stroke-width=".9"/><path d="M197 99L198 108C196 122 190 138 180 146" fill="none" stroke="#e7b15b" stroke-width="2.2"/><path d="M170 104C176 112 180 124 181 136" fill="none" stroke="#d99aa8" stroke-opacity=".7"/><path d="M197 100C204 98 210 99 217 102C213 104 210 104 208 105C210 106 211 107 211 108C206 110 201 109 198 107Z" fill="#f6dcc4"/></g>
  <path d="M128 60C128 46 137 41 146 43C154 45 157 53 156 61C155 70 149 78 143 78C135 78 129 70 128 60Z" fill="#f8e0ca"/><path d="M157 59C152 53 148 50 144 47C140 55 134 60 130 72C124 66 122 54 126 45C131 34 148 31 155 41C159 47 159 54 157 59Z" fill="#1b1917"/><ellipse cx="131" cy="33" rx="15" ry="10.500" transform="rotate(-24 131 33)" fill="#1b1917"/><path d="M118 38C126 30 138 26 146 28" fill="none" stroke="#4a4540" stroke-width="1.2"/><path d="M129 71q-1 5 1 7" stroke="#e7b15b" stroke-width="1.6" fill="none"/><circle cx="130" cy="80" r="2" fill="#2aa574"/>
  <path d="M116 25L150 41" stroke="#e7b15b" stroke-width="2" stroke-linecap="round"/><path d="M116 25c-1 6-3 10-6 13" stroke="#e7b15b" stroke-width="1.2" fill="none"/><circle cx="110" cy="39" r="2.200" fill="#c8371f"/>${[-60, -20, 20, 60].map((r) => petal(142, 35, r, 10, 3)).join('')}
  <path d="M141.500 61q3 2 5.500.4M151 61q2 1.200 3.800.1" fill="none" stroke="#2b1d18" stroke-width="1.300" stroke-linecap="round"/><path d="M140.500 56.500q3-2 6-.9M150.500 55.800q2.500-1 4.500.4" fill="none" stroke="#2b1d18" stroke-width=".9" stroke-linecap="round"/><path d="M150 62.500q1.500 3 .3 4.500" fill="none" stroke="#c99a7c" stroke-width=".9"/><path d="M146.500 71q2.300-1.400 4.500 0-2 2.200-4.500 0z" fill="#c23a3a"/><circle cx="141" cy="67" r="3" fill="#ee9a92" opacity=".35"/>
  ${leaf(222, 202, 30, 172)}${leaf(270, 208, 24, 190)}${leaf(34, 206, 26, 176)}${[[70, 30, 0], [210, 24, 2.4], [178, 10, 4.6]].map(([x, y, d]) => `<path class="canh" style="animation-delay:${-d}s" d="M${x} ${y}c5-4 10-3 12 1-4 4-9 3-12-1z" fill="#f0a9b7"/>`).join('')}`.replace(/(\d\.\d)00\b/g, '$1'));
}
/** Luận giải: cuộn giấy đặt bốn trụ và bàn mười hai cung cạnh nhau, bút lông viết lời luận bên dưới. */
function scroll({ pillars, menh }) {
  const m = menh ?? 6, H = pillars || [{ hanziCan: '甲', hanziChi: '子' }, { hanziCan: '丙', hanziChi: '寅' }, { hanziCan: '戊', hanziChi: '辰' }, { hanziCan: '庚', hanziChi: '申' }];
  const rod = (x) => `<rect x="${x - 9}" y="22" width="18" height="180" rx="5" fill="url(#g-go)"/><rect x="${x - 6}" y="10" width="12" height="14" rx="4" fill="url(#g-dong)"/><rect x="${x - 6}" y="200" width="12" height="14" rx="4" fill="url(#g-dong)"/>`;
  return draw('0 0 300 230', 'd-cuon', `<path d="M24 32H276V192H24Z" fill="#fbf3de"/><path d="M24 40H276M24 184H276" stroke="#b98a35" stroke-width="1.6"/>${H.slice(0, 4).map((p, i) => `<rect x="${42 + i * 25}" y="54" width="21" height="62" rx="3" fill="#fffdf5" stroke="${i === 2 ? '#c8371f' : '#cdb88a'}" stroke-width="${i === 2 ? 2 : 1.2}"/>${chu(52.5 + i * 25, 70, p.hanziCan, 17, mau(p.hanziCan))}${chu(52.5 + i * 25, 99, p.hanziChi, 17, mau(p.hanziChi))}`).join('')}${range(12).map((b) => `<rect x="${184 + O[b][0] * 17.5}" y="${50 + O[b][1] * 17.5}" width="16" height="16" fill="${b === m ? '#c23a22' : [4, 8].includes((b - m + 12) % 12) ? '#a9d9bf' : '#efe2c0'}" stroke="#b98a35" stroke-width=".8"/>`).join('')}<path d="M147 85h30" stroke="#0c6a49" stroke-width="2.4" stroke-dasharray="3 4"/><path d="M219 85l2.6-7 2.6 7 7-1-5.500 4.500 3 6.500-7.100-3-7.100 3 3-6.500-5.500-4.500z" transform="translate(-3 -2)" fill="#b98a35"/><path class="viet" pathLength="100" d="M44 140q10-9 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" fill="none" stroke="#2b2a26" stroke-width="3.4" stroke-linecap="round"/><path class="viet v2" pathLength="100" d="M44 164q10-9 20 0t20 0 20 0 20 0 20 0 20 0" fill="none" stroke="#2b2a26" stroke-width="3.4" stroke-linecap="round"/>${rod(20)}${rod(280)}<g class="but"><path d="M0 0c-3-9 1-17 8-22l7 6c-4 7-8 14-15 16z" fill="#24231f"/><path d="M7-23l9 8 6-7-9-8z" fill="url(#g-dong)"/><path d="M13-30l9 8L72-88c2-4-4-9-8-6z" fill="url(#g-go)"/></g>`.replace(/(\d\.\d)00\b/g, '$1'));
}
// ---------- Thái Cực, Lưỡng Nghi, Tứ Tượng, Bát Quái ----------
/** Tám quẻ theo Tiên Thiên, từ đỉnh theo chiều kim đồng hồ: Càn, Tốn, Khảm, Cấn, Khôn, Chấn, Ly, Đoài. Số đầu là hào dưới, nằm sát tâm. */
const TIEN = [[1, 1, 1], [0, 1, 1], [0, 1, 0], [0, 0, 1], [0, 0, 0], [1, 0, 0], [1, 0, 1], [1, 1, 0]];
const taiji = (r, light = '#fbf6e4', dark = '#17211d') => `<circle r="${r}" fill="${light}"/><path d="M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${r / 2} ${r / 2} 0 0 1 0 0A${r / 2} ${r / 2} 0 0 0 0 ${-r}Z" fill="${dark}"/><circle cy="${-r / 2}" r="${r / 7}" fill="${dark}"/><circle cy="${r / 2}" r="${r / 7}" fill="${light}"/>`;
/** Vẽ một hình gồm các hào, xoay quanh tâm; hào đầu nằm trong cùng. */
const haos = (l, deg, r, w, gap, thick) => `<path transform="rotate(${deg})" d="${l.map((y, i) => { const v = f1(-r - i * gap); return y ? `M${-w} ${v}H${w}` : `M${-w} ${v}H${f1(-w * .2)}M${f1(w * .2)} ${v}H${w}`; }).join('')}" stroke-width="${thick}"/>`;
/** Gieo quẻ: mỗi tầng thêm một hào lên trên tầng trước, từ hai nghi thành bốn tượng rồi tám quẻ. */
function genesis() {
  const oct = (r) => 'M' + range(8).map((i) => polar(0, 0, r, 22.5 + i * 45).join(' ')).join('L') + 'Z';
  return draw('0 0 300 230', 'd-quai', `<g transform="translate(150 115)"><path d="${oct(121)}" fill="url(#g-do)" stroke="url(#g-dong)" stroke-width="5"/><path d="${oct(110)}" fill="none" stroke="#e7b15b" stroke-opacity=".7" stroke-width="1.2"/><circle r="73" fill="#7a1a0c" opacity=".5"/><g fill="none" stroke="#f6dc9c"><g class="tang t3">${TIEN.map((q, i) => haos(q, i * 45, 80, 19, 9, 5)).join('')}</g><g class="tang t2">${[[[1, 1], 337.5], [[0, 1], 67.5], [[0, 0], 157.5], [[1, 0], 247.5]].map(([q, d]) => haos(q, d, 54, 14, 8, 4)).join('')}</g><g class="tang t1">${haos([1], 270, 39, 15, 0, 4.5)}${haos([0], 90, 39, 15, 0, 4.5)}</g></g><g class="tc">${taiji(28)}</g></g>`);
}
/** Họa tiết chìm: vòng tám quẻ quanh Thái Cực, xoay chậm. */
export const baguaMark = () => draw('-120 -120 240 240', 'mark', `<g fill="none" stroke="#d9f5e6">${TIEN.map((q, i) => haos(q, i * 45, 84, 21, 10, 5)).join('')}<circle r="70" stroke-width="1.2"/><circle r="114" stroke-width="1.2"/></g>${taiji(52, '#d9f5e6', '#04201a')}`);
/** Thái Cực dưới đáy chum ngọc ở trang đầu. */
export const vatTaiji = () => draw('-50 -50 700 700', 'day-chum', `<g transform="translate(300 300)"><g class="tc">${taiji(118, '#bfe9d3', '#021a13')}</g></g>`);

/** Xem duyên: hai vòng ngọc lồng nhau, buộc bằng một sợi chỉ đỏ. */
const twoRings = () => draw('0 0 300 230', 'd-duyen', `<ellipse cx="150" cy="212" rx="118" ry="9" fill="#021d14" opacity=".45" filter="url(#m-mo)"/><g class="v1">${ring(112, 118, 62, 24)}</g><g class="v2r"><circle cx="190" cy="118" r="62" fill="none" stroke="#f3d9df" stroke-width="24" filter="url(#m-ngoc)"/></g><path d="M112 180A62 62 0 0 1 91 60" fill="none"/><path d="M160 78a62 62 0 0 1 13 28" fill="none" stroke="#2f9c6e" stroke-width="22"/><path d="M160 78a62 62 0 0 1 13 28" fill="none" stroke="#bdf0d8" stroke-opacity=".5" stroke-width="5"/><path class="chi" d="M60 40C96 8 128 40 151 66C174 40 208 8 244 40M151 66C138 60 132 74 151 82C170 74 164 60 151 66M151 82C146 118 156 140 150 176" fill="none" stroke="#d23b22" stroke-width="4" stroke-linecap="round"/><path d="M143 174h15l4 30h-23z" fill="url(#g-do)"/><path d="M147 178v25M151 178v26M155 178v25" stroke="#7d1a0b"/>`);
/** Xem duyên bên Phương Tây: hai hành tinh xoay quanh nhau, quỹ đạo chồng nhau. */
function orbits() {
  const e = draw('0 0 300 230', 'd-quydao', `<g fill="none" stroke="url(#g-dong)"><ellipse cx="150" cy="115" rx="112" ry="46" transform="rotate(-24 150 115)" stroke-width="2.4"/><ellipse cx="150" cy="115" rx="112" ry="46" transform="rotate(24 150 115)" stroke-width="2.4"/></g><path data-p="day" stroke="#f3d48c" stroke-width="1.6" stroke-dasharray="3 5"/><g data-p="m1"><circle r="24" fill="url(#g-holo)"/><circle r="32" fill="#ffd98a" opacity=".16"/></g><g data-p="m2"><circle r="19" fill="url(#g-trang)"/><circle cx="-5" cy="-3" r="4" fill="#a89668" opacity=".35"/><circle cx="6" cy="6" r="3" fill="#a89668" opacity=".35"/></g>`), q = (n) => e.querySelector(`[data-p=${n}]`), pos = (t, tilt) => { const x = 112 * Math.cos(t), y = 46 * Math.sin(t), a = (tilt * Math.PI) / 180; return [f1(150 + x * Math.cos(a) - y * Math.sin(a)), f1(115 + x * Math.sin(a) + y * Math.cos(a))]; };
  const show = (s) => { const a = pos(s * .5 + 2.4, -24), b = pos(-s * .5 + .4, 24); q('m1').setAttribute('transform', `translate(${a.join(' ')})`); q('m2').setAttribute('transform', `translate(${b.join(' ')})`); q('day').setAttribute('d', `M${a.join(' ')}L${b.join(' ')}`); }; show(0); frame(e, show); return e;
}
/** Bàn Kỳ Môn: chín cung đứng yên, vòng tám cửa quay chậm bên trên, một cửa sáng đèn. */
function gates() {
  const C = 150, M = 115, door = (k) => `<g transform="rotate(${k * 45} ${C} ${M})"><path d="M${C - 13} ${M - 66}v-18a13 13 0 0 1 26 0v18z" fill="${k ? '#7d2a18' : '#f7d98a'}" stroke="#e7b15b" stroke-width="1.8"/><path d="M${C} ${M - 97}v31" stroke="${k ? '#e7b15b' : '#a8701c'}" stroke-width="1.3"/><circle cx="${C - 3.6}" cy="${M - 79}" r="1.5" fill="#e7b15b"/><circle cx="${C + 3.6}" cy="${M - 79}" r="1.5" fill="#e7b15b"/></g>`;
  const e = draw('0 0 300 230', 'd-kymon', `<rect x="42" y="7" width="216" height="216" rx="10" fill="url(#g-do)"/><rect x="50" y="15" width="200" height="200" rx="5" fill="none" stroke="#e7b15b" stroke-width="1.6"/><circle cx="${C}" cy="${M}" r="101" fill="#0b3b2c"/><circle cx="${C}" cy="${M}" r="101" fill="none" stroke="url(#g-dong)" stroke-width="5"/><g data-p="ring">${[0, 1, 2, 3, 4, 5, 6, 7].map(door).join('')}</g><circle cx="${C}" cy="${M}" r="57" fill="url(#g-dong)"/><rect x="${C - 34}" y="${M - 34}" width="68" height="68" rx="3" fill="#f7f0da" stroke="#5a3c10" stroke-width="1.8"/><path d="M${C - 11.300} ${M - 34}v68M${C + 11.300} ${M - 34}v68M${C - 34} ${M - 11.300}h68M${C - 34} ${M + 11.300}h68" stroke="#5a3c10" stroke-width="1.2"/>${[[4, -1, -1], [9, 0, -1], [2, 1, -1], [3, -1, 0], [5, 0, 0], [7, 1, 0], [8, -1, 1], [1, 0, 1], [6, 1, 1]].map(([n, x, y]) => `<text x="${C + x * 22.6}" y="${M + y * 22.6}" text-anchor="middle" dominant-baseline="central" font-size="14" font-weight="600" fill="${n === 5 ? '#b5321f' : '#2b2a26'}">${n}</text>`).join('')}`), ring = e.querySelector('[data-p=ring]');
  const show = (s) => { const k = Math.floor(s / 4), t = Math.min(1, (s % 4) / 1.4), z = t * t * (3 - 2 * t); ring.setAttribute('transform', `rotate(${f1((k + z) * 45)} ${C} ${M})`); }; show(0); frame(e, show); return e;
}
const OF = { luan: scroll, bazi: pillars4, tuvi: board12, time: blockCalendar, days: (d) => blockCalendar({ ...d, date: null, mark: true }), kieu, cast: genesis, duyen: twoRings, kymon: gates }, WEST = { duyen: orbits, western: sphere, numerology: tetractys, time: moonClock, tarot: cards };
/** Hình chủ đạo ở đầu mỗi mục. data: { pillars, menh, today } của lá số đang xem, thiếu thì vẽ hình chung. */
export const emblem = (school, id, data = {}) => (school === 'west' ? WEST[id] || sphere : OF[id] || sundial)(data);
/** Vật phong thủy nhỏ đứng cạnh hình chủ đạo, chỉ có ở Phương Đông. */
const SIDE = { luan: carp, bazi: gourd, tuvi: luopan, time: sundial, days: swordHead, kieu: lotus, cast: coins, duyen: carp, kymon: luopan };
export const ornament = (school, id) => (school === 'east' && SIDE[id] ? [SIDE[id]()] : []);

// ---------- Biểu tượng nhỏ trong danh mục ----------
const MINI = {
  'east.luan': '<path d="M4 5h16v14H4z" fill="#f3e6c4"/><path d="M4 5h16M4 19h16" stroke="#b98a35" stroke-width=".9"/><path d="M7 9h9M7 12h7" stroke="#2b2a26" stroke-width="1.4" stroke-linecap="round"/><path d="M7 15.500h5" stroke="#2b2a26" stroke-width="1.4" stroke-linecap="round"/><path d="M3.500 3.500v17M20.500 3.500v17" stroke="#8d4a27" stroke-width="2.8" stroke-linecap="round"/><g class="a-but"><path d="M12.200 16.200c-.2-1.700.5-2.900 1.700-3.700l1.300 1.200c-.7 1.300-1.600 2.200-3 2.500z" fill="#24231f"/><path d="M14.300 12.900l5.800-7.7" stroke="#b5321f" stroke-width="1.9" stroke-linecap="round"/></g>',
  'east.bazi': ['#1a7038', '#b0291b', '#a87010', '#1d4f91'].map((c, i) => `<g class="a-tru" style="animation-delay:${f1(i * .14)}s"><rect x="${2 + i * 5.2}" y="3" width="4.4" height="18" rx="1.2" fill="#f3e6c4" stroke="${i === 2 ? '#b5321f' : '#b98a35'}" stroke-width=".9"/><rect x="${3 + i * 5.2}" y="5.2" width="2.4" height="5.6" rx=".6" fill="${c}"/><rect x="${3 + i * 5.2}" y="13.2" width="2.4" height="5.6" rx=".6" fill="${['#1d4f91', '#1a7038', '#b0291b', '#56636b'][i]}"/></g>`).join(''),
  'east.tuvi': `<rect x="2" y="2" width="20" height="20" rx="1.8" fill="#8d4a27"/>${O.map(([x, y], b) => `<rect x="${3 + x * 4.6}" y="${3 + y * 4.6}" width="4.1" height="4.1" fill="${b === 6 ? '#c23a22' : '#f3e6c4'}"/>`).join('')}<rect x="7.6" y="7.6" width="8.7" height="8.7" fill="#0a3a2c"/><path class="a-sao" d="M12 7.900l1.100 3 3 1.100-3 1.100-1.100 3-1.100-3-3-1.100 3-1.100z" fill="#f3d48c"/>`,
  'east.time': '<circle cx="12" cy="12" r="9.5" fill="#a97a2d"/><circle cx="12" cy="12" r="7.9" fill="#dfe3dd"/><path d="M12 4.600v2M12 17.400v2M4.600 12h2M17.400 12h2M6.800 6.800l1.200 1.200M16 16l1.200 1.200M17.200 6.800 16 8M8 16l-1.200 1.2" stroke="#56615a" stroke-width="1"/><g class="a-kim"><path d="M10.900 12 12 5.200 13.100 12z" fill="#b5321f"/><path d="M10.900 12 12 18.800 13.100 12z" fill="none"/></g><circle cx="12" cy="12" r="1.7" fill="#7c5519"/>',
  'east.days': '<rect x="3" y="4" width="18" height="17.5" rx="2" fill="#fffaf0" stroke="#b98a35" stroke-width=".9"/><g class="a-to"><path d="M3.500 9h17v10.500a1.500 1.500 0 0 1-1.500 1.500H5a1.500 1.500 0 0 1-1.500-1.500z" fill="#fff"/><path d="M8 15l2.900 2.900 5.300-5.8" fill="none" stroke="#0c6a49" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3.400H3z" fill="#b5321f"/><path d="M8 2.300v3.400M16 2.300v3.4" stroke="#7c5519" stroke-width="1.7" stroke-linecap="round"/>',
  'east.kieu': '<path d="M12 6.300C9 4.200 5 4 1.800 5v14.500c3.200-1 7.200-.8 10.200 1.300 3-2.100 7-2.300 10.200-1.300V5C19 4 15 4.200 12 6.300z" fill="#8a2413"/><path d="M12 6.300C9.300 4.600 6 4.300 3 5v13c3-.7 6.300-.4 9 1.300z" fill="#f5ead0"/><path d="M12 6.300c2.700-1.700 6-2 9-1.300v13c-3-.7-6.300-.4-9 1.300z" fill="#fbf3de"/><path d="M5 9c1.700-.3 3.400-.1 5 .5M5 12c1.700-.3 3.400-.1 5 .5M14 9.500c1.600-.6 3.300-.8 5-.5M14 12.500c1.600-.6 3.300-.8 5-.5" stroke="#a08c63" stroke-width="1" fill="none"/><path class="a-lat" d="M12 6.300c2.700-1.700 6-2 9-1.300v13c-3-.7-6.300-.4-9 1.300z" fill="#fffdf3" stroke="#d9c79c" stroke-width=".5"/>',
  'east.cast': `<path d="M8 1.8h8L22.2 8v8L16 22.2H8L1.8 16V8z" fill="#8a2413" stroke="#c99a3f" stroke-width="1"/><path d="M9.3 3.700h5.400M9.3 20.300h2.200M12.500 20.300h2.200M3.700 9.300v5.400M20.3 9.300v2.200M20.3 12.500v2.200" stroke="#f3d48c" stroke-width="1.3"/><g class="a-spin"><circle cx="12" cy="12" r="6" fill="#fbf6e4"/><path d="M12 6a6 6 0 0 1 0 12 3 3 0 0 1 0-6 3 3 0 0 0 0-6z" fill="#1c2422"/><circle cx="12" cy="9" r="1" fill="#1c2422"/><circle cx="12" cy="15" r="1" fill="#fbf6e4"/></g>`,
  'east.kymon': `<rect x="2" y="2" width="20" height="20" rx="2" fill="#8d4a27"/><circle cx="12" cy="12" r="8.6" fill="#0b3b2c" stroke="#c99a3f" stroke-width="1.2"/><g class="a-spin"><path d="M10.300 9V6.300a1.700 1.700 0 0 1 3.400 0V9z" fill="#f7d98a"/><path d="M10.300 15v2.700a1.700 1.700 0 0 0 3.400 0V15zM9 10.300H6.300a1.700 1.700 0 0 0 0 3.400H9zM15 10.300h2.700a1.700 1.700 0 0 1 0 3.400H15z" fill="#c23a22"/></g><rect x="9.600" y="9.600" width="4.800" height="4.800" fill="#f7f0da"/>`,
  'east.duyen': '<g class="a-v1"><circle cx="8.6" cy="13" r="5.6" fill="none" stroke="#1f8a60" stroke-width="3"/></g><g class="a-v2"><circle cx="15.4" cy="13" r="5.6" fill="none" stroke="#e39aa9" stroke-width="3"/></g><path d="M13.2 9.4a5.6 5.6 0 0 1 1 3.6" stroke="#1f8a60" stroke-width="3" fill="none"/><path d="M5 5.5c3-3.5 5.5-1 7 1.5 1.5-2.5 4-5 7-1.5" stroke="#c8371f" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
  'west.duyen': '<ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-24 12 12)" fill="none" stroke="#b98a35" stroke-width="1.2"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(24 12 12)" fill="none" stroke="#34508f" stroke-width="1.2"/><circle class="a-v1" cx="5.5" cy="14.5" r="3.2" fill="#e0ad4e"/><circle class="a-v2" cx="18.5" cy="14.5" r="2.600" fill="#7d93cf"/>',
  'west.western': '<circle cx="12" cy="12" r="8.8" fill="none" stroke="#b98a35" stroke-width="1.8"/><ellipse class="a-turn" cx="12" cy="12" rx="5" ry="8.8" fill="none" stroke="#b98a35" stroke-width="1.3"/><ellipse cx="12" cy="12" rx="8.8" ry="2.9" transform="rotate(-22 12 12)" fill="none" stroke="#34508f" stroke-width="1.8"/><circle cx="12" cy="12" r="2.3" fill="#e0ad4e"/>',
  'west.numerology': [[12, 4], [9, 9.3], [15, 9.3], [6, 14.6], [12, 14.6], [18, 14.6], [3, 20], [9, 20], [15, 20], [21, 20]].map(([x, y], i) => `<circle class="a-orb" style="animation-delay:${f1(i * .12)}s" cx="${x}" cy="${y}" r="2.1" fill="${i % 3 ? '#4a66b3' : '#c99a3f'}"/>`).join(''),
  'west.time': '<clipPath id="m-tr"><circle cx="12" cy="12" r="8.8"/></clipPath><circle cx="12" cy="12" r="8.8" fill="#e3c77c"/><g clip-path="url(#m-tr)"><circle class="a-phase" cx="17" cy="10" r="8.6" fill="#26376f"/></g>',
  'west.tarot': '<g class="a-card1"><rect x="4" y="4.5" width="10" height="16" rx="1.7" fill="#7d93cf" stroke="#26376f" stroke-width=".8"/></g><g class="a-card2"><rect x="9.5" y="3.5" width="10.5" height="16.5" rx="1.7" fill="#34508f" stroke="#e0b765" stroke-width="1"/><path d="M14.750 7.500l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.200z" fill="#f3d48c"/></g>',
};
export const mini = (key) => { const e = draw('0 0 24 24', 'mini', MINI[key]); e.classList.remove('deco'); return e; };

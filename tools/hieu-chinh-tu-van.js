// Tìm mốc giữa cho phần nâng, phần làm nặng, sức bản cung và sức từ ngoài. In ra để chép vào MID trong src/luan/tuvan.js.
import { buildReport } from '../src/core/report.js';
import { analyzeTuVi } from '../src/luan/tuvi.js';
import { analyzeBazi } from '../src/luan/batu.js';
import { parts } from '../src/luan/tuvan.js';
let s = 11; const R = () => ((s = (s * 48271) % 2147483647) / 2147483647), I = (a, b) => a + Math.floor(R() * (b - a + 1)), z = (n) => String(n).padStart(2, '0'), X = { pos: [], neg: [], self: [], out: [] }, sup = [];
for (let i = 0; i < +(process.argv[2] || 4000); i++) { const r = buildReport({ date: `${I(1940, 2015)}-${z(I(1, 12))}-${z(I(1, 28))}`, time: `${z(I(0, 23))}:30`, gender: R() < 0.5 ? 'male' : 'female' }, {}), t = analyzeTuVi(r.east.systems[1].data); for (let b = 0; b < 12; b++) { const x = parts(t, b); for (const k in X) X[k].push(x[k]); } sup.push(analyzeBazi(r.east.systems[0].data, r.birth).support); }
const q = (l, p) => [...l].sort((a, b) => a - b)[Math.floor(p * l.length)].toFixed(2); for (const k in X) console.log(k, q(X[k], 0.5)); console.log('trợ lực', [0.12, 0.35, 0.65, 0.88].map((p) => q(sup, p)).join(' '));

// Đo mỗi cách cục Tử Vi xuất hiện ở bao nhiêu phần trăm lá số, trên 20.000 ngày giờ sinh ngẫu nhiên. Ghi vào data/16 để app nói đúng độ hiếm.
import fs from 'node:fs';
import { calcTuVi } from '../src/core/tuvi.js';
import { D07, D16 } from '../src/core/util.js';

let s = 11; const R = () => ((s = (s * 48271) % 2147483647) / 2147483647), I = (a, b) => a + Math.floor(R() * (b - a + 1)), N = 20000, c = {}, k = [];
for (let i = 0; i < N; i++) { const P = calcTuVi({ lunar: { year: I(1940, 2024), month: I(1, 12), day: I(1, 30), leap: false }, h: I(0, 11), gender: R() < 0.5 ? 'male' : 'female' }).patterns; for (const p of P) c[p.id] = (c[p.id] || 0) + 1; k[P.length] = (k[P.length] || 0) + 1; }
const rate = (id) => { const x = ((c[id] || 0) / N) * 100; return x >= 10 ? Math.round(x) : +x.toFixed(1); };
D16.tan_suat = Object.fromEntries([...D07.tu_vi_toan_thu_12_classic_patterns, ...D16.patterns].map((p) => [p.id, rate(p.id)]));
fs.writeFileSync(new URL('../data/16_cach_cuc_tu_vi.json', import.meta.url), JSON.stringify(D16, null, 1));
console.log(D16.tan_suat, 'Số cách mỗi lá số:', k.map((n, i) => `${i}: ${((n / N) * 100).toFixed(0)}%`).join(', '));

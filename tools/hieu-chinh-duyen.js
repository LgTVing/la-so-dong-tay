// Lấy ngưỡng cho bốn mặt của phần xem duyên từ các cặp ngẫu nhiên, ghi vào data/15_nguong_duyen.json.
import fs from 'node:fs';
import { buildReport } from '../src/core/report.js';
import { pairEast, pairWest } from '../src/luan/duyen.js';
let s = 23; const R = () => ((s = (s * 48271) % 2147483647) / 2147483647), I = (a, b) => a + Math.floor(R() * (b - a + 1)), z = (n) => String(n).padStart(2, '0'), N = +(process.argv[2] || 3000), X = { full: {}, bz: {}, west: {} };
const one = (y, hour) => buildReport({ date: `${y}-${z(I(1, 12))}-${z(I(1, 28))}`, ...(hour ? { time: `${z(I(0, 23))}:30` } : {}), gender: R() < 0.5 ? 'male' : 'female', lat: 21, lng: 105.8 }, {}), put = (k, v) => { for (const m in v) (X[k][m] ||= []).push(v[m]); };
for (let i = 0; i < N; i++) { const y = I(1950, 2004), a = one(y, true), b = one(Math.min(2006, Math.max(1945, y + I(-9, 9))), true); put('full', pairEast(a, b).v); put('west', pairWest(a, b).v); if (i % 2) put('bz', pairEast(one(y, false), b).v); }
const q = (l, p) => +[...l].sort((x, y) => x - y)[Math.floor(p * l.length)].toFixed(3), metrics = {}; for (const k in X) { metrics[k] = {}; for (const m in X[k]) metrics[k][m] = [0.1, 0.3, 0.7, 0.9].map((p) => q(X[k][m], p)); }
fs.writeFileSync(new URL('../data/15_nguong_duyen.json', import.meta.url), JSON.stringify({ note: `Ngưỡng năm mức cho từng mặt của phần xem duyên, lấy từ ${N} cặp ngẫu nhiên. Chạy lại bằng tools/hieu-chinh-duyen.js`, metrics }, null, 1)); console.log(metrics);

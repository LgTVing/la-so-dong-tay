// Tính ngưỡng năm mức nghiêng từ lá số ngẫu nhiên, để không nhóm người nào bị nói toàn tốt hay toàn khó.
// Chạy lại sau khi đổi hệ số: node tools/hieu-chinh-luan.js
import fs from 'node:fs';
import { buildReport } from '../src/core/report.js';
import { measure } from '../src/luan/index.js';
import { baziDomain, pillarEffect } from '../src/luan/batu.js';
import { daiHanReading } from '../src/luan/tuvi.js';
import { NOI } from '../src/luan/content.js';

let seed = 20261227; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647), int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pad = (n) => String(n).padStart(2, '0');
export const person = () => ({ date: `${int(1940, 2015)}-${pad(int(1, 12))}-${pad(int(1, 28))}`, time: `${pad(int(0, 23))}:${pad(int(0, 59))}`, gender: rnd() < 0.5 ? 'male' : 'female' });
const V = { palace: [], tvDecade: [], tvYear: [], bzLuck: [], bzYear: [], domain: [] }, pairs = { year: [], decade: [] }, N = +process.argv[2] || 4000;
for (let i = 0; i < N; i++) {
  const m = measure(buildReport(person())), { a, t, bz, adj } = m; V.palace.push(...Object.values(t.T).map((v) => adj('palace', v))); const born = t.c.lunar.year;
  for (const id of Object.keys(NOI.linh_vuc)) V.domain.push(baziDomain(a, id).v);
  const lk = bz.luck.list.slice(0, 8).map((l) => ({ l, v: adj('bzLuck', pillarEffect(a, l.p).v) })); V.bzLuck.push(...lk.map((x) => x.v));
  for (const p of t.c.palaces) { const v = adj('tvDecade', daiHanReading(t, p).v); V.tvDecade.push(v); const y = born + p.daiHan[0] + 4, l = lk.find((x) => +x.l.from.slice(0, 4) <= y && +x.l.to.slice(0, 4) > y); if (l) pairs.decade.push([v, l.v]); }
  for (let k = 0; k < 6; k++) { const y = int(Math.min(born + 5, 2099), Math.min(born + 75, 2100)), e = m.yearOf(y); const tv = adj('tvYear', e.t.v), bv = adj('bzYear', e.b.v); V.bzYear.push(bv); V.tvYear.push(tv); pairs.year.push([tv, bv]); }
}
const Q = [0.1, 0.3, 0.68, 0.88], stat = (l) => { const s = Float64Array.from(l).sort(), mean = l.reduce((x, y) => x + y, 0) / l.length, sd = Math.sqrt(l.reduce((x, y) => x + (y - mean) ** 2, 0) / l.length), r = (x) => +x.toFixed(4); return { cuts: Q.map((q) => r(s[Math.floor(q * s.length)])), mean: r(mean), sd: r(sd) }; };
const metrics = Object.fromEntries(Object.entries(V).map(([k, l]) => [k, stat(l)])), zz = (k, x) => (x - metrics[k].mean) / metrics[k].sd;
metrics.year = stat(pairs.year.map(([t, b]) => (zz('tvYear', t) + zz('bzYear', b)) / 2)); metrics.decade = stat(pairs.decade.map(([t, b]) => (zz('tvDecade', t) + zz('bzLuck', b)) / 2));
fs.writeFileSync(new URL('../data/14_nguong_luan.json', import.meta.url), JSON.stringify({ note: `Ngưỡng năm mức nghiêng, lấy theo phân vị ${Q.join(', ')} của ${N} lá số ngẫu nhiên sinh 1940 đến 2015. Tạo bằng tools/hieu-chinh-luan.js, đừng sửa tay.`, metrics }, null, 1));
console.log(metrics);

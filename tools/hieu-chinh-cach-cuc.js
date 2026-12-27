// Đo mỗi cách cục Tử Vi xuất hiện ở bao nhiêu phần trăm lá số, trên 20.000 ngày giờ sinh ngẫu nhiên, riêng cho từng phái. Ghi vào data/16 để app nói đúng độ hiếm.
import fs from 'node:fs';
import { calcTuVi, matchRawPatterns, SCHOOLS } from '../src/core/tuvi.js';
import { D07, D16 } from '../src/core/util.js';

let s = 11; const R = () => ((s = (s * 48271) % 2147483647) / 2147483647), I = (a, b) => a + Math.floor(R() * (b - a + 1)), N = 20000;
const schools = Object.keys(SCHOOLS), c = Object.fromEntries(schools.map((x) => [x, {}])), k = Object.fromEntries(schools.map((x) => [x, []]));
for (let i = 0; i < N; i++) {
  const birth = { lunar: { year: I(1940, 2024), month: I(1, 12), day: I(1, 30), leap: false }, h: I(0, 11), gender: R() < 0.5 ? 'male' : 'female' };
  // Tần suất đếm trên kết quả khớp thô, trước khi ẩn cách trùng ý. Số cách mỗi lá số thì đếm sau khi ẩn.
  for (const school of schools) { const chart = calcTuVi(birth, { school }), n = chart.patterns.length; for (const p of matchRawPatterns(chart)) c[school][p.id] = (c[school][p.id] || 0) + 1; k[school][n] = (k[school][n] || 0) + 1; }
}
const rate = (school, id) => { const x = ((c[school][id] || 0) / N) * 100; return x >= 10 ? Math.round(x) : +x.toFixed(1); };
D16.tan_suat = Object.fromEntries(schools.map((school) => [school, Object.fromEntries([...D07.tu_vi_toan_thu_12_classic_patterns, ...D16.patterns].map((p) => [p.id, rate(school, p.id)]))]));
D16.metadata.note = D16.metadata.note.replace(/tan_suat là .*$/, 'tan_suat là phần trăm lá số ngẫu nhiên khớp điều kiện (đếm trước khi ẩn cách trùng ý), đo riêng cho hai phái vn và thongdung bằng tools/hieu-chinh-cach-cuc.js.');
fs.writeFileSync(new URL('../data/16_cach_cuc_tu_vi.json', import.meta.url), JSON.stringify(D16, null, 1));
for (const school of schools) { const v = Object.values(D16.tan_suat[school]); console.log(`${school}: ${v.filter((x) => x > 0).length}/${v.length} cách > 0, thấp nhất ${Math.min(...v)}. Số cách mỗi lá số:`, k[school].map((n, i) => `${i}: ${((n / N) * 100).toFixed(0)}%`).join(', ')); }

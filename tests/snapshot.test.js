// INV-7: ảnh chụp số 500 lá số × 2 phái. Ticket recalibrate: false phải khớp tuyệt đối.
// Tạo lại (chỉ khi ticket recalibrate: true): UPDATE_SNAPSHOT=1 node --disable-warning=ExperimentalWarning --test tests/snapshot.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildReport } from '../src/core/report.js';
import { analyzeBazi, baziYear } from '../src/luan/batu.js';
import { analyzeTuVi, yearTuVi, daiHanReading } from '../src/luan/tuvi.js';
import { pairEast } from '../src/luan/duyen.js';

const FILE = new URL('./fixtures/baseline_500.json', import.meta.url);
const COMMIT = '0d488a1', SEED = 20261228, COUNT = 500, PAIRS = 50, YEARS = [2025, 2026, 2027, 2028, 2029], SCHOOLS = ['vn', 'thongdung'];
const PLACES = [
  { lat: 21.03, lng: 105.85, timezone: 'Asia/Ho_Chi_Minh' }, { lat: 16.05, lng: 108.2, timezone: 'Asia/Ho_Chi_Minh' }, { lat: 10.78, lng: 106.7, timezone: 'Asia/Ho_Chi_Minh' },
  { lat: 39.9, lng: 116.4, timezone: 'Asia/Shanghai' }, { lat: 43.8, lng: 87.6, timezone: 'Asia/Shanghai' },
  { lat: 40.71, lng: -74.01, timezone: 'America/New_York' }, { lat: 34.05, lng: -118.24, timezone: 'America/Los_Angeles' },
];

// + 0 đổi -0 thành 0: JSON ghi -0 thành "0", còn assert/strict coi hai số đó khác nhau.
const r6 = (x) => { assert.ok(Number.isFinite(x), `số không hữu hạn: ${x}`); return Math.round(x * 1e6) / 1e6 + 0; };

function people() {
  let seed = SEED; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647), int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pad = (n) => String(n).padStart(2, '0');
  return Array.from({ length: COUNT }, (_, i) => {
    const edge = i % 20, y = int(1940, 2015);
    // Ca biên: sát Lập Xuân (3–5/2), sát tiết đầu tháng (ngày 4–8), giờ 23:00–23:59.
    const date = edge === 1 ? `${y}-02-${pad(int(3, 5))}` : `${y}-${pad(int(1, 12))}-${pad(edge === 2 ? int(4, 8) : int(1, 28))}`;
    const p = { date, time: `${pad(edge === 0 ? 23 : int(0, 23))}:${pad(int(0, 59))}`, gender: rnd() < 0.5 ? 'male' : 'female' };
    const noTime = rnd() < 0.1, noGender = rnd() < 0.1, placed = rnd() < 0.25, place = PLACES[int(0, PLACES.length - 1)];
    if (noTime && edge !== 0) delete p.time;
    if (noGender) delete p.gender;
    if (placed) Object.assign(p, place);
    return p;
  });
}

function numbers(rep) {
  // Đúng các hàm measure() gọi. Không gọi measure() vì nó còn lặp 60 năm mỗi lá số mà ảnh chụp không dùng.
  const [bs, ts] = rep.east.systems, a = analyzeBazi(bs.data, rep.birth), t = ts ? analyzeTuVi(ts.data) : null, out = { useVal: Object.fromEntries(Object.entries(a.use.val).map(([h, v]) => [h, r6(v)])) };
  // S, T, R của analyzeTuVi là object khóa 0..11 (chi), lưu thành mảng 12 ô.
  const byChi = (f) => Array.from({ length: 12 }, (_, b) => r6(f(b)));
  if (t) out.tv = { S: byChi((b) => t.S[b].v), T: byChi((b) => t.T[b]), R: byChi((b) => t.R[b]) };
  out.bzYears = YEARS.map((y) => r6(baziYear(a, bs.data, y).v));
  if (t) out.tvYears = YEARS.map((y) => r6(yearTuVi(t, y).v));
  out.E = Object.fromEntries(Object.entries(a.E).map(([h, v]) => [h, r6(v)]));
  out.support = r6(a.support);
  if (t) out.tvDecades = byChi((b) => daiHanReading(t, t.c.byB[b]).v);
  return out;
}

function snapshot() {
  const list = people(), full = list.map((p, i) => (p.time && p.gender ? i : -1)).filter((i) => i >= 0).slice(0, PAIRS * 2), keep = new Set(full), reps = new Map();
  const records = list.map((p, i) => {
    const rec = { i, p };
    for (const s of SCHOOLS) { const rep = buildReport(p, { tuviSchool: s }); if (keep.has(i)) reps.set(`${i}.${s}`, rep); rec[s] = numbers(rep); }
    return rec;
  });
  const pairs = Array.from({ length: PAIRS }, (_, k) => {
    const [a, b] = [full[2 * k], full[2 * k + 1]], rec = { i: k, a, b };
    for (const s of SCHOOLS) rec[s] = Object.fromEntries(Object.entries(pairEast(reps.get(`${a}.${s}`), reps.get(`${b}.${s}`)).v).map(([n, v]) => [n, r6(v)]));
    return rec;
  });
  return { commit: COMMIT, seed: SEED, count: COUNT, records, pairs };
}

/** Mỗi lá số một dòng để file gọn mà vẫn đọc được diff. */
function serialize({ records, pairs, ...meta }) {
  const lines = (l) => `[\n${l.map((x) => JSON.stringify(x)).join(',\n')}\n]`;
  return `${JSON.stringify(meta).slice(0, -1)},\n"records":${lines(records)},\n"pairs":${lines(pairs)}}\n`;
}

test('INV-7: ảnh chụp số 500 lá số × 2 phái khớp tuyệt đối baseline', () => {
  const got = snapshot();
  if (process.env.UPDATE_SNAPSHOT === '1') { fs.mkdirSync(new URL('./', FILE), { recursive: true }); fs.writeFileSync(FILE, serialize(got)); return; }
  assert.ok(fs.existsSync(FILE), 'thiếu tests/fixtures/baseline_500.json, tạo bằng UPDATE_SNAPSHOT=1');
  const base = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  for (const k of ['commit', 'seed', 'count']) assert.equal(got[k], base[k], `lệch ${k}`);
  for (const [set, keys] of [['records', ['p', ...SCHOOLS]], ['pairs', ['a', 'b', ...SCHOOLS]]]) {
    assert.equal(base[set].length, got[set].length, `số dòng ${set}`);
    got[set].forEach((rec, i) => { for (const k of keys) assert.deepEqual(rec[k], base[set][i][k], `${set}[${i}] lệch ở ${k}: ${JSON.stringify(rec.p ?? [rec.a, rec.b])}`); assert.deepEqual(rec, base[set][i]); });
  }
});

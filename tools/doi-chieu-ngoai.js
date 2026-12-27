// Đối chiếu phép tính của app với các bộ dữ liệu ngoài trong data/external (không nằm trong Git). Chỉ đọc, chỉ in thống kê.
import fs from 'node:fs';
import { buildReport } from '../src/core/report.js';
import { yearMonthPillars } from '../src/core/bazi.js';
import { solarTermOf } from '../src/core/time.js';
import { CAN, CHI, D01, slug } from '../src/core/util.js';

const X = new URL('../data/external/datasets/', import.meta.url), J = (p) => JSON.parse(fs.readFileSync(new URL(p, X), 'utf8')), L = (p) => fs.readFileSync(new URL(p, X), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
if (!fs.existsSync(X)) { console.log('Chưa có data/external trên máy này.'); process.exit(0); }
const han = (p) => D01.heavenly_stems[p.can].hanzi + D01.earthly_branches[p.chi].hanzi, tick = (o, ok, note) => { o.n++; if (ok) o.ok++; else o.bad.push(note); }, S = () => ({ n: 0, ok: 0, bad: [] }), out = {};

// 1. Tiết khí: thời điểm giao tiết so với bộ 2026, 2027
for (const y of [2026, 2027]) { const f = `huggingface/cardmove__eastern-cultural-astronomical-datasets/data/solar_terms_${y}.jsonl`; if (!fs.existsSync(new URL(f, X))) continue; const o = (out['Tiết khí ' + y] = S()); for (const t of L(f)) { const at = Date.parse(t.instant_iso_utc), a = solarTermOf(at - 9e4).name_vi, b = solarTermOf(at + 9e4).name_vi; tick(o, a !== b, t.chinese_name); } }
// 2. Giờ mặt trời thật
{ const o = (out['Giờ mặt trời thật, bốn trụ'] = S()); for (const t of L('huggingface/cardmove__eastern-cultural-astronomical-datasets/data/bazi_true_solar_time_vectors.jsonl')) { try { const r = buildReport({ date: t.recorded_local.slice(0, 10), time: t.recorded_local.slice(11, 16), timezone: t.time_zone, lat: t.latitude_deg ?? 22, lng: t.longitude_deg, gender: 'male' }, {}), P = r.east.systems[0].data.P, c = r.birth.solarClock, m = c.h * 60 + c.mi, [h, mi] = t.expected_apparent_solar_clock.split(':').map(Number), d = Math.abs(((m - h * 60 - mi + 720) % 1440) - 720), mine = ['year', 'month', 'day', 'hour'].map((k) => han(P[k])).join(','); tick(o, mine === t.expected_pillars_csv && d <= 1, `${t.id} (${t.category_label}): app ${mine}, bộ kiểm ${t.expected_pillars_csv}, lệch ${d} phút`); } catch (e) { tick(o, false, t.id + ' ' + e.message); } } }
// 3. Lá số của BaziQA: bốn trụ, đại vận, mười bốn chính tinh, cung Mệnh
const STAR = { 紫微: 'Tử Vi', 天机: 'Thiên Cơ', 太阳: 'Thái Dương', 武曲: 'Vũ Khúc', 天同: 'Thiên Đồng', 廉贞: 'Liêm Trinh', 天府: 'Thiên Phủ', 太阴: 'Thái Âm', 贪狼: 'Tham Lang', 巨门: 'Cự Môn', 天相: 'Thiên Tướng', 天梁: 'Thiên Lương', 七杀: 'Thất Sát', 破军: 'Phá Quân' }, CH = '子丑寅卯辰巳午未申酉戌亥';
const pil = (out['BaziQA, bốn trụ'] = S()), luck = (out['BaziQA, đại vận'] = S()), menh = (out['BaziQA, cung Mệnh'] = S()), sao = (out['BaziQA, chính tinh'] = S());
for (const f of fs.readdirSync(new URL('github/bazi-qa/charts/bazi/', X))) { const B = J('github/bazi-qa/charts/bazi/' + f).charts, Z = J('github/bazi-qa/charts/ziwei/' + f).charts; for (const [id, c] of Object.entries(B)) {
  const dt = (c.time.stated || c.time.clock)?.datetime; if (!dt) continue; const tag = `${f.slice(0, -5)} ${id} ${dt}`; let r; try { r = buildReport({ date: dt.slice(0, 10), time: dt.slice(11, 16), gender: c.gender, timezone: c.time.timezone || 'Asia/Shanghai' }, { tuviSchool: 'thongdung' }); } catch (e) { tick(pil, false, tag + ' ' + e.message); continue; }
  const bz = r.east.systems[0].data, w = ['year', 'month', 'day', 'hour'].map((k) => c.chart.pillars[k].ganzhi).join(' '), m = ['year', 'month', 'day', 'hour'].map((k) => han(bz.P[k])).join(' '); tick(pil, m === w, `${tag}: app ${m}, bộ kiểm ${w}`);
  const dv = c.chart.dayun?.slice(0, 6).map((x) => x.ganzhi).join(' '), mv = bz.luck?.list.slice(0, 6).map((x) => han(x.p)).join(' '); if (dv && mv && m === w) tick(luck, dv === mv, `${tag}: app ${mv}, bộ kiểm ${dv}`);
  const z = Z[id]?.chart || Z[id], t = r.east.systems[1]?.data, ps = z?.palaces; if (!ps || !t) continue; const zm = ps.find((p) => /命宫|命宮/.test(p.name) || p.name === '命宫'); if (zm) tick(menh, CH.indexOf(zm.earthly_branch || zm.earthlyBranch || zm.branch || zm.ganzhi?.[1]) === t.menh, tag);
  let okS = true; for (const p of ps) for (const s of p.major_stars || p.majorStars || p.main_stars || []) { const n = STAR[s.name || s], b = CH.indexOf(p.earthly_branch || p.earthlyBranch || p.branch || p.ganzhi?.[1]); if (n && t.pos[n] !== b) okS = false; } tick(sao, okS, tag); } }
for (const [k, o] of Object.entries(out)) { console.log(`${k}: ${o.ok}/${o.n} khớp`); if (process.argv.includes('--chi-tiet')) o.bad.slice(0, 12).forEach((b) => console.log('   -', b)); }
void yearMonthPillars; void CAN; void CHI; void slug;

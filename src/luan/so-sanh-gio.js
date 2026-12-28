// So sánh tối đa 4 khung giờ sinh: phần nào giữ nguyên, phần nào đổi theo giờ. Không đoán hay chọn giờ thay người dùng.
import { pad, pillarName } from '../core/util.js';
import { isoDate } from '../core/time.js';
import { calcBazi, commander, dayHourPillars, yearMonthPillars } from '../core/bazi.js';
import { buildReport, makeBirth, InputError } from '../core/report.js';
import { ageAt } from '../core/western.js';
import { measure } from './index.js';
import { isHeavy, mainsOf } from './tuvi.js';

const hm = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const slot = (id, name, from, size) => ({ id, label: `${name} (${hm(from)}–${hm(from + size - 1)})`, from, to: from + size - 1 });

/** 13 khung: giờ Tý tách làm hai vì đổi ngày lúc 23:00 cho ra hai lá số khác trụ ngày. */
export const HOUR_SLOTS = [
  slot('ty_som', 'Tý sớm', 0, 60),
  ...[['suu', 'Sửu'], ['dan', 'Dần'], ['mao', 'Mão'], ['thin', 'Thìn'], ['ty', 'Tỵ'], ['ngo', 'Ngọ'], ['mui', 'Mùi'], ['than', 'Thân'], ['dau', 'Dậu'], ['tuat', 'Tuất'], ['hoi', 'Hợi']].map(([id, name], i) => slot(id, name, 60 + i * 120, 120)),
  slot('ty_muon', 'Tý muộn', 23 * 60, 60),
];

const PILLARS = ['year', 'month', 'day', 'hour'];
const SAME_KEYS = [...PILLARS, 'dayMaster', 'useTop', 'lunar', 'menh', 'menhMains', 'cach', 'luckDir', 'firstLuck'];
const valueOf = (v, k) => (PILLARS.includes(k) ? v.pillars[k] : v[k]);

/** Khóa nhẹ của một phút sinh: hai phút cùng khóa cho cùng một lá số. */
function minuteKey(birth) {
  const ym = yearMonthPillars(birth.utc), dh = dayHourPillars(birth.solarClock || birth.clock), P = { year: ym.year, month: ym.month, day: dh.day, hour: dh.hour };
  return JSON.stringify([PILLARS.map((n) => pillarName(P[n])), commander({ P, solar: ym.solar }, birth.utc).can, isoDate(birth.lunarDate), birth.hourBranch]);
}

/** Mốc khởi vận trôi theo từng phút sinh, nên giữ cả hai đầu đoạn, xếp sớm trước muộn sau. */
const spanOf = (dates) => { const l = [...dates].sort(); return { from: l[0], to: l.at(-1) }; };

function variantOf(input, s, seg, opt, kid) {
  const at = (m) => ({ ...input, time: hm(m) });
  const rep = buildReport(at(seg.from), { tuviSchool: opt.tuviSchool }), { bz, a, t } = measure(rep), birth = rep.birth;
  const mains = mainsOf(t, t.P.menh.b), star = t.c.patterns.find((x) => !isHeavy(x)) || t.c.patterns[0], end = makeBirth(at(seg.to));
  const clockText = (c) => `${pad(c.h)}:${pad(c.mi)}`, luck = bz.luck;
  return {
    slot: s.id, label: s.label,
    minuteRange: { from: hm(seg.from), to: hm(seg.to) },
    solarRange: birth.solarClock ? { from: clockText(birth.solarClock), to: clockText(end.solarClock) } : null,
    pillars: Object.fromEntries(PILLARS.map((n) => [n, pillarName(bz.P[n])])),
    dayMaster: bz.dayMaster, useTop: a.use.top, lunar: birth.lunar,
    menh: t.P.menh.chi, menhMains: mains.list.map((x) => x.name), ...(mains.from ? { menhEmpty: true } : {}),
    cach: kid || !star ? null : { id: star.id, name: star.name },
    luckDir: luck ? (luck.forward ? 'thuận' : 'nghịch') : null,
    firstLuck: luck ? luck.list[0].pillar : null,
    luckStartRange: luck ? spanOf([luck.list[0].from, calcBazi(end).luck.list[0].from]) : null,
  };
}

const shown = ({ minuteRange, solarRange, luckStartRange, ...rest }) => JSON.stringify(rest);
const join = (a, b) => ({
  ...a,
  minuteRange: { from: a.minuteRange.from, to: b.minuteRange.to },
  solarRange: a.solarRange && { from: a.solarRange.from, to: b.solarRange.to },
  luckStartRange: a.luckStartRange && spanOf([...Object.values(a.luckStartRange), ...Object.values(b.luckStartRange)]),
});

/** input: {date, gender?, lat?, lng?, timezone?}; hours: 1..4 mã trong HOUR_SLOTS; opt: {tuviSchool, today}. */
export function compareHours(input, hours, opt = {}) {
  const ids = Array.isArray(hours) ? [...new Set(hours)] : [];
  if (!ids.length || ids.length > 4) throw new InputError('Chọn từ 1 đến 4 khung giờ');
  const slots = ids.map((id) => { const s = HOUR_SLOTS.find((x) => x.id === id); if (!s) throw new InputError('Khung giờ không hợp lệ'); return s; });
  const { date, gender, lat, lng, timezone } = input || {}, base = { date, gender, lat, lng, timezone };
  const now = new Date(Date.now() + 7 * 36e5), today = opt.today || { y: now.getUTCFullYear(), m: now.getUTCMonth() + 1, d: now.getUTCDate() };
  const kid = ageAt(makeBirth(base).clock, today) < 18;

  const variants = slots.flatMap((s) => {
    const segs = []; let key = null;
    for (let m = s.from; m <= s.to; m++) {
      const k = minuteKey(makeBirth({ ...base, time: hm(m) }));
      if (k === key) segs.at(-1).to = m; else segs.push({ from: m, to: m });
      key = k;
    }
    return segs.map((seg) => variantOf(base, s, seg, opt, kid)).reduce((out, v) => {
      if (out.length && shown(out.at(-1)) === shown(v)) out[out.length - 1] = join(out.at(-1), v); else out.push(v);
      return out;
    }, []);
  });

  const same = {}, diffKeys = [];
  for (const k of SAME_KEYS) {
    const first = valueOf(variants[0], k);
    if (variants.some((v) => JSON.stringify(valueOf(v, k)) !== JSON.stringify(first))) diffKeys.push(k);
    else if (first !== null) same[k] = first;
  }
  const notes = ['Đây là các khả năng đặt cạnh nhau. App không đoán hay chọn giờ thay bạn.'];
  if (variants.length > slots.length) notes.push('Có khung giờ chứa ranh giới bên trong nên được tách thành nhiều đoạn theo phút.');
  if (kid) notes.push('Người dưới 18 tuổi nên phần cách cục được ẩn.');
  if (!gender) notes.push('Chưa có giới tính nên chưa xét được chiều và mốc đại vận.');
  return { same, diffKeys, variants, notes };
}

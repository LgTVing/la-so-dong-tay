// Hiểu các mốc thời gian trong câu hỏi: hôm nay, ngày mai, tuần tới, tháng 3/2027, năm 2027, 15/3/2027.
import { jdn, fromJdn, isoDate } from '../core/time.js';
import { canon } from '../rag/search.js';
import { fold } from '../rag/db.js';

/** today: {y,m,d}. Trả về {date, days, label} hoặc null khi câu hỏi không nói tới thời gian. */
export function parseWhen(q, today) {
  const raw = fold(q.normalize('NFC').toLowerCase()), s = fold(canon(q)), plus = (n) => fromJdn(jdn(today.y, today.m, today.d) + n), ok = (y) => y >= 1900 && y <= 2100, valid = (d) => ok(d.y) && isoDate(fromJdn(jdn(d.y, d.m, d.d))) === isoDate(d);
  if (/\bsinh (ngay|nam|thang|luc|gio)\b/.test(s) && !/(nam nay|nam toi|nam sau|hom nay|ngay mai)/.test(s)) return null;
  let m = /(?<!\d)(\d{1,2})[/-](\d{1,2})(?!\d)(?:[/-](\d{4}))?/.exec(raw);
  if (m && +m[2] <= 12) { const d = { y: +(m[3] || today.y), m: +m[2], d: +m[1] }; if (d.m >= 1 && valid(d)) return { date: isoDate(d), days: 3, level: 'day', label: `ngày ${d.d}/${d.m}/${d.y}` }; }
  m = /thang (\d{1,2})(?:\s*[/ ]\s*(?:nam )?(\d{4}))?/.exec(raw); if (m && +m[1] >= 1 && +m[1] <= 12) { const y = +(m[2] || (+m[1] < today.m ? today.y + 1 : today.y)); if (ok(y)) return { date: isoDate({ y, m: +m[1], d: 15 }), days: 30, level: 'month', label: `tháng ${+m[1]}/${y} (lấy ngày 15 làm mốc)`, from: isoDate({ y, m: +m[1], d: 1 }) }; }
  m = /nam (\d{4})/.exec(raw); if (m && ok(+m[1])) return { date: isoDate({ y: +m[1], m: 6, d: 30 }), days: 365, level: 'year', label: `năm ${m[1]} (lấy giữa năm làm mốc)`, from: isoDate({ y: +m[1], m: 1, d: 1 }) };
  if (/\b(nam toi|nam sau|sang nam)\b/.test(s)) return { date: isoDate({ y: today.y + 1, m: 6, d: 30 }), days: 365, level: 'year', label: `năm ${today.y + 1} (lấy giữa năm làm mốc)`, from: isoDate({ y: today.y + 1, m: 1, d: 1 }) };
  if (/\bnam nay\b/.test(s)) return { date: isoDate(today), days: 30, level: 'year', label: `năm ${today.y}` };
  if (/\b(thang toi|thang sau)\b/.test(s)) { const y = today.m === 12 ? today.y + 1 : today.y, mo = (today.m % 12) + 1; return { date: isoDate({ y, m: mo, d: 15 }), days: 30, level: 'month', label: `tháng ${mo}/${y} (lấy ngày 15 làm mốc)`, from: isoDate({ y, m: mo, d: 1 }) }; }
  if (/\b(tuan toi|tuan sau|tuan nay)\b/.test(s)) return { date: isoDate(plus(/tuan nay/.test(s) ? 0 : 7)), days: 7, level: 'week', label: /tuan nay/.test(s) ? 'tuần này' : 'tuần tới' };
  if (/\bngay mai\b/.test(s)) return { date: isoDate(plus(1)), days: 1, level: 'day', label: 'ngày mai' };
  if (/\b(hom nay|hien tai|bay gio|dao nay|thang nay|sap toi|thoi gian toi)\b/.test(s)) return { date: isoDate(today), days: 30, level: 'month', label: `từ hôm nay ${isoDate(today)}` };
  return null;
}

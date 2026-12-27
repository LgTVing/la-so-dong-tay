// Dựng bộ luận mẫu: tìm mỗi dạng lá số một ca (ngày sinh ngẫu nhiên, không phải người thật) rồi in bài luận ra docs/15_bo_luan_mau.md.
import fs from 'node:fs';
import { buildReport } from '../src/core/report.js';
import { interpret } from '../src/luan/index.js';
import { matchPair } from '../src/luan/duyen.js';
import { TV } from '../src/luan/content.js';

const NOW = { y: 2026, m: 12, d: 27 }; let s = 97; const R = () => ((s = (s * 48271) % 2147483647) / 2147483647), I = (a, b) => a + Math.floor(R() * (b - a + 1)), z = (n) => String(n).padStart(2, '0');
const make = (y0, y1, o = {}) => ({ date: `${I(y0, y1)}-${z(I(1, 12))}-${z(I(1, 28))}`, ...(o.noHour ? {} : { time: `${z(I(0, 23))}:${z(I(0, 59))}` }), gender: R() < 0.5 ? 'female' : 'male' });
const read = (i) => interpret(buildReport(i, {}), NOW), first = (L) => L.tuvi?.all[0].text || '', shape = (k) => (L) => first(L).startsWith(TV.chung.la_so[k][0].slice(0, 60)), has = (t) => (L) => L.letter.some((x) => x.paras.some((p) => p.text.includes(t)));
const find = (y0, y1, ok, o) => { for (let i = 0; i < 4000; i++) { const c = make(y0, y1, o), L = read(c); if (ok(L)) return [c, L]; } throw new Error('Không tìm được ca phù hợp'); };
const CASES = [
  ['Lá số nhiều sóng', 'Từ năm cung trở lên vừa được vừa hao', 1965, 1998, shape('song')], ['Lá số nhiều chỗ thuận', 'Từ năm cung trở lên ở dạng thuận', 1965, 1998, shape('thuan')], ['Lá số lặng', 'Từ năm cung trở lên ít sao mạnh cả hai phía', 1965, 1998, shape('lang')], ['Lá số cần tự gỡ', 'Từ năm cung trở lên phần nặng nhiều hơn phần nâng', 1965, 1998, shape('nang')],
  ['Dòng sức bị nghẽn', 'Nhóm Tỷ Kiếp dày mà Thực Thương mỏng', 1970, 2000, has(TV.bt.dong_chay['ty.nghen'][0].slice(0, 40))], ['Gánh nhiều hơn nguồn lực', 'Quan Sát dày mà Tài mỏng', 1970, 2000, has(TV.bt.dong_chay['tai.hut'][0].slice(0, 40))], ['Nhật Chủ rất mỏng', 'Trợ lực dưới 22%', 1960, 2000, has(TV.bt.suc[0][0].slice(0, 40))], ['Nét hiếm', 'Có nét Tòng hoặc Chuyên vượng, các phái còn tranh luận', 1950, 2000, has(TV.chung.do_chac.hiem[0].slice(0, 40))],
  ['Người lớn tuổi', 'Trên 65 tuổi, lời về vận đổi theo tuổi', 1948, 1958, (L) => L.letter.length > 4], ['Thiếu giờ sinh', 'Chỉ có Bát Tự ba trụ, app nói rõ phần còn thiếu', 1970, 2000, () => true, { noHour: true }], ['Trẻ em', 'Dưới 18 tuổi, không luận nghề nghiệp, tiền bạc, đôi lứa', 2012, 2018, () => true]];
const P = (l) => l.map((p) => p.text).join('\n\n'), out = ['# 15. Bộ luận mẫu theo từng dạng lá số', '', 'File này do `node tools/bo-luan-mau.js` tạo ra. Ngày sinh là ngẫu nhiên, không phải của người thật nào. Mỗi ca chỉ trích vài phần, bài đầy đủ xem trong app.', '', '| Ca | Vì sao chọn |', '|---|---|', ...CASES.map(([n, w]) => `| ${n} | ${w} |`), ''];
for (const [n, w, y0, y1, ok, o] of CASES) {
  const [c, L] = find(y0, y1, ok, o); out.push(`## ${n}`, '', `Sinh ${c.date.split('-').reverse().join('/')}${c.time ? ` lúc ${c.time}` : ', không nhớ giờ'}, ${c.gender === 'male' ? 'nam' : 'nữ'}. ${w}.`, '');
  for (const x of L.letter.slice(0, 4)) out.push(`**${x.title}**`, '', P(x.paras), ''); if (L.tuvi) { out.push('**Nhìn mười hai cung**', '', first(L), ''); const q = [...L.tuvi.palaces].sort((a, b) => (a.level ?? 2) - (b.level ?? 2)); for (const p of L.letter.length ? [q[0], q.at(-1)] : q.slice(0, 2)) out.push(`**Cung ${p.name}${p.form ? `, dạng ${p.form}` : ''}**`, '', P(p.paras), ...(p.hoi ? ['', `*${p.hoi}*`] : []), ''); }
  if (!L.tuvi || !L.letter.length) out.push('**Bốn trụ**', '', ...L.bazi.bt_tru.slice(0, 3).flatMap((b) => [`${b.title}. ${P(b.paras)}`, '']));
}
out.push('# Bộ mẫu xem duyên', ''); const seen = new Set();
for (let i = 0; i < 400 && seen.size < 6; i++) { const y = I(1970, 2000), a = make(y, y), b = make(Math.max(1965, y - 6), Math.min(2002, y + 6)), type = ['tinh', 'tinh', 'tinh', 'tinh', 'ban', 'viec'][seen.size], M = matchPair(buildReport(a, {}), buildReport(b, {}), { type, today: NOW }), x = M.east; if (seen.has(x.ten)) continue; seen.add(x.ten); const d = (q) => `${q.date.split('-').reverse().join('/')} ${q.time}`; out.push(`## ${x.ten}`, '', `Người thứ nhất sinh ${d(a)}, người thứ hai sinh ${d(b)}. Loại quan hệ: ${{ tinh: 'tình cảm', ban: 'bạn bè, gia đình', viec: 'làm việc chung' }[type]}.`, '', x.loi.text, '', x.mat.map((m) => `${m.ten}: ${m.level + 1}/5`).join(', ') + '.', '', ...x.sections.flatMap((q) => [`**${q.title}**`, '', P(q.paras), '']), `**Phương Tây: ${M.west.ten}**`, '', M.west.loi.text, '', P(M.west.sections[1].paras), ''); }
fs.writeFileSync(new URL('../docs/15_bo_luan_mau.md', import.meta.url), out.join('\n')); console.log('Đã ghi', CASES.length, 'ca và', seen.size, 'cặp');

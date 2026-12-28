// Gom ngữ cảnh cho chatbot: tóm tắt lá số, dữ kiện theo thời gian, chú giải truy hồi. Đông và Tây luôn để riêng.
import { buildReport, buildTiming } from '../core/report.js';
import { chartIndex } from '../rag/search.js';
import { SYSTEM_VI } from '../rag/graph.js';
import { parseWhen } from './when.js';
import { readingOf } from '../core/readings.js';
import { interpret } from '../luan/index.js';
import { pickLuan } from '../luan/pick.js';

const line = (i) => `- ${i.label}: ${i.value}`;
// Không đưa tên và ngày âm vào prompt.
const PRIVATE_ITEM = new Set(['Ngày âm lịch', 'Âm lịch', 'Dương lịch']), PRIVATE_NOTE = new Set(['ts_ten']);
/** Hỏi về năm thì bỏ dữ kiện cấp tháng và ngày, hỏi về tháng thì bỏ cấp ngày. */
const DROP = { year: [/^Lưu nguyệt$/, /^Lưu nhật$/, /^Trăng /, /^Mặt Trăng trong ngày/, /^Tháng cá nhân/, /^Ngày cá nhân/], month: [/^Lưu nhật$/, /^Mặt Trăng trong ngày/, /^Ngày cá nhân/], week: [], day: [] };
function timingFor(rep, w) {
  const a = buildTiming(rep, w.date, w.days), west = w.from ? buildTiming(rep, w.from, w.days).west[0] : a.west[0], keep = (s) => ({ ...s, items: s.items.filter((i) => !DROP[w.level].some((r) => r.test(i.label))) });
  const east = a.east.filter((s) => s.id !== 'tn_ngay' || ['day', 'week'].includes(w.level));
  return { ...a, east: east.map(keep), west: [keep(west), keep(a.west[1])] };
}
/** Bản tóm tắt cố định của lá số, dùng cho prompt. Không chứa tên và ngày sinh. */
export function chartSummary(rep) {
  const sec = (sys) => sys.sections.filter((s) => s.items.length).map((s) => `[${sys.title}: ${s.title}]${s.note && !PRIVATE_NOTE.has(s.id) ? ' ' + s.note : ''}\n${s.items.filter((i) => !PRIVATE_ITEM.has(i.label)).map(line).join('\n')}`).join('\n');
  const cases = rep.cases.map((c) => `- ${c.title}. ${c.reason}. ${c.options.map((o) => `${o.label}: ${o.result}${o.used ? ' (app đang dùng)' : ''}`).join(' / ')}`).join('\n');
  return `<phuong_dong>\n${rep.east.systems.map(sec).join('\n')}\n</phuong_dong>\n<phuong_tay>\n${rep.west.systems.map(sec).join('\n')}\n</phuong_tay>\n<ca_dac_biet>\n${cases || 'Không có'}\n</ca_dac_biet>\n<chua_biet>\n${rep.missing.map((m) => `- ${m.need}: thiếu nên chưa có ${m.unlocks}`).join('\n') || 'Đủ thông tin'}\n</chua_biet>`;
}
export async function gather(kb, input, question, today, options = {}, spec = null) {
  const reading = spec ? readingOf(spec) : null, rep = input ? buildReport(input, options) : null, ask = reading ? null : parseWhen(question, today),
    // Hỏi về các vận nói chung thì không thu hẹp vào vài tuần tới.
    when = ask?.label.startsWith('từ hôm nay') && /(^|\s)(vận|hạn|van|han)(\s|$)/i.test(question) ? null : ask, timing = rep && when ? timingFor(rep, when) : null;
  const src = rep ? [...rep.east.systems, ...rep.west.systems].map((s) => ({ system: s.id, title: s.title, sections: s.sections })) : [];
  if (timing) for (const s of [...timing.east, ...timing.west]) src.push({ system: 'timing', title: s.title, sections: [s] });
  if (reading) src.push({ system: 'reading', title: reading.title, sections: reading.sections });
  const chart = src.length ? chartIndex(src) : null, found = await kb.search(question, { chart, k: 7, ...(reading ? { scope: reading.school } : {}) });
  // Hỏi về một lần gieo: chú giải của chính các dữ kiện vừa gieo luôn đứng đầu.
  if (reading) { const own = [...new Set(reading.sections.flatMap((s) => s.items.flatMap((i) => i.refs)))].filter((r) => kb.nodes.has(r)).slice(0, 12).map((r) => ({ ...kb.nodes.get(r), facts: chart.get(r) || [], score: 1, linked: true })), ids = new Set(own.map((n) => n.id)); found[reading.school] = [...own, ...found[reading.school].filter((n) => !ids.has(n.id)).slice(0, 4)]; }
  // Hỏi về thời gian mà không nêu thuật ngữ nào: thêm chú giải của chính các dữ kiện trong kỳ đó.
  const extra = (list, sections) => { const seen = new Set(list.map((n) => n.id)); for (const s of sections || []) for (const i of s.items.slice(0, 6)) for (const r of i.refs.slice(0, 2)) if (!seen.has(r) && kb.nodes.has(r) && list.length < 12) { seen.add(r); list.push({ ...kb.nodes.get(r), facts: chart.get(r) || [], score: 0 }); } };
  if (timing) { if (found.schools.includes('east')) extra(found.east, timing.east); if (found.schools.includes('west')) extra(found.west, timing.west); }
  const luan = rep ? interpret(rep, today) : null, picks = luan && !reading && found.schools.includes('east') ? pickLuan(luan, rep, question, when, found, today) : [];
  const have = new Set([...found.east, ...found.west, ...found.both].map((n) => n.id)), luanNodes = [...new Set(picks.flatMap((p) => p.paras.flatMap((x) => x.refs.slice(0, 3))))].filter((r) => !have.has(r) && kb.nodes.has(r)).map((r) => kb.nodes.get(r));
  return { rep, when, timing, found, reading, luan, picks, luanNodes };
}
const quoteText = (n) => (n.id.startsWith('cothu.') && n.quote ? ` Nguyên văn: ${n.quote}${/^https?:/.test(n.source) ? ` Nguồn: ${n.source}` : ''}` : '');
const noteText = (n) => `<chu_giai id="${n.id}" mon="${SYSTEM_VI[n.system]}">${n.title}. ${n.what}${n.reading ? ' Cách đọc: ' + n.reading : ''}${n.note ? ' Lưu ý: ' + n.note : ''}${quoteText(n)}${n.facts?.length ? ' Trong lá số người hỏi: ' + n.facts.filter((f) => !PRIVATE_ITEM.has(f.label)).slice(0, 3).map((f) => `${f.label} = ${f.value}`).join('; ') + '.' : ''}</chu_giai>`;
const pickText = (p) => `<luan_giai phan="${p.title}"${p.lean ? ` muc_nghieng="${p.lean}"` : ''}>\n${p.paras.map((x) => `- ${x.text}${x.why.length ? ` (${x.why.join('; ')})` : ''}${x.refs.slice(0, 3).map((r) => ` [${r}]`).join('')}`).join('\n')}${p.nen.length ? `\nNên cân nhắc: ${p.nen.join('; ')}.` : ''}${p.giu.length ? `\nNên để ý: ${p.giu.join('; ')}.` : ''}\n</luan_giai>`;
export function contextText({ timing, when, found, reading, picks = [] }) {
  const time = (list) => (list || []).map((s) => `[${s.title}]\n${s.items.slice(0, 16).map((i) => `${line(i)} (${i.how})`).join('\n')}`).join('\n'), side = (tag, notes, t) => (notes.length || t ? `<${tag}>\n${t ? `<du_kien_theo_thoi_gian moc="${when.label}">\n${t}\n</du_kien_theo_thoi_gian>\n` : ''}${notes.map(noteText).join('\n')}\n</${tag}>` : '');
  const cast = reading ? `<lan_gieo truong_phai="${reading.school === 'east' ? 'Phương Đông' : 'Phương Tây'}" ten="${reading.title}">\n${reading.sections.map((s) => `[${s.title}] ${s.note}\n${s.items.map((i) => `${line(i)} (${i.how})`).join('\n')}`).join('\n')}\n</lan_gieo>` : '';
  return [cast, picks.map(pickText).join('\n'), side('phuong_dong', found.east, found.schools.includes('east') ? time(timing?.east) : ''), side('phuong_tay', found.west, found.schools.includes('west') ? time(timing?.west) : ''), found.both.length ? `<chung>\n${found.both.map(noteText).join('\n')}\n</chung>` : ''].filter(Boolean).join('\n');
}
export const sourcesOf = ({ found, luanNodes = [] }) => [...found.east, ...found.west, ...found.both, ...luanNodes].map((n) => ({ id: n.id, title: n.title, school: n.school, system: SYSTEM_VI[n.system] }));

/** Trả lời không cần AI: trình bày thẳng dữ kiện và chú giải tìm được. */
const plainLuan = (picks) => picks.map((p) => `**${p.title}**${p.lean ? `, ${p.lean.toLowerCase()}` : ''}\n${p.paras.map((x) => `- ${x.text}${x.refs[0] ? ` [${x.refs[0]}]` : ''}`).join('\n')}${p.nen.length ? `\n- Nên cân nhắc: ${p.nen.join('; ')}.` : ''}${p.giu.length ? `\n- Nên để ý: ${p.giu.join('; ')}.` : ''}`).join('\n\n');
export function plainAnswer({ when, timing, found, reading, picks = [] }) {
  if (reading) { const notes = found[reading.school].filter((n) => n.linked && n.type !== 'method' && n.facts.some((f) => f.system === 'reading')).slice(0, 10); return `### ${reading.school === 'east' ? 'Phương Đông' : 'Phương Tây'}\n${reading.title}\n${reading.sections[0].items.map((i) => `- **${i.label}**: ${i.value}`).join('\n')}\n\nChú giải\n${notes.map((n) => `- **${n.title}**: ${n.what}${n.reading ? ' ' + n.reading : ''}${quoteText(n)} [${n.id}]`).join('\n')}`; }
  const block = (name, notes, t, luan = []) => { if (luan.length) return `### ${name}\n${plainLuan(luan)}${notes.some((n) => n.linked) ? `\n\nChú giải liên quan\n${notes.filter((n) => n.linked).slice(0, 3).map((n) => `- **${n.title}**: ${n.what}${quoteText(n)} [${n.id}]`).join('\n')}` : ''}`; if (!notes.length && !t) return ''; const facts = (t || []).map((s) => `${s.title.replace(/ tại ngày .*| \d+ ngày từ .*/, '')}\n${s.items.slice(0, 5).map((i) => `- **${i.label}**: ${i.value}`).join('\n')}`); return `### ${name}\n${facts.length ? `Dữ kiện của ${when.label}\n\n${facts.join('\n\n')}\n\nChú giải\n` : ''}${notes.filter((n) => !n.score || n.score >= 0.4 * (notes[0].score || 1)).slice(0, 5).map((n) => `- **${n.title}**: ${n.what}${n.reading ? ' ' + n.reading : ''}${n.facts?.length ? ` _Trong lá số của bạn: ${n.facts.slice(0, 2).map((f) => `${f.label}, ${f.value}`).join('; ')}._` : ''}${quoteText(n)} [${n.id}]`).join('\n')}`; };
  const parts = [found.both.some((n) => n.linked && n.type !== 'linhvuc') ? found.both.filter((n) => n.linked && n.type !== 'linhvuc').slice(0, 2).map((n) => `**${n.title}**: ${n.what}${quoteText(n)} [${n.id}]`).join('\n\n') : '', block('Phương Đông', found.east, found.schools.includes('east') ? timing?.east : null, picks), block('Phương Tây', picks.length && !timing ? found.west.filter((n) => n.linked || n.facts?.length) : found.west, found.schools.includes('west') ? timing?.west : null)].filter(Boolean);
  return parts.join('\n\n') || 'Tôi chưa tìm thấy chú giải nào phù hợp. Bạn thử hỏi bằng tên một sao, một cung, hoặc một lĩnh vực như công việc, tình cảm.';
}

// Chọn phần luận giải khớp với câu hỏi, để chatbot trả lời đúng chỗ.
import { interpret } from './index.js';
import { interpretDay } from './ngay.js';
import { buildTiming } from '../core/report.js';
import { CUNG_VAN } from './content.js';
import { fold } from '../rag/db.js';

const DOMAIN = { career: 'career', finance: 'finance', love_relationships: 'love', family_home: 'family', health_energy: 'health', change_travel: 'travel' };
const dateOf = (s) => { const [y, m, d] = s.split('-').map(Number); return { y, m, d }; };
export function pickLuan(L, rep, question, when, found, today) {
  const q = ` ${fold(question)} `, has = (...w) => w.some((x) => q.includes(` ${x} `)), out = [], push = (title, x) => x && out.push({ title, lean: x.lean?.text, paras: [...(x.sau || []), ...x.paras], nen: [...(x.nen || []), ...(x.buoc || [])], giu: x.giu || [] });
  const doms = found.both.filter((n) => n.linked && n.id.startsWith('linhvuc.')).map((n) => DOMAIN[n.id.slice(8)]).filter(Boolean); if (has('ban be', 'dong nghiep', 'cong su')) doms.push('friends');
  const dayOf = when?.level === 'day' && interpretDay(rep, dateOf(when.date), buildTiming(rep, when.date, 1))?.east;
  if (dayOf) push(`Ngày ${when.date.split('-').reverse().join('/')} (${dayOf.title})`, { paras: [{ text: dayOf.first, why: [], refs: [] }, ...dayOf.cols.flatMap((c) => c.paras), ...dayOf.noi, ...dayOf.lich], nen: dayOf.nen, giu: dayOf.giu, lean: null });
  else if (when) { const y = +when.date.slice(0, 4), e = L.years.find((x) => x.year === y) || interpret(rep, today, { from: y, count: 1 }).years.find((x) => x.year === y); if (e) push(`Năm ${y} (${e.pillar}, ${e.age} tuổi âm)`, e); }
  for (const id of [...new Set(doms)].slice(0, 2)) { const d = L.domains.find((x) => x.id === id); push(d?.title, d); }
  for (const p of L.palaces) if (found.east.some((n) => n.id === 'cung.' + p.id && n.linked) && (q.includes(' cung ') || CUNG_VAN[p.id] && q.includes(` ${fold(p.name)} `)) && q.includes(` ${fold(p.name)} `) && out.length < 3) push(`Cung ${p.name}`, { ...p, paras: L.tuvi?.palaces.find((x) => x.id === p.id)?.paras || p.paras });
  if (has('van', 'han', 'van han', 'dai van', 'dai han', 'giai doan', 'sau nay', 'tuong lai', 'nam nao', 'nhung nam')) { const cur = L.decades.find((d) => d.now), nx = L.decades.find((d) => !d.now && !d.past); if (L.overview.length) push('Nhìn chung các vận', { paras: L.overview.slice(-2) }); if (cur) push(`Vận hiện tại, ${cur.from} đến ${cur.to}`, cur); if (nx) push(`Vận kế tiếp, ${nx.from} đến ${nx.to}`, nx); }
  if (has('nen gap', 'nen gan', 'tranh', 'tranh xa', 'nen lam', 'hop mau', 'hop tuoi', 'hop nghe', 'mau gi', 'tuoi nao', 'huong nao', 'ky gi')) push('Nên gần và nên để ý', { paras: [...L.advice.nen, ...L.advice.giu, L.advice.nguoi] });
  if (!out.length && has('luan', 'luan giai', 'tong quan', 'la so', 'tinh cach', 'con nguoi', 'toi la nguoi', 'xem giup', 'the nao', 'ra sao')) { push('Tổng quan', { paras: L.overview }); if (L.letter.length) push('Lời tư vấn', { paras: L.letter.flatMap((x) => x.paras).slice(0, 8) }); push(L.portrait.at(-1).title, L.portrait.at(-1)); }
  return out.slice(0, 5);
}

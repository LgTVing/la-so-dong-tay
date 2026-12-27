// Một lần gieo hoặc rút: từ mô tả ngắn (spec) dựng lại đầy đủ kết quả. Dùng chung cho giao diện và chatbot.
import { InputError } from './report.js';
import { openKieu, PAIRS } from './kieu.js';
import { readTarot } from './tarot.js';
import { lucHao, maiHoaByNumbers, maiHoaByTime } from './kinhdich.js';
import { readLucHao, CHU_DE } from '../luan/luc-hao.js';
import { readKyMon, VIEC } from '../luan/ky-mon.js';
import { jdn, fromJdn, isoDate } from './time.js';

const int = (x, lo, hi, name) => { const n = Number(x); if (!Number.isInteger(n) || n < lo || n > hi) throw new InputError(`${name} không hợp lệ`); return n; };
const day = (d) => { const o = { y: int(d?.y, 1900, 2100, 'Năm'), m: int(d?.m, 1, 12, 'Tháng'), d: int(d?.d, 1, 31, 'Ngày') }; if (isoDate(fromJdn(jdn(o.y, o.m, o.d))) !== isoDate(o)) throw new InputError('Ngày không tồn tại'); return o; };
/** Bài luận viết lại thành dữ kiện, để chatbot và phần chú giải dùng chung một dạng. */
const luanSection = (L) => ({ id: 'lh_luan', title: `Luận quẻ: ${L.topic.name}`, note: `Mức ${L.lean.text.toLowerCase()}. ${L.note}`, items: [{ label: 'Lời kết', value: `${L.head.text} Nên thử: ${L.buoc.map((x) => x.charAt(0).toLowerCase() + x.slice(1)).join('; ')}.`, how: L.head.why.join('. '), refs: L.head.refs }, ...L.sections.map((s) => ({ label: s.title, value: s.paras.map((p) => p.text).join(' '), how: s.paras.flatMap((p) => p.why).join('. '), refs: [...new Set(s.paras.flatMap((p) => p.refs))] }))] });
export function readingOf(spec) {
  switch (spec?.kind) {
    case 'kieu': { const r = openKieu(int(spec.pair, 0, PAIRS - 1, 'Câu Kiều')); return { spec: { kind: 'kieu', pair: r.pair }, school: 'east', title: 'Bói Kiều', sections: [r.section], view: { line: r.line, couplet: r.couplet, before: r.before, after: r.after, scene: r.scene } }; }
    case 'coins': {
      const tosses = (Array.isArray(spec.tosses) ? spec.tosses : []).map((x) => int(x, 6, 9, 'Lần tung')); if (tosses.length !== 6) throw new InputError('Cần đủ sáu lần tung'); const date = day(spec.date), r = lucHao(tosses, date), topic = CHU_DE.some((t) => t.id === spec.topic) ? spec.topic : null, L = topic && readLucHao(r, date, topic), h = (q) => q && { name: q.name_vi, hanzi: q.hanzi, number: q.number, image: q.image, bits: q.bits, ref: q.ref };
      return { spec: { kind: 'coins', tosses, date, ...(topic ? { topic } : {}) }, school: 'east', title: 'Gieo quẻ Kinh Dịch', luan: L, sections: [...(L ? [luanSection(L)] : []), r.reading, r.section], view: { use: L?.use || null, main: h(r.main), changed: h(r.changed), moving: r.moving } };
    }
    case 'time': { const c = { ...day(spec.clock), h: int(spec.clock?.h, 0, 23, 'Giờ'), mi: 0 }, r = maiHoaByTime(c); return { spec: { kind: 'time', clock: c }, school: 'east', title: 'Mai Hoa Dịch Số', sections: [r.section] }; }
    case 'numbers': { const a = int(spec.a, 1, 999999, 'Số thứ nhất'), b = int(spec.b, 1, 999999, 'Số thứ hai'); return { spec: { kind: 'numbers', a, b }, school: 'east', title: 'Mai Hoa Dịch Số', sections: [maiHoaByNumbers(a, b).section] }; }
    case 'kymon': {
      const date = day(spec.date), p = VIEC.find((v) => v.id === spec.purpose); if (!p) throw new InputError('Chọn việc định làm'); const chi = spec.chi == null ? null : int(spec.chi, 0, 11, 'Canh giờ'), K = readKyMon(date, p.id, { chi, now: spec.now || null }), o = K.open, it = (label, x, extra = '') => ({ label, value: extra + x.text, how: x.why.join('. ') || 'Theo bàn của canh giờ', refs: x.refs });
      return { spec: { kind: 'kymon', date, purpose: p.id, chi: o.chi }, school: 'east', title: `Kỳ Môn: ${p.name}`, view: K, sections: [{ id: 'km_gio', title: `Giờ ${o.name}, ngày ${K.date.split('-').reverse().join('/')}`, note: K.note, items: o.paras.map((x, i) => it(['Bàn của giờ này', 'Hướng cho việc này', 'Điểm cần biết', 'Điểm cần biết', 'Điểm cần biết'][i], x)) }, { id: 'km_huong', title: 'Tám hướng', note: '', items: o.cells.map((c) => it(`Hướng ${c.dir}`, c.para, `${c.lean.text}. `)) }] };
    }
    case 'tarot': { let r; try { r = readTarot(spec.spread, spec.draws); } catch (e) { throw new InputError(e.message); } return { spec: { kind: 'tarot', spread: r.spread, draws: r.cards.map(({ id, reversed }) => ({ id, reversed })) }, school: 'west', title: `Tarot: ${r.name}`, sections: [r.section], view: { cards: r.cards } }; }
    default: throw new InputError('Không rõ cách gieo');
  }
}

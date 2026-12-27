// Đọc kho lời luận trong knowledge/luan. Sửa lời ở đó, không cần sửa code.
import fs from 'node:fs';
import { loadJson } from '../core/util.js';

const read = (f) => fs.readFileSync(new URL('../../knowledge/luan/' + f, import.meta.url), 'utf8').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
const sections = (f) => { const out = {}; let cur; for (const l of read(f)) { if (/^# \w+$/.test(l)) { cur = out[l.slice(2)] = {}; continue; } if (l.startsWith('#')) continue; const [k, ...v] = l.split('|'); cur[k] = v; } return out; };
const table = (f) => Object.fromEntries(read(f).map((l) => { const [k, ...v] = l.split('|'); return [k, v]; }));
export const SAO = (() => { const out = {}; let cur; for (const l of read('sao-cung.txt')) { if (l.startsWith('# ')) { cur = out[l.slice(2)] = {}; continue; } const i = l.indexOf(':'); cur[l.slice(0, i)] = l.slice(i + 1).trim(); } for (const [n, x] of Object.entries(out)) for (const k in x) x[k] = x[k].replace(/^Sao(?= (sáng|mờ|không|khuất|kém))/, n).replace(/sao này/gi, n); return out; })();
export const BO = Object.fromEntries(read('bo-sao.txt').map((l) => { const [k, v] = l.split('|'); return [k.split('+').sort().join('+'), v]; }));
export const HOA_CUNG = Object.fromEntries(read('hoa-cung.txt').map((l) => { const [h, c, v] = l.split('|'); return [h + '.' + c, v]; }));
export const PHU = table('phu-tinh.txt');
export const CUNG_VAN = table('cung-van.txt');
export const BT = sections('bat-tu.txt'), NOI = sections('cau-noi.txt'), NGAY = sections('ngay.txt');
/** Tên ngắn của mười hai cung, dùng giữa câu. */
export const CUNG_NGAN = Object.fromEntries(Object.entries(CUNG_VAN).map(([k, v]) => [k, v[2]]));
export const D08B = loadJson('data/08_bazi_tuvi_deep_classical_tables.json');

/** Năm mức nghiêng. Chỉ là cách đọc, không phải điểm của đời người. */
export const LEAN = ['Nên thận trọng', 'Nên giữ nhịp', 'Pha trộn', 'Thuận nhẹ', 'Khá thuận'];
export const leanOf = (v, cuts) => cuts.filter((c) => v >= c).length;
/** Ghép danh sách tự nhiên: a, b và c. */
export const join = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' và ' + l.at(-1));
export const low = (s) => s.charAt(0).toLowerCase() + s.slice(1);
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** Một câu nhận định kèm căn cứ. */
export const say = (text, why = [], refs = []) => ({ text: text.replace(/\s+/g, ' ').replace(/\s+([.,;])/g, '$1').replace(/\.\.+/g, '.').trim(), why: [].concat(why).filter(Boolean), refs: [...new Set([].concat(refs).filter(Boolean))] });

/** Từ khẳng định mạnh hoặc gây sợ. Kiểm thử quét mọi câu luận qua danh sách này. */
export const STRONG = /nhất định|chắc chắn (sẽ|là|bạn)|bắt buộc|tuyệt đối|bạn phải|phải (làm|bỏ|nghỉ|ly|cưới|chia tay|mua|bán)(?! lại)|không được phép|sẽ (bị|mất|chết|ly|phá sản|giàu|thành công|gặp họa)|đại họa|đoản thọ|khắc (vợ|chồng|con)|số (khổ|mệnh đã định)|ung thư|tử vong|tai nạn/i;

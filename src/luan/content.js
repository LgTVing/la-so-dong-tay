// Đọc kho lời luận trong knowledge/luan. Sửa lời ở đó, không cần sửa code.
import fs from 'node:fs';
import { loadJson } from '../core/util.js';

const read = (f) => fs.readFileSync(new URL('../../knowledge/luan/' + f, import.meta.url), 'utf8').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
const sections = (f) => { const out = {}; let cur; for (const l of read(f)) { if (/^# \w+$/.test(l)) { cur = out[l.slice(2)] = {}; continue; } if (l.startsWith('#')) continue; const [k, ...v] = l.split('|'); cur[k] = v; } return out; };
const table = (f) => Object.fromEntries(read(f).filter((l) => !l.startsWith('# ')).map((l) => { const [k, ...v] = l.split('|'); return [k, v]; }));
export const SAO = (() => { const out = {}; let cur; for (const l of read('sao-cung.txt')) { if (l.startsWith('# ')) { cur = out[l.slice(2)] = {}; continue; } const i = l.indexOf(':'); cur[l.slice(0, i)] = l.slice(i + 1).trim(); } for (const [n, x] of Object.entries(out)) for (const k in x) x[k] = x[k].replace(/^Sao(?= (sáng|mờ|không|khuất|kém))/, n).replace(/sao này/gi, n); return out; })();
export const BO = Object.fromEntries(read('bo-sao.txt').map((l) => { const [k, v] = l.split('|'); return [k.split('+').sort().join('+'), v]; }));
export const HOA_CUNG = Object.fromEntries(read('hoa-cung.txt').map((l) => { const [h, c, v] = l.split('|'); return [h + '.' + c, v]; }));
export const PHU = table('phu-tinh.txt');
export const BO_PHU = table('bo-phu-tinh.txt');
export const CUNG_VAN = table('cung-van.txt');
export const BT = sections('bat-tu.txt'), NOI = sections('cau-noi.txt'), NGAY = sections('ngay.txt');
/** Lời tư vấn: từng cung, câu suy luận chung, từng lĩnh vực, Bát Tự. */
export const TV = { cung: sections('tu-van-cung.txt'), chung: sections('tu-van-chung.txt'), lv: sections('tu-van-linh-vuc.txt'), bt: sections('tu-van-bat-tu.txt') }, TAY = sections('tu-van-tay.txt'), DUYEN = sections('duyen.txt');
/** Cách cục: [tên, trong đời thường, mặt cần để ý]. Nhật Chủ theo mùa và thơ Trích Thiên Tủy. Chân dung sao ở Mệnh. Vận đi qua từng cung. */
export const LUC = sections('luc-hao.txt'), KM = sections('ky-mon.txt');
export const CACH = table('cach-cuc.txt'), MUA = sections('nhat-chu-mua.txt'), SAO_MENH = table('sao-menh.txt'), VAN_CUNG = table('van-cung.txt');
Object.assign(TV.bt.than_sat, TV.bt.than_sat_moi); delete TV.bt.than_sat_moi;
/** Lời đối chiếu nhiều cung cho một lĩnh vực: t cùng khỏe, p lẫn lộn, n cùng mỏng. */
export const LIEN_CUNG = TV.lv.lien_cung; delete TV.lv.lien_cung;
/** Mùa sinh theo chi tháng: x, h, t, d. */
export const muaOf = (chi) => 'xhtd'[Math.floor(((chi + 10) % 12) / 3)];
/** Chọn một trong nhiều cách nói, cố định theo lá số nên mở lại vẫn ra đúng câu cũ. */
export const vary = (seed) => (list, salt = '') => { let h = 2166136261; for (const c of seed + '|' + salt) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; return list[(h >>> 0) % list.length]; };
/** Như vary nhưng không lặp lại câu đã dùng trong cùng một bài. Hết câu mới thì trả về null để bỏ qua. */
export const once = (seed) => { const V = vary(seed), used = new Set(); return (list, salt) => { const rest = list.filter((x) => !used.has(x)); if (!rest.length) return null; const x = V(rest, salt); used.add(x); return x; }; };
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

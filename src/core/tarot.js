// Tarot 78 lá, bộ Rider–Waite–Smith (1909, thuộc phạm vi công cộng).
import { item, loadJson } from './util.js';

export const D13 = loadJson('data/13_tarot_78_la.json');
export const CARDS = new Map(D13.cards.map((c) => [c.id, c]));
export const SPREADS = {
  day: { name: 'Lá bài hôm nay', about: 'Một lá cho ngày hôm nay, kèm một việc nhỏ.', positions: ['Hôm nay'] },
  three: { name: 'Ba lá', about: 'Điều đang có, điều cần để ý, hướng có thể đi.', positions: ['Điều đang có', 'Điều cần để ý', 'Hướng có thể đi'] },
  choice: { name: 'Hai lựa chọn', about: 'Mỗi hướng một lá, thêm một lá để cân nhắc.', positions: ['Lựa chọn thứ nhất', 'Lựa chọn thứ hai', 'Điều nên cân nhắc'] },
  bond: { name: 'Mối quan hệ', about: 'Năm lá về hai người và điều ở giữa.', positions: ['Bạn', 'Người ấy', 'Điều gắn hai người', 'Điều đang cản', 'Hướng của mối quan hệ'] },
  celtic: { name: 'Thập tự Celtic', about: 'Mười lá, cho một chuyện nhiều lớp.', positions: ['Hiện tại', 'Điều cản hoặc đi kèm', 'Gốc rễ', 'Quá khứ gần', 'Điều đang hướng tới', 'Sắp tới', 'Bạn trong chuyện này', 'Người và cảnh quanh bạn', 'Hy vọng và nỗi lo', 'Chuyện có thể đi tới đâu'] },
};
/** draws: [{id, reversed}] theo thứ tự vị trí. */
export function readTarot(spread, draws) {
  const s = SPREADS[spread]; if (!s) throw new Error('Không có cách trải này');
  if (!Array.isArray(draws) || draws.length !== s.positions.length || new Set(draws.map((d) => d.id)).size !== draws.length || draws.some((d) => !CARDS.has(d.id))) throw new Error('Số lá hoặc mã lá không đúng');
  const cards = draws.map((d, i) => { const c = CARDS.get(d.id), r = !!d.reversed; return { ...c, reversed: r, position: s.positions[i], meaning: r ? c.reversed : c.upright }; });
  return { spread, name: s.name, cards, section: { id: 'tarot', title: s.name, note: 'Lá ngược không phải điềm xấu. Người ta thường đọc là ý của lá đang chậm, bị chặn hoặc quay vào trong.', items: cards.map((c) => item(c.position, `${c.name_vi} (${c.name_en})${c.reversed ? ', ngược' : ''}: ${c.meaning}`, spread === 'day' ? `Việc nhỏ hôm nay: ${c.action}` : `${c.group}. Việc nhỏ gợi ý: ${c.action}`, ['tarot.' + c.id])) } };
}
/** Xào bằng Fisher–Yates rồi lấy n lá, mỗi lá có một nửa khả năng ngược. */
export function drawCards(n, rnd) { const d = [...CARDS.keys()]; for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d.slice(0, n).map((id) => ({ id, reversed: rnd() < 0.5 })); }

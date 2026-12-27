// Kỳ Môn: bảng cục, trực phù, trực sử so với ví dụ trong cổ thư (phạm vi công cộng).
import test from 'node:test';
import assert from 'node:assert/strict';
import { board, kyMon, hourRange, hourPillar, RING, MON8 } from '../src/core/kymon.js';
import { readKyMon } from '../src/luan/ky-mon.js';
import { CAN, CHI, pillar60 } from '../src/core/util.js';

const G = (s) => { const [c, b] = s.split(' '); return { can: CAN.indexOf(c), chi: CHI.indexOf(b) }; };
test('trực phù và trực sử khớp ví dụ trong sách', () => {
  // [dương?, cục, giờ, sao trực phù, cung trực phù, cửa trực sử, cung trực sử]
  for (const [yang, cuc, h, sao, a, mon, b] of [
    [true, 1, 'Giáp Tý', 'Thiên Bồng', 1, 'Hưu', 1], [true, 1, 'Ất Sửu', 'Thiên Bồng', 9, 'Hưu', 2], [true, 1, 'Bính Dần', 'Thiên Bồng', 8, 'Hưu', 3], [true, 1, 'Bính Tý', 'Thiên Nhuế', 8, 'Tử', 4], [true, 1, 'Quý Dậu', 'Thiên Bồng', 6, 'Hưu', 1], // Kỳ Môn Pháp Khiếu, Độn Giáp Ẩn Công Ca
    [true, 1, 'Tân Tỵ', 'Thiên Nhuế', 4, 'Tử', 9], [true, 2, 'Mậu Dần', 'Thiên Xung', 2, 'Thương', 7], // Thống Tông
    [true, 8, 'Ất Mùi', 'Thiên Nhuế', 7, 'Tử', 3], [true, 9, 'Bính Thìn', 'Thiên Cầm', 7, 'Tử', 7], // Nguyên Linh Kinh
    [false, 9, 'Ất Sửu', 'Thiên Anh', 1, 'Cảnh', 8], [false, 9, 'Bính Dần', 'Thiên Anh', 2, 'Cảnh', 7], [false, 9, 'Quý Dậu', 'Thiên Anh', 4, 'Cảnh', 9], [false, 8, 'Ất Sửu', 'Thiên Nhậm', 9, 'Sinh', 7], // Pháp Khiếu
  ]) { const t = board({ yang, cuc }, G(h)).truc; assert.deepEqual([t.phu, t.phuAt, t.su, t.suAt], [sao, a, mon, b], `${yang ? 'dương' : 'âm'} ${cuc} ${h}`); }
  const c = board({ yang: true, cuc: 2 }, G('Mậu Dần')).cells.find((x) => x.n === 7); assert.equal(c.god, 'Đằng Xà'); assert.equal(c.door, 'Thương'); // Thống Tông: Đằng Xà gặp Thương Môn
});
test('mọi bàn đều đủ tám cửa, tám thần, chín can và quay đều', () => {
  for (const yang of [true, false]) for (let cuc = 1; cuc <= 9; cuc++) for (let i = 0; i < 60; i++) {
    const b = board({ yang, cuc }, { can: i % 10, chi: i % 12 }); for (const k of ['door', 'god', 'star']) assert.equal(new Set(b.cells.map((c) => c[k])).size, 8);
    assert.equal(new Set(b.cells.flatMap((c) => c.thien)).size, 9); assert.equal(b.cells.find((c) => c.god === 'Trực Phù').n, b.truc.phuAt); assert.equal(b.cells.find((c) => c.door === b.truc.su).n, b.truc.suAt);
    if (i % 10 === 0) assert.ok(b.cells.every((c) => c.home && c.doorHome)); // giờ Giáp: sao và cửa ở yên chỗ cũ
  }
  assert.deepEqual(RING.map((n) => MON8[n]), ['Hưu', 'Sinh', 'Thương', 'Đỗ', 'Cảnh', 'Tử', 'Kinh', 'Khai']);
});
test('định cục: đổi theo tiết khí và phù đầu, nêu rõ khi cách đặt nhuận cho cục khác', () => {
  let diff = 0, n = 0; for (let k = 0; k < 1461; k += 1) { const t = new Date(Date.UTC(2024, 0, 1 + k)), r = kyMon({ y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }, 12); n++; if (r.alt) diff++; assert.equal(r.yang, !['Hạ Chí', 'Tiểu Thử', 'Đại Thử', 'Lập Thu', 'Xử Thử', 'Bạch Lộ', 'Thu Phân', 'Hàn Lộ', 'Sương Giáng', 'Lập Đông', 'Tiểu Tuyết', 'Đại Tuyết'].includes(r.term)); assert.equal(['thượng', 'trung', 'hạ'].indexOf(r.yuan), Math.floor(pillar60(r.day) / 5) % 3); }
  assert.ok(diff / n > 0.1 && diff / n < 0.7, String(diff / n));
});
test('định cục khớp các ngày có ghi trong Nguyên Linh Kinh và Thống Tông', async () => {
  const { D09B } = await import('../src/core/util.js'), R = D09B.ky_mon_don_giap.yang_yin_dun_cycle_rules, of = (term, day) => ({ ...R.yang_dun_solar_terms, ...R.yin_dun_solar_terms })[term][Math.floor(pillar60(G(day)) / 5) % 3];
  for (const [term, day, cuc] of [['Mang Chủng', 'Quý Hợi', 9], ['Sương Giáng', 'Giáp Dần', 8], ['Đại Hàn', 'Bính Thân', 3], ['Hàn Lộ', 'Quý Mùi', 6]]) assert.equal(of(term, day), cuc, term + day);
});
test('mười hai canh giờ: Tý từ 23 đến 1 giờ, nối liền nhau, 23 giờ tính sang ngày sau', () => {
  assert.equal(hourRange(0), '23 đến 1 giờ'); assert.equal(hourRange(1), '1 đến 3 giờ'); assert.equal(hourRange(11), '21 đến 23 giờ');
  for (let h = 0; h < 24; h++) { const { chi } = hourPillar({ y: 2026, m: 12, d: 28 }, h).hour, [a, b] = hourRange(chi).match(/\d+/g).map(Number); assert.ok(a < b ? h >= a && h < b : h >= a || h < b, `${h} giờ, canh ${CHI[chi]}`); }
  assert.deepEqual(hourPillar({ y: 2026, m: 12, d: 28 }, 23), hourPillar({ y: 2026, m: 12, d: 29 }, 0)); const r = readKyMon({ y: 2026, m: 12, d: 28 }, 'gap_go', { chi: 0 }); assert.equal(r.open.range, '23 đến 1 giờ'); assert.match(r.open.paras[0].text, /23 giờ đêm 27\/12/);
});

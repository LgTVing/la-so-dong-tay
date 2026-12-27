// Vòng trời ở trang đầu: một vòng hoàng đạo, phương Đông chia 24 tiết khí, phương Tây chia 12 cung.
import { h, svg } from './ui.js';
import { skyBangle, skyKoi } from './decor.js';
const TIET = ['Xuân Phân', 'Thanh Minh', 'Cốc Vũ', 'Lập Hạ', 'Tiểu Mãn', 'Mang Chủng', 'Hạ Chí', 'Tiểu Thử', 'Đại Thử', 'Lập Thu', 'Xử Thử', 'Bạch Lộ', 'Thu Phân', 'Hàn Lộ', 'Sương Giáng', 'Lập Đông', 'Tiểu Tuyết', 'Đại Tuyết', 'Đông Chí', 'Tiểu Hàn', 'Đại Hàn', 'Lập Xuân', 'Vũ Thủy', 'Kinh Trập'];
const CUNG = ['Bạch Dương', 'Kim Ngưu', 'Song Tử', 'Cự Giải', 'Sư Tử', 'Xử Nữ', 'Thiên Bình', 'Bọ Cạp', 'Nhân Mã', 'Ma Kết', 'Bảo Bình', 'Song Ngư'];
const CHI = ['Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mão']; // Thìn bắt đầu ở 15 độ
const mod = (x, n) => ((x % n) + n) % n, rad = Math.PI / 180;
/** Kinh độ Mặt Trời lúc trưa giờ Việt Nam, sai số dưới một phần mười độ. Chỉ dùng để minh họa. */
const sunAt = (y, m, d) => { const n = Date.UTC(y, m - 1, d, 5) / 864e5 - 10957.5, g = (357.528 + 0.9856003 * n) * rad; return mod(280.46 + 0.9856474 * n + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g), 360); };

export function drawSky(box, today) {
  const at = (lon, r) => [300 + r * Math.sin(lon * rad), 300 - r * Math.cos(lon * rad)], ring = svg('g', { class: 'spin' }), circle = (r) => svg('circle', { cx: 300, cy: 300, r }), tick = (lon, a, b) => { const [x1, y1] = at(lon, a), [x2, y2] = at(lon, b); return svg('line', { x1, y1, x2, y2 }); };
  const text = (lon, r, t, cls) => { const [x, y] = at(lon, r), e = svg('text', { x, y, transform: `rotate(${lon} ${x} ${y})`, class: cls, 'data-lon': lon }); e.textContent = t; return e; };
  ring.append(...[288, 234, 180, 128].map(circle)); TIET.forEach((t, i) => ring.append(tick(i * 15, 234, 288), text(i * 15 + 7.5, 261, t, 'k1'))); CUNG.forEach((t, i) => ring.append(tick(i * 30, 180, 234), text(i * 30 + 15, 207, t, 'k2'))); CHI.forEach((t, i) => ring.append(tick(15 + i * 30, 128, 180), text(30 + i * 30, 154, t, 'k3')));
  const g = svg('svg', { viewBox: '-50 -50 700 700', class: 'sky-ring', 'aria-hidden': 'true' }, ring, svg('path', { d: 'M300 10l-7-12h14z', class: 'sun' }), svg('line', { x1: 300, y1: 172, x2: 300, y2: 200, class: 'hand' }), svg('circle', { cx: 300, cy: 206, r: 9, class: 'sun' }));
  const big = h('strong', {}), small = h('span', {}), cap = h('figcaption', { 'aria-live': 'polite' }, small, big); let turn = 0;
  box.replaceChildren(h('figure', { class: 'sky' }, skyBangle(), g, skyKoi(), cap));
  return (date) => {
    const mine = !!date, lon = sunAt(...(date || today)), to = -lon, near = turn + (mod(to - turn + 180, 360) - 180); turn = near; ring.style.transform = `rotate(${near}deg)`;
    const s = Math.floor(lon / 30), t = Math.floor(lon / 15), c = Math.floor(mod(lon - 15, 360) / 30); ring.querySelectorAll('text').forEach((e) => { const half = e.classList.contains('k1') ? 7.5 : 15; e.classList.toggle('on', Math.abs(mod(+e.dataset.lon - lon + 180, 360) - 180) <= half); });
    small.textContent = mine ? 'Mặt Trời ngày bạn sinh' : 'Mặt Trời hôm nay'; big.replaceChildren(`cung ${CUNG[s]}`, h('br'), `tiết ${TIET[t]}`, h('br'), `tháng ${CHI[c]}`);
  };
}

// Xem duyên hai người. Thông tin người kia chỉ giữ trong lúc mở trang, không lưu lại.
import { api, h } from './ui.js';
import { essay, meter, para } from './luan.js';

const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'], two = (x) => String(x).padStart(2, '0'), KINDS = [['tinh', 'Tình cảm'], ['ban', 'Bạn bè, gia đình'], ['viec', 'Làm việc chung']];
let last = null; // người kia, dùng chung cho hai trường phái

export function drawDuyen(box, { input, tuviSchool, school }) {
  const L = last || {}, num = (id, label, ph, max, v) => { const e = h('input', { id, inputmode: 'numeric', maxlength: max, placeholder: ph, autocomplete: 'off', value: v || '' }); e.oninput = () => { e.value = e.value.replace(/\D/g, ''); err.hidden = true; }; return [h('label', {}, label, e), e]; };
  const err = h('p', { class: 'error', role: 'alert', hidden: true }), [ld, d] = num('pd', 'Ngày', '18', 2, L.d), [lm, m] = num('pm', 'Tháng', '4', 2, L.m), [ly, y] = num('py', 'Năm', '1993', 4, L.y);
  const hour = h('select', { id: 'ph' }, h('option', { value: '' }, 'Không nhớ'), Array.from({ length: 24 }, (_, i) => h('option', { value: two(i), selected: L.h === two(i) }, `${two(i)} giờ, canh ${CHI[Math.floor(((i + 1) % 24) / 2)]}`))), min = h('input', { id: 'pi', inputmode: 'numeric', maxlength: 2, placeholder: '00', value: L.mi || '' }), name = h('input', { id: 'pn', maxlength: 30, autocomplete: 'off', placeholder: 'Để trống cũng được', value: L.name || '' });
  const radio = (n, list, cur) => h('div', { class: 'seg' }, list.map(([v, t]) => h('label', {}, h('input', { type: 'radio', name: n, value: v, checked: v === cur }), h('span', {}, t)))), out = h('div', { 'aria-live': 'polite', class: 'duyen-out' }), btn = h('button', { type: 'submit', class: 'primary' }, 'Xem duyên');
  const form = h('form', { class: 'sheet pad duyen-form', novalidate: true }, h('p', { class: 'hint' }, 'Bạn là người thứ nhất, theo lá số đang mở. Nhập người thứ hai ở đây.'),
    h('div', { class: 'two' }, h('fieldset', { class: 'field' }, h('legend', {}, 'Ngày sinh dương lịch'), h('div', { class: 'dmy' }, ld, lm, ly)), h('fieldset', { class: 'field' }, h('legend', {}, 'Giờ sinh'), h('div', { class: 'hm' }, h('label', {}, 'Giờ', hour), h('label', {}, 'Phút', min)))),
    h('div', { class: 'two' }, h('fieldset', { class: 'field' }, h('legend', {}, 'Giới tính'), radio('pg', [['female', 'Nữ'], ['male', 'Nam'], ['', 'Không nêu']], L.g ?? '')), h('fieldset', { class: 'field' }, h('legend', {}, 'Mối quan hệ'), radio('pk', KINDS, L.k || 'tinh'))),
    h('div', { class: 'field' }, h('label', { for: 'pn' }, 'Tên gọi'), name, h('small', {}, 'Thông tin người này không được lưu lại sau khi đóng trang.')), err, h('div', { class: 'acts' }, btn));
  const pick = (n) => form.querySelector(`[name=${n}]:checked`).value, show = (r) => {
    const x = r[school], face = (f) => h('div', { class: 'face' }, h('strong', {}, f.ten), meter({ level: f.level, text: ['Thấp', 'Hơi thấp', 'Vừa', 'Khá cao', 'Cao'][f.level] }), h('p', {}, f.text + '.'));
    out.replaceChildren(...[r.note && h('p', { class: 'missing' }, r.note), x.thieu && h('p', { class: 'missing' }, x.thieu), h('section', { class: 'sheet detail' }, h('header', { class: 'd-head' }, h('h2', {}, x.ten)), h('p', { class: 'first' }, x.loi.text), h('div', { class: 'faces' }, x.mat.map(face)), h('p', { class: 'hint' }, 'Mức của từng mặt so với các cặp ngẫu nhiên, không phải phần trăm hợp nhau.')), h('section', { class: 'sec' }, h('h2', {}, 'Luận chi tiết'), h('div', { class: 'body' }, essay(x.sections))), h('div', { class: 'join' }, para(x.ket))].filter(Boolean));
  };
  const run = async () => {
    const date = new Date(Date.UTC(+y.value, +m.value - 1, +d.value)); if (!(+y.value >= 1900 && +y.value <= 2100 && date.getUTCMonth() === +m.value - 1 && date.getUTCDate() === +d.value)) { err.textContent = d.value || y.value ? 'Ngày này không có trong lịch. Xem lại ngày, tháng và năm.' : 'Nhập ngày sinh của người thứ hai.'; err.hidden = false; d.focus(); return; }
    last = { d: d.value, m: m.value, y: y.value, h: hour.value, mi: min.value, g: pick('pg'), k: pick('pk'), name: name.value.trim() }; const b = { date: `${y.value}-${two(m.value)}-${two(d.value)}` }; if (hour.value) b.time = `${hour.value}:${two(Math.min(59, +min.value || 0))}`; if (last.g) b.gender = last.g;
    btn.disabled = true; btn.textContent = 'Đang xem'; try { show(await api('/api/duyen', { a: input, b, type: last.k, name: last.name, tuviSchool })); } catch (e) { err.textContent = e.message; err.hidden = false; } btn.disabled = false; btn.textContent = 'Xem duyên';
  };
  form.onsubmit = async (e) => { e.preventDefault(); err.hidden = true; await run(); if (out.firstChild) out.scrollIntoView({ block: 'start' }); }; box.append(form, out); if (last) run();
}
export const forgetPartner = () => { last = null; };

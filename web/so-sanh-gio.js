// So sánh vài khung giờ sinh. Danh sách khung và mọi số liệu đều lấy từ máy chủ.
import { api, h, vi } from './ui.js';

const ROWS = [['year', 'Trụ năm'], ['month', 'Trụ tháng'], ['day', 'Trụ ngày'], ['hour', 'Trụ giờ'], ['dayMaster', 'Nhật Chủ'], ['useTop', 'Hành nên gần'], ['lunar', 'Ngày âm'], ['menh', 'Cung Mệnh'], ['menhMains', 'Chính tinh ở Mệnh'], ['cach', 'Cách cục'], ['luckDir', 'Chiều đại vận'], ['firstLuck', 'Vận đầu']];

function show(k, v) {
  const x = ['year', 'month', 'day', 'hour'].includes(k) ? v.pillars[k] : v[k];
  if (x == null) return null;
  if (k === 'lunar') return `${x.day}/${x.month}${x.leap ? ' (nhuận)' : ''}/${x.year}`;
  if (k === 'menhMains') return x.join(', ') + (v.menhEmpty ? ' (mượn cung đối)' : '');
  return k === 'cach' ? x.name : x;
}
const range = (r) => `${r.from}–${r.to}`;

function card(v, diff) {
  const row = (label, text, on) => h('div', { class: on ? 'diff' : null }, h('dt', {}, label), h('dd', {}, text));
  return h('article', { class: 'variant' }, h('h3', {}, v.label), h('p', {}, `Sinh ${range(v.minuteRange)}`), v.solarRange && h('p', {}, `Giờ mặt trời ${range(v.solarRange)}`),
    h('dl', {}, ROWS.map(([k, label]) => { const text = show(k, v); return (text != null || diff.includes(k)) && row(label, text ?? 'không có', diff.includes(k)); }),
      v.luckStartRange && row('Khởi đại vận trong khoảng', vi(`${v.luckStartRange.from} đến ${v.luckStartRange.to}`), false)));
}

export function drawHourCompare(box, { input, tuviSchool, slots }) {
  const picks = slots.map((s) => ({ id: s.id, label: s.label, box: h('input', { type: 'checkbox' }) })), out = h('div', { 'aria-live': 'polite' }), err = h('p', { class: 'error', role: 'alert', hidden: true });
  const run = async () => {
    const hours = picks.filter((p) => p.box.checked).map((p) => p.id); err.hidden = true; out.replaceChildren();
    try {
      const r = await api('/api/compare-hours', { input, hours, tuviSchool });
      out.replaceChildren(...r.notes.map((n) => h('p', {}, n)), h('div', { class: 'variants' }, r.variants.map((v) => card(v, r.diffKeys))));
    } catch (e) { err.textContent = e.message; err.hidden = false; }
  };
  box.append(h('div', { class: 'controls sheet' }, h('fieldset', { class: 'slots' }, h('legend', {}, 'Chọn tối đa 4 khung giờ'), picks.map((p) => h('label', { class: 'check' }, p.box, p.label))), h('button', { type: 'button', class: 'primary', onclick: run }, 'So sánh')), err, out);
}

// Kỳ Môn: chọn việc và ngày, xem giờ nào hướng nào hợp. Không cần ngày sinh.
import { api, h, store, hooks } from './ui.js';
import { icon } from './icons.js';
import { meter, para } from './luan.js';

const MAP = [6, 1, 8, 7, 5, 3, 2, 9, 4]; // phương Bắc ở trên, như bản đồ
const EL = { Ất: 'moc', Bính: 'hoa', Đinh: 'hoa', Mậu: 'tho', Kỷ: 'tho', Canh: 'kim', Tân: 'kim', Nhâm: 'thuy', Quý: 'thuy' };
const can = (l) => l.map((c) => h('b', { class: EL[c] }, c));

export function drawKyMon(box, { purposes, onDay }) {
  const today = hooks.today, kept = store.get('kymon') || {}, sel = h('select', { id: 'kmviec' }, purposes.map((p) => h('option', { value: p.id }, p.name))), date = h('input', { type: 'date', id: 'kmngay', value: today, min: '1900-01-01', max: '2100-12-31' }), out = h('div', { 'aria-live': 'polite', class: 'km-out' });
  if (purposes.some((p) => p.id === kept.purpose)) sel.value = kept.purpose; let seq = 0, first = true;
  const load = async (chi = null, focus = false) => {
    if (!date.value) return; const my = ++seq, [y, m, d] = date.value.split('-').map(Number); store.set('kymon', { purpose: sel.value });
    try { const r = await api('/api/reading', { kind: 'kymon', date: { y, m, d }, purpose: sel.value, ...(chi == null ? {} : { chi }) }); if (my !== seq) return; if (first && r.view.over && date.value === today) { first = false; const t = new Date(today + 'T00:00Z'); t.setUTCDate(t.getUTCDate() + 1); date.value = t.toISOString().slice(0, 10); return load(); } first = false; onDay?.(date.value); show(r); if (focus) out.querySelector(`.km-hours [data-c="${chi}"]`)?.focus({ preventScroll: true }); } catch (e) { if (my === seq) out.replaceChildren(h('p', { class: 'error', role: 'alert' }, e.message)); }
  };
  const show = (r) => {
    const v = r.view, o = v.open, by = Object.fromEntries(o.cells.map((c) => [c.n, c])), read = h('div', { class: 'sheet detail km-read', id: 'km-read', 'aria-live': 'polite' });
    const pick = (n) => { const c = by[n]; board.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.n === n))); read.replaceChildren(h('header', { class: 'd-head' }, h('div', {}, h('h3', {}, `Hướng ${c.dir}, cửa ${c.door}`), h('p', {}, `Cung ${c.quai}. Sao ${c.star}, thần ${c.god}`)), meter(c.lean)), h('div', { class: 'col wide advice' }, para(c.para))); };
    const cell = (n) => { if (n === 5) return h('div', { class: 'km-mid' }, h('strong', {}, `Giờ ${o.pillar}`), h('span', {}, o.range), h('span', {}, o.cuc), h('span', {}, `Trực phù ${o.phu}`), h('span', {}, `Trực sử cửa ${o.su}`)); const c = by[n]; return h('button', { type: 'button', 'data-n': n, class: 'km-cell' + (c.best ? ' best' : ''), 'aria-pressed': 'false', 'aria-controls': 'km-read', onclick: () => pick(n) }, h('span', { class: 'dir' }, c.dir, c.best && h('i', { class: 'tagb' }, 'hợp nhất')), h('strong', {}, c.door), h('span', { class: 'km-w' }, c.god), h('span', { class: 'km-w star' }, c.star), h('span', { class: 'cans', title: 'Can trời trên can đất' }, h('span', {}, can(c.thien)), h('span', { class: 'under' }, can(c.dia))), c.void || c.ma ? h('span', { class: 'mk' }, [c.void && 'Tuần Không', c.ma && 'Thiên Mã'].filter(Boolean).join(', ')) : '', meter(c.lean)); };
    const board = h('div', { class: 'km-board', role: 'group', 'aria-label': 'Tám hướng, phương Bắc ở trên' }, MAP.map(cell));
    out.replaceChildren(
      h('section', { class: 'sec' }, h('h2', {}, `Gợi ý trong ngày ${v.date.split('-').reverse().join('/')}`), v.picks.length ? h('div', { class: 'km-picks' }, v.picks.map((p) => h('button', { type: 'button', class: 'sheet', 'aria-pressed': String(p.chi === o.chi), onclick: () => load(p.chi) }, h('strong', {}, `${p.range}, hướng ${p.dir}`), h('span', {}, p.why), meter(p.lean)))) : h('p', { class: 'missing' }, v.picksText)),
      h('section', { class: 'sec' }, h('h2', {}, 'Mười hai canh giờ'), h('p', { class: 'desc' }, 'Mỗi ô ghi hướng hợp nhất của giờ ấy cho việc bạn chọn. Các chấm so giờ này với mọi giờ khác. Bấm để mở bàn.'), h('div', { class: 'body' }, h('div', { class: 'km-hours', role: 'group', 'aria-label': 'Chọn canh giờ' }, v.hours.map((x) => h('button', { type: 'button', 'data-c': x.chi, class: [x.gone && 'gone', x.night && 'night'].filter(Boolean).join(' ') || null, 'aria-pressed': String(x.chi === o.chi), onclick: () => load(x.chi, true) }, h('b', {}, x.name), h('span', {}, x.range), x.chi === 0 ? h('span', { class: 'eve' }, 'từ đêm hôm trước') : '', h('span', {}, `${x.best.dir}, cửa ${x.best.door}`), meter(x.lean, false), x.off ? h('small', {}, 'can giờ khắc ngày') : x.still ? h('small', {}, 'phục ngâm') : ''))))),
      h('section', { class: 'sec' }, h('h2', {}, `Bàn giờ ${o.name}, ${o.range}`), h('div', { class: 'body km-two' }, h('div', {}, board, h('p', { class: 'legend' }, 'Phương Bắc ở trên. Hàng can phía trên là can trời, hàng dưới là can đất.')), h('div', { class: 'col' }, o.paras.map(para))), read),
      h('p', { class: 'hint' }, v.note), h('div', { class: 'acts' }, h('button', { type: 'button', class: 'plain', onclick: () => hooks.askAbout(r, '') }, 'Hỏi thêm về bàn này')));
    pick(o.cells.find((c) => c.best).n);
  };
  const step = (d) => h('button', { type: 'button', class: 'iconbtn line', 'aria-label': d < 0 ? 'Ngày trước' : 'Ngày sau', onclick: () => { const t = new Date(date.value + 'T00:00Z'); t.setUTCDate(t.getUTCDate() + d); date.value = t.toISOString().slice(0, 10); load(); } }, icon(d < 0 ? 'prev' : 'next'));
  sel.onchange = date.onchange = () => load();
  box.append(h('div', { class: 'controls sheet' }, h('div', { class: 'field' }, h('label', { for: 'kmviec' }, 'Việc định làm'), sel), h('div', { class: 'field' }, h('label', { for: 'kmngay' }, 'Ngày'), h('div', { class: 'stepper' }, step(-1), date, step(1)))), out); load();
}

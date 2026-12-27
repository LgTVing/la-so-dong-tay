// Tab Luận giải: tổng quan, dòng vận, từng năm, lĩnh vực, mười hai cung, mạch nối.
import { api, h, hooks } from './ui.js';
import { icon } from './icons.js';

const why = (p) => (p.why.length || p.refs.length ? h('button', { type: 'button', class: 'why', title: 'Vì sao đọc như vậy', 'aria-label': `Vì sao: ${p.text.slice(0, 60)}`, onclick: () => hooks.openNotes({ label: 'Vì sao đọc như vậy', value: p.text, how: p.why.join('. '), refs: p.refs }) }, icon('info', 16)) : '');
export const para = (p) => { const i = p.text.lastIndexOf(' '); return h('p', {}, p.text.slice(0, i + 1), h('span', { class: 'nb' }, p.text.slice(i + 1), why(p))); };
const LV = ['Nên thận trọng', 'Nên giữ nhịp', 'Pha trộn', 'Thuận nhẹ', 'Khá thuận'];
/** Mức nghiêng: năm nấc, luôn kèm chữ nên không phụ thuộc vào màu. */
export const meter = (l, words = true) => l && h('span', { class: 'meter l' + l.level }, h('span', { class: 'pips', 'aria-hidden': 'true' }, LV.map((_, i) => h('i', { class: i <= l.level ? 'on' : null }))), h('span', { class: words ? null : 'sr' }, l.text));
const seal = (t = 'Nay') => h('span', { class: 'seal' }, t);

const steps = (l) => l?.length && h('div', { class: 'steps' }, h('h4', {}, 'Ba việc nên thử'), h('ol', {}, l.map((x) => h('li', {}, x))));
/** Các khối lời tư vấn hiện thẳng trong trang: tiêu đề, các đoạn, các bước. */
export const essay = (blocks, cls = '') => h('div', { class: `essay ${cls}`.trim() }, (blocks || []).map((b) => h('article', { id: b.id || null }, h('h3', {}, b.title, b.level != null && meter({ level: b.level, text: LV[b.level] })), b.tag && h('p', { class: 'tagline' }, b.tag), b.paras.map(para), steps(b.buoc), b.hoi && h('p', { class: 'ask' }, b.hoi), b.extra)));
/** Mười hai cung Tử Vi, đọc liền một mạch bên dưới bàn lá số. */
export const palaceEssays = (t) => essay(t.palaces.map((p) => ({ id: 'cung-' + p.id, title: 'Cung ' + p.name, level: p.level, tag: p.form && `Dạng ${p.form}`, paras: p.paras, hoi: p.hoi, extra: h('button', { type: 'button', class: 'link', onclick: () => document.querySelector('.tuvi-sheet')?.scrollIntoView({ block: 'start' }) }, 'Về bàn lá số') })), 'framed');

/** Đoạn này thuộc Tử Vi, Bát Tự, hay là câu nối hai môn. */
const kind = (p) => { if (/^(Hai môn|Bát Tự (nghiêng|và Tử Vi)|Tử Vi nghiêng|Gợi ý|Trong những năm)/.test(p.text)) return 'noi'; return /^(tv|cung|sao|hoa|tvcach)\./.test(p.refs[0] || '') ? 'tv' : 'bt'; };
function body(x) {
  const g = { tv: [], bt: [], noi: [] }; x.paras.forEach((p) => g[kind(p)].push(p)); const col = (t, l, ps) => ps.length && h('div', { class: 'col' }, h('h4', {}, t, meter(l)), ps.map(para)), both = g.tv.length && g.bt.length;
  const tips = (t, l) => l?.length && h('div', {}, h('h4', {}, t), h('ul', {}, l.map((s) => h('li', {}, s.charAt(0).toUpperCase() + s.slice(1)))));
  return [both ? h('div', { class: 'split' }, col('Tử Vi', x.parts?.tuvi, g.tv), col('Bát Tự', x.parts?.bazi, g.bt)) : h('div', { class: 'col wide' }, [...g.tv, ...g.bt].map(para)), g.noi.length ? h('div', { class: 'join' }, both && h('h4', {}, 'Đặt cạnh nhau'), g.noi.map(para)) : '', x.nen?.length || x.giu?.length ? h('div', { class: 'tips' }, tips('Nên cân nhắc', x.nen), tips('Nên để ý', x.giu)) : ''];
}
const detail = (title, sub, x, now) => [h('header', { class: 'd-head' }, h('div', {}, h('h3', {}, title, now && seal()), sub && h('p', {}, sub)), meter(x.lean)), x.sau?.length ? h('div', { class: 'col wide advice' }, x.sau.map(para)) : '', steps(x.buoc), x.sau?.length ? h('h4', { class: 'base-head' }, 'Căn cứ trong lá số') : '', body(x)];
const sec = (id, t, note, ...kids) => h('section', { class: 'sec', id }, h('h2', {}, t), note && h('p', { class: 'desc' }, note), h('div', { class: 'body' }, kids));

/** Dòng vận: mỗi cột là mười năm, cao thấp theo mức nghiêng. */
function lifeChart(ds) {
  const out = h('div', { class: 'sheet detail', id: 'van-out', 'aria-live': 'polite' }), show = (i) => { const d = ds[i]; out.replaceChildren(...detail(`${d.from} đến ${d.to}`, `${d.title}, ${d.age}`, d, d.now).flat().filter(Boolean)); cols.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); };
  const cols = h('div', { class: 'lcols', role: 'group', 'aria-label': 'Chọn một vận' }, ds.map((d, i) => h('button', { type: 'button', class: [d.now && 'now', d.past && 'past'].filter(Boolean).join(' '), 'aria-controls': 'van-out', 'aria-label': `${d.from} đến ${d.to}, ${d.title}, ${d.lean.text}${d.now ? ', hiện tại' : ''}`, onclick: () => show(i) }, h('span', { class: 'track' }, h('span', { class: 'col-bar', style: `height:${(d.lean.level + 1) * 20}%` }, d.now && seal())), h('b', {}, d.from), h('span', { class: 'ct' }, d.title.replace(/^(Cung|Vận) /, '')))));
  const root = h('div', { class: 'life sheet' }, h('div', { class: 'y', 'aria-hidden': 'true' }, [...LV].reverse().map((t) => h('span', {}, t))), h('div', { class: 'scroll' }, cols)); const n = ds.findIndex((d) => d.now); show(Math.max(0, n)); queueMicrotask(() => { const b = cols.children[Math.max(0, n)], s = b.closest('.scroll'); if (s) s.scrollLeft = b.offsetLeft - 60; });
  return [root, out];
}
function summary(L) {
  const s = [...L.palaces].sort((a, b) => b.v - a.v), names = (l) => l.map((p) => p.name).join(', '), cur = L.decades.find((d) => d.now), row = (k, v) => v && h('div', {}, h('dt', {}, k), h('dd', {}, v));
  return h('dl', { class: 'facts' }, cur && row('Vận hiện tại', [`${cur.from} đến ${cur.to}`, meter(cur.lean)]), s.length ? row('Cung được nâng đỡ', names(s.slice(0, 3))) : '', s.length ? row('Cung cần chăm hơn', names(s.slice(-2))) : '', L.highlights.good.length ? row('Năm nghiêng thuận', L.highlights.good.join(', ')) : '', L.highlights.slow.length ? row('Năm nên giữ nhịp', L.highlights.slow.join(', ')) : '');
}
/** Bài giải nghĩa một ngày, dùng cho Xem theo ngày ở cả hai trường phái. */
export function drawDay(x, date) {
  const tips = (t, l) => l.length && h('div', {}, h('h4', {}, t), h('ul', {}, l.map((s) => h('li', {}, s.charAt(0).toUpperCase() + s.slice(1)))));
  return h('section', { class: 'sheet detail day-read' }, h('header', { class: 'd-head' }, h('div', {}, h('h2', {}, `Ngày ${date.split('-').reverse().join('/')}`, date === hooks.today && seal('Nay')), h('p', {}, `${x.title}. ${x.sub}.`))), h('p', { class: 'first' }, x.first),
    h('div', { class: x.cols.length > 1 ? 'split' : 'col wide' }, x.cols.map((c) => h('div', { class: 'col' }, h('h3', {}, c.title, meter(c.lean)), c.paras.map(para)))), x.noi.length ? h('div', { class: 'join' }, h('h3', {}, 'Đặt cạnh nhau'), x.noi.map(para)) : '', x.lich.length ? h('div', { class: 'col wide apart' }, h('h3', {}, 'Theo lịch chung, giống nhau cho mọi người'), x.lich.map(para)) : '', h('div', { class: 'tips' }, tips('Nên cân nhắc', x.nen), tips('Nên để ý', x.giu)));
}
export async function drawLuan(box, { input, tuviSchool, today }) {
  const wait = h('div', { class: 'skeleton', role: 'status', 'aria-label': 'Đang đọc lá số' }, h('i'), h('i'), h('i')); box.append(wait); let L; try { L = await api('/api/luan', { input, tuviSchool }); } catch (e) { return wait.replaceWith(h('p', { class: 'error', role: 'alert' }, e.message)); }
  if (!wait.isConnected) return; wait.remove(); const Y0 = +today.slice(0, 4), yearBox = h('div', { class: 'sheet detail', id: 'nam-out', 'aria-live': 'polite' });
  const showYear = (y) => { yearBox.replaceChildren(...detail(`Năm ${y.year}, ${y.pillar}`, `${y.age} tuổi âm. Chuyện nổi lên: ${y.theme}.${y.past ? ' Năm đã qua, bạn có thể tự đối chiếu.' : ''}`, y, y.now).flat().filter(Boolean)); strip.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.y === y.year))); };
  const strip = h('div', { class: 'strip', role: 'group', 'aria-label': 'Chọn năm' }, L.years.map((y) => h('button', { type: 'button', 'data-y': y.year, class: y.past ? 'past' : null, 'aria-pressed': 'false', 'aria-controls': 'nam-out', onclick: () => showYear(y) }, h('b', {}, y.year, y.now && seal()), h('span', { class: 'cc' }, y.pillar), meter(y.lean))));
  const any = h('input', { type: 'number', id: 'lyear', inputmode: 'numeric', min: +input.date.slice(0, 4) + 1, max: 2100, placeholder: String(Y0 + 11) }), err = h('p', { class: 'error', role: 'alert', hidden: true });
  const other = h('form', { class: 'other', onsubmit: async (e) => { e.preventDefault(); err.hidden = true; if (!any.value) return any.focus(); try { const r = await api('/api/luan', { input, tuviSchool, year: +any.value }); if (!r.years.length) throw new Error(`Chọn năm từ ${any.min} đến 2100.`); showYear(r.years[0]); } catch (x) { err.textContent = x.message; err.hidden = false; } } }, h('label', { for: 'lyear' }, 'Xem năm khác'), any, h('button', { type: 'submit', class: 'plain' }, 'Xem'));
  const links = [...L.links.tuvi, ...L.links.bazi], [first, ...rest] = L.overview, last = L.portrait.at(-1), two = L.portrait.length > 1 ? L.portrait.slice(0, -1) : L.portrait;
  const parts = [
    L.letter?.length ? sec('l-thu', 'Lời tư vấn', 'Đọc liền một mạch như một buổi ngồi nói chuyện. Các phần sau đi vào từng chuyện cụ thể.', essay(L.letter)) : '',
    L.missing.length ? h('p', { class: 'missing' }, L.missing.join(' ')) : '',
    sec('l-tong', 'Nhìn chung', '', h('div', { class: 'overview' }, h('div', { class: 'col wide' }, h('p', { class: 'first' }, first.text), rest.map(para)), summary(L))),
    L.decades.length ? sec('l-van', 'Các vận trong đời', 'Mỗi cột là mười năm. Cột cao là quãng thuận hơn, so với các quãng khác của bạn và mặt bằng chung.', lifeChart(L.decades)) : '',
    sec('l-nam', 'Từng năm', 'Hai năm đã qua để bạn đối chiếu, các năm sau để tham khảo.', strip, yearBox, other, err),
    sec('l-linhvuc', 'Theo lĩnh vực', 'Mỗi lĩnh vực đặt sức bên trong của bạn (Bát Tự) cạnh hoàn cảnh bên ngoài (Tử Vi).', h('div', { class: 'stack' }, L.domains.map((d) => h('div', { class: 'sheet detail' }, detail(d.title, '', d).flat().filter(Boolean))))),
    sec('l-nguoi', 'Con người trong lá số', '', h('div', { class: 'split plainsplit' }, two.map((p) => h('div', { class: 'col' }, h('h3', {}, p.title), p.paras.map(para)))), L.portrait.length > 1 ? h('div', { class: 'join' }, h('h3', {}, last.title), last.paras.map(para)) : ''),
    L.tuvi?.axes.length ? sec('l-truc', 'Sáu cặp cung đối nhau', 'Hai cung đối diện luôn ảnh hưởng tới nhau. Bài đọc đủ mười hai cung nằm ở mục Tử Vi.', h('div', { class: 'links' }, L.tuvi.axes.map((x) => h('div', {}, h('h3', {}, x.title), para(x))))) : '',
    links.length ? sec('l-noi', 'Mạch nối', 'Những chỗ các dữ kiện trong lá số ảnh hưởng lẫn nhau.', h('div', { class: 'links' }, links.map((x) => h('div', {}, h('h3', {}, x.title), para(x))))) : '',
    sec('l-nen', 'Nên gần, nên để ý', 'Rút từ hành mà lá số cần thêm hoặc đã nhiều.', h('div', { class: 'split plainsplit' }, h('div', { class: 'col' }, h('h3', {}, 'Nên gần'), [...L.advice.nen, L.advice.nguoi].map(para)), h('div', { class: 'col' }, h('h3', {}, 'Nên để ý'), L.advice.giu.map(para)))),
  ].filter(Boolean);
  const secs = parts.filter((x) => x.id), nav = h('nav', { class: 'jump', 'aria-label': 'Các phần của bài luận' }, h('div', {}, secs.map((s) => h('button', { type: 'button', 'data-to': s.id, onclick: () => s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }) }, s.querySelector('h2').textContent))));
  box.append(nav, ...parts); showYear(L.years.find((x) => x.year === Y0 + 1) || L.years.find((x) => x.now) || L.years[0]);
  // Đánh dấu phần đang đọc
  let tick = false; const mark = () => { tick = false; if (!nav.isConnected) return removeEventListener('scroll', on); const cur = [...secs].reverse().find((s) => s.getBoundingClientRect().top < 160) || secs[0]; nav.querySelectorAll('button').forEach((b) => { const hit = b.dataset.to === cur.id; if (hit && b.getAttribute('aria-current') !== 'true') { const w = nav.firstChild; w.scrollLeft = b.offsetLeft - w.clientWidth / 2 + b.clientWidth / 2; } b.setAttribute('aria-current', String(hit)); }); }, on = () => { if (!tick) { tick = true; requestAnimationFrame(mark); } };
  addEventListener('scroll', on, { passive: true }); mark();
}

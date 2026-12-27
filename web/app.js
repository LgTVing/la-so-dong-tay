import { $, api, h, store, hooks, factButton, rows, section, vi } from './ui.js';
import { drawBoard } from './board.js';
import { drawLuan, drawDay } from './luan.js';
import { drawSky } from './sky.js';
import { icon } from './icons.js';
import { materials, emblem, lion, sword } from './decor.js';
import { drawKieu, drawCoins, drawTarot } from './cast.js';

const PLACES = { 'Hà Nội': [21.03, 105.85], 'TP. Hồ Chí Minh': [10.78, 106.7], 'Đà Nẵng': [16.05, 108.21], 'Hải Phòng': [20.86, 106.68], 'Cần Thơ': [10.04, 105.79], 'Huế': [16.46, 107.59], 'Nha Trang': [12.24, 109.19], 'Quy Nhơn': [13.78, 109.22], 'Vinh': [18.68, 105.69], 'Thanh Hóa': [19.81, 105.78], 'Hà Tĩnh': [18.34, 105.9], 'Đồng Hới': [17.47, 106.62], 'Quảng Ngãi': [15.12, 108.8], 'Tuy Hòa': [13.09, 109.3], 'Pleiku': [13.98, 108.0], 'Buôn Ma Thuột': [12.67, 108.04], 'Đà Lạt': [11.94, 108.44], 'Phan Thiết': [10.93, 108.1], 'Biên Hòa': [10.95, 106.82], 'Vũng Tàu': [10.35, 107.08], 'Mỹ Tho': [10.36, 106.36], 'Rạch Giá': [10.01, 105.08], 'Cà Mau': [9.18, 105.15], 'Nam Định': [20.42, 106.17], 'Thái Nguyên': [21.59, 105.84], 'Hạ Long': [20.95, 107.08], 'Lạng Sơn': [21.85, 106.76], 'Lào Cai': [22.49, 103.97], 'Điện Biên Phủ': [21.39, 103.02] };
let input = null, rep = null, school = 'east', sub = { east: 'luan', west: 'western' }, opts = { purposes: [] }, today = '', history = [], busy = null, tuviSchool = store.get('tuviSchool') || 'vn', reading = null;

// ---------- Trang trí: hai sư tử đá giữ cửa, nhìn từ ngoài vào con đực ở bên phải ----------
materials(); $('.gate').prepend(lion('con')); $('.gate').append(lion('cau')); $('#rack').append(sword());
const blank = (title, text, act) => h('div', { class: 'blank' }, lion('con'), h('div', {}, h('h2', {}, title), h('p', {}, text), h('button', { type: 'button', class: 'primary', onclick: goForm }, act)), lion('cau'));

// ---------- Biểu mẫu ----------
$('#place').append(h('option', { value: '' }, 'Chưa chọn'), ...Object.keys(PLACES).map((p) => h('option', { value: p }, p)), h('option', { value: '*' }, 'Nơi khác, nhập tọa độ'));
$('#place').onchange = () => { $('#custom').hidden = $('#place').value !== '*'; };
const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'], two = (x) => String(x).padStart(2, '0');
$('#bh').append(...Array.from({ length: 24 }, (_, i) => h('option', { value: two(i) }, `${two(i)} giờ, canh ${CHI[Math.floor(((i + 1) % 24) / 2)]}`)));
/** Ngày sinh từ ba ô, trả về [năm, tháng, ngày] khi hợp lệ. */
function birthDate() { const [d, m, y] = ['bd', 'bm', 'by'].map((k) => +$('#' + k).value), t = new Date(Date.UTC(y, m - 1, d)); return y >= 1900 && y <= 2100 && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? [y, m, d] : null; }
function readForm() {
  const v = (id) => $('#' + id).value.trim(), dt = birthDate(), i = { date: dt && `${dt[0]}-${two(dt[1])}-${two(dt[2])}` }, p = v('place'), g = $('[name=gender]:checked').value; if (v('bh')) i.time = `${v('bh')}:${two(Math.min(59, +v('bi') || 0))}`; if (g) i.gender = g; if (v('name')) i.name = v('name');
  if (PLACES[p]) [i.lat, i.lng] = PLACES[p]; if (p === '*') { i.lat = v('lat'); i.lng = v('lng'); if (v('tz')) i.timezone = v('tz'); } i.place = p; return i;
}
function fillForm(i) { const [y, m, d] = (i.date || '--').split('-'), [hh, mi] = (i.time || ':').split(':'); $('#by').value = y; $('#bm').value = m; $('#bd').value = d; $('#bh').value = hh; $('#bi').value = mi; $('#name').value = i.name || ''; $(`[name=gender][value="${i.gender || ''}"]`).checked = true; $('#place').value = i.place || ''; $('#custom').hidden = i.place !== '*'; if (i.place === '*') { $('#lat').value = i.lat ?? ''; $('#lng').value = i.lng ?? ''; $('#tz').value = i.timezone || ''; } sky?.(birthDate()); }
let sky = null; for (const [k, n] of [['bd', 'bm'], ['bm', 'by'], ['by', null]]) $('#' + k).oninput = (e) => { e.target.value = e.target.value.replace(/\D/g, ''); if (n && e.target.value.length === 2) $('#' + n).focus(); $('#formError').hidden = true; sky?.(birthDate()); };
$('#form').onsubmit = async (e) => {
  e.preventDefault(); const i = readForm(), err = $('#formError'), stop = (t, el) => { err.textContent = t; err.hidden = false; $(el).focus(); }; err.hidden = true;
  if (!i.date) return stop($('#bd').value || $('#by').value ? 'Ngày này không có trong lịch. Xem lại ngày, tháng và năm (từ 1900 đến 2100).' : 'Nhập ngày, tháng và năm sinh để lập lá số.', '#bd');
  if (i.place === '*' && (!i.lat || !i.lng || !i.timezone)) return stop('Nơi khác cần đủ vĩ độ, kinh độ và múi giờ.', '#lat');
  const b = $('#submit'); b.disabled = true; b.textContent = 'Đang lập lá số'; try { sub.east = 'luan'; school = 'east'; await open(i); } catch (x) { stop(x.message, '#bd'); } b.disabled = false; b.textContent = 'Lập lá số';
};
async function open(i) {
  const r = await api('/api/chart', { input: i, tuviSchool }); rep = r; input = i; history = []; store.set('birth', i); $('#log').replaceChildren(); greet();
  drawWho(); enter();
}
function drawWho() {
  if (!input) { $('#whoText').replaceChildren(h('p', {}, 'Chưa nhập ngày sinh')); $('#edit').textContent = 'Nhập ngày sinh'; return; }
  const [y, m, d] = input.date.split('-'); $('#whoText').replaceChildren(h('strong', {}, input.name || `${d}/${m}/${y}`), h('p', {}, [input.name && `${d}/${m}/${y}`, input.time, PLACES[input.place] && input.place].filter(Boolean).join(', '))); $('#edit').textContent = 'Sửa thông tin';
}
function enter() { $('#start').hidden = true; $('#app').hidden = false; closeMargin(); draw(); window.scrollTo(0, 0); }
/** Vào app mà không nhập ngày sinh: chỉ dùng được phần gieo và rút. */
function openGuest(sc, id) { rep = null; input = null; history = []; school = sc; sub[sc] = id; $('#log').replaceChildren(); greet(); drawWho(); enter(); }
document.querySelectorAll('[data-guest]').forEach((b) => { b.onclick = () => openGuest(...b.dataset.guest.split('.')); });
const goForm = () => { if (input) fillForm(input); toggleNav(false); $('#app').hidden = true; $('#start').hidden = false; document.title = 'Lá số Đông và Tây'; window.history.replaceState(null, '', location.pathname); window.scrollTo(0, 0); $('#bd').focus(); };
$('#edit').onclick = goForm;

// ---------- Ca đặc biệt ----------
const caseBox = (c) => h('article', { class: 'case' }, h('h3', {}, c.title), h('p', {}, c.reason + '.'), h('dl', { class: 'opts' }, c.options.map((o) => h('div', {}, h('dt', {}, o.label, o.used && h('span', { class: 'tag' }, 'app đang dùng')), h('dd', {}, o.result)))), h('button', { type: 'button', class: 'link', onclick: () => openNotes({ label: c.title, value: '', how: c.reason, refs: [c.ref] }) }, 'Đọc chú giải'));
function drawCases() {
  if (!rep) return $('#cases').replaceChildren(); const BOTH = ['case.mui_gio', 'case.gio_lich_su'], mine = rep.cases.filter((c) => BOTH.includes(c.ref) || (c.ref === 'case.duong_doi') === (school === 'west')), fact = mine.filter((c) => c.kind === 'fact'), sch = mine.filter((c) => c.kind === 'school'), miss = rep.missing.filter((m) => school === 'west' || m.need !== 'Họ tên'), n = mine.length;
  if (!n && !miss.length) return $('#cases').replaceChildren();
  const head = fact[0] ? fact[0].title : n ? `${n} chỗ các phái tính khác nhau với ngày sinh này` : `Còn thiếu ${miss.map((m) => m.need.toLowerCase()).join(', ')}`, more = n + (miss.length ? 1 : 0) - 1;
  $('#cases').replaceChildren(h('details', { class: 'notice' + (fact.length ? ' warn' : '') }, h('summary', {}, icon(fact.length ? 'alert' : 'info'), h('span', {}, head, fact[0] && more > 0 ? ` và ${more} lưu ý khác` : ''), h('span', { class: 'tog' }, icon('down', 16))),
    h('div', { class: 'notice-body' }, fact.map(caseBox), sch.map(caseBox), miss.length ? h('article', { class: 'case' }, h('h3', {}, 'Bổ sung để xem thêm'), h('ul', {}, miss.map((m) => h('li', {}, `${m.need}: mở thêm ${m.unlocks}`))), h('button', { type: 'button', class: 'link', onclick: goForm }, 'Bổ sung thông tin')) : '')));
}

// ---------- Khung hai trường phái ----------
const SUBS = { east: [['luan', 'Luận giải'], ['bazi', 'Bát Tự'], ['tuvi', 'Tử Vi'], ['time', 'Xem theo ngày'], ['days', 'Chọn ngày'], ['kieu', 'Bói Kiều'], ['cast', 'Gieo quẻ']], west: [['western', 'Chiêm tinh'], ['numerology', 'Thần số học'], ['time', 'Xem theo ngày'], ['tarot', 'Tarot']] };
const SCHOOL = { east: 'Phương Đông', west: 'Phương Tây' }, INTRO = {
  luan: 'Bát Tự và Tử Vi được đọc cùng nhau như một người trong nghề. Chọn làm gì vẫn là ở bạn.', bazi: 'Bốn trụ năm, tháng, ngày, giờ và sức của năm hành.', tuvi: 'Mười hai cung và các sao. Bấm một cung để xem tam hợp, đối cung và chú giải.', 'east.time': 'Một ngày bất kỳ đặt vào lá số của bạn: đọc ra sao, dựa vào đâu.', 'west.time': 'Mặt Trăng, hành tinh và nhịp số của một ngày bất kỳ.', days: 'Lọc ngày theo việc định làm và tuổi của bạn, trong 60 ngày.',
  kieu: 'Nghĩ tới một điều, mở Truyện Kiều, gặp câu nào đọc câu ấy.', cast: 'Ba đồng xu, sáu lần tung, thành một trong 64 quẻ.', western: 'Hành tinh, cung hoàng đạo, nhà và góc chiếu lúc bạn sinh.', numerology: 'Các con số rút từ ngày sinh và họ tên.', tarot: 'Dùng hình ảnh trên lá bài để soi lại chuyện của mình.' };
const FREE = { kieu: (b) => drawKieu(b, opts.kieuPairs), cast: drawCoins, tarot: (b) => drawTarot(b, opts.tarot) };
function tabKeys(box) { box.addEventListener('keydown', (e) => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const t = [...box.querySelectorAll('[role=tab]')], i = t.indexOf(document.activeElement); if (i < 0) return; const n = t[(i + (e.key === 'ArrowRight' ? 1 : t.length - 1)) % t.length]; n.focus(); n.click(); }); }
tabKeys($('.margin-tabs'));
const toggleNav = (on) => { $('#nav').classList.toggle('open', on); $('#openNav').setAttribute('aria-expanded', String(on)); scrim(); }, scrim = () => $('#scrim').classList.toggle('on', $('#nav').classList.contains('open') || $('#margin').classList.contains('open'));
const go = (sc, id) => { school = sc; sub[sc] = id; toggleNav(false); draw(); window.scrollTo(0, 0); $('#panel').focus({ preventScroll: true }); };
$('#openNav').append(icon('menu', 22)); $('#openNav').onclick = () => toggleNav(true); $('#scrim').onclick = () => { toggleNav(false); closeMargin(); };
addEventListener('hashchange', () => { const [sc, id] = location.hash.slice(1).split('/'); if (!sc && !$('#app').hidden) return goForm(); if ($('#app').hidden || !SUBS[sc]?.some((x) => x[0] === id) || (sc === school && sub[sc] === id)) return; go(sc, id); });
function draw() {
  const now = sub[school], name = SUBS[school].find((x) => x[0] === now)[1]; $('#app').dataset.school = school; $('#title').textContent = $('#barTitle').textContent = name; document.title = `${name} | Lá số Đông và Tây`; $('#school').textContent = SCHOOL[school]; $('#emblem').replaceChildren(emblem(school, now)); $('#intro').textContent = INTRO[`${school}.${now}`] || INTRO[now]; $('#cases').hidden = !!FREE[now]; drawCases(); if (location.hash !== `#${school}/${now}`) window.history.pushState(null, '', `#${school}/${now}`);
  $('#menu').replaceChildren(...['east', 'west'].map((sc) => h('div', { class: 'menu-group', 'data-school': sc }, h('h2', {}, SCHOOL[sc]), h('ul', {}, SUBS[sc].map(([id, t]) => h('li', {}, h('button', { type: 'button', 'aria-current': sc === school && id === now ? 'page' : null, onclick: () => go(sc, id) }, icon(id), t)))))));
  const box = $('#content'), id = sub[school]; box.replaceChildren(); if (FREE[id]) return FREE[id](box); if (!rep) return box.append(blank('Phần này cần ngày sinh', 'Nhập ngày sinh để lập lá số. Bói Kiều, Gieo quẻ và Tarot thì dùng được ngay.', 'Nhập ngày sinh')); ({ time: drawTime, days: drawDays, luan: (b) => drawLuan(b, { input, tuviSchool, today }) }[id] || drawSystem)(box, id);
}
function drawSystem(box, id) {
  const sys = rep[school].systems.find((s) => s.id === id);
  if (!sys) return box.append(blank('Tử Vi cần giờ sinh', 'Vị trí mười hai cung đổi theo từng canh giờ. Nếu không nhớ giờ, bạn vẫn xem được Bát Tự.', 'Thêm giờ sinh'));
  const visual = { bt_tru: pillars, bt_hanh: bars, };
  if (id === 'western') box.append(section({ title: 'Bản đồ sao', note: rep.draw.wheel.angles ? 'Cung Mọc nằm bên trái.' : 'Chưa có Cung Mọc, vòng tròn bắt đầu từ Bạch Dương.', items: [] }, wheel()));
  for (const s of sys.sections) { if (s.id === 'tv_cung') { box.prepend(h('section', { class: 'sec' }, drawBoard(rep.draw.tuvi, s.items, { input, tuviSchool, onSchool }))); continue; } box.append(section(s, visual[s.id] ? visual[s.id](s) : s.id === 'ts_bieudo' ? h('div', {}, grid9(), h('div', { style: 'height:1rem' }), rows(s.items)) : null)); }
  if (id === 'bazi') box.prepend(section(rep.base));
}
const EL = { Giáp: 'moc', Ất: 'moc', Bính: 'hoa', Đinh: 'hoa', Mậu: 'tho', Kỷ: 'tho', Canh: 'kim', Tân: 'kim', Nhâm: 'thuy', Quý: 'thuy', Tý: 'thuy', Sửu: 'tho', Dần: 'moc', Mão: 'moc', Thìn: 'tho', Tỵ: 'hoa', Ngọ: 'hoa', Mùi: 'tho', Thân: 'kim', Dậu: 'kim', Tuất: 'tho', Hợi: 'thuy' }, HE = { Mộc: 'moc', Hỏa: 'hoa', Thổ: 'tho', Kim: 'kim', Thủy: 'thuy' };
const pillars = (s) => h('div', { class: 'pillars', style: `--n:${s.items.length}` }, rep.draw.pillars.map((p, k) => { const [c, b] = p.pillar.split(' '), me = /ngày/i.test(p.name); return factButton(s.items[k], 'pillar' + (me ? ' me' : ''), h('span', { class: 'nm' }, p.name), h('span', { class: 'gd' }, p.god), h('span', { class: 'hz ' + EL[c], lang: 'zh', 'aria-hidden': 'true' }, p.hanziCan), h('span', { class: 'cc' }, c), h('span', { class: 'hz ' + EL[b], lang: 'zh', 'aria-hidden': 'true' }, p.hanziChi), h('span', { class: 'cc' }, b)); }));
const bars = (s) => { const mx = Math.max(...s.items.map((i) => parseFloat(i.value))); return h('div', { class: 'bars sheet' }, s.items.map((i) => factButton(i, 'bar ' + (HE[i.label.split(' ')[0]] || ''), h('span', { class: 'n' }, i.label), h('span', { class: 't' }, h('i', { style: `width:${(100 * parseFloat(i.value)) / mx}%` })), h('span', { class: 'p' }, i.value)))); };
async function onSchool(v) { tuviSchool = v; store.set('tuviSchool', v); rep = await api('/api/chart', { input, tuviSchool }); draw(); }
function wheel() {
  const N = 'http://www.w3.org/2000/svg', s = (t, a, txt) => { const e = document.createElementNS(N, t); for (const k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; return e; }, w = rep.draw.wheel, asc = w.angles ? w.angles.asc : 0, pt = (lon, r) => { const a = ((180 + lon - asc) * Math.PI) / 180; return [300 + r * Math.cos(a), 300 - r * Math.sin(a)]; };
  const G = { Sun: '☉', Moon: '☽', Mercury: '☿', Venus: '♀', Mars: '♂', Jupiter: '♃', Saturn: '♄', Uranus: '♅', Neptune: '♆', Pluto: '♇', node: '☊' }, Z = '♈♉♊♋♌♍♎♏♐♑♒♓', COL = { trine: '#17604e', sextile: '#17604e', square: '#b5321f', opposition: '#b5321f', conjunction: '#6b7672' };
  const g = s('svg', { viewBox: '0 0 600 600', class: 'wheel', role: 'img', 'aria-label': 'Bản đồ sao, số liệu đầy đủ ở danh sách hành tinh bên dưới' }); for (const r of [285, 240, 130]) g.append(s('circle', { cx: 300, cy: 300, r, fill: r === 285 ? '#fff' : 'none', stroke: '#b9c4bf' }));
  for (let i = 0; i < 12; i++) { const [a, b] = pt(i * 30, 285), [c, d] = pt(i * 30, 240), [x, y] = pt(i * 30 + 15, 262); g.append(s('line', { x1: a, y1: b, x2: c, y2: d, stroke: '#b9c4bf' }), s('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 24, style: 'fill:#34508f' }, Z[i] + '\uFE0E')); }
  if (w.cusps) w.cusps.forEach((c, i) => { const [a, b] = pt(c, 240), [d, e] = pt(c, 130), [x, y] = pt(c + 15, 143); g.append(s('line', { x1: a, y1: b, x2: d, y2: e, stroke: '#dde4e0' }), s('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 12, style: 'fill:#56625e' }, String(i + 1))); });
  const at = Object.fromEntries(w.points.map((p) => [p.id, p.lon])); if (w.angles) { at.asc = w.angles.asc; at.mc = w.angles.mc; for (const k of ['asc', 'mc']) { const [a, b] = pt(at[k], 285), [c, d] = pt(at[k], 130), [x, y] = pt(at[k] + 4, 226); g.append(s('line', { x1: a, y1: b, x2: c, y2: d, stroke: '#1c2422', 'stroke-width': 2 }), s('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 12, 'font-weight': 700 }, k === 'asc' ? 'Mọc' : 'Đỉnh')); } }
  for (const a of w.aspects) { if (a.id === 'conjunction' || a.orb > 6) continue; const [x1, y1] = pt(at[a.a], 130), [x2, y2] = pt(at[a.b], 130); g.append(s('line', { x1, y1, x2, y2, stroke: COL[a.id], 'stroke-width': a.orb < 2 ? 2 : 1, opacity: .75 })); }
  const ps = w.points.map((p) => ({ ...p, show: p.lon })).sort((a, b) => a.lon - b.lon); for (let k = 0; k < 40; k++) ps.forEach((p, i) => { const q = ps[(i + 1) % ps.length], gap = (((q.show - p.show) % 360) + 360) % 360; if (gap < 9 && ps.length > 1) { p.show -= (9 - gap) / 2; q.show += (9 - gap) / 2; } });
  for (const p of ps) { const [x, y] = pt(p.show, 192), [a, b] = pt(p.lon, 240), [c, d] = pt(p.lon, 232); g.append(s('line', { x1: a, y1: b, x2: c, y2: d, stroke: '#1c2422', 'stroke-width': 2 }), s('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 25 }, G[p.id] + '\uFE0E')); }
  return g;
}
const grid9 = () => { const c = rep.draw.grid; return h('div', { class: 'grid9' }, [3, 6, 9, 2, 5, 8, 1, 4, 7].map((n) => h('span', { class: c[n] ? null : 'no', title: c[n] ? `Số ${n} xuất hiện ${c[n]} lần` : `Không có số ${n}` }, c[n] ? String(n).repeat(Math.min(c[n], 5)) : n))); };

// ---------- Theo ngày, chọn ngày ----------
let tDate = '';
async function drawTime(box) {
  const inp = h('input', { type: 'date', id: 'tdate', value: tDate || today, min: '1900-01-01', max: '2100-12-31' }), out = h('div', { 'aria-live': 'polite' }), mine = school;
  const load = async () => { if (!inp.value) return; tDate = inp.value; try { const t = await api('/api/timing', { input, tuviSchool, date: inp.value, days: 30 }); if (school === mine) out.replaceChildren(t.luan ? drawDay(t.luan[mine], t.date) : h('p', { class: 'missing' }, 'Ngày này ở trước ngày bạn sinh nên chỉ có dữ kiện, không có lời giải.'), h('h2', { class: 'facts-head' }, 'Dữ kiện để đối chiếu'), ...t[mine].map((s) => section(s))); } catch (e) { out.replaceChildren(h('p', { class: 'error' }, e.message)); } };
  inp.onchange = load; const step = (d) => h('button', { type: 'button', class: 'iconbtn line', 'aria-label': d < 0 ? 'Ngày trước' : 'Ngày sau', onclick: () => { const t = new Date(inp.value + 'T00:00Z'); t.setUTCDate(t.getUTCDate() + d); inp.value = t.toISOString().slice(0, 10); load(); } }, icon(d < 0 ? 'prev' : 'next'));
  box.append(h('div', { class: 'controls sheet' }, h('div', { class: 'field' }, h('label', { for: 'tdate' }, 'Ngày muốn xem'), h('div', { class: 'stepper' }, step(-1), inp, step(1))), h('button', { type: 'button', class: 'plain', onclick: () => { inp.value = today; load(); } }, 'Hôm nay')), out); await load();
}
function drawDays(box) {
  const from = h('input', { type: 'date', id: 'dfrom', value: today }), pur = h('select', { id: 'dpur' }, h('option', { value: '' }, 'Việc bất kỳ'), opts.purposes.map((p) => h('option', { value: p }, p))), hd = h('input', { type: 'checkbox', checked: true }), cl = h('input', { type: 'checkbox', checked: true }), out = h('div', { 'aria-live': 'polite' });
  const load = async () => { try { const { days } = await api('/api/days', { input, query: { from: from.value, days: 60, purpose: pur.value || undefined, onlyHoangDao: hd.checked, avoidClash: cl.checked } }); out.replaceChildren(h('p', { style: 'margin-bottom:.75rem' }, days.length ? `${days.length} ngày thỏa điều kiện trong 60 ngày. Danh sách theo thứ tự thời gian, không xếp hạng.` : 'Không có ngày nào thỏa cả ba điều kiện. Thử bỏ bớt một điều kiện.'), h('ul', { class: 'days' }, days.map((d) => h('li', {}, h('strong', {}, d.date.split('-').reverse().join('/')), h('span', {}, `${d.pillar}, ${d.lunar}`), h('span', {}, `Trực ${d.truc}, ${d.than}`), h('span', {}, `Giờ Hoàng Đạo: ${d.hours.join(', ')}`), d.relations.length ? h('span', {}, d.relations.join('; ')) : '')))); } catch (e) { out.replaceChildren(h('p', { class: 'error' }, e.message)); } };
  [from, pur, hd, cl].forEach((x) => { x.onchange = load; }); box.append(h('div', { class: 'controls sheet' }, h('div', { class: 'field' }, h('label', { for: 'dfrom' }, 'Từ ngày'), from), h('div', { class: 'field' }, h('label', { for: 'dpur' }, 'Việc định làm'), pur), h('label', { class: 'check' }, hd, 'Chỉ ngày Hoàng Đạo'), h('label', { class: 'check' }, cl, 'Bỏ ngày xung tuổi')), out); load();
}

// ---------- Lề: chú giải ----------
function margin(tab, openIt = true) { for (const t of ['note', 'chat']) { const on = t === tab; $('#mt-' + t).setAttribute('aria-selected', on); $('#mt-' + t).tabIndex = on ? 0 : -1; $(`#${t}Box`).hidden = !on; } if (openIt) { $('#margin').classList.add('open'); $('#app').classList.add('side'); scrim(); } }
function closeMargin() { $('#margin').classList.remove('open'); $('#app').classList.remove('side'); document.querySelectorAll('#content [aria-pressed=true].row, #content [aria-pressed=true].pillar, #content [aria-pressed=true].bar').forEach((x) => x.setAttribute('aria-pressed', 'false')); scrim(); }
document.querySelectorAll('.margin-tabs [role=tab]').forEach((b) => { b.onclick = () => margin(b.dataset.m); });
$('#closeMargin').append(icon('close', 20)); $('#closeMargin').onclick = closeMargin; $('#openChat').append(icon('chat'), 'Hỏi về lá số'); $('#openChat2').append(icon('chat', 22)); $('#openChat').onclick = $('#openChat2').onclick = () => { if (!noteSeq) showIntro(); margin('chat'); $('#q').focus({ preventScroll: true }); }; addEventListener('keydown', (e) => { if (e.key === 'Escape') { toggleNav(false); closeMargin(); } });
const cache = new Map(), node = async (id) => { if (!cache.has(id)) cache.set(id, await api('/api/node/' + encodeURIComponent(id))); return cache.get(id); };
const chip = (n) => h('button', { type: 'button', class: 'chip', onclick: () => openNotes({ refs: [n.id] }) }, `${n.rel ? n.rel + ' ' : ''}${n.title}`);
const noteView = (n, full) => h('article', { class: 'note ' + n.school }, h('h3', {}, n.title), h('p', {}, n.what), n.reading && h('p', {}, h('b', {}, 'Truyền thống đọc: '), n.reading), n.note && h('p', {}, h('b', {}, 'Lưu ý: '), n.note), n.quote && h('blockquote', { lang: 'zh' }, n.quote), h('p', { class: 'src' }, `${n.system}${/^http/.test(n.source) ? '. Nguồn: ' : ''}`, /^https?:/.test(n.source) ? h('a', { href: n.source, target: '_blank', rel: 'noopener' }, 'nguyên văn') : ''), full && n.related.length ? h('div', { class: 'chips' }, n.related.map(chip)) : '');
let noteSeq = 0;
async function openNotes(i) {
  const my = ++noteSeq; margin('note'); const box = $('#noteBox'); try { const ns = await Promise.all((i.refs || []).slice(0, 14).map(node)); if (my !== noteSeq) return; box.replaceChildren(i.label ? h('div', { class: 'fact' }, h('h2', {}, i.label), i.value && h('p', {}, vi(i.value)), i.how && h('p', { class: 'how' }, vi(i.how))) : '', ...ns.map((n) => noteView(n, ns.length < 3))); box.scrollTop = 0; } catch (e) { box.replaceChildren(h('p', { class: 'error' }, e.message)); }
}
async function showIntro() { const [a, b] = await Promise.all([node('app.nguyen_tac'), node('app.hai_truong_phai')]); $('#noteBox').replaceChildren(h('p', { style: 'margin-bottom:1.5rem' }, 'Bấm vào một dữ kiện bất kỳ để xem nó được tính ra sao và truyền thống hiểu nó thế nào.'), noteView(a), noteView(b)); }

// ---------- Lề: hỏi đáp ----------
const EXAMPLES = () => (rep ? ['Luận giúp tôi các vận sắp tới', 'Công việc của tôi năm 2027', 'Tôi nên gần gì, tránh gì?', 'Cung Phu Thê của tôi nói gì?'] : ['Bói Kiều là gì?', 'Hào động là gì?', 'Lá bài ngược có xấu không?']);
function greet() { $('#log').replaceChildren(h('div', { class: 'msg' }, h('p', {}, 'Bạn có thể hỏi về bất kỳ chỗ nào trong lá số. Câu trả lời để riêng Phương Đông và Phương Tây.'), h('div', { class: 'suggests' }, EXAMPLES().map((t) => h('button', { type: 'button', class: 'suggest', onclick: () => { $('#q').value = t; $('#chatForm').requestSubmit(); } }, t))))); }
/** Gắn một lần gieo vào khung hỏi: các câu tiếp theo sẽ nói về đúng kết quả đó. */
function setReading(r) { reading = r; history = []; $('#about').hidden = !r; $('#aboutText').textContent = r ? `Đang hỏi về: ${r.title}` : ''; }
$('#aboutOff').onclick = () => setReading(null);
hooks.openNotes = (i) => openNotes(i);
hooks.askAbout = (r, q) => { setReading(r); margin('chat'); $('#q').value = q.trim() ? `${q.trim()}. Kết quả này gợi điều gì?` : 'Kết quả này gợi điều gì?'; $('#q').focus(); };
/** Markdown tối giản: tiêu đề, danh sách, đậm, nghiêng, mã nguồn. */
function render(text, src) {
  const inline = (s) => s.split(/(\*\*[^*]+\*\*|_[^_\n]+_(?=\s|$|\[|\.)|\[[a-z]+(?:\.[a-z0-9_]+)+\])/g).map((p) => { if (/^\*\*/.test(p)) return h('strong', {}, p.slice(2, -2)); if (/^_.+_$/.test(p)) return h('em', {}, p.slice(1, -1)); const m = /^\[(.+)\]$/.exec(p), n = m && src.find((x) => x.id === m[1]); if (n) return h('button', { type: 'button', class: 'cite', onclick: () => openNotes({ refs: [n.id] }) }, n.title); return m ? '' : p; });
  const out = []; let ul = null; for (const l of text.split('\n')) { const li = /^\s*[-*] (.*)/.exec(l), hd = /^#{1,4} (.*)/.exec(l); if (li) { if (!ul) out.push((ul = h('ul'))); ul.append(h('li', {}, inline(li[1]))); continue; } ul = null; if (hd) out.push(h('h3', { class: /Đông/.test(hd[1]) ? 'east' : /Tây/.test(hd[1]) ? 'west' : null }, hd[1])); else if (l.trim()) out.push(h('p', {}, inline(l))); } return out;
}
const WHY = { off: 'Chế độ tra cứu, không dùng AI.', no_key: 'Chưa có khóa API nên đang dùng chế độ tra cứu.', rate_limit: 'AI đang quá tải nên đang dùng chế độ tra cứu.', unreachable: 'Không kết nối được AI nên đang dùng chế độ tra cứu.' };
$('#useAi').checked = store.get('useAi') === true; $('#useAi').onchange = () => store.set('useAi', $('#useAi').checked);
$('#q').onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#chatForm').requestSubmit(); } };
$('#chatForm').onsubmit = async (e) => {
  e.preventDefault(); if (busy) { busy.abort(); return; } const q = $('#q').value.trim(); if (!q) return; $('#q').value = '';
  const log = $('#log'), box = h('div', { class: 'msg' }, h('p', { class: 'mode' }, 'Đang tìm trong lá số và chú giải...')); log.append(h('div', { class: 'msg me' }, q), box); log.scrollTop = log.scrollHeight; busy = new AbortController(); $('#ask').textContent = 'Dừng'; let src = [], text = '', done = null;
  const paint = () => { const near = log.scrollHeight - log.scrollTop - log.clientHeight < 80; box.replaceChildren(...render(text, src)); if (near) log.scrollTop = log.scrollHeight; };
  try {
    const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ input, tuviSchool, reading: reading?.spec, question: q, history, useAi: $('#useAi').checked }), signal: busy.signal }); if (!r.ok) throw new Error((await r.json()).error);
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = ''; for (;;) { const { done: end, value } = await rd.read(); if (end) break; buf += dec.decode(value, { stream: true }); let k; while ((k = buf.indexOf('\n\n')) >= 0) { const ev = JSON.parse(buf.slice(6, k)); buf = buf.slice(k + 2); if (ev.type === 'meta') src = ev.sources; else if (ev.type === 'text') { text += ev.text; paint(); } else if (ev.type === 'done') { done = ev; text = ev.text; paint(); } else if (ev.type === 'error') throw new Error(ev.message); } }
    if (done?.mode === 'lookup') box.append(h('p', { class: 'mode' }, WHY[done.reason])); if (text) history.push({ role: 'user', content: q }, { role: 'assistant', content: text });
    if (done?.mode === 'lookup') box.scrollIntoView({ block: 'start' });
  } catch (x) { if (x.name === 'AbortError') box.append(h('p', { class: 'mode' }, 'Đã dừng.')); else box.append(h('p', { class: 'error' }, x.message)); }
  busy = null; $('#ask').textContent = 'Hỏi';
};

// ---------- Khởi động ----------
(async () => { try { opts = await api('/api/options'); const t = opts.today; today = `${t.y}-${String(t.m).padStart(2, '0')}-${String(t.d).padStart(2, '0')}`; hooks.today = today; sky = drawSky($('#sky'), [t.y, t.m, t.d]); sky(null); } catch { /* vẫn cho nhập */ } const [hs, hi] = location.hash.slice(1).split('/'); if (SUBS[hs]?.some((x) => x[0] === hi)) { school = hs; sub[hs] = hi; } const saved = store.get('birth'); if (saved) { fillForm(saved); try { await open(saved); } catch { /* giữ biểu mẫu */ } } })();

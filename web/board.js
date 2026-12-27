// Bàn lá số Tử Vi: 12 cung, sao theo hành, sao lưu của năm xem, Tuần Triệt, đường tam hợp.
import { h, svg, api, hooks, calm, $ } from './ui.js';
import { icon } from './icons.js';

const CELL = { 5: [1, 1], 6: [1, 2], 7: [1, 3], 8: [1, 4], 9: [2, 4], 10: [3, 4], 11: [4, 4], 0: [4, 3], 1: [4, 2], 2: [4, 1], 3: [3, 1], 4: [2, 1] };
const HANH = { Kim: 'kim', Mộc: 'moc', Thủy: 'thuy', Hỏa: 'hoa', Thổ: 'tho' }, SHORT = { Miếu: 'M', Vượng: 'V', Đắc: 'Đ', Lợi: 'L', Bình: 'B', 'Bất đắc': 'b', Hãm: 'H' };
const mod = (x, n) => ((x % n) + n) % n;
const star = (s, cls) => h('span', { class: `st ${HANH[s.hanh] || ''} ${cls || ''}` }, s.name + (s.bright ? ` (${SHORT[s.bright]})` : ''), s.hoa && h('b', { class: 'hh ' + s.hoa.slice(4).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() }, ' ' + s.hoa));
/** Điểm trong khung giữa (0..200) sát với cung b, dùng để kẻ đường chiếu. */
const inner = (b) => { const [r, c] = CELL[b], at = (x) => [0, 0, 50, 150, 200][x]; return [at(c), at(r)]; };

export function drawBoard(board, items, { input, onSchool, tuviSchool }) {
  let data = board, picked = null, showLuu = true;
  const wrap = h('div', { class: 'tuvi-sheet' }), grid = h('div', { class: 'board' }), legend = h('p', { class: 'legend' });
  const years = h('input', { type: 'number', id: 'tvYear', min: 1900, max: 2100, value: data.overlay.year, inputmode: 'numeric' }), school = h('select', { id: 'tvSchool' }, Object.entries(data.schools).map(([k, t]) => h('option', { value: k, selected: k === data.school }, t))), luu = h('input', { type: 'checkbox', checked: true }), err = h('p', { class: 'error', role: 'alert', hidden: true });
  const load = async (y) => { try { data = await api('/api/tuvi', { input, tuviSchool, year: y }); years.value = data.overlay.year; err.hidden = true; paint(); } catch (e) { err.textContent = e.message; err.hidden = false; } };
  years.onchange = () => load(+years.value); school.onchange = () => onSchool(school.value); luu.onchange = () => { showLuu = luu.checked; paint(); };
  const step = (d) => h('button', { type: 'button', class: 'iconbtn line', 'aria-label': d < 0 ? 'Năm trước' : 'Năm sau', onclick: () => load(data.overlay.year + d) }, icon(d < 0 ? 'prev' : 'next'));
  const dlg = h('dialog', { class: 'big', 'aria-label': 'Lá số phóng to' }, h('button', { type: 'button', class: 'plain', onclick: () => dlg.close() }, 'Đóng')); dlg.onclose = () => { bar.after(wrap); dlg.remove(); };
  const zoom = () => { document.body.append(dlg); dlg.append(wrap); dlg.showModal(); };
  const print = () => { document.body.classList.add('print-board'); const off = () => { document.body.classList.remove('print-board'); removeEventListener('afterprint', off); }; addEventListener('afterprint', off); window.print(); };
  const bar = h('div', { class: 'controls sheet' }, h('div', { class: 'field' }, h('label', { for: 'tvYear' }, 'Năm xem'), h('div', { class: 'stepper' }, step(-1), years, step(1))), h('div', { class: 'field' }, h('span', { class: 'lab' }, h('label', { for: 'tvSchool' }, 'Phái an sao'), h('button', { type: 'button', class: 'why', title: 'Hai phái khác nhau thế nào', 'aria-label': 'Hai phái khác nhau thế nào', onclick: () => hooks.openNotes({ label: 'Phái an sao', refs: ['tv.phai', 'tv.luu_nien_dai_han', 'tv.sao_luu'] }) }, icon('info', 16))), school), h('label', { class: 'check' }, luu, 'Hiện sao lưu của năm'), h('div', { class: 'acts end' }, h('button', { type: 'button', class: 'plain', onclick: zoom }, icon('zoom'), 'Phóng to'), h('button', { type: 'button', class: 'plain', onclick: print }, icon('print'), 'In')));

  function pick(b) { picked = b; paint(); if (matchMedia('(max-width:760px)').matches) toEssay(); }
  const toEssay = () => { if (dlg.open) dlg.close(); const p = data.palaces.find((x) => x.b === picked), a = document.getElementById('cung-' + p.id); if (!a) return hooks.openNotes(items[data.palaces.indexOf(p)]); a.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); a.classList.add('hit'); setTimeout(() => a.classList.remove('hit'), 2400); };
  function paint() {
    const o = data.overlay, rel = picked == null ? [] : [mod(picked + 4, 12), mod(picked + 8, 12)], opp = picked == null ? null : mod(picked + 6, 12);
    grid.replaceChildren(...data.palaces.map((p, k) => {
      const v = o.palaces[p.b], main = p.stars.filter((s) => s.kind === 'chinh'), rest = p.stars.filter((s) => s.kind !== 'chinh'), ring = [{ name: p.bacSi, ...(p.meta?.bacSi || {}) }, { name: p.thaiTue }].filter((x) => x.name), good = rest.filter((s) => s.nhom !== 'hung'), bad = rest.filter((s) => s.nhom === 'hung'), lg = showLuu ? v.stars.filter((s) => s.nhom !== 'hung') : [], lb = showLuu ? v.stars.filter((s) => s.nhom === 'hung') : [], [r, c] = CELL[p.b];
      const marks = [p.isThan && 'Thân', v.isDaiVan && 'Đại vận', v.isLuuNien && 'Lưu niên', v.isTieuHan && 'Tiểu hạn'].filter(Boolean);
      return h('button', { type: 'button', class: ['pal', picked === p.b && 'on', rel.includes(p.b) && 'tri', opp === p.b && 'opp'].filter(Boolean).join(' '), style: `grid-area:${r}/${c};--o:${k}`, 'aria-pressed': String(picked === p.b), 'aria-label': `Cung ${p.name}, ${p.can} ${p.chi}: ${main.map((s) => s.name).join(', ') || 'vô chính diệu'}`, onclick: () => pick(p.b) },
        h('span', { class: 'h' }, h('span', {}, `${p.can} ${p.chi}`), h('b', {}, p.name.replace(' (Giao Hữu)', '')), h('span', { title: 'Tuổi bắt đầu đại hạn' }, p.daiHan ? p.daiHan[0] : '')),
        h('span', { class: 'main' }, main.length ? main.map((s) => star(s)) : h('span', { class: 'none' }, 'Vô chính diệu')),
        h('span', { class: 'cols' }, h('span', {}, good.map((s) => star(s)), lg.map((s) => star(s, 'luu'))), h('span', {}, bad.map((s) => star(s)), lb.map((s) => star(s, 'luu')))),
        h('span', { class: 'ring' }, ring.map((x) => x.name).join(', ')),
        h('span', { class: 'marks' }, marks.map((m) => h('span', {}, m)), p.tuan && h('span', { class: 'only-small' }, 'Tuần'), p.triet && h('span', { class: 'only-small' }, 'Triệt')),
        h('span', { class: 'f' }, h('span', {}, v.dai || ''), h('span', {}, p.trangSinh || ''), h('span', {}, v.luu)), h('span', { class: 'th' }, `Tháng ${v.month}`));
    }), mid(), ...badges());
    legend.replaceChildren('Độ sáng: M miếu, V vượng, Đ đắc, B bình, H hãm. Màu chữ theo hành: ', ...Object.entries(HANH).flatMap(([n, c], i) => [i ? ', ' : '', h('span', { class: 'st inline ' + c }, n)]), '. Cột trái là cát tinh, cột phải là hung tinh theo cách xếp truyền thống. L. là sao lưu, ĐV. và LN. là vai trò của cung trong đại vận và trong năm.');
  }
  function mid() {
    const i = data.info, o = data.overlay, line = (k, v, x) => h('div', {}, h('dt', {}, k), h('dd', {}, v, x && h('small', {}, x))), g = svg('svg', { viewBox: '0 0 200 200', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
    if (picked != null) { const P = [picked, mod(picked + 4, 12), mod(picked + 8, 12)].map(inner), q = inner(mod(picked + 6, 12)); g.append(svg('path', { d: `M${P[0]}L${P[1]}L${P[2]}Z`, class: 'tri' }), svg('path', { d: `M${P[0]}L${q}`, class: 'opp' })); }
    return h('div', { class: 'mid' }, g, h('h3', {}, 'Lá số Tử Vi'), h('dl', {}, i.pillars.map(([k, v, x]) => line(k, v, x)), line('Tuổi', i.amDuong, i.thuanLy), line('Bản mệnh', i.menh), line('Cục', i.cuc, i.relation), line('Mệnh chủ', i.menhChu), line('Thân chủ', i.thanChu), line('Năm xem', `${o.year} ${o.pillar}`, o.age > 0 ? `${o.age} tuổi mụ` : 'trước khi sinh')), picked != null && h('div', { class: 'mid-act' }, h('button', { type: 'button', class: 'primary small', onclick: toEssay }, `Đọc luận cung ${data.palaces.find((p) => p.b === picked).name.replace(' (Giao Hữu)', '')}`)));
  }
  function badges() { // Tuần, Triệt đặt ở ranh giới hai cung
    const out = []; for (const [key, name] of [['tuan', 'Tuần'], ['triet', 'Triệt']]) { const [a, b] = data.palaces.filter((p) => p[key]).map((p) => CELL[p.b]); const same = data.palaces.filter((p) => p.tuan && p.triet).length === 2; out.push(h('span', { class: 'badge ' + key, style: `left:${((a[1] + b[1]) / 2 - .5) * 25}%;top:${((a[0] + b[0]) / 2 - .5) * 25}%;${same ? `margin-left:${key === 'tuan' ? -30 : 30}px` : ''}` }, name)); } return out;
  }
  wrap.append(grid, legend); paint();
  return h('div', {}, bar, err, wrap);
}
void $;

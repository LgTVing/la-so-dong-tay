// Hàm dùng chung cho giao diện.
export const $ = (s, r = document) => r.querySelector(s);
export const api = async (path, body) => { const r = await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined), j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Máy chủ không trả lời'); return j; };
/** Tạo phần tử, luôn dùng textContent nên không chèn HTML lạ. */
export const h = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v); } e.append(...kids.flat(Infinity).filter((x) => x != null && x !== false)); return e; };
export const svg = (t, a = {}, ...kids) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) e.setAttribute(k, a[k]); e.append(...kids); return e; };
export const store = { get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* chế độ riêng tư */ } } };
/** Số ngẫu nhiên mật mã trong [0, n), không lệch. */
export const randInt = (n) => { const lim = Math.floor(2 ** 32 / n) * n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; };
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wait = (ms) => new Promise((r) => setTimeout(r, calm() ? 0 : ms));
export const hooks = { openNotes: () => {}, askAbout: () => {}, today: '' };
export const factButton = (i, cls, ...kids) => h('button', { type: 'button', class: cls, 'aria-pressed': 'false', onclick: (e) => { document.querySelectorAll('#content [aria-pressed=true]').forEach((x) => x.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); hooks.openNotes(i); } }, ...kids);
/** Khi hiển thị: ngày 2026-12-27 thành 27/12/2026, dấu chấm giữa thành dấu phẩy. */
export const vi = (t) => (typeof t === 'string' ? t.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, '$3/$2/$1').replace(/ · /g, ', ') : t);
export const rows = (items) => (items.length ? h('ul', { class: 'rows' }, items.map((i) => h('li', {}, factButton(i, 'row', h('span', { class: 'k' }, i.label), h('span', { class: 'v' }, vi(i.value)))))) : h('p', { class: 'empty' }, 'Không có dữ kiện nào.'));
export const section = (s, body) => h('section', { class: 'sec' }, h('h2', {}, vi(s.title)), s.note && h('p', { class: 'desc' }, vi(s.note)), h('div', { class: 'body' }, body || rows(s.items)));

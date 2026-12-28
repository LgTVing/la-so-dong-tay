// db/knowledge.db phải khớp buildGraph(). Lệch nghĩa là quên chạy npm run build:kb.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildGraph } from '../src/rag/graph.js';
import { openDb, DB_PATH } from '../src/rag/db.js';
import { KnowledgeBase } from '../src/rag/search.js';
import { STRONG, MUA } from '../src/luan/content.js';
import { CASES, CO_THU, BASE_RANK } from './rag-eval.js';
import { contextText, plainAnswer } from '../src/chat/context.js';

/** Đúng cách src/rag/build.js đổi một nút thành một dòng. */
const asRow = (n) => ({ title: n.title, aliases: JSON.stringify(n.aliases), school: n.school, system: n.system, what: n.what.join(' '), reading: n.read.join(' '), note: n.note.join(' '), quote: n.quote || '', source: n.source });
/** Bảng edges có khóa (src, rel, dst) nên cạnh trùng chỉ còn một. */
const keys = (edges) => new Set(edges.map((e) => JSON.stringify(e)));

function diffGraph(graph, rows, edges) {
  const out = [], db = new Map(rows.map((r) => [r.id, r])), want = keys(graph.edges), have = keys(edges);
  if (rows.length !== graph.nodes.length) out.push(`số nút: DB ${rows.length}, buildGraph ${graph.nodes.length}`);
  if (edges.length !== want.size) out.push(`số cạnh: DB ${edges.length}, buildGraph ${want.size}`);
  for (const n of graph.nodes) {
    const r = db.get(n.id);
    if (!r) { out.push(`${n.id}: thiếu trong DB`); continue; }
    for (const [k, v] of Object.entries(asRow(n))) if (r[k] !== v) out.push(`${n.id}: lệch ${k}`);
  }
  const ids = new Set(graph.nodes.map((n) => n.id));
  for (const id of db.keys()) if (!ids.has(id)) out.push(`${id}: thừa trong DB`);
  for (const e of want) if (!have.has(e)) out.push(`cạnh ${e}: thiếu trong DB`);
  for (const e of have) if (!want.has(e)) out.push(`cạnh ${e}: thừa trong DB`);
  return out;
}

test('knowledge.db khớp buildGraph()', () => {
  const graph = buildGraph();
  assert.equal(graph.problems.dup.length, 0, 'trùng id: ' + graph.problems.dup.join(', '));
  assert.equal(graph.problems.missing.length, 0, 'cạnh trỏ tới nút không có: ' + graph.problems.missing.join(', '));
  assert.ok(fs.existsSync(DB_PATH), 'chưa có db/knowledge.db, chạy npm run build:kb');
  const db = openDb(DB_PATH, true);
  try {
    const rows = db.prepare('SELECT id, title, aliases, school, system, what, reading, note, quote, source FROM nodes').all(), edges = db.prepare('SELECT src, rel, dst FROM edges').all().map((e) => [e.src, e.rel, e.dst]);
    const diff = diffGraph(graph, rows, edges);
    assert.equal(diff.length, 0, `DB lệch ${diff.length} chỗ, chạy npm run build:kb\n${diff.slice(0, 20).join('\n')}`);
  } finally { db.close(); }
});

test('helper so sánh bắt được một nút bị lệch', () => {
  const node = (id) => ({ id, title: id, aliases: ['t'], school: 'dong', system: 'bazi', what: ['a', 'b'], read: ['c'], note: [], source: 's' }),graph = { nodes: [node('x'), node('y')], edges: [['x', 'r', 'y'], ['x', 'r', 'y']] };
  const rows = graph.nodes.map((n) => ({ id: n.id, ...asRow(n) })), edges = [['x', 'r', 'y']];
  assert.deepEqual(diffGraph(graph, rows, edges), []);
  assert.deepEqual(diffGraph(graph, [rows[0], { ...rows[1], what: 'khác' }], edges), ['y: lệch what']);
  assert.deepEqual(diffGraph(graph, [rows[0], { ...rows[1], aliases: '["khác"]' }], edges), ['y: lệch aliases']);
  assert.deepEqual(diffGraph(graph, rows.slice(0, 1), edges), ['số nút: DB 1, buildGraph 2', 'y: thiếu trong DB']);
});

// ----- Cổ thư (T3-1) -----
const coThu = () => buildGraph().nodes.filter((n) => n.id.startsWith('cothu.'));
const BOOKS = { ttt: 'trich_thien_tuy', uhtb: 'uyen_hai_tu_binh', tmth: 'tam_menh_thong_hoi', tvdstt: 'tu_vi_dau_so_toan_thu', mhds: 'mai_hoa_dich_so' };

test('cổ thư: đủ nguyên văn, nguồn, cạnh ghi_trong, dịch ý qua STRONG', () => {
  const { edges } = buildGraph(), list = coThu();
  assert.ok(list.length >= 40 && list.length <= 50, `có ${list.length} đoạn`);
  for (const n of list) {
    const book = BOOKS[n.id.split('.')[1]];
    assert.ok(book, n.id);
    assert.ok(n.quote, n.id + ': thiếu nguyên văn');
    assert.match(n.source, /^https:\/\/zh\.wikisource\.org\/wiki\/\S+$/, n.id);
    assert.equal(n.school, 'east', n.id);
    assert.ok(edges.some(([a, r, b]) => a === n.id && r === 'ghi_trong' && b === 'book.' + book), n.id + ': thiếu cạnh');
    for (const s of [...n.what, ...n.read, ...n.note]) assert.doesNotMatch(s, STRONG, n.id);
  }
  assert.doesNotMatch('Hiểu được lẽ trung hòa thì nắm được cách ngũ hành vận hành.', STRONG);
  assert.match('Người xưa chắc chắn sẽ giàu khi gặp cách này.', STRONG);
});

const CLASSICS = new URL('../data/external/classics/wikisource/', import.meta.url);
test('cổ thư: nguyên văn và alias Hán chép đúng từ file nguồn', { skip: !fs.existsSync(CLASSICS) }, () => {
  const wrong = [];
  for (const n of coThu()) {
    const dir = new URL(`${BOOKS[n.id.split('.')[1]]}/`, CLASSICS), read = (f) => fs.readFileSync(new URL(f, dir), 'utf8');
    // Đuôi URL sau tên sách là tên quyển; URL gốc ứng với 00_index.
    const file = `${decodeURI(n.source).split('/wiki/')[1].split('/')[1] || '00_index'}.wiki.txt`;
    const src = fs.existsSync(new URL(file, dir)) ? read(file) : '';
    for (const s of [n.quote, ...n.aliases.filter((a) => /\p{sc=Han}/u.test(a))]) {
      if (!src.includes(s)) wrong.push(`${n.id}: ${file} không có "${s}"; có ở ${fs.readdirSync(dir).filter((f) => f.endsWith('.wiki.txt') && read(f).includes(s)).join(', ') || 'không file nào'}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('cổ thư: mọi vế Hán văn của nguyên văn khớp kb.link() và alias Việt không chiếm thuật ngữ gốc', () => {
  const kb = new KnowledgeBase(), SKIP = new Set(['昔者', '故曰', '先天', '金', '土']);
  const miss = [];
  for (const n of coThu()) {
    for (const part of n.quote.split(/[，。；？：「」]/).map((s) => s.trim()).filter((s) => s && !SKIP.has(s))) {
      if (!kb.link(part).has(n.id)) miss.push(`${n.id}: thiếu vế "${part}"`);
    }
  }
  assert.deepEqual(miss, []);
  const BOOK_HEAD = /^(trích thiên tủy|uyên hải tử bình|tam mệnh thông hội|tử vi (đẩu số )?toàn thư|(đẩu số |số )?toàn thư về|mai hoa dịch số) /;
  const APPROVED = new Set(['trung hòa', 'nguyệt lệnh đề cương', 'hàn noãn', 'lấy ngày làm chủ', 'nguồn gốc nạp âm', 'mệnh thân hạn']);
  const extra = [];
  for (const n of coThu()) {
    for (const a of n.aliases) {
      if (/\p{sc=Han}/u.test(a) || BOOK_HEAD.test(a)) continue;
      if (!APPROVED.has(a)) extra.push(`${n.id}: "${a}"`);
    }
  }
  assert.deepEqual(extra, []);
});

test('cổ thư: câu hỏi A1–A9 trong 5 hạng đầu, 46 câu cũ không tụt hạng', async () => {
  const kb = new KnowledgeBase();
  for (const [set, limit] of [[CO_THU, () => 5], [CASES, (q) => BASE_RANK[q] || 1]]) for (const [q, want] of set) {
    const i = (await kb.search(q)).all.findIndex((x) => want.includes(x.id));
    assert.ok(i >= 0 && i < limit(q), `${q}: hạng ${i + 1}, cho phép ${limit(q)}`);
  }
});

test('cổ thư: ngữ cảnh chatbot và câu trả lời thẳng có nguyên văn kèm URL nguồn', async () => {
  const found = await new KnowledgeBase().search('nguyên văn Trích Thiên Tủy về trung hòa'), n = found.all.find((x) => x.id === 'cothu.ttt.trung_hoa');
  for (const text of [contextText({ found, when: null, timing: null }), plainAnswer({ found, when: null, timing: null })]) {
    assert.ok(text.includes(`Nguyên văn: ${n.quote} Nguồn: ${n.source}`), text.slice(0, 300));
  }
});

test('cổ thư: hỏi tự nhiên 3 mẫu ("về Y", "nói gì về Y", "câu về Y trong X") thì cả 47 nút nằm trong found.east', async () => {
  const kb = new KnowledgeBase(), book = /^(trích thiên tủy|uyên hải tử bình|tam mệnh thông hội|tử vi (đẩu số )?toàn thư|mai hoa dịch số)( bàn)?( về)? /;
  const NAMES = { ttt: 'Trích Thiên Tủy', uhtb: 'Uyên Hải Tử Bình', tmth: 'Tam Mệnh Thông Hội', tvdstt: 'Tử Vi Đẩu Số Toàn Thư', mhds: 'Mai Hoa Dịch Số' };
  const lost = [];
  for (const n of coThu()) {
    const B = NAMES[n.id.split('.')[1]], topic = n.aliases.find((a) => book.test(a)).replace(book, '');
    for (const q of [`nguyên văn ${B} về ${topic}`, `nguyên văn ${B} nói gì về ${topic}`, `nguyên văn câu về ${topic} trong ${B}`]) {
      if (!(await kb.search(q, { k: 7 })).east.some((x) => x.id === n.id)) lost.push(`${n.id}: ${q}`);
    }
  }
  assert.deepEqual(lost, []);
  for (const q of ['nguyên văn Uyên Hải Tử Bình về trung hòa', 'nguyên văn Uyên Hải Tử Bình nói gì về trung hòa', 'nguyên văn câu về trung hòa trong Uyên Hải Tử Bình']) {
    const ids = (await kb.search(q)).all.map((x) => x.id), ttt = ids.indexOf('cothu.ttt.trung_hoa');
    assert.ok(ids.includes('cothu.uhtb.trung_hoa') && (ttt < 0 || ids.indexOf('cothu.uhtb.trung_hoa') < ttt), `${q}: ${ids.slice(0, 6).join(', ')}`);
  }
  // Ca âm: hỏi sao khác cùng chữ "Thiên" không được khớp nhầm nút Thiên Cơ và vẫn nhận đúng nút sao.
  for (const [star, id] of [['Thiên Lương', 'sao.thien_luong'], ['Thiên Đồng', 'sao.thien_dong']]) {
    const res = await kb.search(`nguyên văn Tử Vi Đẩu Số Toàn Thư về sao ${star}`);
    assert.ok(res.linked.includes(id), `${star}: thiếu ${id} trong ${res.linked.join(', ')}`);
    assert.ok(!res.linked.includes('cothu.tvdstt.thien_co_tinh'), `${star}: khớp nhầm thien_co_tinh`);
  }
});

test('cổ thư: nút cũ không lộ đường dẫn nội bộ trong câu trả lời', async () => {
  const found = await new KnowledgeBase().search('Giáp mộc là gì');
  for (const text of [contextText({ found, when: null, timing: null }), plainAnswer({ found, when: null, timing: null })]) assert.ok(!text.includes('knowledge/'), text.slice(0, 300));
});

test('cổ thư: câu chặn B1–B3', async () => {
  const kb = new KnowledgeBase();
  const west = await kb.search('góc vuông giữa Mặt Trăng và Sao Thổ nghĩa là gì');
  assert.deepEqual(west.schools, ['west']);
  assert.ok(!west.all.some((x) => x.id.startsWith('cothu.')));
  assert.equal((await kb.search('nguyên văn bài thơ Trích Thiên Tủy về Giáp mộc')).all[0].id, 'can.giap');
  const poems = Object.values(MUA.tho).map(([han]) => han.split('，')[0]);
  for (const n of coThu()) assert.ok(!poems.some((p) => n.quote.includes(p)), n.id + ': lặp bài thơ thiên can');
  assert.equal((await kb.search('Nhật Chủ là gì')).all[0].id, 'bt.nhat_chu');
});

test('cổ thư: không được gọi tên thì giảm còn 0,25, gọi đúng tên được 1,5', async () => {
  const kb = new KnowledgeBase();
  const score = async (use) => (await kb.search('trích thiên tủy trung hòa', { use })).all.find((x) => x.id === 'cothu.ttt.trung_hoa').score;
  assert.equal(await score({ keyword: true }), 0.25);
  assert.equal(await score({ keyword: true, entity: true }), 1.5);
});

// db/knowledge.db phải khớp buildGraph(). Lệch nghĩa là quên chạy npm run build:kb.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildGraph } from '../src/rag/graph.js';
import { openDb, DB_PATH } from '../src/rag/db.js';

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

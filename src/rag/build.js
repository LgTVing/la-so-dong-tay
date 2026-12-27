// Dựng lại db/knowledge.db từ knowledge/ và data/. Chạy: npm run build:kb
import fs from 'node:fs';
import { buildGraph, nodeBody, SYSTEM_VI } from './graph.js';
import { embed, MODEL } from './embed.js';
import { openDb, SCHEMA, DB_PATH, fold } from './db.js';

const t0 = Date.now(), { nodes, edges, problems } = buildGraph();
if (problems.dup.length || problems.missing.length) { console.error('Đồ thị lỗi:', problems); process.exit(1); }
console.log(`${nodes.length} nút, ${edges.length} cạnh. Đang nhúng văn bản...`);
const texts = nodes.map((n) => `${SYSTEM_VI[n.system]}. ${n.title}. ${n.aliases.slice(0, 6).join(', ')}. ${nodeBody({ ...n, quote: '' })}`);
const vecs = await embed(texts, 'passage');
const tmp = DB_PATH + '.tmp'; fs.rmSync(tmp, { force: true });
const db = openDb(tmp, false); db.exec(SCHEMA); db.exec('BEGIN');
const N = db.prepare('INSERT INTO nodes VALUES(?,?,?,?,?,?,?,?,?,?,?,?)'), F = db.prepare('INSERT INTO node_fts(rowid,title,aliases,body) VALUES(?,?,?,?)'), V = db.prepare('INSERT INTO node_vec(rid,school,embedding) VALUES(?,?,?)'), E = db.prepare('INSERT OR IGNORE INTO edges VALUES(?,?,?)');
nodes.forEach((n, i) => {
  const rid = i + 1; N.run(rid, n.id, n.id.split('.')[0], n.school, n.system, n.title, JSON.stringify(n.aliases), n.what.join(' '), n.read.join(' '), n.note.join(' '), n.quote || '', n.source);
  F.run(rid, fold(n.title), fold(n.aliases.join(' ')), fold(nodeBody({ ...n, quote: '' }))); V.run(BigInt(rid), n.school, new Uint8Array(vecs[i].buffer, vecs[i].byteOffset, vecs[i].byteLength));
});
for (const e of edges) E.run(...e);
const M = db.prepare('INSERT INTO meta VALUES(?,?)'); M.run('model', MODEL); M.run('nodes', String(nodes.length)); M.run('edges', String(edges.length)); M.run('built_at', new Date().toISOString());
db.exec('COMMIT'); db.close(); fs.rmSync(DB_PATH, { force: true }); fs.renameSync(tmp, DB_PATH);
console.log(`Xong ${DB_PATH}: ${(fs.statSync(DB_PATH).size / 1e6).toFixed(1)} MB, ${((Date.now() - t0) / 1000).toFixed(0)} giây.`);

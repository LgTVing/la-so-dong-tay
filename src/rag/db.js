// Một file SQLite chứa cả ba thứ: đồ thị (nodes, edges), chỉ mục từ khóa (FTS5) và chỉ mục vector (sqlite-vec).
import { DatabaseSync } from 'node:sqlite';
import * as sqliteVec from 'sqlite-vec';
import { ROOT } from '../core/util.js';

export const DB_PATH = ROOT + 'db/knowledge.db';
export function openDb(path = DB_PATH, readOnly = true) { const db = new DatabaseSync(path, { allowExtension: true, readOnly }); sqliteVec.load(db); return db; }
/** Bỏ dấu để tìm được cả khi người dùng gõ không dấu. */
export const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
export const SCHEMA = `
CREATE TABLE meta(key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE nodes(rid INTEGER PRIMARY KEY, id TEXT UNIQUE NOT NULL, type TEXT, school TEXT, system TEXT, title TEXT, aliases TEXT, what TEXT, reading TEXT, note TEXT, quote TEXT, source TEXT);
CREATE TABLE edges(src TEXT NOT NULL, rel TEXT NOT NULL, dst TEXT NOT NULL, PRIMARY KEY(src, rel, dst)) WITHOUT ROWID;
CREATE INDEX edges_dst ON edges(dst);
CREATE VIRTUAL TABLE node_fts USING fts5(title, aliases, body, tokenize='unicode61');
CREATE VIRTUAL TABLE node_vec USING vec0(rid INTEGER PRIMARY KEY, school TEXT partition key, embedding FLOAT[384] distance_metric=cosine);`;

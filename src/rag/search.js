// Mạch truy hồi: nhận diện thuật ngữ → tìm lai (vector + từ khóa) → lan truyền trên đồ thị → xếp hạng riêng từng trường phái.
import { openDb, fold } from './db.js';
import { embed } from './embed.js';
import { REL } from './graph.js';

const VARIANTS = [[/hoả/g, 'hỏa'], [/hoá/g, 'hóa'], [/hoà/g, 'hòa'], [/thuỷ/g, 'thủy'], [/khoẻ/g, 'khỏe'], [/quí/g, 'quý'], [/\btị\b/g, 'tỵ'], [/\bkỉ\b/g, 'kỷ'], [/tỉ kiên/g, 'tỷ kiên'], [/đào hoa/g, 'đào hoa']];
export const canon = (s) => VARIANTS.reduce((x, [a, b]) => x.replace(a, b), s.toLowerCase().normalize('NFC')).replace(/[^\p{L}\p{N}/ ]+/gu, ' ').replace(/\s+/g, ' ').trim();
// Từ đơn vừa là thuật ngữ vừa là từ thường ngày: chỉ dùng làm gợi ý yếu.
const WEAK = new Set('thế ứng hình phá hại gió trời đất lửa nước núi sấm đầm mã lộc tử mộ thai suy bệnh dưỡng khoa quyền kỵ tiền phúc xung hợp nhuận tiết kho hạn cục nhật nguyệt thân mùi bình định chấp thành thu khai bế mãn trừ kiến nguy càn tốn tân đinh canh ly trine square fall node moon sun mars'.split(' '));
const STOP = new Set('là gì của tôi mình em anh chị có không thì và với cho trong nghĩa như nào thế sao được các những một này đó khi về ra ở bị hay hoặc nên phải vì tại bao nhiêu ai xem hỏi'.split(' ').map(fold));

export class KnowledgeBase {
  constructor(path) {
    this.db = openDb(path); this.nodes = new Map(); this.byRid = new Map(); this.adj = new Map(); this.terms = new Map(); this.folded = new Map();
    for (const r of this.db.prepare('SELECT * FROM nodes').all()) { const n = { ...r, aliases: JSON.parse(r.aliases) }; this.nodes.set(n.id, n); this.byRid.set(n.rid, n); this.adj.set(n.id, []); }
    for (const e of this.db.prepare('SELECT * FROM edges').all()) { const w = REL[e.rel][1]; this.adj.get(e.src).push({ id: e.dst, w, rel: e.rel, out: true }); this.adj.get(e.dst).push({ id: e.src, w, rel: e.rel, out: false }); }
    const put = (m, k, id) => { if (k.length > 1) { if (!m.has(k)) m.set(k, new Set()); m.get(k).add(id); } };
    for (const n of this.nodes.values()) for (const t of [n.title, n.title.replace(/\s*\(.*?\)/g, ''), n.title.replace(/^(Quẻ|Trực|Tiết|Sách|Cung|Số|Góc nhìn|Ca đặc biệt:|Khác phái:|Dễ nhầm:)\s+/, ''), ...n.aliases]) { const c = canon(t); if (c) { put(this.terms, c, n.id); put(this.folded, fold(c), n.id); } }
    // Chủ đề của từng đoạn cổ thư theo cuốn sách chứa nó, để câu có tên sách + chủ đề không liền nhau vẫn khớp đúng sách.
    this.bookTopics = new Map();
    const BOOK_HEAD = /^(trích thiên tủy|uyên hải tử bình|tam mệnh thông hội|tử vi (?:đẩu số )?toàn thư|(?:đẩu số |số )?toàn thư|mai hoa dịch số)(?: bàn)?(?: về)?\s+/;
    for (const n of this.nodes.values()) {
      if (!n.id.startsWith('cothu.')) continue;
      const book = this.adj.get(n.id).find((e) => e.out && e.rel === 'ghi_trong' && e.id.startsWith('book.'))?.id;
      if (!book) continue;
      const list = this.bookTopics.get(book) || [], seen = new Set();
      for (const a of n.aliases) {
        const ac = canon(a), m = BOOK_HEAD.exec(ac); if (!m) continue;
        const topic = ac.slice(m[0].length).trim(); if (topic.split(' ').length < 2 || seen.has(topic)) continue;
        seen.add(topic); list.push({ id: n.id, topic, fTopic: fold(topic) });
      }
      this.bookTopics.set(book, list);
    }
    this.qVec = this.db.prepare('SELECT rid, distance FROM node_vec WHERE embedding MATCH ? AND k = ? AND school = ?');
    this.qFts = this.db.prepare('SELECT rowid AS rid FROM node_fts WHERE node_fts MATCH ? ORDER BY bm25(node_fts, 6, 4, 1) LIMIT ?');
  }
  /** Tìm thuật ngữ trong câu, ưu tiên cụm dài nhất. */
  link(q) {
    const c = canon(q), noAccent = fold(c) === c, words = c.split(' '), used = Array(words.length).fill(false), out = new Map();
    for (let n = Math.min(7, words.length); n >= 1; n--) for (let i = 0; i + n <= words.length; i++) {
      if (used.slice(i, i + n).some(Boolean)) continue;
      const t = words.slice(i, i + n).join(' '), ids = this.terms.get(t) || ((noAccent && n > 1) ? this.folded.get(t) : null); if (!ids || ids.size > 12) continue;
      const w = n > 1 ? 1 : WEAK.has(t) || t.length < 3 && !/^\d+$/.test(t) ? 0.35 : 0.8; for (const id of ids) out.set(id, Math.max(out.get(id) || 0, w)); if (n > 1 || w > 0.5) for (let k = i; k < i + n; k++) used[k] = true;
    }
    const padC = ' ' + c + ' ', books = new Set([...out.keys()].filter((id) => this.bookTopics.has(id)));
    if (padC.includes(' tử vi toàn thư ') || (noAccent && padC.includes(' tu vi toan thu '))) books.add('book.tu_vi_dau_so_toan_thu');
    for (const b of books) for (const x of this.bookTopics.get(b)) {
      if (padC.includes(' ' + x.topic + ' ') || (noAccent && padC.includes(' ' + x.fTopic + ' '))) out.set(x.id, Math.max(out.get(x.id) || 0, 1));
    }
    return out;
  }
  keyword(q, limit) {
    const w = [...new Set(fold(canon(q)).split(' '))].filter((x) => x.length > 1 && !STOP.has(x)); if (!w.length) return [];
    const big = fold(canon(q)).split(' '), phrases = big.slice(1).map((x, i) => [big[i], x]).filter(([a, b]) => !STOP.has(a) && !STOP.has(b) && a && b).map((p) => `"${p.join(' ')}"`);
    const rows = this.qFts.all([...phrases, ...w.map((x) => `"${x}"`)].join(' OR '), limit * 3).map((r) => this.byRid.get(r.rid)), c = canon(q);
    // Người dùng gõ có dấu: bỏ kết quả chỉ trùng khi mất dấu (Phá Quân không kéo theo Chính Quan).
    if (fold(c) === c) return rows.slice(0, limit).map((n) => n.id);
    const exact = c.split(' ').filter((x) => x.length > 1 && !STOP.has(fold(x)));
    return rows.filter((n) => { n.words ??= new Set(canon(`${n.title} ${n.aliases.join(' ')} ${n.what} ${n.reading} ${n.note}`).split(' ')); return exact.some((x) => n.words.has(x)); }).slice(0, limit).map((n) => n.id);
  }
  vector(vec, school, k) { return this.qVec.all(new Uint8Array(vec.buffer, vec.byteOffset, vec.byteLength), BigInt(k), school).map((r) => ({ id: this.byRid.get(r.rid).id, distance: r.distance })); }
  /** Personalized PageRank: điểm chảy từ các nút hạt giống qua cạnh có trọng số. */
  spread(seeds, allow, alpha = 0.45, rounds = 12) {
    const total = [...seeds.values()].reduce((a, b) => a + b, 0); if (!total) return new Map();
    let p = new Map([...seeds].map(([k, v]) => [k, v / total])); const s = new Map(p);
    for (let r = 0; r < rounds; r++) { const next = new Map([...s].map(([k, v]) => [k, v * (1 - alpha)])); for (const [id, v] of p) { const es = this.adj.get(id).filter((e) => allow(e.id)), sum = es.reduce((a, e) => a + e.w, 0); if (!sum) continue; for (const e of es) next.set(e.id, (next.get(e.id) || 0) + (alpha * v * e.w) / sum); } p = next; }
    return p;
  }
  /**
   * chart: Map nodeId -> dữ kiện của người dùng. Trả về danh sách tách riêng east, west, both.
   * use: bật tắt từng tầng, dùng cho phép đo.
   */
  async search(q, { chart = null, k = 8, scope = 'auto', use = { entity: true, vector: true, keyword: true, graph: true } } = {}) {
    const linked = use.entity ? this.link(q) : new Map(), strong = [...linked].filter(([, w]) => w >= 0.8).map(([id]) => this.nodes.get(id));
    let schools = ['east', 'west'];
    if (scope !== 'auto') schools = [].concat(scope); else if (strong.length) { const t = new Set(strong.map((n) => n.school)); if (!t.has('both') && t.size === 1) schools = [...t]; }
    const inScope = (id) => { const s = this.nodes.get(id).school; return s === 'both' || schools.includes(s); }, rrf = new Map(), bump = (id, rank, w) => inScope(id) && rrf.set(id, (rrf.get(id) || 0) + w / (20 + rank));
    if (use.vector) { const [v] = await embed([q]); [...schools, 'both'].flatMap((s) => this.vector(v, s, 14)).sort((a, b) => a.distance - b.distance).slice(0, 24).forEach((r, i) => bump(r.id, i, 1)); }
    if (use.keyword) this.keyword(q, 24).forEach((id, i) => bump(id, i, 1));
    const top = Math.max(...rrf.values(), 1e-9), score = new Map([...rrf].map(([id, v]) => [id, 0.5 * (v / top)]));
    // Ô luận chi tiết và đoạn cổ thư chỉ nổi lên khi được gọi đúng tên.
    for (const [id, v] of score) if ((id.startsWith('luan.') || id.startsWith('cothu.')) && !linked.has(id)) score.set(id, 0.5 * v);
    for (const [id, w] of linked) if (inScope(id)) score.set(id, (score.get(id) || 0) + w);
    if (use.graph) {
      const seeds = new Map([...score].sort((a, b) => b[1] - a[1]).slice(0, 6)), pr = this.spread(seeds, inScope), mx = Math.max(...[...pr].filter(([id]) => !seeds.has(id)).map(([, v]) => v), 1e-9);
      for (const [id, v] of pr) if (!seeds.has(id)) { const own = chart?.has(id); if (own || v > 0.25 * mx) score.set(id, (score.get(id) || 0) + (own ? 0.55 : 0.3) * Math.min(1, v / mx)); }
      if (chart) for (const id of score.keys()) if (chart.has(id)) score.set(id, score.get(id) + 0.12);
    }
    const rows = [...score].sort((a, b) => b[1] - a[1]).map(([id, s]) => ({ ...this.nodes.get(id), score: +s.toFixed(3), linked: linked.has(id), facts: chart?.get(id) || [] }));
    const pick = (s) => rows.filter((r) => r.school === s).slice(0, k);
    return { query: q, schools, linked: [...linked.keys()], east: schools.includes('east') ? pick('east') : [], west: schools.includes('west') ? pick('west') : [], both: pick('both').slice(0, 4), all: rows };
  }
  neighbors(id) { return (this.adj.get(id) || []).filter((e) => e.rel !== 'thuoc_nhom').map((e) => ({ id: e.id, title: this.nodes.get(e.id).title, rel: REL[e.rel][0], out: e.out })); }
}

/** Đồ thị con của người dùng: nút chú giải -> các dữ kiện trong lá số trỏ tới nó. */
export function chartIndex(sectionsBySystem) {
  const m = new Map();
  for (const { system, title, sections } of sectionsBySystem) for (const s of sections) for (const i of s.items) for (const r of i.refs) { if (!m.has(r)) m.set(r, []); m.get(r).push({ system, systemTitle: title, section: s.title, label: i.label, value: i.value, how: i.how }); }
  return m;
}

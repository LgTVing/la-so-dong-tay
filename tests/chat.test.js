// Chatbot: hiểu mốc thời gian, tách hai trường phái, riêng tư, kiểm trích dẫn, đường AI với client giả.
import test from 'node:test';
import assert from 'node:assert/strict';
import { KnowledgeBase } from '../src/rag/search.js';
import { parseWhen } from '../src/chat/when.js';
import { answer, buildRequest, checkCitations } from '../src/chat/chat.js';
import { gather } from '../src/chat/context.js';

const kb = new KnowledgeBase(), today = { y: 2026, m: 12, d: 27 }, input = { date: '1995-11-05', time: '08:35', gender: 'female', lat: 13.78, lng: 109.22, name: 'Nguyễn Thị Quỳnh' };
const run = async (o) => { const out = []; for await (const e of answer({ kb, input, today, ...o })) out.push(e); return out; };
const fake = (text, stop = 'end_turn', seen = {}) => ({ beta: { messages: { stream(req) { seen.req = req; return { async *[Symbol.asyncIterator]() { for (const t of text.match(/.{1,20}/gs)) yield { type: 'content_block_delta', delta: { type: 'text_delta', text: t } }; }, finalMessage: async () => ({ stop_reason: stop, usage: { input_tokens: 1, output_tokens: 1 } }) }; } } } });

test('hiểu mốc thời gian', () => {
  const w = (q) => parseWhen(q, today);
  assert.equal(w('năm 2027 thế nào').label.slice(0, 8), 'năm 2027'); assert.equal(w('sang năm').from, '2027-01-01'); assert.equal(w('thang toi').from, '2027-01-01'); assert.equal(w('tháng 3 công việc ra sao').from, '2027-03-01');
  assert.equal(w('ngày 15/3/2027 có tốt không').date, '2027-03-15'); assert.equal(w('ngày mai').date, '2026-12-28'); assert.equal(w('tuần tới').date, '2027-01-03');
  assert.equal(w('Phá Quân là gì'), null); assert.equal(w('tôi sinh năm 1995 thì sao'), null); assert.equal(w('ngày 31/2/2027'), null);
});
test('hỏi về một bên thì chỉ lấy bên đó, hỏi chung thì tách hai bên', async () => {
  const g = (q) => gather(kb, input, q, today); let c = await g('sao Phá Quân ở mệnh'); assert.deepEqual(c.found.schools, ['east']); assert.equal(c.found.west.length, 0);
  c = await g('Cung Mọc của tôi'); assert.deepEqual(c.found.schools, ['west']); c = await g('công việc của tôi năm 2027'); assert.ok(c.found.east.every((n) => n.school === 'east') && c.found.west.every((n) => n.school === 'west') && c.found.east.length && c.found.west.length);
  assert.ok(!c.timing.east.some((s) => s.id === 'tn_ngay')); assert.ok(!c.timing.east.flatMap((s) => s.items).some((i) => i.label === 'Lưu nhật'));
});
test('prompt không chứa tên và ngày sinh, có đủ hai phần', async () => {
  for (const q of ['công việc năm 2027', 'âm lịch của tôi', 'tên tôi theo thần số học', 'tử vi của tôi']) {
    const s = JSON.stringify(buildRequest(await gather(kb, input, q, today), [], q)); for (const x of ['Quỳnh', 'QUYNH', '1995-11-05', '05/11/1995', '5/11/1995', '13/9/1995']) assert.ok(!s.includes(x), `${q}: lộ ${x}`);
    assert.ok(s.includes('<phuong_dong>') && s.includes('<phuong_tay>')); }
});
test('trích dẫn lạ bị bỏ, trích dẫn đúng được giữ', () => { const c = checkCitations('Phá Quân gợi sự đổi mới [sao.pha_quan]. Bịa [sao.khong_co]. Hai mã [cung.menh, sao.xyz].', ['sao.pha_quan', 'cung.menh']); assert.equal(c.text, 'Phá Quân gợi sự đổi mới [sao.pha_quan]. Bịa. Hai mã [cung.menh].'); assert.deepEqual(c.bad, ['sao.khong_co', 'sao.xyz']); });
test('đường AI: chảy chữ, lịch sử hợp lệ, tham số đúng', async () => {
  const seen = {}, e = await run({ question: 'Phá Quân là gì', history: [{ role: 'assistant', content: 'chào' }, { role: 'user', content: 'hỏi' }, { role: 'assistant', content: 'đáp' }, { role: 'system', content: 'x' }], client: fake('Phá Quân gắn với đổi mới [sao.pha_quan] [sao.bia].', 'end_turn', seen) });
  const d = e.at(-1); assert.equal(d.mode, 'ai'); assert.deepEqual(d.used, ['sao.pha_quan']); assert.deepEqual(d.removed, ['sao.bia']); assert.ok(e.filter((x) => x.type === 'text').length > 1);
  assert.deepEqual(seen.req.messages.map((m) => m.role), ['user', 'assistant', 'user']); assert.equal(seen.req.model, 'claude-opus-5-6'); assert.ok(!('temperature' in seen.req) && !('thinking' in seen.req)); assert.deepEqual(seen.req.system[1].cache_control, { type: 'ephemeral' });
  assert.equal((await run({ question: 'x', client: fake('a', 'refusal') })).at(-1).type, 'error');
});
test('tắt AI hoặc chưa có ngày sinh vẫn trả lời được', async () => { let d = (await run({ question: 'Cung Phu Thê nói về gì', useAi: false })).at(-1); assert.equal(d.mode, 'lookup'); assert.match(d.text, /Phu Thê/); assert.ok(d.used.includes('cung.phu_the')); d = (await run({ question: 'Nhật Chủ là gì', input: null, useAi: false })).at(-1); assert.match(d.text, /Nhật Chủ/); });
test('hỏi về một lần gieo: đúng trường phái, bám đúng kết quả, không trộn', async () => {
  let c = await gather(kb, input, 'Kết quả này gợi điều gì?', today, {}, { kind: 'kieu', pair: 0 }); assert.equal(c.reading.view.couplet[0], 'Trăm năm trong cõi người ta,'); assert.deepEqual(c.found.schools, ['east']); const s = JSON.stringify(buildRequest(c, [], 'x')); assert.ok(s.includes('<lan_gieo') && s.includes('Chữ tài chữ mệnh khéo là ghét nhau'));
  const draws = [{ id: 'm17', reversed: false }, { id: 'c05', reversed: true }, { id: 'p08' }]; const d = (await run({ question: 'gợi gì', useAi: false, reading: { kind: 'tarot', spread: 'three', draws } })).at(-1); assert.match(d.text, /Phương Tây/); assert.doesNotMatch(d.text, /Phương Đông/); assert.deepEqual(d.used.sort(), ['tarot.c05', 'tarot.m17', 'tarot.p08']);
  c = await gather(kb, null, 'x', today, {}, { kind: 'coins', tosses: [9, 7, 7, 7, 7, 7], date: today }); assert.equal(c.reading.view.changed.name, 'Thiên Phong Cấu'); assert.match(c.reading.sections[0].items[0].how, /潛龍勿用/);
});
test('chatbot dùng đúng phần luận giải cho câu hỏi', async () => {
  const f = async (q) => (await gather(kb, input, q, today)).picks.map((p) => p.title); assert.ok((await f('Công việc của tôi năm 2027')).some((t) => t.startsWith('Năm 2027'))); assert.ok((await f('Công việc của tôi năm 2027')).includes('Công việc')); assert.ok((await f('Luận giúp tôi các vận sắp tới')).some((t) => t.startsWith('Vận kế tiếp')));
  assert.ok((await f('Tôi nên gần gì, tránh gì?')).includes('Nên gần và nên để ý')); assert.ok((await f('Cung Phu Thê của tôi nói gì?')).includes('Cung Phu Thê')); assert.ok((await f('năm 2050 của tôi ra sao')).some((t) => t.startsWith('Năm 2050'))); assert.deepEqual(await f('Cung Mọc của tôi'), []);
  const d = (await run({ question: 'Luận giúp tôi các vận sắp tới', useAi: false })).at(-1); assert.match(d.text, /Vận kế tiếp/); assert.ok(d.used.length > 2); const s = JSON.stringify(buildRequest(await gather(kb, input, 'tiền bạc năm 2027', today), [], 'x')); assert.ok(s.includes('<luan_giai phan=')); assert.ok(s.length < 90000, String(s.length));
});
test('hỏi về một ngày thì nhận bài giải nghĩa của đúng ngày đó', async () => {
  const c = await gather(kb, input, 'ngày mai của tôi thế nào', today); assert.match(c.picks[0].title, /^Ngày 28\/12\/2026/); assert.ok(!c.picks.some((p) => p.title.startsWith('Năm ')));
  const d = (await run({ question: 'ngày 15/3/2027 có tốt không', useAi: false })).at(-1); assert.match(d.text, /Ngày 15\/03\/2027/);
});

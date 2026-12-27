// Bói Kiều: mở ngẫu nhiên một cặp lục bát trong 3.254 câu Truyện Kiều.
import { item, loadJson, pad } from './util.js';

const D11 = loadJson('data/11_truyen_kieu.json');
export const PAIRS = D11.lines.length / 2, SCENES = D11.scenes;
export const sceneRef = (s) => 'kieu.' + String(SCENES.indexOf(s) + 1).padStart(3, '0');
/** pair: 0..1626. Trả về cặp câu, cảnh truyện và câu gợi suy ngẫm. */
export function openKieu(pair) {
  if (!Number.isInteger(pair) || pair < 0 || pair >= PAIRS) throw new Error('Ngoài phạm vi Truyện Kiều');
  const n = pair * 2 + 1, L = D11.lines, scene = SCENES.find((s) => n >= s.from && n <= s.to), couplet = [L[n - 1], L[n]];
  return { pair, line: n, couplet, before: n > 1 ? [L[n - 3], L[n - 2]] : null, after: L[n + 1] ? [L[n + 1], L[n + 2]] : null, scene, section: { id: 'kieu', title: 'Bói Kiều', note: 'Câu thơ để soi lại điều đang nghĩ, không phải lời đoán.', items: [
    item('Câu thơ', couplet.join(' / '), `Câu ${n} và ${n + 1} trong 3.254 câu`, ['method.boi_kieu']),
    item('Cảnh truyện', scene.scene, `${scene.title}, câu ${scene.from} đến ${scene.to}`, [sceneRef(scene)]),
    item('Gợi suy ngẫm', scene.reflect, 'Do app viết theo cảnh truyện, không phải lời của Nguyễn Du', ['method.boi_kieu']),
  ] } };
}
export { D11, pad };

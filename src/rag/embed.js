// Nhúng văn bản tại máy bằng multilingual-e5-small (384 chiều). Không gửi dữ liệu ra ngoài.
import { env, pipeline } from '@huggingface/transformers';
import { ROOT } from '../core/util.js';

env.cacheDir = ROOT + 'db/models';
export const MODEL = 'Xenova/multilingual-e5-small', DIM = 384;
let extractor = null;
const load = () => (extractor ??= pipeline('feature-extraction', MODEL, { dtype: 'q8' }));
/** E5 cần tiền tố "query: " cho câu hỏi và "passage: " cho tài liệu. */
export async function embed(texts, kind = 'query') {
  const f = await load(), out = [];
  for (let i = 0; i < texts.length; i += 32) { const t = await f(texts.slice(i, i + 32).map((x) => `${kind}: ${x}`), { pooling: 'mean', normalize: true }); for (let k = 0; k < t.dims[0]; k++) out.push(t.data.slice(k * DIM, (k + 1) * DIM)); }
  return out;
}

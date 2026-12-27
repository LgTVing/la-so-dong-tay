// Tiện ích chung: bảng Can Chi, modulo, đọc dữ liệu, tạo mã nút chú giải.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const loadJson = (rel) => JSON.parse(fs.readFileSync(new URL('../../' + rel, import.meta.url), 'utf8'));

export const D01 = loadJson('data/01_can_chi_ngu_hanh_tiet_khi.json');
export const D02 = loadJson('data/02_bat_tu_rules.json');
export const D03 = loadJson('data/03_tu_vi_rules.json');
export const D04 = loadJson('data/04_western_astrology_rules.json');
export const D05 = loadJson('data/05_numerology_rules.json');
export const D07 = loadJson('data/07_eastern_classical_masters_canon.json');
export const D08 = loadJson('data/08_special_cases.json');
export const D09B = loadJson('data/09_luc_hao_ky_mon_28_mansions.json'); // Nhị Thập Bát Tú, Lục Hào, Kỳ Môn
export const D16 = loadJson('data/16_cach_cuc_tu_vi.json'); // cách cục Tử Vi bổ sung
export const D17 = loadJson('data/17_than_sat_bo_sung.json'); // Thần Sát bổ sung

export const CAN = D01.heavenly_stems.map((s) => s.name_vi);
export const CHI = D01.earthly_branches.map((b) => b.name_vi);
export const HANH = D01.five_elements.order;
export const canHanh = (c) => D01.heavenly_stems[c].element;
export const chiHanh = (c) => D01.earthly_branches[c].element;

export const mod = (x, n) => ((x % n) + n) % n;
export const m12 = (x) => mod(x, 12);
export const pad = (n) => String(n).padStart(2, '0');

/** "Thất Sát" -> "that_sat" */
export const slug = (s) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

// Tý/Tỵ và Càn/Cấn trùng nhau khi bỏ dấu nên cần mã riêng.
export const canRef = (c) => 'can.' + slug(CAN[c]);
export const chiKey = (c) => (c === 5 ? 'ty_2' : slug(CHI[c]));
export const chiRef = (c) => 'chi.' + chiKey(c);
export const quaiRef = (name) => 'quai.' + (name === 'Cấn' ? 'can_nui' : slug(name));

/** Khóa nhóm tam hợp "8_0_4" chứa chi b. */
export const byGroup = (table, b) => {
  for (const [k, v] of Object.entries(table)) if (/^\d/.test(k) && k.split('_').map(Number).includes(b)) return v;
  throw new Error('Không tìm thấy nhóm cho chi ' + b);
};

export const pillar = (can, chi) => ({ can: mod(can, 10), chi: m12(chi) });
export const pillarName = (p) => `${CAN[p.can]} ${CHI[p.chi]}`;
export const samePillar = (a, b) => a.can === b.can && a.chi === b.chi;
/** Vị trí 0..59 trong lục thập hoa giáp. */
export const pillar60 = (p) => { let k = p.can; while (k % 12 !== p.chi) k += 10; return k; };
export const napAm = (p) => D01.sexagenary_nayin_pairs[pillar60(p) >> 1];

/** Một dữ kiện hiển thị: nhãn, giá trị, cách tính, các nút chú giải liên quan. */
export const item = (label, value, how, refs = []) => ({ label, value, how, refs: [].concat(refs) });

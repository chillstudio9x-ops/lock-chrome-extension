// Kiểm tra bảng ngôn ngữ: hai ngôn ngữ phải phủ nhau, và mọi khóa dùng trong
// HTML/JS đều phải tồn tại. Chạy: node test/i18n.test.mjs
import { readFileSync, readdirSync } from 'node:fs';

const { TABLES } = await import(new URL('../src/lib/i18n.js', import.meta.url).href);

let pass = 0, fail = 0;
const check = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('  PASS  ' + name); }
  else { fail++; console.log('  FAIL  ' + name + (extra ? '  -> ' + extra : '')); }
};

const vi = Object.keys(TABLES.vi);
const en = Object.keys(TABLES.en);

console.log('\n[1] Hai bảng phủ nhau');
const missingEn = vi.filter((k) => !TABLES.en[k]);
const missingVi = en.filter((k) => !TABLES.vi[k]);
check('mọi khóa tiếng Việt đều có bản tiếng Anh', missingEn.length === 0, missingEn.join(', '));
check('mọi khóa tiếng Anh đều có bản tiếng Việt', missingVi.length === 0, missingVi.join(', '));

const typeMismatch = vi.filter((k) => Array.isArray(TABLES.vi[k]) !== Array.isArray(TABLES.en[k]));
check('kiểu dữ liệu khớp nhau (chuỗi hay danh sách)', typeMismatch.length === 0, typeMismatch.join(', '));

const lenMismatch = vi.filter(
  (k) => Array.isArray(TABLES.vi[k]) && TABLES.vi[k].length !== TABLES.en[k].length
);
check('danh sách trợ giúp có cùng số mục', lenMismatch.length === 0, lenMismatch.join(', '));

console.log('\n[2] Placeholder {x} khớp giữa hai ngôn ngữ');
const varsOf = (v) => (Array.isArray(v) ? v.join(' ') : v).match(/\{\w+\}/g)?.sort().join(',') || '';
const varMismatch = vi.filter((k) => varsOf(TABLES.vi[k]) !== varsOf(TABLES.en[k]));
check('tham số thay thế giống nhau', varMismatch.length === 0, varMismatch.join(', '));

console.log('\n[3] Khóa dùng trong giao diện đều tồn tại');
const srcDir = new URL('../src/', import.meta.url);
const files = readdirSync(srcDir).filter((f) => /\.(html|js)$/.test(f));
const used = new Set();
for (const file of files) {
  const text = readFileSync(new URL(file, srcDir), 'utf8');
  for (const m of text.matchAll(/data-i18n(?:-ph|-list|-olist|-title)?="([^"]+)"/g)) used.add(m[1]);
  // Bỏ qua tiền tố động như t('pw.' + score): khóa thật được ghép lúc chạy.
  for (const m of text.matchAll(/\bt\('([a-z][\w.-]+)'/g)) if (!m[1].endsWith('.')) used.add(m[1]);
}
const unknown = [...used].filter((k) => !TABLES.vi[k]);
check(`${used.size} khóa dùng trong src/ đều có trong bảng`, unknown.length === 0, unknown.join(', '));

console.log('\n[4] Không còn chuỗi cứng tiếng Việt trong logic nền');
const bg = readFileSync(new URL('../src/background.js', import.meta.url), 'utf8');
const bgStrings = [...bg.matchAll(/return \{ ok: false, error: '([^']+)'/g)].map((m) => m[1]);
const nonCode = bgStrings.filter((s) => !/^[a-z][a-z-]*$/.test(s));
check('background trả về mã lỗi, không trả về câu tiếng Việt', nonCode.length === 0, nonCode.join(', '));

console.log('\n[5] _locales cho manifest (tên, mô tả trên store)');
// Bảng TABLES ở trên là giao diện bên trong extension, đổi bằng nút cờ.
// _locales là thứ riêng: Chrome và store đọc nó để hiện tên, mô tả, tooltip
// theo ngôn ngữ trình duyệt của người xem. Hai thứ không dùng chung khóa.
const manifest = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'));
const msgKeys = [...JSON.stringify(manifest).matchAll(/__MSG_(\w+)__/g)].map((m) => m[1]);
const loc = (l) => JSON.parse(readFileSync(new URL(`../_locales/${l}/messages.json`, import.meta.url), 'utf8'));
const LOC = { en: loc('en'), vi: loc('vi') };
check('manifest có default_locale là en', manifest.default_locale === 'en');
check('tên, mô tả, tooltip, phím tắt đều lấy từ _locales',
  ['name', 'desc', 'action_title', 'cmd_lock'].every((k) => msgKeys.includes(k)), msgKeys.join(', '));
for (const l of ['en', 'vi']) {
  const missing = msgKeys.filter((k) => !LOC[l][k]?.message);
  check(`_locales/${l} có đủ khóa manifest dùng`, missing.length === 0, missing.join(', '));
}
check('hai ngôn ngữ có cùng bộ khóa',
  Object.keys(LOC.en).sort().join() === Object.keys(LOC.vi).sort().join());
for (const l of ['en', 'vi']) {
  check(`_locales/${l}: tên ≤ 75 và mô tả ≤ 132 ký tự`,
    LOC[l].name.message.length <= 75 && LOC[l].desc.message.length <= 132,
    `${LOC[l].name.message.length} / ${LOC[l].desc.message.length}`);
}
check('tên tiếng Việt có từ khóa "khóa trình duyệt"', /khóa trình duyệt/i.test(LOC.vi.name.message));
check('tên tiếng Anh có từ khóa "password lock"', /password lock/i.test(LOC.en.name.message));

console.log(`\n=== ${pass} pass, ${fail} fail ===`);
process.exit(fail ? 1 : 0);

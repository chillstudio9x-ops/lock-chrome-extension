// Đóng gói file .zip để nộp lên Chrome Web Store.
//
//   node pack.mjs
//
// Không zip thẳng thư mục dự án. Trong đó có những thứ không được phép đi kèm:
//
//   _metadata/   Chrome tự sinh ra khi bạn "Load unpacked". Zip kèm nó thì bản
//                nộp lên mang theo chữ ký của máy bạn và store sẽ báo lỗi.
//   test/, *.md  Không thuộc sản phẩm, chỉ làm gói nặng và tăng phần người
//                duyệt phải đọc.
//   newtab.*     Cố ý không nối vào manifest (xem đầu src/newtab.js). File
//                chết trong gói là câu hỏi thừa lúc duyệt.
//
// server/apps-script.gs thì PHẢI giữ: trang cài đặt đọc thẳng file đó để đưa
// code cho người dùng dán sang Google Apps Script.

import { readFileSync, writeFileSync, rmSync, existsSync, statSync, readdirSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

// fileURLToPath chứ không phải .pathname: đường dẫn dự án có dấu cách, mà
// .pathname trả về dạng đã mã hoá %20.
const ROOT = dirname(fileURLToPath(import.meta.url));

// Những gì đi vào gói. Danh sách cho phép, không phải danh sách loại trừ:
// thêm file mới mà quên khai ở đây thì nó không lọt vào gói một cách im lặng.
const INCLUDE = [
  'manifest.json',
  '_locales/en/messages.json',
  '_locales/vi/messages.json',
  'icons/icon16.png',
  'icons/icon32.png',
  'icons/icon48.png',
  'icons/icon128.png',
  'icons/momo-qr.png',
  'rules/lock.json',
  'server/apps-script.gs',
  'src/background.js',
  'src/lib/alert.js',
  'src/lib/crypto.js',
  'src/lib/i18n.js',
  'src/lib/store.js',
  'src/lock.html',
  'src/lock.js',
  'src/options.html',
  'src/options.js',
  'src/popup.html',
  'src/popup.js',
  'src/setup.html',
  'src/setup.js',
  'src/style.css',
  // Theme Quiet Signal. style.css
  // @import hai file CSS; fonts.css trỏ tới hai file chữ. OFL đi kèm theo giấy phép.
  'src/theme/tokens.css',
  'src/theme/fonts.css',
  'src/theme/fonts/inter-latin.woff2',
  'src/theme/fonts/inter-vietnamese.woff2',
  'src/theme/fonts/OFL.txt'
];

const manifest = JSON.parse(readFileSync(join(ROOT, 'manifest.json'), 'utf8'));
const problems = [];

/* ------------------------------------------------------ soát trước khi gói */

// Mọi file manifest trỏ tới đều phải nằm trong danh sách cho phép, nếu không
// extension cài xong sẽ hỏng ở đúng chỗ ít ai thử.
const referenced = [
  manifest.background?.service_worker,
  manifest.action?.default_popup,
  manifest.options_page,
  ...Object.values(manifest.icons || {}),
  ...Object.values(manifest.action?.default_icon || {}),
  ...(manifest.declarative_net_request?.rule_resources || []).map((r) => r.path),
  ...(manifest.web_accessible_resources || []).flatMap((w) => w.resources)
].filter(Boolean);

for (const path of referenced) {
  if (!INCLUDE.includes(path)) problems.push(`manifest trỏ tới ${path} nhưng gói không có`);
  if (!existsSync(join(ROOT, path))) problems.push(`manifest trỏ tới ${path} nhưng file không tồn tại`);
}

for (const path of INCLUDE) {
  if (!existsSync(join(ROOT, path))) problems.push(`thiếu file ${path}`);
}

if (!/^\d+\.\d+(\.\d+)?(\.\d+)?$/.test(manifest.version)) {
  problems.push(`version "${manifest.version}" không đúng dạng số`);
}
if (manifest.version.startsWith('0.')) {
  problems.push(`version ${manifest.version} — bản phát hành đầu tiên nên là 1.0.0`);
}
// Tên và mô tả nằm trong _locales (__MSG_x__), nên phải đo theo từng ngôn
// ngữ. Store cắt ở 75 ký tự cho tên và 132 cho mô tả; khóa thiếu ở một ngôn
// ngữ thì Chrome hiện nguyên chữ __MSG_x__ ra cho người dùng.
const LIMITS = { name: 75, desc: 132 };
const msgKeys = [...JSON.stringify(manifest).matchAll(/__MSG_(\w+)__/g)].map((m) => m[1]);
const locales = existsSync(join(ROOT, '_locales')) ? readdirSync(join(ROOT, '_locales')) : [];
if (msgKeys.length && !manifest.default_locale) problems.push('manifest dùng __MSG_x__ nhưng thiếu default_locale');
if (manifest.default_locale && !locales.includes(manifest.default_locale)) {
  problems.push(`default_locale "${manifest.default_locale}" không có thư mục trong _locales`);
}
for (const loc of locales) {
  const rel = `_locales/${loc}/messages.json`;
  if (!INCLUDE.includes(rel)) problems.push(`${rel} chưa khai trong INCLUDE`);
  const msgs = JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));
  for (const key of msgKeys) {
    const text = msgs[key]?.message;
    if (!text) { problems.push(`${rel} thiếu khóa ${key}`); continue; }
    if (LIMITS[key] && text.length > LIMITS[key]) {
      problems.push(`${rel}: ${key} dài ${text.length} ký tự, store cho tối đa ${LIMITS[key]}`);
    }
  }
}
if (!msgKeys.length && (manifest.description || '').length > 132) {
  problems.push(`description dài ${manifest.description.length} ký tự, store cho tối đa 132`);
}

// Ảnh QR mang đuôi .png nhưng ruột là JPEG thì trình duyệt vẫn hiện được, chỉ
// là QR nén JPEG bị nhiễu và quét kém hơn. Đáng nói ra chứ không đáng chặn.
const qr = join(ROOT, 'icons/momo-qr.png');
if (existsSync(qr)) {
  const head = readFileSync(qr).subarray(0, 4).toString('hex');
  if (head !== '89504e47') {
    console.log('  ! icons/momo-qr.png không phải PNG thật. Nên xuất lại thành PNG:');
    console.log('    QR nén JPEG bị nhiễu quanh các ô đen, máy quét đọc kém hơn.');
  }
}

if (problems.length) {
  console.log('\nKhông gói được:\n');
  for (const p of problems) console.log('  - ' + p);
  process.exit(1);
}

/* --------------------------------------------------------------- đóng gói */

// Tự ghi file zip thay vì gọi Compress-Archive của PowerShell: bản PowerShell
// 5.1 có sẵn trên Windows ghi tên file bằng dấu "\", trong khi đặc tả ZIP bắt
// buộc dùng "/". Chrome Web Store đọc gói đó không thấy manifest.json ở gốc và
// từ chối, với thông báo không nói gì về nguyên nhân thật.

const CRC = (() => {
  const table = new Int32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c;
  }
  return (buf) => {
    let c = -1;
    for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ -1) >>> 0;
  };
})();

// Mốc thời gian cố định để gói lại hai lần cho ra hai file giống hệt nhau:
// khác nhau một byte là không đối chiếu được bản vừa nộp với bản trong tay.
const DOS_TIME = 0x0000;          // 00:00:00
const DOS_DATE = (2020 - 1980) << 9 | 1 << 5 | 1;   // 2020-01-01

function zip(entries) {
  const locals = [];
  const central = [];
  let offset = 0;

  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, 'utf8');
    const deflated = deflateRawSync(data, { level: 9 });
    const crc = CRC(data);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);   // chữ ký local file header
    local.writeUInt16LE(20, 4);           // cần phiên bản 2.0 để giải nén
    local.writeUInt16LE(0, 6);            // cờ
    local.writeUInt16LE(8, 8);            // phương pháp nén: deflate
    local.writeUInt16LE(DOS_TIME, 10);
    local.writeUInt16LE(DOS_DATE, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(deflated.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);           // không có extra field
    locals.push(local, nameBuf, deflated);

    const dir = Buffer.alloc(46);
    dir.writeUInt32LE(0x02014b50, 0);     // chữ ký central directory
    dir.writeUInt16LE(20, 4);             // phiên bản tạo ra
    dir.writeUInt16LE(20, 6);             // phiên bản cần để giải nén
    dir.writeUInt16LE(0, 8);
    dir.writeUInt16LE(8, 10);
    dir.writeUInt16LE(DOS_TIME, 12);
    dir.writeUInt16LE(DOS_DATE, 14);
    dir.writeUInt32LE(crc, 16);
    dir.writeUInt32LE(deflated.length, 20);
    dir.writeUInt32LE(data.length, 24);
    dir.writeUInt16LE(nameBuf.length, 28);
    dir.writeUInt16LE(0, 30);             // extra
    dir.writeUInt16LE(0, 32);             // comment
    dir.writeUInt16LE(0, 34);             // số đĩa
    dir.writeUInt16LE(0, 36);             // thuộc tính nội bộ
    dir.writeUInt32LE(0, 38);             // thuộc tính ngoài
    dir.writeUInt32LE(offset, 42);        // vị trí local header
    central.push(dir, nameBuf);

    offset += local.length + nameBuf.length + deflated.length;
  }

  const dirBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);       // chữ ký end of central directory
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(dirBuf.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);               // comment

  return Buffer.concat([...locals, dirBuf, end]);
}

const zipPath = join(ROOT, `lock-chrome-${manifest.version}.zip`);
rmSync(zipPath, { force: true });
writeFileSync(zipPath, zip(INCLUDE.map((name) => ({
  name,                                   // đã là dạng "a/b.js", đúng đặc tả
  data: readFileSync(join(ROOT, name))
}))));

const size = (statSync(zipPath).size / 1024).toFixed(0);
const zipName = zipPath.split(/[\\/]/).pop();
console.log('');
console.log(`  ${zipName}  ·  ${INCLUDE.length} file  ·  ${size} KB`);
console.log('  Nộp file này ở Chrome Web Store -> Package -> Upload new package.');
console.log('');

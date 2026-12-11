// Chạy src/background.js thật với chrome.* giả lập, để kiểm tra máy khóa.


import { readFileSync } from 'node:fs';

const EXT = 'chrome-extension://mockid/';
const LOCK_URL = EXT + 'src/lock.html';
const ROOT = new URL('../src/background.js', import.meta.url);

let pass = 0, fail = 0;
const check = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('  PASS  ' + name); }
  else { fail++; console.log('  FAIL  ' + name + (extra ? '  -> ' + extra : '')); }
};

function makeStore() {
  let data = {};
  const pick = (keys) => {
    if (keys == null) return { ...data };
    const list = Array.isArray(keys) ? keys : [keys];
    const out = {};
    for (const k of list) out[k] = data[k];
    return out;
  };
  return {
    get: async (keys) => pick(keys),
    set: async (obj) => { data = { ...data, ...obj }; },
    remove: async (keys) => { for (const k of (Array.isArray(keys) ? keys : [keys])) delete data[k]; },
    clear: async () => { data = {}; },
    _raw: () => data
  };
}

const listeners = {};
const on = (name) => ({ addListener: (fn) => { listeners[name] = fn; } });

let nextTabId = 100;
let tabs = [];
const addTab = (url, opts = {}) => {
  const t = { id: nextTabId++, url, windowId: 1, active: false, incognito: false, ...opts };
  tabs.push(t);
  return t;
};
const tabById = (id) => tabs.find((t) => t.id === id);

let rulesetEnabled = false;
let uninstallUrl = '';
let removedWindow = null;
let removedWindows = [];
let incognitoAllowed = true;

// Thứ tự các thao tác chạm vào trình duyệt, để kiểm tra rằng lúc khởi động
// nguội thì lớp chặn bật lên TRƯỚC khi có tab nào được đụng tới.
const order = [];

// Mạng giả. Apps Script trả HTTP 200 cho cả ca hỏng, nên các chế độ dưới đây
// mô phỏng đúng những gì nó trả về thật:
//   ok           -> LOCKCHROME:sent
//   legacy       -> sent            (bản script cũ, chưa có tiền tố)
//   bad-token    -> LOCKCHROME:ignored
//   script-error -> LOCKCHROME:error
//   not-public   -> trang HTML đăng nhập của Google, vẫn mã 200
//   fail         -> như lúc mất mạng
let fetchMode = 'fail';
const fetchLog = [];
const BODY = {
  ok: 'LOCKCHROME:sent',
  legacy: 'sent',
  'bad-token': 'LOCKCHROME:ignored',
  'script-error': 'LOCKCHROME:error',
  'not-public': '<!DOCTYPE html><html><head><title>Sign in - Google Accounts</title>'
};
globalThis.fetch = async (url, opts) => {
  fetchLog.push({ url: String(url), body: opts && opts.body });
  if (String(url).includes('ipify')) return { ok: true, json: async () => ({ ip: '1.2.3.4' }) };
  if (fetchMode === 'forbidden') return { ok: false, status: 403, text: async () => '' };
  if (BODY[fetchMode] !== undefined) {
    return { ok: true, status: 200, text: async () => BODY[fetchMode] };
  }
  throw new Error('offline');
};

const local = makeStore();
const session = makeStore();

globalThis.chrome = {
  runtime: {
    id: 'mockid',
    getURL: (p) => EXT + p,
    setUninstallURL: (u) => { uninstallUrl = u; },
    onInstalled: on('installed'),
    onStartup: on('startup'),
    onMessage: on('message')
  },
  storage: { local, session },
  tabs: {
    query: async () => tabs.map((t) => ({ ...t })),
    update: async (id, props) => {
      const t = tabById(id);
      if (!t) throw new Error('no tab');
      if (props.url && props.url.startsWith('chrome://')) throw new Error('Cannot navigate to a chrome:// URL');
      if (props.url) order.push('tab:update');
      t.url = props.url;
      return { ...t };
    },
    create: async (props = {}) => addTab(props.url || 'chrome://newtab'),
    remove: async (id) => { tabs = tabs.filter((t) => t.id !== id); },
    onCreated: on('tabCreated'),
    onUpdated: on('tabUpdated')
  },
  windows: {
    getAll: async () => [{ id: 1 }],
    update: async () => {},
    // Đóng cửa sổ thì tab trong đó biến mất theo, như Chrome thật.
    remove: async (id) => {
      removedWindow = id;
      removedWindows.push(id);
      tabs = tabs.filter((t) => t.windowId !== id);
    },
    onCreated: on('windowCreated'),
    onRemoved: on('windowRemoved')
  },
  i18n: { getUILanguage: () => 'vi' },
  extension: { isAllowedIncognitoAccess: async () => incognitoAllowed },
  commands: { onCommand: on('command') },
  idle: { setDetectionInterval: () => {}, onStateChanged: on('idle') },
  alarms: { create: () => {}, onAlarm: on('alarm') },
  declarativeNetRequest: {
    updateEnabledRulesets: async (opt) => {
      if (opt.enableRulesetIds) { rulesetEnabled = true; order.push('ruleset:on'); }
      if (opt.disableRulesetIds) { rulesetEnabled = false; order.push('ruleset:off'); }
    }
  }
};

await import(ROOT.href);
await new Promise((r) => setTimeout(r, 50));

const send = (msg) => new Promise((resolve) => listeners.message(msg, {}, resolve));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const clearGuard = () => local.set({
  guard: { ...local._raw().guard, failedAttempts: 0, lockedUntil: null }
});

/* ------------------------------------------------------------------ kịch bản */

console.log('\n[1] Thiết lập lần đầu');
const setup = await send({
  type: 'setup',
  payload: { password: 'matkhau123', hint: 'ten con meo', hintEnabled: true, idleMinutes: 15, maxAttempts: 3, lockoutAfter: 3, lockOnStartup: true }
});
check('setup thành công', setup.ok);
check('trả về mã khôi phục XXXX-XXXX-XXXX', /^[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(setup.code || ''), setup.code);
check('mật khẩu không nằm trong storage dạng thô',
  !JSON.stringify(local._raw()).includes('matkhau123'));
check('sau setup là đã mở khóa', (await send({ type: 'state' })).locked === false);

console.log('\n[2] Khóa');
const gmail = addTab('https://mail.google.com/');
const github = addTab('https://github.com/');
const chromeTab = addTab('chrome://extensions/');
await send({ type: 'lock', reason: 'manual' });
check('ruleset DNR được bật', rulesetEnabled);
check('mọi tab chuyển sang trang khóa', tabs.every((t) => t.url === LOCK_URL), tabs.map((t) => t.url).join(', '));
const saved = (await session.get('savedTabs')).savedTabs;
check('lưu URL của tab http để khôi phục', saved[gmail.id] === 'https://mail.google.com/' && saved[github.id] === 'https://github.com/');
check('không lưu URL chrome:// (không điều hướng lại được)', saved[chromeTab.id] === undefined);
check('state báo đang khóa', (await send({ type: 'state' })).locked === true);

console.log('\n[3] Tab mới bị chặn khi đang khóa');
const sneak = addTab('https://example.com/');
await listeners.tabCreated({ ...sneak });
await new Promise((r) => setTimeout(r, 20));
check('tab mới bị đóng, không mở thêm trang khóa', tabById(sneak.id) === undefined);

console.log('\n[4] Gợi ý và nhập sai');
check('gợi ý lấy được', (await send({ type: 'hint' })).hint === 'ten con meo');
const w1 = await send({ type: 'unlock', password: 'sai' });
check('sai lần 1 bị từ chối, chưa khóa tạm', w1.ok === false && w1.attempts === 1 && !w1.lockedUntil);
const w2 = await send({ type: 'unlock', password: 'sai' });
check('sai lần 2 vẫn chưa khóa tạm', w2.ok === false && w2.attempts === 2 && !w2.lockedUntil);
const w3 = await send({ type: 'unlock', password: 'sai' });
check('sai lần 3 bị khóa tạm 30 giây', w3.ok === false && w3.lockedUntil > Date.now(), String(w3.lockedUntil));
const blocked = await send({ type: 'unlock', password: 'matkhau123' });
check('mật khẩu đúng vẫn bị chặn trong lúc khóa tạm', blocked.ok === false && !!blocked.lockedUntil);
check('bộ đếm sai nằm ở storage.local, không mất khi đóng Chrome',
  local._raw().guard.failedAttempts === 3);

console.log('\n[5] Mở khóa sau khi hết hạn khóa tạm');
const g = local._raw().guard;
await local.set({ guard: { ...g, lockedUntil: Date.now() - 1000 } });
const okUnlock = await send({ type: 'unlock', password: 'matkhau123' });
check('mở khóa thành công', okUnlock.ok === true);
check('ruleset DNR được tắt', rulesetEnabled === false);
check('tab gmail khôi phục đúng URL', tabById(gmail.id).url === 'https://mail.google.com/');
check('tab github khôi phục đúng URL', tabById(github.id).url === 'https://github.com/');
check('tab chrome:// được thay bằng tab trống', tabById(chromeTab.id) === undefined && tabs.some((t) => t.url === 'chrome://newtab'));
check('bộ đếm sai được reset', local._raw().guard.failedAttempts === 0);
check('state báo đã mở khóa', (await send({ type: 'state' })).locked === false);

console.log('\n[6] Khởi động lại Chrome = đang khóa');
await session.clear();          // storage.session mất khi đóng Chrome
tabs.forEach((t) => { t.url = 'https://mail.google.com/'; });
await listeners.startup();
await new Promise((r) => setTimeout(r, 50));
check('tự khóa khi Chrome khởi động lại', (await send({ type: 'state' })).locked === true);
check('ruleset DNR bật lại', rulesetEnabled === true);

console.log('\n[7] Mã khôi phục dùng một lần');
const bad = await send({ type: 'recover', code: 'AAAA-BBBB-CCCC' });
check('mã sai bị từ chối', bad.ok === false);
await local.set({ guard: { ...local._raw().guard, failedAttempts: 0, lockedUntil: null } });
const rec = await send({ type: 'recover', code: setup.code.toLowerCase() });
check('mã đúng mở khóa được (không phân biệt hoa thường)', rec.ok === true);
check('bị ép đổi mật khẩu', (await session.get('forceChange')).forceChange === true);
const again = await send({ type: 'recover', code: setup.code });
check('mã cũ không dùng lại được lần hai', again.ok === false);

console.log('\n[8] Mật khẩu ép buộc');
const ch = await send({ type: 'options:change-password', payload: { newPassword: 'matkhaumoi456' } });
check('đổi mật khẩu bằng luồng khôi phục', ch.ok === true && !!ch.code);
const dup = await send({ type: 'options:duress', password: 'matkhaumoi456' });
check('từ chối đặt mật khẩu ép buộc trùng mật khẩu chính', dup.ok === false);
const dur = await send({ type: 'options:duress', password: 'ephue789' });
check('đặt được mật khẩu ép buộc', dur.ok === true && dur.enabled === true);
await send({ type: 'lock' });
const duressUnlock = await send({ type: 'unlock', password: 'ephue789' });
check('mật khẩu ép buộc mở khóa bình thường', duressUnlock.ok === true);
const log = local._raw().log.map((l) => l.type + ':' + l.detail);
check('nhật ký không để lộ việc dùng mật khẩu ép buộc', !log.join('|').includes('duress'), log.join('|'));
const oldPass = await send({ type: 'unlock', password: 'matkhau123' });
check('mật khẩu cũ không còn dùng được', oldPass.ok === false);

console.log('\n[9] Cổng xác thực trang cài đặt');
await session.remove(['optionsAuthAt', 'forceChange']);
const denied = await send({ type: 'options:read' });
check('chưa xác thực thì không đọc được cài đặt', denied.ok === false);
const gate = await send({ type: 'options:gate', password: 'matkhaumoi456' });
check('xác thực đúng thì vào được', gate.ok === true && (await send({ type: 'options:read' })).ok === true);

console.log('');
console.log('[10] Cổng xác thực hết hạn giữa chừng');
const OPTS = {
  lockOnStartup: true, idleMinutes: 15, maxAttempts: 5, lockoutAfter: 3,
  alertEndpoint: 'https://x/exec', alertToken: 'abc',
  alertEnabled: true, alertCooldownMinutes: 5
};
check('lưu được khi cổng đang mở', (await send({ type: 'options:save', payload: OPTS })).ok === true);

// Ngồi đọc hướng dẫn hơn 30 phút rồi mới bấm Lưu.
await session.set({ optionsAuthAt: Date.now() - 31 * 60 * 1000 });
const expired = await send({ type: 'options:save', payload: OPTS });
check('hết hạn thì từ chối lưu và nói rõ lý do',
  expired.ok === false && expired.error === 'locked-out', String(expired.error));

const regate = await send({ type: 'options:gate', password: 'matkhaumoi456' });
check('xác thực lại thì lưu được',
  regate.ok === true && (await send({ type: 'options:save', payload: OPTS })).ok === true);

// Hạn trượt: còn thao tác thì cổng không tự đóng.
await session.set({ optionsAuthAt: Date.now() - 29 * 60 * 1000 });
await send({ type: 'options:read' });
const fresh = (await session.get('optionsAuthAt')).optionsAuthAt;
check('mỗi thao tác làm mới hạn cổng', Date.now() - fresh < 2000);

check('cấu hình email đã được ghi xuống storage',
  local._raw().settings.alertEndpoint === 'https://x/exec');

console.log('');
console.log('[11] Chỉ một trang khóa, không mở thêm tab');
await send({ type: 'lock', reason: 'manual' });
const tabCountBefore = tabs.length;
const sneaky = addTab('chrome://newtab');
await listeners.tabCreated({ ...sneaky });
await new Promise((r) => setTimeout(r, 30));
check('tab mới bị đóng thay vì mở thêm một trang khóa', tabById(sneaky.id) === undefined);
check('số tab không tăng lên', tabs.length === tabCountBefore);

console.log('');
console.log('[12] Cửa sổ ẩn danh');
removedWindow = null;
await listeners.windowCreated({ id: 99, incognito: true });
await new Promise((r) => setTimeout(r, 30));
check('cửa sổ ẩn danh bị đóng khi đang khóa', removedWindow === 99);

removedWindow = null;
await listeners.windowCreated({ id: 98, incognito: false });
await new Promise((r) => setTimeout(r, 30));
check('cửa sổ thường không bị đụng tới', removedWindow === null);

console.log('');
console.log('[13] Email cảnh báo khi nhập sai quá số lần');
// Khóa lại làm đóng phiên cài đặt, nên phải mở khóa và xác thực lại.
await send({ type: 'unlock', password: 'matkhaumoi456' });
await send({ type: 'options:gate', password: 'matkhaumoi456' });
const savedAlert = await send({
  type: 'options:save',
  payload: {
    lockOnStartup: true, idleMinutes: 0, maxAttempts: 3, lockoutAfter: 3,
    alertEnabled: true, alertEndpoint: 'https://mail.test/exec',
    alertToken: 'abc', alertCooldownMinutes: 0
  }
});
check('lưu được cấu hình email', savedAlert.ok === true, String(savedAlert.error));
check('ngưỡng cảnh báo đã đổi thành 3', local._raw().settings.maxAttempts === 3);

await send({ type: 'lock', reason: 'manual' });
await local.set({
  guard: { ...local._raw().guard, failedAttempts: 0, lockedUntil: null, lastAlertAt: null, pendingAlerts: [] }
});

fetchMode = 'fail';
const TYPED = 'ZZ-mat-khau-gia-ZZ';
await send({ type: 'unlock', password: TYPED });
const second = await send({ type: 'unlock', password: TYPED });
check('chưa tới ngưỡng thì không bắt chờ', !second.lockedUntil);
check('chưa tới ngưỡng thì chưa có cảnh báo', local._raw().guard.pendingAlerts.length === 0);

const third = await send({ type: 'unlock', password: TYPED });
check('đúng lần thứ 3 thì bắt chờ 30 giây', third.lockedUntil > Date.now());
check('cảnh báo được ghi lại dù mạng đang hỏng', local._raw().guard.pendingAlerts.length === 1,
  JSON.stringify(local._raw().guard.pendingAlerts));

await new Promise((r) => setTimeout(r, 40));
fetchMode = 'ok';
await listeners.alarm({ name: 'flush-alerts' });
await new Promise((r) => setTimeout(r, 60));
check('có mạng lại thì hàng đợi được gửi hết', local._raw().guard.pendingAlerts.length === 0);
check('ghi lại thời điểm gửi thành công', typeof local._raw().guard.lastSentAt === 'number');
check('email đi tới đúng endpoint đã cấu hình', fetchLog.some((f) => f.url === 'https://mail.test/exec'));

const sent = fetchLog.filter((f) => f.url === 'https://mail.test/exec').pop();
check('nội dung email không chứa mật khẩu vừa nhập', !String(sent.body).includes(TYPED), String(sent.body));

console.log('');
console.log('[14] Trang tab mới');
const manifest = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'));
// Cố ý KHÔNG chiếm trang tab mới: Chrome sẽ hiện hộp thoại "Chuyển lại về
// Google?" ngay trên màn hình khóa, kèm một nút vô hiệu extension.
check('manifest không chiếm trang tab mới của Chrome',
  manifest.chrome_url_overrides === undefined);
check('extension dùng chung trạng thái với cửa sổ ẩn danh', manifest.incognito === 'spanning');

await send({ type: 'lock', reason: 'manual' });
const newTab = addTab(EXT + 'src/newtab.html');
await listeners.tabCreated({ ...newTab });
await new Promise((r) => setTimeout(r, 30));
check('tab mới bị đóng, người dùng không thấy trang nào khác ngoài trang khóa',
  tabById(newTab.id) === undefined);

console.log('');
console.log('[15] Tab ẩn danh, không chỉ cửa sổ ẩn danh');
// Cửa sổ ẩn danh đã mở sẵn thì windows.onCreated không bắn lại; mở thêm tab
// trong đó thì chỉ tabs.onCreated bắt được.
await send({ type: 'lock', reason: 'manual' });
removedWindows = [];
const incogTab = addTab('chrome://newtab', { windowId: 77, incognito: true });
await listeners.tabCreated({ ...incogTab });
await wait(30);
check('tab ẩn danh làm đóng cả cửa sổ chứa nó', removedWindows.includes(77), removedWindows.join(','));
check('tab ẩn danh không còn tồn tại', tabById(incogTab.id) === undefined);

// Trang ẩn danh mặc định không phát request nào, nên tab tới tay ta khi chưa
// có URL. Đây đúng là ca mà DNR không chặn được.
removedWindows = [];
const blankIncog = addTab('', { windowId: 78, incognito: true });
await listeners.tabCreated({ ...blankIncog });
await wait(30);
check('tab ẩn danh chưa có URL vẫn bị chặn', removedWindows.includes(78), removedWindows.join(','));

// onUpdated cũng phải chặn: tab ẩn danh có thể đã mở trước khi ta kịp thức dậy.
removedWindows = [];
const lateIncog = addTab('https://example.com/', { windowId: 79, incognito: true });
await listeners.tabUpdated(lateIncog.id, {}, { ...lateIncog });
await wait(30);
check('tab ẩn danh đang chạy dở cũng bị chặn', removedWindows.includes(79), removedWindows.join(','));

check('tab thường không bị đụng tới', tabs.some((t) => t.url === LOCK_URL && !t.incognito));

// Bấm Khóa trong lúc đang có cửa sổ ẩn danh mở: đóng cửa sổ đó, và không được
// giữ lại URL nào của nó.
await clearGuard();
await send({ type: 'unlock', password: 'matkhaumoi456' });
removedWindows = [];
const secretTab = addTab('https://bi-mat.example/', { windowId: 81, incognito: true });
await send({ type: 'lock', reason: 'manual' });
await wait(30);
check('bấm Khóa thì đóng luôn cửa sổ ẩn danh đang mở', removedWindows.includes(81), removedWindows.join(','));
const savedNow = (await session.get('savedTabs')).savedTabs || {};
check('URL ẩn danh không lọt vào bản đồ khôi phục',
  savedNow[secretTab.id] === undefined && !JSON.stringify(savedNow).includes('bi-mat'),
  JSON.stringify(savedNow));

console.log('');
console.log('[16] Mở khóa rồi thì ẩn danh dùng bình thường');
await clearGuard();
await send({ type: 'unlock', password: 'matkhaumoi456' });
removedWindows = [];
const freeIncog = addTab('https://example.com/', { windowId: 80, incognito: true });
await listeners.tabCreated({ ...freeIncog });
await listeners.windowCreated({ id: 80, incognito: true });
await wait(30);
check('đã mở khóa thì không đóng cửa sổ ẩn danh', removedWindows.length === 0, removedWindows.join(','));
check('tab ẩn danh còn sống', tabById(freeIncog.id) !== undefined);

console.log('');
console.log('[17] Khởi động nguội: bật chặn trước, dọn tab sau');
await session.clear();
tabs = tabs.filter((t) => !t.incognito);
tabs.forEach((t) => { t.url = 'https://mail.google.com/'; });
order.length = 0;
await listeners.startup();
await wait(50);
check('thao tác đầu tiên là bật lớp chặn, không phải sửa tab', order[0] === 'ruleset:on', order.join(' > '));
check('không tab nào bị đụng trước khi lớp chặn bật',
  order.indexOf('tab:update') === -1 || order.indexOf('tab:update') > order.indexOf('ruleset:on'),
  order.join(' > '));
check('sau khởi động nguội là đang khóa', (await send({ type: 'state' })).locked === true);

console.log('');
console.log('[18] Thiếu quyền ẩn danh thì bị nhắc, mỗi phiên một lần');
incognitoAllowed = false;
check('state báo thiếu quyền', (await send({ type: 'state' })).incognitoAllowed === false);
check('trang thiết lập hỏi được quyền', (await send({ type: 'incognito' })).allowed === false);

const DETAILS = 'chrome://extensions/?id=mockid';
await session.remove('incognitoNudged');
await clearGuard();
await send({ type: 'unlock', password: 'matkhaumoi456' });
await wait(30);
check('mở thẳng trang bật quyền sau khi mở khóa', tabs.some((t) => t.url === DETAILS));

await send({ type: 'lock', reason: 'manual' });
await clearGuard();
const detailsBefore = tabs.filter((t) => t.url === DETAILS).length;
await send({ type: 'unlock', password: 'matkhaumoi456' });
await wait(30);
check('lần mở khóa sau trong cùng phiên thì không nhắc lại',
  tabs.filter((t) => t.url === DETAILS).length === detailsBefore);

incognitoAllowed = true;

console.log('');
console.log('[19] Apps Script trả 200 cho cả ca hỏng — phải đọc thân phản hồi');
// Đây là cái bẫy lớn nhất lúc mới cài: sai token, endpoint chưa mở cho mọi
// người, script ném lỗi — cả ba đều về với HTTP 200. Chỉ nhìn res.ok thì Gửi
// thử báo xanh, hàng đợi bị xóa, mà hộp thư trống.
await send({ type: 'options:gate', password: 'matkhaumoi456' });
await send({
  type: 'options:save',
  payload: {
    lockOnStartup: true, idleMinutes: 0, maxAttempts: 3, lockoutAfter: 3,
    alertEnabled: true, alertEndpoint: 'https://mail.test/exec',
    alertToken: 'abc', alertCooldownMinutes: 0
  }
});

fetchMode = 'ok';
check('LOCKCHROME:sent là gửi thật', (await send({ type: 'options:test-alert' })).ok === true);

fetchMode = 'legacy';
check('bản script cũ trả "sent" trần vẫn chấp nhận',
  (await send({ type: 'options:test-alert' })).ok === true);

fetchMode = 'bad-token';
const badToken = await send({ type: 'options:test-alert' });
check('sai token thì báo lỗi, không báo thành công',
  badToken.ok === false && badToken.error === 'bad-token', String(badToken.error));

fetchMode = 'not-public';
const notPublic = await send({ type: 'options:test-alert' });
check('trang đăng nhập Google bị nhận ra là endpoint chưa mở',
  notPublic.ok === false && notPublic.error === 'endpoint-not-public', String(notPublic.error));

fetchMode = 'forbidden';
const forbidden = await send({ type: 'options:test-alert' });
check('HTTP 403 cũng quy về endpoint chưa mở',
  forbidden.ok === false && forbidden.error === 'endpoint-not-public', String(forbidden.error));

fetchMode = 'script-error';
const scriptErr = await send({ type: 'options:test-alert' });
check('script ném lỗi thì nói rõ là lỗi phía script',
  scriptErr.ok === false && scriptErr.error === 'script-error', String(scriptErr.error));

console.log('');
console.log('[20] Gửi hỏng thì cảnh báo phải ở lại hàng đợi');
await local.set({
  guard: { ...local._raw().guard, failedAttempts: 0, lockedUntil: null, lastAlertAt: null, pendingAlerts: [] }
});
await send({ type: 'lock', reason: 'manual' });
const sentAtBefore = local._raw().guard.lastSentAt;

fetchMode = 'bad-token';
for (let i = 0; i < 3; i++) await send({ type: 'unlock', password: 'sai-be-bet' });
await wait(60);
check('sai token thì cảnh báo không bị coi là đã gửi',
  local._raw().guard.pendingAlerts.length === 1,
  JSON.stringify(local._raw().guard.pendingAlerts));
check('không dời mốc "gửi thành công lần cuối"',
  local._raw().guard.lastSentAt === sentAtBefore);

fetchMode = 'ok';
await listeners.alarm({ name: 'flush-alerts' });
await wait(60);
check('sửa token xong thì hàng đợi đi hết', local._raw().guard.pendingAlerts.length === 0);
check('lúc này mới có lastSentAt', typeof local._raw().guard.lastSentAt === 'number');

console.log('');
console.log('[21] Code Apps Script phát cho người dùng phải chạy được');
const { readFileSync: rf } = await import('node:fs');
const gs = rf(new URL('../server/apps-script.gs', import.meta.url), 'utf8');

check('code dán vào Apps Script là JS hợp lệ', (() => {
  try { new Function(gs); return true; } catch (e) { return String(e.message); }
})() === true);
check('code có tiền tố LOCKCHROME:, nếu không extension sẽ không nhận ra phản hồi',
  gs.includes("'LOCKCHROME:' + text"));
check('doGet không token trả alive để kiểm tra bằng trình duyệt', gs.includes("ok('alive')"));

// Trình soạn thảo Apps Script chạy hàm đang chọn ở ô cạnh nút Chạy, và mặc
// định chọn hàm đầu tiên. Nếu hàm đầu tiên không gửi mail thì người dùng bấm
// Chạy, thấy "hoàn tất", mà hộp thư trống — không có lỗi nào để lần ra.
check('có hàm gửi thử chạy tay được', gs.includes('function testSendMail()'));
check('gửi thử là hàm đầu tiên, tức là hàm trình soạn thảo chọn sẵn',
  gs.indexOf('function testSendMail()') < gs.indexOf('function mailbox()'));

// Thư đi tới hộp nào là chuyện không đoán được: máy khác, hộp thư dùng chung,
// người đọc không phải người đã cài. Nên nội dung phải sẵn cả hai thứ tiếng.
const EVENT_KEYS = ['failed-attempts', 'duress', 'recovery', 'uninstall', 'test'];
check('mỗi sự kiện có cả câu tiếng Việt và tiếng Anh',
  EVENT_KEYS.every((k) => new RegExp(k + '[\\s\\S]{0,240}?vi:[\\s\\S]{0,240}?en:').test(gs)),
  EVENT_KEYS.filter((k) => !new RegExp(k + '[\\s\\S]{0,240}?vi:[\\s\\S]{0,240}?en:').test(gs)).join(','));
check('tiêu đề thư ghép cả hai thứ tiếng', /subject:.*ev\.vi.*ev\.en/.test(gs));
check('có bản chữ thuần cho client không dựng HTML',
  gs.includes('body: plain(') && gs.includes('htmlBody: html('));
check('nhãn trong bảng chi tiết cũng song ngữ',
  gs.includes("['Thời điểm', 'Time'") && gs.includes("['Thiết bị', 'Device'"));

// d.agent là chuỗi do trình duyệt gửi lên; chèn thẳng vào HTML là mở cửa cho
// một user agent bịa đặt nhét thẻ vào thư của chính bạn.
check('nội dung động được escape trước khi vào HTML',
  gs.includes('function esc(') && gs.includes('esc(rows[i][2])'));

// Một bản code duy nhất. Giữ thêm bản chép tay trong options.js thì sớm muộn
// hai bản lệch nhau, và bản lệch chính là bản người dùng dán đi.
const optionsSrc = rf(new URL('../src/options.js', import.meta.url), 'utf8');
check('trang cài đặt đọc thẳng file đó, không giữ bản sao',
  optionsSrc.includes("getURL('server/apps-script.gs')") && !optionsSrc.includes('function doPost'));

console.log('');
console.log('[22] Vì sao "gõ sai đủ số lần mà không có mail"');
const wrongN = async (n) => {
  for (let i = 0; i < n; i++) await send({ type: 'unlock', password: 'sai-be-bet' });
};
const lastLog = () => local._raw().log[0];
const saveMail = (part) => send({
  type: 'options:save',
  payload: {
    lockOnStartup: true, idleMinutes: 0, maxAttempts: 3, lockoutAfter: 3,
    alertEndpoint: 'https://mail.test/exec', alertToken: 'abc',
    alertEnabled: true, alertCooldownMinutes: 30, ...part
  }
});

fetchMode = 'ok';
await send({ type: 'options:gate', password: 'matkhaumoi456' });

// Ca 1: endpoint điền đủ, Gửi thử chạy ngon, nhưng ô bật cảnh báo chưa tick.
await saveMail({ alertEnabled: false });
check('Gửi thử vẫn chạy dù công tắc tắt', (await send({ type: 'options:test-alert' })).ok === true);
await clearGuard();
await send({ type: 'lock', reason: 'manual' });
await wrongN(3);
await wait(40);
check('công tắc tắt thì không có gì được xếp hàng',
  local._raw().guard.pendingAlerts.length === 0);
check('nhật ký nói thẳng là bị bỏ qua vì công tắc tắt',
  lastLog().type === 'alert' && lastLog().detail === 'off',
  JSON.stringify(lastLog()));

// Ca 2: bật công tắc lên thì cùng thao tác đó lại chạy.
await send({ type: 'options:gate', password: 'matkhaumoi456' });
await saveMail({});
await clearGuard();
await wrongN(3);
await wait(40);
check('bật công tắc thì cảnh báo được xếp hàng', lastLog().detail === 'queued', JSON.stringify(lastLog()));

// Ca 3: lần thứ hai trong vòng cooldown bị nuốt — có ghi nhật ký.
await clearGuard();
await wrongN(3);
await wait(40);
check('trong thời gian chờ thì bị bỏ qua, và nhật ký nói rõ',
  lastLog().type === 'alert' && lastLog().detail === 'cooldown',
  JSON.stringify(lastLog()));

// Ca 4: vừa sửa cấu hình email thì mốc chờ được xóa, để thử lại không bị nuốt.
await send({ type: 'options:gate', password: 'matkhaumoi456' });
await saveMail({ alertToken: 'token-moi' });
check('sửa cấu hình email thì xóa mốc chờ', local._raw().guard.lastAlertAt === null);
await clearGuard();
await wrongN(3);
await wait(40);
check('nên lần thử ngay sau khi sửa không bị cooldown nuốt',
  lastLog().detail === 'queued', JSON.stringify(lastLog()));

// Đổi mỗi ngưỡng số lần sai thì KHÔNG xóa mốc chờ: cooldown vẫn phải chống spam.
const stamp = local._raw().guard.lastAlertAt;
await send({ type: 'options:gate', password: 'matkhaumoi456' });
await saveMail({ alertToken: 'token-moi', maxAttempts: 5 });
check('đổi cài đặt không liên quan thì giữ nguyên mốc chờ',
  local._raw().guard.lastAlertAt === stamp);

console.log('');
console.log('[23] Ngưỡng bắt chờ tách khỏi ngưỡng cảnh báo');
// Gõ sai vài lần là chuyện thường của chính chủ. Email nên đi sớm (lần 3),
// còn đồng hồ đếm ngược thì muộn hơn (lần 5) để không làm phiền người dùng.
await send({ type: 'options:gate', password: 'matkhaumoi456' });
await send({
  type: 'options:save',
  payload: {
    lockOnStartup: true, idleMinutes: 0,
    maxAttempts: 3, lockoutAfter: 5,
    alertEndpoint: 'https://mail.test/exec', alertToken: 'abc',
    alertEnabled: true, alertCooldownMinutes: 0
  }
});
check('lưu được hai ngưỡng khác nhau',
  local._raw().settings.maxAttempts === 3 && local._raw().settings.lockoutAfter === 5);

fetchMode = 'ok';
await clearGuard();
await local.set({ guard: { ...local._raw().guard, lastAlertAt: null, pendingAlerts: [] } });
await send({ type: 'lock', reason: 'manual' });

const r1 = await send({ type: 'unlock', password: 'sai' });
const r2 = await send({ type: 'unlock', password: 'sai' });
const r3 = await send({ type: 'unlock', password: 'sai' });
await wait(40);
check('sai lần 3: gửi cảnh báo nhưng CHƯA bắt chờ',
  !r1.lockedUntil && !r2.lockedUntil && !r3.lockedUntil,
  String(r3.lockedUntil));
check('lần 3 đã có cảnh báo đi', local._raw().log[0].detail === 'queued',
  JSON.stringify(local._raw().log[0]));

const r4 = await send({ type: 'unlock', password: 'sai' });
check('sai lần 4 vẫn chưa bắt chờ', !r4.lockedUntil);
const r5 = await send({ type: 'unlock', password: 'sai' });
check('đúng lần thứ 5 mới bắt chờ 30 giây', r5.lockedUntil > Date.now(), String(r5.lockedUntil));
check('và đúng 30 giây, không hơn',
  Math.round((r5.lockedUntil - Date.now()) / 1000) <= 30);

console.log('');
console.log('[24] Nút thử cảnh báo thật — đi đúng đường của một lần nhập sai');
// Để các lượt gửi còn bay từ mục trên hạ cánh xong rồi mới dọn guard: ghi
// thẳng bằng local.set là đi tắt qua hàng đợi của patchGuard.
await wait(80);
await local.set({
  guard: { ...local._raw().guard, failedAttempts: 0, lockedUntil: null, lastAlertAt: null, pendingAlerts: [], lastError: '', lastErrorAt: null }
});
await send({ type: 'options:gate', password: 'matkhaumoi456' });
const saveReal = (part) => send({
  type: 'options:save',
  payload: {
    lockOnStartup: true, idleMinutes: 0, maxAttempts: 3, lockoutAfter: 5,
    alertEndpoint: 'https://mail.test/exec', alertToken: 'abc',
    alertEnabled: true, alertCooldownMinutes: 30, ...part
  }
});

fetchMode = 'ok';
await saveReal({});
const firstReal = await send({ type: 'options:test-real' });
check('đường thật chạy được thì báo ok', firstReal.ok === true, JSON.stringify(firstReal));

// Công tắc tắt: Gửi thử vẫn chạy, nhưng đường thật thì không — và nói rõ.
await send({ type: 'options:gate', password: 'matkhaumoi456' });
await saveReal({ alertEnabled: false });
const offReal = await send({ type: 'options:test-real' });
check('công tắc tắt thì đường thật dừng và chỉ đúng chỗ',
  offReal.ok === false && offReal.error === 'alert-off', String(offReal.error));
check('trong khi Gửi thử vẫn báo thành công — đúng là hai phép thử khác nhau',
  (await send({ type: 'options:test-alert' })).ok === true);

// Còn trong thời gian chờ.
await send({ type: 'options:gate', password: 'matkhaumoi456' });
await saveReal({});
await send({ type: 'options:test-real' });
const coolReal = await send({ type: 'options:test-real' });
check('lần thứ hai trong thời gian chờ thì nói là đang chờ',
  coolReal.ok === false && coolReal.error === 'alert-cooldown', String(coolReal.error));

// Endpoint hỏng: cảnh báo ở lại hàng đợi, lý do được ghi lại để đọc.
await send({ type: 'options:gate', password: 'matkhaumoi456' });
await saveReal({ alertCooldownMinutes: 0, alertToken: 'token-khac-nua' });
fetchMode = 'not-public';
const failReal = await send({ type: 'options:test-real' });
check('gửi hỏng thì báo đúng lý do, không báo thành công',
  failReal.ok === false && failReal.error === 'endpoint-not-public', String(failReal.error));
check('và lý do đó được ghi lại cho trang cài đặt đọc',
  local._raw().guard.lastError === 'endpoint-not-public', local._raw().guard.lastError);
check('cảnh báo vẫn nằm trong hàng đợi', local._raw().guard.pendingAlerts.length === 1);

fetchMode = 'ok';
await listeners.alarm({ name: 'flush-alerts' });
await wait(60);
check('gửi được thì xóa lý do hỏng', local._raw().guard.lastError === '');

const readBack = await send({ type: 'options:read' });
check('trang cài đặt đọc được trạng thái gửi', readBack.ok === true && readBack.alert.lastError === '');

console.log('');
console.log('[25] Mục Ủng hộ — link và ảnh phải là thật, không phải chỗ trống');
const optHtml = rf(new URL('../src/options.html', import.meta.url), 'utf8');
const optJs = rf(new URL('../src/options.js', import.meta.url), 'utf8');

const bmc = (optJs.match(/const BMC_URL = '([^']+)'/) || [])[1] || '';
check('có link Buy Me a Coffee', Boolean(bmc), bmc);
check('là địa chỉ https thật, không còn chỗ điền tạm',
  /^https:\/\/(www\.)?buymeacoffee\.com\/[\w.-]+$/.test(bmc) && !/CHUA-DIEN|EXAMPLE|TODO/i.test(bmc),
  bmc);

// target="_blank" mà thiếu rel thì trang đích với được vào window.opener của
// trang cài đặt — trang đang mở sau cổng mật khẩu.
check('link mở tab mới có đủ rel chống chiếm opener',
  /id="bmc-link"[^>]*target="_blank"[^>]*rel="noopener noreferrer"/.test(optHtml));

check('hiện địa chỉ trang để biết đang trả cho ai trước khi bấm',
  optJs.includes("$('bmc-handle').textContent"));
check('bên MoMo cũng nêu tên người nhận', optHtml.includes('data-i18n="support.momo_name"'));

// MoMo chỉ dùng được ở Việt Nam. Hai cách trả tiền phải cùng hiện một lúc:
// giấu một cái sau tab rồi đoán nên mở cái nào là đoán nơi người dùng đang ở.
check('cả hai cách trả tiền cùng hiện, không giấu sau tab',
  optHtml.includes('class="pay-grid"') && !optHtml.includes('seg-btn') && !optJs.includes('showPay'));
check('MoMo đeo cờ Việt Nam', optHtml.includes('class="pay-flag"'));
check('không còn chọn sẵn theo ngôn ngữ', !optJs.includes("getLang() === 'vi'"));

check('ảnh QR trỏ đúng chỗ trong gói extension',
  optHtml.includes('src="../icons/momo-qr.png"'));
// Ảnh do người dùng tự đặt vào. Thiếu file thì phải nói ra chỗ cần đặt, chứ
// không để lại một ô trắng trống giữa trang tối.
// Thẻ <img> nằm sẵn trong HTML nên trình duyệt tải nó lúc dựng DOM, còn
// options.js là module nên chạy sau. Ảnh hỏng nhanh thì sự kiện 'error' đã
// bắn xong trước khi có ai nghe — chỉ nghe sự kiện là bỏ lọt đúng ca đó.
check('thiếu ảnh thì hỏi lại trạng thái, không chỉ nghe sự kiện error',
  optJs.includes('img.complete') && optJs.includes('img.naturalWidth'));
check('và vẫn nghe error cho ảnh còn đang tải',
  optJs.includes("img.addEventListener('error'"));
check('thiếu ảnh thì bỏ luôn nền trắng, không để ô trống',
  optJs.includes("classList.add('empty')"));

console.log('');
console.log('[26] Trang thiết lập phải gọn trong một màn hình');
const setupHtml = rf(new URL('../src/setup.html', import.meta.url), 'utf8');
const setupJs = rf(new URL('../src/setup.js', import.meta.url), 'utf8');
const css = rf(new URL('../src/style.css', import.meta.url), 'utf8');

// Xếp dọc thì phần giới thiệu đẩy ô mật khẩu xuống dưới mép màn hình, và
// người vừa cài phải cuộn mới thấy thứ duy nhất họ cần chạm tới.
check('chia hai cột: giới thiệu bên trái, biểu mẫu bên phải',
  setupHtml.includes('class="setup-grid"') &&
  setupHtml.includes('class="setup-intro"') &&
  setupHtml.includes('class="setup-form"'));
check('cột phải rộng cố định, biểu mẫu không dãn theo cột trái',
  /\.setup-grid\s*{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s*\d+px/.test(css));
check('màn hẹp thì về một cột',
  /@media[^{]*max-width:\s*900px[^{]*{[\s\S]*?\.setup-grid\s*{\s*grid-template-columns:\s*1fr/.test(css));

// Biểu tượng nằm cạnh chữ, không nằm trên: xếp dọc ba thẻ kiểu cũ tốn thêm
// chừng 200px chiều cao — đúng phần khiến trang phải cuộn.
check('ba trụ cột xếp dạng hàng ngang, không phải thẻ chồng dọc',
  setupHtml.includes('class="feats"') && !setupHtml.includes('<div class="cards">'));

// Lời hứa là "xong trong 10 giây". Mở sẵn bốn ô cài đặt là phá lời hứa đó
// ngay trước mắt người dùng, và cũng là đẩy nút Lưu ra khỏi màn hình.
check('phần nâng cao gập lại theo mặc định',
  /<div id="more" class="hidden">/.test(setupHtml) &&
  /aria-expanded="false"/.test(setupHtml));
check('nút mở nâng cao đổi cả aria-expanded, không chỉ đổi lớp',
  setupJs.includes("setAttribute('aria-expanded'"));

// Chỉ còn hai ô bắt buộc trên màn hình đầu.
const step1 = setupHtml.slice(setupHtml.indexOf('id="step-1"'), setupHtml.indexOf('id="more"'));
check('màn hình đầu chỉ có hai ô mật khẩu',
  (step1.match(/<input /g) || []).length === 2, String((step1.match(/<input /g) || []).length));

console.log('');
console.log('[27] Chặn bằng block, không xin quyền trên mọi trang');
// Hành động redirect của DNR bắt buộc host permission cho mọi URL bị chuyển
// hướng, tức <all_urls> — store gắn cờ "đánh giá chuyên sâu" và màn hình cài
// đặt hiện "đọc và thay đổi mọi dữ liệu trên mọi trang web". block thì không
// cần quyền máy chủ nào; việc đưa tab sang trang khóa do tabs.update lo.
const rules = JSON.parse(rf(new URL('../rules/lock.json', import.meta.url), 'utf8'));
check('ruleset chỉ chặn, không chuyển hướng', rules.every((r) => r.action.type === 'block'));
check('ruleset chặn mọi điều hướng chính',
  rules.some((r) => r.condition.urlFilter === '*' && r.condition.resourceTypes.includes('main_frame')));
const hosts = manifest.host_permissions || [];
check('không còn <all_urls> hay ký tự đại diện cho mọi trang',
  !hosts.some((h) => h === '<all_urls>' || /^\*:|:\/\/\*\//.test(h)), hosts.join(' '));
check('chỉ xin đúng ba địa chỉ gửi cảnh báo',
  ['script.google.com', 'script.googleusercontent.com', 'api.ipify.org']
    .every((h) => hosts.includes(`https://${h}/*`)) && hosts.length === 3, hosts.join(' '));
check('không còn web_accessible_resources (chỉ redirect mới cần)',
  manifest.web_accessible_resources === undefined);

console.log('');
console.log('[28] Tab khôi phục tới trễ lúc khởi động được giữ URL');
await session.clear();
tabs = tabs.filter((t) => !t.incognito);
tabs.forEach((t) => { t.url = 'https://mail.google.com/'; });
await listeners.startup();
await wait(50);
check('khởi động xong là đang khóa', (await send({ type: 'state' })).locked === true);
check('đặt khoảng ân hạn khôi phục',
  ((await session.get('restoreUntil')).restoreUntil || 0) > Date.now());

// Tab của phiên trước tới sau lúc doLock quét: bị block nên vẫn mang URL gốc.
const late = addTab('https://tre.example/doc');
await listeners.tabUpdated(late.id, { url: late.url, status: 'loading' }, { ...late });
await wait(30);
check('tab tới trễ thành trang khóa, không bị đóng', tabById(late.id)?.url === LOCK_URL, tabById(late.id)?.url);
check('URL của tab tới trễ được ghi để trả về',
  ((await session.get('savedTabs')).savedTabs || {})[late.id] === 'https://tre.example/doc');

// Tab tới đúng lúc doLock đang quét: trước đây cờ locking làm nó bị bỏ qua,
// với block thì nó sẽ đứng mãi ở trang báo chặn.
await session.set({ locking: true });
const mid = addTab('https://giua.example/');
await listeners.tabUpdated(mid.id, { url: mid.url, status: 'loading' }, { ...mid });
await wait(30);
await session.remove('locking');
check('tab tới giữa lúc đang quét vẫn được xử lý', tabById(mid.id)?.url === LOCK_URL, tabById(mid.id)?.url);

// Hết ân hạn: tab mới là tab lạ, đóng như cũ và không ghi URL.
await session.set({ restoreUntil: Date.now() - 1 });
const stray = addTab('https://la.example/');
await listeners.tabUpdated(stray.id, { url: stray.url, status: 'loading' }, { ...stray });
await wait(30);
check('hết ân hạn thì tab mới bị đóng', tabById(stray.id) === undefined);
check('URL tab lạ không lọt vào bản đồ khôi phục',
  !JSON.stringify((await session.get('savedTabs')).savedTabs || {}).includes('la.example'));

await clearGuard();
await send({ type: 'unlock', password: 'matkhaumoi456' });
await wait(30);
check('mở khóa xong, tab tới trễ về đúng URL cũ', tabById(late.id)?.url === 'https://tre.example/doc', tabById(late.id)?.url);
check('tab tới giữa lúc quét cũng về đúng URL cũ', tabById(mid.id)?.url === 'https://giua.example/', tabById(mid.id)?.url);
check('mở khóa thì xóa khoảng ân hạn', (await session.get('restoreUntil')).restoreUntil === undefined);

// Khóa tay không có ân hạn: tab mới mở lúc đang khóa vẫn bị đóng ngay.
await send({ type: 'lock', reason: 'manual' });
const manualNew = addTab('https://moi.example/');
await listeners.tabUpdated(manualNew.id, { url: manualNew.url, status: 'loading' }, { ...manualNew });
await wait(30);
check('khóa tay: tab mới bị đóng, không được giữ URL', tabById(manualNew.id) === undefined);

console.log(`\n=== ${pass} pass, ${fail} fail ===`);
process.exit(fail ? 1 : 0);

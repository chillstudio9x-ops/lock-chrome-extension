// Service worker: nguồn sự thật duy nhất cho trạng thái khóa.
// Mọi trạng thái nằm ở storage, không nằm ở biến toàn cục, vì Manifest V3 cho
// service worker ngủ sau khoảng 30 giây.

import { derive, equal, randomB64, randomCode, normalizeCode, DEFAULT_ITERATIONS } from './lib/crypto.js';
import {
  readState, write, patchSettings, patchAuth, patchGuard, writeLog, resetAll,
  DEFAULT_SETTINGS, DEFAULT_GUARD
} from './lib/store.js';
import { queueAlert, flushPending, sendTest } from './lib/alert.js';

const RULESET = 'lock_rules';
const LOCK_URL = chrome.runtime.getURL('src/lock.html');
const SETUP_URL = chrome.runtime.getURL('src/setup.html');
const OPTIONS_URL = chrome.runtime.getURL('src/options.html');

// Thời gian chờ sau khi đã chạm ngưỡng cảnh báo, đơn vị giây.
// Trước ngưỡng thì không bắt chờ, nhờ vậy người dùng luôn gõ đủ số lần đã đặt
// và cảnh báo email chắc chắn được kích hoạt.
const BACKOFF_SECONDS = [30, 60, 300, 900, 1800];

// Hai ngưỡng khác nhau, cố ý:
//   settings.lockoutAfter -> gõ sai bao nhiêu lần thì bắt chờ (mặc định 5)
//   settings.maxAttempts  -> gõ sai bao nhiêu lần thì gửi email (mặc định 5)
// Tách ra vì gõ sai vài lần là chuyện thường của chính chủ, còn email thì nên
// đi trước lúc bắt đầu làm phiền họ bằng đồng hồ đếm ngược.
function lockoutSeconds(attempts, lockoutAfter) {
  if (attempts < lockoutAfter) return 0;
  return BACKOFF_SECONDS[Math.min(attempts - lockoutAfter, BACKOFF_SECONDS.length - 1)];
}

const OPTIONS_GATE_MS = 30 * 60 * 1000;

// Khoảng ân hạn sau khi khóa lúc khởi động: tab khôi phục tới trễ trong
// khoảng này được giữ URL để trả về sau khi mở khóa (xem guardTab).
const RESTORE_GRACE_MS = 20 * 1000;

const MIN_PASSWORD_LENGTH = 6;

/* ------------------------------------------------------------------ trạng thái */

async function isLocked() {
  const { settings } = await readState();
  if (!settings.isConfigured) return false;
  const { unlockedAt } = await chrome.storage.session.get('unlockedAt');
  return !unlockedAt; // không có dấu mở khóa trong phiên này = đang khóa
}

async function setRuleset(on) {
  try {
    await chrome.declarativeNetRequest.updateEnabledRulesets(
      on ? { enableRulesetIds: [RULESET] } : { disableRulesetIds: [RULESET] }
    );
  } catch {
    // Ruleset đã ở đúng trạng thái.
  }
}

function applyIdle(settings) {
  if (!settings.idleMinutes) return;
  try {
    chrome.idle.setDetectionInterval(Math.max(15, settings.idleMinutes * 60));
  } catch {
    // Giá trị ngoài khoảng cho phép.
  }
}

function applyUninstallUrl(settings) {
  try {
    if (settings.alertEnabled && settings.alertEndpoint) {
      const sep = settings.alertEndpoint.includes('?') ? '&' : '?';
      chrome.runtime.setUninstallURL(
        settings.alertEndpoint + sep + 'event=uninstall&token=' + encodeURIComponent(settings.alertToken || '')
      );
    } else {
      chrome.runtime.setUninstallURL('');
    }
  } catch {
    // URL không hợp lệ.
  }
}

/* ------------------------------------------------------------------ ẩn danh */

// Cửa sổ ẩn danh mở lúc đang khóa thì đóng cả cửa sổ, không cố vẽ trang khóa
// vào đó: ở chế độ spanning, trang extension nằm trong cửa sổ ẩn danh vẫn chạy
// bằng hồ sơ thường, vừa thừa vừa dễ sai trạng thái. Đóng là dứt điểm.
//
// Toàn bộ việc này chỉ chạy được khi người dùng đã bật "Cho phép ở chế độ ẩn
// danh". Chưa bật thì Chrome không gửi một sự kiện nào về cửa sổ ẩn danh, và
// không API nào tự bật hộ được — nên phần bắt buộc nằm ở trang thiết lập.
async function killIncognito(windowId) {
  try {
    await chrome.windows.remove(windowId);
    return true;
  } catch {
    // Không đóng được cả cửa sổ thì đóng từng tab trong đó.
    try {
      const tabs = await chrome.tabs.query({ windowId });
      for (const t of tabs) {
        try { await chrome.tabs.remove(t.id); } catch { /* tab đã đóng */ }
      }
      return true;
    } catch {
      return false;
    }
  }
}

/* ------------------------------------------------------------------ khóa / mở */

async function doLock(reason = 'manual') {
  const { settings } = await readState();
  if (!settings.isConfigured) return;

  await setRuleset(true);
  await chrome.storage.session.set({ locking: true });

  const saved = {};
  try {
    const tabs = await chrome.tabs.query({});

    // Ẩn danh đi trước và đi riêng: đóng cả cửa sổ, không chuyển sang trang
    // khóa và tuyệt đối không ghi URL vào saved — bản đồ đó sống tới khi tắt
    // Chrome, mà đặc điểm của phiên ẩn danh là không để lại gì.
    const incognitoWindows = new Set(tabs.filter((t) => t.incognito).map((t) => t.windowId));
    for (const windowId of incognitoWindows) await killIncognito(windowId);

    for (const tab of tabs) {
      if (tab.incognito) continue;
      const url = tab.url || tab.pendingUrl || '';
      if (!url || url.startsWith(LOCK_URL)) continue;
      // Chỉ những URL điều hướng lại được mới đáng lưu; chrome:// thì không.
      if (/^(https?|file):/i.test(url)) saved[tab.id] = url;
      try {
        await chrome.tabs.update(tab.id, { url: LOCK_URL });
      } catch {
        try { await chrome.tabs.remove(tab.id); } catch { /* tab đã đóng */ }
      }
    }
  } finally {
    // Dù có lỗi giữa chừng, cờ này phải được gỡ, nếu không tab mới hết bị chặn.
    await chrome.storage.session.remove('locking');
  }

  await chrome.storage.session.remove(['unlockedAt', 'optionsAuthAt']);
  // Gộp, không ghi đè: lúc khởi động, guardTab có thể đã ghi URL của tab
  // khôi phục tới trong lúc doLock đang quét.
  const { savedTabs: earlier = {} } = await chrome.storage.session.get('savedTabs');
  await chrome.storage.session.set({ savedTabs: { ...earlier, ...saved }, booted: true });
  await writeLog('lock', reason);
}

async function doUnlock(reason = 'password') {
  await setRuleset(false);

  const { savedTabs = {} } = await chrome.storage.session.get('savedTabs');
  // Đặt dấu mở khóa TRƯỚC khi khôi phục tab, nếu không listener sẽ chặn lại.
  await chrome.storage.session.set({ unlockedAt: Date.now(), booted: true });
  await chrome.storage.session.remove(['savedTabs', 'restoreUntil']);

  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    const url = savedTabs[tab.id];
    if (url) {
      chrome.tabs.update(tab.id, { url }).catch(() => {});
    } else if ((tab.url || '').startsWith(LOCK_URL)) {
      // Tab khóa không có URL cũ để trả về: thay bằng một tab trống.
      chrome.tabs
        .create({ windowId: tab.windowId, active: tab.active })
        .then(() => chrome.tabs.remove(tab.id))
        .catch(() => {});
    }
  }

  await patchGuard({ failedAttempts: 0, lockedUntil: null });
  await writeLog('unlock', reason);
  await nudgeIncognito();
}

// Quyền ẩn danh là thứ duy nhất trong sản phẩm này mà extension không tự bật
// được: Chrome bắt người dùng gạt công tắc bằng tay. Nếu thiếu, việc chặn cửa
// sổ ẩn danh im lặng không chạy, mà màn hình khóa thì không được phép nói ra
// điều đó — nói tức là chỉ đường thoát cho người lạ. Nên chỗ nhắc là ngay sau
// khi mở khóa, mỗi phiên Chrome một lần.
async function nudgeIncognito() {
  const { settings } = await readState();
  if (!settings.isConfigured || settings.incognitoAck) return;
  if (await incognitoAllowed()) return;

  const { incognitoNudged } = await chrome.storage.session.get('incognitoNudged');
  if (incognitoNudged) return;
  await chrome.storage.session.set({ incognitoNudged: true });

  try {
    await chrome.tabs.create({ url: 'chrome://extensions/?id=' + chrome.runtime.id });
  } catch { /* không mở được thì thôi, popup vẫn còn dòng cảnh báo */ }
}

/* ------------------------------------------------------------------ khởi động */

let bootPromise = null;

function ensureBooted() {
  if (!bootPromise) bootPromise = boot();
  return bootPromise;
}

// Chạy đúng một lần mỗi phiên Chrome, dù sự kiện nào đánh thức service worker trước.
async function boot() {
  const { settings } = await readState();
  const { booted } = await chrome.storage.session.get('booted');

  if (!booted) {
    if (settings.isConfigured && settings.lockOnStartup) {
      // Bật chặn trước khi dọn tab. Đây là khoảnh khắc duy nhất mà một request
      // lọt lưới là lộ nội dung thật, vì người dùng còn chưa nhập gì cả.
      await setRuleset(true);
      await chrome.storage.session.set({ restoreUntil: Date.now() + RESTORE_GRACE_MS });
      await doLock('startup');
    } else {
      await chrome.storage.session.set({ unlockedAt: Date.now() });
    }
    await chrome.storage.session.set({ booted: true });
  }

  applyIdle(settings);
  applyUninstallUrl(settings);
  chrome.alarms.create('flush-alerts', { periodInMinutes: 5 });
  flushPending();
}

/* ------------------------------------------------------------------ sự kiện */

chrome.runtime.onInstalled.addListener(async () => {
  await ensureBooted();
  const { settings } = await readState();
  if (!settings.isConfigured) chrome.tabs.create({ url: SETUP_URL });
});

chrome.runtime.onStartup.addListener(() => {
  // Chrome vừa khởi động: bỏ kết quả boot đã nhớ trong bộ nhớ service worker,
  // trạng thái thật nằm ở storage.session và lúc này nó đang rỗng.
  bootPromise = null;
  return ensureBooted();
});

async function guardTab(tab, url) {
  await ensureBooted();
  if (!(await isLocked())) return;

  const tabId = tab.id;

  // Tab ẩn danh bị chặn trước mọi thứ khác, kể cả khi chưa có URL nào: trang
  // tab mới của chế độ ẩn danh không phát request nào nên DNR không thấy nó,
  // chỉ sự kiện tab/window mới chặn được. Cũng không xét cờ locking ở đây —
  // doLock không đụng tới cửa sổ ẩn danh, nên không có gì để nhường.
  if (tab.incognito) {
    await killIncognito(tab.windowId);
    return;
  }

  if (!url || url.startsWith(LOCK_URL)) return;

  // Ngay sau khi Chrome khởi động, tab của phiên trước còn đang được khôi
  // phục dần, nhiều cái tới trong lúc hoặc sau lúc doLock quét. Ruleset chỉ
  // chặn (block) chứ không chuyển hướng, nên tab bị chặn vẫn giữ URL gốc: ghi
  // URL đó vào bản đồ khôi phục và biến chính tab đó thành trang khóa, thay vì
  // đóng nó như một tab lạ. Khối này đứng trước cờ locking vì tab tới giữa
  // lúc doLock đang quét không nằm trong danh sách nó đã lấy. Hết khoảng ân
  // hạn thì tab mới lại bị đóng như cũ.
  const { restoreUntil, savedTabs = {} } = await chrome.storage.session.get(['restoreUntil', 'savedTabs']);
  if (restoreUntil && Date.now() < restoreUntil && /^(https?|file):/i.test(url)) {
    savedTabs[tabId] = url;
    await chrome.storage.session.set({ savedTabs });
    try {
      await chrome.tabs.update(tabId, { url: LOCK_URL });
    } catch {
      try { await chrome.tabs.remove(tabId); } catch { /* tab đã đóng */ }
    }
    return;
  }

  // Đang trong lúc doLock chuyển tab thì để yên cho nó làm.
  const { locking } = await chrome.storage.session.get('locking');
  if (locking) return;

  const tabs = await chrome.tabs.query({});
  const open = tabs.find((t) => t.id !== tabId && !t.incognito && (t.url || '').startsWith(LOCK_URL));

  if (open) {
    // Đã có trang khóa rồi: đóng tab vừa mở thay vì mở thêm một trang khóa nữa.
    try { await chrome.tabs.remove(tabId); } catch { /* tab đã đóng */ }
    try {
      await chrome.tabs.update(open.id, { active: true });
      await chrome.windows.update(open.windowId, { focused: true });
    } catch { /* cửa sổ đã đóng */ }
    return;
  }

  try {
    await chrome.tabs.update(tabId, { url: LOCK_URL });
  } catch {
    try { await chrome.tabs.remove(tabId); } catch { /* tab đã đóng */ }
  }
}

chrome.tabs.onCreated.addListener((tab) => {
  guardTab(tab, tab.pendingUrl || tab.url || '');
});

chrome.tabs.onUpdated.addListener((tabId, info, tab) => {
  // Tab ẩn danh phải qua cửa kể cả khi chưa có URL: trang ẩn danh mặc định
  // không sinh sự kiện url nào.
  if (!tab.incognito && !info.url && info.status !== 'loading') return;
  guardTab(tab || { id: tabId }, info.url || tab.pendingUrl || tab.url || '');
});

// Cửa sổ ẩn danh mở trong lúc đang khóa thì đóng ngay, cùng đường với tab ẩn
// danh ở trên. Hai sự kiện cùng bắn cho một cửa sổ mới là chuyện bình thường;
// cái nào tới trước thì đóng, cái còn lại thấy cửa sổ đã mất và im lặng.
chrome.windows.onCreated.addListener(async (win) => {
  if (!win.incognito) return;
  await ensureBooted();
  if (!(await isLocked())) return;
  await killIncognito(win.id);
});

// Đóng cửa sổ cuối cùng: bật sẵn ruleset để lần mở Chrome sau bị chặn ngay từ
// request đầu tiên, không phải chờ service worker thức dậy.
chrome.windows.onRemoved.addListener(async () => {
  const windows = await chrome.windows.getAll();
  if (windows.length) return;
  const { settings } = await readState();
  if (settings.isConfigured && settings.lockOnStartup) await setRuleset(true);
});

chrome.commands.onCommand.addListener(async (command) => {
  await ensureBooted();
  if (command !== 'lock-now') return;
  if (!(await isLocked())) await doLock('hotkey');
});

chrome.idle.onStateChanged.addListener(async (state) => {
  await ensureBooted();
  const { settings } = await readState();
  if (!settings.isConfigured || !settings.idleMinutes) return;
  if (state !== 'idle' && state !== 'locked') return;
  if (!(await isLocked())) await doLock('idle');
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'flush-alerts') flushPending();
});

/* ------------------------------------------------------------------ xác thực */

async function attemptUnlock(password) {
  const { settings, auth, guard } = await readState();
  if (!settings.isConfigured) return { ok: false, error: 'not-configured' };

  const now = Date.now();
  if (guard.lockedUntil && now < guard.lockedUntil) {
    return { ok: false, lockedUntil: guard.lockedUntil, attempts: guard.failedAttempts };
  }

  const candidate = await derive(password, auth.salt, auth.iterations);

  if (equal(candidate, auth.verifier)) {
    await doUnlock('password');
    return { ok: true };
  }

  // Mật khẩu ép buộc: mở khóa như bình thường nhưng lặng lẽ gửi cảnh báo.
  // Không ghi nhật ký cục bộ, vì người vừa mở khóa sẽ đọc được nhật ký đó.
  if (auth.duressVerifier && equal(candidate, auth.duressVerifier)) {
    await doUnlock('password');
    await queueAlert('duress', 0);
    return { ok: true };
  }

  const attempts = guard.failedAttempts + 1;
  const delay = lockoutSeconds(attempts, settings.lockoutAfter);
  const lockedUntil = delay ? now + delay * 1000 : null;
  await patchGuard({ failedAttempts: attempts, lockedUntil });
  await writeLog('failed', String(attempts));

  // Chờ xếp hàng xong rồi mới trả lời: nếu Chrome tắt service worker ngay sau
  // đó, cảnh báo vẫn nằm trong storage và được gửi lại.
  //
  // Và ghi kết quả vào nhật ký. Trước đây queueAlert có thể bỏ qua lặng lẽ vì
  // công tắc chưa bật hoặc còn trong thời gian chờ, mà người dùng thì vừa gõ
  // sai đủ số lần và đang đợi mail — không có chỗ nào cho họ biết vì sao.
  if (attempts >= settings.maxAttempts) {
    const queued = await queueAlert('failed-attempts', attempts);
    await writeLog('alert', queued.ok ? 'queued' : (queued.skipped || 'error'));
  }

  return { ok: false, attempts, lockedUntil, remaining: Math.max(0, settings.maxAttempts - attempts) };
}

async function attemptRecovery(rawCode) {
  const { settings, auth, guard } = await readState();
  if (!settings.isConfigured || !auth.recoveryVerifier) return { ok: false };

  const now = Date.now();
  if (guard.lockedUntil && now < guard.lockedUntil) {
    return { ok: false, lockedUntil: guard.lockedUntil };
  }

  const candidate = await derive(normalizeCode(rawCode), auth.recoverySalt, auth.iterations);
  if (!equal(candidate, auth.recoveryVerifier)) {
    const attempts = guard.failedAttempts + 1;
    const delay = lockoutSeconds(attempts, settings.lockoutAfter);
    await patchGuard({ failedAttempts: attempts, lockedUntil: delay ? now + delay * 1000 : null });
    return { ok: false, attempts };
  }

  // Mã dùng một lần: vô hiệu ngay, rồi ép người dùng đặt mật khẩu mới.
  await patchAuth({ recoveryVerifier: '', recoverySalt: '' });
  await chrome.storage.session.set({ forceChange: true, optionsAuthAt: Date.now() });
  await doUnlock('recovery');
  await queueAlert('recovery', 0);
  chrome.tabs.create({ url: OPTIONS_URL });
  return { ok: true };
}

async function doSetup(input) {
  const password = String(input.password || '');
  if (password.length < MIN_PASSWORD_LENGTH) return { ok: false, error: 'password-too-short' };

  const salt = randomB64(16);
  const recoverySalt = randomB64(16);
  const iterations = DEFAULT_ITERATIONS;
  const code = randomCode();

  await write({
    auth: {
      salt,
      verifier: await derive(password, salt, iterations),
      duressVerifier: null,
      recoverySalt,
      recoveryVerifier: await derive(normalizeCode(code), recoverySalt, iterations),
      iterations
    },
    settings: {
      ...DEFAULT_SETTINGS,
      isConfigured: true,
      lockOnStartup: input.lockOnStartup !== false,
      idleMinutes: Number(input.idleMinutes) || 0,
      maxAttempts: Number(input.maxAttempts) || 5,
      lockoutAfter: Number(input.lockoutAfter) || 5,
      hintEnabled: Boolean(input.hintEnabled && input.hint),
      hint: String(input.hint || '').slice(0, 120),
      // Chỉ bật được khi người dùng đã thử bật quyền ẩn danh mà máy không cho
      // (ví dụ chế độ ẩn danh bị chính sách tắt hẳn). Ghi lại để không nhắc lại.
      incognitoAck: Boolean(input.incognitoAck)
    },
    guard: { ...DEFAULT_GUARD },
    log: []
  });

  await chrome.storage.session.set({ unlockedAt: Date.now(), booted: true });
  const { settings } = await readState();
  applyIdle(settings);
  await writeLog('setup', '');
  return { ok: true, code };
}

/* ------------------------------------------------------------------ cài đặt */

async function incognitoAllowed() {
  try {
    return await chrome.extension.isAllowedIncognitoAccess();
  } catch {
    return true; // không kiểm tra được thì đừng dọa người dùng
  }
}

async function gateOpen() {
  const { optionsAuthAt, forceChange } = await chrome.storage.session.get(['optionsAuthAt', 'forceChange']);
  if (forceChange) return true;
  return Boolean(optionsAuthAt && Date.now() - optionsAuthAt < OPTIONS_GATE_MS);
}

async function requireGate() {
  if (!(await gateOpen())) throw new Error('locked-out');
  // Hạn trượt: còn thao tác trong trang cài đặt thì cổng còn mở.
  await chrome.storage.session.set({ optionsAuthAt: Date.now() });
}

async function verifyMaster(password) {
  const { auth } = await readState();
  if (!auth.verifier) return false;
  return equal(await derive(password, auth.salt, auth.iterations), auth.verifier);
}

async function changePassword({ oldPassword, newPassword }) {
  const { forceChange } = await chrome.storage.session.get('forceChange');
  if (!forceChange && !(await verifyMaster(oldPassword))) {
    return { ok: false, error: 'wrong-current-password' };
  }
  if (String(newPassword || '').length < MIN_PASSWORD_LENGTH) {
    return { ok: false, error: 'password-too-short' };
  }

  const salt = randomB64(16);
  const recoverySalt = randomB64(16);
  const iterations = DEFAULT_ITERATIONS;
  const code = randomCode();

  await patchAuth({
    salt,
    verifier: await derive(newPassword, salt, iterations),
    duressVerifier: null, // mật khẩu ép buộc cũ băm theo salt cũ nên phải đặt lại
    recoverySalt,
    recoveryVerifier: await derive(normalizeCode(code), recoverySalt, iterations),
    iterations
  });

  await chrome.storage.session.remove('forceChange');
  await chrome.storage.session.set({ optionsAuthAt: Date.now() });
  await writeLog('password-changed', '');
  return { ok: true, code };
}

async function setDuress(password) {
  await requireGate();
  const { auth } = await readState();
  if (!password) {
    await patchAuth({ duressVerifier: null });
    return { ok: true, enabled: false };
  }
  const verifier = await derive(password, auth.salt, auth.iterations);
  if (equal(verifier, auth.verifier)) {
    return { ok: false, error: 'duress-same-as-master' };
  }
  await patchAuth({ duressVerifier: verifier });
  return { ok: true, enabled: true };
}

async function regenerateRecovery() {
  await requireGate();
  const recoverySalt = randomB64(16);
  const code = randomCode();
  const { auth } = await readState();
  await patchAuth({
    recoverySalt,
    recoveryVerifier: await derive(normalizeCode(code), recoverySalt, auth.iterations)
  });
  await writeLog('recovery-regenerated', '');
  return { ok: true, code };
}

async function saveSettings(input) {
  await requireGate();

  // Vừa sửa cấu hình email thì gần như chắc chắn là sắp thử lại. Xóa mốc
  // chờ để lần cảnh báo kế tiếp không bị cooldown nuốt mất — đó là cái bẫy
  // làm người ta tưởng cấu hình sai trong khi nó đúng.
  const before = await readState();
  const mailChanged =
    before.settings.alertEndpoint !== String(input.alertEndpoint || '').trim() ||
    before.settings.alertToken !== String(input.alertToken || '').trim() ||
    before.settings.alertEnabled !== Boolean(input.alertEnabled && input.alertEndpoint);
  if (mailChanged) await patchGuard({ lastAlertAt: null });

  const next = await patchSettings({
    lockOnStartup: Boolean(input.lockOnStartup),
    idleMinutes: Number(input.idleMinutes) || 0,
    maxAttempts: Math.max(1, Number(input.maxAttempts) || 5),
    lockoutAfter: Math.max(1, Number(input.lockoutAfter) || 5),
    hintEnabled: Boolean(input.hintEnabled && input.hint),
    hint: String(input.hint || '').slice(0, 120),
    alertEnabled: Boolean(input.alertEnabled && input.alertEndpoint),
    alertEndpoint: String(input.alertEndpoint || '').trim(),
    alertToken: String(input.alertToken || '').trim(),
    alertCooldownMinutes: Math.max(0, Number(input.alertCooldownMinutes) || 0)
  });
  applyIdle(next);
  applyUninstallUrl(next);
  return { ok: true };
}

// "Gửi thử" đi thẳng ra mạng, bỏ qua mọi cửa — tiện để kiểm tra endpoint,
// nhưng vì thế nó không chứng minh được cảnh báo thật sẽ đi. Hàm này chạy
// ĐÚNG đường của một lần nhập sai thật: qua công tắc bật/tắt, qua thời gian
// chờ, qua hàng đợi, rồi mới ra mạng — và nói lại chính xác nó dừng ở đâu.
async function testRealAlert() {
  await requireGate();
  const { settings } = await readState();
  if (!settings.alertEndpoint) return { ok: false, error: 'no-endpoint' };

  const queued = await queueAlert('failed-attempts', settings.maxAttempts);
  await writeLog('alert', queued.ok ? 'queued' : (queued.skipped || 'error'));
  if (!queued.ok) return { ok: false, error: 'alert-' + (queued.skipped || 'error') };

  // queueAlert gọi flushPending mà không chờ; ở đây phải chờ mới trả lời được.
  await flushPending();

  const { guard } = await readState();
  if (guard.pendingAlerts.length) {
    return { ok: false, error: guard.lastError || 'send-failed', queued: true };
  }
  return { ok: true };
}

/* ------------------------------------------------------------------ messages */

async function handle(msg) {
  await ensureBooted();

  switch (msg.type) {
    case 'state': {
      const { settings, auth, guard } = await readState();
      const { forceChange } = await chrome.storage.session.get('forceChange');
      return {
        ok: true,
        configured: settings.isConfigured,
        locked: await isLocked(),
        lockedUntil: guard.lockedUntil,
        attempts: guard.failedAttempts,
        maxAttempts: settings.maxAttempts,
        hintAvailable: Boolean(settings.hintEnabled && settings.hint),
        incognitoAllowed: await incognitoAllowed(),
        recoveryAvailable: Boolean(auth.recoveryVerifier),
        forceChange: Boolean(forceChange)
      };
    }

    case 'hint': {
      const { settings } = await readState();
      if (!settings.hintEnabled || !settings.hint) return { ok: false };
      return { ok: true, hint: settings.hint };
    }

    case 'unlock':
      return attemptUnlock(String(msg.password || ''));

    case 'recover':
      return attemptRecovery(msg.code);

    case 'lock':
      if (!(await isLocked())) await doLock(msg.reason || 'manual');
      return { ok: true };

    case 'setup':
      return doSetup(msg.payload || {});

    // Phím tắt do Chrome quản lý, extension chỉ đọc được chứ không gán được.
    case 'shortcut': {
      const all = await chrome.commands.getAll();
      const cmd = all.find((c) => c.name === 'lock-now');
      return { ok: true, shortcut: (cmd && cmd.shortcut) || '' };
    }

    // Trang thiết lập hỏi lại sau khi người dùng vừa gạt công tắc.
    case 'incognito':
      return { ok: true, allowed: await incognitoAllowed() };

    // Trang chi tiết extension, nơi có công tắc "Cho phép ở chế độ ẩn danh".
    case 'open-details': {
      try {
        await chrome.tabs.create({ url: 'chrome://extensions/?id=' + chrome.runtime.id });
        return { ok: true };
      } catch {
        return { ok: false, error: 'cannot-open' };
      }
    }

    case 'open-shortcuts': {
      try {
        await chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
        return { ok: true };
      } catch {
        return { ok: false, error: 'cannot-open' };
      }
    }

    case 'options:gate': {
      if (await verifyMaster(String(msg.password || ''))) {
        await chrome.storage.session.set({ optionsAuthAt: Date.now() });
        return { ok: true };
      }
      return { ok: false, error: 'wrong-password' };
    }

    case 'options:read': {
      await requireGate();
      const { settings, auth, guard, log } = await readState();
      return {
        ok: true,
        settings,
        duressEnabled: Boolean(auth.duressVerifier),
        recoveryAvailable: Boolean(auth.recoveryVerifier),
        incognitoAllowed: await incognitoAllowed(),
        alert: {
          lastSentAt: guard.lastSentAt,
          pending: guard.pendingAlerts.length,
          lastError: guard.lastError,
          lastErrorAt: guard.lastErrorAt
        },
        log
      };
    }

    case 'options:save':
      return saveSettings(msg.payload || {});

    case 'options:change-password':
      return changePassword(msg.payload || {});

    case 'options:duress':
      return setDuress(String(msg.password || ''));

    case 'options:recovery':
      return regenerateRecovery();

    case 'options:test-alert':
      await requireGate();
      return sendTest();

    case 'options:test-real':
      return testRealAlert();

    case 'options:reset': {
      await requireGate();
      await setRuleset(false);
      await resetAll();
      bootPromise = null;
      chrome.tabs.create({ url: SETUP_URL });
      return { ok: true };
    }

    default:
      return { ok: false, error: 'unknown-message' };
  }
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  handle(msg || {}).then(sendResponse, (err) => sendResponse({ ok: false, error: String(err.message || err) }));
  return true; // giữ kênh mở cho phản hồi bất đồng bộ
});

ensureBooted();

import { loadLang, applyI18n, mountLangSwitch, t, getLocale, richText } from './lib/i18n.js';

const $ = (id) => document.getElementById(id);
const send = (payload) => chrome.runtime.sendMessage(payload);

let forceChange = false;

// Nội dung người dùng vừa gõ, giữ lại nếu phiên xác thực hết hạn giữa chừng.
let pendingSettings = null;

// Code dán vào script.google.com. Đọc thẳng từ server/apps-script.gs trong
// gói extension, chứ không giữ một bản sao ở đây: hai bản chép tay sẽ lệch
// nhau, và bản lệch là bản người dùng dán đi.
//
// Nội dung email viết sẵn song ngữ ngay trong script, không theo ngôn ngữ đang
// chọn ở đây — cảnh báo có thể tới tay bạn ở máy khác hoặc hộp thư dùng chung.
async function appsScript() {
  const res = await fetch(chrome.runtime.getURL('server/apps-script.gs'));
  if (!res.ok) throw new Error('cannot-read-script');
  return res.text();
}

/* ------------------------------------------------------------------ tiện ích */

function show(id) {
  for (const key of ['gate', 'empty', 'panel']) $(key).classList.toggle('hidden', key !== id);
}

function setMsg(id, key, kind = 'error', vars) {
  const el = $(id);
  el.textContent = key ? t(key, vars) : '';
  el.className = 'msg ' + (key ? kind : '');
}

function errText(code) {
  const key = 'err.' + (code || 'unknown');
  const text = t(key);
  return text === key ? code : text; // lỗi mạng thô thì hiện nguyên văn
}

function showCode(code) {
  $('code').textContent = code;
  $('code-box').classList.remove('hidden');
  $('code-box').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/* ------------------------------------------------------------------ menu trái */

// Chỉ hai mục này có cài đặt để lưu, nên thanh Lưu chỉ hiện ở đó.
const SAVEABLE = ['lock', 'security'];
const LAST_SECTION = 'lockchrome.section';

function showSection(name) {
  for (const sec of document.querySelectorAll('[data-section]')) {
    sec.classList.toggle('hidden', sec.dataset.section !== name);
  }
  for (const nav of document.querySelectorAll('.nav')) {
    nav.classList.toggle('on', nav.dataset.goto === name);
  }
  $('savebar').classList.toggle('hidden', !SAVEABLE.includes(name));

  // Vùng nội dung cuộn riêng, nên nó giữ nguyên vị trí cuộn của mục cũ. Đọc
  // mục dài rồi sang mục khác mà vẫn ở lưng chừng thì trông như trang lỗi.
  const main = document.querySelector('.main');
  if (main) main.scrollTop = 0;

  try { sessionStorage.setItem(LAST_SECTION, name); } catch { /* chế độ ẩn danh */ }
}

document.addEventListener('click', (e) => {
  const nav = e.target.closest('.nav');
  if (nav) showSection(nav.dataset.goto);
});

/* ------------------------------------------------------------------ ủng hộ */

// Link Buy Me a Coffee. Một chỗ duy nhất để sửa.
const BMC_URL = 'https://www.buymeacoffee.com/chillspace9';

// Ảnh QR là file người dùng tự đặt vào icons/. Thiếu file thì nói ra chỗ cần
// đặt, chứ không để lại một ô trắng trống không giải thích gì.
//
// Không thể chỉ nghe sự kiện 'error': thẻ <img> nằm sẵn trong HTML nên trình
// duyệt bắt đầu tải nó lúc dựng cây DOM, còn file này là module nên chạy SAU
// đó. Ảnh hỏng nhanh thì sự kiện đã bắn xong trước khi có ai nghe — đúng ca
// vừa gặp: ô trắng nằm im, không dòng nhắc nào. Nên phải hỏi lại trạng thái.
function markQrMissing() {
  // Nền trắng tồn tại để máy quét đọc được mã; không còn mã thì bỏ luôn.
  $('qr-wrap').classList.add('empty');
  $('momo-qr').hidden = true;
  $('qr-missing').classList.remove('hidden');
}

function checkQr() {
  const img = $('momo-qr');
  if (img.complete) {
    // complete = true và naturalWidth = 0 nghĩa là đã tải xong và tải hỏng.
    if (!img.naturalWidth) markQrMissing();
    return;
  }
  img.addEventListener('error', markQrMissing, { once: true });
}

function mountSupport() {
  $('bmc-link').href = BMC_URL;
  $('bmc-handle').textContent = BMC_URL.replace(/^https?:\/\/(www\.)?/, '');
  checkQr();
}

/* ------------------------------------------------- hướng dẫn email từng bước */

// Một chuỗi gạch đầu dòng liền mạch là thứ người dùng cơ bản nhìn vào rồi bỏ
// cuộc. Cắt thành từng bước tick được và nhớ chỗ đang dở thì thành một việc
// làm được — kể cả khi phải dừng lại nửa chừng rồi quay lại sau. Trạng thái
// nằm ở storage.local nên đóng tab không mất.
//
// Khóa có hậu tố .v2: bản hướng dẫn 10 bước cũ lưu chỉ số bước theo thứ tự
// cũ, đọc lại với 6 bước mới thì tick sai bước.
const STEPS_KEY = 'emailStepsDone.v2';

// Bước nào có nút hoặc hình thì gắn ngay dưới bước đó, thay vì dồn xuống cuối
// bắt người dùng cuộn đi cuộn lại để đối chiếu.
const STEP_SHOTS = { 0: 'copy-script', 1: 'open-script', 3: 'shot-oauth', 4: 'shot-deploy' };

// Giữ tham chiếu tới ba khối hình. renderSteps xoá sạch nội dung stepper mỗi
// lần dựng lại, mà hình thì đã được dời vào trong đó — sau lần xoá đầu tiên
// chúng rời khỏi cây DOM và getElementById không tìm thấy nữa. Bắt được tham
// chiếu ngay lần đầu thì dời lại được mãi.
const shotCache = {};
function shotEl(id) {
  if (!(id in shotCache)) shotCache[id] = $(id);
  return shotCache[id];
}

const CHECK_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" ' +
  'stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>';

let stepsDone = new Set();

function renderProgress() {
  const total = (t('help.email_steps') || []).length;
  const n = stepsDone.size;
  const box = $('email-progress');
  box.textContent = '';

  const bar = document.createElement('div');
  bar.className = 'progress-bar';
  const fill = document.createElement('span');
  fill.style.width = total ? (n / total) * 100 + '%' : '0';
  bar.append(fill);

  const text = document.createElement('div');
  text.className = 'progress-text' + (n && n === total ? ' done' : '');
  text.textContent = n === total && total
    ? t('opt.steps_done')
    : t('opt.steps_progress', { n, total });

  box.append(bar, text);
}

function renderSteps() {
  const steps = t('help.email_steps');
  const box = $('email-steps');
  box.textContent = '';
  if (!Array.isArray(steps)) return;

  steps.forEach((text, i) => {
    const row = document.createElement('div');
    row.className = 'step-row' + (stepsDone.has(i) ? ' done' : '');

    const num = document.createElement('button');
    num.type = 'button';
    num.className = 'step-num';
    num.setAttribute('aria-pressed', String(stepsDone.has(i)));
    num.setAttribute('aria-label', t('opt.step_toggle', { n: i + 1 }));
    // SVG cố định trong file này, không phải dữ liệu người dùng.
    num.innerHTML = CHECK_SVG;
    const label = document.createElement('span');
    label.className = 'n';
    label.textContent = String(i + 1);
    num.prepend(label);
    num.addEventListener('click', () => toggleStep(i));

    const body = document.createElement('div');
    body.className = 'step-body';
    richText(body, text);

    // Dời hình vào đúng bước. Dời chứ không nhân bản: chỉ có một bản trong
    // DOM, nên dịch lại ngôn ngữ vẫn chạm đúng vào nó.
    const shot = STEP_SHOTS[i] && shotEl(STEP_SHOTS[i]);
    if (shot) {
      shot.classList.remove('hidden');
      body.append(shot);
    }

    row.append(num, body);
    box.append(row);
  });
}

async function toggleStep(i) {
  if (stepsDone.has(i)) stepsDone.delete(i);
  else stepsDone.add(i);
  try {
    await chrome.storage.local.set({ [STEPS_KEY]: [...stepsDone] });
  } catch { /* hết chỗ lưu thì vẫn cho dùng, chỉ là không nhớ được */ }
  renderSteps();
  renderProgress();
}

async function mountSteps() {
  try {
    const raw = await chrome.storage.local.get(STEPS_KEY);
    stepsDone = new Set(Array.isArray(raw[STEPS_KEY]) ? raw[STEPS_KEY] : []);
  } catch {
    stepsDone = new Set();
  }
  renderSteps();
  renderProgress();
}

/* ------------------------------------------------------------------ nút (?) */

document.addEventListener('click', (e) => {
  const btn = e.target.closest('.helpbtn');
  if (!btn) return;
  e.preventDefault();          // tránh kích hoạt checkbox khi nút nằm trong <label>
  e.stopPropagation();
  const box = $(btn.dataset.help);
  if (!box) return;
  const open = box.classList.toggle('hidden');
  btn.classList.toggle('on', !open);
});

/* ------------------------------------------------------------------ độ mạnh */

function scorePassword(value) {
  if (!value) return 0;
  let score = 0;
  if (value.length >= 8) score++;
  if (value.length >= 12) score++;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
  if (/\d/.test(value)) score++;
  if (/[^\w\s]/.test(value)) score++;
  return Math.min(4, Math.max(1, score));
}

// Yếu → mạnh: Clay, Sand, Sage nhạt, Sage. Màu lấy từ theme Quiet Signal.
const METER_COLORS = ['', 'var(--qs-danger)', 'var(--qs-warn)', 'color-mix(in srgb, var(--qs-accent) 55%, transparent)', 'var(--qs-accent)'];

function renderMeter() {
  const value = $('new-password').value;
  const score = scorePassword(value);
  $('meter-bar').style.width = value ? score * 25 + '%' : '0';
  $('meter-bar').style.background = METER_COLORS[score] || 'var(--danger)';
  $('meter-label').textContent = value ? t('pw.label') + ': ' + t('pw.' + score) : '';
}

/* ------------------------------------------------------------------ phiên xác thực */

function fillForm(s) {
  $('startup').checked = s.lockOnStartup;
  $('idle').value = String(s.idleMinutes);
  $('attempts').value = String(s.maxAttempts);
  $('lockout-after').value = String(s.lockoutAfter);
  $('hint-enabled').checked = s.hintEnabled;
  $('hint').value = s.hint;
  $('alert-enabled').checked = s.alertEnabled;
  $('alert-endpoint').value = s.alertEndpoint;
  $('alert-token').value = s.alertToken;
  $('alert-cooldown').value = String(s.alertCooldownMinutes);
  renderAlertOffWarn();
  // Kiểm lại địa chỉ đã lưu để người mở trang thấy ngay nó còn sống không,
  // nhưng không tự tick: ô bật là lựa chọn đã lưu của người dùng.
  runEndpointCheck(false);
}

/* -------------------------------------------- tự kiểm tra địa chỉ Apps Script */

// Trước đây người dùng phải tự dán URL vào một tab mới rồi đọc chữ
// "LOCKCHROME:alive". Việc đó extension tự làm được: doGet() không kèm token
// chỉ trả lời "alive", không gửi thư nào. Gọi không kèm cookie, đúng như đường
// gửi thật của service worker — nên "chưa mở cho mọi người" lộ ra ngay tại đây.
async function checkEndpoint(raw) {
  let url;
  try { url = new URL(raw); } catch { return 'shape'; }
  if (url.protocol !== 'https:' || url.hostname !== 'script.google.com') return 'shape';
  if (/\/dev\/?$/.test(url.pathname)) return 'dev';
  if (!/\/exec\/?$/.test(url.pathname)) return 'shape';

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(url.href, { cache: 'no-store', credentials: 'omit', signal: ctrl.signal });
    if (res.status === 404) return 'not_found';
    if (res.status === 401 || res.status === 403) return 'not_public';
    // Chưa mở cho mọi người thì Google chuyển sang trang đăng nhập, mã vẫn 200.
    if (/accounts\.google\.com/.test(res.url)) return 'not_public';
    const body = (await res.text()).trim();
    if (body.startsWith('LOCKCHROME:')) return 'ok';
    return 'other';
  } catch {
    return 'offline';
  } finally {
    clearTimeout(timer);
  }
}

let checkSeq = 0;
let checkTimer = 0;

// tick = true khi chính người dùng vừa dán / gõ địa chỉ: kiểm xong mà đúng thì
// tick luôn ô bật, vì quên tick là lỗi hay gặp nhất của bước cuối.
async function runEndpointCheck(tick) {
  const seq = ++checkSeq;
  const raw = $('alert-endpoint').value.trim();
  if (!raw) return setMsg('endpoint-check', '');
  setMsg('endpoint-check', 'check.checking', '');
  const code = await checkEndpoint(raw);
  if (seq !== checkSeq) return; // người dùng đã sửa tiếp, bỏ kết quả cũ
  setMsg('endpoint-check', 'check.' + code, code === 'ok' ? 'ok' : 'error');
  if (code === 'ok' && tick && !$('alert-enabled').checked) {
    $('alert-enabled').checked = true;
    renderAlertOffWarn();
  }
}

$('alert-endpoint').addEventListener('input', () => {
  clearTimeout(checkTimer);
  checkTimer = setTimeout(() => runEndpointCheck(true), 600);
});

// Điền endpoint mà quên tick ô bật là ca hỏng hay gặp nhất, và là ca khó đoán
// nhất: nút Gửi thử không xét công tắc này nên nó vẫn chạy ngon, chỉ có cảnh
// báo thật là không bao giờ đi.
function renderAlertOffWarn() {
  const off = Boolean($('alert-endpoint').value.trim()) && !$('alert-enabled').checked;
  $('alert-off-warn').classList.toggle('hidden', !off);
}

$('alert-enabled').addEventListener('change', renderAlertOffWarn);
$('alert-endpoint').addEventListener('input', renderAlertOffWarn);

function collectSettings() {
  return {
    lockOnStartup: $('startup').checked,
    idleMinutes: Number($('idle').value),
    maxAttempts: Number($('attempts').value),
    lockoutAfter: Number($('lockout-after').value),
    hintEnabled: $('hint-enabled').checked,
    hint: $('hint').value.trim(),
    alertEnabled: $('alert-enabled').checked,
    alertEndpoint: $('alert-endpoint').value.trim(),
    alertToken: $('alert-token').value.trim(),
    alertCooldownMinutes: Number($('alert-cooldown').value)
  };
}

// Phiên xác thực hết hạn: giữ lại nội dung đang gõ rồi hỏi mật khẩu, thay vì
// báo "chưa lưu được" mà không nói lý do.
function gateExpired(res, payload) {
  if (!res || res.error !== 'locked-out') return false;
  if (payload) pendingSettings = payload;
  show('gate');
  setMsg('gate-msg', 'err.locked-out');
  $('gate-password').focus();
  return true;
}

/* ------------------------------------------------------------------ dữ liệu */

function renderLog(entries) {
  const box = $('log');
  box.textContent = '';
  if (!entries.length) {
    const row = document.createElement('div');
    row.className = 'log-item';
    row.textContent = t('opt.log_empty');
    box.append(row);
    return;
  }
  for (const item of entries) {
    const row = document.createElement('div');
    row.className = 'log-item';

    const left = document.createElement('b');
    const typeKey = 'log.' + item.type;
    const reasonKey = 'reason.' + item.detail;
    const type = t(typeKey) === typeKey ? item.type : t(typeKey);
    const reason = item.detail ? (t(reasonKey) === reasonKey ? item.detail : t(reasonKey)) : '';
    left.textContent = type + (reason ? ' · ' + reason : '');

    const right = document.createElement('span');
    right.textContent = new Date(item.t).toLocaleString(getLocale());

    row.append(left, right);
    box.append(row);
  }
}

function renderAlertStatus(alert) {
  let info = t('opt.alert_never');
  if (alert && alert.pending) info = t('opt.alert_queued', { n: alert.pending });
  else if (alert && alert.lastSentAt) {
    info = t('opt.alert_sent', { time: new Date(alert.lastSentAt).toLocaleString(getLocale()) });
  }
  $('alert-status').textContent = t('opt.alert_status', { info });
  $('alert-status').classList.toggle('warn', Boolean(alert && alert.pending));

  // Lý do lần gửi gần nhất hỏng. Service worker nuốt lỗi để trang khóa không
  // lộ gì; chỗ này đã qua cổng mật khẩu nên nói ra được.
  const err = alert && alert.lastError;
  $('alert-error').textContent = err
    ? t('opt.alert_last_error', {
        error: errText(err),
        time: alert.lastErrorAt ? new Date(alert.lastErrorAt).toLocaleString(getLocale()) : ''
      })
    : '';
  $('alert-error').classList.toggle('hidden', !err);
}

async function renderShortcut() {
  const res = await send({ type: 'shortcut' });
  const key = res && res.shortcut;
  $('shortcut-value').textContent = key || t('opt.shortcut_none');
  $('shortcut-value').classList.toggle('warn', !key);
}

async function loadPanel() {
  const res = await send({ type: 'options:read' });
  if (!res || !res.ok) return show('gate');

  fillForm(res.settings);

  $('duress-state').textContent = t('opt.duress_state', {
    state: t(res.duressEnabled ? 'opt.state_on' : 'opt.state_off')
  });
  $('recovery-state').textContent = t('opt.recovery_state', {
    state: t(res.recoveryAvailable ? 'opt.recovery_valid' : 'opt.recovery_used')
  });
  $('incognito-box').classList.toggle('hidden', res.incognitoAllowed !== false);

  renderLog(res.log);
  renderAlertStatus(res.alert);
  mountSupport();
  await mountSteps();
  await renderShortcut();
  renderMeter();

  $('version').textContent = t('opt.version', { v: chrome.runtime.getManifest().version });
  $('status-text').textContent = t('pop.unlocked');

  if (pendingSettings) {
    const payload = pendingSettings;
    pendingSettings = null;
    fillForm(payload);
    const retry = await send({ type: 'options:save', payload });
    setMsg('save-msg', retry && retry.ok ? 'opt.saved' : 'opt.save_fail', retry && retry.ok ? 'ok' : 'error');
  }

  show('panel');
  let last = 'about';
  try { last = sessionStorage.getItem(LAST_SECTION) || 'about'; } catch { /* bỏ qua */ }
  showSection(document.querySelector(`[data-section="${last}"]`) ? last : 'about');
}

async function init() {
  const state = await send({ type: 'state' });
  if (!state || !state.ok) return;

  if (!state.configured) return show('empty');

  forceChange = Boolean(state.forceChange);
  if (forceChange) {
    $('force-note').classList.remove('hidden');
    $('old-password').disabled = true;
    $('old-password').placeholder = t('opt.old_password_skip');
    await loadPanel();
    showSection('password');   // vào bằng mã khôi phục thì mở thẳng mục đổi mật khẩu
    $('new-password').focus();
    return;
  }

  show('gate');
  $('gate-password').focus();
}

/* ------------------------------------------------------------------ hành động */

$('gate-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await send({ type: 'options:gate', password: $('gate-password').value });
  $('gate-password').value = '';
  if (res && res.ok) {
    setMsg('gate-msg', '');
    await loadPanel();
  } else {
    setMsg('gate-msg', 'err.wrong-password');
  }
});

$('go-setup').addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('src/setup.html') });
});

$('lock-now').addEventListener('click', async () => {
  await send({ type: 'lock', reason: 'popup' });
  // Service worker sẽ chuyển chính tab này sang trang khóa.
});

$('new-password').addEventListener('input', renderMeter);

$('incognito-btn').addEventListener('click', () => send({ type: 'open-details' }));

$('shortcut-btn').addEventListener('click', async () => {
  const res = await send({ type: 'open-shortcuts' });
  if (res && res.ok) return;
  try {
    await navigator.clipboard.writeText('chrome://extensions/shortcuts');
    setMsg('shortcut-msg', 'opt.shortcut_copied', 'ok');
  } catch {
    setMsg('shortcut-msg', 'err.unknown');
  }
});

$('save').addEventListener('click', async () => {
  const payload = collectSettings();
  const res = await send({ type: 'options:save', payload });
  if (res && res.ok) return setMsg('save-msg', 'opt.saved', 'ok');
  if (gateExpired(res, payload)) return;
  $('save-msg').textContent = errText(res && res.error);
  $('save-msg').className = 'msg error';
});

// Đi đúng đường của một lần nhập sai thật: qua công tắc, qua thời gian chờ,
// qua hàng đợi. Đây là phép thử trả lời được câu "vì sao Gửi thử chạy mà gõ
// sai lại không có mail".
$('test-real').addEventListener('click', async () => {
  const payload = collectSettings();
  const saved = await send({ type: 'options:save', payload });
  if (gateExpired(saved, payload)) return;

  setMsg('save-msg', 'opt.sending', 'ok');
  const res = await send({ type: 'options:test-real' });
  if (res && res.ok) setMsg('save-msg', 'opt.test_real_ok', 'ok');
  else setMsg('save-msg', 'opt.test_real_fail', 'error', { error: errText(res && res.error) });

  const state = await send({ type: 'options:read' });
  if (state && state.ok) renderAlertStatus(state.alert);
});

$('test').addEventListener('click', async () => {
  // Lưu trước rồi mới gửi, vì service worker đọc endpoint từ storage.
  const payload = collectSettings();
  const saved = await send({ type: 'options:save', payload });
  if (gateExpired(saved, payload)) return;

  setMsg('save-msg', 'opt.sending', 'ok');
  const res = await send({ type: 'options:test-alert' });
  if (res && res.ok) setMsg('save-msg', 'opt.test_ok', 'ok');
  else setMsg('save-msg', 'opt.test_fail', 'error', { error: errText(res && res.error) });

  const fresh = await send({ type: 'options:read' });
  if (fresh && fresh.ok) renderAlertStatus(fresh.alert);
});

// Mã bí mật do extension tạo, không bắt người dùng tự nghĩ rồi sửa code rồi
// nhớ chép lại sang ô Token — ba việc, ba chỗ để lệch nhau. Đã có Token thì
// dùng lại, để bấm Sao chép lần hai vẫn ra code khớp với trạm đang chạy.
function newToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return 'lc-' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

$('copy-script').addEventListener('click', async () => {
  let token = $('alert-token').value.trim();
  const fresh = !token;
  if (fresh) token = newToken();

  try {
    const code = (await appsScript()).replace(
      /^var TOKEN = '[^'\n]*';/m,
      // JSON.stringify cho ra một chuỗi JS hợp lệ kể cả khi Token tự gõ có dấu nháy.
      () => 'var TOKEN = ' + JSON.stringify(token) + ';'
    );
    await navigator.clipboard.writeText(code);
    $('copy-script').textContent = t('opt.copy_script_ok');
  } catch {
    $('copy-script').textContent = t('setup.copy_fail');
    return;
  }

  if (!fresh) return;
  // Lưu ngay: người dùng sẽ rời trang để sang Google, quay lại thì Token phải
  // còn đó, không phụ thuộc việc họ có nhớ bấm Lưu hay không.
  $('alert-token').value = token;
  const payload = collectSettings();
  const saved = await send({ type: 'options:save', payload });
  gateExpired(saved, payload);
});

$('change').addEventListener('click', async () => {
  const next = $('new-password').value;
  if (next.length < 6) return setMsg('change-msg', 'setup.err_short');
  if (next !== $('new-confirm').value) return setMsg('change-msg', 'setup.err_mismatch');

  const res = await send({
    type: 'options:change-password',
    payload: { oldPassword: $('old-password').value, newPassword: next }
  });

  $('old-password').value = $('new-password').value = $('new-confirm').value = '';
  renderMeter();
  if (!res || !res.ok) {
    $('change-msg').textContent = errText(res && res.error);
    $('change-msg').className = 'msg error';
    return;
  }

  setMsg('change-msg', 'opt.change_ok', 'ok');
  forceChange = false;
  $('force-note').classList.add('hidden');
  $('old-password').disabled = false;
  $('old-password').placeholder = '';
  showCode(res.code);
  await loadPanel();
  showSection('recovery');
});

$('duress-save').addEventListener('click', async () => {
  const res = await send({ type: 'options:duress', password: $('duress').value });
  $('duress').value = '';
  if (gateExpired(res)) return;
  if (!res || !res.ok) {
    $('duress-msg').textContent = errText(res && res.error);
    $('duress-msg').className = 'msg error';
    return;
  }
  setMsg('duress-msg', res.enabled ? 'opt.duress_on' : 'opt.duress_off', 'ok');
  $('duress-state').textContent = t('opt.duress_state', {
    state: t(res.enabled ? 'opt.state_on' : 'opt.state_off')
  });
});

$('recovery-new').addEventListener('click', async () => {
  const res = await send({ type: 'options:recovery' });
  if (gateExpired(res)) return;
  if (!res || !res.ok) return;
  showCode(res.code);
  $('recovery-state').textContent = t('opt.recovery_state', { state: t('opt.recovery_valid') });
});

let resetArmed = false;
$('reset').addEventListener('click', async () => {
  if (!resetArmed) {
    resetArmed = true;
    $('reset').textContent = t('opt.reset_arm');
    setMsg('reset-msg', 'opt.reset_warn');
    setTimeout(() => {
      resetArmed = false;
      $('reset').textContent = t('opt.reset');
      setMsg('reset-msg', '');
    }, 8000);
    return;
  }
  const res = await send({ type: 'options:reset' });
  if (gateExpired(res)) return;
  show('empty');
});

/* ------------------------------------------------------------------ khởi động */

async function onLangChange() {
  mountAll();
  // Dịch lại phần do JS dựng: nhật ký, trạng thái, phím tắt.
  if (!$('panel').classList.contains('hidden')) await loadPanel();
  if (forceChange) $('old-password').placeholder = t('opt.old_password_skip');
  renderMeter();
}

function mountAll() {
  for (const slot of document.querySelectorAll('.langs-slot')) mountLangSwitch(slot, onLangChange);
}

(async () => {
  await loadLang();
  applyI18n();
  mountAll();
  await init();
})();

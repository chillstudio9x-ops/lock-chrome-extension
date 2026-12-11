import { loadLang, applyI18n, mountLangSwitch, t } from './lib/i18n.js';

const $ = (id) => document.getElementById(id);
const msg = $('msg');

function fail(key) {
  msg.dataset.key = key;
  msg.textContent = t(key);
  msg.className = 'msg error';
}

function clearMsg() {
  delete msg.dataset.key;
  msg.textContent = '';
  msg.className = 'msg';
}

/* --------------------------------------------------- cổng quyền ẩn danh */

// Không có quyền này thì Chrome không gửi sự kiện nào về cửa sổ ẩn danh, nên
// một phím Ctrl+Shift+N là đi vòng được cả lớp khóa. Không API nào tự bật hộ,
// vậy nên chặn ở đây: chưa bật thì không lưu được mật khẩu.
//
// Lối thoát duy nhất là khi máy tắt hẳn chế độ ẩn danh bằng chính sách — lúc
// đó công tắc không tồn tại để mà gạt. Nút bỏ qua chỉ hiện sau khi người dùng
// đã thật sự thử, và chỉ tắt lời nhắc chứ không nới lỏng gì cả.
let incognitoOk = false;
let incognitoAck = false;
let rechecks = 0;

function setGateState(key, ok = false) {
  const box = $('incognito-state');
  box.dataset.key = key || '';
  box.textContent = key ? t(key) : '';
  box.className = ok ? 'muted ok' : 'muted';
}

function renderGate() {
  const open = !incognitoOk && !incognitoAck;
  $('incognito-gate').classList.toggle('hidden', incognitoOk);
  $('incognito-gate').classList.toggle('ok', incognitoAck);
  $('submit').disabled = open;
}

async function checkIncognito() {
  const res = await chrome.runtime.sendMessage({ type: 'incognito' });
  incognitoOk = Boolean(res && res.allowed);
  return incognitoOk;
}

$('incognito-open').addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'open-details' });
  setGateState('setup.incognito_after_open');
});

$('incognito-recheck').addEventListener('click', async () => {
  rechecks++;
  if (await checkIncognito()) {
    setGateState('setup.incognito_ok', true);
    renderGate();
    return;
  }
  setGateState('setup.incognito_still_off');
  // Đã thử hai lần mà vẫn không được: nhiều khả năng máy bị chính sách chặn.
  if (rechecks >= 2) $('incognito-skip').classList.remove('hidden');
});

$('incognito-skip').addEventListener('click', () => {
  incognitoAck = true;
  setGateState('setup.incognito_acked');
  renderGate();
});

/* --------------------------------------------------------------- biểu mẫu */

/* ------------------------------------------------- thước đo độ mạnh */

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
  const value = $('password').value;
  const score = scorePassword(value);
  $('meter-bar').style.width = value ? score * 25 + '%' : '0';
  $('meter-bar').style.background = METER_COLORS[score] || 'var(--danger)';
  $('meter-label').textContent = value ? t('pw.label') + ': ' + t('pw.' + score) : '';
}

$('password').addEventListener('input', renderMeter);

/* --------------------------------------------- phần cài đặt nâng cao */

// Gập lại theo mặc định: cả trang hứa "xong trong 10 giây", mở sẵn bốn ô
// cài đặt là phá lời hứa đó ngay trước mắt người dùng.
$('more-btn').addEventListener('click', () => {
  const open = $('more').classList.toggle('hidden');
  $('more-btn').setAttribute('aria-expanded', String(!open));
});

$('hint-enabled').addEventListener('change', (e) => {
  $('hint').disabled = !e.target.checked;
  if (e.target.checked) $('hint').focus();
});

$('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const password = $('password').value;
  const confirm = $('confirm').value;
  const hint = $('hint').value.trim();

  if (password.length < 6) return fail('setup.err_short');
  if (password !== confirm) return fail('setup.err_mismatch');
  if ($('hint-enabled').checked && !hint) return fail('setup.err_hint_empty');
  if (hint && hint.toLowerCase().includes(password.toLowerCase())) return fail('setup.err_hint_contains');

  // Kiểm tra lại ngay trước khi lưu: người dùng có thể vừa gạt công tắc xong
  // mà chưa bấm nút kiểm tra, hoặc vừa gạt ngược lại.
  if (!incognitoAck && !(await checkIncognito())) {
    renderGate();
    return fail('setup.err_incognito');
  }

  const res = await chrome.runtime.sendMessage({
    type: 'setup',
    payload: {
      password,
      hint,
      hintEnabled: $('hint-enabled').checked,
      idleMinutes: Number($('idle').value),
      maxAttempts: Number($('attempts').value),
      lockOnStartup: $('startup').checked,
      incognitoAck
    }
  });

  if (!res || !res.ok) return fail('err.' + ((res && res.error) || 'unknown'));

  clearMsg();
  $('code').textContent = res.code;
  $('step-1').classList.add('hidden');
  $('step-2').classList.remove('hidden');
  $('dot-1').className = 'step done';
  $('dot-2').className = 'step on';
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

$('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('code').textContent);
    $('copy').textContent = t('setup.copy_ok');
  } catch {
    $('copy').textContent = t('setup.copy_fail');
  }
});

$('saved').addEventListener('change', (e) => {
  $('done').disabled = !e.target.checked;
});

$('done').addEventListener('click', async () => {
  const tab = await chrome.tabs.getCurrent();
  if (tab) chrome.tabs.remove(tab.id);
  else window.close();
});

(async () => {
  await loadLang();
  applyI18n();
  mountLangSwitch($('langs'), () => {
    // Dịch lại các đoạn text do JS đặt.
    if (msg.dataset.key) msg.textContent = t(msg.dataset.key);
    if ($('incognito-state').dataset.key) {
      $('incognito-state').textContent = t($('incognito-state').dataset.key);
    }
    renderMeter();
  });

  renderMeter();
  await checkIncognito();
  renderGate();
})();

// Trang khóa. Không hiển thị bất kỳ dấu hiệu nào của cảnh báo email:
// việc gửi mail nằm hoàn toàn trong service worker.

import { loadLang, applyI18n, mountLangSwitch, t, getLocale } from './lib/i18n.js';

// lock.html là web accessible resource nên trang web có thể nhúng vào iframe.
if (window.top !== window.self) {
  document.documentElement.innerHTML = '';
  throw new Error('framed');
}

const $ = (id) => document.getElementById(id);
const form = $('form');
const password = $('password');
const submit = $('submit');
const msg = $('msg');

let countdownTimer = null;
let cooldownUntil = 0;

const send = (payload) => chrome.runtime.sendMessage(payload);

function setMessage(text, kind = 'error') {
  msg.textContent = text;
  msg.className = 'msg ' + (text ? kind : '');
}

function formatRemaining(ms) {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m ? t('time.ms', { m, s }) : t('time.s', { s });
}

function startCountdown(until) {
  cooldownUntil = until;
  clearInterval(countdownTimer);
  const tick = () => {
    const left = cooldownUntil - Date.now();
    if (left <= 0) {
      clearInterval(countdownTimer);
      cooldownUntil = 0;
      document.body.classList.remove('is-cooldown');
      password.disabled = false;
      submit.disabled = false;
      setMessage('');
      password.focus();
      return;
    }
    // Vòng sáng và đèn chuyển Sand trong lúc bắt chờ (xem .is-cooldown trong style.css).
    document.body.classList.add('is-cooldown');
    password.disabled = true;
    submit.disabled = true;
    setMessage(t('lock.cooldown', { time: formatRemaining(left) }));
  };
  tick();
  countdownTimer = setInterval(tick, 1000);
}

function renderClock() {
  const now = new Date();
  const locale = getLocale();
  $('time').textContent = now.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  $('date').textContent = now.toLocaleDateString(locale, {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
}

async function refresh() {
  const state = await send({ type: 'state' });
  if (!state || !state.ok) return;

  if (!state.configured) {
    location.replace(chrome.runtime.getURL('src/setup.html'));
    return;
  }

  $('hint-box').classList.toggle('hidden', !state.hintAvailable);
  $('recovery-box').classList.toggle('hidden', !state.recoveryAvailable);

  if (state.lockedUntil && state.lockedUntil > Date.now()) startCountdown(state.lockedUntil);
  else password.focus();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const value = password.value;
  if (!value) return;

  submit.disabled = true;
  const res = await send({ type: 'unlock', password: value });
  password.value = '';
  submit.disabled = false;

  if (res && res.ok) {
    setMessage(t('lock.unlocking'), 'ok');
    return; // service worker sẽ điều hướng tab này về trang cũ
  }
  if (res && res.lockedUntil && res.lockedUntil > Date.now()) {
    startCountdown(res.lockedUntil);
    return;
  }
  setMessage(t('lock.wrong'));
  password.focus();
});

$('hint-btn').addEventListener('click', async () => {
  const res = await send({ type: 'hint' });
  if (!res || !res.ok) return;
  $('hint-text').textContent = t('lock.hint_prefix', { hint: res.hint });
  $('hint-text').classList.remove('hidden');
  $('hint-btn').classList.add('hidden');
});

$('recovery-btn').addEventListener('click', () => {
  $('recovery-form').classList.remove('hidden');
  $('recovery-btn').classList.add('hidden');
  $('code').focus();
});

$('recovery-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await send({ type: 'recover', code: $('code').value });
  if (res && res.ok) {
    setMessage(t('lock.recovery_ok'), 'ok');
    return;
  }
  if (res && res.lockedUntil && res.lockedUntil > Date.now()) {
    startCountdown(res.lockedUntil);
    return;
  }
  setMessage(t('lock.recovery_wrong'));
});

(async () => {
  await loadLang();
  applyI18n();
  mountLangSwitch($('langs'), () => {
    renderClock();
    if (cooldownUntil > Date.now()) startCountdown(cooldownUntil);
    else setMessage('');
  });
  renderClock();
  setInterval(renderClock, 10000);
  await refresh();
})();

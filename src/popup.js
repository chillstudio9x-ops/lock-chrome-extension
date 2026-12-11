import { loadLang, applyI18n, mountLangSwitch, t } from './lib/i18n.js';

const $ = (id) => document.getElementById(id);

async function refresh() {
  const state = await chrome.runtime.sendMessage({ type: 'state' });
  if (!state || !state.ok) return;

  // Đèn tín hiệu của theme: off = chưa thiết lập, locked = đang khóa (thở
  // chậm), warn = thiếu quyền ẩn danh (Sand). Không class nào = đang bảo vệ.
  const status = $('status');
  status.classList.toggle('off', !state.configured);
  status.classList.toggle('warn', Boolean(state.configured && state.incognitoAllowed === false));

  if (!state.configured) {
    $('status-text').textContent = t('pop.unconfigured');
    $('setup').classList.remove('hidden');
    $('lock').classList.add('hidden');
  } else {
    $('setup').classList.add('hidden');
    $('status').classList.toggle('locked', state.locked);
    $('status-text').textContent = t(state.locked ? 'pop.locked' : 'pop.unlocked');
    $('lock').classList.toggle('hidden', state.locked);
  }

  const warn = $('incognito-warn');
  warn.textContent = t('pop.incognito_warn');
  warn.classList.toggle('hidden', state.incognitoAllowed !== false);

  const sc = await chrome.runtime.sendMessage({ type: 'shortcut' });
  const key = sc && sc.shortcut;
  $('shortcut').textContent = key ? t('pop.shortcut', { key }) : t('pop.shortcut_none');
  $('shortcut').classList.toggle('warn', !key);
}

$('lock').addEventListener('click', async () => {
  await chrome.runtime.sendMessage({ type: 'lock', reason: 'popup' });
  window.close();
});

$('setup').addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('src/setup.html') });
  window.close();
});

function openDetails() {
  chrome.runtime.sendMessage({ type: 'open-details' });
  window.close();
}
$('incognito-warn').addEventListener('click', openDetails);
// Khối cảnh báo là div role="button": tự nhận Enter / Space cho bàn phím.
$('incognito-warn').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDetails(); }
});

$('options').addEventListener('click', () => {
  chrome.runtime.openOptionsPage();
  window.close();
});

(async () => {
  await loadLang();
  applyI18n();
  mountLangSwitch($('langs'), refresh);
  await refresh();
})();

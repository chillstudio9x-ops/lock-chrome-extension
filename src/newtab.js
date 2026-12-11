// KHÔNG ĐƯỢC NỐI VÀO MANIFEST, cố ý như vậy.
//
// Nối file này vào "chrome_url_overrides": { "newtab": "src/newtab.html" } thì
// Chrome sẽ hiện hộp thoại "Chuyển lại về Google?" mỗi lần trang tab mới bị
// chiếm. Hộp thoại đó có thể hiện ngay trên màn hình khóa, và nút Chuyển lại
// trả trang về mặc định đồng thời vô hiệu extension đã đổi trang — tức là đưa
// cho người lạ một cái nút để gỡ lớp khóa. Đổi lại, nó chỉ tiết kiệm được
// khoảnh khắc trang tab mới của Chrome kịp hiện ra trước khi bị đóng.
//
// Giữ file lại để ai cần vẫn bật được bằng ba dòng manifest.
//
// Trang tab mới. Mục đích là chặn trang mặc định của Chrome, vì trang đó
// hiện danh sách site hay vào và ảnh xem trước của người dùng.
//
// Khi đang khóa: không vẽ gì cả. Service worker sẽ đóng tab này (nếu đã có
// trang khóa mở sẵn) hoặc chuyển nó thành trang khóa.
// Khi đang mở: một trang trống với nút Khóa ngay, còn lại để trống cho thanh
// địa chỉ làm việc như tab mới bình thường.

import { loadLang, applyI18n, t } from './lib/i18n.js';

const $ = (id) => document.getElementById(id);

$('lock-now').addEventListener('click', async () => {
  await chrome.runtime.sendMessage({ type: 'lock', reason: 'popup' });
});

(async () => {
  await loadLang();
  applyI18n();

  const state = await chrome.runtime.sendMessage({ type: 'state' });
  if (!state || !state.ok) return;

  if (state.configured && state.locked) return; // để service worker xử lý

  $('newtab-status').textContent = state.configured ? t('pop.unlocked') : t('pop.unconfigured');
  $('idle-card').classList.remove('hidden');
})();

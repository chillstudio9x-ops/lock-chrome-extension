// Cảnh báo email: ghi vào hàng đợi trước, gửi sau.
//
// Chrome có thể tắt service worker ngay sau khi nó trả lời tin nhắn, nên không
// được phép coi "đã gọi fetch" là "đã gửi". Mỗi cảnh báo được ghi vào
// storage.local (bền) rồi mới thử gửi; gửi hỏng thì alarm 5 phút gửi lại.

import { readState, patchGuard, PENDING_LIMIT } from './store.js';

const IP_URL = 'https://api.ipify.org?format=json';
const IP_TIMEOUT_MS = 3000;

// Gửi lên MÃ sự kiện, không phải câu đã dịch. Apps Script tự dựng nội dung
// song ngữ: cảnh báo có thể tới tay bạn ở một máy khác, một hộp thư dùng
// chung, hoặc người đọc không phải người đã cài — khóa nó theo ngôn ngữ đang
// chọn trong extension là đoán, và đoán sai thì thư vô dụng đúng lúc cần đọc.

async function currentLang() {
  try {
    const { lang } = await chrome.storage.local.get('lang');
    if (lang === 'vi' || lang === 'en') return lang;
    const ui = chrome.i18n.getUILanguage();
    return String(ui).toLowerCase().startsWith('vi') ? 'vi' : 'en';
  } catch {
    return 'en';
  }
}

function ready(settings) {
  return Boolean(settings.alertEnabled && settings.alertEndpoint);
}

async function publicIp() {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), IP_TIMEOUT_MS);
    const res = await fetch(IP_URL, { signal: ctrl.signal });
    clearTimeout(timer);
    const json = await res.json();
    return json.ip || '';
  } catch {
    return '';
  }
}

// Apps Script không trả lời request OPTIONS, nên phải dùng text/plain để trình
// duyệt không bắn CORS preflight. Đổi sang application/json là request sẽ hỏng.
//
// Và không được phép tin vào res.ok. Apps Script trả HTTP 200 cho cả ba ca
// hỏng thường gặp nhất lúc mới cài:
//   - token sai                     -> thân phản hồi 'ignored'
//   - script ném lỗi                -> 'error'
//   - Who has access chưa là Anyone -> nguyên một trang HTML đăng nhập Google
// Chỉ nhìn res.ok thì cả ba đều trông y hệt gửi thành công: nút Gửi thử báo
// xanh, hàng đợi bị xóa, mà hộp thư trống. Nên phải đọc thân phản hồi.
const MARK = 'LOCKCHROME:';

async function post(endpoint, payload) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  });

  // Apps Script trả 401/403 khi bản deploy không mở cho mọi người.
  if (res.status === 401 || res.status === 403) throw new Error('endpoint-not-public');
  if (!res.ok) throw new Error('http-' + res.status);

  const body = (await res.text()).trim();
  const status = body.startsWith(MARK) ? body.slice(MARK.length) : body;

  if (status === 'sent') return true;           // 'sent' trần = bản script cũ
  if (status === 'ignored') throw new Error('bad-token');
  if (status === 'error') throw new Error('script-error');
  // Trang đăng nhập của Google, hoặc một trang bất kỳ không phải endpoint.
  if (body.startsWith('<')) throw new Error('endpoint-not-public');
  throw new Error('bad-endpoint');
}

async function buildItem(settings, reason, attempts) {
  const lang = await currentLang();
  return {
    token: settings.alertToken,
    event: 'alert',
    reason,
    attempts,
    ip: '',
    time: new Date().toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-GB'),
    agent: navigator.userAgent
  };
}

// Ghi cảnh báo vào hàng đợi. Hàm này phải nhanh: không chạm mạng, chỉ ghi
// storage, để người gọi await được mà không làm chậm trang khóa.
export async function queueAlert(reason, attempts = 0) {
  try {
    const { settings, guard } = await readState();
    if (!ready(settings)) return { ok: false, skipped: 'off' };

    // Chỉ giới hạn tần suất với cảnh báo nhập sai; duress và khôi phục hiếm
    // nhưng quan trọng nên luôn được gửi.
    if (reason === 'failed-attempts') {
      const gap = (settings.alertCooldownMinutes || 0) * 60 * 1000;
      if (guard.lastAlertAt && Date.now() - guard.lastAlertAt < gap) {
        return { ok: false, skipped: 'cooldown' };
      }
    }

    const item = await buildItem(settings, reason, attempts);
    await patchGuard({
      pendingAlerts: [...guard.pendingAlerts, item].slice(-PENDING_LIMIT),
      lastAlertAt: Date.now()
    });

    flushPending(); // không chờ: hàng đợi đã bền, alarm lo phần còn lại
    return { ok: true };
  } catch {
    return { ok: false, skipped: 'error' };
  }
}

let flushing = null;

// Gửi những cảnh báo còn trong hàng đợi. Gọi từ alarm, từ queueAlert và lúc
// service worker khởi động lại.
//
// Đang có một lượt chạy dở thì trả về chính promise của lượt đó, chứ không
// trả về rỗng. queueAlert gọi hàm này mà không chờ; nếu chỗ khác await mà
// nhận ngay undefined thì nó đọc hàng đợi lúc lượt kia còn chưa ghi xong và
// kết luận là gửi hỏng — đúng lúc vừa gửi thành công.
export function flushPending() {
  if (!flushing) flushing = runFlush().finally(() => { flushing = null; });
  return flushing;
}

async function runFlush() {
  try {
    const { settings, guard } = await readState();
    if (!ready(settings) || !guard.pendingAlerts.length) return;

    const ip = await publicIp();
    const rest = [];
    let failure = '';
    for (const item of guard.pendingAlerts) {
      try {
        await post(settings.alertEndpoint, { ...item, ip: item.ip || ip, token: settings.alertToken });
      } catch (err) {
        rest.push(item);
        failure = String((err && err.message) || err);
      }
    }

    const sentSomething = rest.length < guard.pendingAlerts.length;
    await patchGuard({
      pendingAlerts: rest,
      lastSentAt: sentSomething ? Date.now() : guard.lastSentAt,
      // Ghi lại lý do hỏng để trang cài đặt nói được. Trang khóa vẫn không
      // thấy gì — người đứng trước máy không được biết có email hay không.
      lastError: rest.length ? failure : '',
      lastErrorAt: rest.length ? Date.now() : null
    });
  } catch {
    // Im lặng theo thiết kế.
  }
}

// Nút "Gửi thử" trong trang cài đặt: đây là chỗ duy nhất được báo lỗi ra màn hình.
export async function sendTest() {
  const { settings } = await readState();
  if (!settings.alertEndpoint) return { ok: false, error: 'no-endpoint' };
  try {
    const item = await buildItem(settings, 'test', 0);
    await post(settings.alertEndpoint, { ...item, ip: await publicIp() });
    await patchGuard({ lastSentAt: Date.now() });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
}

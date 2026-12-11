// Hai kho lưu trữ, hai vai trò:
//   chrome.storage.local   -> sống vĩnh viễn: cấu hình, verifier, hạn khóa tạm, nhật ký
//   chrome.storage.session -> mất khi đóng Chrome: trạng thái đã mở khóa, bản đồ tab
// Nhờ vậy "khởi động lại Chrome" mặc định là "đang khóa" mà không cần cờ nào.

import { DEFAULT_ITERATIONS } from './crypto.js';

export const LOG_LIMIT = 20;
export const PENDING_LIMIT = 10;

export const DEFAULT_SETTINGS = {
  isConfigured: false,
  lockOnStartup: true,
  idleMinutes: 15,
  maxAttempts: 5,
  hintEnabled: false,
  hint: '',
  // Ngưỡng bắt chờ tách khỏi ngưỡng cảnh báo: gõ sai vài lần là chuyện thường,
  // còn email thì nên đi sớm hơn lúc bắt đầu làm phiền người dùng thật.
  lockoutAfter: 5,
  // Người dùng đã xác nhận không bật được quyền ẩn danh (máy bị chính sách
  // chặn). Chỉ để tắt lời nhắc, không nới lỏng gì cả.
  incognitoAck: false,
  alertEnabled: false,
  alertEndpoint: '',
  alertToken: '',
  alertCooldownMinutes: 30
};

export const DEFAULT_AUTH = {
  salt: '',
  verifier: '',
  duressVerifier: null,
  recoverySalt: '',
  recoveryVerifier: '',
  iterations: DEFAULT_ITERATIONS
};

// guard nằm ở local chứ không phải session: nếu để session thì chỉ cần tắt bật
// Chrome là xóa sạch bộ đếm sai, tức là vượt được cơ chế khóa tạm.
export const DEFAULT_GUARD = {
  failedAttempts: 0,
  lockedUntil: null,
  lastAlertAt: null,   // lần gần nhất xếp hàng cảnh báo (dùng cho cooldown)
  lastSentAt: null,    // lần gần nhất gửi được thật
  // Lý do lần gửi gần nhất hỏng. Nuốt lỗi là đúng ở trang khóa, nhưng trang
  // cài đặt thì đã qua cổng mật khẩu — giấu ở đó chỉ làm người dùng mò mẫm.
  lastError: '',
  lastErrorAt: null,
  pendingAlerts: []
};

export async function readState() {
  const raw = await chrome.storage.local.get(['settings', 'auth', 'guard', 'log']);
  return {
    settings: { ...DEFAULT_SETTINGS, ...(raw.settings || {}) },
    auth: { ...DEFAULT_AUTH, ...(raw.auth || {}) },
    guard: { ...DEFAULT_GUARD, ...(raw.guard || {}) },
    log: Array.isArray(raw.log) ? raw.log : []
  };
}

export async function write(part) {
  await chrome.storage.local.set(part);
}

export async function patchSettings(part) {
  const { settings } = await readState();
  const next = { ...settings, ...part };
  await write({ settings: next });
  return next;
}

export async function patchAuth(part) {
  const { auth } = await readState();
  const next = { ...auth, ...part };
  await write({ auth: next });
  return next;
}

// guard là chỗ duy nhất có nhiều người ghi cùng lúc: một lần nhập sai ghi bộ
// đếm, queueAlert ghi hàng đợi, flushPending ghi kết quả gửi — cả ba đều là
// đọc-sửa-ghi và đều có thể chồng lên nhau. Chạy song song thì bản ghi sau
// dựng lại bản đọc cũ của nó và xóa mất thay đổi của bản ghi trước; mất một
// lần tăng bộ đếm sai nghĩa là cơ chế khóa tạm đếm hụt. Nên xếp hàng.
let guardChain = Promise.resolve();

async function applyGuard(part) {
  const { guard } = await readState();
  const next = { ...guard, ...part };
  await write({ guard: next });
  return next;
}

export function patchGuard(part) {
  // Lượt trước hỏng thì lượt này vẫn phải chạy, nên bắt cả hai nhánh.
  const run = guardChain.then(() => applyGuard(part), () => applyGuard(part));
  guardChain = run.catch(() => {});
  return run;
}

export async function writeLog(type, detail = '') {
  const { log } = await readState();
  log.unshift({ t: Date.now(), type, detail });
  await write({ log: log.slice(0, LOG_LIMIT) });
}

export async function resetAll() {
  await chrome.storage.local.clear();
  await chrome.storage.session.clear();
}

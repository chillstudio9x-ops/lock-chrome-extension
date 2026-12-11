// Băm mật khẩu bằng PBKDF2-HMAC-SHA256. Mật khẩu chỉ tồn tại trong biến cục bộ
// của hàm gọi, không bao giờ được ghi xuống storage hay log.

const enc = new TextEncoder();

export const DEFAULT_ITERATIONS = 250000;

// Bảng ký tự cho mã khôi phục: bỏ 0 O 1 I để không đọc nhầm khi chép tay.
const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function randomB64(bytes = 16) {
  return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(bytes))));
}

export async function derive(password, saltB64, iterations = DEFAULT_ITERATIONS) {
  const salt = Uint8Array.from(atob(saltB64), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    key,
    256
  );
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

// So sánh thời gian hằng định: không thoát sớm khi gặp ký tự khác nhau.
export function equal(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Sinh mã khôi phục dạng XXXX-XXXX-XXXX.
export function randomCode(groups = 3, size = 4) {
  const bytes = crypto.getRandomValues(new Uint8Array(groups * size));
  const chars = [...bytes].map((b) => CODE_ALPHABET[b % CODE_ALPHABET.length]);
  const out = [];
  for (let i = 0; i < groups; i++) out.push(chars.slice(i * size, i * size + size).join(''));
  return out.join('-');
}

// Chuẩn hóa mã người dùng gõ vào: bỏ dấu gạch, khoảng trắng, đổi hoa.
export function normalizeCode(input) {
  return String(input || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
}

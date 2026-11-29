import { createHash, createHmac, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify, TextDecoder } from 'node:util';

const derive = promisify(scrypt);
const passwordCost = { N: 32_768, r: 8, p: 2, maxmem: 64 * 1024 ** 2 };
const maxAttachment = 2 * 1024 ** 2;
const forbiddenMarks = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/gu;
const loginPattern = /^[a-z0-9._-]{3,48}$/u;
const hashPattern = /^scrypt1\$[\da-f]{32}\$[\da-f]{128}$/u;

export const uid = randomUUID;
export const now = () => new Date().toISOString();
export const tokenize = () => randomBytes(32).toString('base64url');
export const tokenHash = (value) => createHash('sha256').update(value).digest('hex');
export const validPasswordHash = (value) => typeof value === 'string' && hashPattern.test(value);

export function error(status, message) {
  throw Object.assign(new Error(message), {status, publicMessage: message});
}

export function clean(value, max = 4000) {
  return typeof value === 'string'
    ? value.normalize('NFC').replace(/\r\n?/gu, '\n').replace(forbiddenMarks, '').trim().slice(0, max)
    : '';
}

export function usernameOf(value) {
  const username = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return loginPattern.test(username) ? username : '';
}

export function checkPassword(password) {
  if (typeof password !== 'string' || password.length < 12 || password.length > 128 || !password.trim()) {
    error(400, 'Parol 12–128 ta belgidan iborat bo‘lishi kerak.');
  }
}

export async function hashPassword(password) {
  checkPassword(password);
  const salt = randomBytes(16);
  const key = await derive(password, salt, 64, passwordCost);
  return `scrypt1$${salt.toString('hex')}$${key.toString('hex')}`;
}

export async function verifyPassword(password, hash) {
  if (typeof password !== 'string' || password.length > 128 || !validPasswordHash(hash)) return false;
  const [, salt, expected] = hash.split('$');
  const key = await derive(password, Buffer.from(salt, 'hex'), 64, passwordCost);
  return timingSafeEqual(key, Buffer.from(expected, 'hex'));
}

export function publicUser(user) {
  return {id: user.id, username: user.username, name: user.name, role: user.role};
}

export function admin(req) {
  if (req.user?.role !== 'admin') error(403, 'Bu bo‘lim faqat o‘qituvchi uchun.');
}

export function cookie(req, name) {
  const found = req.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return found?.slice(name.length + 1) ?? '';
}

export function setSecurityHeaders(req, res, next) {
  res.set({
    'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; worker-src 'none'",
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), display-capture=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin'
  });
  next();
}

export function createRequestProtection({secret, appOrigin, secure}) {
  const sessionName = secure ? '__Host-ezoza-sessiya' : 'ezoza-sessiya';
  const csrfName = secure ? '__Host-ezoza-himoya' : 'ezoza-himoya';
  const attributes = {httpOnly: true, sameSite: 'lax', secure, path: '/'};
  const cookieToken = (req, name) => {
    const value = cookie(req, name);
    return /^[a-zA-Z0-9_-]{43}$/u.test(value) ? value : '';
  };
  const session = (req) => cookieToken(req, sessionName);
  const signature = (nonce, sessionToken) => createHmac('sha256', secret).update(`${nonce}.${sessionToken}`).digest('base64url');
  const csrf = (req, res) => {
    let nonce = cookieToken(req, csrfName);
    if (!nonce) {
      nonce = tokenize();
      res.cookie(csrfName, nonce, attributes);
    }
    return signature(nonce, session(req));
  };
  const verifyCsrf = (req) => {
    const from = req.get('Origin');
    const expected = appOrigin || `${secure ? 'https' : 'http'}://${req.get('Host')}`;
    if ((from && from !== expected) || req.get('Sec-Fetch-Site') === 'cross-site') {
      error(403, 'So‘rov boshqa saytdan yuborildi.');
    }
    const nonce = cookieToken(req, csrfName);
    const sent = req.get('X-CSRF-Token') || '';
    if (!nonce || !/^[a-zA-Z0-9_-]{43}$/u.test(sent) ||
        !timingSafeEqual(Buffer.from(sent), Buffer.from(signature(nonce, session(req))))) {
      error(403, 'Himoya kaliti eskirgan. Sahifani yangilang va qayta urinib ko‘ring.');
    }
  };
  return {
    session, csrf, verifyCsrf,
    setSession: (res, value, maxAge) => res.cookie(sessionName, value, {...attributes, maxAge}),
    clearSession: (res) => res.clearCookie(sessionName, attributes)
  };
}

const formats = {
  'image/png': {extension: 'png', match: (bytes) => bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))},
  'image/jpeg': {extension: 'jpg', match: (bytes) => bytes.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))},
  'image/webp': {extension: 'webp', match: (bytes) => bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP'},
  'application/pdf': {extension: 'pdf', match: (bytes) => bytes.toString('ascii', 0, 5) === '%PDF-'},
  'text/plain': {extension: 'txt', match(bytes) {
    try {
      const text = new TextDecoder('utf-8', {fatal: true}).decode(bytes);
      return !text.includes('\0');
    } catch { return false; }
  }}
};

export function attachment(input) {
  if (input == null) return null;
  const {name, type, data} = input;
  const format = Object.hasOwn(formats, type) ? formats[type] : null;
  if (!format || typeof data !== 'string' || !data || data.length > 4 * Math.ceil(maxAttachment / 3) ||
      !/^[A-Za-z0-9+/]+={0,2}$/u.test(data)) {
    error(400, 'PNG, JPEG, WebP, PDF yoki UTF-8 TXT faylini tanlang. Eng katta hajm 2 MB.');
  }
  const bytes = Buffer.from(data, 'base64');
  if (bytes.length === 0 || bytes.length > maxAttachment || bytes.toString('base64') !== data || !format.match(bytes)) {
    error(400, 'Fayl buzilgan, hajmi ortiq yoki turi mos kelmadi.');
  }
  const base = clean(name, 120).replace(/[\\/:*?"<>|\n\t]/gu, '_').replace(/\.[^.]*$/u, '').trim();
  return {name: `${base || 'biriktirma'}.${format.extension}`, type, data, size: bytes.length};
}

export function download(res, file, {inline = false} = {}) {
  if (!file) error(404, 'Fayl topilmadi.');
  const safe = attachment(file);
  if (!inline || !safe.type.startsWith('image/')) res.attachment(safe.name);
  res.set('Content-Type', safe.type).set('Cache-Control', 'private, no-store').send(Buffer.from(safe.data, 'base64'));
}

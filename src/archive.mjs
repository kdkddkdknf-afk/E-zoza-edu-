import { createCipheriv, createDecipheriv, randomBytes, scrypt } from 'node:crypto';
import { appendFile, mkdir, rename, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { promisify } from 'node:util';
import { gzip, gunzip } from 'node:zlib';
import { portableCollections } from './database.mjs';
import { attachment, clean, error, now, uid, usernameOf, validPasswordHash } from './security.mjs';

const derive = promisify(scrypt);
const compress = promisify(gzip);
const decompress = promisify(gunzip);
const magic = Buffer.from('EZOZA-ARXIV\x01', 'utf8');
const maxArchive = 64 * 1024 ** 2;
const maxSnapshot = 192 * 1024 ** 2;
const timeFormatter = new Intl.DateTimeFormat('uz-Latn-UZ', {
  timeZone: 'Asia/Tashkent', dateStyle: 'short', timeStyle: 'medium', hourCycle: 'h23'
});

export function auditRecord(user, action, details = {}, subjectId) {
  return {
    id: uid(), at: now(), action: clean(action, 240), actorId: user?.id || null,
    actorName: user?.name || 'Tizim', actorRole: user?.role || 'system',
    subjectId: subjectId ?? user?.id ?? null, details
  };
}

export function logLine(event) {
  return JSON.stringify({
    raqam: event.id, belgi: event.at, vaqt: timeFormatter.format(new Date(event.at)), amal: event.action,
    bajaruvchi: event.actorName, bajaruvchiRaqami: event.actorId,
    rol: ({admin: 'Admin', student: 'O‘quvchi', system: 'Tizim'})[event.actorRole] || 'Tizim',
    oquvchiRaqami: event.subjectId, tafsilotlar: event.details
  });
}

export function logText(events) {
  return events.length ? `${events.map(logLine).join('\n')}\n` : '';
}

export function createAuditFile(path) {
  let pending = Promise.resolve();
  function queue(task) {
    const next = pending.catch(() => {}).then(task);
    pending = next;
    return next.catch(() => console.error('Jurnal fayliga yozib bo‘lmadi. Hodisalar bazada saqlangan.'));
  }
  return {
    rebuild: (getEvents) => queue(async () => {
      await mkdir(dirname(path), {recursive: true});
      const temporary = `${path}.yangilanmoqda`;
      await writeFile(temporary, logText(await getEvents()), {encoding: 'utf8', mode: 0o600});
      await rename(temporary, path);
    }),
    append: (events) => events.length ? queue(() => appendFile(path, logText(events), {encoding: 'utf8', mode: 0o600})) : Promise.resolve()
  };
}

function readTimestamp(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/u.test(value) ||
      !Number.isFinite(Date.parse(value))) return null;
  return value;
}

const validId = (value) => typeof value === 'string' && /^[a-zA-Z0-9_.:-]{1,120}$/u.test(value);
const auditRole = (value) => ({Admin: 'admin', 'O‘quvchi': 'student', Tizim: 'system'})[value];

export function parseLog(source) {
  const entries = source.replace(/^\uFEFF/u, '').split(/\r?\n/u).filter((line) => line.trim());
  if (entries.length > 100_000) error(400, 'Jurnal faylidagi satrlar soni 100 000 tadan oshdi.');
  try {
    return entries.map((line) => {
      const item = JSON.parse(line);
      const at = readTimestamp(item.belgi);
      const actorRole = auditRole(item.rol);
      const action = clean(item.amal, 240);
      const details = item.tafsilotlar;
      if (!validId(item.raqam) || !at || !Object.values({admin: 'admin', student: 'student', system: 'system'}).includes(actorRole) || !action ||
          !details || typeof details !== 'object' || Array.isArray(details) || line.length > 24_000) throw new Error();
      return {id: item.raqam, at, action, actorRole, actorId: validId(item.bajaruvchiRaqami) ? item.bajaruvchiRaqami : null,
        actorName: clean(item.bajaruvchi, 100) || 'Tizim', subjectId: validId(item.oquvchiRaqami) ? item.oquvchiRaqami : null, details};
    });
  } catch {
    error(400, 'Jurnal faylida E’zoza Edu shakliga mos kelmagan satr bor.');
  }
}

function archivePassword(value) {
  if (typeof value !== 'string' || value.length < 12 || value.length > 128) {
    error(400, 'Zaxira paroli 12–128 ta belgidan iborat bo‘lishi kerak.');
  }
  return value;
}

function archiveKey(password, salt) {
  return derive(archivePassword(password), salt, 32, {N: 32_768, r: 8, p: 2, maxmem: 64 * 1024 ** 2});
}

export async function makeArchive(state, password) {
  const salt = randomBytes(16);
  const nonce = randomBytes(12);
  const key = await archiveKey(password, salt);
  const records = Object.fromEntries(portableCollections.map((name) => [name, state[name]]));
  const payload = Buffer.from(JSON.stringify({version: 1, createdAt: now(), records}), 'utf8');
  if (payload.length > maxSnapshot) error(413, 'Holat faylining ochilgan hajmi 192 MB chegarasidan oshdi.');
  const cipher = createCipheriv('aes-256-gcm', key, nonce).setAAD(magic);
  const ciphertext = Buffer.concat([cipher.update(await compress(payload)), cipher.final()]);
  const archive = Buffer.concat([magic, salt, nonce, cipher.getAuthTag(), ciphertext]);
  if (archive.length > maxArchive) error(413, 'Zaxira faylining hajmi 64 MB chegarasidan oshdi.');
  return archive;
}

export function decodeUpload(value, limit = maxArchive) {
  if (typeof value !== 'string' || value.length > 4 * Math.ceil(limit / 3) || !/^[A-Za-z0-9+/]+={0,2}$/u.test(value)) {
    error(400, 'Fayl bo‘sh, buzilgan yoki ruxsat etilgan hajmdan katta.');
  }
  const bytes = Buffer.from(value, 'base64');
  if (!bytes.length || bytes.length > limit || bytes.toString('base64') !== value) error(400, 'Fayl buzilgan yoki hajmi ortiq.');
  return bytes;
}

function validatedArchive(document) {
  if (document?.version !== 1 || !readTimestamp(document.createdAt) || typeof document.records !== 'object' || !document.records) throw new Error();
  const state = {};
  for (const name of portableCollections) {
    const list = document.records[name];
    if (!Array.isArray(list) || list.length > 500_000) throw new Error();
    const ids = new Set();
    for (const entry of list) {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry) || !validId(entry.id) || ids.has(entry.id)) throw new Error();
      ids.add(entry.id);
    }
    state[name] = list;
  }
  const usernames = new Set();
  for (const user of state.users) {
    if (user.username !== usernameOf(user.username) || !user.username || usernames.has(user.username) ||
        !['admin', 'student'].includes(user.role) || !clean(user.name, 100) || !validPasswordHash(user.passwordHash) ||
        !Number.isSafeInteger(user.sessionVersion) || user.sessionVersion < 0 || typeof user.blocked !== 'boolean') throw new Error();
    usernames.add(user.username);
  }
  if (!state.users.some((user) => user.role === 'admin' && !user.blocked && !user.deletedAt) ||
      !state.audits.every((event) => readTimestamp(event.at) && clean(event.action, 240) && typeof event.actorName === 'string' &&
        ['admin', 'student', 'system'].includes(event.actorRole) && isObject(event.details))) throw new Error();
  validateSchoolRecords(state);
  return state;
}

const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);
const textFields = (row, fields) => fields.every((key) => typeof row[key] === 'string');
const question = (item) => isObject(item) && validId(item.id) && typeof item.prompt === 'string' && Array.isArray(item.options) &&
  item.options.length >= 2 && item.options.every((option) => typeof option === 'string') &&
  Number.isInteger(item.correct) && item.correct >= 0 && item.correct < item.options.length;

function validateSchoolRecords(state) {
  const count = (number) => Number.isSafeInteger(number) && number >= 0;
  const students = new Set(state.users.filter((user) => user.role === 'student').map((user) => user.id));
  const accounts = new Set(state.users.map((user) => user.id));
  const assignments = new Set(state.assignments.map((item) => item.id));
  const tests = new Set(state.tests.map((item) => item.id));
  const events = new Set(state.audits.map((item) => item.id));
  const valid = [
    state.grades.every((item) => students.has(item.studentId) && ['grade', 'points', 'rating'].includes(item.kind) &&
      Number.isSafeInteger(item.value) && readTimestamp(item.createdAt) && typeof item.comment === 'string'),
    state.attendance.every((item) => students.has(item.studentId) && /^\d{4}-\d\d-\d\d$/u.test(item.date) &&
      ['Keldi', 'Kelmadi', 'Sababli'].includes(item.status)),
    state.assignments.every((item) => (!item.studentId || students.has(item.studentId)) && textFields(item, ['title', 'description']) &&
      readTimestamp(item.dueAt) && readTimestamp(item.createdAt) && (!item.attachment || attachment(item.attachment))),
    state.submissions.every((item) => students.has(item.studentId) && assignments.has(item.assignmentId) && typeof item.answer === 'string' &&
      readTimestamp(item.createdAt) && readTimestamp(item.updatedAt) && (!item.attachment || attachment(item.attachment)) &&
      (!item.review || (count(item.review.points) && item.review.points <= 100 && typeof item.review.comment === 'string'))),
    state.messages.every((item) => accounts.has(item.userId) && textFields(item, ['name', 'body']) && ['admin', 'student'].includes(item.role) && readTimestamp(item.createdAt)),
    state.activityNotes.every((item) => students.has(item.studentId) && events.has(item.auditId) && textFields(item, ['comment', 'action'])),
    state.tests.every((item) => textFields(item, ['title', 'description']) && count(item.minutes) && typeof item.published === 'boolean' &&
      Array.isArray(item.questions) && item.questions.length > 0 && item.questions.every(question)),
    state.testAttempts.every((item) => students.has(item.userId) && tests.has(item.testId) && Array.isArray(item.questions) &&
      item.questions.length > 0 && item.questions.every(question) && isObject(item.answers) && Array.isArray(item.incidents) &&
      ['in_progress', 'completed', 'expired', 'blocked_cheating'].includes(item.status) && readTimestamp(item.deadline)),
    state.gameLevels.every((item) => validId(item.gameId) && textFields(item, ['title', 'rules', 'intro']) && Array.isArray(item.entries) &&
      [item.position, item.seconds, item.lives, item.points].every((value) => count(value) && value > 0) && (!item.image ||
        (['image/png', 'image/jpeg', 'image/webp'].includes(item.image.type) && attachment({...item.image, name: 'oyinga-biriktirilgan-rasm'})))),
    state.gameRuns.every((item) => students.has(item.userId) && validId(item.gameId) && validId(item.levelId) &&
      ['active', 'finished', 'lost', 'expired'].includes(item.status) && [item.score, item.index, item.lives, item.expiresAt].every(count) &&
      item.index <= item.rounds?.length && Array.isArray(item.rounds) && item.rounds.length > 0 && item.rounds.every(isObject) && Array.isArray(item.history))
  ];
  if (valid.some((collection) => !collection)) throw new Error();
}

export async function openArchive(encoded, password) {
  archivePassword(password);
  const bytes = decodeUpload(encoded);
  if (!bytes.subarray(0, magic.length).equals(magic) || bytes.length <= magic.length + 44) {
    error(400, 'E’zoza Edu zaxira faylini tanlang.');
  }
  const salt = bytes.subarray(magic.length, magic.length + 16);
  const nonce = bytes.subarray(magic.length + 16, magic.length + 28);
  const tag = bytes.subarray(magic.length + 28, magic.length + 44);
  const ciphertext = bytes.subarray(magic.length + 44);
  const key = await archiveKey(password, salt);
  try {
    const decipher = createDecipheriv('aes-256-gcm', key, nonce).setAAD(magic).setAuthTag(tag);
    const payload = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return validatedArchive(JSON.parse((await decompress(payload, {maxOutputLength: maxSnapshot})).toString('utf8')));
  } catch {
    error(400, 'Zaxira paroli noto‘g‘ri yoki fayl buzilgan.');
  }
}

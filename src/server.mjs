import express from 'express';
import { resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createServer } from 'node:http';
import { openDatabase, portableCollections } from './database.mjs';
import { auditRecord, createAuditFile, decodeUpload, logText, makeArchive, openArchive, parseLog } from './archive.mjs';
import {
  admin, attachment, clean, createRequestProtection, download, error, hashPassword, now, publicUser,
  setSecurityHeaders, tokenize, tokenHash, uid, usernameOf, verifyPassword
} from './security.mjs';
import { mountClassroom } from './classroom.mjs';
import { expireGameRuns, mountGames } from './games.mjs';
import { expireTestAttempts, mountTests, seedTests } from './tests.mjs';

const publicDirectory = fileURLToPath(new URL('../public/', import.meta.url));
const studentPages = ['/', '/tests', '/games', '/assignments', '/chat', '/profile'];
const adminPages = ['/admin', '/admin/students', '/admin/attendance', '/admin/assignments', '/admin/grades', '/admin/tests',
  '/admin/incidents', '/admin/games', '/admin/journal', '/admin/archive'];
const SESSION_AGE = 12 * 60 * 60 * 1000;
const FIVE_MINUTES = 5 * 60 * 1000;

function configuration(env) {
  const production = env.NODE_ENV === 'production' || Boolean(env.RAILWAY_ENVIRONMENT_ID);
  const base = env.RAILWAY_VOLUME_MOUNT_PATH;
  const databaseFile = env.SQLITE_PATH || (base ? join(base, 'data', 'ezoza.sqlite') : 'data/ezoza.sqlite');
  const logFile = env.LOG_PATH || (base ? join(base, 'logs', 'ezoza_edu.log') : 'logs/ezoza_edu.log');
  if (production && (!env.APP_SECRET || env.APP_SECRET.length < 32)) {
    throw new Error('Ishlab chiqarish muhitida APP_SECRET kamida 32 belgidan iborat bo‘lishi kerak.');
  }
  const origin = env.APP_ORIGIN ? new URL(env.APP_ORIGIN) : null;
  if (origin && !['http:', 'https:'].includes(origin.protocol)) throw new Error('APP_ORIGIN manzili HTTP yoki HTTPS bo‘lishi kerak.');
  return {
    production, databaseUrl: env.DATABASE_URL, databaseFile, logFile,
    secure: production || origin?.protocol === 'https:', appOrigin: origin?.origin,
    secret: env.APP_SECRET || tokenize(), trustProxy: env.TRUST_PROXY === '1' || Boolean(env.RAILWAY_ENVIRONMENT_ID),
    adminUsername: env.ADMIN_USERNAME || 'oqituvchi', adminPassword: env.ADMIN_PASSWORD,
    adminName: clean(env.ADMIN_NAME, 100) || 'O‘qituvchi'
  };
}

function authenticated(state, auth) {
  if (!auth) return undefined;
  const session = state.sessions.find((item) => item.id === auth && item.expiresAt > Date.now());
  if (!session) return undefined;
  return state.users.find((user) => user.id === session.userId && user.sessionVersion === session.version && !user.blocked && !user.deletedAt);
}

function apiStatus(res, status, message) {
  return res.status(status).json({message});
}

export async function createApp(env = process.env) {
  const config = configuration(env);
  const db = await openDatabase(config);
  const log = createAuditFile(resolve(config.logFile));
  const protection = createRequestProtection(config);
  const getEvents = async () => (await db.read(['audits'])).audits;
  let writeQueue = Promise.resolve();

  function serialize(task) {
    const result = writeQueue.then(task);
    writeQueue = result.catch(() => {});
    return result;
  }

  function record(state, user, events) {
    return (action, details = {}, subjectId, actor = user) => {
      const event = auditRecord(actor, action, details, subjectId);
      state.audits.push(event);
      events.push(event);
      return event;
    };
  }

  function change(req, callback, options = {}) {
    return serialize(async () => {
      const events = [];
      const result = await db.change((state) => {
        const user = req.user ? authenticated(state, req.auth) : undefined;
        if (req.user && (!user || user.id !== req.user.id || user.role !== req.user.role)) error(401, 'Sessiya tugagan. Qayta kiring.');
        return callback(state, record(state, user, events));
      }, options.collections);
      if (options.rebuild) await log.rebuild(getEvents);
      else await log.append(events);
      return result;
    });
  }

  const core = {read: db.read, change, uid, now, error, clean, admin, hashPassword, attachment, download};
  try {
    const existing = await db.read(['users']);
    if (!existing.users.some((user) => user.role === 'admin' && !user.deletedAt)) {
      const username = usernameOf(config.adminUsername);
      if (!username || !config.adminPassword) throw new Error('Birinchi ishga tushirishda ADMIN_USERNAME va ADMIN_PASSWORD qiymatlarini kiriting.');
      const passwordHash = await hashPassword(config.adminPassword);
      await db.change((state) => {
        if (state.users.some((user) => user.role === 'admin' && !user.deletedAt)) return;
        if (state.users.some((user) => user.username === username)) throw new Error('Boshlang‘ich o‘qituvchi logini band.');
        const user = {id: uid(), username, name: config.adminName, role: 'admin', passwordHash,
          sessionVersion: 1, blocked: false, createdAt: now(), deletedAt: null, mutedUntil: null};
        state.users.push(user);
        if (!state.tests.length) state.tests = seedTests(core);
        record(state, user, [])('Tizim ishga tayyorlandi');
      }, ['users', 'tests', 'audits']);
    }
    await log.rebuild(getEvents);
  } catch (failure) {
    await db.close();
    throw failure;
  }

  const dummyHash = await hashPassword(tokenize());
  const app = express();
  app.disable('x-powered-by').disable('etag');
  app.set('json escape', true);
  if (config.trustProxy) app.set('trust proxy', 1);
  app.use(setSecurityHeaders, (_req, res, next) => {
    if (config.secure) res.set('Strict-Transport-Security', 'max-age=31536000');
    next();
  });

  async function identify(req, _res, next) {
    const token = protection.session(req);
    req.auth = token ? tokenHash(token) : undefined;
    req.user = req.auth ? authenticated(await db.read(['users', 'sessions']), req.auth) : undefined;
    next();
  }

  async function limit(req, rule, identifiers) {
    const current = Date.now();
    const result = await change(req, (state, audit) => {
      state.limits = state.limits.filter((item) => item.expiresAt > current);
      const keys = identifiers.map(([scope, value, max]) => [`${rule}:${scope}:${tokenHash(String(value))}`, max]);
      for (const [id, max] of keys) {
        const entry = state.limits.find((item) => item.id === id);
        if (entry?.count >= max) {
          if (entry.count === max) {
            entry.count++;
            audit('So‘rovlar chegarasi qo‘llandi', {'bo‘lim': rule});
          }
          return Math.ceil((entry.expiresAt - current) / 1000);
        }
      }
      for (const [id] of keys) {
        const entry = state.limits.find((item) => item.id === id);
        if (entry) entry.count++;
        else state.limits.push({id, count: 1, expiresAt: current + FIVE_MINUTES});
      }
      return 0;
    }, {collections: ['users', 'sessions', 'limits', 'audits']});
    if (result) throw Object.assign(new Error('Urinishlar ko‘payib ketdi. Biroz kutib qayta urinib ko‘ring.'), {
      status: 429, publicMessage: 'Urinishlar ko‘payib ketdi. Biroz kutib qayta urinib ko‘ring.', retryAfter: result
    });
  }

  app.get('/health', async (_req, res) => {
    await db.read(['users']);
    res.set('Cache-Control', 'no-store').json({holat: 'tayyor'});
  });

  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'private, no-store');
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) protection.verifyCsrf(req);
    next();
  }, identify);

  const json = express.json({limit: '3mb'});
  const importJson = express.json({limit: '86mb'});
  app.use('/api', (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    if (!req.is('application/json')) error(415, 'So‘rov JSON shaklida bo‘lishi kerak.');
    const isImport = ['/admin/backup/restore', '/admin/logs/import'].includes(req.path);
    if (isImport) admin(req);
    (isImport ? importJson : json)(req, res, (failure) => {
      if (failure) return next(failure);
      if (req.body === null || Array.isArray(req.body) || typeof req.body !== 'object') {
        return apiStatus(res, 400, 'So‘rov ma’lumotlari yaroqsiz.');
      }
      return next();
    });
  });

  app.get('/api/auth/session', (req, res) => res.json({user: req.user ? publicUser(req.user) : null, csrf: protection.csrf(req, res)}));
  app.post('/api/auth/login', async (req, res) => {
    if (req.user) return res.json({user: publicUser(req.user)});
    const username = usernameOf(req.body.username);
    const attemptScopes = [['manzil', req.ip, 35], ['hisob va manzil', `${req.ip}:${username || 'mavjud emas'}`, 7]];
    if (username) attemptScopes.push(['hisob', username, 30]);
    await limit(req, 'Tizimga kirish', attemptScopes);
    const found = (await db.read(['users'])).users.find((user) => user.username === username && !user.deletedAt);
    const valid = await verifyPassword(req.body.password, found?.passwordHash || dummyHash);
    const token = tokenize();
    const result = await change(req, (state, audit) => {
      const user = found && state.users.find((item) => item.id === found.id && item.passwordHash === found.passwordHash);
      if (!valid || !user || user.blocked || user.deletedAt) {
        audit('Tizimga kirish rad etildi', {sabab: 'Login yoki parol tekshiruvidan o‘tmadi'}, user?.id);
        return null;
      }
      state.sessions = state.sessions.filter((item) => item.expiresAt > Date.now());
      state.sessions.push({id: tokenHash(token), userId: user.id, version: user.sessionVersion, expiresAt: Date.now() + SESSION_AGE});
      audit('Tizimga kirdi', {}, user.id, user);
      return publicUser(user);
    }, {collections: ['users', 'sessions', 'audits']});
    if (!result) return apiStatus(res, 401, 'Login yoki parol xato yoki hisob bloklangan.');
    protection.setSession(res, token, SESSION_AGE);
    return res.json({user: result});
  });

  app.use('/api', (req, _res, next) => {
    if (!req.user) error(401, 'Davom etish uchun tizimga kiring.');
    next();
  });
  app.post('/api/auth/logout', async (req, res) => {
    await change(req, (state, audit) => {
      state.sessions = state.sessions.filter((item) => item.id !== req.auth);
      audit('Tizimdan chiqdi');
    }, {collections: ['users', 'sessions', 'audits']});
    protection.clearSession(res);
    res.json({message: 'Tizimdan chiqdingiz.'});
  });

  app.use('/api/admin', (req, _res, next) => { admin(req); next(); });
  mountClassroom(app, core);
  mountTests(app, core);
  mountGames(app, core);

  app.get('/api/admin/overview', async (_req, res) => {
    const state = await db.read(['users', 'tests', 'testAttempts', 'assignments', 'audits']);
    res.json({
      students: state.users.filter((user) => user.role === 'student' && !user.deletedAt && !user.blocked).length,
      tests: state.tests.length, assignments: state.assignments.length,
      blocked: state.testAttempts.filter((attempt) => attempt.status === 'blocked_cheating').length,
      events: state.audits.slice(-5).reverse()
    });
  });

  app.get('/api/admin/logs', async (req, res) => {
    const events = await getEvents();
    const requested = Number(req.query.limit);
    const count = Math.min(Number.isSafeInteger(requested) && requested > 0 ? requested : 250, 1000);
    const before = typeof req.query.before === 'string' ? events.findIndex((item) => item.id === req.query.before) : events.length;
    const end = before < 0 ? events.length : before;
    const start = Math.max(0, end - count);
    const page = events.slice(start, end).reverse();
    res.json({events: page, total: events.length, next: start > 0 ? page.at(-1).id : null});
  });
  app.post('/api/admin/logs/download', async (req, res) => {
    await change(req, (_state, audit) => audit('Jurnal faylini yuklab oldi'), {collections: ['users', 'sessions', 'audits']});
    res.attachment('ezoza_edu.log').type('text/plain').send(logText(await getEvents()));
  });
  app.post('/api/admin/logs/import', async (req, res) => {
    await limit(req, 'Jurnal yuklash', [['hisob', req.user.id, 10]]);
    const source = new TextDecoder('utf-8', {fatal: true});
    let decoded;
    try { decoded = source.decode(decodeUpload(req.body.data, 24 * 1024 ** 2)); }
    catch { error(400, 'UTF-8 jurnal faylini tanlang. Eng katta hajm 24 MB.'); }
    const incoming = parseLog(decoded);
    const added = await change(req, (state, audit) => {
      const ids = new Set(state.audits.map((event) => event.id));
      let count = 0;
      for (const event of incoming) {
        if (ids.has(event.id)) continue;
        ids.add(event.id);
        state.audits.push(event);
        count++;
      }
      state.audits.sort((a, b) => a.at.localeCompare(b.at));
      audit('Avvalgi jurnal yuklandi', {yozuvlar: count});
      return count;
    }, {rebuild: true, collections: ['users', 'sessions', 'audits']});
    res.json({added, message: `Jurnalga ${added} ta yozuv qo‘shildi.`});
  });
  app.post('/api/admin/backup/export', async (req, res) => {
    await limit(req, 'Zaxira yaratish', [['hisob', req.user.id, 10]]);
    const state = await change(req, (state, audit) => {
      audit('Tizimning holat faylini eksport qildi');
      return state;
    });
    const bytes = await makeArchive(state, req.body.password);
    res.attachment('ezoza-edu-holat.ezoza').type('application/octet-stream').send(bytes);
  });
  app.post('/api/admin/backup/restore', async (req, res) => {
    if (req.body.confirm !== 'TIKLASH') error(400, 'Tiklashni tasdiqlash uchun TIKLASH so‘zini yozing.');
    await limit(req, 'Zaxiradan tiklash', [['hisob', req.user.id, 5]]);
    const restored = await openArchive(req.body.data, req.body.password);
    await change(req, (state, audit) => {
      for (const name of portableCollections) state[name] = restored[name];
      state.sessions = [];
      state.limits = [];
      audit('Tizim zaxiradan tiklandi');
    }, {rebuild: true});
    protection.clearSession(res);
    res.json({message: 'Holat tiklandi. Zaxiradagi login va parol bilan tizimga kiring.'});
  });
  app.use('/api', (_req, res) => apiStatus(res, 404, 'So‘rov manzili topilmadi.'));

  app.get(adminPages, identify, (req, res) => {
    if (!req.user) return res.redirect('/');
    admin(req);
    return res.set('Cache-Control', 'private, no-store').sendFile(join(publicDirectory, 'index.html'));
  });
  app.get(studentPages, (_req, res) => res.set('Cache-Control', 'no-store').sendFile(join(publicDirectory, 'index.html')));
  app.use(express.static(publicDirectory, {
    index: false, dotfiles: 'deny', maxAge: '1h', redirect: false,
    setHeaders(res, path) {
      if (/\.(?:css|js|html)$/iu.test(path)) res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    }
  }));
  app.use((_req, res) => apiStatus(res, 404, 'Sahifa topilmadi.'));
  let nextPublicRejection = 0;
  let publicRejections = 0;
  app.use(async (failure, req, res, next) => {
    if (res.headersSent) return next(failure);
    const status = [400, 401, 403, 404, 409, 410, 413, 415, 422, 429].includes(failure.status) ? failure.status : 500;
    if (failure.retryAfter) res.set('Retry-After', String(failure.retryAfter));
    const publicRejection = !req.user && [403, 413].includes(status);
    if (publicRejection) publicRejections++;
    const reduceRejections = publicRejection && Date.now() < nextPublicRejection;
    if (!reduceRejections && (status === 500 || status === 403 || status === 413)) {
      const events = [];
      const action = status === 500 ? 'Server xatosi' : status === 403 ? 'Ruxsatsiz so‘rov rad etildi' : 'Katta hajmdagi so‘rov rad etildi';
      const details = {holat: status, usul: req.method, manzil: clean(req.route?.path, 150) || 'Umumiy'};
      if (publicRejection) {
        details.umumiyRadlar = publicRejections;
        nextPublicRejection = Date.now() + 60_000;
        publicRejections = 0;
      }
      try {
        await serialize(async () => {
          await db.change((state) => record(state, req.user, events)(action, details), ['audits']);
          await log.append(events);
        });
      } catch {
        console.error('Tizim hodisasini bazaga yozib bo‘lmadi.');
        await log.append([auditRecord(req.user, action, details)]);
      }
      if (status === 500 && !config.production) console.error('Server xatosi:', failure);
    }
    const messages = {400: 'So‘rov ma’lumotlari yaroqsiz.', 403: 'Bu sahifaga kirish uchun ruxsat yo‘q.',
      413: 'Yuborilgan fayl yoki so‘rov hajmi juda katta.', 415: 'So‘rov shakli mos kelmadi.', 500: 'Ichki xato yuz berdi. Keyinroq qayta urinib ko‘ring.'};
    return apiStatus(res, status, failure.publicMessage || messages[status] || 'So‘rov bajarilmadi.');
  });
  let expiryTask;
  const expiry = setInterval(() => {
    if (expiryTask) return;
    const checks = [expireTestAttempts(core), expireGameRuns(core)];
    expiryTask = Promise.allSettled(checks)
      .then((results) => {
        if (results.some((result) => result.status === 'rejected')) console.error('Yakunlanmagan test va o‘yinlarni tekshirishda xato yuz berdi.');
      })
      .finally(() => { expiryTask = undefined; });
  }, 30_000);
  expiry.unref();
  return {app, async close() {
    clearInterval(expiry);
    await expiryTask;
    await writeQueue;
    await db.close();
  }};
}

async function start() {
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT qiymati 1 dan 65535 gacha bo‘lishi kerak.');
  const {app, close} = await createApp();
  const server = createServer(app);
  server.requestTimeout = 45_000;
  server.listen(port, process.env.BIND_HOST || '0.0.0.0', () => console.log(`E’zoza Edu ${port}-portda ishga tushdi.`));
  server.on('error', async () => {
    console.error('Serverni ishga tushirib bo‘lmadi. Port band yoki ruxsat berilmagan.');
    await close();
    process.exitCode = 1;
  });
  for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, () => server.close(() => { void close(); }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  start().catch((failure) => {
    if (failure.code || process.env.NODE_ENV === 'production' && !failure.message.includes('ADMIN_') && !failure.message.includes('APP_')) {
      console.error('E’zoza Edu ishga tushmadi. Muhit sozlamalari va ma’lumotlar bazasi ulanishini tekshiring.');
    } else console.error(failure.message);
    process.exitCode = 1;
  });
}

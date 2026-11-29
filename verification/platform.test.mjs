import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, readFile, realpath, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { openDatabase } from '../src/database.mjs';
import { createApp } from '../src/server.mjs';

const testPassword = 'sinf-tekshiruvi-2026';
const archivePassword = 'arxiv-tekshiruvi-2026';

async function testPlatform(folder, name) {
  const control = await createApp({SQLITE_PATH: join(folder, `${name}.sqlite`), LOG_PATH: join(folder, `${name}.log`),
    ADMIN_USERNAME: 'sinov-oqituvchi', ADMIN_NAME: 'Sinov o‘qituvchisi', ADMIN_PASSWORD: testPassword, APP_SECRET: randomUUID()});
  const server = createServer(control.app);
  server.listen(0, '127.0.0.1');
  try { await once(server, 'listening'); }
  catch (failure) { await control.close(); throw failure; }
  return {
    origin: `http://127.0.0.1:${server.address().port}`,
    async close() {
      await new Promise((resolve) => server.close(resolve));
      await control.close();
    }
  };
}

class BrowserSession {
  constructor(origin) {
    this.origin = origin;
    this.cookies = new Map();
    this.csrf = '';
  }

  async request(path, {method = 'GET', body, ignoreCsrf = false, status = 200, raw = false} = {}) {
    const headers = {Cookie: [...this.cookies].map(([key, value]) => `${key}=${value}`).join('; ')};
    if (method !== 'GET') {
      headers['Content-Type'] = 'application/json';
      headers.Origin = this.origin;
      if (!ignoreCsrf) headers['X-CSRF-Token'] = this.csrf;
    }
    const response = await fetch(this.origin + path, {
      method, headers, redirect: 'manual', body: method === 'GET' ? undefined : JSON.stringify(body || {})
    });
    for (const header of response.headers.getSetCookie()) {
      const pair = header.slice(0, header.indexOf(';'));
      const at = pair.indexOf('=');
      if (pair.slice(at + 1)) this.cookies.set(pair.slice(0, at), pair.slice(at + 1));
      else this.cookies.delete(pair.slice(0, at));
    }
    const content = raw ? Buffer.from(await response.arrayBuffer()) : await response.json();
    assert.equal(response.status, status, `${method} ${path}: ${raw ? response.status : JSON.stringify(content)}`);
    return {content, headers: response.headers};
  }

  async session() {
    const {content, headers} = await this.request('/api/auth/session');
    this.csrf = content.csrf;
    return {user: content.user, headers};
  }

  async login(username) {
    await this.session();
    const {headers} = await this.request('/api/auth/login', {method: 'POST', body: {username, password: testPassword}});
    return {user: (await this.session()).user, headers};
  }
}

test('HTTP orqali kirish, sinf ishlari, 3 qoidabuzarlik va boshqa bazaga tiklash', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'ezoza-sinov-'));
  let platform, target;
  try {
    platform = await testPlatform(folder, 'manba');
    const teacher = new BrowserSession(platform.origin);
    const {headers} = await teacher.request('/', {raw: true});
    assert.match(headers.get('Content-Security-Policy'), /frame-ancestors 'none'/u);
    assert.equal(headers.get('X-Frame-Options'), 'DENY');
    assert.equal(headers.get('X-Content-Type-Options'), 'nosniff');
    const {headers: scriptHeaders} = await teacher.request('/app.js?v=2', {raw: true});
    assert.match(scriptHeaders.get('Cache-Control'), /must-revalidate/u);
    await teacher.request('/api/auth/login', {method: 'POST', ignoreCsrf: true, status: 403});
    const adminLogin = await teacher.login('sinov-oqituvchi');
    assert.equal(adminLogin.user.role, 'admin');
    assert.match(adminLogin.headers.getSetCookie().join(' '), /HttpOnly; SameSite=Lax/u);

    const students = [];
    for (const [username, name] of [['sinf-ali', 'Ali Karimov'], ['sinf-gul', 'Gul Sobirova']]) {
      const {content} = await teacher.request('/api/classroom/students', {method: 'POST', status: 201,
        body: {name, username, password: testPassword}});
      students.push(content);
      assert.equal(content.passwordHash, undefined);
    }
    const ali = new BrowserSession(platform.origin);
    const gul = new BrowserSession(platform.origin);
    await ali.login('sinf-ali');
    await gul.login('sinf-gul');
    await ali.request('/admin', {status: 403});
    await ali.request('/api/admin/logs', {status: 403});
    await ali.request('/api/classroom/students', {status: 403});

    const {content: assignment} = await teacher.request('/api/classroom/assignments', {method: 'POST', status: 201, body: {
      title: 'O‘simlik hujayrasi', description: 'Uchta organoid vazifasini yozing.', studentId: students[0].id,
      deadline: new Date(Date.now() + 104_400_000).toISOString().slice(0, 16),
      attachment: {name: 'matn.txt', type: 'text/plain', data: Buffer.from('O‘simlik hujayrasi').toString('base64')}
    }});
    await gul.request(`/api/classroom/assignments/${assignment.id}/file`, {status: 404});
    assert.equal((await ali.request(`/api/classroom/assignments/${assignment.id}/file`, {raw: true})).content.toString(), 'O‘simlik hujayrasi');
    const {content: submission} = await ali.request(`/api/classroom/assignments/${assignment.id}/submission`, {
      method: 'POST', body: {answer: 'Xloroplast, mitoxondriya va vakuola.'}
    });
    await teacher.request(`/api/classroom/submissions/${submission.id}/review`, {method: 'PUT', body: {points: 88, comment: 'Yaxshi javob.'}});
    await teacher.request('/api/classroom/attendance', {method: 'PUT', body: {date: '2026-11-28', entries: [{studentId: students[0].id, status: 'Keldi'}]}});
    assert.equal((await ali.request('/api/classroom/profile')).content.summary.attendance.Keldi, 1);

    const {content: {tests: [biology]}} = await ali.request('/api/tests');
    const {content: attempt} = await ali.request(`/api/tests/${biology.id}/start`, {method: 'POST'});
    assert.equal(attempt.questions[0].correct, undefined);
    await gul.request(`/api/test-attempts/${attempt.id}`, {status: 404});
    const eventsUrl = `/api/test-attempts/${attempt.id}/events`;
    const event = (type, id = randomUUID()) => ({id, type, questionId: attempt.questions[0].id});
    const first = event('copy');
    assert.equal((await ali.request(eventsUrl, {method: 'POST', body: first})).content.strikes, 1);
    assert.equal((await ali.request(eventsUrl, {method: 'POST', body: first})).content.strikes, 1);
    const results = await Promise.all(['context_menu', 'page_hidden'].map((type) => ali.request(eventsUrl, {method: 'POST', body: event(type)})));
    assert.ok(results.some(({content}) => content.status === 'blocked_cheating'));
    const {content: incidents} = await teacher.request('/api/admin/test-incidents');
    assert.deepEqual(incidents.attempts[0].incidents.map((item) => item.strike), [1, 2, 3]);
    assert.equal(incidents.attempts[0].incidents[2].blocked, true);

    const {content: chatMessage} = await ali.request('/api/chat/messages', {method: 'POST', status: 201, body: {body: 'Barg rangi < yashil >.'}});
    assert.ok(chatMessage.id || chatMessage.message?.id);
    const {content: log} = await teacher.request('/api/admin/logs/download', {method: 'POST', raw: true});
    assert.match(log.toString(), /Test qoidasi buzildi/u);
    assert.match(await readFile(join(folder, 'manba.log'), 'utf8'), /Tizimga kirdi/u);
    assert.doesNotMatch(log.toString(), new RegExp(testPassword, 'u'));

    const {content: archive} = await teacher.request('/api/admin/backup/export', {method: 'POST', raw: true, body: {password: archivePassword}});
    target = await testPlatform(folder, 'manzil');
    const newTeacher = new BrowserSession(target.origin);
    await newTeacher.login('sinov-oqituvchi');
    const restoreBody = {confirm: 'TIKLASH', data: archive.toString('base64'), password: archivePassword};
    await newTeacher.request('/api/admin/backup/restore', {method: 'POST', body: {...restoreBody, password: 'xato-parol-2026'}, status: 400});
    assert.equal((await newTeacher.request('/api/admin/overview')).content.students, 0);
    await newTeacher.request('/api/admin/backup/restore', {method: 'POST', body: restoreBody});
    assert.equal((await newTeacher.session()).user, null);
    await newTeacher.login('sinov-oqituvchi');
    assert.equal((await newTeacher.request('/api/admin/overview')).content.students, 2);
    const migrated = new BrowserSession(target.origin);
    await migrated.login('sinf-ali');
    assert.equal((await migrated.request(`/api/test-attempts/${attempt.id}`)).content.status, 'blocked_cheating');
    assert.equal((await migrated.request('/api/classroom/profile')).content.submissions[0].review.points, 88);
    const {content: imported} = await newTeacher.request('/api/admin/logs/import', {method: 'POST', body: {data: log.toString('base64')}});
    assert.equal(imported.added, 0);

    const brute = new BrowserSession(platform.origin);
    await brute.session();
    for (let attemptNumber = 0; attemptNumber < 7; attemptNumber++) {
      await brute.request('/api/auth/login', {method: 'POST', status: 401, body: {username: 'sinf-sinov', password: testPassword}});
    }
    const limited = await brute.request('/api/auth/login', {method: 'POST', status: 429, body: {username: 'sinf-sinov', password: testPassword}});
    assert.ok(Number(limited.headers.get('retry-after')) > 0);
  } finally {
    if (target) await target.close();
    if (platform) await platform.close();
    const output = await realpath(folder);
    if (dirname(output) === await realpath(tmpdir())) await rm(output, {recursive: true, force: true});
  }
});

test('PostgreSQL tranzaksiyasi va parallel saqlash', {skip: !process.env.EZOZA_TEST_DATABASE_URL}, async () => {
  const options = {databaseUrl: process.env.EZOZA_TEST_DATABASE_URL};
  const first = await openDatabase(options);
  const second = await openDatabase(options);
  const id = randomUUID();
  try {
    await first.change((state) => state.limits.push({id, count: 0}), ['limits']);
    const increment = (db) => db.change((state) => { state.limits.find((entry) => entry.id === id).count++; }, ['limits']);
    await Promise.all([increment(first), increment(second), increment(first), increment(second)]);
    await assert.rejects(second.change((state) => {
      state.limits.find((entry) => entry.id === id).count = 17;
      throw new Error('Qaytarish sinovi');
    }, ['limits']), /Qaytarish sinovi/u);
    assert.equal((await first.read(['limits'])).limits.find((entry) => entry.id === id).count, 4);
  } finally {
    await first.change((state) => { state.limits = state.limits.filter((entry) => entry.id !== id); }, ['limits']);
    await Promise.all([first.close(), second.close()]);
  }
});

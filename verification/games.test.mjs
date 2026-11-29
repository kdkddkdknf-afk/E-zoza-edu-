import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { gameExamples } from '../public/game-guides.js';
import { gameTemplates } from '../public/game-admin.js';
import { adminGamesView, gamesView } from '../public/games.js';
import { mountGames } from '../src/games.mjs';

const student = { id: 'oquvchi-sinov', role: 'student' };
const teacher = { id: 'oqituvchi-sinov', role: 'admin' };

function gameFixture() {
  const state = { gameLevels: [], gameRuns: [] };
  const routes = new Map();
  const app = Object.fromEntries(['get', 'post', 'put', 'delete'].map((method) => [method, (path, handler) => {
    routes.set(`${method} ${path}`, handler);
  }]));
  const error = (status, message) => { throw Object.assign(new Error(message), { status }); };
  const core = {
    uid: randomUUID, error, admin(req) { if (req.user.role !== 'admin') error(403, 'Ruxsat yo‘q.'); },
    read: async () => state, change: async (_req, callback) => callback(state, () => {}),
  };
  mountGames(app, core);

  async function call(method, path, user = student, params = {}, body = {}, query = {}) {
    let result, status = 200;
    const res = { status(value) { status = value; return this; }, json(value) { result = value; } };
    await routes.get(`${method} ${path}`)({ user, params, body, query }, res);
    return { status, result };
  }

  async function finish(run) {
    const stored = state.gameRuns.find(({ id }) => id === run.id);
    while (run.status === 'active') {
      const round = stored.rounds[run.index];
      assert.equal(Object.hasOwn(run.round, 'answer'), false);
      if (round.options) assert.equal(round.options.filter(({ id }) => id === round.answer).length, 1);
      const answer = run.mechanic === 'mikroskop' ? { choice: round.answer, focus: round.focus, objective: round.objective } : round.answer;
      const { result } = await call('post', '/api/games/runs/:runId/answer', student, { runId: run.id }, { index: run.index, answer });
      assert.equal(result.correct, true);
      assert.ok(result.run.index > run.index);
      run = result.run;
    }
    assert.equal(run.status, 'finished');
    return run;
  }

  const adminCatalog = async () => (await call('get', '/api/admin/games', teacher)).result;
  const studentCatalog = async () => (await call('get', '/api/games')).result;
  const start = async (gameId, levelId) => (await call('post', '/api/games/:gameId/levels/:levelId/start', student, { gameId, levelId })).result;
  return { state, call, adminCatalog, studentCatalog, start, finish };
}

test('1000 ta tayyor bosqich saqlash tekshiruvidan o‘tadi, ochiladi va yakunlanadi', async () => {
  const fixture = gameFixture();
  const catalog = await fixture.adminCatalog();
  assert.equal(catalog.length, 10);
  for (const game of catalog) {
    assert.equal(game.levels.length, 100);
    assert.equal(new Set(game.levels.map(({ title }) => title)).size, 100, game.title);
    assert.equal(new Set(game.levels.map(({ entries }) => JSON.stringify(entries.map((entry) => JSON.stringify(entry)).sort()))).size, 100, game.title);
    await assert.rejects(fixture.start(game.id, game.levels[1].id), { status: 403 });

    for (const level of game.levels) {
      assert.ok(level.builtIn && level.entries.length > 0 && level.intro && level.rules);
      const { result: saved } = await fixture.call('put', '/api/admin/games/:gameId/levels/:levelId', teacher, { gameId: game.id, levelId: level.id }, level);
      assert.equal(saved.customized, true);
      const run = await fixture.start(game.id, level.id);
      assert.equal(run.practice, false);
      assert.equal(run.variant, null);
      assert.ok(run.total > 0);
      if (game.mechanic === 'krossvord') {
        const stored = fixture.state.gameRuns.find(({ id }) => id === run.id);
        const { board, answer } = stored.rounds[0];
        const letters = new Map(board.cells.map(({ id }, index) => [id, answer[index]]));
        assert.equal(board.cells.length, answer.length);
        for (const [index, clue] of board.clues.entries()) {
          const marker = board.cells.find(({ markers }) => markers.includes(clue.number));
          const word = Array.from({ length: clue.length }, (_, char) => letters.get(clue.direction === 'Eniga'
            ? `${marker.row}-${marker.col + char}` : `${marker.row + char}-${marker.col}`)).join('');
          assert.equal(word, level.entries[index].word);
        }
      }
      const finished = await fixture.finish(run);
      assert.ok(finished.score > 0);
      if (game.mechanic === 'zanjir') assert.ok(finished.history.every(({ mode, base }) => mode && base));
      if (game.mechanic === 'tarmoq') assert.ok(finished.history.every(({ source }) => source));
    }

    const studentView = (await fixture.studentCatalog()).find(({ id }) => id === game.id);
    assert.ok(studentView.levels.every((level) => level.done && !level.locked && !Object.hasOwn(level, 'entries')));
    assert.equal(studentView.variants, 2048);
  }
  assert.equal(fixture.state.gameRuns.length, 1000);
});

test('Erkin mashq, 10 ta tayyor namuna va oldingi maxsus bosqichlar', async () => {
  const fixture = gameFixture();
  const catalog = await fixture.adminCatalog();
  for (const game of catalog) {
    const { result: practice } = await fixture.call('post', '/api/games/:gameId/practice/start', student, { gameId: game.id });
    assert.ok(practice.practice && practice.variant >= 1 && practice.variant <= 2048);
    assert.equal((await fixture.finish(practice)).score, 0);
    await assert.rejects(fixture.start(game.id, game.levels[1].id), { status: 403 });

    const example = gameExamples[game.mechanic];
    assert.ok(example.entries.length > 0);
    const { status, result: newLevel } = await fixture.call('post', '/api/admin/games/:gameId/levels', teacher, { gameId: game.id }, example);
    assert.equal(status, 201);
    assert.equal(newLevel.position, 101);
    assert.equal(newLevel.builtIn, false);
    assert.equal(newLevel.entries.length, example.entries.length);
  }

  const { id: gameId, levels } = catalog[0];
  const originalCustom = fixture.state.gameLevels.find((level) => level.gameId === gameId);
  originalCustom.position = 4;
  const secondCustom = { ...originalCustom, id: 'eski-beshinchi', position: 5, title: 'Eski ikkinchi topshiriq' };
  fixture.state.gameLevels.push(secondCustom);
  for (const level of levels.slice(0, 3)) await fixture.finish(await fixture.start(gameId, level.id));
  assert.ok(await fixture.start(gameId, originalCustom.id));
  await fixture.call('put', '/api/admin/games/:gameId/levels/:levelId', teacher, { gameId, levelId: originalCustom.id }, originalCustom);
  const updated = (await fixture.adminCatalog())[0].levels.slice(100);
  assert.deepEqual(updated.map(({ id, position }) => [id, position]), [[originalCustom.id, 101], [secondCustom.id, 102]]);
  await fixture.call('put', '/api/admin/games/:gameId/levels/:levelId', teacher, { gameId, levelId: levels[0].id }, {
    ...levels[0], title: 'Vaqtinchalik tahrir',
  });
  await fixture.call('delete', '/api/admin/games/:gameId/levels/:levelId', teacher, { gameId, levelId: levels[0].id });
  const [restored] = (await fixture.adminCatalog())[0].levels;
  assert.equal(restored.title, levels[0].title);
  assert.equal(restored.customized, undefined);
});

test('Ilmiy o‘yin qoidalari va krossvordning xato katagi', async () => {
  const fixture = gameFixture();
  const games = new Map((await fixture.adminCatalog()).map((game) => [game.id, game.levels]));
  assert.deepEqual([games.get('hujayra')[24].difficulty, games.get('hujayra')[25].difficulty, games.get('hujayra')[60].difficulty],
    ['Boshlang‘ich', 'O‘rta', 'Murakkab']);
  assert.ok(games.get('hujayra').some(({ model }) => model === 'animal'));
  assert.equal(games.get('komplementarlik').at(-1).entries.length, 18);
  assert.ok(games.get('komplementarlik').at(-1).entries.some(({ mode }) => mode === 'iRNK'));
  assert.ok(games.get('sistematika').some(({ direction, entries }) => direction === 'narrow' && entries.some(({ label }) => label === 'Plantae')));
  assert.ok(games.get('genetika').at(-1).entries.some(({ intermediate }) => intermediate));

  const ecology = games.get('ekotizim').find(({ chain }) => chain);
  const unordered = { ...ecology, entries: [...ecology.entries].reverse() };
  await assert.rejects(fixture.call('post', '/api/admin/games/:gameId/preview', teacher, { gameId: 'ekotizim' }, unordered), { status: 400 });

  const [crossword] = games.get('krossvord');
  const run = await fixture.start('krossvord', crossword.id);
  const { board, answer } = fixture.state.gameRuns.find(({ id }) => id === run.id).rounds[0];
  const incorrect = (answer[0] === 'Z' ? 'A' : 'Z') + answer.slice(1);
  const { result } = await fixture.call('post', '/api/games/runs/:runId/answer', student, { runId: run.id }, { index: 0, answer: incorrect });
  assert.equal(result.correct, false);
  assert.deepEqual(result.wrongCells, [board.cells[0].id]);
  assert.equal(result.run.lives, run.lives - 1);
  assert.equal(result.run.index, run.index);
});

test('Qisqa katalog, alohida o‘yin, admin ko‘rigi va rasmli nusxa', async () => {
  const fixture = gameFixture();
  const { result: overview } = await fixture.call('get', '/api/admin/games', teacher, {}, {}, { summary: '1' });
  assert.equal(overview.length, 10);
  assert.ok(overview.every((game) => game.readyCount === 100 && !Object.hasOwn(game, 'levels')));
  const { result: studentOverview } = await fixture.call('get', '/api/games', student, {}, {}, { summary: '1' });
  assert.ok(studentOverview.every((game) => game.readyCount === 100 && game.completedCount === 0 && !Object.hasOwn(game, 'levels')));
  for (const { id: gameId, mechanic } of overview) {
    const { result: game } = await fixture.call('get', '/api/games/:gameId', student, { gameId });
    assert.equal(game.levels.length, 100);
    assert.ok(game.levels.every((item) => !Object.hasOwn(item, 'entries')));
    const { result: adminGame } = await fixture.call('get', '/api/admin/games/:gameId', teacher, { gameId });
    const templates = gameTemplates(adminGame);
    assert.equal(templates.length, 6);
    assert.deepEqual(templates.at(-1), gameExamples[mechanic]);
    for (const template of templates) {
      const { result: preview } = await fixture.call('post', '/api/admin/games/:gameId/preview', teacher, { gameId }, template);
      assert.ok(preview.roundCount > 0 && preview.examples.length > 0 && preview.examples.length <= 4);
      assert.ok(preview.examples.every(({ prompt, answer }) => prompt && answer));
    }
    assert.equal(fixture.state.gameLevels.length, 0);
  }
  await assert.rejects(fixture.call('get', '/api/admin/games/:gameId', student, { gameId: 'hujayra' }), { status: 403 });
  const create = (body) => fixture.call('post', '/api/admin/games/:gameId/levels', teacher, { gameId: 'hujayra' }, body);
  const example = gameExamples.hujayra;
  const { result: original } = await create({ ...example,
    image: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a5N0AAAAASUVORK5CYII=' });
  const { result: copy } = await create({ ...example, copyFrom: original.id });
  assert.notEqual(copy.id, original.id);
  assert.equal(copy.hasImage, true);
  assert.equal((await create({ ...example, copyFrom: original.id, image: null })).result.hasImage, false);
});

function renderNode(tag, properties = {}, ...children) {
  const node = {
    tag, properties, value: properties.value === undefined ? '' : String(properties.value), isConnected: true,
    children: [], dataset: {}, listeners: {}, addEventListener(name, handler) { this.listeners[name] = handler; }, reportValidity() { return true; },
    setAttribute(name, value) { this.properties[name] = value; },
    append(...items) { this.children.push(...items.flat(Infinity).filter((item) => item != null)); },
    replaceChildren(...items) {
      assert.ok(items.every((item) => item?.tag));
      this.children = items;
    },
  };
  node.append(...children);
  if (tag === 'select') node.options = node.children;
  return node;
}

function findNodes(node, match) {
  if (typeof node !== 'object' || node === null) return [];
  return [...(match(node) ? [node] : []), ...node.children.flatMap((child) => findNodes(child, match))];
}

test('10 ta o‘yin boshlanadi va ularning boshqaruv elementlari tugun sifatida chiziladi', async (context) => {
  const previousWindow = globalThis.window;
  globalThis.window = { clearInterval() {}, setInterval() { return 1; }, scrollTo() {} };
  context.after(() => {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  });
  const fixture = gameFixture();
  const root = renderNode('main');
  let cleanup;
  const view = { root, el: renderNode, onCleanup(callback) { cleanup = callback; }, notice(message) { throw new Error(message); }, async api(path, options = {}) {
    const [, , admin, gameId, tail] = path.split('/');
    const href = new URL(path, 'http://localhost');
    if (href.pathname === '/api/games') return (await fixture.call('get', '/api/games', student, {}, {}, { summary: '1' })).result;
    if (href.pathname === '/api/admin/games') return (await fixture.call('get', '/api/admin/games', teacher, {}, {}, { summary: '1' })).result;
    if (admin === 'games') {
      if (options.method === 'POST') return fixture.start(gameId, href.pathname.split('/').at(-2));
      return (await fixture.call('get', '/api/games/:gameId', student, { gameId })).result;
    }
    const id = tail;
    if (options.method === 'POST') {
      const action = href.pathname.endsWith('/preview') ? 'preview' : 'levels';
      return (await fixture.call('post', `/api/admin/games/:gameId/${action}`, teacher, { gameId: id }, options.body)).result;
    }
    return (await fixture.call('get', '/api/admin/games/:gameId', teacher, { gameId: id })).result;
  } };
  const buttons = (label) => findNodes(root, (node) => node.tag === 'button' && node.children.includes(label));
  const guides = (label) => findNodes(root, (node) => node.tag === 'summary' && node.children.includes(label));
  const stageCards = () => findNodes(root, (node) => node.tag === 'article' && node.properties.class === 'game-level panel');
  await gamesView(view);
  const studentChoices = buttons('Bosqichlar va qo‘llanma');
  assert.equal(studentChoices.length, 10);
  const interfaces = {
    hujayra: 'game-cell-diagram', zanjir: 'game-dna', piramida: 'game-pyramid', anatomiya: 'game-human-diagram',
    tarmoq: 'game-web', panjara: 'game-punnett', mikroskop: 'game-scope', krossvord: 'game-crossword-form',
    refleks: 'game-reflex', vaqt: 'game-timeline',
  };
  const studentCatalog = await fixture.studentCatalog();
  for (const [index, choice] of studentChoices.entries()) {
    await choice.properties.onClick();
    assert.equal(guides('Qanday o‘ynaladi?').length, 1);
    assert.equal(stageCards().length, 10);
    assert.equal(buttons('Mashqni boshlash').length, 1);
    const [picker] = findNodes(root, (node) => node.tag === 'select');
    assert.equal(picker.options.length, 10);
    picker.properties.onChange({ target: { value: '9' } });
    assert.ok(stageCards().at(-1).children[0].children[0].startsWith('100-bosqich.'));
    picker.properties.onChange({ target: { value: '0' } });
    await buttons('Boshlash')[0].properties.onClick();
    const [stage] = findNodes(root, (node) => node.properties.class === 'game-stage panel');
    const mechanic = studentCatalog[index].mechanic;
    assert.ok(stage && stage.properties['data-mechanic'] === mechanic);
    assert.ok(findNodes(stage, (node) => (node.properties.class || '').split(' ').includes(interfaces[mechanic])).length);
  }
  cleanup();
  await adminGamesView(view);
  const teacherChoices = buttons('Bosqichlar va qo‘llanma');
  const catalog = await fixture.adminCatalog();
  assert.equal(teacherChoices.length, 10);
  for (const [index, choice] of teacherChoices.entries()) {
    await choice.properties.onClick();
    assert.equal(guides('Bosqich va element qo‘shish qo‘llanmasi').length, 1);
    assert.ok(stageCards().length < 100);
    const [search] = findNodes(root, (node) => node.tag === 'input' && node.properties.type === 'search');
    search.value = '100';
    search.listeners.input();
    assert.equal(stageCards().length, 1);
    assert.match(stageCards()[0].children[0].children[0], /^100-bosqich/u);
    buttons('Nusxa olish')[0].properties.onClick();
    assert.ok(findNodes(root, (node) => node.tag === 'input' && node.properties.name === 'title' && node.value.endsWith('· nusxa')).length);
    buttons('Bosqichlarga qaytish')[0].properties.onClick();
    buttons('Bosqich qo‘shish')[0].properties.onClick();
    assert.equal(findNodes(root, (node) => node.properties.class === 'button game-template-choice').length, 6);
    buttons('Shablonni ishlatish')[0].properties.onClick();
    const [form] = findNodes(root, (node) => node.tag === 'form');
    assert.ok(findNodes(form, (node) => node.tag === 'input' && node.properties.name === 'title' && node.value));
    assert.equal(findNodes(form, (node) => node.tag === 'fieldset').length, catalog[index].levels[0].entries.length);
    await buttons('O‘yin ko‘rinishini tekshirish')[0].properties.onClick();
    assert.ok(findNodes(form, (node) => node.tag === 'h3' && node.children.includes('O‘yindagi topshiriqlar namunasi')).length);
  }
});

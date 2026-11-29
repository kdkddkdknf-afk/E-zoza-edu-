const IN_PROGRESS = 'in_progress';
const BLOCKED = 'blocked_cheating';
const EXPIRED = 'expired';
const COMPLETED = 'completed';
const MAX_QUESTIONS = 40;
const TEST_WRITES = { collections: ['users', 'sessions', 'audits', 'tests'] };
const ATTEMPT_WRITES = { collections: ['users', 'sessions', 'audits', 'testAttempts'] };
const START_WRITES = { collections: [...ATTEMPT_WRITES.collections, 'tests'] };

const INCIDENTS = Object.freeze({
  copy: 'Nusxa olishga urinish',
  cut: 'Kesib olishga urinish',
  select_all: 'Barcha matnni belgilashga urinish',
  source: 'Sahifa manbasini ochishga urinish',
  save: 'Sahifani saqlashga urinish',
  print: 'Sahifani chop etishga urinish',
  devtools: 'Dasturchi vositalarini ochishga urinish',
  context_menu: 'Kontekst menyusini ochishga urinish',
  window_blur: 'Oynadan chiqish yoki boshqa ilovaga o‘tish',
  page_hidden: 'Tab almashtirish yoki ekran yashirilishi',
  page_hide: 'Test sahifasini tark etish',
  app_navigation: 'Platformadagi boshqa bo‘limga o‘tish'
});

const seedQuestions = [
  ['Hujayraning irsiy axborotini eukariot hujayrada asosan qaysi organoid saqlaydi?', ['Yadro', 'Ribosoma', 'Golji apparati'], 0],
  ['O‘simlik bargida fotosintez asosan qaysi organoidda sodir bo‘ladi?', ['Mitoxondriya', 'Xloroplast', 'Vakuola'], 1],
  ['Oqsil sintezi uchun qaysi tuzilma bevosita mas’ul?', ['Hujayra devori', 'Lizosoma', 'Ribosoma'], 2],
  ['Hujayra membranasi qanday vazifani bajaradi?', ['Moddalar kirishi va chiqishini boshqaradi', 'Butun irsiy axborotni saqlaydi', 'Suvni fotosintezsiz shakarga aylantiradi'], 0],
  ['Yashil o‘simlik hujayrasida katta markaziy vakuola nimaga yordam beradi?', ['Oqsilni aminokislotalarga aylantirishga', 'Hujayra ichki bosimini saqlashga', 'Xromosomalarni ko‘paytirishga'], 1],
  ['Ko‘plab eukariot hujayralarda energiya almashinuvida qaysi organoid muhim rol o‘ynaydi?', ['Yadrocha', 'Golji apparati', 'Mitoxondriya'], 2]
];

export function seedTests(core) {
  return [{
    id: core.uid(),
    title: 'Hujayra va uning organoidlari',
    description: 'Hujayra tuzilishi, organoidlar va ularning vazifalariga oid oltita savol.',
    minutes: 8,
    published: true,
    questions: seedQuestions.map(([prompt, options, correct]) => ({ id: core.uid(), prompt, options, correct })),
    updatedAt: core.now()
  }];
}

function parseTest(core, body) {
  const input = body ?? {};
  const title = typeof input.title === 'string' ? core.clean(input.title, 120) : '';
  const description = typeof input.description === 'string' ? core.clean(input.description, 1500) : '';
  if (!title) core.error(400, 'Test sarlavhasini kiriting.');
  if (!Number.isInteger(input.minutes) || input.minutes < 1 || input.minutes > 180) {
    core.error(400, 'Test vaqti 1 dan 180 daqiqagacha bo‘lishi kerak.');
  }
  if (!Array.isArray(input.questions) || input.questions.length < 1 || input.questions.length > MAX_QUESTIONS) {
    core.error(400, 'Test 1 dan 40 tagacha savoldan iborat bo‘lishi kerak.');
  }
  const questions = input.questions.map((question, index) => {
    const prompt = typeof question?.prompt === 'string' ? core.clean(question.prompt, 700) : '';
    if (!prompt || !Array.isArray(question.options) || question.options.length < 2 || question.options.length > 5) {
      core.error(400, `${index + 1}-savol uchun matn va 2 dan 5 tagacha javob variantini kiriting.`);
    }
    const options = question.options.map(option => typeof option === 'string' ? core.clean(option, 350) : '');
    if (options.some(option => !option) || new Set(options.map(option => option.toLocaleLowerCase('uz'))).size !== options.length) {
      core.error(400, `${index + 1}-savolning variantlari to‘ldirilgan va bir-biridan farqli bo‘lishi kerak.`);
    }
    if (!Number.isInteger(question.correct) || question.correct < 0 || question.correct >= options.length) {
      core.error(400, `${index + 1}-savol uchun to‘g‘ri javobni belgilang.`);
    }
    return { id: core.uid(), prompt, options, correct: question.correct };
  });
  return { title, description, minutes: input.minutes, published: input.published === true, questions, updatedAt: core.now() };
}

function requireStudent(req, core) {
  if (req.user.role !== 'student') core.error(403, 'Bu amal o‘quvchilar uchun mavjud.');
}

function getAttempt(state, req, core) {
  const attempt = state.testAttempts.find(item => item.id === req.params.id && item.userId === req.user.id);
  if (!attempt) core.error(404, 'Test urinishi topilmadi.');
  return attempt;
}

function visibleStatus(attempt, now) {
  return attempt.status === IN_PROGRESS && now >= attempt.deadline ? EXPIRED : attempt.status;
}

function tally(attempt) {
  return attempt.questions.filter(question => attempt.answers[question.id] === question.correct).length;
}

function closeAttempt(attempt, status, now, audit) {
  attempt.status = status;
  attempt.completedAt = status === EXPIRED ? attempt.deadline : now;
  if (status !== BLOCKED) {
    attempt.correctCount = tally(attempt);
    attempt.score = Math.round(attempt.correctCount * 100 / attempt.questions.length);
  }
  const action = {
    [COMPLETED]: 'Test yakunlandi',
    [EXPIRED]: 'Test vaqti tugadi',
    [BLOCKED]: 'Test qoidabuzarlik sababli bloklandi'
  }[status];
  audit(action, { testRaqami: attempt.testId, urinishRaqami: attempt.id, test: attempt.title, ball: attempt.score }, attempt.userId);
}

function closeIfExpired(attempt, now, audit) {
  if (attempt.status === IN_PROGRESS && now >= attempt.deadline) closeAttempt(attempt, EXPIRED, now, audit);
}

export async function expireTestAttempts(core) {
  const now = core.now();
  const {testAttempts} = await core.read(['testAttempts']);
  if (!testAttempts.some((attempt) => attempt.status === IN_PROGRESS && now >= attempt.deadline)) return;
  await core.change({}, (state, audit) => {
    for (const attempt of state.testAttempts) closeIfExpired(attempt, now, audit);
  }, ATTEMPT_WRITES);
}

function summarize(attempt, now) {
  const status = visibleStatus(attempt, now);
  const correctCount = status === EXPIRED && attempt.status === IN_PROGRESS ? tally(attempt) : attempt.correctCount;
  const score = status === EXPIRED && attempt.status === IN_PROGRESS
    ? Math.round(correctCount * 100 / attempt.questions.length)
    : attempt.score;
  return {
    id: attempt.id, testId: attempt.testId, title: attempt.title, status, score, correctCount,
    finalized: attempt.status !== IN_PROGRESS,
    strikes: attempt.incidents.length,
    questionCount: attempt.questions.length,
    deadline: attempt.deadline,
    createdAt: attempt.createdAt,
    completedAt: status === EXPIRED ? attempt.deadline : attempt.completedAt
  };
}

function presentAttempt(attempt, now) {
  const summary = summarize(attempt, now);
  const active = summary.status === IN_PROGRESS;
  const questions = active ? attempt.questions.map(({ id, prompt, options }) => ({ id, prompt, options })) : [];
  return { ...summary, now, questions, answers: active ? attempt.answers : {}, cursor: attempt.cursor };
}

function findQuestion(attempt, id, core) {
  const index = attempt.questions.findIndex(question => question.id === id);
  if (index < 0) core.error(400, 'Joriy savol topilmadi.');
  return { index, question: attempt.questions[index] };
}

function recordIncident(attempt, input, now, audit, core) {
  if (typeof input?.id !== 'string' || !/^[A-Za-z0-9_-]{12,80}$/.test(input.id)
    || typeof input.type !== 'string' || !Object.hasOwn(INCIDENTS, input.type)) {
    core.error(400, 'Qoidabuzarlik hodisasi noto‘g‘ri.');
  }
  if (attempt.incidents.some(incident => incident.id === input.id)) return;
  const { index, question } = findQuestion(attempt, input.questionId, core);
  const strike = attempt.incidents.length + 1;
  const incident = {
    id: input.id, type: input.type, label: INCIDENTS[input.type], happenedAt: now,
    page: '/tests', questionId: question.id, questionNumber: index + 1, question: question.prompt,
    strike, blocked: strike >= 3
  };
  attempt.incidents.push(incident);
  audit('Test qoidasi buzildi', {
    testRaqami: attempt.testId, test: attempt.title, urinishRaqami: attempt.id, sahifa: incident.page,
    savol: incident.questionNumber, hodisa: incident.label, urinish: strike, bloklandi: incident.blocked
  }, attempt.userId);
  if (incident.blocked) closeAttempt(attempt, BLOCKED, now, audit);
}

export function mountTests(app, core) {
  app.get('/api/tests', async (req, res) => {
    requireStudent(req, core);
    const state = await core.read(['tests', 'testAttempts']);
    const now = core.now();
    const attempts = state.testAttempts.filter(attempt => attempt.userId === req.user.id);
    const tests = state.tests.filter(test => test.published).map(({ id, title, description, minutes, questions }) => ({
      id, title, description, minutes, questionCount: questions.length
    }));
    res.json({ tests, attempts: attempts.map(attempt => summarize(attempt, now)) });
  });

  app.post('/api/tests/:id/start', async (req, res) => {
    requireStudent(req, core);
    const result = await core.change(req, (state, audit) => {
      const now = core.now();
      const attempts = state.testAttempts.filter(attempt => attempt.userId === req.user.id);
      for (const attempt of attempts) closeIfExpired(attempt, now, audit);
      const previous = attempts.find(attempt => attempt.testId === req.params.id);
      if (previous) return presentAttempt(previous, now);
      const active = attempts.find(attempt => attempt.status === IN_PROGRESS);
      if (active) core.error(409, 'Boshqa test davom etmoqda. Avval o‘sha testni yakunlang.');
      const test = state.tests.find(item => item.id === req.params.id && item.published);
      if (!test) core.error(404, 'Test topilmadi yoki hali e’lon qilinmagan.');
      const attempt = {
        id: core.uid(), userId: req.user.id, testId: test.id, title: test.title,
        questions: structuredClone(test.questions), answers: {}, incidents: [], cursor: 0,
        status: IN_PROGRESS, score: null, correctCount: null, createdAt: now, completedAt: null,
        deadline: new Date(Date.parse(now) + test.minutes * 60_000).toISOString()
      };
      state.testAttempts.push(attempt);
      audit('Test boshlandi', { testRaqami: test.id, test: test.title, urinishRaqami: attempt.id }, req.user.id);
      return presentAttempt(attempt, now);
    }, START_WRITES);
    res.json(result);
  });

  app.get('/api/test-attempts/:id', async (req, res) => {
    requireStudent(req, core);
    const attempt = getAttempt(await core.read(['testAttempts']), req, core);
    res.json(presentAttempt(attempt, core.now()));
  });

  app.put('/api/test-attempts/:id/answer', async (req, res) => {
    requireStudent(req, core);
    const result = await core.change(req, (state, audit) => {
      const attempt = getAttempt(state, req, core);
      const now = core.now();
      closeIfExpired(attempt, now, audit);
      if (attempt.status === IN_PROGRESS) {
        const { index, question } = findQuestion(attempt, req.body?.questionId, core);
        const option = req.body?.option;
        if (option !== undefined && (!Number.isInteger(option) || option < 0 || option >= question.options.length)) {
          core.error(400, 'Javob varianti noto‘g‘ri.');
        }
        if (option !== undefined) attempt.answers[question.id] = option;
        attempt.cursor = index;
      }
      return presentAttempt(attempt, now);
    }, ATTEMPT_WRITES);
    res.json(result);
  });

  app.post('/api/test-attempts/:id/events', async (req, res) => {
    requireStudent(req, core);
    const result = await core.change(req, (state, audit) => {
      const attempt = getAttempt(state, req, core);
      const now = core.now();
      closeIfExpired(attempt, now, audit);
      if (attempt.status === IN_PROGRESS) {
        const events = Array.isArray(req.body?.events) ? req.body.events : [req.body];
        if (events.length === 0 || events.length > 10) core.error(400, 'Hodisa qaydlari soni noto‘g‘ri.');
        for (const event of events) {
          if (attempt.status !== IN_PROGRESS) break;
          recordIncident(attempt, event, now, audit, core);
        }
      }
      return summarize(attempt, now);
    }, ATTEMPT_WRITES);
    res.json(result);
  });

  app.post('/api/test-attempts/:id/finish', async (req, res) => {
    requireStudent(req, core);
    const result = await core.change(req, (state, audit) => {
      const attempt = getAttempt(state, req, core);
      const now = core.now();
      closeIfExpired(attempt, now, audit);
      if (attempt.status === IN_PROGRESS) closeAttempt(attempt, COMPLETED, now, audit);
      return presentAttempt(attempt, now);
    }, ATTEMPT_WRITES);
    res.json(result);
  });

  app.get('/api/admin/tests', async (req, res) => {
    core.admin(req);
    const state = await core.read(['tests']);
    res.json({ tests: state.tests });
  });

  app.post('/api/admin/tests', async (req, res) => {
    core.admin(req);
    const record = { id: core.uid(), ...parseTest(core, req.body) };
    await core.change(req, (state, audit) => {
      state.tests.push(record);
      audit('Test yaratildi', { testRaqami: record.id, test: record.title, elonQilindi: record.published });
    }, TEST_WRITES);
    res.status(201).json(record);
  });

  app.put('/api/admin/tests/:id', async (req, res) => {
    core.admin(req);
    const record = { id: req.params.id, ...parseTest(core, req.body) };
    await core.change(req, (state, audit) => {
      const index = state.tests.findIndex(test => test.id === record.id);
      if (index < 0) core.error(404, 'Test topilmadi.');
      state.tests[index] = record;
      audit('Test tahrirlandi', { testRaqami: record.id, test: record.title, elonQilindi: record.published });
    }, TEST_WRITES);
    res.json(record);
  });

  app.get('/api/admin/test-incidents', async (req, res) => {
    core.admin(req);
    const state = await core.read(['users', 'testAttempts']);
    const users = new Map(state.users.map(user => [user.id, user.name]));
    const now = core.now();
    const attempts = state.testAttempts.map(attempt => ({
      ...summarize(attempt, now), userId: attempt.userId,
      student: users.get(attempt.userId) || 'O‘chirilgan o‘quvchi', incidents: attempt.incidents
    }));
    attempts.sort((first, second) => second.createdAt.localeCompare(first.createdAt));
    res.json({ attempts });
  });
}

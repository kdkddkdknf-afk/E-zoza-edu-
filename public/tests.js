const labels = {
  in_progress: 'Davom etmoqda',
  completed: 'Yakunlangan',
  expired: 'Vaqti tugagan',
  blocked_cheating: 'Qoidabuzarlik sababli bloklangan'
};

const when = new Intl.DateTimeFormat('uz-Latn-UZ', {
  timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
});

const statusClass = { completed: 'good', expired: 'muted-state', blocked_cheating: 'bad', in_progress: 'pending' };
const optionLetters = ['A', 'B', 'C', 'D', 'E'];

function heading(el, title, subtitle) {
  return el('div', { class: 'page-heading tests-heading' }, el('div', {}, el('h1', {}, title), el('p', { class: 'muted' }, subtitle)));
}

function statusText(el, status) {
  return el('span', { class: `test-status ${statusClass[status] || ''}` }, labels[status] || 'Boshlanmagan');
}

function timeText(value) {
  return value ? when.format(new Date(value)) : '—';
}

function incidentId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), value => value.toString(16).padStart(2, '0')).join('');
}

function updateAttemptUrl(id) {
  const url = new URL(location.href);
  if (id) url.searchParams.set('urinish', id);
  else url.searchParams.delete('urinish');
  if (url.href !== location.href) history.replaceState(history.state, '', url);
}

function keyboardIncident(event) {
  if (event.key === 'F12') return 'devtools';
  if (!(event.ctrlKey || event.metaKey)) return '';
  const key = event.key.toLowerCase();
  if (event.shiftKey && ['i', 'j', 'c'].includes(key)) return 'devtools';
  return { c: 'copy', x: 'cut', a: 'select_all', u: 'source', s: 'save', p: 'print' }[key] || '';
}

function protectAttempt(ctx, attempt, controls) {
  const endpoint = `/api/test-attempts/${encodeURIComponent(attempt.id)}/events`;
  const storageKey = `ezoza-test-hodisalari:${attempt.id}`;
  const pending = new Map();
  const requests = new Set();
  let stagedDeparture = null;
  let stopped = false;
  let lastShortcut = null;
  let networkWarning = false;

  try {
    const stored = JSON.parse(sessionStorage.getItem(storageKey) || '[]');
    if (Array.isArray(stored)) {
      for (const item of stored.slice(0, 10)) {
        if (item && typeof item.id === 'string' && typeof item.type === 'string' && typeof item.questionId === 'string') {
          pending.set(item.id, item);
        }
      }
    }
  } catch {
    // Sahifa yopilgandagi vaqtinchalik xotira ayrim brauzerlarda cheklangan.
  }

  function savePending() {
    try {
      if (pending.size) sessionStorage.setItem(storageKey, JSON.stringify([...pending.values()]));
      else sessionStorage.removeItem(storageKey);
    } catch {
      // Joriy sahifada xabarlar xotirada saqlanadi.
    }
  }

  function flush() {
    if (stopped || pending.size === 0) return Promise.resolve(true);
    const events = [...pending.values()].slice(0, 10);
    const request = ctx.api(endpoint, { method: 'POST', body: { events }, keepalive: true });
    const tracked = request.then(result => {
      for (const event of events) pending.delete(event.id);
      if (result.status !== 'in_progress') pending.clear();
      savePending();
      networkWarning = false;
      if (!stopped) controls.applyStatus(result);
      return true;
    }).catch(() => {
      if (!stopped && !networkWarning) {
        networkWarning = true;
        controls.say('Aloqa uzildi. Hodisa qaydi ulanish tiklanganda yuboriladi.');
      }
      return false;
    }).finally(() => requests.delete(tracked));
    requests.add(tracked);
    return tracked;
  }

  function add(type, id = incidentId()) {
    if (stopped) return Promise.resolve(true);
    if (!pending.has(id) && pending.size < 10) {
      pending.set(id, { id, type, questionId: controls.questionId() });
      savePending();
    }
    return flush();
  }

  function depart(type) {
    if (stagedDeparture) return flush();
    stagedDeparture = incidentId();
    return add(type, stagedDeparture);
  }

  function returned() {
    if (document.visibilityState === 'visible' && document.hasFocus()) stagedDeparture = null;
    if (pending.size) flush();
  }

  function changedVisibility() {
    if (document.visibilityState === 'hidden') depart('page_hidden');
    else returned();
  }

  function prevent(event, type) {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!type || event.repeat) return;
    const now = performance.now();
    if (event.type !== 'keydown' && lastShortcut?.type === type && now - lastShortcut.time < 500) return;
    if (event.type === 'keydown') lastShortcut = { type, time: now };
    add(type);
  }

  function onKey(event) {
    const type = keyboardIncident(event);
    if (type) prevent(event, type);
  }

  const listeners = [
    [document, 'keydown', onKey, true],
    [document, 'contextmenu', event => prevent(event, 'context_menu'), true],
    [document, 'copy', event => prevent(event, 'copy'), true],
    [document, 'cut', event => prevent(event, 'cut'), true],
    [document, 'selectstart', event => prevent(event), true],
    [document, 'dragstart', event => prevent(event), true],
    [document, 'visibilitychange', changedVisibility],
    [window, 'blur', () => depart('window_blur')],
    [window, 'pagehide', () => depart('page_hide')],
    [window, 'pageshow', returned],
    [window, 'focus', returned],
    [window, 'online', () => flush()],
    [window, 'beforeprint', event => prevent(event, 'print')]
  ];
  for (const [target, name, listener, options] of listeners) target.addEventListener(name, listener, options);

  const retry = window.setInterval(() => {
    if (navigator.onLine && pending.size && requests.size === 0) flush();
  }, 3000);
  flush();

  return {
    async leave() {
      let timeout;
      const wait = new Promise(resolve => { timeout = window.setTimeout(resolve, 1500); });
      try {
        await Promise.race([depart('app_navigation'), wait]);
      } finally {
        window.clearTimeout(timeout);
      }
    },
    async settle() {
      if (pending.size && requests.size === 0) await flush();
      await Promise.all([...requests]);
      return pending.size === 0;
    },
    stop() {
      stopped = true;
      window.clearInterval(retry);
      for (const [target, name, listener, options] of listeners) target.removeEventListener(name, listener, options);
    }
  };
}

function studentResult(ctx, attempt, openList) {
  const { root, el } = ctx;
  const blocked = attempt.status === 'blocked_cheating';
  const summary = blocked
    ? 'Uchta qoidabuzarlik qayd etildi. Ushbu testni davom ettirib bo‘lmaydi.'
    : `${attempt.questionCount} ta savoldan ${attempt.correctCount} tasiga to‘g‘ri javob berdingiz.`;
  root.replaceChildren(heading(el, 'Test natijasi', attempt.title),
    el('section', { class: 'panel test-result' },
      statusText(el, attempt.status),
      el('h2', {}, blocked ? 'Test bloklandi' : `${attempt.score} / 100 ball`),
      el('p', {}, summary),
      el('p', { class: 'muted' }, `Qayd etilgan vaqt · ${timeText(attempt.completedAt)}`),
      el('button', { type: 'button', class: 'button', onClick: openList }, 'Testlar ro‘yxatiga qaytish')));
}

function drawExam(ctx, attempt, callbacks) {
  const { root, el, api } = ctx;
  let current = Math.max(0, Math.min(attempt.cursor, attempt.questions.length - 1));
  let strikes = attempt.strikes;
  let isFinished = false;
  let isSubmitting = false;
  let answerWrite = Promise.resolve();
  let answerError = null;
  let protection;
  let timerId;
  let nextExpiryCheck = 0;
  const answers = { ...attempt.answers };
  const serverOffset = Date.parse(attempt.now) - Date.now();
  const deadline = Date.parse(attempt.deadline);
  const remainingText = el('strong', { class: 'test-timer', role: 'timer', 'aria-label': 'Qolgan vaqt' });
  const notice = el('p', { class: 'test-live-notice', role: 'status', 'aria-live': 'polite' });
  const questionBox = el('div', { class: 'test-question-box' });
  const questionRail = el('div', { class: 'test-question-rail', 'aria-label': 'Savollar ro‘yxati' });
  const finish = el('button', { type: 'button', class: 'button primary', onClick: () => finishAttempt() }, 'Testni yakunlash');
  const strikeIndicator = el('span', { class: 'test-strikes' });

  root.replaceChildren(heading(el, attempt.title, 'Javoblaringiz avtomatik saqlanadi.'),
    el('section', { class: 'panel test-exam', 'aria-label': 'Test savollari' },
      el('div', { class: 'test-exam-top' },
        el('div', {}, el('p', { class: 'muted' }, 'Qolgan vaqt'), remainingText),
        el('div', {}, el('p', { class: 'muted' }, 'Qoidabuzarliklar'), strikeIndicator)),
      notice, questionRail, questionBox,
      el('div', { class: 'test-exam-actions' }, finish)));

  function stop() {
    if (isFinished) return;
    isFinished = true;
    window.clearInterval(timerId);
    protection?.stop();
  }

  function say(message) {
    notice.textContent = message;
  }

  function showStrikes(announce) {
    strikeIndicator.textContent = `${strikes}/3`;
    strikeIndicator.classList.toggle('test-strikes-danger', strikes > 0);
    if (!announce) return;
    if (strikes === 1) say('1/3 — 2 ta imkoniyat qoldi. Test sahifasida qoling.');
    if (strikes === 2) say('2/3 — oxirgi imkoniyat. Keyingi qoidabuzarlik testni bloklaydi.');
  }

  function applyStatus(result) {
    if (isFinished) return;
    if (result.status !== 'in_progress') {
      stop();
      callbacks.result(result);
    } else if (result.strikes > strikes) {
      strikes = result.strikes;
      showStrikes(true);
    }
  }

  function saveAnswer(questionId, option) {
    const endpoint = `/api/test-attempts/${encodeURIComponent(attempt.id)}/answer`;
    answerWrite = answerWrite.then(async () => {
      if (isFinished) return;
      try {
        const result = await api(endpoint, { method: 'PUT', body: { questionId, option } });
        applyStatus(result);
        if (option !== undefined) answerError?.delete(questionId);
      } catch {
        if (option !== undefined) {
          answerError ??= new Map();
          answerError.set(questionId, option);
          say('Javob saqlanmadi. Aloqani tekshirib, qayta urinib ko‘ring.');
        }
      }
    });
    return answerWrite;
  }

  function chooseQuestion(index) {
    current = index;
    showQuestion();
    saveAnswer(attempt.questions[index].id);
  }

  function showQuestion() {
    const question = attempt.questions[current];
    questionRail.replaceChildren(...attempt.questions.map((item, index) => el('button', {
      class: `test-question-step${index === current ? ' current' : ''}${Object.hasOwn(answers, item.id) ? ' answered' : ''}`,
      type: 'button', 'aria-label': `${index + 1}-savol`, 'aria-current': index === current ? 'step' : undefined,
      onClick: () => chooseQuestion(index)
    }, String(index + 1))));
    questionBox.replaceChildren(
      el('p', { class: 'muted' }, `${current + 1}-savol / ${attempt.questions.length}`),
      el('h2', {}, question.prompt),
      el('div', { class: 'test-options', role: 'group', 'aria-label': 'Javob variantlari' }, ...question.options.map((option, index) => {
        const selected = answers[question.id] === index;
        return el('button', {
          type: 'button', class: `test-option${selected ? ' selected' : ''}`, 'aria-pressed': String(selected),
          onClick: () => {
            answers[question.id] = index;
            showQuestion();
            questionBox.querySelectorAll('.test-option')[index]?.focus();
            saveAnswer(question.id, index);
          }
        }, el('span', { class: 'test-option-letter' }, optionLetters[index]), el('span', {}, option));
      })),
      el('div', { class: 'test-exam-actions between' },
        el('button', { type: 'button', class: 'button', disabled: current === 0, onClick: () => chooseQuestion(current - 1) }, 'Oldingi savol'),
        el('button', { type: 'button', class: 'button', disabled: current + 1 === attempt.questions.length, onClick: () => chooseQuestion(current + 1) }, 'Keyingi savol')));
  }

  async function finishAttempt(deadlineReached = false) {
    if (isSubmitting || isFinished) return;
    isSubmitting = true;
    finish.disabled = true;
    try {
      await answerWrite;
      if (answerError?.size && !deadlineReached) {
        for (const [key, value] of answerError) saveAnswer(key, value);
        await answerWrite;
        if (answerError.size) throw new Error('Javoblarni saqlash uchun internetga qayta ulaning.');
      }
      const settled = await protection.settle();
      if (isFinished) return;
      if (!settled && !deadlineReached) throw new Error('Testni yakunlash uchun internetga qayta ulaning.');
      const result = await api(`/api/test-attempts/${encodeURIComponent(attempt.id)}/finish`, { method: 'POST' });
      applyStatus(result);
    } catch (error) {
      say(error.message);
    } finally {
      isSubmitting = false;
      if (!isFinished) finish.disabled = false;
    }
  }

  showQuestion();
  showStrikes(strikes > 0);
  protection = protectAttempt(ctx, attempt, { questionId: () => attempt.questions[current].id, say, applyStatus });
  function updateClock() {
    const left = Math.max(0, Math.ceil((deadline - (Date.now() + serverOffset)) / 1000));
    remainingText.textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
    if (left <= 30) remainingText.classList.add('test-strikes-danger');
    if (!left && Date.now() >= nextExpiryCheck) {
      nextExpiryCheck = Date.now() + 5000;
      finishAttempt(true);
    }
  }
  timerId = window.setInterval(updateClock, 1000);
  updateClock();
  return { stop, leave: protection.leave };
}

async function studentTests(ctx) {
  const { root, el, api, notice } = ctx;
  let open = true;
  let currentExam = null;
  let pendingStart = false;
  ctx.onCleanup(() => {
    open = false;
    currentExam?.stop();
  });
  ctx.onBeforeNavigate?.(() => currentExam?.leave());

  function showResult(attempt) {
    if (!open) return;
    currentExam?.stop();
    currentExam = null;
    studentResult(ctx, attempt, () => showList());
  }

  function openAttempt(attempt) {
    if (!open) return;
    currentExam?.stop();
    currentExam = null;
    updateAttemptUrl(attempt.id);
    if (attempt.status === 'in_progress') currentExam = drawExam(ctx, attempt, { result: showResult });
    else showResult(attempt);
  }

  async function startTest(test, button) {
    if (pendingStart) return;
    pendingStart = true;
    button.disabled = true;
    try {
      const attempt = await api(`/api/tests/${encodeURIComponent(test.id)}/start`, { method: 'POST' });
      openAttempt(attempt);
    } catch (error) {
      if (open) notice(error.message, 'error');
    } finally {
      button.disabled = false;
      pendingStart = false;
    }
  }

  async function openExisting(id) {
    if (pendingStart) return;
    pendingStart = true;
    try {
      const attempt = await api(`/api/test-attempts/${encodeURIComponent(id)}`);
      openAttempt(attempt);
      if (attempt.status === 'expired' && !attempt.finalized) {
        api(`/api/test-attempts/${encodeURIComponent(id)}/finish`, { method: 'POST' }).catch(() => {});
      }
    } catch (error) {
      if (open) notice(error.message, 'error');
      await showList();
    } finally {
      pendingStart = false;
    }
  }

  async function showList() {
    if (!open) return;
    updateAttemptUrl(null);
    const title = heading(el, 'Testlar', 'Mavzular bo‘yicha bilimingizni tekshiring va natijangizni kuzating.');
    root.replaceChildren(title, el('p', { class: 'muted' }, 'Testlar yuklanmoqda…'));
    try {
      const { tests, attempts } = await api('/api/tests');
      if (!open) return;
      const latest = new Map(attempts.map(attempt => [attempt.testId, attempt]));
      const active = attempts.find(attempt => attempt.status === 'in_progress');
      const rules = el('details', { class: 'panel test-rules', open: true },
        el('summary', {}, 'Test qoidalari'),
        el('ul', {},
          el('li', {}, 'Test vaqtida sahifada qoling. Boshqa sahifa, oyna, tab yoki ilovaga o‘tish qayd etiladi.'),
          el('li', {}, 'Matnni nusxalash, sahifa manbasini ochish va kontekst menyusidan foydalanish taqiqlanadi.'),
          el('li', {}, 'Ikki marta ogohlantirish beriladi. Uchinchi qoidabuzarlikda test avtomatik bloklanadi.'),
          el('li', {}, 'Nazorat brauzer qayd eta oladigan hodisalarga asoslanadi.')));
      const cards = tests.map(test => {
        const prior = latest.get(test.id);
        const button = el('button', {
          type: 'button', class: `button${prior?.status === 'in_progress' || !prior ? ' primary' : ''}`,
          disabled: !prior && !!active,
          onClick: () => prior ? openExisting(prior.id) : startTest(test, button)
        }, prior?.status === 'in_progress' ? 'Davom ettirish' : prior ? 'Natijani ko‘rish' : 'Testni boshlash');
        return el('article', { class: 'panel test-card' },
          statusText(el, prior?.status), el('h2', {}, test.title),
          el('p', { class: 'muted' }, test.description || 'Biologiyadan mavzuli test.'),
          el('p', { class: 'test-card-meta' }, `${test.questionCount} ta savol · ${test.minutes} daqiqa`),
          prior?.score != null ? el('strong', {}, `${prior.score} / 100 ball`) : null,
          button);
      });
      const withdrawn = attempts.filter(attempt => !tests.some(test => test.id === attempt.testId));
      const history = withdrawn.length ? el('section', { class: 'panel test-history' }, el('h2', {}, 'Avvalgi testlar'),
        ...withdrawn.map(attempt => el('div', { class: 'test-history-item' },
          el('span', {}, attempt.title), statusText(el, attempt.status),
          el('button', { type: 'button', class: 'button', onClick: () => openExisting(attempt.id) }, attempt.status === 'in_progress' ? 'Davom ettirish' : 'Natijani ko‘rish')))) : null;
      root.replaceChildren(title, rules,
        cards.length ? el('div', { class: 'test-card-grid' }, ...cards) : el('p', { class: 'panel' }, 'Hozircha e’lon qilingan test yo‘q.'),
        ...(history ? [history] : []));
    } catch (error) {
      if (open) root.replaceChildren(title, el('p', { class: 'panel', role: 'alert' }, error.message));
    }
  }

  const id = new URL(location.href).searchParams.get('urinish');
  if (id) await openExisting(id);
  else await showList();
}

function editableQuestion(question) {
  return {
    key: incidentId(), prompt: question?.prompt ?? '', options: [...(question?.options ?? ['', '', ''])],
    correct: question?.correct ?? 0
  };
}

function testEditor(ctx, record, goBack) {
  const { root, el, api, notice } = ctx;
  const title = el('input', { type: 'text', maxLength: 120, required: true, value: record?.title ?? '' });
  const description = el('textarea', { maxLength: 1500, rows: 3 });
  description.value = record?.description ?? '';
  const minutes = el('input', { type: 'number', min: 1, max: 180, required: true, value: record?.minutes ?? 10 });
  const published = el('input', { type: 'checkbox', checked: record?.published ?? false });
  const questions = (record?.questions ?? [null]).map(editableQuestion);
  const questionList = el('div', { class: 'test-editor-questions' });
  const addQuestion = el('button', { type: 'button', class: 'button', onClick: () => {
    if (questions.length === 40) return;
    questions.push(editableQuestion());
    renderQuestions();
    questionList.lastElementChild?.querySelector('textarea')?.focus();
  } }, 'Savol qo‘shish');
  const submit = el('button', { type: 'submit', class: 'button primary' }, 'Testni saqlash');
  const feedback = el('p', { class: 'test-live-notice', role: 'alert' });

  function renderQuestions() {
    addQuestion.disabled = questions.length === 40;
    questionList.replaceChildren(...questions.map((question, index) => {
      const prompt = el('textarea', {
        rows: 2, maxLength: 700, required: true, onInput: event => { question.prompt = event.target.value; }
      });
      prompt.value = question.prompt;
      return el('fieldset', { class: 'test-editor-question' },
        el('legend', {}, `${index + 1}-savol`),
        el('label', { class: 'test-field' }, 'Savol matni', prompt),
        el('p', { class: 'muted' }, 'To‘g‘ri javob yonidagi doirani belgilang.'),
        el('div', { class: 'test-editor-options' }, ...question.options.map((option, optionIndex) => el('div', { class: 'test-editor-option' },
          el('label', { class: 'test-correct' }, el('input', {
            type: 'radio', name: `t-${question.key}`, checked: question.correct === optionIndex,
            'aria-label': `${optionLetters[optionIndex]} variant to‘g‘ri javob`, onChange: () => { question.correct = optionIndex; }
          }), optionLetters[optionIndex]),
          el('input', {
            type: 'text', required: true, maxLength: 350, value: option,
            'aria-label': `${optionLetters[optionIndex]}-variant matni`,
            onInput: event => { question.options[optionIndex] = event.target.value; }
          }),
          el('button', {
            type: 'button', class: 'button test-option-remove', disabled: question.options.length <= 2,
            'aria-label': `${optionLetters[optionIndex]}-variantni olib tashlash`, onClick: () => {
              question.options.splice(optionIndex, 1);
              if (question.correct === optionIndex) question.correct = 0;
              else if (question.correct > optionIndex) question.correct--;
              renderQuestions();
            }
          }, 'Olib tashlash')))),
        el('div', { class: 'test-exam-actions between' },
          el('button', {
            type: 'button', class: 'button', disabled: question.options.length >= 5, onClick: () => {
              question.options.push('');
              renderQuestions();
              questionList.children[index].querySelector('.test-editor-option:last-child input[type="text"]')?.focus();
            }
          }, 'Variant qo‘shish'),
          el('button', {
            type: 'button', class: 'button', disabled: questions.length === 1, onClick: () => {
              questions.splice(index, 1);
              renderQuestions();
            }
          }, 'Savolni olib tashlash')));
    }));
  }

  async function save(event) {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    feedback.textContent = '';
    const body = {
      title: title.value, description: description.value, minutes: Number(minutes.value), published: published.checked,
      questions: questions.map(question => ({ prompt: question.prompt, options: question.options, correct: question.correct }))
    };
    try {
      await api(record ? `/api/admin/tests/${encodeURIComponent(record.id)}` : '/api/admin/tests', {
        method: record ? 'PUT' : 'POST', body
      });
      if (!submit.isConnected) return;
      notice('Test saqlandi.');
      await goBack();
    } catch (error) {
      feedback.textContent = error.message;
    } finally {
      submit.disabled = false;
    }
  }

  renderQuestions();
  root.replaceChildren(heading(el, record ? 'Testni tahrirlash' : 'Yangi test', 'Savollarni yozing, to‘g‘ri javoblarni belgilang va test vaqtini belgilang.'),
    el('form', { class: 'panel test-editor', onSubmit: save },
      el('div', { class: 'form-grid' }, el('label', { class: 'test-field' }, 'Sarlavha', title),
        el('label', { class: 'test-field' }, 'Davomiyligi, daqiqada', minutes)),
      el('label', { class: 'test-field' }, 'Tavsif', description),
      el('label', { class: 'test-publish' }, published, 'O‘quvchilarga e’lon qilish'),
      questionList, el('div', { class: 'test-exam-actions' }, addQuestion), feedback,
      el('div', { class: 'test-exam-actions between' },
        el('button', { type: 'button', class: 'button', onClick: goBack }, 'Ro‘yxatga qaytish'), submit)));
  title.focus();
}

async function adminTests(ctx) {
  const { root, el, api } = ctx;
  let open = true;
  ctx.onCleanup(() => { open = false; });

  async function showList() {
    if (!open) return;
    const title = heading(el, 'Test boshqaruvi', 'Biologiya testlarini tuzing va o‘quvchilarga e’lon qiling.');
    const add = el('button', { type: 'button', class: 'button primary', onClick: () => testEditor(ctx, null, showList) }, 'Yangi test');
    title.append(add);
    root.replaceChildren(title, el('p', { class: 'muted' }, 'Testlar yuklanmoqda…'));
    try {
      const { tests } = await api('/api/admin/tests');
      if (!open || !title.isConnected) return;
      const cards = tests.map(test => el('article', { class: 'panel test-card' },
        el('span', { class: `test-status ${test.published ? 'good' : 'muted-state'}` }, test.published ? 'E’lon qilingan' : 'Qoralama'),
        el('h2', {}, test.title), el('p', { class: 'muted' }, test.description || 'Tavsif kiritilmagan.'),
        el('p', { class: 'test-card-meta' }, `${test.questions.length} ta savol · ${test.minutes} daqiqa`),
        el('button', { type: 'button', class: 'button', onClick: () => testEditor(ctx, test, showList) }, 'Tahrirlash')));
      root.replaceChildren(title, cards.length ? el('div', { class: 'test-card-grid' }, ...cards)
        : el('p', { class: 'panel' }, 'Hozircha testlar yo‘q.'));
    } catch (error) {
      if (open && title.isConnected) root.replaceChildren(title, el('p', { class: 'panel', role: 'alert' }, error.message));
    }
  }

  await showList();
}

function basicTable(el, titles, rows) {
  return el('div', { class: 'table-wrap test-table-wrap' }, el('table', { class: 'test-table' },
    el('thead', {}, el('tr', {}, ...titles.map(title => el('th', { scope: 'col' }, title)))),
    el('tbody', {}, ...rows.map(row => el('tr', {}, ...row.map(value => el('td', {}, value)))))));
}

async function adminIncidents(ctx) {
  const { root, el, api } = ctx;
  const title = heading(el, 'Test nazorati', 'Urinishlar, qoidabuzarliklar va avtomatik bloklashlar jurnali.');
  const search = el('input', { type: 'search', placeholder: 'O‘quvchi yoki test nomi', 'aria-label': 'O‘quvchi yoki test nomi' });
  const rows = el('div', { class: 'test-report-rows' });
  let open = true;
  let refreshCount = 0;
  ctx.onCleanup(() => { open = false; });
  const refresh = el('button', { type: 'button', class: 'button', onClick: () => reload() }, 'Yangilash');
  title.append(refresh);
  root.replaceChildren(title, el('section', { class: 'panel test-report' },
    el('label', { class: 'test-field' }, 'Jurnaldan qidirish', search), rows));

  let attempts = [];
  let limit = 30;
  function paint() {
    const term = search.value.trim().toLocaleLowerCase('uz');
    const filtered = attempts.filter(attempt => !term || `${attempt.student} ${attempt.title}`.toLocaleLowerCase('uz').includes(term));
    const incidents = filtered.flatMap(attempt => attempt.incidents.map(event => ({ event, attempt })));
    incidents.sort((first, second) => second.event.happenedAt.localeCompare(first.event.happenedAt) || second.event.strike - first.event.strike);
    const blocked = filtered.filter(attempt => attempt.status === 'blocked_cheating').length;
    const stats = el('div', { class: 'test-report-stats' },
      ...[['Urinishlar', filtered.length], ['Qoidabuzarliklar', incidents.length], ['Bloklangan testlar', blocked]].map(([label, value]) =>
        el('div', {}, el('strong', {}, String(value)), el('span', { class: 'muted' }, label))));
    const eventRows = incidents.slice(0, limit).map(({ event, attempt }) => [
      timeText(event.happenedAt), attempt.student, attempt.title, event.page,
      el('span', { class: 'test-report-question' }, `${event.questionNumber}-savol · ${event.question}`),
      event.label, `${event.strike}/3`, event.blocked ? 'Ha' : 'Yo‘q'
    ]);
    const attemptRows = filtered.slice(0, limit).map(attempt => [attempt.student, attempt.title,
      timeText(attempt.createdAt), timeText(attempt.completedAt), statusText(el, attempt.status),
      attempt.score == null ? '—' : `${attempt.score} / 100`, `${attempt.strikes}/3`]);
    rows.replaceChildren(stats,
      el('section', { class: 'test-report-group' }, el('h2', {}, 'Qoidabuzarliklar'),
        eventRows.length ? basicTable(el, ['Sana va vaqt', 'O‘quvchi', 'Test', 'Sahifa', 'Savol', 'Hodisa', 'Urinish', 'Bloklandi'], eventRows)
          : el('p', { class: 'muted' }, 'Qoidabuzarlik qayd etilmagan.')),
      el('section', { class: 'test-report-group' }, el('h2', {}, 'Test urinishlari'),
        attemptRows.length ? basicTable(el, ['O‘quvchi', 'Test', 'Boshlangan vaqt', 'Yakunlangan vaqt', 'Holati', 'Ball', 'Qoidabuzarliklar'], attemptRows)
          : el('p', { class: 'muted' }, 'Qidiruv bo‘yicha urinish topilmadi.')),
      ...(filtered.length > limit || incidents.length > limit ? [el('button', {
        type: 'button', class: 'button', onClick: () => { limit += 30; paint(); }
      }, 'Yana ko‘rsatish')] : []));
  }

  async function reload() {
    const run = ++refreshCount;
    refresh.disabled = true;
    rows.replaceChildren(el('p', { class: 'muted' }, 'Jurnal yuklanmoqda…'));
    try {
      const response = await api('/api/admin/test-incidents');
      if (!open || run !== refreshCount) return;
      attempts = response.attempts;
      paint();
    } catch (error) {
      if (open && run === refreshCount) rows.replaceChildren(el('p', { role: 'alert' }, error.message));
    } finally {
      if (run === refreshCount) refresh.disabled = false;
    }
  }

  search.addEventListener('input', () => { limit = 30; paint(); });
  await reload();
}

export function testsView(page, ctx) {
  if (page === 'admin-tests') return adminTests(ctx);
  if (page === 'admin-incidents') return adminIncidents(ctx);
  return studentTests(ctx);
}

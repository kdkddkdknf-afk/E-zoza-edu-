const ATTENDANCE = new Set(['Keldi', 'Kelmadi', 'Sababli']);
const scoreCollections = ['users', 'gameRuns', 'testAttempts', 'grades', 'submissions'];
const TZ = 'Asia/Tashkent';
const localDateTime = new Intl.DateTimeFormat('sv-SE', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});

const isStudent = (user) => user.role === 'student' && !user.deletedAt;
const userLabel = (user) => user?.name || 'O‘quvchi';
const newest = (items) => [...items].reverse();
const canSeeAssignment = (assignment, user) => user.role === 'admin' || (
  !assignment.archivedAt && (!assignment.studentId || assignment.studentId === user.id)
);

function attachmentMeta(attachment) {
  return attachment ? { name: attachment.name, type: attachment.type, size: attachment.size } : null;
}

const publicUser = ({ id, name, username, blocked, mutedUntil, createdAt, ratingAdjustment = 0 }) => ({
  id, name, username, blocked, mutedUntil, createdAt, ratingAdjustment
});

function scoreMap(state) {
  const scores = new Map(state.users.filter(isStudent).map((user) => [user.id, {
    gamePoints: 0, testPoints: 0, manualPoints: user.ratingAdjustment || 0,
    assignmentPoints: 0
  }]));
  for (const run of state.gameRuns) {
    const score = scores.get(run.userId);
    if (score && run.status === 'finished') {
      score.gamePoints += Number(run.score) || 0;
    }
  }
  for (const attempt of state.testAttempts) {
    const score = scores.get(attempt.userId);
    if (score && attempt.status === 'completed') score.testPoints += Number(attempt.score) || 0;
  }
  for (const grade of state.grades) {
    const score = scores.get(grade.studentId);
    if (score && grade.kind === 'points') score.manualPoints += grade.value;
  }
  for (const submission of state.submissions) {
    const score = scores.get(submission.studentId);
    if (score && submission.review) score.assignmentPoints += submission.review.points;
  }
  for (const score of scores.values()) {
    score.rating = score.gamePoints + score.testPoints + score.manualPoints + score.assignmentPoints;
  }
  return scores;
}

export function mountClassroom(app, core) {
  const { admin, error, now, clean, uid } = core;
  const change = (req, collections, callback) => core.change(req, callback, {
    collections: [...new Set(['users', 'sessions', 'audits', ...collections])]
  });

  function required(input, max, label) {
    const result = clean(input, max);
    if (!result) error(400, `${label} kiritilishi kerak.`);
    return result;
  }

  function student(state, id) {
    const account = state.users.find((user) => user.id === id && isStudent(user));
    if (!account) error(404, 'O‘quvchi topilmadi.');
    return account;
  }

  function credentials(body, creating) {
    const username = required(body.username, 49, 'Login').toLowerCase();
    const name = required(body.name, 100, 'Ism va familiya');
    if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(username)) {
      error(400, 'Login 3–32 belgidan iborat bo‘lishi kerak. Lotin harflari, raqamlar, nuqta, tire va pastki chiziq ishlatish mumkin.');
    }
    const password = body.password ?? '';
    if ((creating || password !== '') && (typeof password !== 'string' ||
      password.length < 12 || password.length > 128 || /[\r\n\t\x00]/.test(password))) {
      error(400, 'Parol 12–128 belgidan iborat bo‘lishi kerak.');
    }
    return { username, name, password };
  }

  function reserveUsername(state, username, except) {
    if (state.users.some((user) => user.username.toLowerCase() === username && user.id !== except)) {
      error(409, 'Bu login avval band qilingan.');
    }
  }

  function integer(input, min, max, label) {
    if (!Number.isSafeInteger(input) || input < min || input > max) {
      error(400, `${label} ${min} va ${max} orasidagi butun son bo‘lishi kerak.`);
    }
    return input;
  }

  function date(input) {
    if (typeof input !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(input)) {
      error(400, 'Sanani to‘g‘ri kiriting.');
    }
    const value = new Date(`${input}T00:00:00Z`);
    if (!Number.isFinite(+value) || value.toISOString().slice(0, 10) !== input) {
      error(400, 'Sanani to‘g‘ri kiriting.');
    }
    return input;
  }

  function deadline(input) {
    if (typeof input !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(input)) {
      error(400, 'Topshiriq muddati uchun sana va vaqtni kiriting.');
    }
    date(input.slice(0, 10));
    const value = new Date(`${input}:00+05:00`);
    if (!Number.isFinite(+value) || localDateTime.format(value).replace(' ', 'T') !== input) {
      error(400, 'Topshiriq muddatini to‘g‘ri kiriting.');
    }
    return value.toISOString();
  }

  function assignmentById(state, id, user) {
    const result = state.assignments.find((item) => item.id === id && canSeeAssignment(item, user));
    if (!result) error(404, 'Topshiriq topilmadi.');
    return result;
  }

  function assignmentView(assignment, state, user) {
    const { attachment, ...fields } = assignment;
    const rows = state.submissions.filter((item) => item.assignmentId === assignment.id && (
      user.role === 'admin' || item.studentId === user.id
    ));
    return {
      ...fields,
      attachment: attachmentMeta(attachment),
      submissions: rows.map(({ attachment: submissionFile, ...item }) => ({
        ...item,
        attachment: attachmentMeta(submissionFile),
        ...(user.role === 'admin' && { studentName: userLabel(state.users.find((account) => account.id === item.studentId)) })
      }))
    };
  }

  function assignmentFields(body) {
    return {
      title: required(body.title, 120, 'Sarlavha'),
      description: required(body.description, 6000, 'Tavsif'),
      dueAt: deadline(body.deadline),
      studentId: typeof body.studentId === 'string' && body.studentId ? body.studentId : null
    };
  }

  app.get('/api/classroom/students', async (req, res) => {
    admin(req);
    const state = await core.read(scoreCollections);
    const scores = scoreMap(state);
    res.json(state.users.filter(isStudent).map((user) => ({ ...publicUser(user), ...scores.get(user.id) })));
  });

  app.post('/api/classroom/students', async (req, res) => {
    admin(req);
    const { name, username, password } = credentials(req.body, true);
    const passwordHash = await core.hashPassword(password);
    const account = await change(req, [], (state, audit) => {
      reserveUsername(state, username);
      const user = { id: uid(), name, username, passwordHash, role: 'student', blocked: false,
        deletedAt: null, mutedUntil: null, sessionVersion: 0, createdAt: now(), ratingAdjustment: 0 };
      state.users.push(user);
      audit('O‘quvchi akkaunti yaratildi', { login: username, ism: name }, user.id);
      return publicUser(user);
    });
    res.status(201).json(account);
  });

  app.put('/api/classroom/students/:id', async (req, res) => {
    admin(req);
    const { name, username, password } = credentials(req.body, false);
    const passwordHash = password ? await core.hashPassword(password) : null;
    const result = await change(req, [], (state, audit) => {
      const user = student(state, req.params.id);
      reserveUsername(state, username, user.id);
      if (passwordHash || user.username !== username) user.sessionVersion += 1;
      user.name = name;
      user.username = username;
      if (passwordHash) user.passwordHash = passwordHash;
      audit('O‘quvchi akkaunti tahrirlandi', { login: username, ism: name, parolYangilandi: Boolean(passwordHash) }, user.id);
      return publicUser(user);
    });
    res.json(result);
  });

  app.put('/api/classroom/students/:id/block', async (req, res) => {
    admin(req);
    if (typeof req.body.blocked !== 'boolean') error(400, 'Bloklash holatini tanlang.');
    const result = await change(req, [], (state, audit) => {
      const user = student(state, req.params.id);
      if (user.blocked !== req.body.blocked) {
        user.blocked = req.body.blocked;
        user.sessionVersion += 1;
        audit(user.blocked ? 'O‘quvchi akkaunti bloklandi' : 'O‘quvchi akkaunti ochildi', {}, user.id);
      }
      return publicUser(user);
    });
    res.json(result);
  });

  app.delete('/api/classroom/students/:id', async (req, res) => {
    admin(req);
    await change(req, [], (state, audit) => {
      const user = student(state, req.params.id);
      user.blocked = true;
      user.deletedAt = now();
      user.sessionVersion += 1;
      audit('O‘quvchi akkaunti o‘chirildi', { login: user.username }, user.id);
    });
    res.json({ ok: true });
  });

  app.get('/api/classroom/grades', async (req, res) => {
    admin(req);
    const state = await core.read(['users', 'grades']);
    res.json(newest(state.grades).map((item) => ({ ...item,
      studentName: userLabel(state.users.find((user) => user.id === item.studentId))
    })));
  });

  app.post('/api/classroom/grades', async (req, res) => {
    admin(req);
    const { kind, studentId } = req.body;
    if (!['grade', 'points', 'rating'].includes(kind)) error(400, 'Baho turini tanlang.');
    const value = integer(req.body.value, kind === 'grade' ? 1 : -1000000, kind === 'grade' ? 5 : 1000000, 'Qiymat');
    const comment = clean(req.body.comment, 2000);
    const result = await change(req, kind === 'rating' ? scoreCollections : ['grades'], (state, audit) => {
      const user = student(state, studentId);
      if (kind === 'rating') user.ratingAdjustment = (user.ratingAdjustment || 0) + value - scoreMap(state).get(user.id).rating;
      const grade = { id: uid(), studentId, kind, value, comment, createdAt: now(), adminId: req.user.id };
      state.grades.push(grade);
      audit(({ grade: 'Baho qo‘yildi', points: 'Qo‘lda ball qo‘yildi', rating: 'Reyting o‘zgartirildi' })[kind],
        { bahoRaqami: grade.id, qiymat: value, izoh: comment }, studentId);
      return grade;
    });
    res.status(201).json(result);
  });

  app.get('/api/classroom/attendance', async (req, res) => {
    admin(req);
    const state = await core.read(['users', 'attendance']);
    res.json(newest(state.attendance).map((item) => ({ ...item,
      studentName: userLabel(state.users.find((user) => user.id === item.studentId))
    })));
  });

  app.put('/api/classroom/attendance', async (req, res) => {
    admin(req);
    const day = date(req.body.date);
    const entries = req.body.entries;
    if (!Array.isArray(entries) || !entries.length || entries.some((entry) => typeof entry?.studentId !== 'string') ||
        new Set(entries.map((entry) => entry.studentId)).size !== entries.length) {
      error(400, 'Kamida bitta o‘quvchi uchun davomatni belgilang.');
    }
    await change(req, ['attendance'], (state, audit) => {
      for (const entry of entries) {
        const user = student(state, entry.studentId);
        if (entry.status !== null && !ATTENDANCE.has(entry.status)) error(400, 'Davomat holatini tanlang.');
        const index = state.attendance.findIndex((item) => item.studentId === user.id && item.date === day);
        const row = state.attendance[index];
        if (entry.status === null) {
          if (row) {
            state.attendance.splice(index, 1);
            audit('Davomat belgisi olib tashlandi', { sana: day, oldingiHolat: row.status }, user.id);
          }
          continue;
        }
        if (row?.status === entry.status) continue;
        if (row) Object.assign(row, { status: entry.status, updatedAt: now() });
        else state.attendance.push({ id: uid(), studentId: user.id, date: day, status: entry.status, updatedAt: now() });
        audit('Davomat belgilandi', { sana: day, holat: entry.status }, user.id);
      }
    });
    res.json({ ok: true });
  });

  app.get('/api/classroom/assignments', async (req, res) => {
    const state = await core.read(['assignments', 'submissions', 'users']);
    res.json(newest(state.assignments).filter((item) => canSeeAssignment(item, req.user))
      .map((item) => assignmentView(item, state, req.user)));
  });

  app.post('/api/classroom/assignments', async (req, res) => {
    admin(req);
    const fields = assignmentFields(req.body);
    if (Date.parse(fields.dueAt) <= Date.now()) error(400, 'Muddat kelajakda bo‘lishi kerak.');
    const attachment = core.attachment(req.body.attachment);
    const result = await change(req, ['assignments', 'submissions'], (state, audit) => {
      if (fields.studentId) student(state, fields.studentId);
      const assignment = { id: uid(), ...fields, attachment, archivedAt: null, createdAt: now() };
      state.assignments.push(assignment);
      audit('Topshiriq berildi', { topshiriqRaqami: assignment.id, sarlavha: assignment.title, muddat: assignment.dueAt }, fields.studentId);
      return assignmentView(assignment, state, req.user);
    });
    res.status(201).json(result);
  });

  app.put('/api/classroom/assignments/:id', async (req, res) => {
    admin(req);
    const fields = assignmentFields(req.body);
    const attachment = core.attachment(req.body.attachment);
    const result = await change(req, ['assignments', 'submissions'], (state, audit) => {
      const assignment = assignmentById(state, req.params.id, req.user);
      if (fields.studentId && fields.studentId !== assignment.studentId) student(state, fields.studentId);
      if (fields.studentId !== assignment.studentId && state.submissions.some((item) => item.assignmentId === assignment.id)) {
        error(409, 'Javob kelgan topshiriq oluvchisini o‘zgartirib bo‘lmaydi.');
      }
      Object.assign(assignment, fields);
      if (attachment || req.body.removeAttachment === true) assignment.attachment = attachment;
      audit('Topshiriq tahrirlandi', { topshiriqRaqami: assignment.id, sarlavha: assignment.title }, fields.studentId);
      return assignmentView(assignment, state, req.user);
    });
    res.json(result);
  });

  app.put('/api/classroom/assignments/:id/archive', async (req, res) => {
    admin(req);
    if (typeof req.body.archived !== 'boolean') error(400, 'Topshiriq holatini tanlang.');
    await change(req, ['assignments'], (state, audit) => {
      const assignment = assignmentById(state, req.params.id, req.user);
      assignment.archivedAt = req.body.archived ? now() : null;
      audit(assignment.archivedAt ? 'Topshiriq arxivlandi' : 'Topshiriq arxivdan chiqarildi', { topshiriqRaqami: assignment.id }, assignment.studentId);
    });
    res.json({ ok: true });
  });

  app.get('/api/classroom/assignments/:id/file', async (req, res) => {
    const state = await core.read(['assignments']);
    const assignment = assignmentById(state, req.params.id, req.user);
    if (!assignment.attachment) error(404, 'Fayl topilmadi.');
    core.download(res, assignment.attachment);
  });

  app.post('/api/classroom/assignments/:id/submission', async (req, res) => {
    if (req.user.role !== 'student') error(403, 'Javobni o‘quvchi yuboradi.');
    const answer = clean(req.body.answer, 10000);
    const attachment = core.attachment(req.body.attachment);
    const result = await change(req, ['assignments', 'submissions'], (state, audit) => {
      const assignment = assignmentById(state, req.params.id, req.user);
      if (Date.parse(assignment.dueAt) <= Date.now()) error(409, 'Topshiriq muddati tugagan.');
      let submission = state.submissions.find((item) => item.assignmentId === assignment.id && item.studentId === req.user.id);
      if (submission?.review) error(409, 'Tekshirilgan javobni tahrirlab bo‘lmaydi.');
      const file = attachment || (req.body.removeAttachment === true ? null : submission?.attachment || null);
      if (!answer && !file) error(400, 'Javob yozing yoki fayl biriktiring.');
      if (!submission) {
        submission = { id: uid(), assignmentId: assignment.id, studentId: req.user.id, review: null, createdAt: now() };
        state.submissions.push(submission);
      }
      Object.assign(submission, { answer, attachment: file, updatedAt: now() });
      audit('Topshiriq javobi yuborildi', { topshiriqRaqami: assignment.id, javobRaqami: submission.id, sarlavha: assignment.title, fayl: file?.name || null });
      return { id: submission.id };
    });
    res.json(result);
  });

  app.get('/api/classroom/submissions/:id/file', async (req, res) => {
    const state = await core.read(['submissions']);
    const submission = state.submissions.find((item) => item.id === req.params.id && (
      req.user.role === 'admin' || item.studentId === req.user.id
    ));
    if (!submission?.attachment) error(404, 'Fayl topilmadi.');
    core.download(res, submission.attachment);
  });

  app.put('/api/classroom/submissions/:id/review', async (req, res) => {
    admin(req);
    const points = integer(req.body.points, 0, 100, 'Topshiriq bali');
    const comment = clean(req.body.comment, 2000);
    await change(req, ['submissions'], (state, audit) => {
      const submission = state.submissions.find((item) => item.id === req.params.id);
      if (!submission) error(404, 'Javob topilmadi.');
      submission.review = { points, comment, reviewedAt: now() };
      audit('Topshiriq javobi baholandi', { topshiriqRaqami: submission.assignmentId, javobRaqami: submission.id, ball: points, izoh: comment }, submission.studentId);
    });
    res.json({ ok: true });
  });

  app.get('/api/classroom/profile', async (req, res) => {
    if (req.user.role !== 'student') error(403, 'Bu sahifa o‘quvchi uchun.');
    const state = await core.read([...scoreCollections, 'attendance', 'activityNotes', 'assignments']);
    const scores = scoreMap(state);
    const personalScore = scores.get(req.user.id);
    if (!personalScore) error(404, 'O‘quvchi topilmadi.');
    const attendance = state.attendance.filter((item) => item.studentId === req.user.id)
      .sort((first, second) => second.date.localeCompare(first.date));
    const totals = Object.fromEntries([...ATTENDANCE].map((status) => [status, attendance.filter((item) => item.status === status).length]));
    const grades = newest(state.grades.filter((item) => item.studentId === req.user.id))
      .map(({ id, kind, value, comment, createdAt }) => ({ id, kind, value, comment, createdAt }));
    const notes = newest(state.activityNotes.filter((item) => item.studentId === req.user.id))
      .map(({ id, comment, createdAt, action }) => ({ id, comment, createdAt, action }));
    const submissions = newest(state.submissions.filter((item) => item.studentId === req.user.id))
      .map(({ id, assignmentId, review }) => ({ id, review, title: state.assignments.find((item) => item.id === assignmentId)?.title }));
    const tests = newest(state.testAttempts.filter((item) => item.userId === req.user.id))
      .map(({ id, score, title, status, createdAt }) => ({ id, score, title, status, createdAt }));
    res.json({ summary: { ...personalScore, rank: 1 + [...scores.values()].filter((score) => score.rating > personalScore.rating).length,
      students: scores.size, attendance: totals }, grades, attendance, notes, submissions, tests });
  });

  app.get('/api/classroom/journal', async (req, res) => {
    admin(req);
    const state = await core.read(['users', 'audits', 'activityNotes']);
    const studentId = typeof req.query.student === 'string' ? req.query.student : '';
    const relevant = state.audits.filter((item) => !studentId || item.actorId === studentId || item.subjectId === studentId);
    const offset = Number(req.query.offset || 0);
    integer(offset, 0, Number.MAX_SAFE_INTEGER, 'Sahifa chegarasi');
    const userMap = new Map(state.users.map((item) => [item.id, item]));
    const notes = new Map();
    for (const note of state.activityNotes) {
      if (!notes.has(note.auditId)) notes.set(note.auditId, []);
      notes.get(note.auditId).push({ comment: note.comment, createdAt: note.createdAt });
    }
    res.json({ total: relevant.length, records: newest(relevant).slice(offset, offset + 50).map((item) => {
      const subject = userMap.get(item.subjectId);
      const actor = userMap.get(item.actorId);
      return { ...item, studentId: subject?.role === 'student' ? subject.id : actor?.role === 'student' ? actor.id : null,
        subjectName: subject?.name || null, notes: notes.get(item.id) || [] };
    }), users: state.users.filter((item) => item.role === 'student').map(({ id, name, deletedAt }) => ({ id, name, deletedAt })) });
  });

  app.post('/api/classroom/journal/:id/notes', async (req, res) => {
    admin(req);
    const comment = required(req.body.comment, 2000, 'Izoh');
    await change(req, ['activityNotes'], (state, audit) => {
      const event = state.audits.find((item) => item.id === req.params.id);
      if (!event) error(404, 'Harakat topilmadi.');
      const subject = state.users.find((user) => user.id === event.subjectId && user.role === 'student');
      const actor = state.users.find((user) => user.id === event.actorId && user.role === 'student');
      const audience = subject || actor;
      if (!audience) error(400, 'Harakat o‘quvchiga tegishli bo‘lishi kerak.');
      state.activityNotes.push({ id: uid(), auditId: event.id, studentId: audience.id, action: event.action, comment, createdAt: now() });
      audit('Harakatga shaxsiy izoh yozildi', { jurnalRaqami: event.id, izoh: comment }, audience.id);
    });
    res.status(201).json({ ok: true });
  });

  app.get('/api/chat', async (req, res) => {
    const state = await core.read(['users', 'messages']);
    const visible = state.messages.filter((item) => !item.deletedAt);
    const pinned = visible.find((message) => message.pinnedAt);
    const before = typeof req.query.before === 'string' ? req.query.before : '';
    const mutedUntil = state.users.find((user) => user.id === req.user.id)?.mutedUntil || null;
    const revision = `${state.messages.length}.${visible.length}.${pinned?.id || ''}`;
    if (!before && req.query.revision === revision) return res.json({ unchanged: true, mutedUntil });
    const byId = new Map(visible.map((item) => [item.id, item]));
    const serialize = (message) => {
      const parent = byId.get(message.replyId);
      return { id: message.id, name: message.name, role: message.role, body: message.body,
        createdAt: message.createdAt, pinned: Boolean(message.pinnedAt),
        reply: parent ? { id: parent.id, name: parent.name, body: parent.body.slice(0, 120) } : message.replyId ? { removed: true } : null };
    };
    const position = before ? state.messages.findIndex((message) => message.id === before) : -1;
    const previous = before ? state.messages.slice(0, Math.max(0, position)).filter((item) => !item.deletedAt) : visible;
    res.json({ messages: previous.slice(-60).map(serialize), hasMore: previous.length > 60, revision,
      pinned: pinned ? serialize(pinned) : null, removed: state.messages.filter((item) => item.deletedAt).map((item) => item.id), mutedUntil });
  });

  app.post('/api/chat/messages', async (req, res) => {
    const body = required(req.body.body, 2000, 'Xabar');
    const replyId = typeof req.body.replyId === 'string' && req.body.replyId ? req.body.replyId : null;
    const result = await change(req, ['messages'], (state, audit) => {
      const account = state.users.find((item) => item.id === req.user.id);
      if (Date.parse(account.mutedUntil) > Date.now()) error(403, 'Chatga yozish vaqtincha cheklangan.');
      const since = Date.now() - 12_000;
      const recent = state.messages.filter((item) => item.userId === account.id && Date.parse(item.createdAt) > since);
      if (recent.length >= 4) {
        res.set('Retry-After', String(Math.max(1, Math.ceil((Date.parse(recent[0].createdAt) + 12_000 - Date.now()) / 1000))));
        error(429, 'Xabarlar juda tez yuborildi. Biroz kuting.');
      }
      if (replyId && !state.messages.some((item) => item.id === replyId && !item.deletedAt)) error(404, 'Javob beriladigan xabar topilmadi.');
      const message = { id: uid(), userId: account.id, name: account.name, role: account.role,
        body, replyId, pinnedAt: null, deletedAt: null, createdAt: now() };
      state.messages.push(message);
      audit('Chatga xabar yuborildi', { xabarRaqami: message.id, javobBerilganXabar: replyId, matn: body });
      return { id: message.id };
    });
    res.status(201).json(result);
  });

  app.put('/api/chat/messages/:id/pin', async (req, res) => {
    admin(req);
    if (typeof req.body.pinned !== 'boolean') error(400, 'Qadash holatini tanlang.');
    await change(req, ['messages'], (state, audit) => {
      const message = state.messages.find((item) => item.id === req.params.id && !item.deletedAt);
      if (!message) error(404, 'Xabar topilmadi.');
      if (req.body.pinned) {
        const previous = state.messages.find((item) => item.pinnedAt && item.id !== message.id);
        if (previous) {
          previous.pinnedAt = null;
          audit('Chat xabarining qadovi olindi', { xabarRaqami: previous.id }, previous.userId);
        }
      }
      message.pinnedAt = req.body.pinned ? now() : null;
      audit(message.pinnedAt ? 'Chat xabari qadaldi' : 'Chat xabarining qadovi olindi', { xabarRaqami: message.id }, message.userId);
    });
    res.json({ ok: true });
  });

  app.delete('/api/chat/messages/:id', async (req, res) => {
    admin(req);
    await change(req, ['messages'], (state, audit) => {
      const message = state.messages.find((item) => item.id === req.params.id && !item.deletedAt);
      if (!message) error(404, 'Xabar topilmadi.');
      message.deletedAt = now();
      message.pinnedAt = null;
      audit('Chat xabari o‘chirildi', { xabarRaqami: message.id }, message.userId);
    });
    res.json({ ok: true });
  });

  app.put('/api/chat/students/:id/mute', async (req, res) => {
    admin(req);
    const minutes = integer(req.body.minutes, 0, 10080, 'Cheklov muddati');
    await change(req, [], (state, audit) => {
      const account = student(state, req.params.id);
      account.mutedUntil = minutes ? new Date(Date.now() + minutes * 60000).toISOString() : null;
      audit(minutes ? 'Chatga yozish cheklandi' : 'Chat cheklovi olib tashlandi', { daqiqa: minutes, muddat: account.mutedUntil }, account.id);
    });
    res.json({ ok: true });
  });
}

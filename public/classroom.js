const dateTime = new Intl.DateTimeFormat('uz-Latn-UZ', {
  timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
});
const clock = new Intl.DateTimeFormat('uz-Latn-UZ', {
  timeZone: 'Asia/Tashkent', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
});
const formClock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});
const number = new Intl.NumberFormat('uz-Latn-UZ');
const attendanceStates = ['Keldi', 'Kelmadi', 'Sababli'];
const gradeKinds = { grade: 'Baho', points: 'Qo‘lda berilgan ball', rating: 'Reyting qiymati' };
const testStates = { completed: 'Yakunlangan', in_progress: 'Davom etmoqda', expired: 'Muddati tugagan', blocked_cheating: 'Qoidabuzarlik sabab bloklangan' };
const fileTypes = '.png,.jpg,.jpeg,.webp,.pdf,.txt';
const classroom = '/api/classroom';
const labels = {
  assignmentId: 'Topshiriq identifikatori', submissionId: 'Javob identifikatori', gradeId: 'Baho identifikatori',
  title: 'Sarlavha', dueAt: 'Muddati', date: 'Dars sanasi', status: 'Holati', value: 'Qiymati', comment: 'Izoh',
  name: 'Ism', username: 'Login', createdAt: 'Yaratilgan vaqt', passwordChanged: 'Parol almashtirildi',
  attachment: 'Biriktirilgan fayl', points: 'Ball', messageId: 'Xabar identifikatori', replyId: 'Javob berilgan xabar',
  body: 'Xabar matni', minutes: 'Daqiqa', until: 'Cheklov muddati', auditId: 'Harakat identifikatori',
  testId: 'Test identifikatori', testTitle: 'Test nomi', attemptId: 'Urinish identifikatori', attempt: 'Urinish',
  number: 'Tartib raqami', count: 'Soni', strikes: 'Qoidabuzarliklar soni', violationCount: 'Qoidabuzarliklar soni',
  violation: 'Qoidabuzarlik', kind: 'Turi', type: 'Turi', event: 'Hodisa', index: 'Tartibi', round: 'Bosqich',
  page: 'Sahifa', question: 'Savol', questionIndex: 'Savol tartibi', questionNumber: 'Savol raqami',
  questionId: 'Savol identifikatori', blocked: 'Bloklangan', reason: 'Sababi', score: 'Ball', correct: 'To‘g‘ri',
  total: 'Jami', game: 'O‘yin', gameId: 'O‘yin identifikatori', gameName: 'O‘yin nomi', level: 'Bosqich',
  levelId: 'Bosqich identifikatori', runId: 'O‘yin urinish identifikatori', remaining: 'Qolgan imkoniyatlar',
  errors: 'Xatolar soni', method: 'So‘rov amali', path: 'So‘rov manzili', details: 'Tafsilotlar',
  eventType: 'Hodisa turi', result: 'Natija', change: 'O‘zgarish', error: 'Xato', code: 'Holat kodi',
  records: 'Yozuvlar', actor: 'Bajargan foydalanuvchi', role: 'Rol', dateTime: 'Sana va vaqt', source: 'Manba',
  elapsed: 'Ketgan vaqt', clientTime: 'Qurilmadagi vaqt', removed: 'O‘chirilgan', target: 'Nishon',
  questionText: 'Savol matni', violationNumber: 'Qoidabuzarlik urinish raqami', autoBlocked: 'Avtomatik bloklangan',
  login: 'Login', ism: 'Ism', parolYangilandi: 'Parol yangilandi', bahoRaqami: 'Baho identifikatori', qiymat: 'Qiymat',
  izoh: 'Izoh', sana: 'Sana', oldingiHolat: 'Oldingi holat', holat: 'Holat', topshiriqRaqami: 'Topshiriq identifikatori',
  sarlavha: 'Sarlavha', muddat: 'Muddat', javobRaqami: 'Javob identifikatori', fayl: 'Fayl', ball: 'Ball',
  jurnalRaqami: 'Jurnal yozuvi', xabarRaqami: 'Xabar identifikatori', javobBerilganXabar: 'Javob berilgan xabar',
  matn: 'Matn', daqiqa: 'Daqiqa', test: 'Test', sahifa: 'Sahifa', savol: 'Savol raqami', hodisa: 'Hodisa',
  urinish: 'Urinish', bloklandi: 'Avtomatik bloklandi', elonQilindi: 'E’lon qilindi'
};

function formatTime(value) {
  return value ? dateTime.format(new Date(value)) : '—';
}

function formatDay(value) {
  const [year, month, day] = value.split('-');
  return `${day}.${month}.${year}`;
}

async function uploadFile(file) {
  if (!file) return null;
  if (file.size > 2 * 1024 * 1024) throw new Error('Fayl hajmi 2 MB dan oshmasligi kerak.');
  const fallbackTypes = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', pdf: 'application/pdf', txt: 'text/plain' };
  const type = file.type || fallbackTypes[file.name.split('.').pop().toLowerCase()];
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve({ name: file.name,
      type, data: String(reader.result).split(',', 2)[1] }));
    reader.addEventListener('error', () => reject(new Error('Faylni o‘qib bo‘lmadi.')));
    reader.readAsDataURL(file);
  });
}

export async function classroomView(page, ctx) {
  const { root, api, el, notice, user, onCleanup } = ctx;
  const view = el('section', { class: 'classroom stack' });
  root.replaceChildren(view);
  const render = (...content) => view.replaceChildren(...content.filter(Boolean));
  const heading = (title, description) => el('header', { class: 'page-heading' }, el('div', {}, el('h1', {}, title),
    description && el('p', { class: 'muted' }, description)));
  const button = (text, click, tone = '') => {
    const node = el('button', { type: 'button', class: `button ${tone}`.trim() }, text);
    node.addEventListener('click', click);
    return node;
  };
  const submit = (text) => el('button', { type: 'submit', class: 'button' }, text);
  const field = (text, control) => el('label', { class: 'classroom-field' }, el('span', {}, text), control);
  const empty = (content) => el('p', { class: 'muted classroom-empty' }, content);
  const panel = (title, ...children) => el('section', { class: 'panel stack' }, el('h2', {}, title), ...children);
  const actions = (...items) => el('div', { class: 'classroom-actions' }, ...items.filter(Boolean));
  const input = (attrs) => el('input', attrs);
  const textarea = (name, max, value = '', placeholder = '') => el('textarea', {
    name, maxlength: max, rows: 3, placeholder
  }, value);
  const select = (name, options, value, required = false) => {
    const control = el('select', { name, required }, ...options.map(([id, label]) => el('option', { value: id }, label)));
    if (value !== undefined) control.value = value;
    return control;
  };
  const studentsSelect = (students, placeholder, name = 'studentId', value = '', required = false) => select(name,
    [['', placeholder], ...students.map(({ id, name: label, deletedAt }) => [id, `${label}${deletedAt ? ' (o‘chirilgan)' : ''}`])], value, required);
  const get = (path) => api(`${classroom}${path}`);
  const mutate = (path, method, body) => api(`${classroom}${path}`, { method, body });

  function report(error) { notice(error?.message || 'So‘rovni bajarib bo‘lmadi.', 'error'); }

  function form(children, run, buttonText = 'Saqlash') {
    const send = submit(buttonText);
    const node = el('form', { class: 'form-grid classroom-form', novalidate: true }, ...children, actions(send));
    node.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (send.disabled) return;
      const invalid = [...node.elements].find((control) => control.willValidate && !control.validity.valid);
      if (invalid) {
        const label = invalid.closest('label')?.firstElementChild?.textContent || 'Maydon';
        invalid.focus();
        report(new Error(invalid.validity.valueMissing ? `«${label}» maydonini to‘ldiring.` : `«${label}» maydonidagi qiymatni tekshiring.`));
        return;
      }
      send.disabled = true;
      try { await run(new FormData(node)); }
      catch (error) { report(error); }
      finally { send.disabled = false; }
    });
    return node;
  }

  function action(text, run, tone = 'secondary') {
    const node = button(text, async () => {
      if (node.disabled) return;
      node.disabled = true;
      try { await run(); }
      catch (error) { report(error); }
      finally { node.disabled = false; }
    }, tone);
    return node;
  }

  function details(label, ...children) {
    return el('details', { class: 'classroom-details' }, el('summary', {}, label), ...children);
  }

  function confirmAction(message, label) {
    return new Promise((resolve) => {
      const dialog = el('dialog', { class: 'classroom-dialog', 'aria-label': label }, el('p', {}, message),
        actions(button('Bekor qilish', () => dialog.close('cancel'), 'secondary'),
          button(label, () => dialog.close('confirm'), 'danger')));
      dialog.addEventListener('close', () => {
        dialog.remove();
        resolve(dialog.returnValue === 'confirm');
      }, { once: true });
      view.append(dialog);
      dialog.showModal();
    });
  }

  function table(headers, rows, emptyText) {
    if (!rows.length) return empty(emptyText);
    return el('div', { class: 'table-wrap' }, el('table', {},
      el('thead', {}, el('tr', {}, ...headers.map((name) => el('th', { scope: 'col' }, name)))),
      el('tbody', {}, ...rows.map((row) => el('tr', {}, ...row.map((cell) => el('td', {}, cell ?? '—')))))));
  }

  function attachmentLink(file, href) {
    return file ? el('a', { href, class: 'classroom-file', download: file.name }, `Faylni yuklab olish · ${file.name}`) : null;
  }

  function attachmentField(label = 'Fayl biriktirish') {
    const picker = input({ name: 'attachment', type: 'file', accept: fileTypes, class: 'classroom-sr', 'aria-label': label });
    const filename = el('span', { class: 'muted', role: 'status' }, 'Fayl tanlanmagan');
    picker.addEventListener('change', () => { filename.textContent = picker.files[0]?.name || 'Fayl tanlanmagan'; });
    return el('label', { class: 'classroom-field classroom-file-picker' }, el('span', {}, label),
      el('span', { class: 'classroom-actions' }, picker, el('span', { class: 'button secondary' }, 'Fayl tanlash'), filename));
  }

  function removeAttachment(file) {
    return file && el('label', { class: 'classroom-check' }, input({ name: 'removeAttachment', type: 'checkbox' }), ` ${file.name} faylini olib tashlash`);
  }

  async function formFile(data) {
    const file = data.get('attachment');
    return file?.name ? uploadFile(file) : null;
  }

  async function saveAndRefresh(run, refresh, message) {
    await run();
    notice(message);
    await refresh();
  }

  async function studentsPage() {
    const students = await get('/students');
    function accountForm(student) {
      const creating = !student;
      return form([
        field('Ism va familiya', input({ name: 'name', value: student?.name || '', maxlength: 100, required: true })),
        field('Login', input({ name: 'username', value: student?.username || '', minlength: 3, maxlength: 32, required: true, autocomplete: 'off' })),
        field(creating ? 'Parol' : 'Yangi parol (ixtiyoriy)', input({ name: 'password', type: 'password', minlength: 12, maxlength: 128,
          required: creating, autocomplete: 'new-password', placeholder: 'Kamida 12 belgi' }))
      ], async (data) => saveAndRefresh(() => mutate(creating ? '/students' : `/students/${student.id}`, creating ? 'POST' : 'PUT', {
        name: data.get('name'), username: data.get('username'), password: data.get('password')
      }), studentsPage, creating ? 'O‘quvchi yaratildi.' : 'O‘quvchi ma’lumotlari saqlandi.'), creating ? 'O‘quvchi yaratish' : 'Saqlash');
    }
    render(heading('O‘quvchilar', 'Akkauntlar, kirish ruxsatlari va o‘quvchi reytinglari.'),
      panel('Yangi o‘quvchi', accountForm(null)),
      panel('O‘quvchilar ro‘yxati', table(['O‘quvchi', 'Login', 'Holati', 'Reyting', 'Amallar'], students.map((student) => [
        student.name, student.username, el('span', { class: `classroom-badge ${student.blocked ? 'blocked' : ''}` }, student.blocked ? 'Bloklangan' : 'Faol'),
        number.format(student.rating), details('Boshqarish', accountForm(student), actions(
          action(student.blocked ? 'Blokni ochish' : 'Bloklash', () => saveAndRefresh(() => mutate(`/students/${student.id}/block`, 'PUT', { blocked: !student.blocked }), studentsPage, 'Kirish holati yangilandi.')),
          action('Akkauntni o‘chirish', async () => {
            if (!await confirmAction(`${student.name} akkaunti o‘chirilsinmi?`, 'Akkauntni o‘chirish')) return;
            await saveAndRefresh(() => mutate(`/students/${student.id}`, 'DELETE'), studentsPage, 'O‘quvchi akkaunti o‘chirildi.');
          }, 'danger')
        ))
      ]), 'O‘quvchilar ro‘yxati bo‘sh.')));
  }

  async function gradesPage() {
    const [students, grades] = await Promise.all([get('/students'), get('/grades')]);
    const kind = select('kind', Object.entries(gradeKinds), 'grade', true);
    const value = input({ name: 'value', type: 'number', min: 1, max: 5, step: 1, required: true });
    const formLabel = field('Qiymat', value);
    kind.addEventListener('change', () => {
      value.min = kind.value === 'grade' ? '1' : '-1000000';
      value.max = kind.value === 'grade' ? '5' : '1000000';
      formLabel.firstElementChild.textContent = kind.value === 'grade' ? 'Baho (1–5)' : 'Ball';
    });
    const editor = students.length ? form([
      field('O‘quvchi', studentsSelect(students, 'O‘quvchini tanlang', 'studentId', '', true)), field('Turi', kind), formLabel,
      field('Shaxsiy izoh (ixtiyoriy)', textarea('comment', 2000))
    ], async (data) => saveAndRefresh(() => mutate('/grades', 'POST', {
      studentId: data.get('studentId'), kind: data.get('kind'), value: Number(data.get('value')), comment: data.get('comment')
    }), gradesPage, 'Natija saqlandi.')) : empty('Baho qo‘yish uchun o‘quvchi akkaunti kerak.');
    render(heading('Baholar va reyting', 'Baho qo‘ying, ball bering yoki o‘quvchining joriy reytingini belgilang.'),
      panel('Natija qo‘shish', editor),
      panel('Baholar tarixi', table(['Sana va vaqt', 'O‘quvchi', 'Turi', 'Qiymat', 'Shaxsiy izoh'], grades.map((item) => [
        formatTime(item.createdAt), item.studentName, gradeKinds[item.kind], item.value, item.comment || '—'
      ]), 'Hali baholar yo‘q.')));
  }

  let attendanceDay = formClock.format(new Date()).slice(0, 10);
  async function attendancePage() {
    const requestedDay = attendanceDay;
    const [students, rows] = await Promise.all([get('/students'), get('/attendance')]);
    if (requestedDay !== attendanceDay) return;
    const day = input({ type: 'date', name: 'date', value: attendanceDay, required: true });
    day.addEventListener('change', () => {
      if (day.value) {
        attendanceDay = day.value;
        attendancePage().catch(report);
      }
    });
    const statuses = new Map(rows.filter((item) => item.date === attendanceDay).map((item) => [item.studentId, item.status]));
    const selectors = students.map((student) => [student, select(student.id,
      [['', 'Belgilanmagan'], ...attendanceStates.map((item) => [item, item])], statuses.get(student.id) || '')]);
    const editor = students.length ? form([field('Dars sanasi', day),
      table(['O‘quvchi', 'Davomat'], selectors.map(([student, control]) => [
        student.name, el('label', { class: 'classroom-attendance-control' }, el('span', { class: 'classroom-sr' }, student.name), control)
      ]), '')], async (data) => {
      if (data.get('date') !== requestedDay) return;
      const entries = students.flatMap(({ id }) => {
        const status = data.get(id) || null;
        return status === (statuses.get(id) || null) ? [] : [{ studentId: id, status }];
      });
      if (!entries.length) { notice('Davomatda o‘zgarish yo‘q.'); return; }
      await saveAndRefresh(() => mutate('/attendance', 'PUT', { date: data.get('date'), entries }), attendancePage, 'Davomat saqlandi.');
    }) : empty('Davomat belgilash uchun o‘quvchi akkaunti kerak.');
    const sorted = [...rows].sort((first, second) => second.date.localeCompare(first.date));
    render(heading('Elektron davomat', 'Dars sanasini tanlang va o‘quvchilarning davomatini belgilang.'),
      panel('Dars davomati', editor), panel('Davomat tarixi', table(['Dars sanasi', 'O‘quvchi', 'Holat', 'Yangilangan vaqt'], sorted.map((item) => [
        formatDay(item.date), item.studentName, item.status, formatTime(item.updatedAt)
      ]), 'Davomat tarixi bo‘sh.')));
  }

  function reviewForm(submission, refresh) {
    return form([
      field('Ball (0–100)', input({ name: 'points', type: 'number', min: 0, max: 100, step: 1, value: submission.review?.points ?? '', required: true })),
      field('Shaxsiy izoh (ixtiyoriy)', textarea('comment', 2000, submission.review?.comment))
    ], async (data) => saveAndRefresh(() => mutate(`/submissions/${submission.id}/review`, 'PUT', {
      points: Number(data.get('points')), comment: data.get('comment')
    }), refresh, 'Topshiriq javobi baholandi.'), 'Bahoni saqlash');
  }

  function reviewSummary(review) {
    return el('div', { class: 'classroom-review' }, el('strong', {}, `${review.points} / 100 ball`),
      review.comment && el('p', { class: 'classroom-text' }, review.comment), el('small', { class: 'muted' }, formatTime(review.reviewedAt)));
  }

  async function assignmentsPage() {
    const isAdmin = user.role === 'admin';
    const [assignments, students] = await Promise.all([get('/assignments'), isAdmin ? get('/students') : []]);
    const byStudent = new Map(students.map((item) => [item.id, item.name]));
    function assignmentForm(item) {
      const available = item?.studentId && !byStudent.has(item.studentId) ? [...students, { id: item.studentId, name: 'Avval biriktirilgan o‘quvchi' }] : students;
      return form([
        field('Sarlavha', input({ name: 'title', maxlength: 120, required: true, value: item?.title || '' })),
        field('Kimga', studentsSelect(available, 'Barcha o‘quvchilarga', 'studentId', item?.studentId || '')),
        field('Muddat (Toshkent vaqti)', input({ name: 'deadline', type: 'datetime-local', required: true,
          value: item ? formClock.format(new Date(item.dueAt)).replace(' ', 'T') : '' })),
        field('Tavsif', textarea('description', 6000, item?.description)), attachmentField(), removeAttachment(item?.attachment)
      ].filter(Boolean), async (data) => {
        const attachment = await formFile(data);
        await saveAndRefresh(() => mutate(item ? `/assignments/${item.id}` : '/assignments', item ? 'PUT' : 'POST', {
          title: data.get('title'), deadline: data.get('deadline'), studentId: data.get('studentId'), description: data.get('description'),
          attachment, removeAttachment: data.has('removeAttachment')
        }), assignmentsPage, item ? 'Topshiriq yangilandi.' : 'Topshiriq berildi.');
      }, item ? 'Saqlash' : 'Topshiriq berish');
    }
    function studentResponse(item) {
      const submission = item.submissions[0];
      const closed = Date.parse(item.dueAt) <= Date.now();
      const editor = !submission?.review && !closed && form([
        field('Javob', textarea('answer', 10000, submission?.answer, 'Javobingizni yozing')), attachmentField(), removeAttachment(submission?.attachment)
      ].filter(Boolean), async (data) => {
        const attachment = await formFile(data);
        await saveAndRefresh(() => mutate(`/assignments/${item.id}/submission`, 'POST', {
          answer: data.get('answer'), attachment, removeAttachment: data.has('removeAttachment')
        }), assignmentsPage, 'Javob yuborildi.');
      }, submission ? 'Javobni yangilash' : 'Javobni yuborish');
      return el('div', { class: 'stack' },
        submission && el('div', { class: 'classroom-review' }, el('strong', {}, 'Yuborilgan javob'),
          el('p', { class: 'classroom-text' }, submission.answer), attachmentLink(submission.attachment, `${classroom}/submissions/${submission.id}/file`),
          el('small', { class: 'muted' }, formatTime(submission.updatedAt))),
        submission?.review ? reviewSummary(submission.review) : submission ? empty('O‘qituvchi javobingizni tekshiradi.') : closed ? empty('Javob yuborish muddati tugagan.') : null,
        editor && details(submission ? 'Javobni tahrirlash' : 'Javob yozish', editor));
    }
    function adminResponses(item) {
      return details(`${item.submissions.length} ta javob`, item.submissions.length ? el('div', { class: 'stack' },
        ...item.submissions.map((submission) => el('article', { class: 'classroom-review stack' },
          el('strong', {}, submission.studentName), el('small', { class: 'muted' }, formatTime(submission.updatedAt)),
          el('p', { class: 'classroom-text' }, submission.answer), attachmentLink(submission.attachment, `${classroom}/submissions/${submission.id}/file`),
          details(submission.review ? 'Bahoni tahrirlash' : 'Baholash', reviewForm(submission, assignmentsPage)),
          submission.review && reviewSummary(submission.review)))) : empty('Hali javob yuborilmagan.'));
    }
    const cards = assignments.map((item) => el('article', { class: 'panel stack' },
      el('header', { class: 'classroom-card-header' }, el('h2', {}, item.title), item.archivedAt && el('span', { class: 'classroom-badge' }, 'Arxivda')),
      el('p', { class: 'muted' }, isAdmin ? `${item.studentId ? byStudent.get(item.studentId) || 'Alohida o‘quvchi' : 'Barcha o‘quvchilar'} · ` : '', `Muddat ${formatTime(item.dueAt)}`),
      el('p', { class: 'classroom-text' }, item.description), attachmentLink(item.attachment, `${classroom}/assignments/${item.id}/file`),
      ...(isAdmin ? [adminResponses(item), details('Topshiriqni tahrirlash', assignmentForm(item)), actions(
        action(item.archivedAt ? 'Arxivdan chiqarish' : 'Arxivlash', () => saveAndRefresh(() => mutate(`/assignments/${item.id}/archive`,
          'PUT', { archived: !item.archivedAt }), assignmentsPage, 'Topshiriq holati yangilandi.')))] : [studentResponse(item)])));
    render(heading('Topshiriqlar', isAdmin ? 'Topshiriq bering va kelgan javoblarni baholang.' : 'Vazifalaringiz, yuborilgan javoblar va baholar.'),
      isAdmin && panel('Yangi topshiriq', assignmentForm(null)), ...cards,
      !cards.length && panel('Topshiriqlar ro‘yxati', empty('Hozircha topshiriqlar yo‘q.')));
  }

  async function profilePage() {
    const profile = await get('/profile');
    const { summary } = profile;
    const stats = [
      ['Reytingdagi o‘rnim', `${summary.rank} / ${summary.students}`], ['Jami reyting ballim', number.format(summary.rating)],
      ['O‘yin ballari', number.format(summary.gamePoints)], ['Test ballari', number.format(summary.testPoints)],
      ['Topshiriq ballari', number.format(summary.assignmentPoints)], ['Qo‘lda berilgan ball', number.format(summary.manualPoints)]
    ];
    render(heading('Shaxsiy kabinet', `${user.name}, natijalaringiz va o‘qituvchi izohlari shu yerda.`),
      el('div', { class: 'classroom-stats' }, ...stats.map(([label, value]) => el('div', { class: 'panel classroom-stat' },
        el('span', { class: 'muted' }, label), el('strong', {}, value)))),
      panel('Davomat', el('div', { class: 'classroom-actions' }, ...attendanceStates.map((status) =>
        el('span', { class: 'classroom-badge' }, `${status} · ${summary.attendance[status]}`))),
      table(['Dars sanasi', 'Holati'], profile.attendance.map((item) => [formatDay(item.date), item.status]), 'Davomat hali belgilanmagan.')),
      panel('Baholar va ballar', table(['Sana va vaqt', 'Turi', 'Qiymat', 'Izoh'], profile.grades.map((item) => [
        formatTime(item.createdAt), gradeKinds[item.kind], item.value, item.comment || '—'
      ]), 'Hali baholar yo‘q.')),
      panel('Topshiriq natijalari', table(['Topshiriq', 'Ball', 'Izoh'], profile.submissions.map((item) => [
        item.title || 'Topshiriq', item.review ? `${item.review.points} / 100` : 'Tekshirilmoqda', item.review?.comment || '—'
      ]), 'Hali topshiriq javoblari yo‘q.')),
      panel('Test natijalari', table(['Sana va vaqt', 'Test', 'Holat', 'Ball'], profile.tests.map((item) => [
        formatTime(item.createdAt), item.title || 'Test', testStates[item.status] || 'Saqlangan', item.status === 'completed' ? `${item.score} / 100` : '—'
      ]), 'Hali test natijalari yo‘q.')),
      panel('Harakatlar bo‘yicha izohlar', table(['Sana va vaqt', 'Harakat', 'Izoh'], profile.notes.map((item) => [
        formatTime(item.createdAt), item.action, item.comment
      ]), 'O‘qituvchi hali izoh yozmagan.')));
  }

  let journalStudent = '';
  let journalOffset = 0;
  async function journalPage() {
    const student = journalStudent;
    const offset = journalOffset;
    const query = new URLSearchParams({ student, offset: String(offset) });
    const { total, records, users } = await get(`/journal?${query}`);
    if (student !== journalStudent || offset !== journalOffset) return;
    const filter = studentsSelect(users, 'Barcha foydalanuvchilar', 'studentId', journalStudent);
    filter.addEventListener('change', () => {
      journalStudent = filter.value;
      journalOffset = 0;
      journalPage().catch(report);
    });
    const context = (record) => {
      const pairs = Object.entries(record.details || {}).filter(([, value]) => value !== null && value !== undefined);
      if (!pairs.length) return null;
      return details('Tafsilotlar', el('dl', { class: 'classroom-log-details' }, ...pairs.flatMap(([key, value]) => [
        el('dt', {}, labels[key] || 'Qo‘shimcha ma’lumot'), el('dd', { class: 'classroom-text' }, formatDetail(value))
      ])));
    };
    function formatDetail(value) {
      if (typeof value === 'boolean') return value ? 'Ha' : 'Yo‘q';
      if (typeof value === 'number') return String(value);
      if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value) && Number.isFinite(Date.parse(value))) return formatTime(value);
      if (typeof value === 'string') return testStates[value] || value;
      if (Array.isArray(value)) return value.map(formatDetail).join(', ');
      return Object.values(value).map(formatDetail).join(', ');
    }
    render(heading('Harakatlar jurnali', 'Harakatlarni soniyasigacha ko‘ring va o‘quvchiga shaxsiy izoh qoldiring.'),
      panel('Jurnalni ko‘rish', field('O‘quvchi bo‘yicha saralash', filter),
        table(['Sana va vaqt', 'Bajargan foydalanuvchi', 'Harakat', 'Izoh'], records.map((record) => [
          formatTime(record.at), el('div', {}, record.actorName || 'Tizim',
            record.subjectName && record.subjectName !== record.actorName && el('p', { class: 'muted' }, record.subjectName)),
          el('div', { class: 'stack' }, record.action, context(record)),
          el('div', { class: 'stack' }, ...record.notes.map((note) => el('p', { class: 'classroom-text' }, note.comment)),
            record.studentId && details('Izoh yozish', form([field('O‘quvchiga shaxsiy izoh', textarea('comment', 2000))], async (data) => {
              await saveAndRefresh(() => mutate(`/journal/${record.id}/notes`, 'POST', { comment: data.get('comment') }), journalPage, 'Izoh saqlandi.');
            })))
        ]), 'Jurnal yozuvlari topilmadi.'),
        actions(journalOffset > 0 && action('Oldingi sahifa', async () => { journalOffset -= 50; await journalPage(); }),
          journalOffset + 50 < total && action('Keyingi sahifa', async () => { journalOffset += 50; await journalPage(); }),
          el('span', { class: 'muted' }, `${total} ta yozuv`))));
  }

  async function chatPage() {
    const pin = el('div', { class: 'classroom-pin', hidden: true });
    const stream = el('div', { class: 'classroom-stream', role: 'log', 'aria-label': 'Chat xabarlari', 'aria-live': 'polite' });
    const history = el('div', { class: 'classroom-actions' });
    const replyPanel = el('div', { class: 'classroom-reply', hidden: true });
    const status = el('p', { class: 'muted', role: 'status' });
    const message = textarea('body', 2000, '', 'Xabaringizni yozing');
    message.setAttribute('aria-label', 'Xabar matni');
    const send = submit('Yuborish');
    const composer = el('form', { class: 'classroom-composer' }, status, replyPanel, message, actions(send));
    let alive = true;
    let running = false;
    let sending = false;
    let reply = null;
    let muteUntil = null;
    let older = [];
    let latest = [];
    let more = false;
    let snapshot = '';
    let revision = '';

    function setReply(value) {
      reply = value;
      replyPanel.hidden = !reply;
      replyPanel.replaceChildren(...(reply ? [el('span', {}, `${reply.name} xabariga javob`), button('Bekor qilish', () => setReply(null), 'secondary')] : []));
      if (reply) message.focus();
    }

    function updateComposer() {
      const muted = Date.parse(muteUntil) > Date.now();
      status.hidden = !muted;
      status.textContent = muted ? `Chatga yozish ${formatTime(muteUntil)} gacha cheklangan.` : '';
      message.disabled = muted;
      send.disabled = muted || sending;
    }

    function messageCard(item) {
      return el('article', { class: `classroom-message ${item.role === 'admin' ? 'teacher' : ''}` },
        el('div', { class: 'classroom-card-header' }, el('strong', {}, item.name),
          el('span', { class: 'classroom-badge' }, item.role === 'admin' ? 'Admin' : 'O‘quvchi'),
          el('time', { datetime: item.createdAt, title: formatTime(item.createdAt), class: 'muted' }, clock.format(new Date(item.createdAt)))),
        item.reply && el('blockquote', { class: 'classroom-reply' }, item.reply.removed ? 'Javob berilgan xabar o‘chirilgan.' : `${item.reply.name}: ${item.reply.body}`),
        el('p', { class: 'classroom-text' }, item.body), actions(
          button('Javob berish', () => setReply(item), 'secondary'),
          user.role === 'admin' && action(item.pinned ? 'Qadovni olish' : 'Qadash', async () => {
            await api(`/api/chat/messages/${item.id}/pin`, { method: 'PUT', body: { pinned: !item.pinned } });
            await refresh();
          }), user.role === 'admin' && action('O‘chirish', async () => {
            if (!await confirmAction('Xabar o‘chirilsinmi?', 'Xabarni o‘chirish')) return;
            await api(`/api/chat/messages/${item.id}`, { method: 'DELETE' });
            older = older.filter((entry) => entry.id !== item.id);
            await refresh();
          }, 'danger')));
    }

    function updateStream(pinned, removedIds = []) {
      const atBottom = stream.scrollHeight - stream.scrollTop - stream.clientHeight < 80;
      const removed = new Set(removedIds);
      older = older.filter((item) => !removed.has(item.id)).map((item) => ({ ...item,
        pinned: item.id === pinned?.id, reply: removed.has(item.reply?.id) ? { removed: true } : item.reply }));
      const activeIds = new Set(latest.map((item) => item.id));
      const rows = [...older.filter((previous) => !activeIds.has(previous.id)), ...latest];
      const next = JSON.stringify([rows, pinned, more]);
      if (snapshot === next) return;
      snapshot = next;
      stream.replaceChildren(...(rows.length ? rows.map(messageCard) : [empty('Chat hali bo‘sh.')]));
      if (atBottom) stream.scrollTop = stream.scrollHeight;
      pin.hidden = !pinned;
      pin.replaceChildren(...(pinned ? [el('div', { class: 'classroom-card-header' }, el('strong', {}, 'Qadalgan xabar'),
        user.role === 'admin' && action('Qadovni olish', async () => {
          await api(`/api/chat/messages/${pinned.id}/pin`, { method: 'PUT', body: { pinned: false } });
          await refresh();
        })), el('p', { class: 'classroom-text' }, `${pinned.name}: ${pinned.body}`)] : []));
      history.replaceChildren(...(more ? [action('Avvalgi xabarlarni ko‘rsatish', async () => {
        const before = (older[0] || latest[0])?.id;
        if (!before) return;
        const previousHeight = stream.scrollHeight;
        const previousTop = stream.scrollTop;
        const data = await api(`/api/chat?${new URLSearchParams({ before })}`);
        if (!alive) return;
        older = [...data.messages, ...older];
        more = data.hasMore;
        updateStream(data.pinned, data.removed);
        stream.scrollTop = previousTop + stream.scrollHeight - previousHeight;
      })] : []));
    }

    async function refresh() {
      if (!alive || running) return;
      running = true;
      try {
        const data = await api(`/api/chat?${new URLSearchParams({ revision })}`);
        if (!alive) return;
        muteUntil = data.mutedUntil;
        updateComposer();
        if (data.unchanged) return;
        revision = data.revision;
        if (older.length && data.hasMore) {
          const incomingIds = new Set(data.messages.map((item) => item.id));
          const displaced = latest.filter((item) => !incomingIds.has(item.id));
          older = [...older, ...displaced];
        }
        latest = data.messages;
        if (!older.length) more = data.hasMore;
        if (reply && data.removed.includes(reply.id)) setReply(null);
        updateStream(data.pinned, data.removed);
      } finally { running = false; }
    }

    composer.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (sending || !message.value.trim() || send.disabled) return;
      sending = true;
      updateComposer();
      const currentText = message.value;
      try {
        await api('/api/chat/messages', { method: 'POST', body: { body: currentText, replyId: reply?.id || null } });
        if (message.value === currentText) message.value = '';
        setReply(null);
        await refresh();
        stream.scrollTop = stream.scrollHeight;
      } catch (error) { report(error); }
      finally { sending = false; updateComposer(); }
    });

    render(heading('Fikr almashish', 'Biologiya bo‘yicha savol bering va guruh bilan fikr almashing.'),
      el('section', { class: 'panel classroom-chat stack', 'aria-label': 'Umumiy suhbat' }, pin, history, stream, composer));
    let interval;
    onCleanup?.(() => { alive = false; clearInterval(interval); });
    await refresh();
    if (!alive) return;
    interval = setInterval(() => refresh().catch(() => {}), 1800);

    if (user.role === 'admin') {
      const students = await get('/students');
      if (!alive) return;
      const current = students.filter((item) => Date.parse(item.mutedUntil) > Date.now());
      const control = studentsSelect(students, 'O‘quvchini tanlang', 'studentId', '', true);
      const editor = form([field('O‘quvchi', control), field('Cheklov muddati (daqiqada)', input({
        type: 'number', name: 'minutes', min: 0, max: 10080, step: 1, required: true, value: 30
      })), el('p', { class: 'muted' }, 'Cheklovni olib tashlash uchun 0 kiriting.')], async (data) => {
        await api(`/api/chat/students/${data.get('studentId')}/mute`, { method: 'PUT', body: { minutes: Number(data.get('minutes')) } });
        notice('Chat cheklovi yangilandi.');
        const updated = await get('/students');
        if (alive) moderationRows.replaceChildren(mutedTable(updated.filter((item) => Date.parse(item.mutedUntil) > Date.now())));
      });
      const mutedTable = (accounts) => table(['O‘quvchi', 'Cheklov tugashi'], accounts.map((item) => [item.name, formatTime(item.mutedUntil)]), 'Hozirda cheklovlar yo‘q.');
      const moderationRows = el('div', {}, mutedTable(current));
      view.append(panel('Chatga yozish cheklovlari', editor, moderationRows));
    }
  }

  const pages = {
    'admin-students': studentsPage, 'admin-grades': gradesPage, 'admin-attendance': attendancePage,
    'admin-assignments': assignmentsPage, 'admin-journal': journalPage, assignments: assignmentsPage,
    chat: chatPage, profile: profilePage
  };
  if (pages[page]) await pages[page]();
}

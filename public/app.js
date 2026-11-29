import { classroomView } from './classroom.js';
import { gamesView, adminGamesView } from './games.js?v=3';
import { testsView } from './tests.js';

const app = document.querySelector('#ilova');
const messages = document.querySelector('#xabarlar');
const studentItems = [
  ['/', 'home', 'Bosh sahifa', '⌂'], ['/tests', 'tests', 'Testlar', '▤'],
  ['/games', 'games', 'Biologiya o‘yinlari', '✣'], ['/assignments', 'assignments', 'Topshiriqlar', '◇'],
  ['/chat', 'chat', 'Sinf chati', '▢'], ['/profile', 'profile', 'Shaxsiy kabinet', '◉']
];
const adminItems = [
  ['/admin', 'admin-home', 'Boshqaruv', '⌂'], ['/admin/students', 'admin-students', 'O‘quvchilar', '◉'],
  ['/admin/attendance', 'admin-attendance', 'Davomat', '▣'], ['/admin/grades', 'admin-grades', 'Baholar va reyting', '◇'],
  ['/admin/assignments', 'admin-assignments', 'Topshiriqlar', '□'], ['/admin/tests', 'admin-tests', 'Testlar', '▤'],
  ['/admin/incidents', 'admin-incidents', 'Test nazorati', '◎'], ['/admin/games', 'admin-games', 'O‘yinlar', '✣'],
  ['/chat', 'chat', 'Sinf chati', '▢'], ['/admin/journal', 'admin-journal', 'Harakatlar jurnali', '≡'],
  ['/admin/archive', 'admin-archive', 'Jurnal va zaxira', '▧']
];

let user, csrfToken = '';
let currentPath = '', renderNumber = 0;
let context = null;
let transitioning = false;

function localUrl(value, image = false) {
  if (typeof value !== 'string') return null;
  if (image && (/^data:image\/(png|jpeg|webp);base64,/u.test(value) || value.startsWith('blob:'))) return value;
  try {
    const url = new URL(value, location.href);
    return url.origin === location.origin && ['http:', 'https:'].includes(url.protocol) ? value : null;
  } catch { return null; }
}

export function el(tag, properties = {}, ...children) {
  const element = document.createElement(tag);
  for (const [key, value] of Object.entries(properties || {})) {
    if (value == null || value === false) continue;
    if (key === 'class' || key === 'className') element.className = value;
    else if (key === 'text') element.textContent = value;
    else if (key === 'style' && typeof value === 'object') {
      for (const [name, setting] of Object.entries(value)) element.style.setProperty(name, String(setting));
    } else if (/^on[A-Z]/u.test(key)) {
      if (typeof value === 'function') element.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (key === 'href' || key === 'src') {
      const url = localUrl(value, tag === 'img');
      if (url) element.setAttribute(key, url);
    } else if (['value', 'checked', 'disabled', 'selected', 'readOnly', 'required', 'hidden'].includes(key)) {
      element[key] = value;
    } else if (!/^on/iu.test(key) && key !== 'innerHTML' && key !== 'srcdoc' && key !== 'style') {
      element.setAttribute(key, value === true ? '' : String(value));
    }
  }
  for (const child of children.flat(Infinity)) {
    if (child instanceof Node) element.append(child);
    else if (typeof child === 'string' || typeof child === 'number') element.append(String(child));
  }
  if (Object.hasOwn(properties || {}, 'value') && properties.value != null) element.value = properties.value;
  return element;
}

function notice(message, type = 'success') {
  const node = el('div', {class: `notice notice-${type}`, role: type === 'error' ? 'alert' : 'status'}, String(message));
  messages.append(node);
  window.setTimeout(() => node.remove(), 5600);
}

async function api(path, {method = 'GET', body, keepalive = false, response = 'json'} = {}) {
  if (typeof path !== 'string' || !path.startsWith('/api/') || !localUrl(path)) throw new Error('So‘rov manzili yaroqsiz.');
  const verb = method.toUpperCase();
  const mutation = !['GET', 'HEAD'].includes(verb);
  const requestToken = csrfToken;
  let result;
  try {
    result = await fetch(path, {
      method: verb, credentials: 'same-origin', keepalive,
      headers: mutation ? {'Content-Type': 'application/json', 'X-CSRF-Token': requestToken} : undefined,
      body: mutation ? JSON.stringify(body ?? {}) : undefined
    });
  } catch {
    throw new Error('Tarmoq uzildi. Ulanishni tekshiring va qayta urinib ko‘ring.');
  }
  if (!result.ok) {
    const data = await result.json().catch(() => ({}));
    if (result.status === 401 && requestToken === csrfToken && user && !path.startsWith('/api/auth/login')) {
      user = null;
      csrfToken = '';
      history.replaceState(null, '', '/');
      void leaveCurrent().then(() => render('/'));
    }
    throw Object.assign(new Error(data.message || 'So‘rov bajarilmadi.'), {status: result.status, data});
  }
  if (response === 'blob') return result.blob();
  return result.status === 204 ? null : result.json();
}

const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', numberingSystem: 'latn'
});
const dayNames = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
const monthNames = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const numeric = new Intl.NumberFormat('uz-Latn-UZ');
const localParts = (value) => Object.fromEntries(timeFormatter.formatToParts(value).map(({type, value: part}) => [type, part]));
const timestamp = (value) => {
  if (!value || !Number.isFinite(Date.parse(value))) return '—';
  const {day, month, year, hour, minute, second} = localParts(new Date(value));
  return `${day}.${month}.${year} ${hour}:${minute}:${second}`;
};

function dateLabel(value) {
  const {day, month, year} = localParts(value);
  const monthIndex = Number(month) - 1;
  const localDate = new Date(Date.UTC(Number(year), monthIndex, Number(day)));
  return `${dayNames[localDate.getUTCDay()]}, ${Number(day)}-${monthNames[monthIndex]}`;
}

const initials = (name) => name.split(/\s+/u).slice(0, 2).map((word) => word[0]?.toUpperCase()).join('');

function mark() {
  return el('span', {class: 'brand-mark', 'aria-hidden': 'true'}, el('span'), el('i'));
}

function brand() {
  return el('div', {class: 'brand'}, mark(), el('div', {}, el('strong', {}, 'E’zoza Edu'), el('small', {}, 'Biologiya platformasi')));
}

function button(text, onClick, className = 'button') {
  return el('button', {type: 'button', class: className, onClick}, text);
}

function link(path, label, className = 'button button-secondary') {
  return el('a', {href: path, class: className}, label);
}

function title(heading, description, aside) {
  return el('header', {class: 'page-heading'}, el('div', {}, el('h1', {}, heading), description ? el('p', {}, description) : null), aside);
}

function shell(route) {
  const isAdmin = user.role === 'admin';
  const items = isAdmin ? adminItems : studentItems;
  const groups = isAdmin ? [
    ['Sinf', ['admin-home', 'admin-students', 'admin-attendance', 'admin-grades']],
    ['O‘quv materiallari', ['admin-assignments', 'admin-tests', 'admin-games']],
    ['Muloqot va nazorat', ['chat', 'admin-incidents', 'admin-journal', 'admin-archive']]
  ] : [
    ['O‘quv maydoni', ['home', 'tests', 'games', 'assignments']],
    ['Sinf va natijalar', ['chat', 'profile']]
  ];
  const signout = button('Chiqish', logOut, 'signout-button');
  function toggleMenu(open) {
    frame.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menuText.textContent = open ? 'Menyuni yopish' : 'Menyu';
  }
  const menuText = el('span', {}, 'Menyu');
  const menu = el('button', {type: 'button', class: 'menu-button', onClick: () => toggleMenu(!frame.classList.contains('menu-open'))},
    el('span', {class: 'menu-glyph', 'aria-hidden': 'true'}), menuText);
  menu.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-controls', 'sahifa-menyusi');
  const navItem = ([href, _key, label, glyph]) => el('a', {
    href, class: `nav-link${href === route[0] ? ' active' : ''}`, 'aria-current': href === route[0] ? 'page' : undefined
  }, el('span', {class: 'nav-icon', 'aria-hidden': 'true'}, glyph), el('span', {class: 'nav-item-label'}, label));
  const menuByGroup = groups.map(([label, keys]) => {
    const current = items.filter((item) => keys.includes(item[1]));
    return el('div', {class: 'nav-group'}, el('p', {class: 'nav-label'}, label), ...current.map(navItem));
  });
  const remaining = items.filter((item) => !groups.some(([, keys]) => keys.includes(item[1])));
  const aside = el('aside', {class: 'sidebar', id: 'sahifa-menyusi'},
    el('a', {href: items[0][0], class: 'brand-link', 'aria-label': 'E’zoza Edu bosh sahifasi'}, brand()),
    el('nav', {'aria-label': 'Sahifalar'}, menuByGroup, remaining.length ? el('div', {class: 'nav-group'}, remaining.map(navItem)) : null),
    el('div', {class: 'sidebar-footer'}, el('span', {class: 'avatar'}, initials(user.name)),
      el('div', {class: 'account'}, el('strong', {}, user.name), el('small', {}, isAdmin ? 'O‘qituvchi' : 'O‘quvchi')),
      signout)
  );
  const main = el('main', {id: 'asosiy', class: 'page-content', tabindex: '-1'});
  const today = new Date();
  const top = el('header', {class: 'topbar'}, menu,
    el('div', {class: 'breadcrumb'}, el('span', {}, isAdmin ? 'O‘qituvchi paneli' : 'O‘quv maydoni'),
      el('span', {'aria-hidden': 'true'}, '/'), el('strong', {}, route[2])),
    el('time', {class: 'topbar-date', datetime: today.toISOString()}, dateLabel(today)));
  const frame = el('div', {class: `layout ${isAdmin ? 'layout-admin' : 'layout-student'}`,
    onKeyDown: (event) => {
      if (event.key === 'Escape' && frame.classList.contains('menu-open')) {
        toggleMenu(false);
        menu.focus();
      }
    }}, aside, el('div', {class: 'workspace'}, top, main));
  for (const anchor of aside.querySelectorAll('a')) anchor.addEventListener('click', () => toggleMenu(false));
  app.replaceChildren(frame);
  return main;
}

function loginPage() {
  const username = el('input', {id: 'login-nomi', name: 'username', autocomplete: 'username', required: true, maxlength: 48, placeholder: 'Loginni kiriting'});
  const password = el('input', {id: 'login-parol', name: 'password', type: 'password', autocomplete: 'current-password', required: true, maxlength: 128, placeholder: 'Parolni kiriting'});
  const errorLine = el('p', {class: 'form-error', role: 'alert', hidden: true});
  const submit = el('button', {type: 'submit', class: 'button button-primary'}, 'Tizimga kirish');
  const form = el('form', {class: 'stack', onSubmit: async (event) => {
    event.preventDefault();
    submit.disabled = true;
    errorLine.hidden = true;
    try {
      if (!csrfToken) await refreshSession();
      await api('/api/auth/login', {method: 'POST', body: {username: username.value, password: password.value}});
      await refreshSession();
      if (user) {
        const items = user.role === 'admin' ? adminItems : studentItems;
        const current = items.find((item) => item[0] === location.pathname);
        await navigate(current ? location.pathname + location.search : items[0][0], {replace: true});
      }
    } catch (failure) {
      errorLine.textContent = failure.message;
      errorLine.hidden = false;
    } finally { submit.disabled = false; }
  }},
  el('label', {for: 'login-nomi'}, 'Login', username),
  el('label', {for: 'login-parol'}, 'Parol', password), errorLine, submit);

  app.replaceChildren(el('main', {id: 'asosiy', class: 'login-layout'},
    el('section', {class: 'login-screen'}, brand(),
      el('div', {class: 'login-inner'}, el('h1', {}, 'Xush kelibsiz!'),
        el('p', {class: 'muted'}, 'O‘qituvchi bergan login va parolni kiriting.'), form)),
    el('div', {class: 'login-art'}, el('div', {class: 'login-art-copy'},
      el('p', {}, 'Biologiya testlari va o‘yinlari'),
      el('span', {}, 'Topshiriqlarni bajaring va sinf bilan fikr almashing.')))));
}

function metric(label, value, glyph, tone, path) {
  return el(path ? 'a' : 'article', {class: 'metric', href: path}, el('span', {class: `metric-icon tone-${tone}`, 'aria-hidden': 'true'}, glyph),
    el('div', {}, el('span', {class: 'metric-label'}, label), el('strong', {}, typeof value === 'number' ? numeric.format(value) : value)));
}

function accessCard(path, heading, text, glyph, tone) {
  return el('a', {href: path, class: 'access-card'}, el('span', {class: `access-icon tone-${tone}`, 'aria-hidden': 'true'}, glyph),
    el('div', {class: 'access-copy'}, el('h3', {}, heading), el('p', {}, text)));
}

function sectionHeader(heading, path, label) {
  return el('div', {class: 'panel-title'}, el('h2', {}, heading), path ? link(path, label, 'text-link') : null);
}

function dashboardState(message, type = 'muted') {
  return el('p', {class: `${type} dashboard-state`, role: type === 'form-error' ? 'alert' : 'status'}, message);
}

async function studentHome(ctx) {
  const {root} = ctx;
  const counters = el('div', {class: 'metric-grid'}, dashboardState('Natijalar yuklanmoqda…'));
  const deadlines = el('div', {class: 'recent-list'}, dashboardState('Topshiriqlar yuklanmoqda…'));
  root.append(title(`Salom, ${user.name.split(/\s+/u)[0]}!`),
    el('section', {class: 'hero hero-student', 'aria-label': 'Biologiya o‘yinlari'},
      el('div', {class: 'hero-content'}, el('h2', {}, 'Tirik tabiatni kashf eting'),
        el('p', {}, 'Biologiya bo‘yicha 10 ta interaktiv o‘yin. Har birida 100 ta bosqich.'),
        el('div', {class: 'hero-actions'}, link('/games', 'O‘yinlarni boshlash', 'button button-bright'),
          link('/tests', 'Testlarni ko‘rish', 'button button-on-dark')))),
    el('section', {class: 'dashboard-section'}, sectionHeader('Natijalarim', '/profile', 'Shaxsiy kabinet'), counters),
    el('div', {class: 'student-home-grid'},
      el('section', {class: 'dashboard-section'}, sectionHeader('O‘quv bo‘limlari'),
        el('div', {class: 'access-grid'},
          accessCard('/tests', 'Testlar', 'Bilimingizni tekshiring.', '▤', 'green'),
          accessCard('/assignments', 'Topshiriqlar', 'Vazifalar va baholaringiz.', '◇', 'amber'),
          accessCard('/chat', 'Sinf chati', 'Savol bering va fikr almashing.', '▢', 'blue'),
          accessCard('/profile', 'Davomat', 'Darslarga qatnashgan kunlaringiz.', '▣', 'violet'))),
      el('section', {class: 'panel stack dashboard-panel'}, sectionHeader('Yaqin muddatlar', '/assignments', 'Barcha topshiriqlar'), deadlines)));

  const [profile, assignments] = await Promise.allSettled([
    api('/api/classroom/profile'), api('/api/classroom/assignments')
  ]);
  if (profile.status === 'fulfilled') {
    const {summary} = profile.value;
    counters.replaceChildren(metric('Jami reyting ballim', summary.rating, '◇', 'green'),
      metric('Reytingdagi o‘rnim', `${numeric.format(summary.rank)}-o‘rin`, '◉', 'amber'),
      metric('O‘yin ballari', summary.gamePoints, '✣', 'blue'), metric('Test ballari', summary.testPoints, '▤', 'violet'));
  } else counters.replaceChildren(dashboardState(profile.reason.message, 'form-error'));

  if (assignments.status === 'fulfilled') {
    const due = assignments.value.filter((item) => Date.parse(item.dueAt) > Date.now() && !item.submissions?.[0]?.review)
      .sort((first, second) => Date.parse(first.dueAt) - Date.parse(second.dueAt)).slice(0, 4);
    deadlines.replaceChildren(...(due.length ? due.map((item) => el('a', {href: '/assignments', class: 'deadline-item'},
      el('span', {class: 'deadline-mark tone-amber', 'aria-hidden': 'true'}, '◇'), el('span', {class: 'deadline-copy'},
        el('strong', {}, item.title), el('time', {datetime: item.dueAt}, timestamp(item.dueAt))),
      item.submissions?.length ? el('span', {class: 'deadline-done'}, 'Javob yuborilgan') : null)) : [dashboardState('Yaqin muddatda topshiriladigan vazifa yo‘q.')]));
  } else deadlines.replaceChildren(dashboardState(assignments.reason.message, 'form-error'));
}

async function adminHome(ctx) {
  const stats = el('div', {class: 'metric-grid'}, dashboardState('Sinf ma’lumotlari yuklanmoqda…'));
  const activity = el('div', {class: 'recent-list'}, dashboardState('Jurnal yuklanmoqda…'));
  ctx.root.append(title('O‘qituvchi paneli'),
    el('section', {class: 'hero hero-admin'}, el('div', {class: 'hero-content'},
      el('h2', {}, 'Sinfni boshqaring'), el('p', {}, 'Topshiriqlarni rejalang va o‘quvchilar natijalarini kuzating.'),
      el('div', {class: 'hero-actions'}, link('/admin/games?andozalar=1', 'Shablondan bosqich yaratish', 'button button-bright'),
        link('/admin/students', 'O‘quvchi qo‘shish', 'button button-on-dark')))),
    el('section', {class: 'dashboard-section'}, sectionHeader('Sinf ko‘rsatkichlari'), stats),
    el('div', {class: 'admin-home-grid'},
      el('section', {class: 'dashboard-section'}, sectionHeader('Tezkor amallar'),
        el('div', {class: 'access-grid'},
          accessCard('/admin/attendance', 'Davomat', 'Dars uchun davomatni belgilang.', '▣', 'green'),
          accessCard('/admin/grades', 'Baho va izoh', 'Natijalarni yozing va reytingni boshqaring.', '◇', 'amber'),
          accessCard('/admin/tests', 'Test tuzish', 'Savollar va test shartlarini kiriting.', '▤', 'blue'),
          accessCard('/admin/games', 'O‘yinlar', 'Bosqichlar va qoidalarni sozlang.', '✣', 'violet'),
          accessCard('/admin/assignments', 'Topshiriq berish', 'Sinf yoki o‘quvchi uchun vazifa yarating.', '▦', 'green'),
          accessCard('/admin/incidents', 'Test nazorati', 'Qoidabuzarliklar va bloklarni ko‘ring.', '◎', 'amber'))),
      el('section', {class: 'panel stack dashboard-panel'}, sectionHeader('So‘nggi harakatlar', '/admin/journal', 'Jurnalni ochish'), activity)));
  try {
    const {students, tests, assignments, blocked, events} = await api('/api/admin/overview');
    stats.replaceChildren(metric('Faol o‘quvchilar', students, '◉', 'green', '/admin/students'), metric('Testlar', tests, '▤', 'blue', '/admin/tests'),
      metric('Topshiriqlar', assignments, '◇', 'amber', '/admin/assignments'), metric('Bloklangan urinishlar', blocked, '◎', 'violet', '/admin/incidents'));
    activity.replaceChildren(...(events.length ? events.slice(0, 5).map((event) => el('div', {class: 'recent-event'},
      el('span', {class: 'event-mark', 'aria-hidden': 'true'}), el('div', {class: 'event-copy'}, el('strong', {}, event.action),
        el('small', {}, event.actorName)), el('time', {datetime: event.at}, timestamp(event.at)))) : [dashboardState('Hali harakatlar qayd etilmagan.')]));
  } catch (failure) {
    stats.replaceChildren(dashboardState(failure.message, 'form-error'));
    activity.replaceChildren(dashboardState('Jurnal ma’lumotlari yuklanmadi.', 'form-error'));
  }
}

function readFile(file, max) {
  return new Promise((resolve, reject) => {
    if (!file || file.size < 1 || file.size > max * 1024 ** 2) return reject(new Error(`Hajmi ${max} MB gacha bo‘lgan faylni tanlang.`));
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(new Error('Faylni o‘qib bo‘lmadi.'));
    reader.readAsDataURL(file);
  });
}

function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const anchor = el('a', {download: name});
  anchor.href = url;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function archiveAction(label, handler) {
  const submit = el('button', {class: 'button button-primary', type: 'submit'}, label);
  async function onSubmit(event) {
    event.preventDefault();
    submit.disabled = true;
    try { await handler(); }
    catch (failure) { notice(failure.message, 'error'); }
    finally { submit.disabled = false; }
  }
  return {submit, onSubmit};
}

async function archiveView(ctx) {
  const {root} = ctx;
  const list = el('tbody');
  const total = el('p', {class: 'muted'});
  const downloadLog = button('Jurnalni yuklab olish', async () => {
    downloadLog.disabled = true;
    try {
      saveBlob(await api('/api/admin/logs/download', {method: 'POST', response: 'blob'}), 'ezoza_edu.log');
      await load();
    } catch (failure) { notice(failure.message, 'error'); }
    finally { downloadLog.disabled = false; }
  }, 'button button-secondary');
  let cursor;
  const more = button('Oldingi yozuvlar', () => void load(cursor), 'button button-secondary');
  more.hidden = true;
  async function load(before) {
    more.disabled = true;
    try {
      const data = await api(`/api/admin/logs?limit=60${before ? `&before=${encodeURIComponent(before)}` : ''}`);
      if (!before) list.replaceChildren();
      total.textContent = `${data.total} ta yozuv`;
      cursor = data.next;
      more.hidden = !cursor;
      for (const event of data.events) {
        const detail = Object.entries(event.details || {}).map(([key, value]) => `${key} — ${typeof value === 'object' ? JSON.stringify(value) : value}`).join(', ');
        list.append(el('tr', {}, el('td', {}, timestamp(event.at)), el('td', {}, event.actorName),
          el('td', {}, event.action), el('td', {class: 'log-detail'}, detail || '—')));
      }
    } catch (failure) { notice(failure.message, 'error'); }
    finally { more.disabled = false; }
  }

  const logFile = el('input', {type: 'file', accept: '.log,.txt', required: true});
  const importLog = archiveAction('Jurnalni yuklash', async () => {
    const data = await readFile(logFile.files[0], 24);
    const result = await api('/api/admin/logs/import', {method: 'POST', body: {data}});
    logFile.value = '';
    notice(result.message);
    await load();
  });
  const exportPassword = el('input', {type: 'password', required: true, minlength: 12, maxlength: 128, autocomplete: 'new-password'});
  const exportBackup = archiveAction('Holat faylini yuklab olish', async () => {
    saveBlob(await api('/api/admin/backup/export', {method: 'POST', response: 'blob', body: {password: exportPassword.value}}), 'ezoza-edu-holat.ezoza');
    exportPassword.value = '';
    notice('Shifrlangan holat fayli tayyor.');
    await load();
  });
  const restoreFile = el('input', {type: 'file', accept: '.ezoza', required: true});
  const restorePassword = el('input', {type: 'password', required: true, minlength: 12, maxlength: 128, autocomplete: 'off'});
  const confirmation = el('input', {required: true, maxlength: 7, autocomplete: 'off', placeholder: 'TIKLASH'});
  const restore = archiveAction('Holatni tiklash', async () => {
    const data = await readFile(restoreFile.files[0], 64);
    const result = await api('/api/admin/backup/restore', {method: 'POST', body: {data, password: restorePassword.value, confirm: confirmation.value}});
    await refreshSession();
    notice(result.message);
    await navigate('/', {replace: true});
  });

  root.append(title('Jurnal va zaxira', 'Hodisalarni ko‘ring, jurnalni ko‘chiring yoki platforma holatini tiklang.'),
    el('div', {class: 'archive-grid'},
      el('form', {class: 'panel stack', onSubmit: importLog.onSubmit}, el('h2', {}, 'Jurnal tarixini qo‘shish'),
        el('p', {class: 'muted'}, 'Oldin yuklab olingan .log fayli. Takroriy yozuvlar tashlab ketiladi.'),
        el('label', {}, 'Jurnal fayli', logFile), importLog.submit),
      el('form', {class: 'panel stack', onSubmit: exportBackup.onSubmit}, el('h2', {}, 'Holatni saqlash'),
        el('p', {class: 'muted'}, 'Hisoblar, ta’lim yozuvlari, fayllar va jurnal shifrlangan zaxiraga joylanadi.'),
        el('label', {}, 'Zaxira paroli', exportPassword), exportBackup.submit),
      el('form', {class: 'panel stack', onSubmit: restore.onSubmit}, el('h2', {}, 'Holatni tiklash'),
        el('p', {class: 'form-error'}, 'Joriy holat zaxiradagi ma’lumotlar bilan almashtiriladi. Barcha sessiyalar yopiladi.'),
        el('label', {}, 'Shifrlangan holat fayli', restoreFile), el('label', {}, 'Zaxira paroli', restorePassword),
        el('label', {}, 'Tasdiqlash uchun TIKLASH deb yozing', confirmation), restore.submit)),
    el('section', {class: 'panel stack'}, el('div', {class: 'panel-title'}, el('div', {}, el('h2', {}, 'Hodisalar'), total), downloadLog),
      el('div', {class: 'table-wrap'}, el('table', {}, el('thead', {}, el('tr', {},
        ['Sana va vaqt', 'Bajaruvchi', 'Amal', 'Tafsilotlar'].map((item) => el('th', {scope: 'col'}, item)))), list)), more));
  await load();
}

async function refreshSession() {
  const state = await api('/api/auth/session');
  user = state.user;
  csrfToken = state.csrf;
}

async function leaveCurrent() {
  if (!context) return;
  const leaving = context;
  context = null;
  for (const callback of leaving.before) {
    try { await callback(); } catch { /* Yo‘l almashishi mumkin. */ }
  }
  for (const callback of leaving.cleanup) {
    try { callback(); } catch { /* Qolgan tozalash amallari bajariladi. */ }
  }
}

async function logOut() {
  if (transitioning) return;
  transitioning = true;
  try {
    await leaveCurrent();
    await api('/api/auth/logout', {method: 'POST'});
    await refreshSession();
    history.replaceState(null, '', '/');
    await render('/');
  } catch (failure) {
    notice(failure.message, 'error');
    if (user) await render(currentPath);
  } finally { transitioning = false; }
}

async function render(path) {
  const version = ++renderNumber;
  currentPath = path;
  if (!user) {
    document.title = 'Kirish | E’zoza Edu';
    loginPage();
    return;
  }
  const items = user.role === 'admin' ? adminItems : studentItems;
  const route = items.find((entry) => entry[0] === path) || items[0];
  if (route[0] !== path) history.replaceState(null, '', route[0]);
  currentPath = route[0];
  document.title = `${route[2]} | E’zoza Edu`;
  const root = shell(route);
  const pageContext = {cleanup: [], before: []};
  context = pageContext;
  const ctx = {
    root, el, api, user, notice, csrf: () => csrfToken, navigate,
    onCleanup: (fn) => context === pageContext ? pageContext.cleanup.push(fn) : fn(),
    onBeforeNavigate: (fn) => { if (context === pageContext) pageContext.before.push(fn); }
  };
  const page = route[1];
  try {
    if (page === 'home') await studentHome(ctx);
    else if (page === 'admin-home') await adminHome(ctx);
    else if (page === 'games') await gamesView(ctx);
    else if (page === 'admin-games') await adminGamesView(ctx);
    else if (['tests', 'admin-tests', 'admin-incidents'].includes(page)) await testsView(page, ctx);
    else if (page === 'admin-archive') await archiveView(ctx);
    else await classroomView(page, ctx);
  } catch (failure) {
    if (renderNumber !== version) return;
    if (failure.status === 401) {
      await leaveCurrent();
      await refreshSession().catch(() => { user = null; });
      if (!user) return loginPage();
    }
    root.replaceChildren(title(route[2]), el('div', {class: 'panel stack'}, el('p', {class: 'form-error'}, failure.message),
      button('Qayta urinish', async () => { await leaveCurrent(); await render(route[0]); })));
  }
}

async function navigate(destination, {replace = false, historyEvent = false} = {}) {
  if (transitioning) return;
  const url = new URL(destination, location.href);
  if (url.origin !== location.origin) return;
  transitioning = true;
  try {
    await leaveCurrent();
    if (!historyEvent) {
      if (replace) history.replaceState(null, '', url.pathname + url.search);
      else if (location.pathname !== url.pathname || location.search !== url.search) history.pushState(null, '', url.pathname + url.search);
    }
  } finally { transitioning = false; }
  window.scrollTo(0, 0);
  await render(url.pathname);
}

document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const anchor = event.target.closest?.('a[href]');
  if (!anchor || anchor.hasAttribute('download') || anchor.target || anchor.getAttribute('href').startsWith('#')) return;
  const url = new URL(anchor.href);
  if (url.origin !== location.origin || ![...studentItems, ...adminItems].some((entry) => entry[0] === url.pathname)) return;
  event.preventDefault();
  if (url.pathname === currentPath && !url.search) {
    document.querySelector('.layout')?.classList.remove('menu-open');
    return;
  }
  void navigate(url.href);
});
window.addEventListener('popstate', () => void navigate(location.href, {historyEvent: true}));

document.addEventListener('invalid', (event) => {
  const field = event.target;
  if (!field.validity || field.validity.customError) return;
  const validity = field.validity;
  const message = validity.valueMissing ? 'Bu maydonni to‘ldiring.'
    : validity.tooShort ? `Kamida ${field.minLength} ta belgi kiriting.`
      : 'Maydondagi qiymatni tekshiring.';
  field.dataset.ilovaXabari = '1';
  field.setCustomValidity(message);
}, true);

function resetFieldValidity(event) {
  if (event.target.dataset?.ilovaXabari !== '1') return;
  delete event.target.dataset.ilovaXabari;
  event.target.setCustomValidity('');
}
document.addEventListener('input', resetFieldValidity);
document.addEventListener('change', resetFieldValidity);

try { await refreshSession(); }
catch (failure) { notice(failure.message, 'error'); }
await render(location.pathname);

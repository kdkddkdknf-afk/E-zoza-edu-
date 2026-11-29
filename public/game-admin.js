import { gameExamples, gameGuide } from './game-guides.js?v=3';

const pageSize = 12;
const ranks = ['Domen', 'Podsholik', 'Tip yoki bo‘lim', 'Sinf', 'Turkum', 'Oila', 'Urug‘', 'Tur'];
const genes = ['AA', 'Aa', 'aa'];
const letters = { DNK: 'ATGC', RNK: 'AUGC', iRNK: 'ATGC' };
const spots = [[46, 36], [76, 25], [65, 58], [29, 65], [22, 26], [55, 72], [42, 58], [76, 75], [64, 33], [35, 79], [51, 24], [28, 45]];
const bodySpots = [[52, 44], [39, 51], [61, 51], [50, 10], [61, 38], [38, 38], [44, 27], [49, 62], [41, 58], [59, 58], [50, 72], [57, 16]];
const textField = (key, label, placeholder, max = 160, required = true) => ({ key, label, placeholder, max, required });
const numberField = (key, label, min, max, fallback) => ({ key, label, min, max, fallback, type: 'number' });
const choiceField = (key, label, choices, fallback) => ({ key, label, fallback, choices: choices.map((choice) => Array.isArray(choice) ? choice : [choice, choice]) });
const coordinates = [numberField('x', 'Eniga joy (%)', 10, 90, 46), numberField('y', 'Bo‘yiga joy (%)', 8, 92, 36)];

const entryFields = {
  hujayra: [textField('label', 'Element nomi', 'Yadro'), textField('hint', 'Chizmadagi joyi va vazifasi', 'Markazga yaqin. Irsiy axborot saqlanadi.', 300), ...coordinates],
  anatomiya: [textField('label', 'Element nomi', 'Yurak'), textField('hint', 'Chizmadagi joyi va vazifasi', 'Ko‘krak qafasida joylashgan. Qonni haydaydi.', 300), ...coordinates],
  zanjir: [choiceField('mode', 'Nuklein kislota', [['DNK', 'DNK'], ['RNK', 'RNK'], ['iRNK', 'DNK qolipi → iRNK']]), choiceField('base', 'Boshlang‘ich asos', ['A', 'T', 'U', 'G', 'C']),
    textField('hint', 'Topshiriq matni (ixtiyoriy)', 'Bo‘sh qolsa, o‘yin savol tuzadi.', 300, false)],
  piramida: [textField('label', 'Taksonning ilmiy nomi', 'Mammalia'), choiceField('rank', 'Sistematik pog‘ona', ranks.map((label, position) => [position, label]))],
  tarmoq: [textField('source', 'Oziqa yoki organik qoldiq', 'Bug‘doy doni'), textField('target', 'Iste’molchi yoki parchalovchi', 'Dala sichqoni'),
    textField('hint', 'Aloqani aniqlovchi ishora', 'Don yeydigan mayda dala kemiruvchisi.', 300)],
  panjara: [textField('label', 'Irsiy belgi', 'No‘xat doni shakli'), textField('dominant', 'AA ko‘rinishi', 'Yumaloq'), textField('recessive', 'aa ko‘rinishi', 'Burishgan'),
    textField('intermediate', 'Aa oraliq ko‘rinishi (ixtiyoriy)', 'To‘liq dominantlikda bo‘sh qoldiring.', 160, false),
    choiceField('first', 'Birinchi ota-ona', genes, 'Aa'), choiceField('second', 'Ikkinchi ota-ona', genes, 'Aa')],
  mikroskop: [textField('label', 'Preparat nomi', 'Piyoz epidermisi'), textField('hint', 'Tiniq tasvirda beriladigan tavsif', 'G‘ishtsimon o‘simlik hujayralari.', 300),
    choiceField('theme', 'Tasvir turi', [['brick', 'Katakli'], ['oval', 'Dumaloq'], ['fiber', 'Tolali'], ['green', 'Yashil hujayralar'], ['dots', 'Donachali']]),
    choiceField('eyepiece', 'Okulyar', [5, 10, 15, 20].map((power) => [power, `${power}×`]), 10),
    choiceField('objective', 'Obyektiv', [4, 10, 40].map((power) => [power, `${power}×`]), 10), numberField('focus', 'Tiniq fokus holati', 10, 90, 53)],
  krossvord: [textField('word', 'Lotin harflaridagi so‘z', 'FOTOSINTEZ', 16), textField('clue', 'Atama ta’rifi', 'Yorug‘lik yordamida organik modda hosil qilish.', 300)],
  refleks: [textField('prompt', 'Biologik gap', 'Nefron buyrakning tuzilish birligidir.', 300),
    choiceField('truth', 'Gapning javobi', [[true, 'To‘g‘ri'], [false, 'Noto‘g‘ri']])],
  vaqt: [textField('label', 'Voqea nomi', 'Dastlabki dinozavrlar'), textField('date', 'Ko‘rsatiladigan davr', 'taxminan 230 mln yil avval'),
    numberField('years', 'Necha yil avval', 0, 4500000000)],
};

const templatePositions = [1, 7, 25, 55, 85];
const levelSettings = {
  hujayra: { key: 'model', label: 'Hujayra sxemasi', options: [['plant', 'O‘simlik'], ['animal', 'Hayvon']] },
  piramida: { key: 'direction', label: 'Pog‘onalar yo‘nalishi', options: [['broad', 'Keng guruhdan turga'], ['narrow', 'Turdan keng guruhga']] },
  tarmoq: { key: 'chain', label: 'Topshiriq turi', options: [[false, 'Alohida oziq aloqalari'], [true, 'Ketma-ket oziq zanjiri']] },
};

export function gameTemplates(game) {
  const choices = game.levels.filter((level) => level.builtIn && level.entries.length);
  const selected = templatePositions.map((position) => choices.find((level) => level.position === position)).filter(Boolean);
  for (const level of choices) {
    if (selected.length >= templatePositions.length) break;
    if (!selected.includes(level)) selected.push(level);
  }
  return [...selected, gameExamples[game.mechanic]];
}

const gamePath = (game) => `/api/admin/games/${encodeURIComponent(game.id)}`;
const levelsPath = (game) => `${gamePath(game)}/levels`;
const levelPath = (game, level) => `${levelsPath(game)}/${encodeURIComponent(level.id)}`;
const imagePath = (game, level) => `/api/games/${encodeURIComponent(game.id)}/levels/${encodeURIComponent(level.id)}/image`;
const formatSearch = (value) => value.normalize('NFKC').toLocaleLowerCase('uz').replace(/[‘’ʻʼ']/gu, '').trim();

function button(el, label, onClick, options = {}) {
  return el('button', { type: 'button', class: 'button button-secondary', onClick, ...options }, label);
}

function levelStats(el, level) {
  return el('p', { class: 'game-admin-stats' }, `${level.entries.length} ta element · ${level.seconds} soniya · ${level.points} asosiy ball · ${level.lives} imkoniyat`);
}

function templateContents(el, game, level) {
  const setting = levelSettings[game.mechanic];
  const choice = setting?.options.find(([value]) => value === (level[setting.key] ?? setting.options[0][0]));
  return el('div', { class: 'game-template-contents' },
    el('h2', {}, level.title), levelStats(el, level), level.intro ? el('p', {}, level.intro) : null,
    el('p', {}, level.rules), choice ? el('p', { class: 'muted' }, choice[1]) : null,
    el('ol', { class: 'game-template-entries' }, level.entries.map((entry, index) =>
      el('li', {}, el('h3', {}, `${index + 1}-element`), el('dl', {}, entryFields[game.mechanic].map(({ key, label, choices }) => {
        const value = choices?.find(([option]) => option === entry[key])?.[1] ?? entry[key];
        if (value == null || value === '') return null;
        return el('div', {}, el('dt', {}, label), el('dd', {}, String(value)));
      }))))));
}

function initialEntry(mechanic, entries) {
  if (mechanic === 'hujayra' || mechanic === 'anatomiya') {
    const used = new Set(entries.map(({ x, y }) => `${x}:${y}`));
    const [x, y] = (mechanic === 'hujayra' ? spots : bodySpots).find(([x, y]) => !used.has(`${x}:${y}`)) ?? spots[0];
    return { x, y };
  }
  if (mechanic === 'piramida') return { rank: ranks.findIndex((_, rank) => entries.every((entry) => entry.rank !== rank)) };
  return {};
}

function editorEntry(el, fields, initial, actions) {
  const controls = {};
  const legend = el('legend');
  const group = el('fieldset', { class: 'game-editor-entry' }, legend);
  const parse = {};
  for (const { key, label, placeholder, required, max, min, fallback, type, choices } of fields) {
    let control;
    if (choices) {
      control = el('select', { name: key, value: String(initial[key] ?? fallback ?? choices[0][0]) },
        choices.map(([value, caption]) => el('option', { value: String(value) }, String(caption))));
      parse[key] = () => choices.find(([value]) => String(value) === control.value)?.[0];
    } else if (type === 'number') {
      control = el('input', { type, name: key, min, max, required: true, value: initial[key] ?? fallback ?? '' });
      parse[key] = () => Number(control.value);
    } else {
      control = el('input', { name: key, value: initial[key] ?? '', placeholder, required, maxlength: max });
      parse[key] = () => control.value;
    }
    controls[key] = control;
    group.append(el('label', {}, label, control));
  }
  if (controls.mode) {
    const updateBases = () => {
      const bases = letters[controls.mode.value];
      for (const option of controls.base.options) option.hidden = option.disabled = !bases.includes(option.value);
      if (!controls.base.value || !bases.includes(controls.base.value)) controls.base.value = 'A';
    };
    controls.mode.addEventListener('change', updateBases);
    updateBases();
  }
  const up = button(el, 'Yuqoriga', actions.up);
  const down = button(el, 'Pastga', actions.down);
  group.append(el('div', { class: 'game-admin-row-actions' }, up, down, button(el, 'Elementni olib tashlash', actions.remove)));
  return { group, legend, up, down, read: () => Object.fromEntries(Object.entries(parse).map(([key, value]) => [key, value()])) };
}

function imageBase64(file) {
  if (file.size > 512000) throw new Error('Rasm hajmi 500 KB dan oshmasin.');
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(new Error('Rasmni o‘qib bo‘lmadi.'));
    reader.readAsDataURL(file);
  });
}

export async function adminGamesView(ctx) {
  const { root, el, api, notice } = ctx;
  const catalog = await api('/api/admin/games?summary=1');
  const startWithTemplates = new URLSearchParams(globalThis.location?.search ?? '').get('andozalar') === '1';
  if (!root.isConnected) return;
  let view = 0;

  function show(...content) {
    root.replaceChildren(...content.filter(Boolean));
    window.scrollTo(0, 0);
    return ++view;
  }

  function header(heading, description, backLabel, back, action) {
    return el('header', { class: 'page-heading games-heading' },
      back ? button(el, backLabel, back) : null, el('h1', {}, heading), el('p', {}, description), action);
  }

  function home() {
    show(header(startWithTemplates ? 'O‘yin shablonlari' : 'O‘yinlarni boshqarish', startWithTemplates
      ? 'Shablon kerak bo‘lgan o‘yinni tanlang.' : 'O‘yin tanlang, tayyor bosqichlarni ko‘ring yoki yangi bosqich qo‘shing.'),
      el('section', { class: 'games-list' }, catalog.map((game) =>
        el('article', { class: 'game-card panel', 'data-mechanic': game.mechanic },
          el('span', { class: 'game-mark', 'aria-hidden': 'true' }, game.mark),
          el('div', { class: 'game-card-body' }, el('h2', {}, game.title), el('p', {}, `${game.levelCount} ta bosqich · ${game.readyCount} tasi tayyor`)),
          button(el, startWithTemplates ? 'Shablonlarni ko‘rish' : 'Bosqichlar va qo‘llanma', () => openGame(game, { pickTemplate: startWithTemplates }))))));
  }

  async function openGame(summary, options = {}) {
    const busy = show(header(summary.title, summary.description, 'Barcha o‘yinlar', home), el('p', { role: 'status' }, 'Bosqichlar yuklanmoqda…'));
    try {
      const game = await api(gamePath(summary));
      if (root.isConnected && busy === view) {
        const record = catalog.find(({ id }) => id === game.id);
        Object.assign(record, { levelCount: game.levels.length, readyCount: game.levels.filter(({ builtIn }) => builtIn).length });
        if (options.pickTemplate) chooser(game);
        else details(game, options);
      }
    } catch (failure) {
      if (root.isConnected && busy === view) show(header(summary.title, summary.description, 'Barcha o‘yinlar', home),
        el('div', { class: 'panel' }, el('p', { role: 'alert' }, failure.message), button(el, 'Qayta urinish', () => openGame(summary, options))));
    }
  }

  function details(game, { focusId, customOnly = false } = {}) {
    let page = 0;
    const search = el('input', { type: 'search', placeholder: 'Masalan, 12 yoki bosqich nomi' });
    const category = el('select', { value: customOnly ? '2' : '0' }, ['Barcha bosqichlar', 'Tayyor bosqichlar', 'O‘qituvchi qo‘shgan bosqichlar'].map((label, value) =>
      el('option', { value: String(value) }, label)));
    const list = el('div', { class: 'game-levels' });
    const pagination = el('nav', { class: 'game-admin-pagination', 'aria-label': 'Bosqichlar sahifalari' });
    const results = el('p', { class: 'game-admin-stats', role: 'status' });
    const refilter = () => { page = 0; renderLevels(); };
    search.addEventListener('input', refilter);
    category.addEventListener('change', refilter);

    function renderLevels() {
      const terms = formatSearch(search.value);
      const levels = game.levels.filter((level) => {
        const group = category.value;
        return (group === '0' || level.builtIn === (group === '1')) &&
          (/^\d+$/u.test(terms) ? level.position === Number(terms) : formatSearch(`${level.position}-bosqich ${level.title} ${level.intro}`).includes(terms));
      });
      const pages = Math.max(1, Math.ceil(levels.length / pageSize));
      results.textContent = `${levels.length} ta bosqich`;
      list.replaceChildren(...levels.slice(page * pageSize, (page + 1) * pageSize).map((level) => el('article', { class: 'game-level panel' },
        el('h3', {}, `${level.position}-bosqich. ${level.title}`), levelStats(el, level), level.intro ? el('p', {}, level.intro) : null,
        el('div', { class: 'game-admin-level-actions' },
          button(el, 'Tahrirlash', () => editor(game, { level })),
          button(el, 'Nusxa olish', () => editor(game, { source: level, duplicate: true }))))));
      if (!levels.length) list.append(el('p', { class: 'panel' }, 'Qidiruvga mos bosqich topilmadi.'));
      pagination.hidden = pages === 1;
      pagination.replaceChildren(
        button(el, 'Oldingi', () => { page -= 1; renderLevels(); }, { disabled: page === 0 }),
        el('span', { role: 'status' }, `${page + 1} / ${pages}`),
        button(el, 'Keyingi', () => { page += 1; renderLevels(); }, { disabled: page === pages - 1 }));
    }
    show(header(game.title, game.description, 'Barcha o‘yinlar', home,
      button(el, 'Bosqich qo‘shish', () => chooser(game), { class: 'button button-primary' })),
    gameGuide(ctx, game.mechanic, { admin: true, onExample: (source) => editor(game, { source }) }),
    el('section', { class: 'game-sequence' }, el('h2', {}, 'Bosqichlar'),
      el('div', { class: 'game-admin-filters' }, el('label', {}, 'Bosqich qidirish', search), el('label', {}, 'Bosqich turi', category)),
      results, list, pagination));
    if (focusId) {
      const levels = customOnly ? game.levels.filter(({ builtIn }) => !builtIn) : game.levels;
      page = Math.max(0, Math.floor(levels.findIndex(({ id }) => id === focusId) / pageSize));
    }
    renderLevels();
  }

  function chooser(game) {
    const templates = gameTemplates(game);
    const preview = el('section', { class: 'game-template-preview panel', id: 'game-template-preview' });
    const choiceButtons = templates.map((template, index) => button(el, template.title, () => select(index),
      { class: 'button game-template-choice', 'aria-controls': 'game-template-preview' }));
    function select(index) {
      choiceButtons.forEach((choice, position) => choice.setAttribute('aria-pressed', String(position === index)));
      const source = templates[index];
      preview.replaceChildren(templateContents(el, game, source),
        button(el, 'Shablonni ishlatish', () => editor(game, { source }), { class: 'button button-primary' }));
    }
    show(header('Bosqich qo‘shish', game.title, 'Bosqichlarga qaytish', () => details(game),
      button(el, 'Bo‘sh shakldan boshlash', () => editor(game))),
    el('section', { class: 'game-template-picker' },
      el('div', { class: 'game-template-options panel' }, el('h2', {}, 'Tayyor shablonlar'),
        el('p', {}, 'Mavzu tanlang va tayyor elementlarni ko‘rib chiqing.'), choiceButtons), preview));
    select(0);
  }

  function editor(game, { level, source, duplicate = false } = {}) {
    const initial = level ?? source;
    const copyTitle = source?.id ? `${source.title.slice(0, 91)} · nusxa` : initial?.title ?? '';
    const title = el('input', { name: 'title', value: copyTitle, placeholder: 'Masalan, Sitoplazma va organoidlar', required: true, maxlength: 100 });
    const rules = el('textarea', { name: 'rules', value: initial?.rules ?? game.description, required: true, maxlength: 800, rows: 3 });
    const intro = el('textarea', { name: 'intro', value: initial?.intro ?? '', placeholder: 'O‘quvchi nimani mashq qiladi?', maxlength: 800, rows: 2 });
    const seconds = el('input', { name: 'seconds', type: 'number', min: 10, max: 1800, required: true, value: initial?.seconds ?? 120 });
    const points = el('input', { name: 'points', type: 'number', min: 1, max: 100, required: true, value: initial?.points ?? 10 });
    const lives = el('input', { name: 'lives', type: 'number', min: 1, max: 20, required: true, value: initial?.lives ?? 4 });
    const image = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp' });
    const removeImage = el('input', { type: 'checkbox' });
    const rows = [];
    const setting = levelSettings[game.mechanic];
    const settingInput = setting ? el('select', { value: String(initial?.[setting.key] ?? setting.options[0][0]) },
      setting.options.map(([value, label]) => el('option', { value: String(value) }, label))) : null;
    const chainLength = game.mechanic === 'tarmoq' ? el('input', { type: 'number', min: 2, max: 12,
      value: initial?.chainLength ?? '', placeholder: 'Bo‘sh qolsa, barcha elementlar' }) : null;
    const limit = ({ zanjir: 18, piramida: 8, krossvord: 9 })[game.mechanic] ?? 12;
    const list = el('div', { class: 'game-editor-elements' });
    const count = el('p', { class: 'game-admin-stats', role: 'status' });
    const feedback = el('p', { class: 'game-status', role: 'alert' });
    const preview = el('div', { class: 'game-admin-preview', hidden: true });
    const add = button(el, 'Element qo‘shish', () => {
      addEntry(initialEntry(game.mechanic, collectEntries()));
      markDraft();
    });
    const check = button(el, 'O‘yin ko‘rinishini tekshirish', checkPreview);
    const save = el('button', { type: 'submit', class: 'button button-primary' }, 'Bosqichni saqlash');
    let dirty = false;
    let pending = false;
    let draftVersion = 0;

    function markDraft() { dirty = true; draftVersion += 1; preview.hidden = true; }
    function back() {
      if (pending || (dirty && !window.confirm('Saqlanmagan o‘zgarishlar bor. Bosqichlar ro‘yxatiga qaytasizmi?'))) return;
      details(game);
    }
    function collectEntries() { return rows.map((row) => row.read()); }
    function updateRows() {
      rows.forEach((row, index) => {
        row.legend.textContent = game.mechanic === 'krossvord' ? `${index + 1}-so‘z · ${index ? 'Bo‘yiga' : 'Eniga'}` : `${index + 1}-element`;
        row.up.disabled = index === 0;
        row.down.disabled = index === rows.length - 1;
      });
      list.replaceChildren(...rows.map(({ group }) => group));
      add.disabled = rows.length >= limit;
      count.textContent = `${rows.length} / ${limit} ta element`;
    }
    function addEntry(item) {
      if (rows.length >= limit) return;
      const move = (offset) => {
        const from = rows.indexOf(row);
        const to = from + offset;
        if (to < 0 || to >= rows.length) return;
        [rows[from], rows[to]] = [rows[to], rows[from]];
        updateRows();
        markDraft();
      };
      const row = editorEntry(el, entryFields[game.mechanic], item, {
        up: () => move(-1), down: () => move(1),
        remove: () => { rows.splice(rows.indexOf(row), 1); updateRows(); markDraft(); },
      });
      rows.push(row);
      updateRows();
    }
    const initialRows = initial?.entries ?? (game.mechanic === 'krossvord' ? [{}, {}] : [initialEntry(game.mechanic, [])]);
    initialRows.forEach(addEntry);
    if (!initialRows.length) updateRows();

    function payload() {
      const entries = collectEntries();
      const value = { title: title.value, rules: rules.value, intro: intro.value, seconds: Number(seconds.value), points: Number(points.value), lives: Number(lives.value), entries };
      if (setting) value[setting.key] = setting.options.find(([option]) => String(option) === settingInput.value)?.[0];
      if (value.chain) value.chainLength = chainLength.value === '' ? null : Number(chainLength.value);
      return value;
    }

    async function checkPreview() {
      if (pending || !form.reportValidity?.()) return;
      feedback.textContent = '';
      check.disabled = true;
      const startingVersion = draftVersion;
      try {
        const result = await api(`${gamePath(game)}/preview`, { method: 'POST', body: payload() });
        if (editorView !== view || startingVersion !== draftVersion) return;
        preview.hidden = false;
        preview.replaceChildren(el('h3', {}, 'O‘yindagi topshiriqlar namunasi'),
          el('p', {}, `${result.roundCount} ta topshiriq · ${result.seconds} soniya · ${result.lives} imkoniyat`),
          el('dl', {}, result.examples.map(({ prompt, answer }) => el('div', {}, el('dt', {}, prompt), el('dd', {}, `Javob — ${answer}`)))));
      } catch (failure) {
        if (startingVersion === draftVersion) feedback.textContent = failure.message;
      } finally { check.disabled = false; }
    }

    async function submit(event) {
      event.preventDefault();
      if (pending) return;
      pending = true;
      save.disabled = true;
      feedback.textContent = '';
      try {
        const body = payload();
        if (source?.hasImage) body.copyFrom = source.id;
        if (image.files?.[0]) body.image = await imageBase64(image.files[0]);
        else if (removeImage.checked) body.image = null;
        const saved = await api(level ? levelPath(game, level) : levelsPath(game), { method: level ? 'PUT' : 'POST', body });
        if (!root.isConnected || editorView !== view) return;
        notice('Bosqich saqlandi.');
        await openGame(game, { focusId: saved.id, customOnly: !saved.builtIn });
      } catch (failure) { feedback.textContent = failure.message; }
      finally { pending = false; save.disabled = false; }
    }

    async function remove() {
      if (pending) return;
      const message = level.builtIn ? 'Bosqichning asl sozlamalarini tiklaysizmi?' : 'Bu bosqichni o‘chirasizmi?';
      if (!window.confirm(message)) return;
      pending = true;
      save.disabled = true;
      try {
        const result = await api(levelPath(game, level), { method: 'DELETE' });
        if (!root.isConnected || editorView !== view) return;
        notice(result.message);
        await openGame(game);
      } catch (failure) { feedback.textContent = failure.message; }
      finally { pending = false; save.disabled = false; }
    }

    const showImage = initial?.id && initial.hasImage;
    const form = el('form', { class: 'game-editor panel', onSubmit: submit, onInput: markDraft, onChange: markDraft },
      el('div', { class: 'game-editor-fields' }, el('label', {}, 'Bosqich nomi', title), el('label', {}, 'Vaqt (soniya)', seconds),
        el('label', {}, 'Asosiy ball', points), el('label', {}, 'Xato imkoniyatlari', lives)),
      el('label', {}, 'Topshiriq haqida', intro), el('label', {}, 'Qoidalar', rules), setting ? el('label', {}, setting.label, settingInput) : null,
      chainLength ? el('label', {}, 'Zanjir boshidagi ketma-ket aloqalar soni (ixtiyoriy)', chainLength) : null,
      el('section', { class: 'game-admin-entries' }, el('h2', {}, 'Topshiriq elementlari'), count,
        el('p', {}, 'Ro‘yxat bo‘sh qolsa, o‘yin topshiriqlarni avtomatik tuzadi.'), list, add),
      el('details', { class: 'game-admin-image' }, el('summary', {}, 'Bosqich rasmi (ixtiyoriy)'),
        showImage ? el('img', { class: 'game-image', src: imagePath(game, initial), alt: 'Bosqich rasmi' }) : null,
        el('label', {}, 'PNG, JPEG yoki WebP · 500 KB gacha', image),
        showImage ? el('label', { class: 'game-admin-check' }, removeImage, 'Rasmni olib tashlash') : null),
      feedback, preview,
      el('div', { class: 'game-editor-toolbar' }, save, check,
        level && (!level.builtIn || level.customized) ? button(el, level.builtIn ? 'Asl sozlamalarni tiklash' : 'Bosqichni o‘chirish', remove) : null));
    const editorTitle = level ? 'Bosqichni tahrirlash' : duplicate ? 'Bosqich nusxasi' : 'Yangi bosqich';
    const editorView = show(header(editorTitle, game.title, 'Bosqichlarga qaytish', back),
      source && !duplicate ? el('p', { class: 'game-admin-draft' }, 'Shablondagi ma’lumotlar formaga joylandi. Kerakli joylarini tahrirlab saqlang.') : null,
      form, gameGuide(ctx, game.mechanic, { admin: true }));
  }

  home();
}

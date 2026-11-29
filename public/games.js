import { gameGuide } from './game-guides.js?v=3';

const levelPath = (game, level) => `/api/games/${encodeURIComponent(game.id)}/levels/${encodeURIComponent(level.id)}`;
const practicePath = (game) => `/api/games/${encodeURIComponent(game.id)}/practice/start`;
const runPath = (run, action) => `/api/games/runs/${encodeURIComponent(run.id)}/${action}`;

function button(el, label, onClick, properties = {}) {
  return el('button', { type: 'button', class: 'button button-secondary', onClick, ...properties }, label);
}

function choiceList(el, options, submit, used = []) {
  return el('div', { class: 'game-choice-list' }, options.map((option) => button(el, option.label, () => submit(option.id), {
    class: 'game-choice', disabled: used.includes(option.id),
  })));
}

const markerOffsets = [[0, 0], [-14, 0], [14, 0], [0, -16], [0, 16], [-14, -16], [14, -16], [-14, 16],
  [14, 16], [-28, 0], [28, 0], [0, -30], [0, 30], [-28, 14], [28, -14]];

function spreadMarkers(options, ratio) {
  const positions = [];
  for (const option of options) {
    const original = [option.x, option.y];
    const available = markerOffsets.map(([dx, dy]) => [option.x + dx, option.y + dy]).find(([x, y]) =>
      x >= 6 && x <= 94 && y >= 6 && y <= 94 && positions.every(([a, b]) => Math.hypot(x - a, (y - b) * ratio) >= 12));
    positions.push(available ?? original);
  }
  return positions;
}

function diagram(el, run, submit) {
  const { round, mechanic, history } = run;
  const animal = mechanic === 'hujayra' && run.model === 'animal';
  const used = new Set(history.filter(({ correct }) => correct).map(({ choice }) => choice));
  const ratio = mechanic === 'hujayra' ? 2 / 3 : 1.27;
  const positions = spreadMarkers(round.options, ratio);
  const pins = round.options.map((option, index) => {
    const [x, y] = positions[index];
    const dx = x - option.x;
    const dy = (y - option.y) * ratio;
    const origin = { left: `${option.x}%`, top: `${option.y}%` };
    return [
      dx || dy ? el('span', { class: 'game-pin-origin', 'aria-hidden': 'true', style: origin }) : null,
      dx || dy ? el('span', { class: 'game-pin-leader', 'aria-hidden': 'true', style: {
        ...origin, width: `${Math.hypot(dx, dy)}%`, transform: `rotate(${Math.atan2(dy, dx)}rad)`,
      } }) : null,
      button(el, option.number, () => submit(option.id), { class: `game-pin x${x} y${y}`,
        'aria-label': `${option.number}. ${option.label}`, title: option.label, disabled: used.has(option.id) }),
    ];
  });
  return [
    el('div', { class: `game-schematic ${mechanic === 'hujayra' ? 'game-cell-diagram' : 'game-human-diagram'}${animal ? ' game-animal-diagram' : ''}`,
      'aria-label': animal ? 'Hayvon hujayrasi chizmasi' : mechanic === 'hujayra' ? 'O‘simlik hujayrasi chizmasi' : 'Inson tanasi chizmasi' },
      el('div', { class: 'game-outline', 'aria-hidden': 'true' }, [1, 2, 3, 4, 5].map((part) => el('span', { class: `game-outline-part-${part}` }))), pins),
    el('ol', { class: 'game-marker-key', 'aria-label': 'Chizma belgilari' }, round.options.map((option) => el('li', {},
      button(el, `${option.number}. ${option.label}`, () => submit(option.id), { class: 'game-choice', disabled: used.has(option.id) })))),
  ];
}

function dna(el, run, submit) {
  const previous = new Map(run.history.map(({ index, label }) => [index, label]));
  const tiles = run.tiles ?? [...run.history, run.round];
  return el('div', { class: 'game-dna' },
    el('div', { class: 'game-dna-columns', 'aria-label': 'Komplementar juftlar' },
      tiles.map(({ base, mode }, index) => el('div', { class: 'game-tile', 'aria-current': index === run.index ? 'step' : undefined },
        el('small', {}, mode === 'iRNK' ? 'DNK → iRNK' : mode), el('span', { class: 'game-dna-base' }, base),
        el('span', { 'aria-hidden': 'true' }, '≋'), el('span', { class: 'game-dna-base' }, previous.get(index) ?? (index === run.index ? '?' : '·'))))),
    choiceList(el, run.round.options, submit));
}

function pyramid(el, run, submit) {
  const used = run.history.map(({ choice }) => choice);
  return [
    el('p', { class: 'muted' }, run.direction === 'narrow' ? 'Turdan kengroq guruhlarga qarab joylashtiring.' : 'Keng guruhlardan tur darajasiga qarab joylashtiring.'),
    el('ol', { class: 'game-pyramid', 'aria-label': 'Sistematik pog‘onalar' }, Array.from({ length: run.total }, (_, index) =>
      el('li', { class: `game-pyramid-tier tier-${index + 1}`, 'aria-current': index === run.index ? 'step' : undefined },
        run.history[index]?.label ?? (index === run.index ? run.round.prompt : '—')))),
    choiceList(el, run.round.options, submit, used),
  ];
}

function timeline(el, run, submit) {
  return [
    el('ol', { class: 'game-timeline', 'aria-label': 'Vaqt chizig‘i' }, Array.from({ length: run.total }, (_, index) => {
      const item = run.history[index];
      return el('li', { class: 'game-timeline-node', 'aria-current': index === run.index ? 'step' : undefined },
        el('strong', {}, item?.label ?? `${index + 1}-voqea`), item?.explanation ? el('small', {}, item.explanation) : null);
    })),
    choiceList(el, run.round.options, submit, run.history.map(({ choice }) => choice)),
  ];
}

function web(el, run, submit) {
  const links = run.history.filter(({ source }) => source);
  return el('div', { class: 'game-web' },
    run.chain ? el('p', { class: 'muted' }, run.index < (run.chainLength ?? run.total)
      ? 'Oziq zanjirini manbadan iste’molchiga qarab davom ettiring.' : 'Zanjir tayyor. Qolgan oziq aloqalarini toping.') : null,
    links.length ? el('ul', { class: 'game-links', 'aria-label': 'Bog‘langan oziq aloqalari' }, links.map(({ source, label }) => el('li', {}, `${source} → ${label}`))) : null,
    el('div', { class: 'game-web-source' }, el('small', {}, 'Oziqa manbai'), el('strong', {}, run.round.source)),
    el('div', { class: 'game-web-targets' }, run.round.options.map((option) => button(el, option.label, () => submit(option.id), { class: 'game-choice' }))));
}

function punnett(el, run, submit) {
  const { round, history } = run;
  const cells = history.filter(({ group }) => group === round.group).map(({ label }) => label);
  return [
    el('p', {}, el('strong', {}, round.label), round.intermediate
      ? ` · AA ${round.dominant} · Aa ${round.intermediate} · aa ${round.recessive}`
      : ` · Dominant ${round.dominant} · Retsessiv ${round.recessive}`),
    el('table', { class: 'game-punnett' }, el('caption', {}, `Chatishtirish ${round.first.join('')} × ${round.second.join('')}`),
      el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Gameta'), round.second.map((allele) => el('th', { scope: 'col' }, allele)))),
      el('tbody', {}, round.first.map((allele, i) => el('tr', {}, el('th', { scope: 'row' }, allele), [i * 2, i * 2 + 1].map((index) =>
        el('td', { class: 'game-genotype', 'aria-current': index === round.cellIndex ? 'true' : undefined }, cells[index] ?? '?')))))),
    choiceList(el, round.options, submit),
  ];
}

function microscope(el, run, submit) {
  const { round } = run;
  const objective = el('select', {}, [4, 10, 40].map((value) => el('option', { value }, `${value}×`)));
  const focus = el('input', { type: 'range', min: 0, max: 100, value: 50 });
  const choice = el('select', { required: true, value: '' }, el('option', { value: '' }, 'Preparatni tanlang'), round.options.map(({ id, label }) => el('option', { value: id }, label)));
  const micrograph = el('div', { class: 'game-micrograph', 'data-theme': round.theme, 'aria-hidden': 'true' }, el('div'), el('div'), el('div'));
  const hint = el('p', { class: 'game-microhint', 'aria-live': 'polite' });
  const magnification = el('output');
  const refresh = () => {
    const distance = Math.abs(Number(focus.value) - round.focus);
    const correctLens = Number(objective.value) === round.objective;
    const clarity = correctLens && distance <= 7 ? 'high' : correctLens && distance <= 22 ? 'medium' : 'low';
    micrograph.dataset.clarity = clarity;
    hint.textContent = clarity === 'high' ? round.prompt : clarity === 'medium' ? 'Tasvir tiniqlashmoqda.' : 'Tasvir xira.';
    magnification.textContent = `${Number(objective.value) * round.eyepiece}×`;
  };
  objective.addEventListener('change', refresh);
  focus.addEventListener('input', refresh);
  refresh();
  return el('form', { class: 'game-scope', onSubmit: (event) => {
    event.preventDefault();
    void submit({ objective: Number(objective.value), focus: Number(focus.value), choice: choice.value });
  } },
  el('div', {}, micrograph, hint),
  el('div', { class: 'game-microcontrols' },
    el('p', {}, `Okulyar ${round.eyepiece}×. Kerakli kattalashtirish ${round.eyepiece * round.objective}×.`),
    el('label', {}, 'Obyektiv', objective), el('label', {}, 'Fokus', focus), el('p', {}, 'Joriy kattalashtirish ', magnification),
    el('label', {}, 'Preparat', choice), el('button', { type: 'submit', class: 'button button-primary' }, 'Tekshirish')));
}

function crossword(el, run, submit) {
  const { board } = run.round;
  const cells = new Map();
  for (const square of board.cells) {
    const input = el('input', { required: true, type: 'text', maxlength: 1, pattern: '[A-Z]', autocomplete: 'off', spellcheck: 'false',
      'data-game-cell': square.id, 'aria-label': `${square.row + 1}-qator, ${square.col + 1}-ustun` });
    cells.set(square.id, { position: square, input });
    input.addEventListener('input', () => {
      input.value = input.value.toUpperCase().replace(/[^A-Z]/gu, '');
      input.removeAttribute('aria-invalid');
    });
    input.addEventListener('keydown', (event) => {
      const offsets = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
      const delta = offsets[event.key];
      if (!delta) return;
      const next = cells.get(`${square.row + delta[0]}-${square.col + delta[1]}`)?.input;
      if (next) { event.preventDefault(); next.focus(); next.select(); }
    });
  }
  const squares = Array.from({ length: board.height * board.width }, (_, index) => {
    const square = cells.get(`${Math.floor(index / board.width)}-${index % board.width}`);
    if (!square) return el('span', { class: 'game-gap', 'aria-hidden': 'true' });
    return el('div', { class: 'game-square' }, square.position.markers.length ? el('small', { class: 'game-square-label', 'aria-hidden': 'true' }, square.position.markers.join('/')) : null, square.input);
  });
  return el('form', { class: 'game-crossword-form', onSubmit: (event) => {
    event.preventDefault();
    void submit(board.cells.map(({ id }) => cells.get(id).input.value).join(''));
  } },
  el('div', { class: 'game-crossword-scroll' }, el('div', { class: `game-crossword width-${board.width}`, 'aria-label': 'Krossvord kataklari' }, squares)),
  el('ol', { class: 'game-crossword-clues' }, board.clues.map(({ direction, clue, length }) => el('li', {}, el('strong', {}, `${direction} · ${length} harf`), el('p', {}, clue)))),
  el('button', { type: 'submit', class: 'button button-primary' }, 'Krossvordni tekshirish'));
}

function reflex(el, run, submit) {
  return el('div', { class: 'game-reflex' },
    el('div', { class: 'game-reflex-meter' }, el('label', {}, `Kombo ×${run.combo}`, el('meter', { min: 0, max: run.total, value: run.combo }))),
    el('div', { class: 'game-reflex-buttons' }, run.round.options.map((option) => button(el, option.label, () => submit(option.id), { class: 'game-choice', 'data-answer': option.id }))));
}

const mechanics = {
  hujayra: diagram, anatomiya: diagram, zanjir: dna, piramida: pyramid, vaqt: timeline, tarmoq: web,
  panjara: punnett, mikroskop: microscope, krossvord: crossword, refleks: reflex,
};

export async function gamesView(ctx) {
  const { root, el, api, notice, onCleanup } = ctx;
  let catalog = await api('/api/games?summary=1');
  const pageSize = 10;
  let ticker;
  let active = true;
  let generation = 0;
  const clear = () => { window.clearInterval(ticker); generation += 1; };
  onCleanup?.(() => { active = false; clear(); });
  if (!root.isConnected) return;

  async function loadGame(game) {
    const detail = await api(`/api/games/${encodeURIComponent(game.id)}`);
    catalog = catalog.map((item) => item.id === detail.id ? { ...item, completedCount: detail.completedCount } : item);
    return detail;
  }

  async function openGame(game) {
    clear();
    const version = generation;
    try {
      const detail = await loadGame(game);
      if (active && generation === version) details(detail);
    } catch (failure) {
      if (active && generation === version) notice(failure.message, 'error');
    }
  }

  function home() {
    clear();
    root.replaceChildren(el('header', { class: 'page-heading games-heading' }, el('h1', {}, 'Biologiya o‘yinlari'), el('p', {}, 'O‘yinni tanlang, bosqichlarni o‘ting va reyting uchun ball to‘plang.')),
      el('section', { class: 'games-list' }, catalog.map((game) => el('article', { class: 'game-card panel', 'data-mechanic': game.mechanic },
        el('span', { class: 'game-mark', 'aria-hidden': 'true' }, game.mark),
        el('div', { class: 'game-card-body' }, el('h2', {}, game.title), el('p', {}, game.description),
          el('small', {}, `${game.completedCount}/${game.readyCount} tayyor bosqich yakunlandi`)),
        button(el, 'Bosqichlar va qo‘llanma', () => openGame(game))))));
  }

  function details(game) {
    clear();
    function playButton(level) {
      const caption = level.practice ? 'Mashqni boshlash' : level.locked ? 'Yopiq' : level.resumable ? 'Davom ettirish' : level.done ? 'Qayta o‘ynash' : 'Boshlash';
      const play = button(el, caption, async () => {
        play.disabled = true;
        const version = generation;
        try {
          const url = level.practice ? practicePath(game) : `${levelPath(game, level)}/start`;
          const run = await api(url, { method: 'POST' });
          if (active && generation === version) playGame(game, level, run);
        } catch (failure) { if (active && generation === version) notice(failure.message, 'error'); }
        finally { play.disabled = Boolean(level.locked); }
      }, { disabled: level.locked, class: 'button button-primary' });
      return play;
    }
    const renderLevel = (level) => el('article', { class: 'game-level panel' },
      el('h3', {}, `${level.position}-bosqich. ${level.title}`), el('p', {}, [level.difficulty, `${level.seconds} soniya`,
        `${level.points} asosiy ball`, `${level.lives} imkoniyat`].filter(Boolean).join(' · ')),
      level.intro ? el('p', {}, level.intro) : null,
      level.hasImage ? el('img', { class: 'game-image', src: `${levelPath(game, level)}/image`, alt: 'Bosqich rasmi', loading: 'lazy' }) : null,
      el('details', { class: 'game-rules' }, el('summary', {}, 'Bosqich qoidalari'), el('p', {}, level.rules)),
      level.locked && level.prerequisite ? el('p', { class: 'muted' }, `Avval ${level.prerequisite}-bosqichni yakunlang.`) : null, playButton(level));
    const ready = game.levels.filter(({ builtIn }) => builtIn);
    const custom = game.levels.filter(({ builtIn }) => !builtIn);
    const current = ready.findIndex((level) => !level.locked && !level.done);
    const pageCount = Math.ceil(ready.length / pageSize);
    let page = current < 0 ? 0 : Math.floor(current / pageSize);
    const grid = el('div', { class: 'game-levels' });
    const pageNotice = el('p', { class: 'muted game-page-status', role: 'status' });
    const previous = button(el, 'Oldingi', () => showPage(page - 1));
    const next = button(el, 'Keyingi', () => showPage(page + 1));
    const select = el('select', { onChange: (event) => showPage(Number(event.target.value)) },
      Array.from({ length: pageCount }, (_, index) => el('option', { value: index },
        `${index * pageSize + 1}–${Math.min((index + 1) * pageSize, ready.length)}`)));

    function showPage(index) {
      if (index < 0 || index >= pageCount) return;
      clear();
      page = index;
      select.value = String(index);
      previous.disabled = index === 0;
      next.disabled = index === pageCount - 1;
      const offset = index * pageSize;
      const visible = ready.slice(offset, offset + pageSize);
      grid.replaceChildren(...visible.map(renderLevel));
      pageNotice.textContent = `${ready.length} ta bosqichdan ${offset + 1}–${offset + visible.length} oralig‘i ko‘rsatilmoqda.`;
    }
    showPage(page);
    root.replaceChildren(...[el('header', { class: 'page-heading games-heading' }, button(el, 'Barcha o‘yinlar', home), el('h1', {}, game.title), el('p', {}, game.description)),
      gameGuide(ctx, game.mechanic),
      game.practice ? el('section', { class: 'panel game-practice' }, el('div', {}, el('h2', {}, game.practice.title), el('p', {}, game.practice.intro)), playButton(game.practice)) : null,
      el('section', { class: 'game-sequence' }, el('h2', {}, `${ready.length} ta tayyor bosqich`),
        el('div', { class: 'game-page' }, el('label', {}, 'Bosqichlar oralig‘i', select),
          el('div', { class: 'game-page-actions' }, previous, next), pageNotice), grid),
      custom.length ? el('section', { class: 'game-sequence' }, el('h2', {}, 'O‘qituvchi qo‘shgan bosqichlar'), el('div', { class: 'game-levels' }, custom.map(renderLevel))) : null].filter(Boolean));
    window.scrollTo(0, 0);
  }

  function playGame(game, level, firstRun) {
    clear();
    const version = generation;
    let run = firstRun;
    let pending = false;
    let endAt = performance.now() + (run.expiresAt - run.serverTime);
    let lastErrorAt = 0;
    const timer = el('strong', { 'aria-label': 'Qolgan vaqt' });
    const timeBar = game.mechanic === 'refleks' ? el('progress', { class: 'game-timebar', max: Math.max(1, Math.ceil(firstRun.duration || (firstRun.expiresAt - firstRun.serverTime) / 1000)),
      'aria-label': 'Qolgan vaqt shkalasi' }) : null;
    const feedback = el('p', { class: 'game-status', role: 'status' });
    const stage = el('div', { class: 'game-stage panel', 'data-mechanic': game.mechanic });
    async function back() {
      clear();
      const refreshVersion = generation;
      let detail = game;
      try { detail = await loadGame(game); }
      catch (failure) { if (active && refreshVersion === generation) notice(failure.message, 'error'); }
      if (active && refreshVersion === generation) details(detail);
    }
    root.replaceChildren(el('header', { class: 'page-heading games-heading' }, button(el, 'Bosqichlarga qaytish', back),
      el('h1', {}, game.title), el('p', {}, level.practice ? 'Erkin mashq' : `${level.position}-bosqich. ${level.title}`)), gameGuide(ctx, game.mechanic), stage);
    window.scrollTo(0, 0);

    function update(next, message = '', wrongCells = []) {
      const sameRound = run.index === next.index && run.status === 'active' && next.status === 'active' && stage.childElementCount;
      run = next;
      endAt = performance.now() + (run.expiresAt - run.serverTime);
      feedback.textContent = message;
      if (sameRound) {
        stage.querySelector('[data-game-lives]').textContent = `${run.lives} imkoniyat`;
        if (run.mechanic === 'krossvord') {
          for (const field of stage.querySelectorAll('[data-game-cell]')) {
            if (wrongCells.includes(field.dataset.gameCell)) field.setAttribute('aria-invalid', 'true');
            else field.removeAttribute('aria-invalid');
          }
        }
        return;
      }
      if (run.status !== 'active') {
        window.clearInterval(ticker);
        const heading = { finished: run.practice ? 'Mashq yakunlandi' : 'Bosqich yakunlandi', lost: 'Imkoniyatlar tugadi', expired: 'Vaqt tugadi' }[run.status];
        const result = run.practice ? `Mashqda to‘plangan ball ${run.earned}.` : `Reytingga qo‘shilgan ball ${run.score}.`;
        stage.replaceChildren(...[el('h2', {}, heading), el('p', {}, result),
          run.mechanic === 'vaqt' && run.history.length ? el('ol', { class: 'game-timeline' }, run.history.map(({ label, explanation }) => el('li', { class: 'game-timeline-node' }, el('strong', {}, label), el('small', {}, explanation)))) : null,
          feedback, button(el, 'Bosqichlarga qaytish', back)].filter(Boolean));
        return;
      }
      const prompt = run.mechanic === 'mikroskop' ? 'Mikroskopni sozlang' : run.round.prompt;
      const controls = mechanics[game.mechanic](el, run, submit);
      stage.replaceChildren(...[el('div', { class: 'game-hud', 'aria-label': 'O‘yin holati' },
        el('span', {}, `${run.index + 1}/${run.total} topshiriq`), timer, el('span', { 'data-game-lives': true }, `${run.lives} imkoniyat`), el('span', {}, `${run.earned} ball`)),
      timeBar, el('h2', {}, prompt), feedback, ...[controls].flat()].filter(Boolean));
    }

    async function submit(answer) {
      if (pending || performance.now() >= endAt) return;
      pending = true;
      stage.setAttribute('aria-busy', 'true');
      try {
        const result = await api(runPath(run, 'answer'), { method: 'POST', body: { index: run.index, answer } });
        if (active && version === generation) update(result.run, result.message, result.wrongCells);
      } catch (failure) {
        if (active && version === generation) feedback.textContent = failure.message;
      } finally {
        pending = false;
        stage.removeAttribute('aria-busy');
      }
    }

    async function tick() {
      const remain = Math.max(0, Math.ceil((endAt - performance.now()) / 1000));
      timer.textContent = `${Math.floor(remain / 60)}:${String(remain % 60).padStart(2, '0')}`;
      if (timeBar) timeBar.value = remain;
      if (remain > 0 || pending || run.status !== 'active' || performance.now() - lastErrorAt < 2500) return;
      pending = true;
      try {
        const next = await api(runPath(run, 'check'), { method: 'POST' });
        if (active && version === generation) update(next);
      } catch (failure) {
        lastErrorAt = performance.now();
        if (active && version === generation) feedback.textContent = failure.message;
      } finally { pending = false; }
    }
    if (run.status === 'active') ticker = window.setInterval(tick, 250);
    update(run);
    void tick();
  }
  home();
}

export { adminGamesView } from './game-admin.js?v=3';

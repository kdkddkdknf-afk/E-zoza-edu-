import { randomInt } from 'node:crypto';
import { levelsA } from './game-levels-a.mjs';
import { levelsB } from './game-levels-b.mjs';
import { extraLevelsA } from './game-levels-extra-a.mjs';
import { extraLevelsB } from './game-levels-extra-b.mjs';
import { adjustTeachingLevel, animalEntries } from './game-teaching-a.mjs';
import { adjustGeneticsLevel, geneticsTeachingRounds } from './game-teaching-genetics.mjs';

const CATALOG_COLLECTIONS = ['gameLevels', 'gameRuns'];
const GAME_WRITES = {collections: ['users', 'sessions', 'audits', ...CATALOG_COLLECTIONS]};
const LEVEL_WRITES = {collections: ['users', 'sessions', 'audits', 'gameLevels']};
const RUN_WRITES = {collections: ['users', 'sessions', 'audits', 'gameRuns']};

const games = [
  ['hujayra', 'Hujayra arxitektori', 'Hujayra chizmasida organoidlarni o‘z joyiga qo‘ying.', 'HU', 'hujayra'],
  ['komplementarlik', 'DNK va RNK komplementarligi', 'Alohida DNK va RNK kartochkalarini komplementar juftlang.', 'DN', 'zanjir'],
  ['sistematika', 'Sistematika piramidasi', 'Organizmlarning ilmiy guruhlarini piramida pog‘onalariga joylang.', 'SI', 'piramida'],
  ['anatomiya', 'Anatomik xarita', 'A’zolarni tana chizmasidagi joyi va vazifasi bilan bog‘lang.', 'AN', 'anatomiya'],
  ['ekotizim', 'Ekotizim muvozanati', 'Oziqlanish munosabatlarini bog‘lab tarmoqni to‘ldiring.', 'EK', 'tarmoq'],
  ['genetika', 'Genetika laboratoriyasi', 'Gametalardan avlod genotipi va belgi nisbatini hisoblang.', 'GE', 'panjara'],
  ['mikroskop', 'Mikroskopik kashfiyot', 'Virtual okulyarda fokus va kattalashtirishni moslab preparatni toping.', 'MI', 'mikroskop'],
  ['krossvord', 'Bio-krossvord', 'Kesishuvchi kataklar yordamida biologik atamalarni oching.', 'KR', 'krossvord'],
  ['refleks', 'Tezkor bio-refleks', 'Tez va ketma-ket to‘g‘ri javob berib kombo ballarini oling.', 'RE', 'refleks'],
  ['evolyutsiya', 'Evolyutsiya vaqt mashinasi', 'Tirik tabiat tarixidagi voqealarni eng qadimgisidan boshlab tartiblang.', 'EV', 'vaqt'],
].map(([id, title, description, mark, mechanic]) => ({ id, title, description, mark, mechanic, variants: 2048 }));

const cell = [
  ['Hujayra devori', 'Tashqi qattiq tayanch', 12, 16], ['Plazmatik membrana', 'Tanlab o‘tkazuvchi ichki chegara', 19, 25],
  ['Yadro', 'Irsiy axborot saqlanadigan soha', 44, 34], ['Yadrocha', 'Ribosoma qismlari yig‘iladigan soha', 42, 40],
  ['Yadro qobig‘i', 'Yadroni sitoplazmadan ajratuvchi chegara', 35, 36], ['Mitoxondriya', 'Hujayra nafas olishi va ATF hosil bo‘lishi', 27, 65],
  ['Xloroplast', 'Yorug‘lik energiyasidan foydalaniladigan organoid', 77, 25], ['Tonoplast', 'Markaziy vakuolani o‘rab turuvchi membrana', 75, 48],
  ['Markaziy vakuola', 'Suv va erigan moddalar to‘planadigan yirik bo‘shliq', 69, 55], ['Ribosoma', 'Oqsil sintezi kechadigan zarracha', 31, 82],
  ['Donador endoplazmatik to‘r', 'Yadroga yaqin va ribosomali membranalar', 52, 31], ['Silliq endoplazmatik to‘r', 'Lipid sintezida ishtirok etuvchi silliq membranalar', 57, 43],
  ['Golji apparati', 'Moddalarni saralaydigan va qadoqlaydigan yassi qopchalar', 49, 65], ['Plazmodesma', 'Qo‘shni hujayralarni bog‘lovchi kanal', 88, 76],
  ['Sitoplazma', 'Organoidlarni o‘rab turgan ichki muhit', 65, 79], ['Peroksisoma', 'Peroksidlarni parchalashda ishtirok etuvchi organoid', 40, 74],
].map(([label, hint, x, y]) => ({ label, hint, x, y }));

const anatomy = [
  ['Bosh miya', 'Bosh suyagi ichida. Markaziy asab tizimining bir qismi.', 50, 10], ['Ko‘z', 'Yuzning yuqori qismida. Yorug‘likni sezadi.', 57, 16],
  ['Til', 'Og‘iz bo‘shlig‘ida. Ta’m sezish va nutqda qatnashadi.', 49, 20], ['Qalqonsimon bez', 'Bo‘yinning old qismida. Modda almashinuviga ta’sir qiluvchi gormonlar ajratadi.', 44, 27],
  ['Kekirdak', 'Bo‘yindan ko‘krak qafasiga tomon tushadi. Havoni o‘tkazadi.', 52, 32], ['O‘ng o‘pka', 'Ko‘krak qafasining o‘ng tomonida. Gaz almashinuvida qatnashadi.', 38, 38],
  ['Chap o‘pka', 'Ko‘krak qafasining chap tomonida. Gaz almashinuvida qatnashadi.', 61, 38], ['Yurak', 'Ikki o‘pka oralig‘ida, markazdan biroz chapda. Qonni haydaydi.', 52, 44],
  ['Jigar', 'Qorinning yuqori o‘ng qismida. O‘t suyuqligini ishlab chiqaradi.', 39, 51], ['Oshqozon', 'Qorinning yuqori chap qismida. Ovqatni aralashtiradi.', 59, 51],
  ['Oshqozonosti bezi', 'Oshqozon orqasida. Hazm fermentlari va ayrim gormonlarni ajratadi.', 53, 55], ['O‘ng buyrak', 'Bel tomonda, umurtqaning o‘ngida. Qonni filtrlashda qatnashadi.', 41, 58],
  ['Chap buyrak', 'Bel tomonda, umurtqaning chapida. Qonni filtrlashda qatnashadi.', 59, 58], ['Ingichka ichak', 'Qorinning o‘rta qismida. Ozuqa moddalarining asosiy qismi so‘riladi.', 49, 62],
  ['Yo‘g‘on ichak', 'Ingichka ichakning atrofida. Suvning bir qismini so‘rib oladi.', 57, 66], ['Siydik pufagi', 'Chanoq sohasida. Siydikni vaqtincha saqlaydi.', 50, 72],
].map(([label, hint, x, y]) => ({ label, hint, x, y }));

const taxonomy = ['Domen', 'Podsholik', 'Tip yoki bo‘lim', 'Sinf', 'Turkum', 'Oila', 'Urug‘', 'Tur'];

const food = [
  ['Bedaning bargi', 'Chigirtka', 'O‘tloqda o‘simlik bargini kemiruvchi hasharot'],
  ['Chigirtka', 'Qurbaqa', 'Nam o‘tloqda chigirtkani tili bilan tutadigan amfibiya'],
  ['Qurbaqa', 'Laylak', 'Suv bo‘yida qurbaqa tutadigan uzun oyoqli qush'],
  ['Maysazor o‘ti', 'Quyon', 'O‘tni kemiradigan uzun quloqli sutemizuvchi'],
  ['Quyon', 'Tulki', 'Quyonni ovlay oladigan itsimon sutemizuvchi'],
  ['Bug‘doy doni', 'Dala sichqoni', 'Don yeydigan mayda dala kemiruvchisi'],
  ['Dala sichqoni', 'Boyqush', 'Mayda kemiruvchilarni tunda ovlaydigan qush'],
  ['Fitoplankton', 'Dafniya', 'Suvdagi mayda suvo‘tlarni filtrlab yeydigan qisqichbaqasimon'],
  ['Dafniya', 'Mayda baliq', 'Ko‘ldagi zooplanktonni yutadigan umurtqali'],
  ['Mayda baliq', 'Cho‘rtan baliq', 'Mayda baliqni ovlaydigan chuchuk suv yirtqichi'],
  ['Ko‘l balig‘i', 'Qorabuzov qushi', 'Baliq ovlash uchun suvga sho‘ng‘iydigan qush'],
  ['To‘kilgan barg', 'Chirindi zamburug‘i', 'Bargdagi organik moddalarni parchalovchi zamburug‘'],
  ['O‘lik yog‘och', 'Yog‘ochni parchalovchi zamburug‘', 'O‘lik daraxt tanasidagi parchalanishda ishtirok etuvchi organizm'],
  ['Dengiz fitoplanktoni', 'Krill', 'Ochiq dengizdagi fitoplankton bilan oziqlanadigan mayda qisqichbaqasimon'],
  ['Krill', 'Ko‘k kit', 'Krillni mo‘ylov plastinkalari yordamida suzib oladigan sutemizuvchi'],
  ['To‘kilgan meva', 'Chirituvchi bakteriya', 'Meva qoldig‘idagi organik moddani parchalovchi mikroskopik organizm'],
].map(([source, target, hint]) => ({ source, target, hint }));

const traits = [
  ['No‘xat donining shakli', 'yumaloq', 'burishgan'], ['No‘xat donining rangi', 'sariq', 'yashil'],
  ['No‘xat gulining rangi', 'binafsha', 'oq'], ['No‘xat dukkagining shakli', 'to‘liq', 'siqilgan'],
  ['Yetilmagan no‘xat dukkagining rangi', 'yashil', 'sariq'], ['No‘xat gulining joylashuvi', 'yon tomonda', 'uchida'],
  ['No‘xat poyasining bo‘yi', 'baland', 'past'],
];

const samples = [
  ['Piyoz epidermisi', 'Bitta qatlamdagi cho‘ziq, g‘ishtsimon o‘simlik hujayralari', 'brick'],
  ['Barg og‘izchasi', 'Ikki qo‘riqlovchi hujayra orasidagi gaz almashinuvi tirqishi', 'oval'],
  ['Kartoshkadagi kraxmal donalari', 'Oziqa zaxirasi sifatida to‘plangan, turli kattalikdagi oval donalar', 'oval'],
  ['O‘simlik ksilemasi', 'Suv o‘tkazishga moslashgan qalin devorli ichi bo‘sh tuzilmalar', 'fiber'],
  ['Barg mezofilli', 'Ichida xloroplast ko‘p bo‘lgan fotosintezlovchi hujayralar', 'green'],
  ['O‘simlik poleni', 'Changlanishda ko‘chadigan donachalar', 'dots'],
  ['O‘simlik ustunsimon to‘qimasi', 'Bargda bir-biriga yaqin tik, cho‘ziq fotosintezlovchi hujayralar', 'green'],
  ['Evglena', 'Xivchini bor va xloroplast ko‘rinadigan bir hujayrali organizm', 'fiber'],
  ['Infuzoriya', 'Kiprikchalar yordamida harakatlanadigan bir hujayrali organizm', 'oval'],
  ['Amyoba', 'Shakli o‘zgaradigan, soxta oyoqchali bir hujayrali organizm', 'dots'],
  ['Sutemizuvchi eritrotsiti', 'Qonda kislorod tashiydigan va yadrosi bo‘lmagan botiq disk', 'dots'],
  ['Yassi epiteliy', 'Yupqa va bir-biriga yaqin joylashgan himoya hujayralari', 'brick'],
  ['Neyron', 'Uzun va shoxlangan o‘simtalari bo‘lgan asab hujayrasi', 'fiber'],
  ['Skelet mushagi', 'Ko‘ndalang chiziqli, uzun va ko‘p yadroli tolalar', 'fiber'],
  ['Yog‘ to‘qimasi', 'Yirik yog‘ tomchisi sabab yadrosi chetga surilgan hujayralar', 'oval'],
  ['Elodeya bargi', 'Ichida ko‘p yashil xloroplast ko‘rinadigan suv o‘simligi bargi', 'green'],
].map(([label, hint, theme], index) => ({ label, hint, theme, eyepiece: index % 3 ? 10 : 15, objective: [4, 10, 40][index % 3], focus: 24 + ((index * 19) % 59) }));

const wordGroups = [
  [['FLOEMA', 'O‘simlikda organik moddalarni tashiydigan o‘tkazuvchi to‘qima.'], ['FERMENT', 'Biologik reaksiyani tezlashtiradigan katalizator.'], ['FAUNA', 'Hudud yoki davrga xos hayvonlar majmuasi.'], ['FAGOTSITOZ', 'Hujayraning yirik zarrachani o‘rab olib yutishi.'], ['FENOTIP', 'Organizmning kuzatiladigan belgilari majmuasi.']],
  [['TESTOSTERON', 'Androgenlar guruhiga mansub gormon.'], ['TOMIR', 'Qon yoki o‘simlik shirasi o‘tadigan nay.'], ['TALLOM', 'Ildiz, poya va bargga ajralmagan vegetativ tana.'], ['TRANSPIRATSIYA', 'O‘simlikdan suvning bug‘lanish jarayoni.'], ['TUXUM', 'Urg‘ochi jinsiy hujayraning qisqa nomi.']],
  [['SKELET', 'Tananing tayanch tuzilmalari majmuasi.'], ['STOMA', 'Barg epidermisidagi og‘izchaning boshqa nomi.'], ['SITOPLAZMA', 'Plazmatik membrana va yadro o‘rtasidagi hujayra qismi.'], ['SINAPS', 'Neyron signali keyingi hujayraga uzatiladigan tutashuv.'], ['SPORA', 'Ayrim organizmlarning ko‘payish yoki tarqalish hujayrasi.']],
  [['NEYRON', 'Asab tizimining signal uzatuvchi hujayrasi.'], ['NUKLEOTID', 'Nuklein kislotalarning tarkibiy birligi.'], ['NISHON', 'Gormon bog‘lanadigan retseptorga ega hujayra uchun ishlatiladigan sifat.'], ['NAFAS', 'Organizmda gaz almashinuvi bilan bog‘liq jarayonning qisqa nomi.'], ['NEFRON', 'Buyrakning tuzilish va faoliyat birligi.']],
  [['EPITELIY', 'Tana ichi yoki sirtini qoplovchi to‘qima.'], ['EVOLYUTSIYA', 'Tirik organizm populyatsiyalarining avlodlar davomida o‘zgarishi.'], ['EKOTIZIM', 'Organizmlar va ularning muhiti bog‘langan tizim.'], ['EMBRION', 'Organizm rivojlanishining boshlang‘ich bosqichidagi murtak.'], ['ELASTIN', 'To‘qimalarga qayishqoqlik beradigan oqsil.']],
];

const reflex = [
  ['Xloroplast fotosintezda qatnashadi.', true], ['Ribosoma lipidlarni saqlaydigan vakuoladir.', false],
  ['Mitoxondriya hujayra nafas olishida ishtirok etadi.', true], ['DNKda timin o‘rnini normal holda uratsil egallaydi.', false],
  ['Xitin zamburug‘ hujayra devorining tarkibida uchraydi.', true], ['Xlorofill pigmenti faqat hayvon hujayralarida uchraydi.', false],
  ['Qushlarda pat bo‘ladi.', true], ['Hasharotlarda sakkizta oyoq bo‘ladi.', false],
  ['O‘simlik ildizi suv va mineral moddalarni o‘zlashtira oladi.', true], ['Odam yuragi ikki kamerali.', false],
  ['Arteriyalar qonni yurakdan olib chiqadi.', true], ['Odamdagi barcha arteriyalar faqat kislorodga boy qon tashiydi.', false],
  ['Nefron buyrakning funksional birligidir.', true], ['Fotosintez kislorodni faqat iste’mol qiladi.', false],
  ['Populyatsiya bir hududdagi bir tur vakillari guruhidir.', true], ['Abiota muhit omillari tirik organizmlardan iborat.', false],
].map(([prompt, truth]) => ({ prompt, truth }));

const evolution = [
  ['Ilk hujayraviy hayot izlari', 'taxminan 3,5 mlrd yil avval', 3500000000], ['Atmosferada kislorodning keskin ortishi', 'taxminan 2,4 mlrd yil avval', 2400000000],
  ['Qadimgi eukariot hujayralar', 'taxminan 1,8 mlrd yil avval', 1800000000], ['Ediakar davridagi yirik organizmlar', 'taxminan 575 mln yil avval', 575000000],
  ['Kembriy davrining boshlanishi', 'taxminan 539 mln yil avval', 539000000], ['Quruqlikdagi dastlabki o‘simlik izlari', 'taxminan 470 mln yil avval', 470000000],
  ['Tiktaalik yashagan davr', 'taxminan 375 mln yil avval', 375000000], ['Dastlabki amniotalar', 'taxminan 315 mln yil avval', 315000000],
  ['Perm oxiridagi ommaviy qirilib ketish', 'taxminan 252 mln yil avval', 252000000], ['Dastlabki dinozavrlar', 'taxminan 230 mln yil avval', 230000000],
  ['Arxeopteriks yashagan davr', 'taxminan 150 mln yil avval', 150000000], ['Qadimgi gulli o‘simliklarning kengayishi', 'taxminan 125 mln yil avval', 125000000],
  ['Bo‘r davrining tugashi', 'taxminan 66 mln yil avval', 66000000], ['Qadimgi kitlarning paydo bo‘lishi', 'taxminan 50 mln yil avval', 50000000],
  ['Avstralopitek Lucy yashagan davr', 'taxminan 3,2 mln yil avval', 3200000], ['Homo sapiensning eng qadimgi ma’lum vakillari', 'taxminan 300 ming yil avval', 300000],
].map(([label, date, years]) => ({ label, date, years }));

const complementary = {
  DNK: { A: 'T', T: 'A', G: 'C', C: 'G' },
  RNK: { A: 'U', U: 'A', G: 'C', C: 'G' },
  iRNK: { A: 'U', T: 'A', G: 'C', C: 'G' },
};
const introductoryLevels = { ...levelsA, ...levelsB };
const advancedLevels = { ...extraLevelsA, ...extraLevelsB };
const timing = {
  hujayra: [28, 16], zanjir: [24, 11], piramida: [30, 16], anatomiya: [30, 17],
  tarmoq: [28, 16], panjara: [28, 62], mikroskop: [30, 36], krossvord: [54, 44],
  refleks: [17, 8], vaqt: [30, 17],
};

function buildTeachingStage(game, initial, position) {
  const stage = adjustTeachingLevel(game.id, initial, position);
  if (game.mechanic === 'panjara') return adjustGeneticsLevel(stage, position);
  if (game.mechanic !== 'zanjir' || position <= 25) return stage;
  const limit = position <= 60 ? 9 + Math.floor((position - 26) / 9) : 13 + Math.floor((position - 61) / 7);
  const entries = [...stage.entries];
  for (let index = entries.length; index < limit; index++) {
    const isTemplate = (index + position) % 3 !== 0;
    const mode = isTemplate ? 'iRNK' : index % 2 ? 'RNK' : 'DNK';
    const letters = Object.keys(complementary[mode]);
    entries.push({ mode, base: letters[Math.floor(position / 4 ** (index % 3) + index) % 4] });
  }
  return { ...stage, entries, rules: 'Harflarni navbat bilan juftlang. iRNK katagida yuqoridagi DNK qolipiga mos RNK asosini tanlang.' };
}

function builtIn(game) {
  const [start, perEntry] = timing[game.mechanic];
  return [...introductoryLevels[game.id], ...advancedLevels[game.id]].map((initial, index) => {
    const position = index + 1;
    const stage = buildTeachingStage(game, initial, position);
    return {
      ...stage, id: `${game.id}-${position}`, gameId: game.id, position,
      rules: stage.rules || game.description, image: null, builtIn: true, size: Math.min(7, 5 + Math.floor(index / 3)),
      seconds: start + perEntry * stage.entries.length,
      points: index < 10 ? 10 + index : 19 + Math.ceil((index - 9) / 3),
      lives: index < 2 ? 5 : index < 6 ? 4 : 3,
      difficulty: position <= 25 ? 'Boshlang‘ich' : position <= 60 ? 'O‘rta' : 'Murakkab',
    };
  });
}

const readyLevels = new Map(games.map((game) => [game.id, builtIn(game)]));
const taxonomicProfiles = [...new Map(readyLevels.get('sistematika')
  .filter(({ entries }) => entries.length === taxonomy.length)
  .map(({ entries }) => {
    const ordered = [...entries].sort((a, b) => a.rank - b.rank);
    return [ordered.at(-1).label, ordered];
  })).values()];

function practiceLevel(game) {
  return {
    id: `${game.id}-mashq`, gameId: game.id, title: 'Erkin mashq', practice: true,
    rules: game.description, intro: 'Har urinishda avtomatik variant beriladi. Mashq ballari reytingga qo‘shilmaydi.',
    entries: [], image: null, size: 5, points: 10, lives: 5,
    seconds: ({ krossvord: 300, panjara: 180, mikroskop: 210, refleks: 80 })[game.mechanic] ?? 140,
  };
}

function levelsFor(state, game) {
  const stored = state.gameLevels.filter((level) => level.gameId === game.id);
  const overrides = new Map(stored.filter((level) => level.builtIn).map((level) => [level.id, level]));
  const ready = readyLevels.get(game.id).map((level) => overrides.has(level.id)
    ? { ...overrides.get(level.id), position: level.position, customized: true }
    : level);
  const custom = stored.filter((level) => !level.builtIn).sort((a, b) => a.position - b.position);
  return [...ready, ...custom.map((level, index) => ({ ...level, position: ready.length + index + 1 }))];
}

function prerequisite(level, levels) {
  const previous = levels[level.position - 2];
  if (previous?.builtIn === level.builtIn) return previous;
  return level.builtIn ? null : levels[2];
}

function canStart(level, levels, completed) {
  if (completed.has(level.id)) return true;
  const required = prerequisite(level, levels);
  return !required || completed.has(required.id);
}

function progressFor(state, userId) {
  const done = new Set();
  const resumable = new Set();
  const now = Date.now();
  for (const run of state.gameRuns) {
    if (run.userId !== userId) continue;
    if (run.status === 'finished') done.add(run.levelId);
    else if (run.status === 'active' && run.expiresAt > now) resumable.add(run.levelId);
  }
  return { done, resumable };
}

function studentGame(state, game, { done, resumable }, summary) {
  const levels = levelsFor(state, game);
  const ready = levels.filter(({ builtIn }) => builtIn);
  const metadata = { ...game, readyCount: ready.length, completedCount: ready.filter(({ id }) => done.has(id)).length };
  if (summary) return metadata;
  return { ...metadata, practice: levelView(practiceLevel(game)), levels: levels.map((level) => ({
    ...levelView(level), done: done.has(level.id), resumable: resumable.has(level.id),
    locked: !resumable.has(level.id) && !canStart(level, levels, done),
    prerequisite: prerequisite(level, levels)?.position,
  })) };
}

function authorGame(state, game, summary) {
  const levels = levelsFor(state, game);
  const metadata = { ...game, readyCount: readyLevels.get(game.id).length, levelCount: levels.length };
  return summary ? metadata : { ...metadata, levels: levels.map((level) => levelView(level, true)) };
}

function gameFor(core, id) {
  const game = games.find((row) => row.id === id);
  if (!game) core.error(404, 'O‘yin topilmadi.');
  return game;
}

function numberOfCombinations(n, k) {
  let count = 1;
  for (let i = 1; i <= k; i += 1) count = count * (n - i + 1) / i;
  return count;
}

function choose(source, n, seed) {
  const result = [];
  let index = seed % numberOfCombinations(source.length, n);
  let cursor = 0;
  while (result.length < n) {
    const remaining = n - result.length - 1;
    const count = numberOfCombinations(source.length - cursor - 1, remaining);
    if (index < count) result.push(source[cursor]);
    else index -= count;
    cursor += 1;
  }
  return result;
}

function taxonomyPractice(seed) {
  const profile = taxonomicProfiles[seed % taxonomicProfiles.length];
  const variant = Math.floor(seed / taxonomicProfiles.length);
  const parentRanks = profile.slice(0, -1);
  const shortCount = numberOfCombinations(parentRanks.length, 3);
  const count = variant < shortCount ? 3 : 4;
  const index = count === 3 ? variant : variant - shortCount;
  return [...choose(parentRanks, count, index), profile.at(-1)];
}

function mix(source, seed) {
  const result = [...source];
  let state = (seed + 1) >>> 0;
  for (let i = result.length - 1; i > 0; i -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const target = state % (i + 1);
    [result[i], result[target]] = [result[target], result[i]];
  }
  return result;
}

function mapRounds(entries, seed, byFunction = false) {
  const options = entries.map(({ hint, label, x, y }, index) => ({ id: String(index), label: byFunction ? label : hint, x, y, number: index + 1 }));
  return mix(entries.map(({ label, hint }, index) => ({
    prompt: byFunction ? hint : label, options, answer: String(index), explanation: `${label}. ${hint}`,
  })), seed);
}

function orderRounds(entries, seed, prompt, date = false) {
  const options = mix(entries.map(({ label }, index) => ({ id: String(index), label })), seed);
  return entries.map((entry, index) => ({ prompt: prompt(index, entry), options, answer: String(index), explanation: date ? entry.date : '' }));
}

function foodRounds(entries, seed) {
  const stageTargets = [...new Set(entries.map(({ target }) => target))];
  const targets = stageTargets.length >= 4 ? stageTargets : [...new Set([...stageTargets, ...food.map(({ target }) => target)])];
  return entries.map(({ source, target, hint }, index) => {
    const distractors = mix(targets.filter((label) => label !== target), seed + index + 17).slice(0, 3);
    const labels = mix([target, ...distractors], seed + index);
    return { source, prompt: hint, options: labels.map((label, option) => ({ id: String(option), label })), answer: String(labels.indexOf(target)) };
  });
}

function sampleRounds(entries, seed) {
  const all = [...new Set([...entries.map(({ label }) => label), ...samples.map(({ label }) => label)])];
  return entries.map((sample, i) => {
    const labels = mix([sample.label, ...mix(all.filter((label) => label !== sample.label), seed + i).slice(0, 3)], seed + i + 9);
    return {
      prompt: sample.hint, objective: sample.objective, eyepiece: sample.eyepiece, focus: sample.focus, theme: sample.theme,
      options: labels.map((label, index) => ({ id: String(index), label })), answer: String(labels.indexOf(sample.label)),
    };
  });
}

function makeCrossword(entries) {
  const [across, ...down] = entries;
  const columns = [];
  const words = [{ clue: across.clue, text: across.word, col: 0, row: 0, direction: 'Eniga' }];
  for (const entry of down) {
    let found;
    for (let col = 0; col < across.word.length; col += 1) {
      const offset = entry.word.indexOf(across.word[col]);
      if (offset >= 0 && columns.every((previous) => Math.abs(previous - col) >= 2)) {
        found = { clue: entry.clue, text: entry.word, col, row: -offset, direction: 'Bo‘yiga' };
        break;
      }
    }
    if (!found) return null;
    columns.push(found.col);
    words.push(found);
  }
  const minRow = Math.min(...words.map(({ row }) => row));
  const cells = new Map();
  const clues = words.map(({ clue, text, row, col, direction }, index) => {
    [...text].forEach((letter, offset) => {
      const y = row - minRow + (direction === 'Bo‘yiga' ? offset : 0);
      const x = col + (direction === 'Eniga' ? offset : 0);
      const key = `${y}-${x}`;
      const cell = cells.get(key) ?? { id: key, row: y, col: x, letter, markers: [] };
      if (offset === 0) cell.markers.push(index + 1);
      cells.set(key, cell);
    });
    return { clue, length: text.length, direction, number: index + 1 };
  });
  const ordered = [...cells.values()].sort((a, b) => a.row - b.row || a.col - b.col);
  return {
    prompt: 'Ta’riflar asosida har bir katakka bitta harf yozing.',
    board: { width: across.word.length, height: Math.max(...ordered.map(({ row }) => row)) + 1, cells: ordered.map(({ letter, ...position }) => position), clues },
    answer: ordered.map(({ letter }) => letter).join(''), weight: words.length,
  };
}

function geneticsEntries(seed) {
  const types = ['AA', 'Aa', 'aa'];
  const firstTrait = seed % traits.length;
  const secondChoice = Math.floor(seed / 7) % 6;
  const secondTrait = secondChoice >= firstTrait ? secondChoice + 1 : secondChoice;
  return [firstTrait, secondTrait].map((index, pair) => {
    const [label, dominant, recessive] = traits[index];
    const match = Math.floor(seed / (42 * (pair === 0 ? 1 : 9))) % 9;
    return { label, dominant, recessive, first: types[match % 3], second: types[Math.floor(match / 3)] };
  });
}

function buildRounds(game, level, seed) {
  const entries = level.entries;
  const n = level.size;
  switch (game.mechanic) {
    case 'hujayra': return mapRounds(entries.length ? entries : choose(level.model === 'animal' ? animalEntries : cell, n, seed), seed);
    case 'anatomiya': return mapRounds(entries.length ? entries : choose(anatomy, n, seed), seed, level.position >= 26 && level.position % 2 === 0);
    case 'zanjir': {
      const tiles = entries.length ? entries : Array.from({ length: n }, (_, i) => {
        const mode = (seed + i + Math.floor(seed / 1024)) % 2 ? 'DNK' : 'RNK';
        return { mode, base: Object.keys(complementary[mode])[Math.floor(seed / 4 ** (i % 5) + i / 5) % 4], hint: '' };
      });
      return tiles.map(({ mode, base, hint }) => ({ mode, base,
        prompt: hint || (mode === 'iRNK' ? 'DNK qolipiga mos iRNK asosini tanlang.' : `${mode} kartochkasiga komplementar asosni tanlang.`),
        options: [...new Set(Object.values(complementary[mode]))].sort().map((letter) => ({ id: letter, label: letter })),
        answer: complementary[mode][base], explanation: `${base} asosining ${mode} bo‘yicha jufti ${complementary[mode][base]}.`,
      }));
    }
    case 'piramida': {
      const taxa = entries.length ? [...entries].sort((a, b) => a.rank - b.rank) : taxonomyPractice(seed);
      if (level.direction === 'narrow') taxa.reverse();
      return orderRounds(taxa, seed, (_, entry) => taxonomy[entry.rank]);
    }
    case 'tarmoq': return foodRounds(entries.length ? entries : mix(choose(food, n, seed), seed), seed);
    case 'panjara': return geneticsTeachingRounds(entries.length ? entries : geneticsEntries(seed));
    case 'mikroskop': return sampleRounds(entries.length ? entries : mix(choose(samples, n, seed), seed), seed);
    case 'krossvord': {
      const words = entries.length ? entries : [
        { word: 'FOTOSINTEZ', clue: 'Yorug‘lik energiyasi yordamida organik modda hosil qilish jarayoni.' },
        ...wordGroups.map((group, index) => {
          const [word, clue] = group[Math.floor(seed / 5 ** index) % 5];
          return { word, clue };
        }),
      ];
      return [makeCrossword(words)];
    }
    case 'refleks': return (entries.length ? entries : mix(choose(reflex, n, seed), seed)).map(({ prompt, truth }) => ({ prompt, options: [{ id: 'true', label: 'To‘g‘ri' }, { id: 'false', label: 'Noto‘g‘ri' }], answer: String(truth) }));
    case 'vaqt': return orderRounds(entries.length ? [...entries].sort((a, b) => b.years - a.years) : choose(evolution, n, seed), seed, (index) => `${index + 1}-voqea`, true);
    default: throw new Error('O‘yin mexanikasi aniqlanmadi.');
  }
}

function plain(core, value, max, required = true) {
  if (value === undefined && !required) return '';
  if (typeof value !== 'string' || value.length > max || /[<>]/u.test(value)) core.error(400, 'Matn hajmi yoki belgilarini tekshiring.');
  const cleaned = value.replace(/[\p{Cc}\u202a-\u202e\u2066-\u2069]/gu, ' ').trim();
  if (required && !cleaned) core.error(400, 'Majburiy maydonlarni to‘ldiring.');
  return cleaned;
}

function integer(core, value, min, max) {
  if (!Number.isInteger(value) || value < min || value > max) core.error(400, `Son ${min} va ${max} oralig‘ida bo‘lishi kerak.`);
  return value;
}

function allowed(core, value, options) {
  if (!options.includes(value)) core.error(400, 'Element uchun berilgan qiymat noto‘g‘ri.');
  return value;
}

function readEntries(core, game, raw) {
  const limit = ({ zanjir: 18, piramida: 8, krossvord: 9 })[game.mechanic] ?? 12;
  if (!Array.isArray(raw) || raw.length > limit || raw.some((item) => !item || typeof item !== 'object' || Array.isArray(item))) {
    core.error(400, `Topshiriqqa ko‘pi bilan ${limit} ta element kiriting.`);
  }
  const entries = raw.map((item, index) => {
    try { return readEntry(core, game.mechanic, item); }
    catch (failure) {
      if (failure.status === 400) core.error(400, `${index + 1}-element. ${failure.message}`);
      throw failure;
    }
  });
  if (!entries.length) return entries;
  if (game.mechanic === 'krossvord' && (entries.length < 2 || !makeCrossword(entries))) core.error(400, 'Birinchi va keyingi so‘zlar kamida bitta umumiy harf orqali oraliqli kataklarda kesishishi kerak.');
  if (game.mechanic === 'piramida' && new Set(entries.map(({ rank }) => rank)).size !== entries.length) core.error(400, 'Har bir piramida pog‘onasiga bitta element kiriting.');
  if (game.mechanic === 'vaqt' && new Set(entries.map(({ years }) => years)).size !== entries.length) core.error(400, 'Voqealarga turli vaqt qiymatlari kiriting.');
  if (['hujayra', 'anatomiya'].includes(game.mechanic) && new Set(entries.map(({ x, y }) => `${x}-${y}`)).size !== entries.length) core.error(400, 'Har bir element uchun alohida joy tanlang.');
  return entries;
}

function readEntry(core, mechanic, item) {
  const value = (name, max = 160, required = true) => plain(core, item[name], max, required);
  switch (mechanic) {
    case 'hujayra':
    case 'anatomiya': return { label: value('label'), hint: value('hint', 300), x: integer(core, item.x, 10, 90), y: integer(core, item.y, 8, 92) };
    case 'zanjir': {
      const mode = allowed(core, item.mode, Object.keys(complementary));
      return { mode, base: allowed(core, item.base, Object.keys(complementary[mode])), hint: value('hint', 300, false) };
    }
    case 'piramida': return { label: value('label'), rank: integer(core, item.rank, 0, taxonomy.length - 1) };
    case 'tarmoq': return { source: value('source'), target: value('target'), hint: value('hint', 300) };
    case 'panjara': {
      const intermediate = value('intermediate', 160, false);
      return { label: value('label'), dominant: value('dominant'), recessive: value('recessive'),
        first: allowed(core, item.first, ['AA', 'Aa', 'aa']), second: allowed(core, item.second, ['AA', 'Aa', 'aa']),
        ...(intermediate ? { intermediate } : {}),
      };
    }
    case 'mikroskop': return { label: value('label'), hint: value('hint', 300), theme: allowed(core, item.theme, ['brick', 'oval', 'fiber', 'green', 'dots']), eyepiece: allowed(core, item.eyepiece, [5, 10, 15, 20]), objective: allowed(core, item.objective, [4, 10, 40]), focus: integer(core, item.focus, 10, 90) };
    case 'krossvord': {
      const word = value('word', 16).toUpperCase();
      if (!/^[A-Z]{3,16}$/u.test(word)) core.error(400, 'Krossvord so‘zida 3–16 ta lotin harfi bo‘lishi kerak.');
      return { word, clue: value('clue', 300) };
    }
    case 'refleks': return { prompt: value('prompt', 300), truth: allowed(core, item.truth, [true, false]) };
    case 'vaqt': return { label: value('label'), date: value('date'), years: integer(core, item.years, 0, 4500000000) };
    default: return item;
  }
}

function readImage(core, raw, previous) {
  if (raw === undefined) return previous ?? null;
  if (raw === null) return null;
  if (typeof raw !== 'string' || raw.length > 750000 || !/^[A-Za-z0-9+/]+={0,2}$/u.test(raw)) core.error(400, 'Rasm hajmi 500 KB dan oshmasin.');
  const bytes = Buffer.from(raw, 'base64');
  const png = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  const webp = bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
  if ((!png && !jpeg && !webp) || bytes.length > 512000 || bytes.toString('base64') !== raw) core.error(400, '500 KB gacha bo‘lgan PNG, JPEG yoki WebP rasm yuklang.');
  return { data: raw, type: png ? 'image/png' : jpeg ? 'image/jpeg' : 'image/webp' };
}

function readLevel(core, game, body, previous, nextPosition) {
  const entries = readEntries(core, game, body.entries ?? []);
  const settings = {};
  if (game.mechanic === 'hujayra') settings.model = allowed(core, body.model ?? previous?.model ?? 'plant', ['plant', 'animal']);
  if (game.mechanic === 'piramida') settings.direction = allowed(core, body.direction ?? previous?.direction ?? 'broad', ['broad', 'narrow']);
  if (game.mechanic === 'tarmoq') {
    settings.chain = allowed(core, body.chain ?? previous?.chain ?? false, [false, true]);
    if (settings.chain) {
      if (entries.length < 2) core.error(400, 'Oziq zanjiri kamida ikkita aloqadan iborat.');
      const requested = Object.hasOwn(body, 'chainLength') ? body.chainLength : previous?.chainLength;
      const length = requested == null ? entries.length : integer(core, requested, 2, entries.length);
      if (entries.slice(1, length).some((entry, index) => entry.source !== entries[index].target)) {
        core.error(400, 'Zanjirdagi har keyingi manba oldingi iste’molchiga aynan mos kelsin.');
      }
      if (length < entries.length) settings.chainLength = length;
    }
  }
  return {
    id: previous?.id ?? core.uid(), gameId: game.id, builtIn: previous?.builtIn ?? false,
    position: previous?.position ?? nextPosition,
    title: plain(core, body.title, 100), rules: plain(core, body.rules, 800), intro: plain(core, body.intro, 800, false),
    seconds: integer(core, body.seconds, 10, 1800), points: integer(core, body.points, 1, 100), lives: integer(core, body.lives, 1, 20),
    size: previous?.size ?? 5, difficulty: previous?.difficulty, entries, ...settings, image: readImage(core, body.image, previous?.image),
  };
}

function levelView(level, admin = false) {
  const { image, entries, ...fields } = level;
  return { ...fields, hasImage: Boolean(image), ...(admin ? { entries } : {}) };
}

function runView(run) {
  const round = run.status === 'active' ? run.rounds[run.index] : null;
  const { answer, explanation, ...visible } = round ?? {};
  const history = run.history.map((item) => {
    const { base, mode, source } = run.rounds[item.index] ?? {};
    return { ...item, base, mode, source };
  });
  return {
    id: run.id, gameId: run.gameId, levelId: run.levelId, mechanic: run.mechanic, index: run.index, total: run.rounds.length,
    status: run.status, score: run.score, earned: run.earned, lives: run.lives, combo: run.combo, variant: run.variant,
    practice: run.practice === true,
    model: run.model, chain: run.chain, chainLength: run.chainLength, direction: run.direction,
    duration: (run.expiresAt - Date.parse(run.createdAt)) / 1000,
    ...(run.mechanic === 'zanjir' ? { tiles: run.rounds.map(({ mode, base }) => ({ mode, base })) } : {}),
    expiresAt: run.expiresAt, serverTime: Date.now(), round: round ? visible : null, history,
  };
}

function finish(run, status, audit) {
  run.status = status;
  if (status === 'expired') run.combo = 0;
  run.completedAt = new Date().toISOString();
  run.score = status === 'finished' && !run.practice ? run.earned : 0;
  audit('O‘yin yakunlandi', { 'o‘yin': run.gameId, bosqich: run.levelId, ball: run.score, holat: { finished: 'Yakunlandi', lost: 'Imkoniyat tugadi', expired: 'Vaqt tugadi' }[status] }, run.userId);
}

function expire(run, audit) {
  if (run.status === 'active' && Date.now() >= run.expiresAt) finish(run, 'expired', audit);
}

export async function expireGameRuns(core) {
  const {gameRuns} = await core.read(['gameRuns']);
  if (!gameRuns.some((run) => run.status === 'active' && Date.now() >= run.expiresAt)) return;
  await core.change({}, (state, audit) => {
    for (const run of state.gameRuns) expire(run, audit);
  }, RUN_WRITES);
}

function checkAnswer(core, run, value) {
  const round = run.rounds[run.index];
  if (run.mechanic === 'mikroskop') {
    if (!value || typeof value !== 'object' || !round.options.some(({ id }) => id === value.choice)) core.error(400, 'Preparat va mikroskop sozlamalarini tanlang.');
    const objective = allowed(core, value.objective, [4, 10, 40]);
    const focus = integer(core, value.focus, 0, 100);
    return round.answer === value.choice && objective === round.objective && Math.abs(focus - round.focus) <= 7;
  }
  if (run.mechanic === 'krossvord') {
    if (typeof value !== 'string' || !/^[A-Z]{3,200}$/u.test(value) || value.length !== round.answer.length) core.error(400, 'Krossvordning barcha kataklarini lotin harflari bilan to‘ldiring.');
    return round.answer === value;
  }
  if (!round.options.some(({ id }) => id === value)) core.error(400, 'Berilgan variantlardan birini tanlang.');
  if (['piramida', 'vaqt', 'hujayra', 'anatomiya'].includes(run.mechanic) && run.history.some((row) => row.correct && row.choice === value)) core.error(400, 'Bu element avval ishlatildi.');
  return round.answer === value;
}

function startRun(core, state, audit, userId, game, level, activeRun) {
  if (activeRun) {
    expire(activeRun, audit);
    if (activeRun.status === 'active') return runView(activeRun);
  }
  const seed = level.entries.length
    ? [...level.id].reduce((value, letter) => (Math.imul(value, 31) + letter.codePointAt(0)) >>> 0, 0) % game.variants
    : randomInt(game.variants);
  const run = {
    id: core.uid(), gameId: game.id, levelId: level.id, userId, mechanic: game.mechanic, practice: level.practice === true,
    createdAt: new Date().toISOString(), expiresAt: Date.now() + level.seconds * 1000, status: 'active',
    variant: level.entries.length ? null : seed + 1, rounds: buildRounds(game, level, seed),
    model: level.model, direction: level.direction, chain: level.chain, chainLength: level.chainLength,
    index: 0, lives: level.lives, pointValue: level.points, earned: 0, score: 0, combo: 0, history: [],
  };
  state.gameRuns.push(run);
  audit(run.practice ? 'Erkin mashq boshlandi' : 'O‘yin boshlandi', { 'o‘yin': game.title, bosqich: level.title, variant: run.variant });
  return runView(run);
}

export function mountGames(app, core) {
  app.get('/api/games', async (req, res) => {
    const state = await core.read(CATALOG_COLLECTIONS);
    const progress = progressFor(state, req.user.id);
    res.json(games.map((game) => studentGame(state, game, progress, req.query?.summary === '1')));
  });

  app.get('/api/games/:gameId', async (req, res) => {
    const game = gameFor(core, req.params.gameId);
    const state = await core.read(CATALOG_COLLECTIONS);
    res.json(studentGame(state, game, progressFor(state, req.user.id), false));
  });

  app.get('/api/admin/games', async (req, res) => {
    core.admin(req);
    const state = await core.read(['gameLevels']);
    res.json(games.map((game) => authorGame(state, game, req.query?.summary === '1')));
  });

  app.get('/api/admin/games/:gameId', async (req, res) => {
    core.admin(req);
    const game = gameFor(core, req.params.gameId);
    const state = await core.read(['gameLevels']);
    res.json(authorGame(state, game, false));
  });

  app.post('/api/admin/games/:gameId/preview', (req, res) => {
    core.admin(req);
    const game = gameFor(core, req.params.gameId);
    const level = readLevel(core, game, req.body ?? {}, null, 1);
    const rounds = buildRounds(game, level, 0);
    const examples = [];
    for (const round of rounds.slice(0, 4)) {
      if (round.board) {
        examples.push(...round.board.clues.slice(0, 4).map(({ clue, length, direction }) => ({ prompt: clue, answer: `${direction}, ${length} ta harf` })));
        continue;
      }
      let detail;
      if (round.base) detail = `${round.mode}, ${round.base} asosi`;
      if (round.source) detail = round.source;
      if (round.first && round.second) detail = `${round.label}, ${round.first.join('')} × ${round.second.join('')}${round.cellIndex < 0 ? '' : `, ${round.cellIndex + 1}-katak`}`;
      const prompt = detail ? `${detail}. ${round.prompt}` : round.prompt;
      const option = round.options.find(({ id }) => id === round.answer)?.label;
      const answer = game.mechanic === 'mikroskop' ? `${option}, ${round.eyepiece * round.objective}×, fokus ${round.focus}` :
        round.explanation ? `${option}. ${round.explanation}` : option;
      examples.push({ prompt, answer });
    }
    res.json({ roundCount: rounds.length, seconds: level.seconds, lives: level.lives, examples });
  });

  app.post('/api/admin/games/:gameId/levels', async (req, res) => {
    core.admin(req);
    const game = gameFor(core, req.params.gameId);
    const level = await core.change(req, (state, audit) => {
      const levels = levelsFor(state, game);
      const lastPosition = state.gameLevels.filter(({ gameId }) => gameId === game.id)
        .reduce((last, { position }) => Math.max(last, position), readyLevels.get(game.id).length);
      const body = req.body ?? {};
      const source = body.copyFrom ? levels.find(({ id }) => id === body.copyFrom) : null;
      if (body.copyFrom && !source) core.error(404, 'Nusxa olinadigan bosqich topilmadi.');
      const value = readLevel(core, game, body, null, lastPosition + 1);
      if (body.image === undefined && source?.image) value.image = source.image;
      state.gameLevels.push(value);
      audit('O‘yin bosqichi qo‘shildi', { 'o‘yin': game.title, bosqich: value.title });
      return levelView({ ...value, position: levels.length + 1 }, true);
    }, LEVEL_WRITES);
    res.status(201).json(level);
  });

  app.put('/api/admin/games/:gameId/levels/:levelId', async (req, res) => {
    core.admin(req);
    const game = gameFor(core, req.params.gameId);
    const level = await core.change(req, (state, audit) => {
      const levels = levelsFor(state, game);
      const previous = levels.find(({ id }) => id === req.params.levelId);
      if (!previous) core.error(404, 'O‘yin bosqichi topilmadi.');
      const stored = state.gameLevels.find(({ id }) => id === previous.id);
      const value = readLevel(core, game, req.body ?? {}, stored ?? previous);
      state.gameLevels = state.gameLevels.filter(({ id }) => id !== value.id);
      state.gameLevels.push(value);
      audit('O‘yin bosqichi tahrirlandi', { 'o‘yin': game.title, bosqich: value.title });
      return levelView({ ...value, position: previous.position, customized: value.builtIn }, true);
    }, LEVEL_WRITES);
    res.json(level);
  });

  app.delete('/api/admin/games/:gameId/levels/:levelId', async (req, res) => {
    core.admin(req);
    const game = gameFor(core, req.params.gameId);
    await core.change(req, (state, audit) => {
      const level = state.gameLevels.find(({ id, gameId }) => id === req.params.levelId && gameId === game.id);
      if (!level) core.error(404, 'Saqlangan o‘yin bosqichi topilmadi.');
      state.gameLevels = state.gameLevels.filter(({ id }) => id !== level.id);
      audit(level.builtIn ? 'Bosqich asl sozlamalariga qaytarildi' : 'O‘yin bosqichi o‘chirildi', { 'o‘yin': game.title, bosqich: level.title });
    }, LEVEL_WRITES);
    res.json({ message: 'Bosqich sozlamalari yangilandi.' });
  });

  app.get('/api/games/:gameId/levels/:levelId/image', async (req, res) => {
    const game = gameFor(core, req.params.gameId);
    const state = await core.read(['gameLevels']);
    const level = levelsFor(state, game).find(({ id }) => id === req.params.levelId);
    if (!level?.image) core.error(404, 'Rasm topilmadi.');
    const image = readImage(core, level.image.data);
    core.download(res, {...image, name: 'oyinga-biriktirilgan-rasm'}, {inline: true});
  });

  app.post('/api/games/:gameId/levels/:levelId/start', async (req, res) => {
    if (req.user.role !== 'student') core.error(403, 'O‘yin natijalari o‘quvchi akkauntida yuritiladi.');
    const game = gameFor(core, req.params.gameId);
    const result = await core.change(req, (state, audit) => {
      const levels = levelsFor(state, game);
      const level = levels.find(({ id }) => id === req.params.levelId);
      if (!level) core.error(404, 'O‘yin bosqichi topilmadi.');
      const own = state.gameRuns.filter(({ userId }) => userId === req.user.id);
      const previous = own.find(({ levelId, status }) => status === 'active' && levelId === level.id);
      const completed = new Set(own.filter(({ status }) => status === 'finished').map(({ levelId }) => levelId));
      if ((!previous || previous.expiresAt <= Date.now()) && !canStart(level, levels, completed)) {
        core.error(403, 'Avval kerakli bosqichni yakunlang.');
      }
      return startRun(core, state, audit, req.user.id, game, level, previous);
    }, GAME_WRITES);
    res.json(result);
  });

  app.post('/api/games/:gameId/practice/start', async (req, res) => {
    if (req.user.role !== 'student') core.error(403, 'Erkin mashqni o‘quvchi hisobida boshlang.');
    const game = gameFor(core, req.params.gameId);
    const level = practiceLevel(game);
    const result = await core.change(req, (state, audit) => {
      const previous = state.gameRuns.find((run) => run.userId === req.user.id && run.levelId === level.id && run.status === 'active');
      return startRun(core, state, audit, req.user.id, game, level, previous);
    }, RUN_WRITES);
    res.json(result);
  });

  app.post('/api/games/runs/:runId/answer', async (req, res) => {
    const result = await core.change(req, (state, audit) => {
      const run = state.gameRuns.find(({ id, userId }) => id === req.params.runId && userId === req.user.id);
      if (!run) core.error(404, 'O‘yin jarayoni topilmadi.');
      expire(run, audit);
      if (run.status !== 'active') return { run: runView(run) };
      const { index, answer } = req.body ?? {};
      if (index !== run.index) return { run: runView(run), message: 'Joriy bosqich yangilandi.' };
      const round = run.rounds[index];
      const correct = checkAnswer(core, run, answer);
      if (correct) {
        run.combo += 1;
        const bonus = run.mechanic === 'refleks' ? Math.min(5, run.combo - 1) * Math.ceil(run.pointValue / 5) : 0;
        run.earned += run.pointValue * (round.weight ?? 1) + bonus;
      } else {
        run.combo = 0;
        run.lives -= 1;
      }
      if (correct || run.mechanic === 'refleks') {
        const choice = round.options?.find(({ id }) => id === answer);
        run.history.push({ index, choice: choice?.id ?? '', label: choice?.label ?? '', correct, group: round.group, explanation: correct ? round.explanation : undefined });
        run.index += 1;
      }
      if (!run.lives) finish(run, 'lost', audit);
      else if (run.index === run.rounds.length) finish(run, 'finished', audit);
      const wrongCells = !correct && run.mechanic === 'krossvord' ? round.board.cells
        .filter((_, cell) => answer[cell] !== round.answer[cell]).map(({ id }) => id) : [];
      const hint = ['hujayra', 'anatomiya', 'zanjir'].includes(run.mechanic) ? round.explanation : '';
      const message = correct ? 'To‘g‘ri javob.' : wrongCells.length
        ? `${wrongCells.length} ta katakdagi harfni tekshiring. Bitta imkoniyat kamaydi.` : 'Xato javob. Bitta imkoniyat kamaydi.';
      return { run: runView(run), message: hint ? `${message} ${hint}` : message, correct, wrongCells };
    }, RUN_WRITES);
    res.json(result);
  });

  app.post('/api/games/runs/:runId/check', async (req, res) => {
    const result = await core.change(req, (state, audit) => {
      const run = state.gameRuns.find(({ id, userId }) => id === req.params.runId && userId === req.user.id);
      if (!run) core.error(404, 'O‘yin jarayoni topilmadi.');
      expire(run, audit);
      return runView(run);
    }, RUN_WRITES);
    res.json(result);
  });
}

import {levelsA} from './game-levels-a.mjs';

const lessonsPerChapter = 10;

function* selections(items, length, repeated, first = 0, picked = []) {
  if (!length) {
    yield picked;
    return;
  }
  for (let index = first; index < items.length; index++) {
    yield* selections(items, length - 1, repeated, index + (repeated ? 0 : 1), [...picked, items[index]]);
  }
}

function chapter(title, intro, focus, choices, minimum = 3, maximum = 5) {
  return {title, intro, focus, choices, minimum, maximum};
}

function lessons(gameId, chapters, key, rules, suffix, {repeated = false, valid = () => true} = {}) {
  const signature = (entries) => JSON.stringify(entries.map(key).sort());
  const seen = new Set(levelsA[gameId].map(({entries}) => signature(entries)));
  return chapters.flatMap(({title, intro, focus, choices, minimum, maximum}) => {
    const bank = repeated ? choices : choices.filter((entry) => !focus.some((anchor) => key(anchor) === key(entry)));
    const variants = new Map();
    for (let size = minimum; size <= maximum; size++) {
      for (const selection of selections(bank, size, repeated)) {
        const entries = [...focus, ...selection];
        const id = signature(entries);
        if (!seen.has(id) && valid(entries)) variants.set(id, entries);
      }
    }
    const candidates = [...variants.entries()];
    if (candidates.length < lessonsPerChapter) throw new Error(`«${title}» bo‘limida mashqlar yetarli emas.`);
    return Array.from({length: lessonsPerChapter}, (_, index) => {
      const [id, entries] = candidates[Math.floor(index * (candidates.length - 1) / (lessonsPerChapter - 1))];
      seen.add(id);
      return {title: `${title} · ${index + 1}-${suffix}`, intro, rules, entries};
    });
  });
}

function markers(gameId, names) {
  const byName = new Map(levelsA[gameId].flatMap(({entries}) => entries).map((entry) => [entry.label, entry]));
  return names.map((name) => {
    const entry = byName.get(name);
    if (!entry) throw new Error(`«${name}» belgisi topilmadi.`);
    return entry;
  });
}

const [wall, membrane, nucleus, cytoplasm, vacuole, tonoplast, chloroplast, mitochondrion, nucleolus, envelope,
  ribosome, roughEr, golgi, smoothEr, channel, peroxisome] = markers('hujayra', [
  'Hujayra devori', 'Plazmatik membrana', 'Yadro', 'Sitoplazma', 'Markaziy vakuola', 'Tonoplast', 'Xloroplast',
  'Mitoxondriya', 'Yadrocha', 'Yadro qobig‘i', 'Ribosoma', 'Donador endoplazmatik to‘r', 'Golji apparati',
  'Silliq endoplazmatik to‘r', 'Plazmodesma', 'Peroksisoma'
]);

const cellChapters = [
  chapter('Hujayra konturi', 'Tashqi tayanch, tanlab o‘tkazuvchi parda va ichkaridagi tuzilmalarni solishtiring.',
    [wall, membrane], [cytoplasm, nucleus, vacuole, tonoplast, channel, envelope, chloroplast, mitochondrion]),
  chapter('Vakuola va hujayra bosimi', 'Vakuoladagi suv va vakuolani o‘rab turgan tonoplastni hujayraning boshqa qismlaridan ajrating.',
    [vacuole, tonoplast], [wall, membrane, chloroplast, cytoplasm, envelope, peroxisome, golgi, channel]),
  chapter('Energiyani o‘zgartirish', 'Yorug‘likdan foydalanish va hujayra nafas olishi qanday tuzilmalarda borishini xaritaga joylang.',
    [chloroplast, mitochondrion], [peroxisome, cytoplasm, ribosome, vacuole, tonoplast, smoothEr, membrane, nucleus]),
  chapter('Yadroning bo‘limlari', 'Yadro, yadrocha va yadro qobig‘i vazifalarini bir-biridan farqlang.',
    [nucleus, nucleolus, envelope], [roughEr, ribosome, cytoplasm, membrane, chloroplast, mitochondrion, golgi, smoothEr]),
  chapter('Oqsil sintezi va tashuv', 'Ribosoma, donador to‘r va Golji apparati bilan bog‘liq oqsil yo‘lini o‘rganing.',
    [ribosome, roughEr, golgi], [nucleolus, envelope, nucleus, vacuole, membrane, mitochondrion, smoothEr, peroxisome]),
  chapter('Membranalar oilasi', 'To‘rning silliq va donador qismlari hamda hujayradagi pardalarga oid belgilarni aniqlang.',
    [roughEr, smoothEr], [membrane, envelope, tonoplast, ribosome, golgi, vacuole, cytoplasm, channel]),
  chapter('Bog‘langan hujayralar', 'Qo‘shni hujayralarni bog‘laydigan kanalni va u o‘tadigan devorni ajrating.',
    [channel, wall], [membrane, cytoplasm, chloroplast, tonoplast, vacuole, golgi, nucleus, mitochondrion]),
  chapter('Fermentlar va reaksiyalar', 'Peroksid parchalanadigan organoidni toping va uni energiya hamda oqsilga oid tuzilmalar bilan solishtiring.',
    [peroxisome, cytoplasm, mitochondrion], [smoothEr, chloroplast, ribosome, golgi, vacuole, tonoplast, envelope, nucleolus]),
  chapter('O‘simlik hujayrasini tahlil qiling', 'Barg hujayrasining chegaralari, ichki muhiti va fotosintezga oid tuzilmalari bo‘yicha yakuniy mashq.',
    [wall, chloroplast, vacuole], [membrane, nucleus, channel, smoothEr, golgi, ribosome, peroxisome, mitochondrion], 4, 6)
];

const [brain, eye, ear, tongue, nose, thyroid, trachea, rightLung, leftLung, heart, diaphragm,
  liver, stomach, pancreas, rightKidney, leftKidney, smallIntestine, largeIntestine, bladder] = markers('anatomiya', [
  'Bosh miya', 'Ko‘z', 'Quloq', 'Til', 'Burun bo‘shlig‘i', 'Qalqonsimon bez', 'Kekirdak', 'O‘ng o‘pka', 'Chap o‘pka',
  'Yurak', 'Diafragma', 'Jigar', 'Oshqozon', 'Oshqozonosti bezi', 'O‘ng buyrak', 'Chap buyrak', 'Ingichka ichak',
  'Yo‘g‘on ichak', 'Siydik pufagi'
]);

const anatomyChapters = [
  chapter('Bosh va bo‘yin sohalari', 'Boshdagi sezgi a’zolarini bo‘yin sohasidagi yo‘llar va bezlardan ajrating.',
    [brain, eye], [ear, tongue, nose, thyroid, trachea, rightLung, stomach, leftLung]),
  chapter('Nafas va harakat', 'O‘pkaga boradigan havo yo‘li va nafasga yordam beruvchi diafragmani xaritaga joylang.',
    [trachea, diaphragm], [nose, rightLung, leftLung, heart, thyroid, liver, stomach, brain]),
  chapter('Ko‘krakdagi a’zolar', 'O‘ng va chap o‘pka, ularning orasidagi yurak va ostidagi diafragmaning o‘rinlarini belgilang.',
    [rightLung, leftLung, heart], [trachea, diaphragm, thyroid, nose, brain, liver, stomach, pancreas]),
  chapter('Og‘izdan ichakka', 'Hazm yo‘li bo‘ylab til, oshqozon va ichaklarning vazifalarini ketma-ket solishtiring.',
    [tongue, stomach, smallIntestine], [largeIntestine, liver, pancreas, diaphragm, nose, bladder, rightKidney, trachea]),
  chapter('Hazm va gormonlar', 'Jigar va oshqozonosti bezining hazmdagi vazifalarini boshqa a’zolar vazifalaridan ajrating.',
    [liver, pancreas], [thyroid, stomach, smallIntestine, largeIntestine, brain, diaphragm, heart, bladder]),
  chapter('Buyraklardan siydik pufagigacha', 'Bel va chanoqda joylashgan ayirish tizimi a’zolarini ajrating.',
    [rightKidney, leftKidney, bladder], [liver, stomach, smallIntestine, largeIntestine, pancreas, heart, diaphragm, brain]),
  chapter('Tananing ikki tomoni', 'Olddan ko‘rsatilgan tanada o‘ng va chap tomonni to‘g‘ri ajrating.',
    [rightLung, leftKidney], [leftLung, rightKidney, liver, stomach, bladder, heart, ear, eye]),
  chapter('Tizimlar birgalikda', 'Nafas, qon aylanishi, hazm va ayirish tizimlarining bir-biriga yaqin belgilarini tanib oling.',
    [heart, diaphragm, smallIntestine], [trachea, rightLung, liver, pancreas, rightKidney, leftKidney, bladder, largeIntestine]),
  chapter('Butun tana xaritasi', 'Boshdan chanoqqacha bo‘lgan turli tizim a’zolarini vazifasi va o‘rni bilan guruhlang.',
    [brain, heart, bladder], [eye, thyroid, trachea, leftLung, liver, stomach, leftKidney, largeIntestine], 4, 6)
];

const dnA = {mode: 'DNK', base: 'A'};
const dnT = {mode: 'DNK', base: 'T'};
const dnG = {mode: 'DNK', base: 'G'};
const dnC = {mode: 'DNK', base: 'C'};
const rnA = {mode: 'RNK', base: 'A'};
const rnU = {mode: 'RNK', base: 'U'};
const rnG = {mode: 'RNK', base: 'G'};
const rnC = {mode: 'RNK', base: 'C'};
const dnaCards = [dnA, dnT, dnG, dnC];
const rnaCards = [rnA, rnU, rnG, rnC];
const allCards = [...dnaCards, ...rnaCards];

const pairingChapters = [
  chapter('Adenin va timinning navbati', 'DNK kartochkalarida A va T ni har ikki yo‘nalishda juftlashni takrorlang.',
    [dnA, dnT], dnaCards, 4, 6),
  chapter('Guanin va sitozinning navbati', 'G va C kartochkalarini DNKning boshqa ikki kartochkasidan ajrating.',
    [dnG, dnC], dnaCards, 4, 6),
  chapter('RNKda uratsilni toping', 'RNK kartochkasini o‘qing va A yoki U uchun mos harfni toping.',
    [rnA, rnU], rnaCards, 4, 6),
  chapter('RNKda G va C ni aniqlang', 'RNKdagi G va C juftligini A va U juftligi bilan taqqoslang.',
    [rnG, rnC], rnaCards, 4, 6),
  chapter('Adenin turini tekshiring', 'A kartochkasining juftini tanlash uchun uning ustidagi DNK yoki RNK yozuviga qarang.',
    [dnA, rnA], [dnA, dnT, rnA, rnU, dnG, rnC], 4, 6),
  chapter('O‘zgarmas juftlik', 'G va C juftligi ikkala kartochka turida qanday ishlashini mashq qiling.',
    [dnG, rnC], [dnG, dnC, rnG, rnC, rnA, dnT], 4, 6),
  chapter('Timin va uratsildan boshlang', 'T va U o‘z kartochkasida qaysi harfni talab qilishini solishtiring.',
    [dnT, rnU], allCards, 4, 6),
  chapter('Kartochka turlari aralashmasi', 'DNK va RNK kartochkalari ko‘ringanida har birini alohida qoida bo‘yicha tekshiring.',
    [dnA, rnC, dnG, rnU], allCards, 4, 6),
  chapter('Barcha belgilar sinovi', 'Oldingi bosqichlardagi kartochkalarni aralashtirib tanlashni mustahkamlang.',
    [dnC, rnA, dnT, rnG], allCards, 5, 6)
];

const mammals = [
  ['Yo‘lbars', 'Carnivora', 'Felidae', 'Panthera', 'Panthera tigris'],
  ['Qoplon', 'Carnivora', 'Felidae', 'Panthera', 'Panthera pardus'],
  ['Yaguar', 'Carnivora', 'Felidae', 'Panthera', 'Panthera onca'],
  ['Gepard', 'Carnivora', 'Felidae', 'Acinonyx', 'Acinonyx jubatus'],
  ['Yevrosiyo silovsini', 'Carnivora', 'Felidae', 'Lynx', 'Lynx lynx'],
  ['Oddiy tulki', 'Carnivora', 'Canidae', 'Vulpes', 'Vulpes vulpes'],
  ['Koyot', 'Carnivora', 'Canidae', 'Canis', 'Canis latrans'],
  ['Oq ayiq', 'Carnivora', 'Ursidae', 'Ursus', 'Ursus maritimus'],
  ['Katta panda', 'Carnivora', 'Ursidae', 'Ailuropoda', 'Ailuropoda melanoleuca'],
  ['Yevrosiyo suvsamuri', 'Carnivora', 'Mustelidae', 'Lutra', 'Lutra lutra']
];

const birds = [
  ['Bankiv tovug‘i', 'Galliformes', 'Phasianidae', 'Gallus', 'Gallus gallus'],
  ['Yovvoyi kurka', 'Galliformes', 'Phasianidae', 'Meleagris', 'Meleagris gallopavo'],
  ['Kulrang g‘oz', 'Anseriformes', 'Anatidae', 'Anser', 'Anser anser'],
  ['Soqov oqqush', 'Anseriformes', 'Anatidae', 'Cygnus', 'Cygnus olor'],
  ['Ko‘k kaptar', 'Columbiformes', 'Columbidae', 'Columba', 'Columba livia'],
  ['Uy chumchug‘i', 'Passeriformes', 'Passeridae', 'Passer', 'Passer domesticus'],
  ['Qishloq qaldirg‘ochi', 'Passeriformes', 'Hirundinidae', 'Hirundo', 'Hirundo rustica'],
  ['Oddiy zag‘izg‘on', 'Passeriformes', 'Corvidae', 'Pica', 'Pica pica'],
  ['Afrika tuyaqushi', 'Struthioniformes', 'Struthionidae', 'Struthio', 'Struthio camelus'],
  ['Burgut', 'Accipitriformes', 'Accipitridae', 'Aquila', 'Aquila chrysaetos']
];

const insects = [
  ['Osiyo asalarisi', 'Hymenoptera', 'Apidae', 'Apis', 'Apis cerana'],
  ['Yer tukli arisi', 'Hymenoptera', 'Apidae', 'Bombus', 'Bombus terrestris'],
  ['Qizil o‘rmon chumolisi', 'Hymenoptera', 'Formicidae', 'Formica', 'Formica rufa'],
  ['Karam kapalagi', 'Lepidoptera', 'Pieridae', 'Pieris', 'Pieris brassicae'],
  ['Monarx kapalagi', 'Lepidoptera', 'Nymphalidae', 'Danaus', 'Danaus plexippus'],
  ['Tut ipak qurti', 'Lepidoptera', 'Bombycidae', 'Bombyx', 'Bombyx mori'],
  ['Yetti nuqtali xonqizi', 'Coleoptera', 'Coccinellidae', 'Coccinella', 'Coccinella septempunctata'],
  ['Kolorado qo‘ng‘izi', 'Coleoptera', 'Chrysomelidae', 'Leptinotarsa', 'Leptinotarsa decemlineata'],
  ['Dala chirildog‘i', 'Orthoptera', 'Gryllidae', 'Gryllus', 'Gryllus campestris'],
  ['Ko‘chmanchi chigirtka', 'Orthoptera', 'Acrididae', 'Locusta', 'Locusta migratoria']
];

function taxonomyLessons() {
  const groups = [
    ['Yirtqich sutemizuvchilar', 'Chordata', 'Mammalia', mammals],
    ['Qushlar', 'Chordata', 'Aves', birds],
    ['Hasharotlar', 'Arthropoda', 'Insecta', insects]
  ];
  const rankSpans = [
    ['Asosiy guruhlar', 'Organizmning keng guruhlarini aniqlang va ularni tur nomiga bog‘lang.', [0, 1, 2, 3, 4, 7]],
    ['Qarindosh guruhlar', 'Tipdan boshlab turkum, oila va urug‘ orasidagi bog‘lanishni toping.', [2, 3, 4, 5, 6, 7]],
    ['To‘liq tasnif', 'Domendan turgacha sakkizta pog‘onani izchil to‘ldiring.', [0, 1, 2, 3, 4, 5, 6, 7]]
  ];
  return rankSpans.flatMap(([span, intro, ranks]) => groups.flatMap(([group, phylum, taxonClass, rows]) =>
    rows.map(([name, order, family, genus, species]) => {
      const taxa = ['Eukaryota', 'Animalia', phylum, taxonClass, order, family, genus, species];
      return {
        title: `${span} · ${name}`,
        intro: `${group}. ${intro}`,
        rules: 'Joriy pog‘onani o‘qing va shu guruhga mos ilmiy nomni tanlang. Har bir nom bir marta ishlatiladi.',
        entries: ranks.map((rank) => ({rank, label: taxa[rank]}))
      };
    })
  ));
}

const [meadow, field, orchard, lake, forest, pasture, polar, marsh, decay] = levelsA.ekotizim.map(({entries}) => entries);
const link = (source, target, hint) => ({source, target, hint});

const orchardWorm = link('Olma mevasi', 'Olma mevaxo‘ri qurti', 'Olma ichiga kirib oziqlanadigan kapalak lichinkasi.');
const gardenTit = link('Bargxo‘r qurtlar', 'Chittak', 'Daraxt shoxlaridan bargxo‘r qurtlarni tutadigan mayda qush.');
const bee = link('Gul nektari', 'Asalari', 'Nektar yig‘adigan, gul changini ham tashiy oladigan hasharot.');
const fox = link('Dala sichqoni', 'Tulki', 'Kemiruvchilarni ovlay oladigan qizg‘ish rangli itsimon hayvon.');
const falcon = link('Ochiq daladagi mayda qush', 'Lochin', 'Mayda qushlarni havoda tuta oladigan yirtqich.');
const boar = link('Yerga tushgan eman yong‘og‘i', 'Yovvoyi cho‘chqa', 'Tumshug‘i bilan yerni titib oziqa qidiradigan o‘rmon sutemizuvchisi.');
const woodpecker = link('Daraxt po‘stlog‘i ostidagi hasharot lichinkasi', 'Qizilishton', 'Tumshug‘i bilan daraxtni cho‘qib oziqa topadigan qush.');
const deer = link('Yosh daraxt novdasi', 'Yelik', 'Yumshoq novdalar bilan oziqlana oladigan bug‘ularga mansub o‘rmon hayvoni.');
const duck = link('Mayda suv shillig‘i', 'Yovvoyi o‘rdak', 'Sayoz suvdan mayda umurtqasiz suv hayvonlarini ham terib yeydigan suzuvchi qush.');
const goose = link('Qirg‘oqdagi yosh o‘t', 'Yovvoyi g‘oz', 'Qirg‘oqda o‘tlaydigan, bo‘yni uzunroq suv qushi.');
const squid = link('Antarktika krilli', 'Kichik kalmar', 'Krillni tutib oziqlana oladigan cho‘ziq tanali boshoyoqli mollyuska.');
const seal = link('Antarktika balig‘i', 'Ueddell tyuleni', 'Muz ostidagi suvda baliq ovlay oladigan tyulen.');
const seabird = link('Antarktika krilli', 'Antarktika bo‘ronqushi', 'Suv yuzasiga yaqin krill bilan oziqlana oladigan uchar dengiz qushi.');
const seaCoast = [
  link('Qirg‘oq suvo‘ti', 'Dengiz kirpisi', 'Tikanli tanali, suvo‘tini qirib iste’mol qiladigan dengiz hayvoni.'),
  link('Suvda suzuvchi mayda qisqichbaqalar', 'Sardina', 'Ko‘pincha to‘da bo‘lib suzadigan mayda dengiz baliqlaridan biri.'),
  link('Sardina', 'Tunets', 'Mayda to‘da baliqlarini ovlaydigan tez suzuvchi yirik baliq.'),
  link('Mayda dengiz balig‘i', 'Delfin', 'O‘pkasi bilan nafas oladigan, baliq ovlovchi dengiz sutemizuvchisi.'),
  link('Qirg‘oqdagi qisqichbaqa', 'Sakkizoyoq', 'O‘lja sifatida qisqichbaqalarni tutadigan sakkiz qo‘lli boshoyoqli.'),
  link('Dengiz midiyasi', 'Dengiz yulduzi', 'Ko‘p turlari ikki pallali mollyuskalarni iste’mol qiladigan nursimon hayvon.'),
  link('Dengizdagi organik qoldiq zarralari', 'Dengizdagi parchalovchi bakteriya', 'Organik qoldiq moddalarini parchalashda qatnashadigan mikroskopik organizm.'),
  link('Suvda erkin suzuvchi fitoplankton', 'Midiya', 'O‘zidan o‘tgan suvdagi mayda oziqa zarralarini suzib oluvchi ikki pallali mollyuska.')
];

const ecologyChapters = [
  chapter('Bog‘dagi oziqlanish yo‘llari', 'Bog‘dagi o‘simlik shirasidan mevagacha bo‘lgan oziqa manbalarini ularni iste’mol qiladigan organizmlar bilan bog‘lang.',
    [orchard[0]], [...orchard, orchardWorm, gardenTit, bee, meadow[3]], 3, 5),
  chapter('Dala oziq tarmog‘i', 'Daladagi don, kemiruvchi va qushlar orqali o‘tadigan oziq aloqalarini birlashtiring.',
    [field[0]], [...field, fox, falcon, meadow[0], meadow[1], bee], 3, 6),
  chapter('O‘tloq va yaylov tarmog‘i', 'O‘t, hasharot, sutemizuvchi va organik qoldiqdan boshlanadigan yo‘llarni toping.',
    [pasture[0]], [...pasture, ...meadow, orchard[1]], 3, 6),
  chapter('O‘rmondagi oziq manbalari', 'Eman yong‘og‘i, novda, o‘rmon hasharotlari va chiriyotgan yog‘ochni iste’mol qiluvchilar bilan bog‘lang.',
    [forest[0]], [...forest, boar, woodpecker, deer, gardenTit], 3, 6),
  chapter('Nam qirg‘oqdagi oziqa', 'Sayoz suvda va qirg‘oqda uchraydigan oziqa manbalarining turli iste’molchilarini toping.',
    [marsh[0]], [...marsh, duck, goose, lake[0], meadow[2]], 3, 6),
  chapter('Ko‘lda energiya yo‘li', 'Suvda muallaq suzadigan mayda organizmlardan baliq va qirg‘oq qushlarigacha bo‘lgan bog‘lanishlarni quring.',
    [lake[0]], [...lake, marsh[0], marsh[1], marsh[3], duck, goose], 3, 6),
  chapter('Antarktika oziq tarmog‘i', 'Sovuq dengizdagi suvo‘tlar va krilldan sutemizuvchilar va qushlargacha oziq aloqalarini tahlil qiling.',
    [polar[0]], [...polar, squid, seal, seabird], 3, 6),
  chapter('Dengiz qirg‘og‘i aloqalari', 'Dengiz qirg‘og‘idagi suvo‘tlardan qirg‘oq mollyuskalari va yirik suzuvchilargacha bo‘lgan oziq yo‘llarini quring.',
    [seaCoast[0]], seaCoast, 3, 6),
  chapter('Organik qoldiqlarning aylanishi', 'O‘lik qoldiqlarni yutadigan hayvonlar bilan organik moddalarni parchalovchi organizmlarni ajrating.',
    [decay[0], decay[1]], [...decay, orchard[3], pasture[3], polar[4], field[3], lake[3]], 3, 6)
];

const targetSet = (entries) => new Set(entries.map(({target}) => target)).size;
const markerRules = 'Berilgan nomni o‘qing, xaritada vazifasi va joylashuvi mos keladigan raqamni tanlang. Pastdagi ro‘yxatdan ham tanlash mumkin.';
const anatomyRules = 'Tana old tomondan ko‘rsatilgan. Tananing o‘ng tomoni ekranning chapiga to‘g‘ri keladi. A’zo vazifasiga mos belgini tanlang.';
const pairingRules = 'Har kartochkani alohida juftlang. DNKda A–T, RNKda A–U, har ikki turda G–C jufti ishlatiladi.';
const ecologyRules = 'Aloqa oziqa manbaidan uni iste’mol qiluvchi yoki parchalovchi jonzot tomon boradi. Ishoraga aniq mos javobni belgilang.';

export const extraLevelsA = {
  hujayra: lessons('hujayra', cellChapters, ({label}) => label, markerRules, 'xarita'),
  komplementarlik: lessons('komplementarlik', pairingChapters, ({mode, base}) => `${mode} ${base}`, pairingRules, 'mashq', {repeated: true}),
  sistematika: taxonomyLessons(),
  anatomiya: lessons('anatomiya', anatomyChapters, ({label}) => label, anatomyRules, 'xarita'),
  ekotizim: lessons('ekotizim', ecologyChapters, ({source, target}) => `${source} → ${target}`, ecologyRules, 'tarmoq',
    {valid: (entries) => targetSet(entries) === entries.length})
};

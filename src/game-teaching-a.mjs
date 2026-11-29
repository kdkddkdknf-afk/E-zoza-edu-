const animalParts = {
  membrane: ['Plazmatik membrana', 'Hujayraning tashqi pardasi. Moddalar kirishi va chiqishini boshqaradi.', 15, 43],
  cytoplasm: ['Sitoplazma', 'Organoidlar joylashgan va ko‘p reaksiyalar boradigan ichki muhit.', 39, 76],
  nucleus: ['Yadro', 'Xromosomalar joylashgan markaziy soha.', 44, 36],
  nucleolus: ['Yadrocha', 'Yadro ichida ribosoma bo‘laklari yig‘iladigan nuqta.', 48, 43],
  envelope: ['Yadro qobig‘i', 'Yadro va sitoplazma chegarasidagi ikki qavatli parda.', 34, 35],
  mitochondrion: ['Mitoxondriya', 'Hujayra nafas olishi va ATF hosil bo‘lishida qatnashadi.', 24, 63],
  roughEr: ['Donador endoplazmatik to‘r', 'Yadroga yaqin, sirtida ribosomalar ko‘rinadigan membranalar.', 61, 28],
  smoothEr: ['Silliq endoplazmatik to‘r', 'Sirtida ribosomalar bo‘lmagan, lipid almashinuvida qatnashadigan to‘r.', 69, 45],
  ribosome: ['Ribosoma', 'Aminokislotalarni oqsil zanjiriga ulaydigan zarracha.', 22, 29],
  golgi: ['Golji apparati', 'Moddalarni saralaydigan va pufakchalarga joylaydigan yassi qopchalar.', 65, 65],
  lysosome: ['Lizosoma', 'Eskirgan hujayra qismlarini parchalashda qatnashadigan pufakcha.', 77, 57],
  peroxisome: ['Peroksisoma', 'Vodorod peroksidni parchalovchi fermentlari bor organoid.', 52, 76],
  centrosome: ['Sentrosoma', 'Yadroga yaqin mikronaychalarni tartibga soluvchi markaz.', 52, 54],
  vesicle: ['Tashuvchi pufakcha', 'Membrana bilan o‘ralgan kichik qopcha. Moddalarni hujayra ichida tashiydi.', 82, 37],
  cytoskeleton: ['Sitoskelet', 'Hujayra shaklini saqlashga yordam beradigan oqsil tolalari tarmog‘i.', 35, 58]
};

const animalRules = 'Hayvon hujayrasi chizmasidagi raqamlangan joylardan tuzilmaning vazifasi va joyiga mos belgini tanlang.';
const animalChapters = [
  {
    first: 26, title: 'Hayvon hujayrasining tuzilishi',
    intro: 'Hayvon hujayrasidagi tashqi parda, yadro va sentrosomani boshqa tuzilmalar bilan solishtiring.',
    focus: ['membrane', 'nucleus', 'centrosome'],
    tasks: [
      ['cytoplasm', 'mitochondrion'],
      ['envelope', 'nucleolus', 'ribosome'],
      ['roughEr', 'smoothEr', 'golgi'],
      ['lysosome', 'vesicle', 'cytoskeleton'],
      ['envelope', 'mitochondrion', 'ribosome', 'peroxisome']
    ]
  },
  {
    first: 46, title: 'Hayvon hujayrasida moddalar tashilishi',
    intro: 'Tashuvchi pufakcha va Golji apparatini oqsil sintezi va saralash bilan bog‘lang.',
    focus: ['vesicle', 'golgi'],
    tasks: [
      ['roughEr', 'ribosome', 'nucleus'],
      ['membrane', 'cytoplasm', 'smoothEr'],
      ['lysosome', 'peroxisome', 'mitochondrion'],
      ['roughEr', 'nucleolus', 'envelope', 'ribosome'],
      ['smoothEr', 'membrane', 'centrosome', 'cytoskeleton']
    ]
  },
  {
    first: 66, title: 'Hayvon hujayrasida energiya va parchalanish',
    intro: 'Mitoxondriya, lizosoma va peroksisoma alohida vazifalarni bajaradi. Ularning joylarini ajrating.',
    focus: ['mitochondrion', 'lysosome', 'peroxisome'],
    tasks: [
      ['membrane', 'cytoplasm'],
      ['smoothEr', 'nucleus', 'envelope'],
      ['roughEr', 'golgi', 'ribosome'],
      ['nucleolus', 'centrosome', 'cytoskeleton'],
      ['vesicle', 'smoothEr', 'nucleus', 'ribosome']
    ]
  },
  {
    first: 86, title: 'Hayvon hujayrasining ichki tayanchi',
    intro: 'Sentrosoma, sitoskelet va yadro tuzilmalarini chizmada mustaqil belgilang.',
    focus: ['centrosome', 'cytoskeleton', 'envelope'],
    tasks: [
      ['membrane', 'nucleus', 'cytoplasm'],
      ['nucleolus', 'ribosome', 'roughEr'],
      ['lysosome', 'vesicle', 'golgi'],
      ['smoothEr', 'mitochondrion', 'peroxisome'],
      ['nucleus', 'mitochondrion', 'vesicle', 'golgi', 'ribosome']
    ]
  }
];

const animalStages = new Map(animalChapters.flatMap(({first, title, intro, focus, tasks}) =>
  tasks.map((task, index) => [first + index, {
    title: `${title} · ${index + 1}-xarita`, intro, rules: animalRules, model: 'animal',
    entries: [...focus, ...task].map((name) => {
      const [label, hint, x, y] = animalParts[name];
      return {label, hint, x, y};
    })
  }])
));

export const animalEntries = Object.values(animalParts).map(([label, hint, x, y]) => ({label, hint, x, y}));

const plants = [
  ['Kungaboqar', 'Magnoliopsida', 'Asterales', 'Asteraceae', 'Helianthus', 'Helianthus annuus'],
  ['Ekiladigan no‘xat', 'Magnoliopsida', 'Fabales', 'Fabaceae', 'Pisum', 'Pisum sativum'],
  ['Oddiy loviya', 'Magnoliopsida', 'Fabales', 'Fabaceae', 'Phaseolus', 'Phaseolus vulgaris'],
  ['Pomidor', 'Magnoliopsida', 'Solanales', 'Solanaceae', 'Solanum', 'Solanum lycopersicum'],
  ['Uy olmasi', 'Magnoliopsida', 'Rosales', 'Rosaceae', 'Malus', 'Malus domestica'],
  ['Itburun na’matagi', 'Magnoliopsida', 'Rosales', 'Rosaceae', 'Rosa', 'Rosa canina'],
  ['Makkajo‘xori', 'Liliopsida', 'Poales', 'Poaceae', 'Zea', 'Zea mays'],
  ['Yumshoq bug‘doy', 'Liliopsida', 'Poales', 'Poaceae', 'Triticum', 'Triticum aestivum'],
  ['Bosh piyoz', 'Liliopsida', 'Asparagales', 'Amaryllidaceae', 'Allium', 'Allium cepa']
].map(([name, ...ranks]) => [name, 'Plantae', 'Tracheophyta', ...ranks]);

const fungi = [
  ['Ikki sporali shampinyon', 'Basidiomycota', 'Agaricomycetes', 'Agaricales', 'Agaricaceae', 'Agaricus', 'Agaricus bisporus'],
  ['Ustritsa qo‘ziqorini', 'Basidiomycota', 'Agaricomycetes', 'Agaricales', 'Pleurotaceae', 'Pleurotus', 'Pleurotus ostreatus'],
  ['Oddiy morel', 'Ascomycota', 'Pezizomycetes', 'Pezizales', 'Morchellaceae', 'Morchella', 'Morchella esculenta'],
  ['Oq qo‘ziqorin', 'Basidiomycota', 'Agaricomycetes', 'Boletales', 'Boletaceae', 'Boletus', 'Boletus edulis'],
  ['Oddiy tulkicha qo‘ziqorini', 'Basidiomycota', 'Agaricomycetes', 'Cantharellales', 'Cantharellaceae', 'Cantharellus', 'Cantharellus cibarius'],
  ['Arslon yoli qo‘ziqorini', 'Basidiomycota', 'Agaricomycetes', 'Russulales', 'Hericiaceae', 'Hericium', 'Hericium erinaceus'],
  ['Quloqsimon qo‘ziqorin', 'Basidiomycota', 'Agaricomycetes', 'Auriculariales', 'Auriculariaceae', 'Auricularia', 'Auricularia auricula-judae'],
  ['Oq tremella', 'Basidiomycota', 'Tremellomycetes', 'Tremellales', 'Tremellaceae', 'Tremella', 'Tremella fuciformis'],
  ['Shiitake', 'Basidiomycota', 'Agaricomycetes', 'Agaricales', 'Omphalotaceae', 'Lentinula', 'Lentinula edodes']
].map(([name, ...ranks]) => [name, 'Fungi', ...ranks]);

const microorganisms = [
  ['Oddiy xlorella', 'Plantae', 'Chlorophyta', 'Trebouxiophyceae', 'Chlorellales', 'Chlorellaceae', 'Chlorella', 'Chlorella vulgaris'],
  ['Bir hujayrali xlamidomonada', 'Plantae', 'Chlorophyta', 'Chlorophyceae', 'Chlamydomonadales', 'Chlamydomonadaceae', 'Chlamydomonas', 'Chlamydomonas reinhardtii'],
  ['Koloniyali volvoks', 'Plantae', 'Chlorophyta', 'Chlorophyceae', 'Chlamydomonadales', 'Volvocaceae', 'Volvox', 'Volvox carteri'],
  ['Sho‘r suv dunaliellasi', 'Plantae', 'Chlorophyta', 'Chlorophyceae', 'Chlamydomonadales', 'Dunaliellaceae', 'Dunaliella', 'Dunaliella salina'],
  ['Tetradesmus suvo‘ti', 'Plantae', 'Chlorophyta', 'Chlorophyceae', 'Sphaeropleales', 'Scenedesmaceae', 'Tetradesmus', 'Tetradesmus obliquus'],
  ['Rafidoselis suvo‘ti', 'Plantae', 'Chlorophyta', 'Chlorophyceae', 'Sphaeropleales', 'Selenastraceae', 'Raphidocelis', 'Raphidocelis subcapitata'],
  ['Non xamirturushi', 'Fungi', 'Ascomycota', 'Saccharomycetes', 'Saccharomycetales', 'Saccharomycetaceae', 'Saccharomyces', 'Saccharomyces cerevisiae'],
  ['Bo‘linuvchi xamirturush', 'Fungi', 'Ascomycota', 'Schizosaccharomycetes', 'Schizosaccharomycetales', 'Schizosaccharomycetaceae', 'Schizosaccharomyces', 'Schizosaccharomyces pombe'],
  ['Sut xamirturushi', 'Fungi', 'Ascomycota', 'Saccharomycetes', 'Saccharomycetales', 'Saccharomycetaceae', 'Kluyveromyces', 'Kluyveromyces lactis']
];

const taxonomyStages = new Map([
  [26, 'O‘simliklar tasnifi', 'Sinf uchun maktabda uchraydigan bir pallali va ikki pallali o‘simlik guruhlari qo‘llanadi.', plants],
  [51, 'Zamburug‘lar tasnifi', 'Zamburug‘ning bo‘limi, sinfi, turkumi va oilasini ilmiy atamalar bilan bog‘lang.', fungi],
  [81, 'Mikroskopik organizmlar tasnifi', 'Mikroskopik yashil suvo‘tlari va xamirturushlar alohida guruhlarga mansub.', microorganisms]
].flatMap(([first, topic, intro, organisms]) =>
  organisms.map(([name, ...ranks], index) => {
    const direction = index % 2 ? 'narrow' : 'broad';
    const rules = direction === 'broad'
      ? 'Domendan boshlang va tur nomigacha eng kengdan eng tor guruhga o‘ting.'
      : 'Turdan boshlang va domen nomigacha eng tor guruhdan eng keng guruhga o‘ting.';
    return [first + index, {
      title: `${topic} · ${name}`, intro, rules, direction,
      entries: ['Eukaryota', ...ranks].map((label, rank) => ({label, rank}))
    }];
  })
));

function chain(title, intro, organisms, hints) {
  return {
    title, intro, chain: true,
    rules: 'Zanjir produsentdan boshlanadi. Har bir organizm uchun undan oziqlanadigan navbatdagi jonzotni tanlang.',
    entries: hints.map((hint, index) => ({source: organisms[index], target: organisms[index + 1], hint}))
  };
}

export const chainStages = new Map([
  [1, chain('Bedadan laylakkacha', 'O‘tloqdagi yashil o‘simlikdan boshlanadigan oziq zanjirini to‘ldiring.',
    ['Beda', 'Chigirtka', 'Qurbaqa', 'Laylak', 'Qoldiq parchalovchi zamburug‘'], [
      'Beda bargini kemiradigan sakrovchi hasharotni toping.',
      'Chigirtkani tili bilan tutadigan amfibiyani tanlang.',
      'Qurbaqani ovlaydigan uzun oyoqli qushni toping.',
      'Laylak nobud bo‘lgach uning organik qoldiqlarini parchalashi mumkin bo‘lgan organizmni toping.'
    ])],
  [2, chain('Ko‘lning yashil boshlanishi', 'Mayda suv produsentidan chuchuk suv yirtqichigacha boradigan zanjirni quring.',
    ['Fitoplankton', 'Dafniya', 'Mayda ko‘l balig‘i', 'Cho‘rtan baliq', 'Suvdagi parchalovchi bakteriya'], [
      'Fitoplanktonni suvdan suzib olib yutadigan mayda qisqichbaqasimonni toping.',
      'Dafniya bilan oziqlana oladigan mayda umurtqalini tanlang.',
      'Mayda baliqlarni ovlaydigan uzun tanali chuchuk suv yirtqichini toping.',
      'Cho‘rtan nobud bo‘lgach uning to‘qimalarini suvda parchalovchi mikroskopik organizmni tanlang.'
    ])],
  [26, chain('O‘tloqdan osmonga', 'O‘tloqdagi produsentdan osmondagi ilonxo‘r yirtqichgacha ketma-ket ulanishni tuzing.',
    ['Yaylov o‘ti', 'Dala chigirtkasi', 'Hasharotxo‘r kaltakesak', 'Kaltakesakxo‘r ilon', 'Ilonxo‘r burgut'], [
      'Yaylov o‘tini kemiradigan sakrovchi hasharotni tanlang.',
      'Chigirtkani tutadigan to‘rt oyoqli sudralib yuruvchini toping.',
      'Kaltakesak bilan oziqlana oladigan oyoqsiz sudralib yuruvchini tanlang.',
      'Ilonlarni ovlaydigan uzun qanotli kunduzgi yirtqichni toping.'
    ])],
  [27, chain('Bargdan yirtqich qushgacha', 'O‘simlik, kapalak lichinkasi va o‘rmon qushlarini bitta zanjirga ulang.',
    ['Daraxt bargi', 'Bargxo‘r kapalak qurti', 'Chittak', 'Qirg‘iy', 'Tuproqdagi qoldiq parchalovchi bakteriya'], [
      'Daraxt bargini kemiradigan kapalak lichinkasini tanlang.',
      'Qurtlarni daraxt shoxlaridan tutadigan mayda qushni toping.',
      'Chittak singari mayda qushlarni ovlay oladigan kunduzgi yirtqichni tanlang.',
      'Qirg‘iy nobud bo‘lgach uning organik qoldiqlarini tuproqda parchalashi mumkin bo‘lgan mikroorganizmdan davom eting.'
    ])],
  // https://www.nps.gov/sagu/planyourvisit/upload/Jr-Ranger-Booklet-2025_508.pdf
  [45, chain('Sonora cho‘lidagi oziq yo‘li', 'Cho‘l o‘tlaridan qushgacha boradigan oziq zanjirini tuzing.',
    ['Cho‘l o‘ti', 'Cho‘l chigirtkasi', 'Tikanli kaltakesak', 'Yo‘l yuguruvchi qush'], [
      'Cho‘l o‘tini kemiradigan sakrovchi hasharotni toping.',
      'Chigirtka bilan oziqlanadigan tikanli sudralib yuruvchini toping.',
      'Mayda kaltakesaklarni tutadigan, yerda tez yuguruvchi qushni tanlang.'
    ])],
  [61, chain('Antarktika suvlarida', 'Antarktika oziq zanjirini suvdagi produsentdan yirik dengiz yirtqichigacha tuzing.',
    ['Dengiz fitoplanktoni', 'Antarktika krilli', 'Adeli pingvini', 'Dengiz qoploni', 'Kosatka'], [
      'Fitoplankton bilan oziqlanadigan dengiz qisqichbaqasimonini tanlang.',
      'Krillni suv ostida tutadigan uchmaydigan qushni toping.',
      'Pingvinlarni ovlay oladigan dog‘li tyulenni tanlang.',
      'Tyulenlarni ovlay oladigan qora-oq tusli tishli kitsimonni toping.'
    ])],
  [62, chain('Dengiz yuzasidan delfingacha', 'Ochiq dengizda mikroskopik produsentdan yirik baliqxo‘r sutemizuvchigacha yo‘l toping.',
    ['Dengiz fitoplanktoni', 'O‘txo‘r eshkakoyoqli', 'Sardina', 'Baliqxo‘r delfin', 'Dengizdagi qoldiq parchalovchi bakteriya'], [
      'Fitoplanktonni yeydigan mayda plankton qisqichbaqasimonini tanlang.',
      'Mayda plankton hayvonlarini yeydigan to‘da baliqlaridan birini toping.',
      'Sardina kabi mayda baliqlarni tutadigan dengiz sutemizuvchisini tanlang.',
      'Delfin qoldig‘idagi organik moddani suvda parchalovchi mikroorganizmni toping.'
    ])]
]);

export function adjustTeachingLevel(gameId, stage, position) {
  const adjusted = gameId === 'hujayra' ? animalStages.get(position)
    : gameId === 'sistematika' ? taxonomyStages.get(position)
      : gameId === 'ekotizim' ? chainStages.get(position) : undefined;
  if (gameId === 'ekotizim' && !adjusted) {
    const topic = `${stage.title} ${stage.intro}`.toLocaleLowerCase('uz');
    const region = /antarkt|dengiz/u.test(topic) ? (position % 2 ? 61 : 62)
      : /ko.l|botqoq|suv/u.test(topic) ? 2 : /o.rmon|daraxt/u.test(topic) ? 27 : /cho.l/u.test(topic) ? 45 : (position % 2 ? 1 : 26);
    const chain = chainStages.get(region);
    const links = chain.entries.slice(0, position <= 25 ? 2 : position <= 60 ? 3 : 4);
    const extra = stage.entries.filter((entry) => !links.some((link) => link.source === entry.source && link.target === entry.target));
    return { ...stage, chain: true, chainLength: links.length, entries: [...links, ...extra],
      rules: 'Avval produsentdan boshlanadigan zanjirni tuzing. Keyin qolgan oziq aloqalarini ishoraga qarab toping.' };
  }
  return adjusted ? {...stage, ...adjusted} : stage;
}

import { levelsB } from './game-levels-b.mjs';

const stagesPerChapter = 10;
const chapterTitle = (chapter, task) => `${chapter} · ${task + 1}-mashq`;

function combinations(pool, length) {
  const results = [];
  const current = [];
  function collect(start) {
    if (current.length === length) {
      results.push([...current]);
      return;
    }
    const last = pool.length - (length - current.length);
    for (let index = start; index <= last; index++) {
      current.push(pool[index]);
      collect(index + 1);
      current.pop();
    }
  }
  collect(0);
  return results;
}

const signature = (rows, key) => JSON.stringify(rows.map(key).sort());
const usedSets = (game, key) => new Set(levelsB[game].map(({ entries }) => signature(entries, key)));

function chooseSets(candidates, key, used) {
  const available = candidates.map((entries) => ({ entries, keys: entries.map(key), id: signature(entries, key) }));
  const results = [];
  const counts = new Map();
  while (results.length < stagesPerChapter) {
    let best;
    let lowestScore = Infinity;
    for (const item of available) {
      if (used.has(item.id)) continue;
      const repetition = item.keys.reduce((total, value) => total + (counts.get(value) ?? 0), 0);
      if (repetition < lowestScore) {
        best = item;
        lowestScore = repetition;
      }
    }
    if (!best) throw new Error('Bu mavzu uchun noyob topshiriqlar yetarli emas.');
    used.add(best.id);
    for (const value of best.keys) counts.set(value, (counts.get(value) ?? 0) + 1);
    results.push(best.entries);
  }
  return results;
}

// Virtual Punnett jadvallari. Barcha masalalarda bitta belgi va to‘liq dominantlik modeli ishlatiladi.
const peaTraits = [
  ['Donning shakli', 'No‘xat donining shakli', 'yumaloq', 'burishgan', 'Don shakli uchun yumaloq va burishgan belgilarni solishtiring.'],
  ['Donning rangi', 'No‘xat donining rangi', 'sariq', 'yashil', 'Sariq va yashil don bergan ikki chatishtirish natijalarini taqqoslang.'],
  ['Gulning rangi', 'No‘xat gulining rangi', 'binafsha', 'oq', 'Gul rangini aniqlash uchun genotipdan fenotipga o‘ting.'],
  ['Dukkakning shakli', 'No‘xat dukkagining shakli', 'to‘liq', 'siqilgan', 'Ikki jadvalda dukkak shakli qanday namoyon bo‘lishini hisoblang.'],
  ['Dukkakning rangi', 'Yetilmagan no‘xat dukkagining rangi', 'yashil', 'sariq', 'Yetilmagan dukkakda yashil belgi dominant. Don rangidagi model bilan adashtirmang.'],
  ['Gullarning joylashuvi', 'No‘xat gulining joylashuvi', 'yon tomonda', 'uchida', 'Gullar poya yonida yoki uchida chiqishini ikki jadval bo‘yicha hisoblang.'],
  ['Poyaning bo‘yi', 'No‘xat poyasining bo‘yi', 'baland', 'past', 'Poyasi baland yoki past bo‘lgan avlod ulushini hisoblang.'],
];
const parentPairs = [['AA', 'Aa'], ['AA', 'aa'], ['Aa', 'Aa'], ['Aa', 'aa'], ['AA', 'AA'], ['aa', 'aa']];

function crossesFor(trait) {
  const [, label, dominant, recessive] = trait;
  return parentPairs.map(([first, second]) => ({ label, dominant, recessive, first, second }));
}

const crossKey = ({ label, first, second }) => `${label} ${[first, second].sort().join(' × ')}`;
const crossLabel = ({ first, second }) => `${first} × ${second}`;

function geneticsStages() {
  const used = usedSets('genetika', crossKey);
  const summarize = (entries) => entries.map(crossLabel).join(' va ');
  const chapters = peaTraits.map(([chapter, , , , intro], index) =>
    chooseSets(combinations(crossesFor(peaTraits[index]), 2), crossKey, used).map((entries, task) => ({
      title: chapterTitle(chapter, task),
      intro: `${intro} Ota-ona juftlari ${summarize(entries)}.`,
      rules: 'Har katakka qator va ustundan bittadan allel oling. Har jadval uchun dominant va retsessiv kataklar nisbatini alohida belgilang.',
      entries,
    })));
  const traitPools = peaTraits.map(crossesFor);
  const combined = [0, 2, 4].flatMap((trait) => traitPools[trait].map((entry, index) =>
    [entry, traitPools[trait + 1][(index + 2) % parentPairs.length], traitPools[6][(index + trait) % parentPairs.length]]));
  const comprehensive = [1, 3, 5].flatMap((trait) => traitPools[trait].map((entry, index) =>
    [entry, traitPools[(trait + 2) % peaTraits.length][(index + 1) % parentPairs.length], traitPools[(trait + 3) % peaTraits.length][(index + 3) % parentPairs.length]]));
  return [...chapters.flat(), ...[
    ['Uch mustaqil belgi', 'Don, gul, dukkak yoki poya bo‘yicha uchta alohida masalani yeching.', combined],
    ['Mendel yakuniy to‘plami', 'Uchta jadvalda avlod ulushlarini hisoblab, qaysi chatishtirishda retsessiv belgi chiqishini tekshiring.', comprehensive],
  ].flatMap(([chapter, intro, candidates]) => chooseSets(candidates, crossKey, used).map((entries, task) => ({
    title: chapterTitle(chapter, task), intro,
    rules: 'Yangi jadvalga o‘tganda ota-ona genotiplarini qayta o‘qing. Har bir nisbatning jami to‘rtta katak bo‘ladi.', entries,
  })))];
}

// Ko‘paytirish yoki namuna tayyorlash amallarini talab qilmaydigan virtual preparatlar.
const oldSlides = new Map(levelsB.mikroskop.flatMap(({ entries }) => entries).map((row) => [row.label, row]));
const importedSlide = (label) => oldSlides.get(label);
const slide = (label, hint, theme, eyepiece, objective, focus) => ({ label, hint, theme, eyepiece, objective, focus });
const slideCatalog = {
  onion: importedSlide('Piyoz epidermisi'), stomata: importedSlide('Barg og‘izchasi'), pollen: importedSlide('O‘simlik changi'),
  starch: importedSlide('Kartoshkadagi kraxmal donalari'), elodea: importedSlide('Elodeya bargi'), xylem: importedSlide('O‘simlik ksilemasi'),
  palisade: importedSlide('Bargning ustunsimon to‘qimasi'), muscle: importedSlide('Skelet mushagi'),
  redCell: importedSlide('Sutemizuvchining qizil qon hujayrasi'), epithelium: importedSlide('Yassi epiteliy'),
  fat: importedSlide('Yog‘ to‘qimasi'), neuron: importedSlide('Neyron'), euglena: importedSlide('Evglena'),
  paramecium: importedSlide('Infuzoriya'), amoeba: importedSlide('Amyoba'),
  hair: slide('Ildiz tukchasi', 'Ildiz yuzasidagi bitta hujayradan tashqariga cho‘zilgan ingichka o‘simta ko‘rinadi.', 'fiber', 10, 10, 31),
  cork: slide('Po‘kak to‘qimasi', 'Bir-biriga yaqin ko‘pburchak devorlar asalarilar uyasiga o‘xshaydi. Yetilgan hujayralarda tirik ichki qism ko‘rinmaydi.', 'brick', 5, 4, 55),
  wax: slide('Barg kutikulasi', 'Barg epidermisining tashqi tomonida suv yo‘qotilishini kamaytiradigan uzluksiz mumsimon yupqa qavat bor.', 'fiber', 10, 10, 48),
  trichome: slide('Barg tukchasi', 'Barg yuzasidan chiqib turgan sirt o‘simtasi ko‘rinadi. U ildizda joylashmagan.', 'fiber', 5, 10, 72),
  spongy: slide('Bargning g‘ovak to‘qimasi', 'Turli shakldagi yashil hujayralar orasida ancha katta havo bo‘shliqlari bor.', 'green', 10, 10, 56),
  vascular: slide('Poyaning o‘tkazuvchi tutami', 'Poya kesimida suv va organik modda tashuvchi ikki to‘qima bitta guruhda ko‘rinadi.', 'oval', 5, 4, 43),
  ferns: slide('Qirqquloq sporasi', 'Barg orqasidagi sporangiylarda hosil bo‘ladigan mayda, bir hujayrali ko‘payish birligi.', 'dots', 10, 10, 66),
  sporangium: slide('Qirqquloq sporangiyi', 'Qirqquloq bargi ostidagi mayda qopchada ko‘payish uchun xizmat qiluvchi ko‘p zarralar ko‘rinadi.', 'oval', 10, 4, 47),
  globules: slide('Sutdagi yog‘ tomchilari', 'Suyuqlikda tarqalgan turli kattalikdagi yumaloq tomchilar oziqa tarkibidagi yog‘ni ko‘rsatadi.', 'dots', 10, 10, 51),
  plantParenchyma: slide('O‘simlikning zaxira to‘qimasi', 'Yupqa devorli hujayralarning ichida oziqa zaxirasi yig‘iladi. Preparat bitta donadan ko‘ra butun to‘qimani ko‘rsatadi.', 'brick', 5, 10, 61),
  cartilage: slide('Tog‘ay to‘qimasi', 'Mustahkam hujayralararo modda ichida bittadan yoki kichik guruh bo‘lib joylashgan hujayralar ko‘rinadi.', 'oval', 10, 10, 28),
  bone: slide('Zich suyak kesimi', 'Mayda kanal atrofida halqa shaklida ketma-ket joylashgan zich qatlamlar ko‘rinadi.', 'oval', 5, 10, 83),
  tendon: slide('Pay to‘qimasi', 'Mushakni suyakka bog‘laydigan tuzilmada zich parallel tolalar va ular orasida cho‘ziq yadrolar bor.', 'fiber', 10, 10, 63),
  cardiac: slide('Yurak mushagi', 'Inson yuragi devoriga xos shoxlangan ko‘ndalang chiziqli tolalar bir-biri bilan tutashgan.', 'fiber', 15, 10, 46),
  smoothMuscle: slide('Silliq mushak', 'Ichki a’zo devorida uchraydigan duksimon hujayralarda ko‘ndalang chiziqlar ko‘rinmaydi.', 'fiber', 10, 40, 58),
  whiteCell: slide('Oq qon hujayrasi', 'Qon preparatida qizil disklardan yirikroq, immun javobda qatnashadigan yadroli hujayra.', 'dots', 10, 40, 77),
  columnar: slide('Silindrsimon epiteliy', 'Ichak bo‘shlig‘i yuzasida uzun hujayralardan tuzilgan qoplovchi qatlam bor.', 'brick', 10, 10, 53),
  cuboidal: slide('Kubsimon epiteliy', 'Buyrak naychasi devoridagi hujayralarning balandligi va eni taxminan teng.', 'brick', 15, 10, 40),
  yeast: slide('Xamirturush donachalari', 'Non tayyorlashda tanish bo‘lgan bir hujayrali zamburug‘ning oval hujayralari ko‘rinadi.', 'dots', 10, 40, 60),
  spirogyra: slide('Spirogira', 'Suvdagi cho‘ziq hujayralardan tuzilgan yashil ipda tasma shaklidagi spiral xloroplastlar ko‘rinadi.', 'green', 15, 10, 37),
  volvox: slide('Volvoks', 'Ko‘p mayda yashil hujayralar yirik sharsimon koloniya sirtida joylashgan.', 'green', 10, 10, 76),
  diatom: slide('Diatom suvo‘ti', 'Shishasimon qattiq qobiqda nozik chiziqlar va aniq geometrik shakl ko‘rinadi.', 'oval', 10, 40, 49),
  silk: slide('Ipak tolasi', 'Pilla oqsilidan hosil bo‘lgan, odatda silliq, uzun tabiiy tola ko‘rinadi.', 'fiber', 10, 10, 69),
  cotton: slide('Paxta tolasi', 'Chigitni o‘rab turuvchi tabiiy o‘simlik tolasi yassi, burama tasma shaklida ko‘rinadi.', 'fiber', 5, 10, 43),
};

const microscopeChapters = [
  ['O‘simlik sirtlari', 'O‘simlik sirtida himoya, gaz almashinuvi va tashqi o‘simtalarga oid belgilarni toping.', ['onion', 'stomata', 'cork', 'wax', 'trichome', 'hair'], 3],
  ['Bargning ichki qismlari', 'Bargning ustunsimon va g‘ovak qatlamlari, suv yo‘li va sirt tuzilishini ajrating.', ['stomata', 'wax', 'palisade', 'spongy', 'elodea', 'xylem'], 3],
  ['Poya va ildiz', 'Suv o‘tkazuvchi tuzilmalar va ildizning sirtini taqqoslang.', ['hair', 'xylem', 'vascular', 'cork', 'plantParenchyma', 'cotton'], 3],
  ['Donacha va zaxira', 'Oziqa zaxirasi, chang va ko‘payishga oid zarralarni tasvir hamda ta’rifdan ajrating.', ['starch', 'pollen', 'ferns', 'sporangium', 'globules', 'plantParenchyma', 'fat'], 4],
  ['Tayanch va mushaklar', 'Tog‘ay, suyak, pay va uch mushak turining tuzilishini solishtiring.', ['cartilage', 'bone', 'tendon', 'muscle', 'cardiac', 'smoothMuscle'], 4],
  ['Odam to‘qimalari', 'Qoplovchi to‘qimalar, qon hujayralari va neyronga xos belgilarni aniqlang.', ['epithelium', 'columnar', 'cuboidal', 'whiteCell', 'redCell', 'neuron', 'fat'], 4],
  ['Suvdagi mayda organizmlar', 'Yakka hujayra va koloniyani shakl, qobiq yoki harakat tuzilmalari bo‘yicha farqlang.', ['euglena', 'paramecium', 'amoeba', 'spirogyra', 'volvox', 'diatom', 'elodea'], 5],
  ['Tabiiy tolalar va qo‘shni to‘qimalar', 'Burama paxta tolasi va silliq ipakni organizmdagi cho‘ziq tuzilmalardan ajrating.', ['silk', 'cotton', 'tendon', 'trichome', 'xylem', 'muscle', 'neuron'], 5],
  ['Virtual preparatlar yakuni', 'Bir necha mavzuga tegishli preparatlarda o‘xshash shakllarni tavsif yordamida ajrating.', ['whiteCell', 'spirogyra', 'yeast', 'bone', 'spongy', 'ferns', 'smoothMuscle', 'diatom'], 5],
];

function microscopeStages() {
  const key = ({ label }) => label;
  const used = usedSets('mikroskop', key);
  return microscopeChapters.flatMap(([chapter, intro, ids, count]) =>
    chooseSets(combinations(ids.map((id) => slideCatalog[id]), count), key, used).map((entries, task) => ({
      title: chapterTitle(chapter, task), intro: `${intro} Bu safar ${entries.length} ta preparat bor.`,
      rules: 'Har namuna uchun obyektivni, fokusni va preparat nomini moslang. Organizmning shaklini ta’rifdagi vazifa yoki tuzilma bilan tekshiring.', entries,
    })));
}

const factChapters = [
  ['Hujayra tarkibi', 'Organoidlar va hujayra qismlarining vazifalarini taqqoslang.', [
    'Yadro eukariot hujayradagi irsiy axborotning asosiy qismini saqlaydi.', 'Golji apparati ayrim moddalarni saralaydi va qadoqlaydi.',
    'Xloroplastda yorug‘lik energiyasidan foydalaniladi.', 'Plazmatik membrana hujayraning ichki muhiti va tashqi muhitini ajratadi.',
    'Markaziy vakuola o‘simlik hujayrasining ichki bosimini saqlashda qatnashadi.', 'Silliq endoplazmatik to‘r lipid sintezida ishtirok etadi.',
  ], [
    'Yadrochaning asosiy vazifasi fotosintez qilishdir.', 'Plazmatik membrana faqat o‘simlik hujayralarida uchraydi.',
    'Mitoxondriya hujayra devorining boshqa nomidir.', 'Ayrim organoidlar yadro tashqarisida joylashishi mumkin emas.',
    'Barcha hujayralarda membrana bilan o‘ralgan yadro bor.', 'Vakuolaning ichi doim havoga to‘la bo‘ladi.',
  ]],
  ['Gulli o‘simliklar', 'O‘simlik a’zolari, modda tashish va ko‘payish haqida qaror qiling.', [
    'Ildiz tukchasi suv so‘riladigan sirtni kengaytiradi.', 'Ksilema suv va mineral moddalarni tashiydi.',
    'Floema fotosintez mahsulotlarini o‘simlikning boshqa qismlariga eltadi.', 'Changlanishda chang donasi urug‘chining tumshuqchasiga ko‘chishi mumkin.',
    'Gulli o‘simliklarda urug‘kurtak urug‘ga rivojlanishi mumkin.', 'Barg epidermisi bargning sirtini qoplaydi.',
  ], [
    'Gulli o‘simliklarda chang donalarining asosiy hosil bo‘lish joyi ildizdir.', 'Barg plastinkasining tomirlarida o‘tkazuvchi to‘qima bo‘lmaydi.',
    'Transpiratsiya o‘simlikning suv bug‘i yutish jarayonining nomidir.', 'Suv va mineral moddalar faqat barg orqali olinadi.',
    'Barcha gulli o‘simliklarning mevalari faqat tuproq ostida rivojlanadi.', 'Floema qon tomirining o‘simlikda ishlatiladigan nomidir.',
  ]],
  ['Odam anatomiyasi', 'Ichki a’zolar vazifalarini va tanadagi yo‘llarni ajrating.', [
    'O‘pka alveolalarida havo bilan qon o‘rtasida gaz almashinuvi sodir bo‘ladi.', 'Buyraklar qondan ortiqcha suv va ayrim chiqindilarni ajratishda qatnashadi.',
    'Jigar o‘t suyuqligini ishlab chiqaradi.', 'Kekirdak havoni bronxlar tomon o‘tkazadi.',
    'Qizilo‘ngach ovqatni tomoqdan oshqozonga o‘tkazadi.', 'Qonning ivishida trombotsitlar ishtirok etadi.',
  ], [
    'Asab impulslari skelet suyaklarining markazida hosil bo‘ladi va faqat suyak orqali o‘tadi.', 'Yurak odam tanasining qorin bo‘shlig‘ida joylashgan.',
    'Inson organizmida o‘t suyuqligini buyraklar ishlab chiqaradi.', 'Siydik pufagining asosiy vazifasi qonni filtrlashdir.',
    'Havodagi kislorod qonga asosan oshqozonda o‘tadi.', 'Odamning yuragi faqat bitta kameradan iborat.',
  ]],
  ['Hayvonlar xilma-xilligi', 'Hayvonlarning guruhlari va moslanishlariga oid belgilarni tekshiring.', [
    'O‘rgimchakning odatda to‘rt juft yurish oyog‘i bo‘ladi.', 'Aksariyat baliqlar jabra bilan nafas oladi.',
    'Delfin sutemizuvchi hayvondir.', 'Qush patlari tana haroratini saqlashga yordam berishi mumkin.',
    'To‘liq o‘zgarib rivojlanadigan kapalak hayotida g‘umbak bosqichi bo‘ladi.', 'Sakkizoyoq mollyuskalar guruhiga kiradi.',
  ], [
    'Delfinlar kislorodni suvdan jabralari orqali oladi.', 'Barcha hasharotlar to‘rt juft yurish oyog‘iga ega.',
    'Timsoh amfibiyalar guruhiga kiradi.', 'Yomg‘ir chuvalchangi umurtqali hayvondir.',
    'Pingvin sutemizuvchilar guruhiga kiradi.', 'Chigirtka molluskalar tipiga mansub.',
  ]],
  ['Irsiyat tushunchalari', 'Genotip, gameta, fenotip va nisbat haqidagi fikrlarni baholang.', [
    'AA va aa genotiplari gomozigotaga misol bo‘ladi.', 'Aa genotipi geterozigotaga misol bo‘ladi.',
    'Bitta genli Mendel modelida Aa ota-ona A va a allelli gametalarni hosil qilishi mumkin.', 'To‘liq dominantlikda AA va Aa fenotipi bir xil bo‘lishi mumkin.',
    'AA bilan aa juftligining jadvalidagi hamma kataklar Aa bo‘ladi.', 'Punnett jadvali ehtimoliy avlod genotiplarini ko‘rsatadi.',
  ], [
    'aa yozuvi ikki xil allelni anglatadi.', 'Punnett jadvali har bir oilada aynan nechta avlod tug‘ilishini ko‘rsatadi.',
    'AA bilan aa juftligining barcha kataklari aa bo‘ladi.', 'Aa va aa ota-onaning hammasi retsessiv allelsiz gameta hosil qiladi.',
    'To‘liq dominantlik modelida Aa doim retsessiv fenotipga ega.', 'Punnett jadvalidagi to‘rt katakning barchasi bitta gametani ifodalaydi.',
  ]],
  ['Ekologik aloqalar', 'Oziqlanish roli, tabiatdagi modda aylanishi va yashash muhitiga qarang.', [
    'Oziq zanjiri gidrobiologik muhitda fitoplanktondan boshlanishi mumkin.', 'Parchalovchilar o‘lik organik moddalarni aylanishga qaytarishda qatnashadi.',
    'Oziq to‘rida bir nechta oziq zanjiri o‘zaro bog‘lanadi.', 'Bir tur vakillarining ma’lum hududdagi guruhi populyatsiya bo‘lishi mumkin.',
    'Harorat ekotizimning jonsiz omillaridan biridir.', 'Yirtqichning soni o‘lja soniga bog‘liq bo‘lishi mumkin.',
  ], [
    'Tuproqdagi suv faqat tirik ekologik omil hisoblanadi.', 'Quyon o‘zi uchun quyosh energiyasidan fotosintez orqali oziqa hosil qiladi.',
    'Parchalovchilar o‘lik qoldiqlar bilan bog‘liq jarayonlarda ishtirok etmaydi.', 'Bir ekotizimda turli populyatsiyalar bir vaqtda yashay olmaydi.',
    'Quyosh nuri iste’molchi organizmdir.', 'Oziq to‘ridagi har bir organizm faqat bitta tur bilan bog‘lanishi shart.',
  ]],
  ['To‘qimalar va mikroskop', 'Fokus, kattalashtirish va to‘qima tuzilishi haqidagi gaplarga javob bering.', [
    'Mikroskop obyektivi namuna yaqinida joylashadi.', 'Okulyar 10 karra va obyektiv 4 karra bo‘lsa, umumiy kattalashtirish 40 karra bo‘ladi.',
    'Fokus tasvirni aniqroq qilishga xizmat qiladi.', 'Yassi epiteliy yupqa qoplovchi qatlam hosil qilishi mumkin.',
    'Yurak mushagining ko‘ndalang chiziqli tolalari shoxlangan bo‘lishi mumkin.', 'Zich suyak kesimida halqasimon qatlamlar ko‘rinishi mumkin.',
  ], [
    '10 karra okulyar va 10 karra obyektiv jami faqat 20 karra kattalashtiradi.', 'Tasvirni tiniqlashtirish namunani haqiqiy hajmida kattalashtiradi.',
    'Skelet mushagi to‘qimasi hujayralarsiz tuzilgan.', 'Bitta kattalashtirish barcha preparatlar uchun doimo eng yaxshi tanlovdir.',
    'Neyron turgan to‘qimaning asosiy vazifasi o‘simlik shirasi tashishdir.', 'Qon odam organizmida to‘qima hisoblanmaydi.',
  ]],
  ['Evolyutsiya va qoldiqlar', 'Qadimgi topilmalar va populyatsiya o‘zgarishini farqlang.', [
    'Jins qatlamidagi iz ham qadimgi tiriklik haqida dalil bo‘lishi mumkin.', 'Ko‘p avlod davomida belgi ulushining o‘zgarishi evolyutsiya bilan bog‘liq bo‘lishi mumkin.',
    'Tabiiy tanlanish belgining muayyan muhitda ko‘payishga ta’siri bilan bog‘liq.', 'Bo‘r davri oxirida katta qirilib ketish sodir bo‘lgan.',
    'Geologlar ayrim qatlamlarni qoldiqlar orqali bir-biri bilan taqqoslaydi.', 'Hamma qadimgi organizmlar fosil sifatida saqlanib qolmaydi.',
  ], [
    'Fosillar faqat suyakdan iborat bo‘ladi va izlar saqlanmaydi.', 'Bir o‘simlikning niholdan yetuk holatga o‘sishi turning evolyutsiyasidir.',
    'Hozir foydali bo‘lgan belgi barcha qadimgi muhitlarda ham foydali bo‘lgan.', 'Gulli o‘simliklar Kembriydan oldin keng tarqalgan.',
    'Qoldiqning qadimgi qatlamdan chiqishi uning hozirgi organizm bilan mutlaqo bir vaqtda yashaganini bildiradi.', 'Yer tarixidagi barcha organizmlar ayni vaqtda paydo bo‘lgan.',
  ]],
  ['Biologiya fanlari yakuni', 'Hujayra, irsiyat, anatomiya va tabiatni bitta tezkor bosqichda takrorlang.', [
    'DNKda guanin odatda sitozin bilan juftlashadi.', 'RNKda adeninning odatiy jufti uratsildir.',
    'Arteriya qonni yurakdan olib chiqishi bilan ta’riflanadi.', 'Tasniflashda oila urug‘dan kengroq pog‘onadir.',
    'To‘liq dominantlik modelida aa retsessiv fenotipni ko‘rsatadi.', 'Bargdagi qo‘riqlovchi hujayralar og‘izcha ochilishini boshqaradi.',
  ], [
    'Tasniflashda bitta tur har doim ko‘plab podsholiklarni o‘z ichiga oladi.', 'RNKning odatiy asoslari tarkibida uratsil bo‘lmaydi.',
    'Tuproqdagi karbonatlarning hammasi tirik organizm hisoblanadi.', 'Odam terisining yuqori qatlami o‘simlik ksilemasidan tuzilgan.',
    'To‘liq dominantlikda AA genotipi retsessiv fenotipni ko‘rsatadi.', 'O‘simlik poyasi ichki to‘qimasiz, faqat bitta hujayradan iborat bo‘ladi.',
  ]],
];

function reflexStages() {
  const key = ({ prompt }) => prompt;
  const used = usedSets('refleks', key);
  return factChapters.flatMap(([chapter, intro, yes, no], index) => {
    const count = index < 4 ? 3 : 4;
    const positive = combinations(yes, count);
    const negative = combinations(no, count);
    const candidates = positive.flatMap((yesCards) => negative.map((noCards) => yesCards.flatMap((prompt, position) => [
      { prompt, truth: true }, { prompt: noCards[position], truth: false },
    ])));
    return chooseSets(candidates, key, used).map((selected, task) => ({
      title: chapterTitle(chapter, task), intro,
      rules: 'Gapni oxirigacha o‘qing. To‘g‘ri hukmni tanlang. Ketma-ket to‘g‘ri javoblar bonus beradi.',
      entries: [...selected.slice(task % count), ...selected.slice(0, task % count)].sort((first, second) => {
        const rank = (card) => [...card.prompt].reduce((sum, letter) => sum + letter.codePointAt(0), task * 97) % 997;
        return rank(first) - rank(second);
      }),
    }));
  });
}

const oldEvents = new Map(levelsB.evolyutsiya.flatMap(({ entries }) => entries).map((row) => [row.years, row]));
const event = (label, years, date) => ({ label, years, date: `taxminan ${date} avval` });
// Geologik chegaralar https://stratigraphy.org/chart, qadimgi odam dalillari https://humanorigins.si.edu/evidence
const events = {
  life: oldEvents.get(3_500_000_000), air: oldEvents.get(2_400_000_000), nucleus: oldEvents.get(1_800_000_000),
  ediFossils: oldEvents.get(575_000_000), cambrian: oldEvents.get(539_000_000), landPlants: oldEvents.get(460_000_000),
  devonian: oldEvents.get(420_000_000), tiktaalik: oldEvents.get(375_000_000), carboniferous: oldEvents.get(359_000_000),
  amniotes: oldEvents.get(315_000_000), permExtinction: oldEvents.get(252_000_000), dinosaurs: oldEvents.get(230_000_000),
  jurassic: oldEvents.get(201_000_000), archaeopteryx: oldEvents.get(150_000_000), flowers: oldEvents.get(125_000_000),
  endCretaceous: oldEvents.get(66_000_000), whales: oldEvents.get(50_000_000), tools: oldEvents.get(3_300_000),
  lucy: oldEvents.get(3_180_000), erectus: oldEvents.get(1_890_000), sapiens: oldEvents.get(300_000),
  proterozoic: event('Proterozoy eonining boshlanishi', 2_500_000_000, '2,5 mlrd yil'),
  tonian: event('Toniy davrining boshlanishi', 1_000_000_000, '1 mlrd yil'),
  cryogenian: event('Kriogeniy davrining boshlanishi', 720_000_000, '720 mln yil'),
  ediacaran: event('Ediakar davrining boshlanishi', 635_000_000, '635 mln yil'),
  ordovician: event('Ordovik davrining boshlanishi', 487_000_000, '487 mln yil'),
  silurian: event('Silur davrining boshlanishi', 443_000_000, '443 mln yil'),
  permian: event('Perm davrining boshlanishi', 299_000_000, '299 mln yil'),
  cretaceous: event('Bo‘r davrining boshlanishi', 143_000_000, '143 mln yil'),
  eocene: event('Eotsen davrining boshlanishi', 56_000_000, '56 mln yil'),
  oligocene: event('Oligotsen davrining boshlanishi', 33_900_000, '33,9 mln yil'),
  miocene: event('Miotsen davrining boshlanishi', 23_030_000, '23,03 mln yil'),
  pliocene: event('Pliotsen davrining boshlanishi', 5_333_000, '5,33 mln yil'),
  laetoli: event('Laetolidagi qadimgi ikki oyoqli yurish izlari', 3_600_000, '3,6 mln yil'),
  pleistocene: event('Pleystotsen davrining boshlanishi', 2_580_000, '2,58 mln yil'),
  neanderthal: event('Neandertallarga oid qadimgi dalillar', 400_000, '400 ming yil'),
  lateNeanderthal: event('Neandertallarning eng so‘nggi ma’lum izlari', 40_000, '40 ming yil'),
  holocene: event('Golotsen davrining boshlanishi', 11_700, '11,7 ming yil'),
};

const timelineChapters = [
  ['Qadimgi Yer va atmosfera', 'Eonlar chegaralari va qadimgi tiriklik dalillarini ketma-ket qo‘ying.', ['life', 'proterozoic', 'air', 'nucleus', 'tonian', 'cryogenian', 'ediacaran'], 4],
  ['Kembriy atrofi', 'Qadimgi ko‘p hujayrali organizmlar va dastlabki paleozoy davrlarini joylang.', ['tonian', 'cryogenian', 'ediacaran', 'ediFossils', 'cambrian', 'ordovician', 'landPlants'], 4],
  ['Quruqlikdagi tiriklik', 'O‘simlik sporalari, suvdan quruqlikka o‘tish va qadimgi amniotalar haqidagi dalillarni bog‘lang.', ['cambrian', 'ordovician', 'landPlants', 'silurian', 'devonian', 'tiktaalik', 'carboniferous', 'amniotes'], 5],
  ['Paleozoydan Mezozoygacha', 'Qadimgi hayvonlar va davr chegaralarini bitta vaqt chizig‘iga joylang.', ['devonian', 'tiktaalik', 'carboniferous', 'amniotes', 'permian', 'permExtinction', 'dinosaurs', 'jurassic'], 5],
  ['Mezozoy ketma-ketligi', 'Dinozavrlar, qadimgi patli umurtqalilar va gulli o‘simliklar tarixini tartiblang.', ['permian', 'permExtinction', 'dinosaurs', 'jurassic', 'archaeopteryx', 'cretaceous', 'flowers', 'endCretaceous'], 5],
  ['Kaynozoyning boshlari', 'Bo‘r oxiridan keyingi davrlar bilan qadimgi kit qoldiqlarining vaqtini taqqoslang.', ['cretaceous', 'flowers', 'endCretaceous', 'eocene', 'whales', 'oligocene', 'miocene', 'pliocene'], 6],
  ['Odam ajdodlarining izlari', 'Oyoq izlari, tosh qurollar va qadimgi odam qoldiqlarini davrlar bilan bog‘lang.', ['pliocene', 'laetoli', 'tools', 'lucy', 'pleistocene', 'erectus', 'neanderthal', 'sapiens'], 6],
  ['So‘nggi million yillar', 'Odam ajdodlariga oid kech voqealarni million va ming yillik chegaralarda joylashtiring.', ['laetoli', 'tools', 'lucy', 'pleistocene', 'erectus', 'neanderthal', 'sapiens', 'lateNeanderthal', 'holocene'], 7],
  ['Yer tarixi bo‘ylab', 'Tiriklikning qadimgi izlaridan hozirgi geologik davrgacha voqealarni tarqoq kartalardan toping.', ['life', 'air', 'nucleus', 'ediFossils', 'cambrian', 'landPlants', 'dinosaurs', 'endCretaceous', 'sapiens', 'holocene'], 7],
];

function evolutionStages() {
  const key = ({ years }) => years;
  const used = usedSets('evolyutsiya', key);
  return timelineChapters.flatMap(([chapter, intro, ids, count]) =>
    chooseSets(combinations(ids.map((id) => events[id]), count), key, used).map((entries, task) => ({
      title: chapterTitle(chapter, task), intro: `${intro} Vaqt chizig‘ida ${entries.length} ta joy bor.`,
      rules: 'Eng qadimgi voqeani birinchi tanlang. «Yil avval» qiymati katta bo‘lsa, voqea qadimgiroq. To‘g‘ri tanlovdan keyin taxminiy vaqt ko‘rinadi.', entries,
    })));
}

const crosswordChapters = [
  ['Hujayra lug‘ati', 'SITOPLAZMA', 'Hujayraning yadrodan tashqari ichi, undagi tuzilmalar bilan birga.', 3, [
    ['SINTEZ', 'Oddiy qismlardan murakkab modda hosil qilish.'], ['YADRO', 'Eukariot hujayrada xromosomalar saqlanadigan bo‘lim.'],
    ['RIBOSOMA', 'Oqsil sintezida ishlaydigan tuzilma.'], ['ORGANOID', 'Hujayrada maxsus vazifa bajaradigan ichki tuzilma.'],
    ['MEMBRANA', 'Moddalarning o‘tishini nazorat qiladigan hujayra chegarasi.'], ['VAKUOLA', 'Ichida suv va erigan moddalar bo‘lishi mumkin bo‘lgan bo‘shliq.'],
    ['MITOZ', 'Bir yadrodan genetik jihatdan o‘xshash ikki yadro hosil bo‘lishi bilan tugaydigan bo‘linish turi.'], ['LIZOSOMA', 'Hujayra ichida moddalarni parchalaydigan fermentli pufakcha.'],
    ['PLASTID', 'Xloroplast, xromoplast va leykoplastga beriladigan umumiy nom.'], ['TONOPLAST', 'O‘simlik vakuolasini o‘rab turuvchi membrana.'],
    ['MITOXONDRIYA', 'Hujayra nafas olishi va ATF hosil qilishda qatnashadigan organoid.'], ['OQSIL', 'Aminokislotalardan tuzilgan makromolekula.'],
  ]],
  ['Botanika lug‘ati', 'TRANSPIRATSIYA', 'O‘simlikning yer usti qismlaridan suv bug‘lanishi.', 3, [
    ['TALLOM', 'Ildiz, poya va bargga ajralmagan vegetativ tana.'], ['ILDIZ', 'Tuproqqa birikish, suv va mineral moddalarni olishga xizmat qiladigan a’zo.'],
    ['BARG', 'Ko‘plab o‘simliklarda yorug‘likda organik moddalar hosil bo‘ladigan yassi a’zo.'], ['STOMA', 'Barg epidermisidagi og‘izchaning boshqa nomi.'],
    ['SPORA', 'Ayrim organizmlarning ko‘payishi yoki tarqalishida qatnashadigan hujayra.'], ['POLEN', 'Gul changining xalqaro nomi.'],
    ['KSILEMA', 'Suv va mineral moddalarni o‘tkazuvchi o‘simlik to‘qimasi.'], ['FLOEMA', 'Fotosintez mahsulotlarini tashuvchi o‘simlik to‘qimasi.'],
    ['RIZOID', 'Yo‘sin tanasini taglikka biriktiruvchi ildizsimon tuzilma.'], ['KUTIKULA', 'Bargning tashqi tomonidagi yupqa mumsimon qoplama.'],
    ['POYA', 'Barglarni tutib turadigan va moddalarni o‘tkazadigan o‘simlik a’zosi.'], ['MEVA', 'Gulli o‘simlikda urug‘ni o‘rab turishi va tarqatishga yordam berishi mumkin bo‘lgan tuzilma.'],
  ]],
  ['Qon va nafas', 'QONAYLANISHI', 'Qonning yurak va qon tomirlari bo‘ylab harakati. Bo‘sh joy qo‘ymang.', 3, [
    ['ARTERIYA', 'Qonni yurakdan olib chiqadigan tomir.'], ['VENA', 'Qonni yurak tomon olib keladigan tomir.'], ['AORTA', 'Yurakning chap qorinchasidan chiqadigan yirik tomir.'],
    ['PLAZMA', 'Qonning suv va erigan moddalarni o‘z ichiga olgan suyuq qismi.'], ['PULS', 'Yurak urishi natijasida arteriya devorida seziladigan to‘lqin.'],
    ['YURAK', 'Qonni haydaydigan mushakli a’zo.'], ['NEFRON', 'Buyrakning tuzilish va faoliyat birligi.'], ['ALVEOLA', 'O‘pkada gaz almashinuvi sodir bo‘ladigan mayda xaltacha.'],
    ['TRAXEYA', 'Kekirdakning anatomik nomi.'], ['BRONX', 'Kekirdakdan o‘pkaga havo o‘tkazuvchi nay.'], ['NAFAS', 'Organizm bilan muhit o‘rtasida gaz almashishi bilan bog‘liq jarayonning qisqa nomi.'],
    ['DIAFRAGMA', 'Ko‘krak va qorin bo‘shliqlarini ajratib, nafasda qatnashadigan mushak.'],
  ]],
  ['Ekologik atamalar', 'EKOTIZIM', 'Tirik organizmlar va ularning jonsiz muhiti tashkil etadigan tizim.', 4, [
    ['EKOTOP', 'Ekotizimning hududiy jonsiz muhiti.'], ['KONSUMENT', 'Boshqa organizmlar hosil qilgan oziqa moddasini iste’mol qiluvchi organizm.'],
    ['OZUQA', 'Organizm energiya va tarkibiy moddalar oladigan manba.'], ['PRODUSENT', 'O‘simlik kabi organik modda hosil qiluvchi organizm.'],
    ['ABIOTIK', 'Yorug‘lik, harorat va namlikka o‘xshash jonsiz omillarni ifodalovchi sifat.'], ['BIOTIK', 'Boshqa tirik organizmlar bilan bog‘liq omillarni ifodalovchi sifat.'],
    ['SIMBIOZ', 'Turli organizmlarning o‘zaro yaqin yashashi.'], ['MUHIT', 'Organizm yashaydigan atrof sharoiti.'],
    ['INDIVID', 'Populyatsiyadagi yakka organizm.'], ['POPULYATSIYA', 'Ma’lum hududda yashaydigan bir turga mansub organizmlar guruhi.'],
    ['EKOLOGIYA', 'Organizmlar bilan ularning muhiti o‘rtasidagi munosabatlarni o‘rganadigan fan.'], ['BIOSFERA', 'Yerning tiriklik tarqalgan qismi.'],
  ]],
  ['Irsiyat lug‘ati', 'XROMOSOMA', 'Irsiy ma’lumotni saqlovchi DNK va unga bog‘langan oqsillardan tuzilgan tuzilma.', 4, [
    ['ALLEL', 'Genning muqobil shakli.'], ['GENOTIP', 'Organizmning irsiy belgilari majmuasini belgilaydigan genetik tarkib.'], ['FENOTIP', 'Organizmning kuzatiladigan belgilari majmuasi.'],
    ['GAMETA', 'Jinsiy hujayraning umumiy nomi.'], ['MITOZ', 'Xromosomalar soni saqlanadigan yadro bo‘linish turi.'], ['MEYOZ', 'Xromosomalar to‘plami ikki baravar kamayadigan bo‘linish turi.'],
    ['MUTATSIYA', 'Irsiy materialdagi barqaror o‘zgarish.'], ['YADRO', 'Eukariot hujayrada xromosomalarning asosiy joyi.'], ['ZIGOTA', 'Ikki jinsiy hujayra birikishi natijasida hosil bo‘lgan hujayra.'],
    ['GOMOZIGOTA', 'Muayyan gen bo‘yicha bir xil ikkita allelga ega organizm.'], ['GETEROZIGOTA', 'Muayyan gen bo‘yicha ikkita turlicha allelga ega organizm.'], ['DOMINANT', 'To‘liq dominantlikda geterozigotada namoyon bo‘ladigan allelning sifati.'],
  ]],
  ['To‘qima va tayanch', 'BIRIKTIRUVCHI', 'Suyak, tog‘ay, yog‘ va qon mansub bo‘lgan asosiy to‘qima turining sifati.', 4, [
    ['EPITELIY', 'Tananing yuzasini va ayrim ichki bo‘shliqlarni qoplaydigan to‘qima.'], ['AKTIN', 'Mushakning ingichka iplaridagi asosiy oqsil.'], ['MIOZIN', 'Mushak qisqarishida aktin bilan ishlaydigan oqsil.'],
    ['KOLLAGEN', 'Biriktiruvchi to‘qima tolalariga mustahkamlik beradigan oqsil.'], ['ELASTIN', 'Tolalarning cho‘zilib, qayta tiklanishiga yordam beradigan oqsil.'],
    ['SKELET', 'Tananing tayanch tuzilmalar tizimi.'], ['NEYRON', 'Asab signali qabul qiladigan va uzatadigan hujayra.'],
    ['PAY', 'Mushakni suyakka biriktiradigan zich tola to‘plami.'], ['SUYAK', 'Ko‘p umurtqali hayvonlarda qattiq tayanch tuzilmasi.'],
    ['TROMBOTSIT', 'Qonning ivishida qatnashadigan mayda tuzilma.'], ['TOLA', 'Asab, mushak yoki biriktiruvchi to‘qimadagi cho‘ziq tuzilma.'],
    ['MUSHAK', 'Qisqarish orqali harakatga kuch beradigan a’zo.'], ['QON', 'Moddalarni organizm bo‘ylab tashiydigan suyuq to‘qima.'],
  ]],
  ['Tiriklik tarixi lug‘ati', 'EVOLYUTSIYA', 'Populyatsiyalarda irsiy belgilarning avloddan avlodga o‘zgarishi.', 5, [
    ['FOSIL', 'Jins qatlamlarida saqlangan qadimgi organizm qoldig‘i yoki izi.'], ['KEMBRIY', 'Paleozoy erasining eng erta davri.'],
    ['YURA', 'Triasdan keyin boshlanib Bo‘r davridan oldin tugagan geologik davr.'], ['TRIAS', 'Mezozoy erasining birinchi davri.'],
    ['SILUR', 'Ordovikdan keyingi va Devondan oldingi davr.'], ['DEVON', 'Silur bilan Karbon orasidagi geologik davr.'],
    ['POPULYATSIYA', 'Bir hududdagi bir tur vakillari guruhi.'], ['TANLANISH', 'Irsiy belgilar avlod qoldirishga ta’sir qilgandagi tabiiy jarayonning ikkinchi so‘zi.'],
    ['GEOLOGIYA', 'Yer tuzilishi va tarixini o‘rganuvchi fan.'], ['ARXEOPTERIKS', 'Yura davriga oid, pat izlari saqlangan qadimgi umurtqali.'],
    ['PALEONTOLOGIYA', 'Fosillar yordamida qadimgi hayotni o‘rganuvchi fan.'], ['ADAPTATSIYA', 'Organizm yoki populyatsiyaning muhitga moslanishi.'],
  ]],
  ['Tasniflash atamalari', 'KLASSIFIKATSIYA', 'Organizmlarni umumiy belgilariga ko‘ra guruhlarga ajratish.', 5, [
    ['TAKSON', 'Tasniflashdagi nomlangan biologik guruh.'], ['DOMEN', 'Podsholikdan kengroq tasniflash pog‘onasi.'], ['PODSHOLIK', 'Bir nechta tip yoki bo‘limni qamrashi mumkin bo‘lgan pog‘ona.'],
    ['SINF', 'Tipdan tor, turkumdan keng bo‘lgan tasnif pog‘onasi.'], ['TURKUM', 'Sinf bilan oila orasidagi pog‘ona.'], ['OILA', 'Bir-biriga yaqin urug‘larni birlashtiradigan pog‘ona.'],
    ['TUR', 'Tasniflashning asosiy birligi.'], ['ANIMALIA', 'Hayvonlar podsholigining ilmiy nomi.'], ['PLANTAE', 'O‘simliklar podsholigining ilmiy nomi.'],
    ['FUNGI', 'Zamburug‘lar podsholigining ilmiy nomi.'], ['MAMMALIA', 'Sutemizuvchilar sinfining ilmiy nomi.'], ['FELIDAE', 'Mushuksimonlar oilasining ilmiy nomi.'],
  ]],
  ['Biologiya lug‘ati yakuni', 'BIOXILMAXILLIK', 'Tur, irsiy belgi va ekotizimlarning turli-tumanligi. Bo‘sh joy qo‘ymang.', 5, [
    ['BARG', 'Gaz almashinuvi va fotosintezda qatnashadigan yassi o‘simlik a’zosi.'], ['ORGANIZM', 'Yakka tirik mavjudot.'], ['RIBOSOMA', 'Hujayrada aminokislotalardan oqsil yig‘adigan tuzilma.'],
    ['EKOTIZIM', 'Organizmlar va muhit aloqalaridan tuzilgan tabiiy tizim.'], ['XROMOSOMA', 'Irsiy axborotni o‘zida mujassam etadigan yadrodagi tuzilma.'],
    ['ALVEOLA', 'O‘pkadagi gaz almashuvchi xaltacha.'], ['AMILAZA', 'Kraxmal parchalanishida qatnashadigan ferment.'],
    ['MIKROSKOP', 'Ko‘zga mayda bo‘lib ko‘rinadigan jismlarni kattalashtiruvchi optik asbob.'], ['KOLLAGEN', 'Teri, pay va boshqa biriktiruvchi to‘qimalarda uchraydigan tayanch oqsil.'],
    ['IQLIM', 'Hudud ob-havosining ko‘p yillik rejimi.'], ['EPITELIY', 'Himoya qiluvchi va qoplovchi to‘qima turi.'], ['TOMIR', 'Qon yoki o‘simlik shirasi harakat qiladigan nay.'],
  ]],
];

function fitsCrossword(anchor, entries) {
  const usedColumns = [];
  for (const { word } of entries) {
    const column = [...anchor].findIndex((letter, index) => word.includes(letter) &&
      usedColumns.every((previous) => Math.abs(previous - index) >= 2));
    if (column < 0) return false;
    usedColumns.push(column);
  }
  return true;
}

function crosswordStages() {
  const key = ({ word }) => word;
  const used = usedSets('krossvord', key);
  return crosswordChapters.flatMap(([chapter, anchor, clue, count, terms]) => {
    const rows = terms.map(([word, definition]) => ({ word, clue: definition }));
    const candidates = combinations(rows, count).filter((entries) => fitsCrossword(anchor, entries))
      .map((entries) => [{ word: anchor, clue }, ...entries]);
    return chooseSets(candidates, key, used).map((entries, task) => ({
      title: chapterTitle(chapter, task), intro: `Bu boshqotirmada ${entries.length} ta biologik atama bir-biri bilan kesishadi.`,
      rules: 'Eniga va bo‘yiga ta’riflarni o‘qing. Har bir katakka bitta lotin harfi yozing. Kesishgan katak ikkala javobga mos kelishi kerak.', entries,
    }));
  });
}

export const extraLevelsB = {
  genetika: geneticsStages(),
  mikroskop: microscopeStages(),
  krossvord: crosswordStages(),
  refleks: reflexStages(),
  evolyutsiya: evolutionStages(),
};

const guides = {
  hujayra: {
    play: [
      'Savolda ko‘rsatilgan hujayra qismining nomini o‘qing.',
      'Chizmada kerakli raqamni bosing yoki raqamlar ro‘yxatidan uning vazifasiga mos qatorni tanlang.',
      'To‘g‘ri topilgan raqam belgilanadi. Qolgan qismlarni ham shu usulda toping.',
    ],
    example: '«Yadro» so‘ralsa, irsiy axborot saqlanadigan qismni tanlang. O‘simlik hujayrasi chizmasida u markazga yaqin joylashgan.',
    fields: [
      ['Element nomi', 'O‘quvchi topadigan qism. Masalan, Yadro. 160 belgigacha.'],
      ['Chizmadagi joyi va vazifasi', 'Raqam yonida ko‘rinadigan izoh. Joyini va bir asosiy vazifasini yozing. 300 belgigacha.'],
      ['Eniga joy (%)', 'Chizmaning chap chetidan hisoblangan butun son. 10 dan 90 gacha.'],
      ['Bo‘yiga joy (%)', 'Yuqori chetdan hisoblangan butun son. 8 dan 92 gacha. Har bir qismga alohida koordinata juftini bering.'],
    ],
    adminTip: 'Masalan, yadroni eniga 44 va bo‘yiga 34, xloroplastni eniga 77 va bo‘yiga 25 qilib joylashtiring. Har bir raqam yonidagi izoh boshqa qismlarning vazifasidan aniq farqlansin.',
    sample: {
      title: 'Namuna. O‘simlik hujayrasining qismlari',
      intro: 'Hujayra qismlarining joyi va vazifasini birga mashq qiling.',
      rules: 'Har bir nomni chizmadagi bir raqam va uning tavsifi bilan moslang.',
      seconds: 150, points: 10, lives: 4,
      entries: [
        { label: 'Yadro', hint: 'Markazga yaqin joyda hujayraning asosiy irsiy axboroti saqlanadi.', x: 44, y: 34 },
        { label: 'Xloroplast', hint: 'Yuqori o‘ng tomonda fotosintezda qatnashadigan yashil organoid.', x: 77, y: 25 },
        { label: 'Markaziy vakuola', hint: 'O‘ng tomondagi yirik bo‘shliq suv va erigan moddalarni saqlaydi.', x: 69, y: 55 },
      ],
    },
  },
  zanjir: {
    play: [
      'Ajratilgan katakning rejimi va boshlang‘ich harfini o‘qing.',
      'Mos harfni bosing. DNKda A bilan T, RNKda A bilan U juft. DNK qolipi bilan iRNK mashqida A ga U, T ga A mos keladi.',
      'To‘g‘ri juft pastki katakka yoziladi. G va C o‘zaro juft bo‘ladi.',
    ],
    example: 'DNK kartochkasida A bo‘lsa, T ni tanlang. RNK kartochkasida A bo‘lsa, U ni tanlang.',
    fields: [
      ['Nuklein kislota', 'DNK, RNK yoki DNK qolipidan iRNK asosini topish rejimini tanlang.'],
      ['Boshlang‘ich asos', 'DNK va DNK qolipi uchun A, T, G, C. RNK uchun A, U, G, C.'],
      ['Topshiriq matni (ixtiyoriy)', 'Juftni topishga yo‘naltiruvchi savol yozing. 300 belgigacha. Bo‘sh qolsa, o‘yin tayyor savol ko‘rsatadi.'],
    ],
    adminTip: 'DNK va RNK kartochkalarini aralashtirib, ayniqsa A harfi uchun juftni farqlashni mashq qildiring. Har bir elementga bitta harf kiriting. Javob tanlangan harfdan hisoblanadi.',
    sample: {
      title: 'Namuna. DNK va RNK juftlari',
      intro: 'A, G va C uchun DNK hamda RNK juftlarini solishtiring.',
      rules: 'Kartochkadagi tur va harfni o‘qing, so‘ng mos juftni belgilang.',
      seconds: 100, points: 10, lives: 4,
      entries: [
        { mode: 'DNK', base: 'A', hint: 'DNK kartochkasida A bilan qaysi harf juftlashadi?' },
        { mode: 'RNK', base: 'A', hint: 'RNK kartochkasida A bilan qaysi harf juftlashadi?' },
        { mode: 'DNK', base: 'G', hint: 'G harfining komplementar juftini belgilang.' },
        { mode: 'RNK', base: 'C', hint: 'C harfining komplementar juftini belgilang.' },
      ],
    },
  },
  piramida: {
    play: [
      'Navbatdagi bo‘sh pog‘onaning nomini o‘qing. Masalan, Sinf yoki Oila.',
      'Aralash kartochkalardan shu pog‘onaga tegishli ilmiy nomni bosing.',
      'Ekrandagi yo‘nalishga amal qiling. Bosqich keng guruhdan turga yoki turdan keng guruhga qarab beriladi.',
    ],
    example: 'Sher tasnifida «Oila» uchun Felidae, «Urug‘» uchun Panthera va «Tur» uchun Panthera leo ni tanlang.',
    fields: [
      ['Taksonning ilmiy nomi', 'O‘quvchi tanlaydigan nom. Masalan, Mammalia yoki Panthera leo. 160 belgigacha.'],
      ['Sistematik pog‘ona', 'Nom tegishli bo‘lgan pog‘onani tanlang. Domen, Podsholik, Tip yoki bo‘lim, Sinf, Turkum, Oila, Urug‘ yoki Tur.'],
    ],
    adminTip: 'Bitta organizmning tasnifidan 2–8 ta pog‘ona tanlang. Har biriga bitta ilmiy nom kiriting va so‘raladigan yo‘nalishni belgilang.',
    sample: {
      title: 'Namuna. Sherning sistematik pog‘onalari',
      intro: 'Sherni sinfdan turgacha tasniflang.',
      rules: 'Har bir bo‘sh pog‘onaga mos keladigan ilmiy nomni belgilang.',
      seconds: 125, points: 12, lives: 4,
      entries: [
        { label: 'Mammalia', rank: 3 }, { label: 'Carnivora', rank: 4 }, { label: 'Felidae', rank: 5 },
        { label: 'Panthera', rank: 6 }, { label: 'Panthera leo', rank: 7 },
      ],
    },
  },
  anatomiya: {
    play: [
      'Savolda berilgan a’zo nomi yoki vazifani o‘qing. Tana chizmasi old tomondan ko‘rsatilgan.',
      'A’zoning joylashuvi va vazifasiga mos raqamni chizmada bosing yoki ro‘yxatdan tanlang.',
      'Raqam bir marta to‘g‘ri tanlangach belgilanadi. Bosqichdagi barcha a’zolarni toping.',
    ],
    example: '«Jigar» so‘ralsa, qorin yuqorisidagi o‘t suyuqligi ishlab chiqaradigan a’zoni tanlang. Tananing o‘ng tomoni chizmada chapda ko‘rinadi.',
    fields: [
      ['Element nomi', 'Topiladigan a’zo nomi. Masalan, Yurak. 160 belgigacha.'],
      ['Chizmadagi joyi va vazifasi', 'A’zoning tana bo‘ylab joyini va asosiy vazifasini yozing. 300 belgigacha.'],
      ['Eniga joy (%)', 'Chizmaning chap chetidan hisoblangan butun son. 10 dan 90 gacha.'],
      ['Bo‘yiga joy (%)', 'Yuqori chetdan hisoblangan butun son. 8 dan 92 gacha. Har bir a’zo uchun boshqa koordinata juftini tanlang.'],
    ],
    adminTip: 'Chizmadagi chap va o‘ngni tananing chap va o‘ngidan ajrating. Masalan, jigar koordinatasi eniga 39 va bo‘yiga 51 bo‘lsa, u chizmaning chap tomonida ko‘rinadi.',
    sample: {
      title: 'Namuna. Tana a’zolarini topish',
      intro: 'Ko‘krak qafasi va qorin bo‘shlig‘idagi uchta a’zoni aniqlang.',
      rules: 'A’zoni joylashuvi va vazifasiga qarab mos raqamdan toping.',
      seconds: 135, points: 10, lives: 4,
      entries: [
        { label: 'Yurak', hint: 'Ko‘krak qafasida ikki o‘pka orasida joylashgan, qonni haydaydi.', x: 52, y: 44 },
        { label: 'Jigar', hint: 'Qorinning yuqori o‘ng qismida joylashgan, o‘t suyuqligi ishlab chiqaradi.', x: 39, y: 51 },
        { label: 'Oshqozon', hint: 'Qorinning yuqori chap qismida joylashgan, ovqatni aralashtiradi.', x: 61, y: 54 },
      ],
    },
  },
  tarmoq: {
    play: [
      '«Oziqa manbai» kartasini va aloqa haqida berilgan ishorani o‘qing.',
      'Shu manbadan oziqlanadigan yoki uni parchalaydigan organizmni bosing.',
      'To‘g‘ri bog‘lanishlar tarmoqda yig‘iladi. O‘q manbadan iste’molchi tomonga yo‘naladi.',
    ],
    example: 'Oziqa manbai «Bug‘doy doni», ishora «Don yeydigan dala kemiruvchisi» bo‘lsa, «Dala sichqoni»ni tanlang.',
    fields: [
      ['Oziqa yoki organik qoldiq', 'O‘q boshlanadigan organizm, uning qismi yoki organik qoldiq. 160 belgigacha.'],
      ['Iste’molchi yoki parchalovchi', 'Shu oziqadan foydalanadigan organizm. O‘quvchi tanlaydigan javob. 160 belgigacha.'],
      ['Aloqani aniqlovchi ishora', 'O‘quvchini aynan shu javobga yo‘naltiradigan belgi. 300 belgigacha.'],
    ],
    adminTip: 'Ketma-ket zanjirda birinchi manbaga produsentni kiriting. Har keyingi manba oldingi iste’molchiga aynan mos kelsin. Zanjirdan keyin alohida aloqalar bo‘lsa, zanjirga kiradigan dastlabki elementlar sonini belgilang.',
    sample: {
      title: 'Namuna. Daladagi oziq aloqalari',
      intro: 'Bug‘doy donidan yirtqich qushgacha aloqalarni, barg qoldig‘i uchun esa parchalovchini toping.',
      rules: 'Har bir manbadan oziqlanadigan yoki uni parchalaydigan organizmni ishoraga qarab tanlang.',
      seconds: 130, points: 10, lives: 4,
      entries: [
        { source: 'Bug‘doy doni', target: 'Dala sichqoni', hint: 'Don yeydigan mayda dala kemiruvchisi.' },
        { source: 'Dala sichqoni', target: 'Boyqush', hint: 'Mayda kemiruvchilarni tunda ovlaydigan qush.' },
        { source: 'To‘kilgan barg', target: 'Chirindi zamburug‘i', hint: 'Bargdagi organik moddalarni parchalovchi zamburug‘.' },
      ],
    },
  },
  panjara: {
    play: [
      'Ikki ota-ona genotipini o‘qing. Birining allellari qatorda, ikkinchisiniki ustunda ko‘rsatiladi.',
      'Ajratilgan katak uchun qator va ustundagi harflarni birlashtirib AA, Aa yoki aa ni tanlang.',
      'To‘rt katak to‘lgach, fenotiplar nisbatini belgilang. Chala dominantlikda Aa alohida oraliq belgi beradi.',
    ],
    example: 'Aa × Aa uchun kataklar AA, Aa, Aa va aa bo‘ladi. To‘rtta ehtimoliy natijaning uchtasida dominant belgi, bittasida retsessiv belgi namoyon bo‘ladi. Nisbat 3 ga 1.',
    fields: [
      ['Irsiy belgi', 'Bitta belgi nomi. Masalan, No‘xat donining shakli. 160 belgigacha.'],
      ['AA ko‘rinishi', 'AA genotipida ko‘rinadigan belgi. Masalan, Yumaloq. 160 belgigacha.'],
      ['aa ko‘rinishi', 'aa genotipida ko‘rinadigan belgi. Masalan, Burishgan. 160 belgigacha.'],
      ['Aa oraliq ko‘rinishi', 'Chala dominantlik masalasida oraliq belgini yozing. To‘liq dominantlikda maydon bo‘sh qoladi.'],
      ['Birinchi ota-ona va Ikkinchi ota-ona', 'Har ikkisi uchun AA, Aa yoki aa genotipidan birini tanlang.'],
    ],
    adminTip: 'Bitta irsiy belgini tanlang. Har elementdan to‘rtta katak va bitta nisbat savoli hosil bo‘ladi. Vaqtni elementlar soniga moslang.',
    sample: {
      title: 'Namuna. No‘xat donining shakli',
      intro: 'Punnett panjarasida no‘xat doni shaklining avlodga o‘tishini mashq qiling.',
      rules: 'To‘rtta katakdagi genotiplarni to‘ldiring, so‘ng fenotip nisbatini toping.',
      seconds: 140, points: 12, lives: 4,
      entries: [{ label: 'No‘xat donining shakli', dominant: 'Yumaloq', recessive: 'Burishgan', first: 'Aa', second: 'Aa' }],
    },
  },
  mikroskop: {
    play: [
      'Okulyar qiymati va kerakli kattalashtirishni o‘qing. Kerakli kattalashtirishni okulyarga bo‘lib, obyektivni toping.',
      'Fokus slayderini siljiting. Tasvir tiniqlashgani sayin fokusga yaqinlashasiz. Tiniq tasvirda namuna haqida ishora chiqadi.',
      'Ishoraga qarab preparatni tanlang va «Tekshirish» tugmasini bosing. Obyektiv, fokus va preparat birga tekshiriladi.',
    ],
    example: 'Okulyar 10× va kerakli kattalashtirish 100× bo‘lsa, 10× obyektivni tanlang. Tiniq tasvirda cho‘zinchoq kataklar ko‘rinsa, piyoz epidermisini izlang.',
    fields: [
      ['Preparat nomi', 'Ro‘yxatdan tanlanadigan to‘g‘ri javob. 160 belgigacha.'],
      ['Tiniq tasvirda beriladigan tavsif', 'Namunaning ko‘rinadigan xususiyati. 300 belgigacha.'],
      ['Tasvir turi', 'Katakli, Dumaloq, Tolali, Yashil hujayralar yoki Donachali ko‘rinishdan mosini tanlang.'],
      ['Okulyar va Obyektiv', 'Okulyar uchun 5×, 10×, 15× yoki 20×. Obyektiv uchun 4×, 10× yoki 40×. Ularning ko‘paytmasi o‘yindagi maqsad.'],
      ['Tiniq fokus holati', '10 dan 90 gacha butun son. O‘yin shu nuqta atrofidagi 7 birlikni qabul qiladi.'],
    ],
    adminTip: 'Preparat belgisi va chizma turini moslang. Masalan, piyoz epidermisi uchun katakli ko‘rinish, cho‘ziq va zich joylashgan hujayralar haqida ishora bering.',
    sample: {
      title: 'Namuna. Barg va piyoz preparatlari',
      intro: 'Sozlangan mikroskopda ikki xil o‘simlik to‘qimasini aniqlang.',
      rules: 'Kerakli obyektivni tanlang, fokusni sozlang va tiniq tavsif bo‘yicha preparatni belgilang.',
      seconds: 200, points: 14, lives: 5,
      entries: [
        { label: 'Piyoz epidermisi', hint: 'Bir qatlamda zich joylashgan uzunchoq, g‘ishtsimon hujayralar.', theme: 'brick', eyepiece: 10, objective: 10, focus: 57 },
        { label: 'Elodeya bargi', hint: 'Suv o‘simligi bargidagi ko‘p yashil xloroplastli hujayralar.', theme: 'green', eyepiece: 10, objective: 40, focus: 68 },
      ],
    },
  },
  krossvord: {
    play: [
      'Raqam bilan berilgan ta’rifni o‘qing. «Eniga» chapdan o‘ngga, «Bo‘yiga» yuqoridan pastga yoziladi.',
      'Har katakka bitta lotin harfini kiriting. Kesishgan katakdagi harf ikkala so‘zga mos kelsin.',
      'Barcha kataklar to‘lgach «Krossvordni tekshirish»ni bosing. O‘yin butun krossvordni birga tekshiradi.',
    ],
    example: '«Organizmning kuzatiladigan belgilari majmuasi» ta’rifiga FENOTIP mos. U 7 katakka yoziladi. Kesishgan joydagi harfni yon so‘z bilan solishtiring.',
    fields: [
      ['Lotin harflaridagi so‘z', '3–16 ta A–Z harfidan iborat javob, masalan, FERMENT. Kichik harf yozilsa, katta harfga o‘tkaziladi.'],
      ['Atama ta’rifi', 'O‘quvchi o‘qiydigan ishora. Bir so‘zga aniq mos tushadigan tavsif yozing. 300 belgigacha.'],
    ],
    adminTip: 'Kamida 2 ta so‘z qo‘shing. Avval eniga chiqadigan uzun so‘zni kiriting. Keyingi so‘zlarning har biri shu so‘z bilan kesishsin. Bo‘yiga tushadigan so‘zlar orasida kamida bitta ustun bo‘sh joy bo‘lsin. Sig‘adigan so‘zlar soni eniga so‘zning uzunligi va harflariga bog‘liq.',
    sample: {
      title: 'Namuna. O‘simlik va hujayra krossvordi',
      intro: 'To‘rtta biologik atamani ta’riflar bo‘yicha toping.',
      rules: 'Bitta eniga so‘zni va u bilan kesishadigan uchta bo‘yiga so‘zni to‘ldiring.',
      seconds: 230, points: 12, lives: 4,
      entries: [
        { word: 'FOTOSINTEZ', clue: 'Yorug‘lik energiyasi yordamida organik modda hosil qilish jarayoni.' },
        { word: 'FERMENT', clue: 'Biokimyoviy reaksiyani tezlashtiradigan biologik katalizator.' },
        { word: 'TOMIR', clue: 'Qon yoki o‘simlik shirasi o‘tadigan nay.' },
        { word: 'SPORA', clue: 'Ayrim organizmlarning ko‘payishi yoki tarqalishiga xizmat qiladigan hujayra.' },
      ],
    },
  },
  refleks: {
    play: [
      'Biologik gapni o‘qing va «To‘g‘ri» yoki «Noto‘g‘ri»ni bosing.',
      'Har bir javobdan so‘ng yangi gap chiqadi. To‘g‘ri javoblar ketma-ket kelsa, kombo qo‘shimcha ball beradi.',
      'Xato kombo hisobini nolga tushiradi va bitta imkoniyatni kamaytiradi. Qolgan gaplarga vaqt tugaguncha javob bering.',
    ],
    example: '«Nefron buyrakning tuzilish birligidir» gapiga «To‘g‘ri»ni bosing. «Trombositlar kislorod tashiydi» gapiga «Noto‘g‘ri»ni bosing.',
    fields: [
      ['Biologik gap', 'Bir qarashda tushuniladigan bitta fikr. 300 belgigacha.'],
      ['Gapning javobi', 'Gapning ilmiy jihatdan to‘g‘ri yoki noto‘g‘ri ekanini tanlang.'],
    ],
    adminTip: 'To‘g‘ri va noto‘g‘ri gaplarni aralashtiring. Har biri boshlang‘ich bilim bilan tekshirib bo‘ladigan bitta faktni ifodalasin. Vaqtni gaplar soniga qarab belgilang.',
    sample: {
      title: 'Namuna. Tezkor biologiya savollari',
      intro: 'Hujayra, odam va hasharotlar haqida to‘rtta gapni baholang.',
      rules: 'Har bir gapga tez javob bering. Ketma-ket to‘g‘ri javob kombo beradi.',
      seconds: 50, points: 10, lives: 3,
      entries: [
        { prompt: 'Nefron buyrakning tuzilish va faoliyat birligidir.', truth: true },
        { prompt: 'Trombositlar kislorod tashishga ixtisoslashgan.', truth: false },
        { prompt: 'Ribosomada oqsil yig‘iladi.', truth: true },
        { prompt: 'Voyaga yetgan hasharotda sakkizta oyoq bo‘ladi.', truth: false },
      ],
    },
  },
  vaqt: {
    play: [
      'Berilgan voqealarni o‘qing. Hozirgi kundan eng uzoqda bo‘lgan voqea eng qadimgi.',
      'Qolgan kartalardan eng qadimgisini bosing. To‘g‘ri joylangan voqea sanasi bilan vaqt chizig‘ida chiqadi.',
      'Qadimgi voqealardan yangilariga o‘tib, chiziqni to‘ldiring.',
    ],
    example: 'Tiktaalik davri taxminan 375 mln yil avval, dastlabki dinozavrlar davri taxminan 230 mln yil avval. Avval Tiktaalikni tanlang.',
    fields: [
      ['Voqea nomi', 'O‘quvchi kartochkada ko‘radigan nom. 160 belgigacha.'],
      ['Ko‘rsatiladigan davr', 'To‘g‘ri javobdan so‘ng chiqadigan vaqt matni. Masalan, taxminan 230 mln yil avval. 160 belgigacha.'],
      ['Necha yil avval', '0 dan 4 500 000 000 gacha butun son. O‘yin kattaroq sondan kichigiga tartiblaydi.'],
    ],
    adminTip: 'Masalan, 230 mln yil uchun yil maydoniga 230000000 kiriting. Har bir voqeaning yili farqli bo‘lsin. Ko‘rinadigan matn va raqam bir davrni ifodalasin.',
    sample: {
      title: 'Namuna. Qadimgi umurtqalilar va qirilib ketish',
      intro: 'Uchta geologik voqeani eng qadimgisidan boshlab joylashtiring.',
      rules: 'Har safar qolgan voqealardan eng qadimgisini tanlang.',
      seconds: 120, points: 12, lives: 4,
      entries: [
        { label: 'Tiktaalik yashagan davr', date: 'taxminan 375 mln yil avval', years: 375000000 },
        { label: 'Dastlabki dinozavrlar', date: 'taxminan 230 mln yil avval', years: 230000000 },
        { label: 'Bo‘r davrining tugashi', date: 'taxminan 66 mln yil avval', years: 66000000 },
      ],
    },
  },
};

const stageFields = [
  ['Bosqich nomi', 'Ro‘yxatda ko‘rinadigan sarlavha. 100 belgigacha.'],
  ['Vaqt (soniya)', 'Butun bosqich uchun 10–1800 soniya. 120 soniya ikki daqiqa.'],
  ['Asosiy ball', 'To‘g‘ri javob uchun 1–100 ball. O‘yin usuliga ko‘ra qo‘shimcha ball hisoblanishi mumkin.'],
  ['Xato imkoniyatlari', '1–20 ta. Har bir xato imkoniyatlar sonini bittaga kamaytiradi. Nolga tushganda urinish yakunlanadi.'],
  ['Topshiriq haqida', 'Boshlashdan oldin ko‘rinadigan qisqa tanishtiruv. Ixtiyoriy, 800 belgigacha.'],
  ['Qoidalar', 'O‘quvchi bajaradigan ishni yozing. 800 belgigacha. Vaqt, ball va urinishni o‘z raqamli maydonlarida belgilang.'],
  ['Bosqich rasmi', 'Qo‘shimcha ko‘rgazma uchun ixtiyoriy PNG, JPEG yoki WebP. 500 KB gacha.'],
];

export const gameExamples = Object.fromEntries(Object.entries(guides).map(([mechanic, guide]) => [mechanic, guide.sample]));

function fieldList(el, fields) {
  return el('dl', { class: 'game-guide-fields' }, fields.map(([label, description]) =>
    el('div', {}, el('dt', {}, label), el('dd', {}, description))));
}

export function gameGuide({ el }, mechanic, { admin = false, onExample } = {}) {
  const guide = guides[mechanic];
  if (!guide) throw new Error('Bu o‘yin uchun qo‘llanma topilmadi.');

  const title = admin ? 'Bosqich va element qo‘shish qo‘llanmasi' : 'Qanday o‘ynaladi?';
  const summary = el('summary', { class: 'game-guide-toggle' }, title);
  if (!admin) {
    return el('details', { class: 'game-guide' }, summary, el('div', { class: 'game-guide-body' },
      el('ol', { class: 'game-guide-steps' }, guide.play.map((step) => el('li', {}, step))),
      el('aside', { class: 'game-guide-example' }, el('h3', {}, 'Yechim namunasi'), el('p', {}, guide.example)),
      el('p', { class: 'game-guide-note' }, 'Xato bitta imkoniyatni kamaytiradi. Raqamlangan bosqichni imkoniyat yoki vaqt tugashidan oldin yakunlasangiz, ball reytingga qo‘shiladi va keyingi bosqich ochiladi. Erkin mashqda ball urinish natijasini ko‘rsatadi.')));
  }

  const example = onExample ? el('aside', { class: 'game-guide-example game-guide-action' }, el('div', {},
    el('h3', {}, 'Tayyor elementlar namunasi'), el('p', {}, `${guide.sample.title} · ${guide.sample.entries.length} ta element`)),
  el('button', { type: 'button', class: 'button button-secondary', onClick: () => onExample(structuredClone(guide.sample)) },
    'Namunani formaga joylash')) : null;
  const limit = ({ krossvord: '2–9 ta so‘z', piramida: '8 tagacha element', zanjir: '18 tagacha element' })[mechanic] ?? '12 tagacha element';
  return el('details', { class: 'game-guide' }, summary, el('div', { class: 'game-guide-body' },
    el('ol', { class: 'game-guide-steps' },
      el('li', {}, 'Yangi material uchun «Bosqich qo‘shish»ni, mavjud bosqich uchun «Tahrirlash»ni bosing.'),
      el('li', {}, 'Bosqichning nomi va qoidalarini yozing. «Element qo‘shish» bilan kerakli qatorlarni ochib, har birini to‘ldiring.'),
      el('li', {}, 'Shartlar va elementlarni tekshirib, «Saqlash»ni bosing. Qo‘shimcha bosqichlar tayyor dasturdagi uchinchi bosqichdan keyin ochila boshlaydi.')),
    example,
    el('div', { class: 'game-guide-columns' },
      el('section', {}, el('h3', {}, 'Element maydonlari'), el('p', { class: 'game-guide-note' }, `Bir bosqichga ${limit} kiriting.`),
        fieldList(el, guide.fields), el('p', { class: 'game-guide-note' }, guide.adminTip)),
      el('section', {}, el('h3', {}, 'Bosqich sozlamalari'), fieldList(el, stageFields)))));
}

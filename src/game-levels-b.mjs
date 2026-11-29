const level = (title, intro, rules, entries) => ({ title, intro, rules, entries });

const peaTraits = {
  shape: ['No‘xat donining shakli', 'yumaloq', 'burishgan'],
  seedColor: ['No‘xat donining rangi', 'sariq', 'yashil'],
  flowerColor: ['No‘xat gulining rangi', 'binafsha', 'oq'],
  podShape: ['No‘xat dukkagining shakli', 'to‘liq', 'siqilgan'],
  podColor: ['Yetilmagan no‘xat dukkagining rangi', 'yashil', 'sariq'],
  flowerPlace: ['No‘xat gulining joylashuvi', 'yon tomonda', 'uchida'],
  height: ['No‘xat poyasining bo‘yi', 'baland', 'past'],
};

function cross(trait, first, second) {
  const [label, dominant, recessive] = peaTraits[trait];
  return { label, dominant, recessive, first, second };
}

const genetika = [
  level('Ikki sof nav', 'Don shakli bo‘yicha ikkita sof nav avlodini hisoblang.', 'Qator va ustundagi harflarni juftlang. Har bir tanlov bitta katakni to‘ldiradi.', [cross('shape', 'AA', 'aa')]),
  level('Retsessiv belgi', 'Oq gulli ikkita no‘xat o‘simligidan qanday avlod chiqishini aniqlang.', 'Avval to‘rtta katakni to‘ldiring. Keyin dominant va retsessiv belgili kataklarni sanang.', [cross('flowerColor', 'aa', 'aa')]),
  level('Ikki xil gameta', 'Don rangi bo‘yicha bir ota-ona ikki xil gameta hosil qiladi.', 'Bir xil harf takrorlangan qator yoki ustunda ham barcha kataklarni hisoblang.', [cross('seedColor', 'Aa', 'aa')]),
  level('Ikki geterozigota', 'Poya bo‘yi bo‘yicha ikkala ota-ona geterozigota.', 'Har bir katakka qator va ustundan bittadan harf oling. Kamida bitta A bo‘lsa, dominant belgi namoyon bo‘ladi.', [cross('height', 'Aa', 'Aa')]),
  level('Dominant gomozigota', 'Dukkak shakli va gul rangida sof dominant nav qatnashgan ikki chatishtirishni solishtiring.', 'Har bir jadvalda nisbatni alohida hisoblang. AA va Aa kataklari dominant belgi guruhiga kiradi.', [cross('podShape', 'AA', 'Aa'), cross('flowerColor', 'AA', 'AA')]),
  level('Nisbatlarni solishtirish', 'Yetilmagan dukkak rangi va gulning joylashuvi bo‘yicha ikki alohida jadval tuzing.', 'Har yangi jadvalda ota-ona harflarini qayta o‘qing. Nisbat to‘rtta katak bo‘yicha yoziladi.', [cross('podColor', 'Aa', 'Aa'), cross('flowerPlace', 'aa', 'Aa')]),
  level('Genotip va belgi', 'Don shakli va dukkak shaklida genotip bilan tashqi belgining farqini ko‘ring.', 'Bir tashqi belgi bir nechta genotipga mos kelishi mumkin. Tanlashda AA, Aa va aa ni farqlang.', [cross('shape', 'Aa', 'Aa'), cross('podShape', 'aa', 'AA')]),
  level('Chatishtirishlarni taqqoslash', 'Poyasi baland no‘xat qatnashadigan ikki holatni natijasi bo‘yicha taqqoslang.', 'Aa va AA ota-onalarini ajrating. Har bir holatda jadvalni boshidan to‘ldiring.', [cross('height', 'Aa', 'aa'), cross('height', 'AA', 'Aa')]),
  level('Uch xil jadval', 'Don, gul va dukkak belgilariga oid uchta mustaqil jadvalni to‘ldiring.', 'Bu uchta alohida masala. Har bir jadvalda dominant va retsessiv kataklar jami to‘rtta.', [cross('seedColor', 'Aa', 'Aa'), cross('flowerPlace', 'AA', 'aa'), cross('podColor', 'aa', 'aa')]),
  level('Mendel sinovi', 'Uch xil ota-ona juftligini tartib bilan yeching va natijalarini taqqoslang.', 'Avval genotipni tanlang, so‘ng ko‘rinadigan belgini hisoblang. Retsessiv belgi faqat aa katagida chiqadi.', [cross('flowerColor', 'Aa', 'aa'), cross('podShape', 'Aa', 'Aa'), cross('shape', 'AA', 'AA')]),
];

function specimen(label, hint, theme, eyepiece, objective, focus) {
  return { label, hint, theme, eyepiece, objective, focus };
}

const slides = {
  onion: specimen('Piyoz epidermisi', 'Bir-biriga tutashgan cho‘ziq, to‘rtburchak hujayralarning devori aniq ko‘rinadi.', 'brick', 10, 4, 32),
  stomata: specimen('Barg og‘izchasi', 'Ikkita egri qo‘riqlovchi hujayra o‘rtasida tirqish bor.', 'oval', 10, 10, 49),
  pollen: specimen('O‘simlik changi', 'Gullardan olinadigan mayda, alohida donachalar yumaloq ko‘rinadi.', 'dots', 10, 4, 62),
  starch: specimen('Kartoshkadagi kraxmal donalari', 'Hujayraning zaxira moddasi sifatida to‘plangan turli kattalikdagi oval donalar.', 'oval', 10, 10, 41),
  elodea: specimen('Elodeya bargi', 'Suv o‘simligi bargidagi ko‘pburchak hujayralarda mayda yashil tanachalar bor.', 'green', 10, 10, 36),
  xylem: specimen('O‘simlik ksilemasi', 'Poya bo‘ylab cho‘zilgan, devori qalin va ichi bo‘sh o‘tkazuvchi naylar.', 'fiber', 10, 4, 54),
  leafSection: specimen('Bargning ustunsimon to‘qimasi', 'Barg ko‘ndalang kesimida yuqori epidermis tagida zich, tik, yashil hujayralar ko‘rinadi.', 'green', 15, 10, 67),
  muscle: specimen('Skelet mushagi', 'Uzun, parallel tolalarda navbatlashgan och va to‘q ko‘ndalang chiziqlar bor.', 'fiber', 10, 10, 71),
  redCell: specimen('Sutemizuvchining qizil qon hujayrasi', 'Kislorod tashiydigan mayda disklarda yadro ko‘rinmaydi, markazi chetga nisbatan ochroq.', 'dots', 10, 40, 46),
  epithelium: specimen('Yassi epiteliy', 'Yupqa qoplovchi qatlamda yassi hujayralar bir-biriga yaqin joylashgan.', 'brick', 10, 10, 57),
  fat: specimen('Yog‘ to‘qimasi', 'Yirik zaxira tomchisi hujayraning katta qismini egallab, yadroni chetga suradi.', 'oval', 15, 10, 64),
  neuron: specimen('Neyron', 'Markaziy hujayra tanasidan bir nechta shoxlangan o‘simta va uzun o‘simta chiqadi.', 'fiber', 10, 10, 42),
  euglena: specimen('Evglena', 'Xivchini va yashil xloroplastlari bor cho‘ziq bir hujayrali organizm.', 'green', 15, 40, 45),
  paramecium: specimen('Infuzoriya', 'Cho‘zinchoq bir hujayrali organizm tanasining chetida qisqa kiprikchalar ko‘rinadi.', 'oval', 15, 40, 59),
  amoeba: specimen('Amyoba', 'Notekis konturli bir hujayrali organizm vaqtinchalik o‘simtalar hosil qiladi.', 'oval', 10, 10, 68),
};

const mikroskop = [
  level('Birinchi preparatlar', 'Ikki o‘simlik preparatini chizmasi va ta’rifi bo‘yicha taning.', 'Preparatni topish uchun obyektivni almashtiring va fokusni tasvir tiniqlashguncha sozlang.', [slides.onion, slides.pollen]),
  level('Barg yuzasi', 'Barg hujayralari va yuzasidagi gaz almashinuvi tirqishini qidiring.', 'Mayda yashil tanachalar va juft egri hujayralar turli preparatga xos.', [slides.elodea, slides.stomata]),
  level('Zaxira va o‘tkazish', 'O‘simlik zaxira zarralarini suyuqlik o‘tkazadigan naylardan ajrating.', 'Oval donalar va cho‘ziq naylarning farqiga e’tibor bering. Har preparatda fokusni alohida sozlang.', [slides.starch, slides.xylem, slides.onion]),
  level('Bargning ichki tuzilishi', 'Barg yuzasi bilan uning ko‘ndalang kesimini taqqoslang.', 'Tik yashil hujayralarni barg yuzasidagi juft qo‘riqlovchi hujayralardan farqlang.', [slides.leafSection, slides.stomata, slides.elodea]),
  level('Hayvon to‘qimalari', 'Qoplovchi, harakatlantiruvchi va zaxira saqlovchi to‘qimalarni taning.', 'Tiniqlikni topgach hujayralarning joylashuvi, tolalar va yirik tomchi ko‘rinishini solishtiring.', [slides.epithelium, slides.muscle, slides.fat]),
  level('Qon va asab', 'Qizil qon hujayrasini asab hujayrasidan ajrating.', 'Qon hujayrasini ko‘rishda yuqoriroq obyektivni sinang. Neyronda tanadan chiqqan o‘simtalarga qarang.', [slides.redCell, slides.neuron, slides.epithelium]),
  level('Bir hujayrali organizmlar', 'Uch virtual preparatni shakl va harakat tuzilmalari bo‘yicha taqqoslang.', 'Xivchin, kiprikcha va vaqtinchalik o‘simta uch xil belgidir. Preparatni ta’rif bilan tekshiring.', [slides.euglena, slides.paramecium, slides.amoeba]),
  level('O‘simlik preparatlari to‘plami', 'Bir necha virtual o‘simlik preparatini navbat bilan sozlang.', 'Tashqi qatlam, o‘tkazuvchi nay va yashil to‘qimani hujayra shakliga qarab ajrating.', [slides.onion, slides.xylem, slides.leafSection, slides.pollen]),
  level('Shakl va tuzilma', 'Bir qarashda o‘xshash oval yoki cho‘ziq tasvirlarni tafsilotidan ajrating.', 'Bitta belgi yetarli bo‘lmaganda ta’rifga qayting. Nay, tomchi, xivchin va chiziqni izlang.', [slides.fat, slides.starch, slides.euglena, slides.muscle]),
  level('Preparatlar sinovi', 'Besh virtual preparatda shakl, ichki belgi, fokus va obyektivni moslang.', 'Har safar to‘g‘ri obyektiv va tiniq fokusni toping, so‘ng preparat nomini belgilang.', [slides.redCell, slides.stomata, slides.neuron, slides.paramecium, slides.elodea]),
];

function crossword(title, intro, rules, words) {
  return level(title, intro, rules, words.map(([word, clue]) => ({ word, clue })));
}

const krossvord = [
  crossword('Hujayra atamalari', 'Hujayra tuzilishi va faoliyatiga oid uch atamani toping.', 'Eniga yoziladigan uzun so‘zdan boshlang. Umumiy harf bo‘yiga javobni tekshirishga yordam beradi.', [
    ['SITOPLAZMA', 'Plazmatik membrana ichidagi, eukariot hujayrada yadrodan tashqari ichki qism.'],
    ['SINTEZ', 'Oddiy tarkibiy qismlardan murakkab modda hosil qilish jarayoni.'],
    ['ORGANOID', 'Hujayra ichida muayyan vazifani bajaradigan tuzilma.'],
  ]),
  crossword('O‘simlikning bargi', 'Bargning oziqlanishi, tuzilishi va gaz almashinuvi haqida so‘zlarni toping.', 'Har katakka bitta harf kiriting. So‘z uzunligi ta’rif yonida ko‘rsatiladi.', [
    ['FOTOSINTEZ', 'Yorug‘lik energiyasi yordamida organik modda hosil qilish jarayoni.'],
    ['FLOEMA', 'Organik moddalarni o‘simlik bo‘ylab tashuvchi to‘qima.'],
    ['TOMIR', 'Barg plastinkasida ko‘rinadigan, o‘tkazuvchi to‘qimalar tutamidan iborat chiziqsimon tuzilma.'],
    ['STOMA', 'Barg og‘izchasining xalqaro atamasi.'],
  ]),
  crossword('Asab va sezgi', 'Asab tizimidagi hujayra va aloqa atamalarini eslang.', 'Eniga va bo‘yiga yo‘nalishlarini tekshiring. Bitta katak ikkala javobga ham tegishli bo‘lishi mumkin.', [
    ['RETSEPTOR', 'Ta’sirni qabul qiladigan sezuvchi hujayra yoki tuzilma.'],
    ['REFLEKS', 'Asab tizimi ishtirokida ta’sirga qaytariladigan javob.'],
    ['SINAPS', 'Neyron signali boshqa hujayraga o‘tadigan maxsus tutashuv.'],
    ['EPITELIY', 'Tananing tashqi sirti va ayrim ichki bo‘shliqlarini qoplaydigan to‘qima.'],
  ]),
  crossword('Tayanch va harakat', 'Tana tuzilishi va harakatga oid to‘rtta atamani yozing.', 'Ta’rifda so‘ralgan atamani yozing. Birlikdagi shaklni ishlating.', [
    ['MUSHAK', 'Qisqarib harakat hosil qiladigan a’zo.'],
    ['MIOZIN', 'Mushak qisqarishida aktin bilan o‘zaro ta’sirlashadigan oqsil.'],
    ['SKELET', 'Tananing suyaklardan tuzilgan tayanch tizimi.'],
    ['AKTIN', 'Mushakning ingichka iplaridagi asosiy oqsillardan biri.'],
  ]),
  crossword('Ekologik bog‘lanishlar', 'Tabiatdagi guruhlar va ularning o‘zaro aloqalarini nomlang.', 'Avval eng aniq ta’rifni yeching. Kesishgan harflardan qolgan so‘zlarga o‘ting.', [
    ['EKOTIZIM', 'Bir joydagi organizmlar va ularning jonsiz muhiti birgalikda hosil qiladigan tizim.'],
    ['EVOLYUTSIYA', 'Populyatsiyalarda irsiy belgilarning avlodlar davomida o‘zgarishi.'],
    ['OZUQA', 'Organizm energiya va tarkibiy moddalar oladigan manba.'],
    ['INDIVID', 'Populyatsiya tarkibidagi yakka organizm.'],
    ['MUHIT', 'Organizm yashaydigan atrof-sharoitning umumiy nomi.'],
  ]),
  crossword('Organizmning ichki muhiti', 'Ichki a’zolar, qon va to‘qimaga oid atamalarni yozing.', 'Katakni to‘ldirishdan oldin so‘zdagi harflar sonini tekshiring.', [
    ['ERITROTSIT', 'Kislorod tashiydigan qizil qon hujayrasi.'],
    ['ELASTIN', 'Ayrim to‘qimalarga qayishqoqlik beradigan oqsil.'],
    ['INTESTINUM', 'Ichakning lotincha anatomik nomi.'],
    ['TOMIR', 'Qon yuradigan nay.'],
    ['SKELET', 'Tana a’zolariga mexanik tayanch beradigan suyaklar majmuasi.'],
  ]),
  crossword('Irsiyat va rivojlanish', 'Irsiy tuzilma, tashqi belgi va rivojlanish atamalarini toping.', 'Lotin harflarini ishlating. Umumiy katakda ikkala ta’rifning harfi bir xil bo‘ladi.', [
    ['XROMOSOMA', 'DNK va unga bog‘langan oqsillardan tashkil topgan irsiy tuzilma.'],
    ['XLOROPLAST', 'Yashil o‘simlik hujayrasida fotosintez sodir bo‘ladigan organoid.'],
    ['ORGANOID', 'Masalan, xloroplast va mitoxondriya kiradigan hujayra tuzilmalari guruhining birlik shakli.'],
    ['SEGREGATSIYA', 'Gameta hosil bo‘lishida bir gen allellarining bir-biridan ajralishi.'],
    ['ALLEL', 'Genning muqobil variantlaridan biri.'],
  ]),
  crossword('To‘qimalar va himoya', 'Organizmning qoplovchi, immun va biriktiruvchi tuzilmalariga oid atamalarni kiriting.', 'Bo‘yiga ta’riflarda yordamchi so‘zlar bor. Ularni eniga yozilgan harflar bilan tekshiring.', [
    ['EPITELIY', 'Tana sirtini yoki a’zolar ichki bo‘shlig‘ini qoplaydigan hujayralar qatlami.'],
    ['ELASTIN', 'Qayishqoq tolalar tarkibidagi oqsil.'],
    ['IMMUNITET', 'Organizmning begona omillarni tanib, ularga qarshi javob bera olish xususiyati.'],
    ['TOLA', 'Mushak, asab yoki biriktiruvchi to‘qimada uchraydigan cho‘ziq tuzilmaning qisqa nomi.'],
    ['YADRO', 'Eukariot hujayraning xromosomalari joylashgan asosiy bo‘limi.'],
  ]),
  crossword('Botanika lug‘ati', 'O‘simlik hujayrasi, to‘qima va ko‘payish atamalarini eslang.', 'Ta’riflarning raqamiga qarab tegishli qator yoki ustunni toping.', [
    ['TRANSPIRATSIYA', 'O‘simlikning yer usti qismlaridan suv bug‘lanishi.'],
    ['TALLOM', 'Ildiz, poya va bargga ajralmagan vegetativ tana.'],
    ['AERATSIYA', 'Muhitning havo bilan ta’minlanishi.'],
    ['SPORA', 'Ayrim organizmlarda ko‘payish va tarqalishga xizmat qiladigan hujayra.'],
    ['RIZOID', 'Yo‘sinlarda tanani taglikka biriktiruvchi ildizsimon tuzilma.'],
    ['YADRO', 'Eukariot hujayrada irsiy axborotning asosiy qismi saqlanadigan tuzilma.'],
  ]),
  crossword('Aralash biologiya', 'Bir necha mavzuni bog‘laydigan olti atamali krossvordni yakunlang.', 'Uzun atamani yozib, kesishgan harflarni boshqa ta’riflar bilan birma-bir tekshiring.', [
    ['FOTOSINTEZ', 'Yorug‘lik energiyasi kimyoviy energiya sifatida bog‘lanadigan biologik jarayon.'],
    ['FERMENT', 'Biologik reaksiyani tezlashtiradigan katalizator.'],
    ['TOQIMA', 'O‘xshash vazifani bajaradigan hujayralar va hujayralararo modda majmuasi. O‘ harfini O ko‘rinishida yozing.'],
    ['SINAPS', 'Asab impulsi keyingi hujayraga uzatiladigan tutashuv.'],
    ['NEYRON', 'Asab tizimida axborot qabul qiladigan va uzatadigan hujayra.'],
    ['ELASTIN', 'Ba’zi biriktiruvchi to‘qimalarning qayishqoqligiga hissa qo‘shadigan oqsil.'],
  ]),
];

function reflex(title, intro, rules, cards) {
  return level(title, intro, rules, cards.map(([prompt, truth]) => ({ prompt, truth })));
}

const refleks = [
  reflex('Hujayrani tani', 'Hujayra tuzilmalari haqidagi gaplarni tekshiring.', 'Har gap uchun «To‘g‘ri» yoki «Noto‘g‘ri» ni tanlang. Ketma-ket to‘g‘ri javob bonus beradi.', [
    ['Ribosomalar oqsil sintezida qatnashadi.', true], ['Xloroplast hayvon hujayrasiga xos organoid.', false], ['Hujayra membranasi moddalar o‘tishini boshqarishda qatnashadi.', true], ['Mitoxondriya irsiy axborotning barchasini saqlaydi.', false], ['O‘simlik hujayrasida hujayra devori bo‘lishi mumkin.', true],
  ]),
  reflex('Barg, poya, ildiz', 'O‘simlik a’zolari vazifalarini tezda ajrating.', 'Har doim va faqat kabi so‘zlar gap ma’nosini o‘zgartirishi mumkin. Gapni oxirigacha o‘qing.', [
    ['Ildiz suv va mineral moddalarni o‘zlashtiradi.', true], ['Yashil bargdagi fotosintezda xlorofill ishtirok etmaydi.', false], ['O‘tkazuvchi to‘qimalar o‘simlik organlari o‘rtasida moddalarni tashiydi.', true], ['Barg og‘izchalari gaz almashinuvida qatnashmaydi.', false], ['Poya barglarni tutib turishi mumkin.', true],
  ]),
  reflex('Umurtqali va umurtqasiz', 'Hayvonlar guruhlari haqidagi belgilarni tekshiring.', 'Har bir ta’rifni tegishli guruh bilan solishtiring. Javobni tanlashdan oldin sonlar va umumlashtirishlarni tekshiring.', [
    ['Hasharotlarning odatda uch juft oyog‘i bor.', true], ['O‘rgimchak hasharotlar sinfiga kiradi.', false], ['Qushlarda pat bo‘ladi.', true], ['Baliqlarning barchasi o‘pka bilan nafas oladi.', false], ['Ko‘rshapalak sutemizuvchidir.', true], ['Baqa sudralib yuruvchidir.', false],
  ]),
  reflex('Ovqat hazmi va qon', 'Odamning ichki tizimlari haqidagi oltita gapni ajrating.', 'A’zoning nomi bilan uning vazifasini solishtiring.', [
    ['Yurak qonni tomirlar bo‘ylab haydaydi.', true], ['Arteriyalar qonni doim yurakka olib keladi.', false], ['Ozuqa moddalarining ko‘p qismi ingichka ichakda so‘riladi.', true], ['Oshqozonning yagona vazifasi suvni so‘rishdir.', false], ['So‘lak ovqat hazmining boshlanishida qatnashadi.', true], ['Jigarning ovqat hazm qilishga aloqasi yo‘q.', false],
  ]),
  reflex('Meros va belgilar', 'Oddiy irsiyat tushunchalarini birma-bir tekshiring.', 'Belgining ko‘rinishi bilan uni ifodalovchi genotipni ajrating.', [
    ['Allel genning variantidir.', true], ['Aa yozuvida ikkala allel bir xil.', false], ['To‘liq dominantlik modelida Aa dominant fenotipni ko‘rsatadi.', true], ['Mendelning bitta genli modelida har gameta shu genning ikki allelini oladi.', false], ['Fenotip organizmning kuzatiladigan belgilarini anglatadi.', true], ['Irsiyatga faqat tashqi muhit ta’sir qiladi.', false],
  ]),
  reflex('Oziq tarmog‘i', 'Produsentlar, iste’molchilar va parchalovchilarni ajrating.', 'Gapdagi organizm yoki moddaning ekotizimdagi roliga qarang.', [
    ['Yashil o‘simliklar oziq zanjirida birlamchi ishlab chiqaruvchi bo‘lishi mumkin.', true], ['Zamburug‘lar hech qachon organik qoldiqni parchalamaydi.', false], ['O‘txo‘r hayvon o‘simlik bilan oziqlana oladi.', true], ['Bir ekotizimda organizm faqat bitta oziq bog‘lanishiga ega bo‘ladi.', false], ['Chirindi hosil bo‘lishida parchalovchilar qatnashadi.', true], ['Quyosh nuri biologik organizmdir.', false],
  ]),
  reflex('Mikroskop va to‘qima', 'Virtual mikroskop va to‘qimalar bo‘yicha tezkor qaror qiling.', 'Kattalashtirish va fokusning vazifalarini alohida baholang.', [
    ['Okulyar orqali tasvirga qaraladi.', true], ['Fokusni sozlash preparatning haqiqiy o‘lchamini o‘zgartiradi.', false], ['Neyron axborot uzatishda qatnashadi.', true], ['Barg og‘izchasi odatda ikkita qo‘riqlovchi hujayra bilan chegaralangan.', true], ['Skelet mushagi hujayralari suv o‘tkazuvchi o‘simlik naylaridir.', false], ['Kattalashtirish ortsa, ko‘rish maydoni odatda kichrayadi.', true], ['Har bir tasvir faqat eng kuchli obyektivdagina tiniq ko‘rinadi.', false],
  ]),
  reflex('Tiriklik sathlari', 'Hujayra, to‘qima, a’zo, organizm va populyatsiyani farqlang.', 'Gapning qaysi biologik sathga tegishli ekanini aniqlab oling.', [
    ['Yurak odam organizmining a’zosi.', true], ['Populyatsiya turli turlardan tuzilgan ekologik jamoaning aynan o‘zi.', false], ['Yakka hujayrali organizmda bitta hujayra tiriklik vazifalarini bajaradi.', true], ['Jonsiz muhit ekotizim tarkibiga kirmaydi.', false], ['To‘qima muayyan vazifani bajaradigan hujayralardan tashkil topishi mumkin.', true], ['Hamma tirik organizmlar ko‘p hujayrali.', false], ['Bitta o‘rmonda bir nechta tur populyatsiyasi yashashi mumkin.', true],
  ]),
  reflex('O‘zgarish va moslanish', 'Evolyutsiya va muhit haqidagi gaplarda asosiy fikrni toping.', 'Bitta organizmning hayoti bilan populyatsiyaning ko‘p avlodli o‘zgarishini farqlang.', [
    ['Evolyutsiya populyatsiyalarda avlodlar davomida ro‘y beradi.', true], ['Organizmga foydali bo‘lgan har qanday belgi barcha muhitlarda bir xil foyda beradi.', false], ['Fosillar qadimgi organizmlar haqida ma’lumot berishi mumkin.', true], ['Bir individning o‘sishi uning turida evolyutsiya sodir bo‘lganini bildiradi.', false], ['Tabiiy tanlanishda ayrim irsiy belgilar ma’lum sharoitda ko‘payish imkoniyatiga ta’sir qilishi mumkin.', true], ['Hozir tirik bo‘lgan barcha turlar qadimdan o‘zgarmagan.', false], ['Muhit sharoiti o‘zgarishi populyatsiyaga ta’sir qilishi mumkin.', true],
  ]),
  reflex('Aralash tezkor sinov', 'Hujayradan ekotizimgacha turli mavzulardagi sakkizta gapni tekshiring.', 'Har yangi gapda mavzu almashishi mumkin. Ketma-ket to‘g‘ri javoblar bonusni oshiradi.', [
    ['Bargdagi ksilema suv tashishda qatnashadi.', true], ['DNKning odatiy juftligida A bilan U juftlashadi.', false], ['Umumiy kattalashtirishni topish uchun okulyar va obyektiv kattalashtirishlari ko‘paytiriladi.', true], ['Barcha zamburug‘larda xloroplast bor.', false], ['Yassi epiteliy qoplovchi to‘qimalardan biridir.', true], ['To‘liq dominantlik modelida aa genotipi dominant fenotipni beradi.', false], ['Tasniflashda turkum pog‘onasi oiladan kengroq.', true], ['Tuproq namligi tirik organizm hisoblanadi.', false],
  ]),
];

function milestone(label, years, date) {
  return { label, years, date: `taxminan ${date} avval` };
}

// Davr chegaralari https://stratigraphy.org/chart, odamga oid sanalar https://humanorigins.si.edu/evidence/dating
const milestones = {
  early: milestone('Juda qadimgi hujayraviy hayot izlari', 3_500_000_000, '3,5 mlrd yil'),
  oxygen: milestone('Atmosferada kislorodning sezilarli ortishi', 2_400_000_000, '2,4 mlrd yil'),
  eukaryote: milestone('Qadimgi eukariot hujayralar izlari', 1_800_000_000, '1,8 mlrd yil'),
  ediacaran: milestone('Ediakar davridagi yirik ko‘p hujayrali organizmlar', 575_000_000, '575 mln yil'),
  cambrian: milestone('Kembriy davrining boshlanishi', 539_000_000, '539 mln yil'),
  plantSpores: milestone('Quruqlik o‘simliklarining qadimgi sporalari', 460_000_000, '460 mln yil'),
  devonian: milestone('Devon davrining boshlanishi', 420_000_000, '420 mln yil'),
  tiktaalik: milestone('Tiktaalik yashagan davr', 375_000_000, '375 mln yil'),
  carboniferous: milestone('Karbon davrining boshlanishi', 359_000_000, '359 mln yil'),
  amniotes: milestone('Qadimgi amniotalarning qoldiqlari', 315_000_000, '315 mln yil'),
  permian: milestone('Perm oxiridagi yirik qirilib ketish', 252_000_000, '252 mln yil'),
  dinosaurs: milestone('Qadimgi dinozavrlar paydo bo‘lishi', 230_000_000, '230 mln yil'),
  jurassic: milestone('Yura davrining boshlanishi', 201_000_000, '201 mln yil'),
  archaeopteryx: milestone('Arxeopteriks yashagan davr', 150_000_000, '150 mln yil'),
  flowering: milestone('Qadimgi gulli o‘simliklar tarqalishi', 125_000_000, '125 mln yil'),
  cretaceous: milestone('Bo‘r davri oxiridagi yirik qirilib ketish', 66_000_000, '66 mln yil'),
  whales: milestone('Qadimgi kitlarning ilk vakillari', 50_000_000, '50 mln yil'),
  stoneTools: milestone('Eng qadimgi ma’lum tosh qurollardan ayrimlari', 3_300_000, '3,3 mln yil'),
  lucy: milestone('Lucy nomli avstralopitek yashagan davr', 3_180_000, '3,18 mln yil'),
  erectus: milestone('Homo erectusning eng qadimgi ma’lum qoldiqlaridan ayrimlari', 1_890_000, '1,89 mln yil'),
  sapiens: milestone('Homo sapiensning eng qadimgi ma’lum vakillaridan ayrimlari', 300_000, '300 ming yil'),
};

function timeline(title, intro, rules, ids) {
  return level(title, intro, rules, ids.map((id) => milestones[id]));
}

const evolyutsiya = [
  timeline('Qadimgi Yer', 'Juda qadimgi tiriklik va atmosfera bilan bog‘liq voqealarni tartiblang.', 'Birinchi katakka eng qadimgi voqeani tanlang. To‘g‘ri tanlovdan keyin uning taxminiy vaqti chiqadi.', ['early', 'oxygen', 'eukaryote', 'ediacaran']),
  timeline('Kembriy sari', 'Yirik qadimgi organizmlardan Devon davrigacha bo‘lgan tarixni tartiblang.', 'Voqea kartalarini qadimgisidan yangisiga tanlang. Har bir karta faqat bir marta ishlatiladi.', ['eukaryote', 'ediacaran', 'cambrian', 'plantSpores', 'devonian']),
  timeline('Quruqlikdagi ilk izlar', 'Quruqlik o‘simliklari va dastlabki amniotalar bilan bog‘liq besh bekatni joylang.', 'Avval keng geologik davrlar ketma-ketligini eslang. Keyin ularga oid organizmlarni joylang.', ['plantSpores', 'devonian', 'tiktaalik', 'carboniferous', 'amniotes']),
  timeline('Permdan Yura davrigacha', 'Yirik qirilib ketishlar va ilk dinozavrlar bilan bog‘liq davrlarni solishtiring.', 'Eng eski hodisani tanlang. Davrning boshlanishi o‘sha davrda yashagan keyingi organizmdan oldin keladi.', ['amniotes', 'permian', 'dinosaurs', 'jurassic', 'archaeopteryx']),
  timeline('Dinozavrlar va gulli o‘simliklar', 'Mezozoy davrida sodir bo‘lgan besh voqeani vaqt yo‘liga joylang.', 'Yura boshi bilan Bo‘r oxiri orasiga qaysi topilmalar tushishini aniqlang.', ['dinosaurs', 'jurassic', 'archaeopteryx', 'flowering', 'cretaceous']),
  timeline('Bo‘r chegarasidan keyin', 'Yirik qirilib ketishdan oldingi va keyingi voqealarni taqqoslang.', 'Qadimgiroq voqea kattaroq «yil avval» qiymatiga ega. Tarkibiy ketma-ketlikni taxminiy sanalar bilan tekshiring.', ['archaeopteryx', 'flowering', 'cretaceous', 'whales', 'stoneTools']),
  timeline('Odam evolyutsiyasi izlari', 'Tosh qurollar va qadimgi odam turlari vaqtlarini tartiblang.', 'Million yil bilan ming yilni farqlang. Qadimgi tosh qurollar va Lucy sanalari bir-biriga yaqin.', ['stoneTools', 'lucy', 'erectus', 'sapiens']),
  timeline('O‘simliklar va yashash muhiti', 'Kislorodli atmosfera, o‘simliklar qoldiqlari va gulli o‘simliklar tarixini bog‘lang.', 'Atmosferadagi katta o‘zgarish, quruqlik o‘simliklari izlari va gulli o‘simliklar tarqalishi turli vaqtga tegishli.', ['oxygen', 'eukaryote', 'plantSpores', 'devonian', 'carboniferous', 'flowering']),
  timeline('Umurtqalilar tarixi', 'Tiktaalikdan qadimgi kitlargacha bo‘lgan voqealarni tartiblang.', 'Kartalarni qadimgi suv umurtqalilaridan boshlab joylashtiring. Dengizga moslashgan qadimgi kitlar keyinroq keladi.', ['tiktaalik', 'amniotes', 'permian', 'dinosaurs', 'archaeopteryx', 'whales']),
  timeline('Tiriklik tarixining yakuniy sinovi', 'Milliard yil avvalgi hujayraviy izlardan qadimgi odamga qadar yetti voqeani joylang.', 'Eng olis voqeadan boshlang. Sanalar chiqishi bilan keyingi joy uchun ulardan tayanch sifatida foydalaning.', ['early', 'oxygen', 'cambrian', 'plantSpores', 'dinosaurs', 'cretaceous', 'sapiens']),
];

export const levelsB = { genetika, mikroskop, krossvord, refleks, evolyutsiya };

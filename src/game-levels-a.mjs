const level = (title, intro, rules, entries) => ({title, intro, rules, entries});

const cellParts = {
  devor: ['Hujayra devori', 'Hujayraning tashqi qattiq qavati. Tayanch beradi va shaklini saqlaydi.', 12, 16],
  membrana: ['Plazmatik membrana', 'Devor ichkarisidagi tanlab o‘tkazuvchi parda. Moddalar kirishi va chiqishini boshqaradi.', 19, 25],
  yadro: ['Yadro', 'Hujayra irsiy axborotining katta qismi xromosomalarda saqlanadigan soha.', 44, 34],
  yadrocha: ['Yadrocha', 'Yadro ichidagi ribosoma bo‘laklari yig‘iladigan soha.', 42, 41],
  yadroQobigi: ['Yadro qobig‘i', 'Yadroni sitoplazmadan ajratuvchi ikki qavatli to‘siq.', 35, 36],
  mitoxondriya: ['Mitoxondriya', 'Hujayra nafas olishi orqali ATF hosil bo‘lishida qatnashadi.', 27, 65],
  xloroplast: ['Xloroplast', 'Yorug‘lik energiyasidan foydalanib fotosintez bajariladigan organoid.', 77, 25],
  tonoplast: ['Tonoplast', 'Markaziy vakuolani sitoplazmadan ajratadigan membrana.', 76, 46],
  vakuola: ['Markaziy vakuola', 'Suv va erigan moddalar to‘planadigan yirik bo‘shliq. Ichki bosimni ushlab turishga yordam beradi.', 68, 55],
  ribosoma: ['Ribosoma', 'Aminokislotalardan oqsil zanjiri yig‘iladigan zarracha.', 31, 82],
  donadorTor: ['Donador endoplazmatik to‘r', 'Yadroga yaqin, sirtida ribosomalar joylashgan membranalar to‘ri.', 53, 31],
  silliqTor: ['Silliq endoplazmatik to‘r', 'Sirtida ribosoma bo‘lmagan, lipid sintezida qatnashadigan membranalar to‘ri.', 57, 43],
  golji: ['Golji apparati', 'Moddalarni o‘zgartiradi, saralaydi va pufakchalarga joylaydi.', 49, 65],
  plazmodesma: ['Plazmodesma', 'Qo‘shni o‘simlik hujayralarini devor orqali bog‘laydigan ingichka kanal.', 88, 76],
  sitoplazma: ['Sitoplazma', 'Organoidlarni o‘rab turgan va ko‘p kimyoviy reaksiyalar kechadigan ichki muhit.', 65, 79],
  peroksisoma: ['Peroksisoma', 'Vodorod peroksidni parchalashga yordam beradigan fermentlar saqlaydi.', 40, 74]
};

const bodyParts = {
  miya: ['Bosh miya', 'Bosh suyagida. Sezgilarni qayta ishlaydi va harakatlarni boshqarishda qatnashadi.', 50, 10],
  kuz: ['Ko‘z', 'Yuzning yuqori qismida. To‘r pardasi yorug‘likni sezadi.', 57, 16],
  quloq: ['Quloq', 'Boshning yon tomonida. Eshitish va muvozanatni sezishda qatnashadi.', 63, 12],
  burun: ['Burun bo‘shlig‘i', 'Yuzning o‘rtasida. Kirayotgan havoni isitadi va namlaydi.', 50, 17],
  til: ['Til', 'Og‘iz bo‘shlig‘ida. Ta’m bilish va ovqatni aralashtirishda ishtirok etadi.', 49, 22],
  bez: ['Qalqonsimon bez', 'Bo‘yinning oldida. Modda almashinuviga ta’sir qiluvchi gormonlar ajratadi.', 44, 27],
  kekirdak: ['Kekirdak', 'Bo‘yindan ko‘krak qafasiga tushuvchi havo yo‘li.', 52, 32],
  ungUpka: ['O‘ng o‘pka', 'Tananing o‘ng tomonida gaz almashinuvi kechadi. Olddan chizmada chapda.', 38, 38],
  chapUpka: ['Chap o‘pka', 'Tananing chap tomonida gaz almashinuvi kechadi. Olddan chizmada o‘ngda.', 61, 38],
  yurak: ['Yurak', 'Ikki o‘pka orasida, markazdan sal chapda. Qonni tomirlarga haydaydi.', 52, 44],
  diafragma: ['Diafragma', 'Ko‘krak va qorin bo‘shlig‘i orasidagi mushak. Qisqarganda nafas olishga yordam beradi.', 49, 48],
  jigar: ['Jigar', 'Qorin yuqorisining o‘ngida. O‘t suyuqligini ishlab chiqaradi.', 39, 51],
  oshqozon: ['Oshqozon', 'Qorin yuqorisining chapida. Ovqatni aralashtiradi va hazmni davom ettiradi.', 59, 51],
  bezOshqozon: ['Oshqozonosti bezi', 'Oshqozon orqasida. Hazm fermentlari va insulin kabi gormonlar ishlab chiqaradi.', 53, 55],
  ungBuyrak: ['O‘ng buyrak', 'Belning o‘ng tomonida. Qondagi chiqindilarni chiqarishda qatnashadi.', 41, 58],
  chapBuyrak: ['Chap buyrak', 'Belning chap tomonida. Suv va tuzlar muvozanatini tartibga solishda qatnashadi.', 59, 58],
  ingichka: ['Ingichka ichak', 'Qorin o‘rtasida. Ozuqa moddalarining asosiy qismi shu yerda so‘riladi.', 49, 62],
  yugon: ['Yo‘g‘on ichak', 'Ingichka ichakni o‘rab turadi. Suvning qolgan qismini so‘rishda qatnashadi.', 57, 66],
  pufak: ['Siydik pufagi', 'Chanoq sohasida. Siydikni vaqtincha saqlaydi.', 50, 72]
};

const markers = (parts, keys) => keys.map((key) => {
  const [label, hint, x, y] = parts[key];
  return {label, hint, x, y};
});
const cellLevel = (title, intro, rules, ...keys) => level(title, intro, rules, markers(cellParts, keys));
const bodyLevel = (title, intro, rules, ...keys) => level(title, intro, rules, markers(bodyParts, keys));

const tiles = (mode, bases) => [...bases].map((base) => ({mode, base}));
const cards = (...groups) => groups.flatMap(([mode, bases]) => tiles(mode, bases));
const pairLevel = (title, intro, rules, entries) => level(title, intro, rules, entries);

const classification = (name, intro, taxa) => level(name, intro,
  'Organizmning ilmiy nomlarini eng keng guruhdan tur darajasigacha navbat bilan tanlang. Har bir nom bir marta ishlatiladi.',
  taxa.map((label, rank) => ({label, rank})));

const foodLevel = (title, intro, rules, rows) => level(title, intro, rules,
  rows.map(([source, target, hint]) => ({source, target, hint})));

export const levelsA = {
  hujayra: [
    cellLevel('Hujayraga birinchi nazar', 'O‘simlik hujayrasining tashqi chegaralari va ichki muhitini farqlang.',
      'Organoid nomini o‘qing va vazifasi yozilgan raqamli nuqtani bosing.', 'devor', 'membrana', 'yadro', 'sitoplazma'),
    cellLevel('Suv zaxirasi', 'Markaziy vakuola va uni o‘rab turadigan tuzilmani toping.',
      'Suv to‘planadigan bo‘shliq bilan uning membranasini alohida belgilang.', 'vakuola', 'tonoplast', 'devor', 'membrana', 'sitoplazma'),
    cellLevel('Yorug‘lik va energiya', 'Fotosintez va hujayra nafas olishida qatnashadigan organoidlarni ajrating.',
      'Yorug‘likka bog‘liq vazifa va ATF hosil bo‘lishiga oid ishoralarni solishtiring.', 'xloroplast', 'mitoxondriya', 'vakuola', 'sitoplazma'),
    cellLevel('Yadro ichida', 'Yadro, yadrocha va yadroni o‘rab turuvchi qobiqni tanib oling.',
      'Irsiy axborot, ribosoma qismlari va yadroning tashqi chegarasi alohida nuqtalarga tegishli.', 'yadro', 'yadrocha', 'yadroQobigi', 'ribosoma', 'sitoplazma'),
    cellLevel('Oqsil va uni tashish', 'Oqsil sintezi hamda moddalarni saralashga oid tuzilmalarni belgilang.',
      'Oqsil yig‘iladigan zarrachani, unga tutash to‘rni va mahsulotni qadoqlaydigan organoidni ajrating.', 'ribosoma', 'donadorTor', 'golji', 'yadrocha', 'yadro'),
    cellLevel('Lipidlar va membranalar', 'Endoplazmatik to‘r turlarini va membranalarni solishtiring.',
      'Sirtida ribosoma bor va ribosomasiz to‘rlar uchun alohida joy tanlang.', 'silliqTor', 'donadorTor', 'golji', 'membrana', 'tonoplast'),
    cellLevel('Qo‘shni hujayraga yo‘l', 'O‘simlik hujayralari o‘rtasidagi bog‘lanish va hujayra ichidagi chegaralarni toping.',
      'Devor orasidan o‘tadigan kanalni, hujayra pardasini va vakuola pardasini chalkashtirmang.', 'plazmodesma', 'devor', 'membrana', 'tonoplast', 'sitoplazma', 'yadroQobigi'),
    cellLevel('Fermentlar va ichki muhit', 'O‘xshash ichki tuzilmalarni ularning asosiy vazifalari bilan ajrating.',
      'Peroksidni parchalash, oqsil yig‘ish va ATF hosil qilish turli nuqtalarga mos keladi.', 'peroksisoma', 'mitoxondriya', 'ribosoma', 'xloroplast', 'vakuola', 'sitoplazma'),
    cellLevel('Chegaralar xaritasi', 'Hujayradan yadro va vakuolagacha bo‘lgan chegaralarni ajrating.',
      'Qaysi soha ichkarida joylashgani yoki qaysi ikki muhitni parda ajratishini o‘qing.', 'devor', 'membrana', 'yadroQobigi', 'tonoplast', 'yadrocha', 'plazmodesma', 'donadorTor'),
    cellLevel('Barg hujayrasi ustasi', 'Barg hujayrasidagi oziqlanish, energiya almashinuvi va moddalarni tashish tuzilmalarini bog‘lang.',
      'Har bir tuzilishga mos vazifani toping. To‘g‘ri tanlangan belgi keyingi savolda ishlatilmaydi.', 'xloroplast', 'mitoxondriya', 'yadro', 'vakuola', 'golji', 'ribosoma', 'silliqTor', 'peroksisoma')
  ],
  komplementarlik: [
    pairLevel('DNKda adenin va timin', 'DNK kartochkalarida adenin va timin juftligini mashq qiling.',
      'DNKda A kartochkasiga T, T kartochkasiga A tanlang.', tiles('DNK', 'ATTA')),
    pairLevel('DNKda guanin va sitozin', 'DNK kartochkalarida guanin va sitozin juftligini mashq qiling.',
      'G kartochkasiga C, C kartochkasiga G tanlang.', tiles('DNK', 'CGGC')),
    pairLevel('DNKning to‘rtta asosi', 'DNKdagi ikki xil juftlikni bitta bosqichda qo‘llang.',
      'Har bir kartochka uchun A bilan T, G bilan C juftligini qo‘llang.', tiles('DNK', 'AGTCAG')),
    pairLevel('RNKda adenin va uratsil', 'RNK kartochkalaridagi yangi harf va uning juftini tanib oling.',
      'RNKda A bilan U juftlashadi. U kelganda A ni tanlang.', tiles('RNK', 'UAUAA')),
    pairLevel('RNKning to‘rtta asosi', 'RNKda uchraydigan to‘rtta belgini navbat bilan juftlang.',
      'RNKdagi A–U va G–C juftliklaridan mosini tanlang.', tiles('RNK', 'ACUGCU')),
    pairLevel('Adenin ikki xil kartochkada', 'A harfining jufti kartochkadagi DNK yoki RNK yozuviga qarab o‘zgaradi.',
      'Avval kartochka turini o‘qing. DNK uchun T, RNK uchun U ni tanlang.', cards(['DNK', 'A'], ['RNK', 'AA'], ['DNK', 'ATA'], ['RNK', 'UA'])),
    pairLevel('G va C har ikki turda', 'DNK va RNK kartochkalarida o‘zgarmaydigan juftlikni mustahkamlang.',
      'Kartochka turi almashsa ham G harfiga C, C harfiga G tanlang.', cards(['DNK', 'CG'], ['RNK', 'GC'], ['DNK', 'GC'], ['RNK', 'CG'])),
    pairLevel('T va U ni ajrating', 'Timin yoki uratsil ko‘rinishiga qarab kartochka turiga e’tibor bering.',
      'T va U harflarining jufti o‘z kartochkasida A. G va C uchun umumiy qoida amal qiladi.', cards(['DNK', 'TGA'], ['RNK', 'UCA'], ['DNK', 'TC'])),
    pairLevel('DNK va RNK almashinuvi', 'Ketma-ket kelgan har bir kartochkani mustaqil tekshiring.',
      'Har safar kartochka turini qayta o‘qib, mos juftni tanlang.', cards(['RNK', 'U'], ['DNK', 'A'], ['RNK', 'C'], ['DNK', 'G'], ['RNK', 'A'], ['DNK', 'T'], ['RNK', 'G'], ['DNK', 'C'])),
    pairLevel('Komplementarlik ustasi', 'Yakuniy mashqda DNK va RNK kartochkalarining barcha belgilari uchraydi.',
      'A uchun avval kartochka turini aniqlang. Qolgan belgilarni ham o‘z jufti bilan bog‘lang.', cards(['DNK', 'GAT'], ['RNK', 'CUG'], ['DNK', 'TC'], ['RNK', 'AUAC']))
  ],
  sistematika: [
    classification('Odamni tasniflang', 'Odamning sistematik guruhlarini kengdan torgacha joylashtiring.',
      ['Eukaryota', 'Animalia', 'Chordata', 'Mammalia', 'Primates', 'Hominidae', 'Homo', 'Homo sapiens']),
    classification('Sherni tasniflang', 'Sherning yirtqich sutemizuvchilar va mushuksimonlar bilan bog‘liqligini toping.',
      ['Eukaryota', 'Animalia', 'Chordata', 'Mammalia', 'Carnivora', 'Felidae', 'Panthera', 'Panthera leo']),
    classification('Bo‘rini tasniflang', 'Bo‘rining oilasi va urug‘ini umumiy yirtqichlar turkumidan ajrating.',
      ['Eukaryota', 'Animalia', 'Chordata', 'Mammalia', 'Carnivora', 'Canidae', 'Canis', 'Canis lupus']),
    classification('Qo‘ng‘ir ayiqni tasniflang', 'Ursidae oilasi, Ursus urug‘i va qo‘ng‘ir ayiq turini mos pog‘onalarga qo‘ying.',
      ['Eukaryota', 'Animalia', 'Chordata', 'Mammalia', 'Carnivora', 'Ursidae', 'Ursus', 'Ursus arctos']),
    classification('Yevropa quyonini tasniflang', 'Yevropa quyonining o‘z turkumi, oilasi va urug‘ini ajrating.',
      ['Eukaryota', 'Animalia', 'Chordata', 'Mammalia', 'Lagomorpha', 'Leporidae', 'Oryctolagus', 'Oryctolagus cuniculus']),
    classification('Yovvoyi o‘rdakni tasniflang', 'Yovvoyi o‘rdakni qushlar sinfidan o‘z turigacha kuzating.',
      ['Eukaryota', 'Animalia', 'Chordata', 'Aves', 'Anseriformes', 'Anatidae', 'Anas', 'Anas platyrhynchos']),
    classification('Asalari tasnifi', 'G‘arbiy asalarining bo‘g‘imoyoqlilar va hasharotlar orasidagi o‘rnini toping.',
      ['Eukaryota', 'Animalia', 'Arthropoda', 'Insecta', 'Hymenoptera', 'Apidae', 'Apis', 'Apis mellifera']),
    classification('O‘t qurbaqasini tasniflang', 'O‘t qurbaqasini amfibiyalar sinfidan haqiqiy qurbaqalar oilasigacha izlang.',
      ['Eukaryota', 'Animalia', 'Chordata', 'Amphibia', 'Anura', 'Ranidae', 'Rana', 'Rana temporaria']),
    classification('Oddiy sakkizoyoqni tasniflang', 'Oddiy sakkizoyoq misolida mollyuskalar va boshoyoqlilarni ajrating.',
      ['Eukaryota', 'Animalia', 'Mollusca', 'Cephalopoda', 'Octopoda', 'Octopodidae', 'Octopus', 'Octopus vulgaris']),
    classification('Tekislik zebrasini tasniflang', 'Tekislik zebrasining otlar oilasi, urug‘i va turini bog‘lang.',
      ['Eukaryota', 'Animalia', 'Chordata', 'Mammalia', 'Perissodactyla', 'Equidae', 'Equus', 'Equus quagga'])
  ],
  anatomiya: [
    bodyLevel('Tana bo‘ylab sayohat', 'Bosh, ko‘krak va qorin sohalaridagi to‘rtta asosiy a’zoni toping.',
      'A’zo nomiga mos vazifa yozilgan raqamni bosing.', 'miya', 'yurak', 'oshqozon', 'pufak'),
    bodyLevel('Sezgi a’zolari', 'Ko‘rish, eshitish va ta’m bilish bilan bog‘liq a’zolarni kuzating.',
      'Sezgi a’zosini uning vazifasi va boshning qaysi qismida joylashgani bilan bog‘lang.', 'miya', 'kuz', 'quloq', 'til'),
    bodyLevel('Havoning yo‘li', 'Nafas olganda havo o‘tadigan yo‘l va gaz almashinuvi joylarini toping.',
      'Burun, kekirdak va o‘pkalarni aniqlang. Diafragma nafas olishga yordam beradigan mushak.', 'burun', 'kekirdak', 'ungUpka', 'chapUpka', 'diafragma'),
    bodyLevel('Ko‘krak qafasida', 'O‘pka, yurak va diafragmaning o‘zaro joylashuvini ko‘ring.',
      'Chizma old tomondan. Tananing o‘ng tomoni ekranning chap tomoniga to‘g‘ri keladi.', 'ungUpka', 'chapUpka', 'yurak', 'diafragma', 'kekirdak'),
    bodyLevel('Ovqat hazmi', 'Ovqat o‘tadigan yo‘l bo‘ylab og‘izdan ichaklargacha bo‘lgan belgilarni toping.',
      'Ovqat aralashadigan joy, ozuqa moddalari so‘riladigan joy va suv so‘riladigan ichakni ajrating.', 'til', 'oshqozon', 'ingichka', 'yugon'),
    bodyLevel('Hazmga yordamchi a’zolar', 'Jigar va oshqozonosti bezining hazmdagi vazifalarini farqlang.',
      'O‘t suyuqligi qayerda ishlab chiqarilishi va hazm fermentlari ajraladigan bezni toping.', 'jigar', 'oshqozon', 'bezOshqozon', 'ingichka', 'yugon'),
    bodyLevel('Buyraklar va siydik', 'Qonni filtrlash va siydikni saqlashda qatnashadigan a’zolarni belgilang.',
      'Ikki buyrak belda, siydik pufagi esa chanoq sohasida joylashgan.', 'ungBuyrak', 'chapBuyrak', 'pufak', 'yurak'),
    bodyLevel('Gormonlar va boshqaruv', 'Qalqonsimon bez, oshqozonosti bezi va bosh miyaning o‘rnini taqqoslang.',
      'Bo‘yin oldidagi bez va qorin ichidagi bez vazifalarini ular joylashgan hududlar bilan bog‘lang.', 'bez', 'bezOshqozon', 'miya', 'jigar', 'yurak'),
    bodyLevel('O‘ng va chap', 'Tanada juft bo‘lgan a’zolarni bir-biridan va boshqa a’zolardan ajrating.',
      'Tananing o‘ng tomoni ekranning chapida. Jigar va oshqozon uchun a’zo nomi bilan birga joylashuvni tekshiring.', 'ungUpka', 'chapUpka', 'ungBuyrak', 'chapBuyrak', 'jigar', 'oshqozon'),
    bodyLevel('Anatomik xarita ustasi', 'Nafas, hazm, qon aylanishi va ajratish tizimlaridan tanlangan a’zolarni bitta xaritaga joylang.',
      'Har nomni mos vazifa va joylashuv bilan bog‘lang. Bir marta tanlangan belgidan keyin boshqa belgiga o‘ting.', 'miya', 'kekirdak', 'yurak', 'diafragma', 'jigar', 'ingichka', 'chapBuyrak', 'pufak')
  ],
  ekotizim: [
    foodLevel('O‘tloqdagi oziq zanjiri', 'O‘tloq o‘simligidan to qushgacha energiya o‘tadigan aloqalarni quring.',
      'Har savolda berilgan oziqa manbaini uni iste’mol qiladigan organizmga bog‘lang.', [
        ['Beda bargi', 'Chigirtka', 'O‘tloqda o‘simlik bargini kemiradigan sakrovchi hasharot.'],
        ['Chigirtka', 'Qurbaqa', 'Hasharotni yopishqoq tili bilan ushlashi mumkin bo‘lgan amfibiya.'],
        ['Qurbaqa', 'Laylak', 'Nam o‘tloqda qurbaqa tutadigan uzun oyoqli qush.'],
        ['To‘kilgan beda bargi', 'Barg parchalovchi zamburug‘', 'O‘lik bargdagi organik moddalarni parchalovchi organizm.']
      ]),
    foodLevel('Daladagi don va yirtqichlar', 'Bitta dalada turli iste’molchilar va parchalovchilar qanday aloqada bo‘lishini ko‘ring.',
      'Bir oziqa manbai bir necha yo‘nalishda tarmoqlanishi mumkin. Ishoraga mos iste’molchini tanlang.', [
        ['Bug‘doy doni', 'Dala sichqoni', 'Don bilan oziqlanadigan mayda kemiruvchi.'],
        ['Bug‘doy doni', 'Chumchuq', 'Donni cho‘qib yeydigan mayda qush.'],
        ['Dala sichqoni', 'Boyqush', 'Ko‘pincha tunda kemiruvchilarni ovlaydigan qush.'],
        ['Bug‘doy poyasining qoldig‘i', 'Poyalarda o‘suvchi zamburug‘', 'O‘lik poya tarkibidagi organik moddani parchalashda qatnashadi.']
      ]),
    foodLevel('Bog‘dagi o‘simlik himoyasi', 'Bog‘da barg, barg yeyuvchi hasharot va ularni ovlovchi turlarni bog‘lang.',
      'Har gal o‘qning boshi oziqaga, uchi iste’molchiga to‘g‘ri keladi.', [
        ['Loviya bargining shirasi', 'Shira biti', 'O‘simlik shirasini so‘radigan mayda hasharot.'],
        ['Shira biti', 'Xonqizi qo‘ng‘izi', 'Ko‘p turlari shira bitlari bilan oziqlanadigan qo‘ng‘iz.'],
        ['Karam bargi', 'Karam kapalagi qurti', 'Karam bargini kemiradigan kapalak lichinkasi.'],
        ['To‘kilgan olma', 'Meva parchalovchi zamburug‘', 'To‘kilgan meva tarkibidagi organik moddani parchalovchi organizm.']
      ]),
    foodLevel('Ko‘ldagi ko‘zga ko‘rinmas oziqa', 'Ko‘lning mayda suvo‘tlari va yirikroq iste’molchilari orasidagi bog‘lanishni quring.',
      'Oziqa manbaining kattaligi va iste’molchining ovqatlanish usuliga oid ishorani o‘qing.', [
        ['Fitoplankton', 'Dafniya', 'Suvdagi mayda suvo‘tlarni filtrlab yeydigan qisqichbaqasimon.'],
        ['Dafniya', 'Mayda ko‘l balig‘i', 'Zooplanktonni yutadigan suv umurtqalisi.'],
        ['Mayda ko‘l balig‘i', 'Cho‘rtan baliq', 'Mayda baliqlarni ovlaydigan chuchuk suv yirtqichi.'],
        ['O‘lik suv o‘ti qoldig‘i', 'Suvdagi parchalovchi bakteriya', 'Suv o‘tlari qoldig‘idagi organik moddalarni parchalovchi mikroskopik organizm.']
      ]),
    foodLevel('O‘rmon qatlamlari', 'Daraxt mevasi, o‘rmon hayvonlari va o‘lik yog‘och o‘rtasidagi bog‘lanishlarni toping.',
      'Tirik o‘simlik hosilasi va o‘lik organik qoldiq turli iste’molchilarni oziqlantirishi mumkin.', [
        ['Eman yong‘og‘i', 'Olmaxon', 'Daraxtlarga chaqqon chiqadigan va yong‘oq yeydigan kemiruvchi.'],
        ['Butaning mevasi', 'Qorayaloq', 'Shirali meva iste’mol qiladigan sayroqi qush.'],
        ['O‘rmon sichqoni', 'Boyqush', 'Kemiruvchilarni tutadigan tungi yirtqich qush.'],
        ['Qurigan daraxt tanasi', 'Yog‘och parchalovchi zamburug‘', 'O‘lik yog‘ochni chirita oladigan organizm.'],
        ['O‘rmon tagidagi nam barglar', 'Yomg‘ir chuvalchangi', 'Chiriyotgan barglar va tuproqdagi organik zarralarni yutadigan tuproq hayvoni.']
      ]),
    foodLevel('Yaylovdagi ikki yo‘l', 'Birlamchi iste’molchilar va ularni ovlaydigan hayvonlar uchun alohida aloqalar yarating.',
      'O‘simlikdan boshlanadigan va organik qoldiqdan boshlanadigan aloqalarni ajrating.', [
        ['Yashil o‘t', 'Quyon', 'O‘tni kemiradigan, uzun quloqli sutemizuvchi.'],
        ['Quyon', 'Tulki', 'Quyonni ovlashi mumkin bo‘lgan itsimon yirtqich.'],
        ['Yaylov o‘ti', 'Qo‘y', 'O‘tloqda o‘tlaydigan kavsh qaytaruvchi hayvon.'],
        ['Yangi go‘ng', 'Go‘ng qo‘ng‘izi', 'Go‘ng bilan oziqlanadigan yoki uni lichinkasi uchun yig‘adigan hasharot.'],
        ['Qurigan o‘t qoldig‘i', 'Tuproqdagi parchalovchi zamburug‘', 'O‘simlik qoldig‘ini parchalash orqali moddalarning tuproqqa qaytishida qatnashadi.']
      ]),
    foodLevel('Antarktika dengizida', 'Sovuq dengizda mayda suvo‘tlar, krill, qushlar va yirik sutemizuvchilarni bog‘lang.',
      'Krill bir vaqtning o‘zida bir necha dengiz hayvonlari uchun oziqa bo‘lishi mumkin.', [
        ['Dengiz fitoplanktoni', 'Antarktika krilli', 'Mayda dengiz suvo‘tlari bilan oziqlanadigan qisqichbaqasimon.'],
        ['Antarktika krilli', 'Ko‘k kit', 'Krillni mo‘ylov plastinkalari yordamida suvdan suzib oladigan sutemizuvchi.'],
        ['Antarktika krilli', 'Adeli pingvini', 'Krillni suv ostida tutadigan uchmaydigan dengiz qushi.'],
        ['Adeli pingvini', 'Dengiz qoploni', 'Suvda pingvinlarni ovlaydigan yirik tyulen.'],
        ['Cho‘kkan organik qoldiq', 'Dengizdagi parchalovchi bakteriya', 'Suvda organik qoldiqni parchalovchi mikroskopik organizm.']
      ]),
    foodLevel('Botqoqdagi bog‘lanishlar', 'Sayoz suv va nam qirg‘oqda yashovchi organizmlardan oziq tarmog‘i tuzing.',
      'Oziqa suv yuzida, sayoz tubda yoki qirg‘oqda bo‘lishiga e’tibor bering.', [
        ['Suvdagi mayda suvo‘t', 'Suv shillig‘i', 'Suv o‘simligi sirtidagi suvo‘tlarni qirib iste’mol qiladigan mollyuska.'],
        ['Suvdagi mayda hasharot lichinkasi', 'Ninachi lichinkasi', 'Suvda yashaydigan va boshqa mayda suv hasharotlarini ovlaydigan lichinka.'],
        ['Qirg‘oq chigirtkasi', 'Qurbaqa', 'Suv va quruqlikda yashay oladigan, hasharotlarni ushlovchi hayvon.'],
        ['Sayozlikdagi mayda baliq', 'Qarqara', 'Sayoz suvda uzun tumshug‘i bilan baliq tutadigan qush.'],
        ['Qamishning o‘lik bargi', 'Nam joydagi parchalovchi zamburug‘', 'O‘lik qamish bargidagi organik moddani parchalovchi organizm.']
      ]),
    foodLevel('Qoldiqdan tuproqqacha', 'O‘lik qoldiq, detrit bilan oziqlanuvchi hayvon va parchalovchilarni ajrating.',
      'Ishorada organik qoldiqni yutadigan hayvon yoki moddasini parchalovchi organizm so‘ralganini o‘qing.', [
        ['Chiriyotgan barg bo‘laklari', 'Yomg‘ir chuvalchangi', 'Tuproq ichida organik zarralar bilan birga tuproqni yutadigan hayvon.'],
        ['Chiriyotgan yog‘och', 'Yog‘och parchalovchi zamburug‘', 'Tola tarkibidagi moddalarni parchalashga moslashgan organizm.'],
        ['Meva po‘stlog‘i', 'Mevadagi parchalovchi zamburug‘', 'Meva qoldig‘ini oziqa qilib undan foydalanadigan mog‘or organizm.'],
        ['Chiriyotgan o‘t qoldig‘i', 'Tuproqdagi parchalovchi bakteriya', 'O‘simlik qoldig‘ini parchalashda ishtirok etadigan mikroskopik organizm.'],
        ['Yomg‘ir chuvalchangi', 'Qorayaloq', 'Yerdan chuvalchanglarni topib yeydigan sayroqi qush.']
      ]),
    foodLevel('Tarmoq ustasi', 'Dala cheti, ko‘l bo‘yi va tuproqdagi aloqalarni birlashtiring.',
      'Tarmoqni tugatish uchun har bir oziqa manbai va ishoraga mos yagona iste’molchini belgilang.', [
        ['Bug‘doy doni', 'Dala sichqoni', 'Donni yig‘ib yeydigan dala kemiruvchisi.'],
        ['Dala sichqoni', 'Tulki', 'Quloqlari sezgir, dala kemiruvchilarini ham ovlaydigan itsimon hayvon.'],
        ['Fitoplankton', 'Dafniya', 'Ko‘l suvida mayda zarrachalarni filtrlab yeydigan qisqichbaqasimon.'],
        ['Dafniya', 'Mayda ko‘l balig‘i', 'Mayda qisqichbaqasimonlar bilan oziqlana oladigan umurtqali.'],
        ['Mayda ko‘l balig‘i', 'Qarqara', 'Sayozlikda uzun tumshug‘i bilan baliq tutuvchi qush.'],
        ['Qamish qoldig‘i', 'Qirg‘oqdagi parchalovchi zamburug‘', 'O‘lik o‘simlik qoldiqlarini parchalovchi organizm.']
      ])
  ]
};

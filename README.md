# E’zoza Edu

Biologiya bo‘yicha o‘zbekcha platforma. O‘qituvchi sinf, topshiriqlar, davomat, baholar, testlar va o‘yinlarni boshqaradi. O‘quvchi o‘qituvchi yaratgan hisob bilan kiradi. Boshqaruv paneli `/admin`, umumiy sinf chati `/chat` manzilida.

## Mahalliy ishga tushirish

Node.js 24 LTS va npm kerak. Terminalni loyiha papkasida oching.

```powershell
npm ci
Copy-Item .env.example .env
```

`.env` faylida `ADMIN_PASSWORD` qiymatiga kamida 12 belgilik noyob parol yozing. `ADMIN_USERNAME` va `ADMIN_NAME` qiymatlarini ham sozlashingiz mumkin. Mahalliy sinov uchun `BIND_HOST=127.0.0.1` qilib qo‘yish mumkin. Keyin serverni ishga tushiring.

```powershell
npm start
```

[Mahalliy platformani oching](http://localhost:3000) va `.env` dagi o‘qituvchi hisobi bilan kiring. Dastlabki ishga tushishda namunaviy biologiya testi qo‘shiladi. O‘yinlar ichki topshiriqlar bilan ishlaydi. O‘quvchi hisobini **O‘quvchilar** sahifasida yarating.

`ADMIN_PASSWORD` faqat baza bo‘sh bo‘lganda boshlang‘ich hisob yaratish uchun ishlatiladi. Baza tayyor bo‘lgach, muhitdan ushbu qiymatni olib tashlash mumkin. SQLite ma’lumotlari `data/ezoza.sqlite` da, jurnal `logs/ezoza_edu.log` da saqlanadi.

## GitHub’ga Windows CMD orqali yuborish

GitHub CLI o‘rnatilmagan bo‘lsa, `winget install --id GitHub.cli --exact --source winget` buyrug‘ini bajaring va CMD’ni qayta oching. Quyidagi buyruqlar yangi shaxsiy repozitoriy uchun. `git commit` muallif nomi yoki email so‘rasa, `git config user.name "Ismingiz"` hamda `git config user.email "GitHub emailingiz"` orqali haqiqiy qiymatlarni kiriting. [GitHub CLI](https://cli.github.com/manual/gh_repo_create)

```cmd
cd /d "%USERPROFILE%\OneDrive\Desktop\baraka savat\ezozaedu"
npm.cmd ci
npm.cmd test
git init -b main
git add .
git diff --cached --name-only
git commit -m "Ezoza Edu"
gh auth login --hostname github.com --git-protocol https --web
gh auth setup-git
gh repo create ezoza-edu --private --source=. --remote=origin --push
```

`.gitignore` mahalliy `.env`, bazalar, jurnallar va `node_modules` papkasini yuboriladigan fayllardan chiqaradi. `gh repo view --web` bilan repo sahifasini oching.

## Railway’ga Windows CMD orqali joylashtirish

Quyidagi buyruqlar yangi Railway loyihasida PostgreSQL va veb-xizmat yaratadi. Baza xizmati `Postgres` dan boshqa nom bilan yaratilsa, `DATABASE_URL` havolasida aynan o‘sha nomni yozing. `ADMIN_PASSWORD` so‘ralganda kamida 12 belgilik parol kiriting. [Railway CLI](https://docs.railway.com/cli) · [Muhit o‘zgaruvchilari](https://docs.railway.com/cli/variable)

```cmd
cd /d "%USERPROFILE%\OneDrive\Desktop\baraka savat\ezozaedu"
npm.cmd install -g @railway/cli
railway.cmd login
railway.cmd init --name ezoza-edu
railway.cmd add --database postgres
railway.cmd add --service ezoza-edu
railway.cmd volume add --mount-path /ezoza
railway.cmd variable set "NODE_ENV=production" "RAILPACK_NODE_VERSION=24" "DATABASE_URL=${{Postgres.DATABASE_URL}}" "ADMIN_USERNAME=oqituvchi" --service ezoza-edu --skip-deploys
node -e "process.stdout.write(require('node:crypto').randomBytes(48).toString('base64url'))" | railway.cmd variable set APP_SECRET --stdin --service ezoza-edu --skip-deploys
set /p "EZOZA_ADMIN_PASSWORD=Admin paroli (kamida 12 belgi) "
node -e "process.stdout.write(process.env.EZOZA_ADMIN_PASSWORD || '')" | railway.cmd variable set ADMIN_PASSWORD --stdin --service ezoza-edu --skip-deploys
set "EZOZA_ADMIN_PASSWORD="
railway.cmd up --service ezoza-edu --detach
railway.cmd domain --service ezoza-edu
railway.cmd logs --service ezoza-edu --latest --lines 50
```

`railway.cmd open` orqali veb-xizmatning sozlamalarini oching. **Deploy** bo‘limida ishga tushirish buyrug‘ini `npm start`, **Healthcheck Path** qiymatini `/health` va vaqt chegarasini 120 soniya qilib qo‘ying. Railway `PORT` ni o‘zi beradi. HTTPS manzil ochilgach, `curl.exe -f "https://DOMEN/health"` buyrug‘ida `DOMEN` o‘rniga `railway.cmd domain` chiqargan domenni yozing. `tayyor` javobi xizmat ochilganini bildiradi. [Railway sog‘liq tekshiruvi](https://docs.railway.com/deployments/healthchecks) · [Railway hajmlari](https://docs.railway.com/volumes)

GitHub’dagi `main` yangilanganda Railway avtomatik joylashtirishi uchun veb-xizmatga GitHub repozitoriysini ulang. Quyidagi buyruqdagi `GITHUB_LOGIN` ni GitHub foydalanuvchi nomingizga almashtiring. Xususiy repozitoriyga Railway GitHub ilovasi orqali ruxsat bering. [Railway xizmat buyruqlari](https://docs.railway.com/cli/service)

```cmd
railway.cmd service source connect --repo GITHUB_LOGIN/ezoza-edu --branch main --service ezoza-edu
git add .
git commit -m "Ezoza Edu yangilandi"
git push
```

GitHub repozitoriysi bilan bog‘lanmagan xizmatga keyingi yangilanishni `railway.cmd up --service ezoza-edu --detach` orqali yuboring. Mahalliy o‘quvchilar va natijalarni ko‘chirish uchun **Zaxira va ko‘chirish** bo‘limidagi holat faylidan foydalaning.

## Sinf, testlar va o‘yinlar

- **Davomat** sahifasida sanani tanlang va `Keldi`, `Kelmadi` yoki `Sababli` holatini saqlang. **Baholar va reyting** bo‘limida baho, reyting o‘zgarishi va shaxsiy izoh kiriting.
- **Topshiriqlar** bo‘limida umumiy yoki shaxsiy vazifa yarating. PNG, JPEG, WebP, PDF va UTF-8 TXT fayllari 2 MB gacha qabul qilinadi. Javobga 100 ballik baho va izoh beriladi.
- **Testlar** bo‘limida savollar, variantlar, to‘g‘ri javoblar va vaqtni belgilab, testni e’lon qiling. Test harakati va natijasi serverda saqlanadi. **Test nazorati** sahifasi qoidabuzarlik turini, savolni, vaqtni, urinish raqamini va blok holatini ko‘rsatadi.
- Test sahifasi brauzer yetkazgan hodisalarni qayd etadi. Operatsion tizim qamrab oladigan tugmalar, ekran suratlari, boshqa qurilmalar va tarmoqsiz yopilgan sahifalar bo‘yicha brauzer nazorati cheklangan. Uchta qayd serverga yetganda urinish serverda bloklanadi.
- **O‘yinlar** bo‘limida har bir o‘yin uchun 100 ta tayyor bosqich, yechim misoli bilan qo‘llanma va 2048 variantli erkin mashq bor. Tayyor bosqichlar navbat bilan ochiladi va o‘ntalik oraliqlarda ko‘rsatiladi. Reyting ballari raqamlangan bosqichlarni yakunlash orqali yig‘iladi.
- **Boshqaruv → O‘yinlar → Bosqichlar va qo‘llanma** sahifasida yangi bosqichni oltita o‘yinga mos shablondan biri, avvalgi bosqich nusxasi yoki bo‘sh shakl orqali yaratish mumkin. **O‘yin ko‘rinishini tekshirish** topshiriqni saqlashdan oldin server orqali sinaydi va misollarini ko‘rsatadi. O‘qituvchi qo‘shgan bosqichlar 3-tayyor bosqichdan keyin alohida navbat bilan ochiladi.
- **Sinf chati** xabarlar, javoblar va qadashni qo‘llaydi. O‘qituvchi xabarni o‘chirishi va chatga vaqtinchalik cheklov qo‘yishi mumkin. Ko‘rsatiladigan vaqt Toshkent mintaqasiga mos.

## Zaxira va ko‘chirish

**Jurnal va zaxira** bo‘limida `.log` fayl tarix uchun yuklab olinadi va keyin qayta qo‘shiladi. Bir xil yozuvlar raqam bo‘yicha takrorlanmaydi. Butun tizimni ko‘chirish uchun parol bilan shifrlangan `.ezoza` holat faylini eksport qiling. Unda hisoblar, topshiriq fayllari, test urinishlari, o‘yin natijalari, baholar, davomat, chat va jurnal tarixi saqlanadi.

Yangi xizmatda vaqtinchalik o‘qituvchi hisobiga kiring, `.ezoza` faylini tanlang, zaxira parolini va `TIKLASH` so‘zini kiriting. Import joriy yozuvlarni bitta tranzaksiyada almashtiradi va faol sessiyalarni tugatadi. Keyin zaxirada saqlangan o‘qituvchi hisobi bilan kiring. Asl arxivni va uning parolini alohida saqlang. Jurnal importi 24 MB, shifrlangan arxiv 64 MB, ochilgan arxiv 192 MB gacha.

## Tekshiruv

```powershell
npm test
```

Sinovlar vaqtinchalik bazada ishlaydi. `EZOZA_TEST_DATABASE_URL` qiymati berilsa, alohida sinov PostgreSQL bazasida ulanish tekshiruvi ham bajariladi. Sinov uchun bo‘sh PostgreSQL bazasidan foydalaning.

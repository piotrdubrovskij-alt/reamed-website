# reamed.lt — сайт клиники ReaMed

Клиника кинезитерапии и реабилитации в Вильнюсе (UAB Modernios manualinės terapijos klinika).
Сайт на литовском (основной) и английском. Владелец — Piotr Dubrovskij, общается по-русски.
Задачи и приоритеты — в `docs/plan.md`.

## Главное правило: `main` = боевой сайт

Каждый push в `main` через ~4 минуты оказывается на reamed.lt
(Cloud Build trigger `cloudrun-reamed-site-europe-west1-…` → Cloud Run `reamed-site`, europe-west1, проект `reamed-site`).

- Трафик Cloud Run должен идти на последнюю ревизию («Send all traffic to the latest revision»).
  7.11.2026 он оказался закреплён за одной ревизией, и влитые PR не выходили на сайт, хотя сборка проходила.
  Превью через `--no-traffic --tag` после проверки возвращать командой
  `gcloud run services update-traffic reamed-site --to-latest --region europe-west1`.
- После каждого push в `main` GitHub Actions (`.github/workflows/indexnow.yml`, решение Piotr 22.11.2026) ждёт, пока
  Cloud Build закончит и reamed.lt начнёт отдавать новую сборку (`scripts/wait-for-deploy.mjs`), и отправляет в IndexNow
  (Bing, а через него поиск ChatGPT и Copilot) страницы, у которых изменились title, description, canonical, robots или текст
  (`scripts/indexnow.mjs --changed`; отпечатки прошлого раза — в кэше Actions). Упала сборка или сайт за 10 минут не
  переключился на новую версию — workflow падает, GitHub пишет владельцу: проверить трафик Cloud Run (пункт выше).
  Вручную все адреса sitemap: `node scripts/indexnow.mjs`.
- Никогда не коммитить и не пушить прямо в `main`.
- Каждая задача — отдельная ветка и PR. Вливает Piotr (или по его явной просьбе).
- Перед PR: `npx tsc --noEmit`, `npm run lint`, `npm run build` и проверка страницы в браузере на 375 px и 1280 px.
- После вливания в `docs/plan.md` отметить пункт `[x]` с номером PR.

## Правило: контент делаем по плану от 07.11.2026

Решение Piotr (07.11.2026): весь контент и структура сайта — строго по плану из Claude Doc
[«reamed.lt: план захвата поиска по кинезитерапии»](https://claude.ai/artifact/Jmpt7pwX639tzaqCFvR4fC)
с его уточнениями ниже. Не делать отрывками и не придумывать свою структуру: каждая новая страница
встаёт на своё место в дереве плана. Хочется отойти от плана — сначала спросить Piotr.

**«Ką gydome» = 11 разделов по зонам тела, внутри — страницы болезней и операций.**
- Страница болезни принадлежит одному разделу и показывается внутри него: на `/ka-gydome` под своим разделом,
  на странице раздела, в «хлебных крошках» «Ką gydome › раздел › страница». Отдельным списком рядом с разделами — нельзя.
- Страница операции живёт в «Po operacijų» и показывается ещё и в своей зоне (мениск — и в «Kelias»,
  позвоночник — и в «Nugara»).
- Адреса плоские: `/ka-gydome/<slug>` для разделов и болезней, `/straipsniai/<slug>` для статей.
  Нынешние адреса не меняем.
- Восемь нынешних страниц проблем становятся страницами-разделами и переписываются по шаблону G.

Порядок строк — порядок разделов на сайте (главная, `/ka-gydome`), ревизия Piotr 07.11.2026.
Операции стоят в «Po operacijų» и ещё раз в своей зоне. В коде дерево — `src/content/sections.ts`.

| Раздел (адрес) | Страницы внутри | Приоритет |
|---|---|---|
| Po operacijų (`atsistatymas-po-operaciju`) | Ankstyva reabilitacija po operacijos ir imobilizacijos (gipsas, įtvaras); Po priekinio kryžminio raiščio rekonstrukcijos; Po menisko operacijos; Po kelio artroskopijos; Po kelio lūžio operacijos; Po peties artroskopijos ir rotatorių manžetės siūlės; Po peties stabilizacijos; Po žastikaulio lūžio; Po riešo ir rankos lūžio; Po klubo artroskopijos; Po čiurnos lūžio ar operacijos; Po Achilo sausgyslės plyšimo; Po disko išvaržos operacijos; Po stuburo stabilizacijos | 1 |
| Nugara (`nugaros-skausmas`) | Ūmus nugaros skausmas („užstrigo nugara“); Nugaros skausmas ir raumenų įtampa; Stuburo išvarža; Išialgija ir radikulopatija; Skausmas nugaros apačioje; Osteochondrozė; Stuburo kanalo stenozė; Spondilolistezė; Kryžkaulio ir klubo sąnario skausmas; Skausmas tarp menčių; Nugaros skausmas sėdint; Laikysenos problemos; Po disko išvaržos operacijos; Po stuburo stabilizacijos | 1 |
| Kaklas (`kaklo-skausmas`) | Kaklo skausmas ir įtampa (cervikalgija); Užstrigęs kaklas; Ribotas kaklo judrumas; Kaklo osteochondrozė; Kaklo radikulopatija: skausmas plinta į ranką; Kaklo trauma po avarijos; Įtampos galvos skausmas; Galvos skausmas dėl kaklo | 1 |
| Petys (`peties-problemos`) | Peties skausmas keliant ranką; Subakromialinis skausmo sindromas; Rotatorių manžetės pažeidimas; Dvigalvio raumens sausgyslės uždegimas; Kalcifikuojantis tendinitas; Sustingęs petys (adhezinis kapsulitas); Peties nestabilumas ir išnirimai; AC sąnario trauma; Peties sąnario artrozė; Po peties artroskopijos ir rotatorių manžetės siūlės; Po peties stabilizacijos; Po žastikaulio lūžio | 1 |
| Alkūnė ir riešas (`alkunes-ir-rieso-skausmas`) | Teniso alkūnė; Golfo alkūnė; Alkūnės sustingimas po traumos; De Quervain sindromas; Riešo kanalo sindromas; Riešo skausmas ir patempimai; Po riešo ir rankos lūžio | 2 |
| Kelias (`kelio-skausmas`) | Priekinio kryžminio raiščio plyšimas; Užpakalinio kryžminio raiščio plyšimas; Vidinio šoninio raiščio pažeidimas; Menisko plyšimas; Kelio lūžiai; Ribotas kelio judrumas; Patelofemoralinis skausmas (bėgiko kelis); Šokėjo kelis (girnelės sausgyslės tendinopatija); Iliotibialinio trakto sindromas; Kelio artrozė; Po priekinio kryžminio raiščio rekonstrukcijos; Po menisko operacijos; Po kelio artroskopijos; Po kelio lūžio operacijos | 1 |
| Klubas ir kirkšnis (`klubo-ir-kirksnies-skausmas`) | Klubo sąnario artrozė; Skausmas ir sustingimas po klubo endoprotezavimo; Šoninis klubo skausmas (trochanterinis bursitas); Kirkšnies skausmas sportininkams; Klubo FAI ir sąnario lūpos plyšimas; Piriformio sindromas; Po klubo artroskopijos | 2 |
| Čiurna, pėda ir kulnas (`ciurnos-ir-pedos-skausmas`) | Plantarinis fascitas; Kulno atauga; Čiurnos patempimas; Čiurnos nestabilumas; Achilo tendinopatija; Stresiniai pėdos lūžiai; Čiurnos sąnario artrozė; Blauzdos skausmas bėgikams; Po čiurnos lūžio ar operacijos; Po Achilo sausgyslės plyšimo | 2 |
| Sporto traumos (`sporto-traumos`) | Raumenų patempimai ir plyšimai; Šlaunies dvigalvio raumens patempimas; Pritraukiamųjų raumenų patempimas; Blauzdos raumens plyšimas; Raumens sumušimas; Raiščių patempimai ir plyšimai; Lūžiai ir grįžimas į sportą po lūžio; Stresiniai lūžiai; Peties išnirimas sportuojant; Bėgimo traumos; Grįžimas į sportą po traumos; Traumų prevencija | 1 |
| Plintantis skausmas (`plintantis-skausmas`) | Skausmas plinta į koją (išialgija); Skausmas plinta į ranką iš kaklo; Tirpsta ranka ar pirštai; Riešo kanalo sindromas; Piriformio sindromas | 3 |
| Sausgyslės (`tendinopatijos`) | Teniso alkūnė; Golfo alkūnė; Šokėjo kelis; Achilo tendinopatija; Peties sausgyslių tendinopatija; Dvigalvio raumens sausgyslės uždegimas; Sėdmenų sausgyslių tendinopatija; De Quervain sindromas | 2 |

**Остальное по плану.**
- Услуги: kineziterapija; manualinė terapija (разные методы: Maitland, Mulligan, норвежская школа Kaltenborn, остеопатические
  техники; ни одну школу не делать лицом услуги, решение Piotr 02.01.2027); osteopatija (структуральная,
  без «чудес», краниосакральные и висцеральные техники — мягко и без обещаний); gydomasis masažas (развиваем);
  sporto reabilitacija; pooperacinė reabilitacija; fizioterapija (elektroterapija + ultragarsas одной страницей).
  Dry needling нет. Smūginė banga и TECAR — когда появятся в клинике.
- Kinezioteipavimas и Redcord отдельными услугами не делаем и не выпячиваем (решение Piotr 07.11.2026).
  Redcord — методика внутри кинезитерапии: специалист берёт его, когда считает уместным (чаще всего Erikas).
  Тейпирование — дополнение к визиту, обычно после процедур (в прайсе — «papildomas modulis»); только на тейп
  приходят примерно раз в год. Упоминать их можно там, где они часть лечения (страница кинезитерапии, страницы болезней),
  и в статьях (см. ниже).
- Отдельные страницы: «Privati reabilitacija be siuntimo», «Chiropraktikas Vilniuje?» (остаётся), «Apie mus», DUK.
- Статьи: 100–150 статей-ответов (по плану), 5–10 на раздел и статьи о методах; заголовок — вопрос из поиска,
  формат вопрос-ответ, по 10–15 за PR. Видео — позже.
  Обязательно статьи о хиропрактике, Redcord и кинезиотейпировании (решение Piotr 07.11.2026): они ведут
  на страницы болезней и услуг, где эти методы — часть лечения. Страница «Chiropraktikas Vilniuje?» при этом остаётся.
- Страница болезни — по шаблону из плана (прямой ответ, симптомы, красные флаги, оценка, лечение и сроки, цена,
  вопросы, литература с DOI, «Peržiūrėjo»), вид — макет G. Старый вид страниц проблем и услуг не используем.
- Порядок работ: пачками по 5–8 страниц. Текст пачки сначала в Claude Doc, правит Piotr, после его «ок» — код и PR.
- Языки: сейчас литовский; английский и русский потом, адресами `/en`, `/ru` с hreflang.

**Уточнения Piotr (07.11.2026).**
- Не берём сколиоз и детей (это FitKid, старые детские адреса ведут на fitkid.lt), челюсть, тазовое дно, беременных.
- Решение Piotr от 20.12.2026 отменяет прежнее исключение замен суставов из навигации. Включаем колено, плечо
  и тазобедренный сустав. Наличие пункта не подтверждает приём на всех этапах. На страницах замены колена
  и плеча до записи предлагаем уточнить, подходит ли пациенту амбулаторный визит на этом этапе.
- Пост-операционный фокус: передняя крестообразная, плечо, мениск и другие суставные операции. Почти после каждой
  ортопедической операции есть гипс или ортез — отдельная тема о ранней мягкой (пассивной) кинезитерапии.
- «Reabilitacija» пишем открыто, но всегда рядом «privati, be siuntimo, be eilių».
- Сколько визитов: острое состояние — несколько визитов; затянувшаяся радикулопатия — 10 и больше, по стадии;
  для коррекции — обычно не меньше 5.
- После мениска и передней крестообразной реабилитацию начинаем рано: примерно через неделю после операции
  или когда разрешит хирург; сначала советы и пассивная работа, месяцами не ждём.
- Кто чем занимается: после операций спортивных травм — чаще Kotryna; пожилые пациенты после операций — Mangirdas;
  Piotr — острые периоды, ишиалгия, болевые синдромы плеча и спины.
- Кто проверил какие тексты — распределение Piotr от 08.11.2026, по людям в `docs/reviewers.md`, в коде поле `reviewed`. Дату и автора проверки не выдумывать: исправили текст — обновить дату. Страницы услуг проверил Piotr (08.11.2026).
- Длительность визита и процедуры везде верхней границей: «iki 45 min», «up to 45 min», не точным числом (решение Piotr 26.12.2026).
  Берётся из `duration` в `src/data/prices.ts`.
- Лечение начинаем на первом визите, если осмотр не показал противопоказаний (решение Piotr 01.01.2027, вместо «jei lieka laiko»
  от 26.12.2026): консультация, оценка и план — всегда, дальше «jei ištyrimo metu nenustatome medicininių kontraindikacijų, …».
  Без этого условия не писать, результат и конкретную процедуру не обещать. Так в FAQ, на главной, на страницах кинезитерапии
  и мануальной терапии и в форме записи.
- Аналитика (решение Piotr 16.11.2026, контент готов): GA4 + конверсии Google Ads только после согласия на cookies,
  без тепловых карт (Clarity отклонён: для медицинских сайтов Microsoft требует гарантий и возмещения). Подробнее — «Аналитика и согласие».
- Слова в литовских текстах: не «įdėklas / įdėklai» (решение Piotr, 07.11.2026) — пишем «įtvaras». Если источник
  говорит о стельках, не приписывать ему «įtvaras»: такую фразу переформулировать без этого слова.

## Стек

- Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4, lucide-react.
- `output: "standalone"`, `Dockerfile` (node:20-alpine). Деплой только через GitHub → Cloud Build.
- Шрифт Onest через `next/font/google` (`src/app/layout.tsx`), переменный, наборы `latin` + `latin-ext`;
  на сборке нужен доступ к Google Fonts. Для русской версии добавить `cyrillic`.
  В CSS не писать `var(--font-sans)`: при `@theme inline` такой переменной нет — брать `var(--font-onest)` или класс `font-sans`.
- Форма записи: `src/app/api/contact/route.ts` — Resend, запасной вариант SMTP (nodemailer).
  Переменные — в `.env.local` (не в git), образец — `.env.example`.
  Письмо клинике (решение Piotr 30.11.2026) — простой текст без цветной формы: запрос, ниже подпись с именем, телефоном,
  e-mail и формой; отправитель — `"Имя (reamed.lt)" <forma@reamed.lt>`, Reply-To — адрес человека (`src/lib/contact/letter.ts`).
  Домен reamed.lt подтверждён в Resend (аккаунт reamedklinika, тот же, что у ключа сайта; DKIM, `send.reamed.lt`, DMARC
  в Cloudflare). `onboarding@resend.dev` — только последний запасной отправитель: письма с него Gmail клал в спам.
  Защита от спама (`src/lib/contact/spam.ts`, `token.ts`, клиент — `src/components/contact/useContactGuard.tsx`):
  токен формы с GET `/api/contact` (без него или быстрее 3 с — отказ), скрытое поле `website`, слова из случайных
  больших и маленьких букв, ссылки, Gmail с тремя и больше точками, домен e-mail без почтового сервера. Отказ
  человек видит с телефоном клиники. Правила узкие: потерянный пациент дороже одного спам-письма; меняя их, прогнать
  `node scripts/check-contact-spam.mjs` (настоящий спам должен отсекаться, обычные запросы — проходить).
  Пометка (решение Piotr 25.12.2026, `triage.ts`): письма «не отвечу — напишите в WhatsApp/MAX» без слова о визите, лечении,
  цене или клинике, реклама, ссылки и повторы не отклоняются и не прячутся в папку, а приходят во входящие с темой
  `[Įtartina] …`, причиной и обезвреженными ссылками. Мессенджер, иностранный номер или язык сами по себе не причина.
  Человек видит обычное «спасибо», в конверсии Google такое письмо не идёт (`review`).
  Токен живёт сутки и годится на одно письмо: его id — idempotency key в Resend, это действует между экземплярами.
  Лимит писем (`limits.ts`): 30 в сутки с обеих форм, из них не больше 10 с пометкой, дальше отказ с телефоном клиники.
  Он в памяти одного экземпляра Cloud Run и бережёт квоту Resend, общую с письмами онлайн-записи.

## Структура

- `src/app/**/page.tsx` — маршруты и `metadata`. Тело страниц — в `src/components/*Content.tsx`.
  `metadata` каждой страницы — через `pageMetadata({ path, title, description })` из `src/lib/seo.ts`:
  он ставит canonical, og:url и og:image. Без него страница остаётся без canonical.
  `description` — от 110 до 155 знаков (Google обрезает около 155, Ahrefs считает длиннее 160 и короче 110 ошибкой);
  главное и цену — в начало. У специалистов, которым не хватает шаблона, — поле `metaDescription` в `specialists.ts`.
- Старые адреса прежнего WordPress-сайта → `src/data/legacy-redirects.ts` (подключён в `next.config.ts`).
  Появилась более точная страница (например, disko išvarža) — перенаправить старый адрес на неё.
  Из этой же карты `next.config.ts` строит правила для www (сразу на конечный `https://reamed.lt/...`, один переход);
  встроенный редирект Next.js «/x/ → /x» выключен (`skipTrailingSlashRedirect`) и повторён правилом в конце списка,
  чтобы старый адрес со слешем тоже уходил одним переходом. Проверка на production-сборке —
  `node scripts/check-redirects.mjs http://127.0.0.1:<порт>` (как запустить — в шапке скрипта; данные — `scripts/redirect-cases.json`).
- Разделы `/ka-gydome`, `/paslaugos`, `/specialistai` — `HubPageContent`; списки берутся из
  `src/content/sections.ts`, `translations.services` и `specialists.ts`, sitemap — из тех же списков.
  В меню «Ką gydome» и «Paslaugos» ведут на блоки главной (`/#ka-gydome`, `/#paslaugos`), а не на эти страницы
  (решение Piotr 07.11.2026: страницы-списки повторяют главную). Туда же ведут «← Ką gydome», «← Paslaugos» и ссылки 404.
  Сами страницы `/ka-gydome` и `/paslaugos` остаются для Google: «хлебные крошки» в JSON-LD и sitemap.
- Картинка для превью ссылок: `public/og/reamed-og.png`, пересобрать — `node scripts/build-og.mjs`.
- Новые страницы проблем — только из данных: файл в `src/content/conditions/<slug>.ts` (тип `ConditionPage`),
  строка в `index.ts`; маршрут `src/app/ka-gydome/[slug]`, вид — `ConditionPageContent` (макет G), JSON-LD —
  `src/lib/condition-schema.ts`, источники с DOI — `sources.ts`. В sitemap попадают сами.
  `reviewed: null`, пока текст не проверил специалист; дату и автора проверки не выдумывать. `reviewed.date` идёт и в sitemap как дата изменения.
  Источник — исследование с `doi` или, если DOI нет, страница с `url` (памятки больниц, 112.lt): так решил Piotr
  для своих текстов «Po operacijų» (пачка 9, 08.11.2026). Сборка падает, если у источника нет ни того, ни другого.
  «Kada reikalingas skubesnis įvertinimas?» и «Šaltiniai» свёрнуты в одну строку с раскрытием (просьба Piotr 25.12.2026,
  `Disclosure` в `PageBlocks.tsx`, `<details>`: текст остаётся в HTML для поиска). «Peržiūrėjo» видно всегда. На страницах
  услуг свёрнуты только «Šaltiniai».
  Необязательный блок `beforeVisit` — «Ką galite daryti iki vizito» (страницы операций).
- Дерево «Ką gydome» — `src/content/sections.ts`: 11 разделов в порядке таблицы из плана, у каждого `topics`
  (болезни и операции из таблицы). Тема с `page` — ссылка на готовую страницу, без `page` — текст, пока страницы нет.
  Из этого файла строятся блок «Ką gydome» на главной (компьютер и телефон; до 07.11.2026 назывался «Kada galime padėti?»), `/ka-gydome`, sitemap
  и «хлебные крошки». Новая страница: файл в `src/content/conditions/`, поле `section` (свой раздел) и `page`
  у её темы в `sections.ts` (операция — в «Po operacijų» и в своей зоне). Сборка падает, если они расходятся.
  Внутри раздела — один вид (решение Piotr 24.12.2026, раздел был перегружен): одинаковые строки со стрелкой (`TopicRow`),
  на главной первой строкой страница раздела (`pageTitle` в `sections.ts`, сборка сверяет с `hero.h1`), потом пять главных
  тем (`top` в `sections.ts`, выбраны по спросу в поиске) и «Rodyti visas temas», которая раскрывает остальные на месте.
  Без текста раздела, мятной ссылки и кнопки записи внутри; одна строка записи — под всем блоком. Скрытые темы остаются
  ссылками в HTML, `check-seo-pages.mjs` это проверяет. Английские названия тем — `src/content/topic-names-en.ts`.
- Все страницы проблем на шаблоне G: разделы Po operacijų, Nugara, Kaklas, Petys, Kelias, Sporto traumos (пачки 1–4,
  PR #25, #27–#29), Sausgyslės и Plintantis skausmas (пачка 5, PR #30), Klubas ir kirkšnis, Čiurna pėda ir kulnas,
  Alkūnė ir riešas (пачка 7). С пачки 7 страницы есть у всех 11 разделов (`hasPage: true`).
  С пачки 14 у всех тем дерева «Ką gydome» есть страницы (`page` у каждой темы в `sections.ts`).
- Страницы услуг — тоже из данных (пачка 6): файл `src/content/services/<slug>.ts` (тип `ServicePage`), строка в `index.ts`;
  маршрут `src/app/paslaugos/[slug]`, JSON-LD — `src/lib/service-schema.ts`. Вид: `UnifiedServicePage`, если в данных есть
  `unified` (см. следующий пункт), иначе пока прежний `ServicePageContent` (макет G).
  Цены в блоке «Kaina» и в текстах берутся из `src/data/prices.ts` по `id` (`price-text.ts`), руками не набирать.
  `helps.pages` — страницы болезней из `src/content/conditions`. Сборка падает, если ссылка ведёт в пустоту или у услуги
  из `translations.services` нет страницы. Общие блоки обоих шаблонов — `src/components/g/PageBlocks.tsx`,
  строки чека цен — `src/components/prices/PriceLines.tsx` (их же использует `/kainos`). Старый вид услуг удалён.
- Одна страница услуги и для Google Ads, и для поиска (решение Piotr 01.01.2027; отдельных рекламных страниц `/vizitas/...`
  больше нет, их адреса ведут на страницу услуги через `legacy-redirects.ts`, метки объявления сохраняются). `/paslaugos/*`
  всегда индексируются. Первая — `/paslaugos/manualine-terapija`; остальные переводим по одной, только данными: блок `unified`
  (фото 3:2, четыре факта, `callout` о том, чем услуга не является, `triage` «кого выбрать», `people` с услугами каталога,
  `reviews` по id) и ссылки на страницы болезней прямо в `helps.items` (`[слова](/ka-gydome/slug)`). Один специалист —
  `triage` не нужен. Перейдёт последняя — `ServicePageContent` и его поля удалить.
  Порядок блоков (`src/components/service/`): рейтинг над H1, вступление, кнопки «Registruotis internetu» (мятная, главная)
  и «Pasitarti telefonu» (бирюзовая обводка), часы работы, факты, фото; жалобы словами пациента и `callout`; специалисты
  («Pasirinkite specialistą ir vizito laiką», `ServiceSpecialists`: лицензия и языки из `specialists.ts`, цены, ближайшее
  время первого визита, «Žiūrėti kitus laikus», повторный визит отдельной ссылкой, правила оплаты и отмены); первый визит; отзывы;
  метод, цена, противопоказания, вопросы, источники, кто проверил; адрес с картой и ссылки. Переключателя
  «Pirmasis / Pakartotinis» нет: новый пациент не должен попасть на повторный визит. На первом экране о свободном времени не
  пишем (решение Piotr 02.01.2027): ближайшее время стоит в карточках специалистов (`ServiceTimes`), место под него занято
  заранее, загрузка ничего не сдвигает. Порядок людей один в `triage`, `people` и карточках; первый Piotr.
  Почему визит к Piotr стоит дороже, объясняет один текст в `src/content/services/piotr-price.ts` (`PIOTR_PRICE`): под ценой
  в карточке («Kodėl tokia vizito kaina?», поле `priceNote`) и вопросом в FAQ; сумма берётся из `prices.ts`.
  Форма записи с такой страницы называет её услугу (`pageService` в `src/lib/booking/options.ts`): «Manualinė terapija» над
  «Registracija vizitui» в окне, на отдельной странице и в сводке. Это только подпись на экране: официальные названия визитов,
  ID, цены и длительность приходят из системы клиники, название страницы в заказ не уходит.
  На всех `/paslaugos/*` кнопка шапки «Rinktis laiką» ведёт к специалистам той же страницы (`#specialistai`), не на `/rezervacija`.
  Внизу экрана телефона и планшета (до 1024 px) панель «Skambinti» и «Rinktis laiką» (`ServiceActions`): появляется после первого
  экрана, скрыта рядом со специалистами, при открытой форме и при полосе «Registracija nebaigta», стоит над баннером cookies.
  Специалисты мануальной терапии на странице — Piotr и Mangirdas. Mangirdas «baigė» курсы Maitland 1, 2A, 2B, не «sertifikuotas»;
  Piotr курс Maitland не приписывать. О методах говорим от имени клиники: лично специалисту — только то, что есть в его профиле
  (`specialists.ts`). Фото первого экрана сгенерировано; оставить его без подписи об этом решил Piotr.
- Выбор области (декабрь 2026). Один `OperationPicker` на главной, `/ka-gydome`, `/ka-gydome/atsistatymas-po-operaciju`
  и `/paslaugos/pooperacine-reabilitacija` (`picker: true`). В «Po operacijų ir lūžių» сразу семь частей тела,
  ниже два общих пункта про гипс или ортез и про остеопороз и переломы. На телефоне и внутри колонки список раскрывается
  на месте. На отдельных страницах с 821 px области слева, темы справа. Без подзаголовков и промежуточного перехода.
  Реестр в `src/content/operation-picker.ts` на сервере: только операции и переломы, 39 строк (24.12.2026; было 110,
  71 повторяла темы других разделов), все ведут прямо на литовские страницы.
  Каждая тема раздела восстановления встречается в выборе ровно один раз. Запись доступна внутри статьи.
- Первый экран услуги с `hero.firstVisit` показывает цены, длительность и адрес
  (`VisitFacts`), `team.first` ставит команду сразу после первого экрана — тексты только из данных страницы.
- Тексты пачек — в Claude Docs «reamed.lt: пачка N», код страницы и документ должны совпадать дословно.
- Готовые тексты Piotr переносятся скриптами `scripts/import-condition-texts.mjs` и `scripts/verify-condition-texts.mjs`
  (настройки пачки — `scripts/condition-texts/batch-N.json`), без перепечатки и без Claude Doc; меняется только перечисленное
  в правиле: номера ссылок, призывы и навигация, строка цены, тире между словами. Сверка должна показать 0 расхождений.
  Ссылки на наши страницы внутри абзаца остаются ссылками (`[слова](/ka-gydome/slug)` в about/when/treatment.paragraphs,
  вид — `src/components/g/LinkedText.tsx`; сборка проверяет адреса). `teamNote: false` в конфиге — команда раздела без подписи,
  если подпись говорит об операциях, а страница нет (решения Piotr 08.11.2026).
- Практические вопросы (решение Piotr 06.12.2026: Q&A в профиле Google убран, ИИ «Ask» в Картах читает сайт) —
  `src/content/faq/practical.ts`: парковка и направление на `/kontaktai`, страховка, ligonių kasos и первый визит
  на `/kainos`, первый визит на `/rezervacija`; вид — `FaqSection` из `PageBlocks.tsx` (`<details>`), JSON-LD FAQPage
  на тех же страницах. Ответы о страховке и первом визите — дословно тексты Piotr.
- `src/components/sections/` — блоки главной.
  Услуги на главной (`ServicesSection`) — мятная полоса с графитовыми кнопками (название, строка текста, мятная стрелка),
  между «Pirmasis vizitas» и командой: просьба Piotr 07.11.2026, главная смотрят в основном с телефона.
  Сами кнопки — `src/components/ServiceButtons.tsx`; те же кнопки на `/paslaugos` (пункт меню «Paslaugos»).
  Список услуг везде выглядит одинаково: простым списком ссылок услуги не выводить.
- `src/lib/translations.ts` — тексты главной и общих блоков (lt/en).
- `src/lib/specialists.ts` — специалисты (slug, био, лицензия, курсы). Ссылки на услуги у специалиста (профиль и `/specialistai`) —
  `src/lib/specialist-services.ts`, сколько есть, без ограничения двумя (решение Piotr 02.01.2027); сборка сверяет их
  с `team.specialists` услуги.
- `src/contexts/LanguageContext.tsx` — язык переключается на клиенте и хранится в localStorage;
  URL не меняется, `<html lang>` всегда `lt`. Переход на `/en/...` — пункт плана.
  На телефоне (до lg) язык переключается в шапке: кнопка «LT ▾» со списком; в мобильном меню и футере переключателя нет.

## Запись онлайн: `/rezervacija` (ноябрь 2026)

- Движок — система клиники (репозиторий `klinika-system`, боевой сервер Cloud Run `klinika`): каталог, свободное время,
  удержание, Paysera, письма, запись в календари. План и правила — там: `docs/WEBSITE_BOOKING.md`, `AGENTS.md`
  («Online booking»). Сайт ничего не считает сам: цены, длительности и правила приходят с сервера.
- Код: `src/app/rezervacija/**` (страница, `rezultatas` — возврат из Paysera, `uzsakymas?t=` — заказ по ссылке из письма,
  `mano-vizitai` — вход по коду на email, `salygos` — условия), `src/components/booking/*`, `src/lib/booking/*`.
  Единственная дверь к системе — `src/app/api/booking/[...path]/route.ts`: прокси с белым списком маршрутов, ключ
  `X-Website-Key` и адрес системы только на сервере; сессия пациента — HttpOnly-cookie `reamed_patient`
  (Path `/api/booking`), токен в браузер не попадает. Адрес пациента для лимитов системы — последний элемент
  `X-Forwarded-For` (его дописывает Cloud Run; первые элементы клиент может подставить сам).
- Специалисты на странице записи — пересечение каталога системы и `src/lib/specialists.ts` через `SPECIALIST_SLUGS`
  в `src/lib/booking/format.ts` (там же короткие роли под фото). Новый специалист системы появляется на странице
  только после строки там. С 16.12.2026 четверо: Edmundas Zlatkus (был с 14.11.2026) в клинике больше не работает — его убрали отовсюду, `/specialistai/edmundas-zlatkus` ведёт на `/specialistai` (решение Piotr 16.12.2026). Карточки по три в ряд.
- Переменные: `KLINIKA_API_ORIGIN`, `WEBSITE_API_KEY` (секрет `klinika-website-api-key` в проекте reamed-site; подключается
  `scripts/cloud-booking-env.sh` в Cloud Shell). Без них страница говорит «registracija internetu dar neįjungta».
- Локально без системы: `node scripts/mock-booking-api.mjs` и `KLINIKA_API_ORIGIN=http://127.0.0.1:4100
  WEBSITE_API_KEY=mock-website-key-0123456789abcdef0123 npm run dev` (код входа 123456, фальшивая страница Paysera).
- Запущено 16.11.2026 (Paysera активировала проект, система в боевом режиме): все кнопки «Registruotis» на сайте
  (шапка, футер, главная, страницы болезней и услуг, kainos, kontaktai, 404) ведут на `/rezervacija`; со страницы
  специалиста — `/rezervacija?specialistas=<slug>` (специалист уже выбран). `/rezervacija` и `/rezervacija/salygos`
  индексируются и есть в sitemap; `rezultatas`, `uzsakymas`, `mano-vizitai` остаются `noindex`. `/registracija` с
  формой вопроса остаётся (на неё ведёт запасная ссылка со страницы записи, когда запись недоступна), сама `noindex`.
  На `/rezervacija/salygos` — «Paslaugų pirkimo, registracijos ir atšaukimo taisyklės» Piotr, редакция 2026-11-22
  (решение 22.11.2026, совпадают с анкетой пациента той же редакции: 12 часов, поздний перенос 20 €, со справкой врача
  бесплатно, 30 дней от первоначальной даты, половина цены после оценки, 15 минут опоздания, пакеты 5.4 как у Piotr).
  Система хранит эту редакцию в каждом заказе с сайта (`WEBSITE_TERMS_VERSION`) и называет её в письме-подтверждении.
  Кнопка оплаты называется «Užsakyti ir sumokėti», как в разделе 3 правил. Менять только новой редакцией через
  `docs/DECISIONS.md` системы клиники.
- Юридические страницы (22.11.2026): `/privatumas` (privatumo politika), `/slapukai` (slapukų politika),
  `/rezervacija/salygos` (taisyklės) — тексты LT/EN в `src/content/legal/*.ts`, вид — `src/components/legal/LegalDocument.tsx`
  (таблицы на телефоне раскладываются карточками; ссылки в тексте — `[слова](/адрес)`). Слова менять только новой
  редакцией. Meta Pixel нет ни в коде, ни в политиках (решение Piotr 22.11.2026); появится реклама в Facebook/Instagram —
  сначала новая редакция обеих политик.
- Счёт-фактура (03.11.2026): на шаге «Jūsų duomenys» переключатель «Fiziniam asmeniui / Įmonei» (фирма: pavadinimas,
  kodas 7–12 цифр, PVM kodas необязателен, adresas) уходит с заказом полем `invoice`; система выписывает счёт после
  оплаты и шлёт его сама. На странице заказа — кнопка «Atsisiųsti sąskaitą faktūrą»: PDF идёт через прокси
  (`GET orders/:id/invoice.pdf`, пропускается как файл) по той же ссылке заказа или сессии. Сайт счёт не рисует.
- Кабинет пациента (04.11.2026, решение Piotr: без пароля и соцвхода, код на e-mail): cookie `reamed_patient`
  живёт 90 дней; `GET me` без cookie прокси отвечает 200 `{email:null}` (страница записи спрашивает его при каждой
  загрузке и заполняет форму из `profile`), `me/orders` без cookie — 403. На странице заказа: конкретный срок
  переноса из `changeDeadline` (общий текст «12 valandų» на экранах остаётся), «Pridėti į kalendorių» —
  `GET orders/:id/calendar.ics?item=` через прокси как файл `text/calendar`, «Registruotis dar kartą» —
  `/rezervacija?specialistas=<slug>&paslauga=<id>` (через `useSearchParams` в Suspense: при переходе по ссылке внутри сайта `window.location` ещё показывает прошлую страницу).
  Подсказка опечаток e-mail — `src/lib/booking/email-hint.ts`, только в браузере. Смена e-mail пациентом не
  предусмотрена: её делает администрация в системе клиники.
- Подтверждение e-mail (решение Piotr 14.11.2026, после тестового заказа): на шаге «Jūsų duomenys» адрес гостя
  подтверждается 6-значным кодом из письма до удержания времени — «Tęsti» с неподтверждённым адресом сам шлёт код и
  показывает поле для него, верный код продолжает к оплате; смена адреса сбрасывает код; уже вошедший пациент с тем же
  адресом кода не вводит. Код одновременно создаёт сессию (`reamed_patient`), поэтому после оплаты «Mano vizitai»
  открывается без повторного ввода адреса. Система с 0.9.53 отказывает в удержании без сессии с тем же адресом
  (ошибка «Patvirtinkite el. paštą kodu iš laiško.»), мок делает то же. Под именем — «Taip vardas ir pavardė bus
  įrašyti sąskaitoje faktūroje.»; страница результата показывает замаскированный адрес из `emailHint` статуса
  («p•••@gmail.com») и что делать, если письма нет 5 минут. Адрес после оплаты меняет только администрация.
- Первый шаг записи стоит в самой статье (решение Piotr 21.12.2026): на всех страницах `/ka-gydome/*` сразу после
  вступления вопрос «Ar tai pirmas jūsų vizitas ReaMed klinikoje?» с двумя ответами (`BookingStart` в `BookingPanel.tsx`,
  `data-booking-start`; название, длительность и цена первого визита из `src/data/prices.ts`). Ответ открывает ту же форму
  поверх статьи уже с ним (`BookingScope.visitType`), без повторного вопроса и без перехода на `/rezervacija`. Кнопки,
  которая только показывает форму, на этих страницах нет. До ответа сайт ничего не спрашивает у системы и форма не
  считается начатой; ответ считается как `booking_click`, один просмотр `/rezervacija` и `booking_visit_type_selected`.
  Ответ в статье главнее выбора, изменённого внутри формы: пока время не выбрано, форма открывается заново с ним
  (тот же номер формы для статистики, второго просмотра нет); с выбранным временем другой ответ сначала спрашивает
  «Tęsti nebaigtą / Pradėti naują». Без JS оба ответа — ссылки на `/rezervacija`. В форме, начатой ответом в статье, ссылки «Atverti registracijos puslapį» нет вовсе; в остальных она есть, пока не выбрано время (на `/rezervacija` форма началась бы пустой). На `/ka-gydome/atsistatymas-po-operaciju`
  вопрос стоит после выбора области и статьи, не перед ним. `scripts/check-seo-pages.mjs` проверяет на каждой странице
  `/ka-gydome/*` ровно один видимый вопрос с двумя ответами и отсутствие кнопки записи перед ним.
- Запись прямо на странице (декабрь 2026): `BookingLink` из `src/components/booking/BookingPanel.tsx` открывает окно
  (`<dialog>`) с тем же `BookingContent`, что и `/rezervacija`; без JS это обычная ссылка на `/rezervacija`, она же
  запасной выход в окне. `BookingScope` (`src/lib/booking/options.ts`) задаёт, кто и какие визиты подходят странице;
  в систему и в аналитику страница, тема и эти фильтры не уходят. «Artimiausias laikas» (`NearestTimes.tsx`) показывает
  самое раннее время по каждому тарифу и называет специалиста; человека и тип визита молча не подменяем. Видимая
  подпись входа одна — «Rinktis laiką». Шаги и строки специалистов — 16 px и на `/rezervacija` (стандарт 20.12.2026).
  Закрытие окна (крестик, Esc, клик мимо, «назад» в браузере) его сворачивает, а не сбрасывает (решение Piotr 20.12.2026):
  форма остаётся в памяти вкладки с тем же временем, шагом и заказом, внизу страницы полоса «Registracija nebaigta»
  с «Tęsti» и «Atsisakyti» (отказ в два нажатия). На низком экране (до 600 px высоты), пока под полосой
  стоит баннер cookies, в полосе остаются только срок и «Tęsti» (`tight:` в `globals.css`). Удержание живёт до `expiresAt` системы, что бы ни делал браузер,
  поэтому нигде не обещаем, что закрытие освобождает время. Ничего из формы не пишется в web storage, адрес или историю
  (в истории только пустая метка `reamedForm`, чтобы «назад» сворачивало окно). Другая страница просит форму, пока
  есть незаконченная, — окно спрашивает «Tęsti nebaigtą / Pradėti naują». На страницах результата, заказа и «Mano vizitai»
  черновик удаляется. Повторная оплата: если ссылку на оплату уже запрашивали (окно сворачивали или вернулись из банка
  кнопкой «назад»), перед новой попыткой спрашиваем статус заказа; оплаченный заказ уходит на страницу результата.
  Ответ об оплате, пришедший после сворачивания окна, в банк не уводит.
- Запись со страницы услуги с `unified` (01.01.2027): все кнопки, включая шапку и футер, идут через `PageBookingProvider` /
  `PageBookingLink`: только люди этой страницы и ровно те услуги системы, что названы в `people[].visits` (`bookingScope`,
  `BookingScope.visits`, `offers()`); `pick` открывает форму на контактах с выбранным временем. Ссылки «Atverti registracijos
  puslapį» в такой форме нет: там были бы все специалисты. По той же причине адрес каждой кнопки не `/rezervacija`, а та же форма
  отдельной страницей, `/rezervacija/paslauga/<slug>` (`PageBookingForm`, `form-address.ts`; `noindex, follow`, нет в sitemap): её видят
  новая вкладка, нажатие до загрузки скриптов, браузер без `<dialog>` и без JavaScript. В адресе только нажатое (`specialistas`,
  `vizitas`, `laikas`) и три метки объявления `rm_*`, ничего о человеке; время спрашиваем у системы заново. В статистике это
  `/rezervacija`. `gclid` не храним и в заказ не передаём: для этого нужна новая редакция обеих политик.
  У объявления с новым конечным адресом новый ID: добавить его в `src/ad-catalog.ts` системы клиники, потом в `ADS`
  (`src/lib/booking/ad-attribution.ts`), и только затем запускать.
- Все времена показываем по Вильнюсу (`Europe/Vilnius`), независимо от устройства. Ошибки сервера — литовские;
  английские варианты — отдельная задача.

## Dovanų kuponas: `/dovanu-kuponas` (ноябрь 2026)

- Решение Piotr 15.11.2026: подарочный купон на сумму от 50 € (кнопки 50 / 100 / 150, своя сумма шагом 10 €), поля «Kam»,
  «Nuo ko» и пожелание, оплата через Paysera; на главной ничего не меняется — только пункт «Dovanų kuponas» в меню и футере.
  Правила (12 месяцев, остаток по частям, счёт на имя покупателя, не меняется на деньги) — в системе клиники
  (`klinika-system`, `AGENTS.md` → «Gift vouchers», `docs/DECISIONS.md` 15.11.2026); сайт их только показывает,
  пределы берёт из `vouchers/config`. Текст — «Dovanų kuponų taisyklės», редакция 2026-11-22 (`src/content/legal/voucher.ts`,
  вид `LegalDocument`, как у остальных юридических страниц): срок не продлевается (решение Piotr 22.11.2026), запись с
  купоном — только по телефону, 14 дней на отказ от неиспользованного купона. Лист PDF и письма системы говорят то же.
- Код: `src/app/dovanu-kuponas/**` (покупка, `rezultatas` — возврат из Paysera, `likutis` — остаток по коду, сюда ведёт QR
  с купона, `salygos` — условия купона), `src/components/voucher/*`, `src/lib/voucher/*` (типы, тексты LT/EN, флаг запуска).
  Те же прокси `/api/booking/*` и cookie `reamed_patient`: адрес покупателя подтверждается кодом из письма до заказа
  (система отказывает без сессии с тем же адресом), страница заказа и PDF купона открываются только сессии покупателя;
  по номеру заказа страница результата узнаёт лишь состояние и куда уйдёт купон, кода там нет.
- Вид купона (решение Piotr 16.11.2026 после дизайн-разбора): горизонтальный A5, тёплая бумага `#FAF8F4`, графит, одна мятная
  планка, lockup для светлого фона, фраза «Laikas pasirūpinti savimi.», слева «Kam / Nuo» и пожелание (все три необязательны),
  сумма отдельно справа, код и срок одной нижней строкой в тонкой рамке. Источник правды — PDF в системе
  (`server/gift-voucher-pdf.ts`); `VoucherPreview` повторяет его лицевую сторону в тех же пропорциях (размеры в `cqw`,
  на телефоне — читаемый минимум). Меняется лист — меняется и превью. Страница покупки — один лист с разделами, превью в
  половину ширины и липкое на компьютере, первым на телефоне; на результате главная кнопка «Atsisiųsti kuponą», счёт — ссылка.
- `GIFT_VOUCHER_LIVE` (`src/lib/voucher/launch.ts`): пункты меню и футера, sitemap и индексация страницы покупки и условий.
  `false` прячет купон, не удаляя страниц. Шесть пунктов в меню: до `xl` знак ReaMed 124 px и зазор 16 px, пункты не переносятся.
- Локально: тот же `scripts/mock-booking-api.mjs` (код `RM-TEST-2345` с остатком 65 €; оплата через фальшивую страницу Paysera).

## Аналитика и согласие (16.11.2026)

- Решение Piotr 16.11.2026: Google Analytics 4 и конверсии Google Ads, только после «Sutinku» в баннере cookies.
  Ресурс GA4 «Reamed.lt - GA4» (`G-MLXMMHFZZY`, аккаунт piotr.dubrovskij@gmail.com) связан с Google Ads 564-428-8303;
  конверсии Ads импортируются из ключевых событий GA4. Microsoft Clarity не ставим (решение Piotr 16.11.2026).
- Код: `src/lib/analytics.ts` (согласие, загрузка тега, `track` / `trackOnce`), баннер `src/components/ConsentBanner.tsx`
  (в `providers.tsx`; он же считает нажатия на `tel:` и `mailto:` по всему сайту). Базовый режим согласия: до «Sutinku»
  с Google ничего не грузится и cookie не ставятся. После согласия `ad_personalization` и Google signals выключены
  (медицина: без ремаркетинга). «Nesutinku» и «Slapukų nustatymai» (футер, политика) удаляют `_ga*`/`_gcl*` и
  перезагружают страницу. Исключение (решение Piotr 20.12.2026): вкладку с незаконченной записью (выбрано время, открыт
  шаг контактов или есть удержанный заказ, на `/rezervacija` и в окне) не перезагружаем, чтобы не потерять форму. Там отзыв
  (в этой или другой вкладке) сразу ставит `window['ga-disable-G-…'] = true`, согласие `denied`, чистит cookies и рекламные
  метки, и до следующей обычной загрузки страницы этот документ ничего не отправляет и тег не грузит, даже если согласие
  дали снова (`silenced` в `analytics.ts`): без второго тега и повторных просмотров.
  Выбор хранится в `localStorage` (`reamed-consent`) год, потом баннер спрашивает снова.
  Обе кнопки баннера одного вида: отказаться так же просто, как согласиться.
  Текст баннера — одна строка «Naudojame statistikos ir reklamos slapukus. Plačiau» и кнопки «Nesutinku» / «Sutinku»,
  без объяснений (решение Piotr 17.11.2026); подробности — в `/slapukai`.
- События: `phone_click`, `email_click`, `generate_lead` (формы `/registracija` и `/kontaktai` после ответа сервера),
  `purchase` (запись, оплаченная по данным системы: номер заказа, сумма, EUR), `voucher_purchase` (купон).
  В Google не отправлять имена, e-mail, телефоны, текст форм и названия услуг.
- Slapukų politika на `/slapukai` (`src/content/legal/cookies.ts`) описывает именно это; старый якорь
  `/privatumas#slapukai` ведёт на раздел политики приватности со ссылкой туда. Меняется настройка (новое событие, срок
  хранения в GA4, другой сервис) — менять обе политики и их редакцию.
- Просмотры страниц отправляем сами (`trackPageView` в `analytics.ts`, с 20.12.2026): один `page_view` на переход,
  в адресе только раздел (`/ka-gydome`, `/paslaugos`…), название «ReaMed», без параметров и реферера. Открытие формы
  записи считается как `/rezervacija` один раз на форму, в том числе когда она открылась окном на другой странице
  (`enterForm`, после показа окна; клик отдельно — `booking_click`): воронка GA4 «session_start → page_view /rezervacija →
  purchase» требует именно этот путь. Служебные страницы идут своими фиксированными путями без параметров
  (`/rezervacija/rezultatas`, `/uzsakymas`, `/mano-vizitai`, `/salygos`) — на них стоит отчёт «Paysera · grįžimas ir
  patvirtinimas». Источники: Google (cpc, gbp, organic) и ИИ-ассистенты (метка `utm_source` из списка или их реферер,
  `utm_medium=ai-assistant` как есть); остальное не передаём и не додумываем.
  **Настройка GA4 (делает Piotr в кабинете):** в потоке «Reamed.lt - GA4» расширенная статистика «Изменения страницы
  на основе событий истории браузера» должна быть выключена, иначе переходы внутри сайта посчитаются дважды; выключать
  одновременно с выкладкой этой версии. Взаимодействия с формами там уже выключены.
- CSP пропускает только хосты тега Google (`googleTag` в `next.config.ts`, по руководству Google для GA4 с Ads).

## Отзывы

- `src/data/reviews.ts` — настоящие отзывы из Google-карточки ReaMed, отобраны вручную.
  Метки: `conditions` (страницы проблем), `services` (страницы услуг), `specialists`.
- Вывод: `getReviews({ condition, service, specialist })`; компоненты в `src/components/reviews/`.
  `<ReviewsBlock condition="…" />` скрывается сам, пока по метке меньше 2 отзывов.
- Правила: текст дословный; автор как «Vardas P.»; никаких придуманных или «примерных» отзывов;
  не брать отзывы сотрудников. Решения владельца о том, что не показываем, записаны в шапке файла.
- Рейтинг и число отзывов обновляются сами раз в сутки (решение Piotr 02.01.2027) из профиля клиники в Google, через официальный
  Business Profile API. Единый источник для всего сайта — `/api/google-rating` (`src/lib/google-rating.ts`); показывать только
  компонентами из `src/components/reviews/rating.tsx` (звёзды, число, литовские формы слова). Ключ только на сервере
  (`GOOGLE_RATING_ACCESS`, Secret Manager). Пока доступа нет или Google не отвечает, остаются последние известные числа; в HTML
  и для поиска стоят проверенные вручную из `src/data/google-reviews.ts` (`GOOGLE_REVIEWS`), их иногда сверять.
  Places API не брать: его условия запрещают хранить рейтинг, а Business Profile API разрешает 30 дней.
- Подключение к Google: 1) заявка «Application for Basic API Access» на https://support.google.com/business/contact/api_default
  от info@reamed.lt, проект `reamed-site`, номер 986835987912 (ответ до 14 дней); 2) после одобрения в Cloud Shell
  `node scripts/cloud-google-rating.mjs`, «Разрешить» в окне Google нажимает Piotr; там же `status` и `off`.
  Меняя этот код, прогнать `node scripts/check-google-rating.mjs`.

## Дизайн: текущее состояние и решённое направление

- Цвета и шкала шрифта — токены в `@theme` (`src/app/globals.css`): `ground`, `paper`, `ink`, `graphite`, `mint`,
  `mint-light`, `on-dark`, `focus`; размеры `text-h1`…`text-small`; кнопки `btn btn-dark` / `btn btn-mint`, ссылка `link-action`.
  Новые компоненты — только на токенах. В страницах проблем и услуг пока жёсткие hex (`bg-[#EEF5F4]` и т.п.), их переводим следующей задачей.
- Бирюза `#7DB9B5` — только фон и декор. Белый текст на ней даёт контраст 2,2:1, это не проходит.
  Для кнопок с белым текстом и текстовых ссылок — `#437571` (5,2:1 на белом). Новые компоненты уже на нём.
- Основной текст не меньше 16 px, зоны нажатия не меньше 44 px.
- Абзацы статей и услуг и ответы DUK (21.12.2026): 18 px при высоте строки 1,55 и ширина до 500 px, общий класс `prose`
  в `src/components/g/PageBlocks.tsx`. `max-w-[62ch]` для абзаца не брать: в Onest это 80–90 знаков в строке, при 500 px
  выходит 55–65. Вступление страницы болезни: 18 px на телефоне, 20 px на компьютере, до 400 px (36–46 знаков).
- Первый экран страниц проблем и услуг — без фото специалиста (решение Piotr, 07.11.2026: круглое фото читалось
  как паспортное). Если фото вернётся — аркой (`rounded-t-full`), как у специалистов на главной, не кругом.
- Первый экран главной (решение Piotr 15.11.2026): только текст и фото команды `public/photos/team.jpg`
  (3:2, целиком, не обрезать, без фильтров), со своим студийным серым фоном и прямыми краями: без мятного круга,
  мятной полосы, карточки, рамки и тени. Телефон: заголовок, текст, кнопка с рейтингом, фото во всю ширину экрана
  (минусовые поля `-mx-gutter`), сразу за ним следующий блок. Компьютер: две колонки 45/55, фото занимает свою
  колонку целиком, текст по центру его высоты, высота экрана — от фото (`py-12`). Белые руки из логотипа
  на первом экране больше не используются.
  «Pirmasis vizitas» на главной — фото кабинета мануальной терапии `manual-therapy-room.jpg` (квадрат) квадратом
  со скруглением 20/24 px (не кругом), без тонировки и размытия; на компьютере справа от текста до 520 px,
  на телефоне под текстом во всю ширину колонки. Оба фото отдаются с `quality={90}` (список `images.qualities`
  в `next.config.ts`; при 75 лица на телефоне заметно мягче). Файлы в репозитории — 3072×2048 и 2508×2508:
  присланные оригиналы (1536×1024 и 1254×1254) увеличены в 2 раза нейросетью EDSR ×2 (OpenCV `dnn_superres`,
  веса `Saafke/EDSR_Tensorflow`; она восстанавливает резкость, не дорисовывая лица), с запасом для 3× телефонов
  и 2× компьютеров. Появится оригинал крупнее с камеры — заменить файл, код менять не нужно.
  Страницы болезней и услуг (решение Piotr 12.12.2026): вместо размытого `clinic.jpg` с лицами команды — фото процедур
  из профиля Google (`public/photos/procedures/`, 1200×1200), арка под левым заголовком и круг у «Kaip vertiname» /
  «Kaip vyksta vizitas» — два разных кадра на странице. Какое фото к какому разделу и услуге и alt LT/EN —
  `src/lib/procedure-photos.ts`. Страница «Po operacijų», которая стоит ещё и в своей зоне тела,
  берёт пару фото этой зоны (`pagePhotos`): упражнение для колена не иллюстрирует локоть, плечо или спину. `clinic.jpg` остался только в макетах `docs/design/redesign-g/`.
  Портреты специалистов (студийные, 640×800) не трогаем.
- Не добавлять надписи капсом над заголовками, нумерованные плитки 01–04, эмодзи вместо иконок,
  длинные тире в литовских текстах.
- Шрифт сайта — Onest (решение Piotr, 01.11.2026). Литовские и русские буквы в нём полные.
  Название клиники как знак — не шрифтом, а файлом логотипа.
- Цвета редизайна (решено 01.11.2026): графит `#5F605F`, мята `#9DD0CB`, светло-серый `#ECEDEB`;
  пары — мята на графите и графит на светло-сером (см. «Знак ReaMed»). Утверждён макет G: `docs/design/redesign-g/`.

## Знак ReaMed

- Логотип перерисован в вектор целиком (ноябрь 2026), файлы — `public/brand/`:
  `reamed-logo-*` (полный: руки, ReaMed, KLINIKA, девиз), `reamed-lockup-*` (горизонтальный: руки + ReaMed),
  `reamed-icon-*` (квадратный знак; `-small-` — для 48 px и меньше), `reamed-hands-teal.svg`,
  `reamed-wordmark.svg` (только ReaMed, `currentColor`). Суффикс: `for-light` — на светлом фоне,
  `for-dark` — на тёмном, `white`/`graphite-mono` — в один цвет.
- Название клиники как знак (шапка, футер, первый экран, документы) — только `<Wordmark />`
  из `src/components/brand/Wordmark.tsx` или файлы выше. Не набирать шрифтом:
  «e» с наклонной перекладиной есть только в логотипе. Буквы построены геометрически
  (одна толщина линии, круглые окончания) — не трассировать заново и не «улучшать» шрифтом.
- В обычном тексте («ReaMed klinikoje…») название пишется основным шрифтом.
- Подписи в полном логотипе — Open Sans (KLINIKA — 300, девиз — 400), переведены в кривые.
- Основные сочетания (решение Piotr, 01.11.2026):
  1) мята `#9DD0CB` на графите `#5F605F` — главное, как в логотипе (3,7:1);
  2) графит `#5F605F` на светло-сером `#ECEDEB` (или белом) — второе (5,4:1). Руки на светлом — `#7DB9B5`.
  Остальное (тёмный `#2B2C2B` на мяте, белый на тёмном, в один цвет) — по случаю, для печати.
  Не мятой на белом (1,6:1). Надпись ReaMed — не уже 96 px, вокруг — свободное поле не меньше высоты «e».
- На сайте: шапка (светлая) — `reamed-wordmark-graphite.svg`; в футере логотипа нет. Футер (решение Piotr 14.11.2026 после
  ревью): три колонки на компьютере — строка «Kineziterapijos ir reabilitacijos klinika Vilniuje» с кнопкой записи,
  контакты, «Pacientams» (Ką gydome и Paslaugos на блоки главной, Specialistai, Kainos, «Kaip mus rasti» →
  `/kontaktai#rasti-h`); внизу Instagram · Facebook и последней строкой Privatumo politika · Pirkimo ir atšaukimo taisyklės · Slapukų nustatymai,
  без линий. «Slapukų politika» в футер не ставим (решение Piotr 22.11.2026: два пункта о cookies — одно и то же дважды):
  она открывается из баннера («Plačiau») и из политики приватности, а кнопка «Slapukų nustatymai» остаётся в футере. Карты в футере больше нет:
  статичный SVG из OSM (`scripts/build-map.*`) живёт на `/kontaktai` с кнопкой маршрута. На телефоне всё одной колонкой.
  Список телефон · адрес · часы · e-mail — общий `src/components/ContactDetails.tsx`: в футере и наверху `/kontaktai`.
  На `/kontaktai` (`KontaktaiContent.tsx`, макет G, 14.11.2026) футер — одна графитовая полоса со ссылкой «Privatumo politika»,
  без соцсетей: контакты и карта уже в самой странице. Там же два фото (`public/photos/building.jpg` — дом с башней Гедимина,
  `entrance.jpg` — дверь № 7 целиком), парковки тремя строками с минутами пешком в одной колонке справа, и форма вопроса
  на графитовой полосе (имя, e-mail, вопрос — ответ письмом, под кнопкой ничего); запись на визит по-прежнему ведёт
  на `/registracija`.
  Фавиконки — буква R из той же надписи. `public/logo.svg` больше нигде не используется.

## Ограничения

- CSP в `next.config.ts` не ослаблять ради сторонних скриптов. Единственное исключение — тег Google после согласия
  (решение Piotr 16.11.2026, см. «Аналитика и согласие»).
- Секреты, токены, PIN сотрудников — никогда в репозиторий.
- Медицинский контент: без обещаний результата и без выдуманных фактов о пациентах.
  Форма записи (`/registracija`) предупреждает не присылать медицинские данные — сохранять это. Форма вопроса на
  `/kontaktai` без приписок под кнопкой (решение Piotr 14.11.2026: не перегружать); ссылка на политику — в полосе внизу.
- `.cursorrules` устарел (там синий фирменный цвет и несуществующие папки) — ориентироваться на этот файл.

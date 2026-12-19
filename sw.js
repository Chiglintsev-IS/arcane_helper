/**
 * Service worker: работа без сети.
 *
 * Стратегия — «сначала кэш», и это выбор, а не упрощение: за столом сеть либо отсутствует, либо
 * хуже кэша, а всё содержимое приложения статично. Данные пользователя живут в IndexedDB и сюда не
 * попадают вовсе — обновление кэша их не касается.
 *
 * Список файлов сборки заранее неизвестен: статический экспорт даёт имена с хешами. Поэтому в
 * install кладётся только оболочка, а остальное оседает в кэше по мере первой загрузки. Требование
 * «один раз открыть приложение до игры» записано в инструкции по установке — иначе кэшировать
 * нечего.
 */

/**
 * Отпечаток сборки: его вписывает `scripts/precache.py` по содержимому собранных файлов. Через него
 * воркер и узнаётся новым — браузер сличает файл воркера побайтно, и сборка, не тронувшая ни одного
 * скрипта, иначе осталась бы для телефона прежней и никогда бы не доехала.
 *
 * Им же назван кэш: у каждой сборки свой, прежние сносятся в activate. Один кэш на все сборки
 * означал бы страницу, часть которой пришла из вчерашней.
 */
const BUILD_ID = "da33a6534b27";
const CACHE = `arcane-helper-${BUILD_ID}`;
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png"];

/**
 * Файлы сборки. Список подставляет `scripts/precache.py` после `next build`: имена содержат хеш и
 * заранее неизвестны, а без них в кэш при установке попадала бы одна оболочка. Тогда скрипты
 * оседали бы в кэше только со второй загрузки — при первой service worker ещё не управляет
 * страницей и её запросов не видит, — и игрок, открывший приложение дома один раз, получил бы за
 * столом пустой экран.
 *
 * Пустой список — это работа в dev-режиме или сборка без шага подстановки: приложение всё равно
 * работает, просто офлайн наступает со второго открытия.
 */
const BUILD = [
  "./_next/static/18a64610b24f/_buildManifest.js",
  "./_next/static/18a64610b24f/_clientMiddlewareManifest.js",
  "./_next/static/18a64610b24f/_ssgManifest.js",
  "./_next/static/chunks/0_g9n41yi-cic.js",
  "./_next/static/chunks/0cz1d0mv5g_q7.js",
  "./_next/static/chunks/0u52eqmnefeak.js",
  "./_next/static/chunks/0xa--a0onjdk5.js",
  "./_next/static/chunks/0xb0kb_cj4alk.css",
  "./_next/static/chunks/18d-72x9ujm3j.js",
  "./_next/static/chunks/1_6i7o5dprzc7.js",
  "./_next/static/chunks/1oit2zyqrkm_g.js",
  "./_next/static/chunks/254hcgttlw3va.js",
  "./_next/static/chunks/25ssa5e0wnii8.js",
  "./_next/static/chunks/39_j1bdzreq0m.js",
  "./_next/static/chunks/3qfy96eoyh-ek.js",
  "./_next/static/chunks/turbopack-0y1wkao5jh2_4.js",
  "./_next/static/chunks/turbopack-1te6-5qjcq1_e.js",
  "./_next/static/chunks/turbopack-worker-1hrsqshz0gfey.js",
  "./_next/static/media/cormorant-garamond-cyrillic-600-normal.2fmgmbkm8z7r7.woff2",
  "./_next/static/media/cormorant-garamond-cyrillic-700-normal.2ubedi6y8ncwh.woff2",
  "./_next/static/media/cormorant-garamond-latin-600-normal.2k7r9iymu8ux8.woff2",
  "./_next/static/media/cormorant-garamond-latin-700-normal.0ehq3873lu_8h.woff2",
  "./_next/static/media/literata-cyrillic-400-normal.3h_-0i61o_hax.woff2",
  "./_next/static/media/literata-cyrillic-500-normal.3xv9b6sfeecr-.woff2",
  "./_next/static/media/literata-cyrillic-600-normal.2rqqpy0-p05fi.woff2",
  "./_next/static/media/literata-latin-400-normal.0vhga52erqmb-.woff2",
  "./_next/static/media/literata-latin-500-normal.0_yh5u5k60804.woff2",
  "./_next/static/media/literata-latin-600-normal.2a8mwch1ff01_.woff2",
  "./abilities/animal-speech.webp",
  "./abilities/last-hint.webp",
  "./abilities/warding-sigil.webp",
  "./map.jpg",
  "./sounds/dice2.mp3",
  "./sounds/die1.mp3",
  "./sounds/die2.mp3",
  "./sounds/die3.mp3",
  "./sounds/die4.mp3",
  "./sounds/die5.mp3",
  "./sounds/die6.mp3",
  "./sounds/die7.mp3",
  "./sounds/die8.mp3",
  "./sounds/ratchet1.mp3",
  "./sounds/ratchet2.mp3",
  "./sounds/room.wav",
  "./species/arachnids.webp",
  "./species/centaurs.webp",
  "./species/cyclopes.webp",
  "./species/domovye.webp",
  "./species/dryads.webp",
  "./species/dwarves.webp",
  "./species/elves.webp",
  "./species/frogs.webp",
  "./species/goblins.webp",
  "./species/gorgons.webp",
  "./species/gremlins.webp",
  "./species/harpies.webp",
  "./species/inferids.webp",
  "./species/kashtars.webp",
  "./species/leshies.webp",
  "./species/lirches.webp",
  "./species/lizardfolk.webp",
  "./species/minotaurs.webp",
  "./species/orcs.webp",
  "./species/primals.webp",
  "./species/rats.webp",
  "./species/snakebloods.webp",
  "./species/troglodytes.webp",
  "./species/trolls.webp",
  "./spells/absorb-elements.webp",
  "./spells/acid-splash.webp",
  "./spells/air-bubble.webp",
  "./spells/alarm.webp",
  "./spells/animate-dead.webp",
  "./spells/arcane-lock.webp",
  "./spells/arcane-vigor.webp",
  "./spells/astral-flood.webp",
  "./spells/augury.webp",
  "./spells/backlash.webp",
  "./spells/blade-ward.webp",
  "./spells/blight.webp",
  "./spells/blindness-deafness.webp",
  "./spells/booming-blade.webp",
  "./spells/borrowed-knowledge.webp",
  "./spells/catapult.webp",
  "./spells/cause-fear.webp",
  "./spells/chill-touch.webp",
  "./spells/chromatic-orb.webp",
  "./spells/cloud-of-daggers.webp",
  "./spells/contagion.webp",
  "./spells/continual-flame.webp",
  "./spells/control-flames.webp",
  "./spells/control-water.webp",
  "./spells/counterspell.webp",
  "./spells/create-bonfire.webp",
  "./spells/dancing-lights.webp",
  "./spells/danse-macabre.webp",
  "./spells/detect-magic.webp",
  "./spells/detect-poison-and-disease.webp",
  "./spells/detect-thoughts.webp",
  "./spells/disguise-self.webp",
  "./spells/dispel-magic.webp",
  "./spells/earth-tremor.webp",
  "./spells/enervation.webp",
  "./spells/enhance-ability.webp",
  "./spells/enlarge-reduce.webp",
  "./spells/evards-black-tentacles.webp",
  "./spells/false-life.webp",
  "./spells/feather-fall.webp",
  "./spells/feign-death.webp",
  "./spells/find-familiar.webp",
  "./spells/fire-bolt.webp",
  "./spells/fire-shield.webp",
  "./spells/fireball.webp",
  "./spells/fog-cloud.webp",
  "./spells/friends.webp",
  "./spells/frostbite.webp",
  "./spells/gentle-repose.webp",
  "./spells/grease.webp",
  "./spells/green-flame-blade.webp",
  "./spells/gust-of-wind.webp",
  "./spells/gust.webp",
  "./spells/haste.webp",
  "./spells/ice-knife.webp",
  "./spells/ice-storm.webp",
  "./spells/infestation.webp",
  "./spells/inflict-wounds.webp",
  "./spells/intellect-fortress.webp",
  "./spells/invisibility.webp",
  "./spells/jump.webp",
  "./spells/levitate.webp",
  "./spells/life-transference.webp",
  "./spells/light.webp",
  "./spells/lightning-bolt.webp",
  "./spells/lightning-lure.webp",
  "./spells/locate-creature.webp",
  "./spells/locate-object.webp",
  "./spells/longstrider.webp",
  "./spells/mage-armor.webp",
  "./spells/mage-hand.webp",
  "./spells/magic-missile.webp",
  "./spells/mending.webp",
  "./spells/message.webp",
  "./spells/mind-sliver.webp",
  "./spells/mind-spike.webp",
  "./spells/minor-illusion.webp",
  "./spells/mirror-image.webp",
  "./spells/misty-step.webp",
  "./spells/mold-earth.webp",
  "./spells/negative-energy-flood.webp",
  "./spells/passwall.webp",
  "./spells/phantom-steed.webp",
  "./spells/poison-spray.webp",
  "./spells/polymorph.webp",
  "./spells/prestidigitation.webp",
  "./spells/protection-from-energy.webp",
  "./spells/protection-from-evil-and-good.webp",
  "./spells/rarys-telepathic-bond.webp",
  "./spells/ray-of-enfeeblement.webp",
  "./spells/ray-of-frost.webp",
  "./spells/ray-of-sickness.webp",
  "./spells/rimes-binding-ice.webp",
  "./spells/scorching-ray.webp",
  "./spells/see-invisibility.webp",
  "./spells/sending.webp",
  "./spells/shadow-of-moil.webp",
  "./spells/shape-water.webp",
  "./spells/shield.webp",
  "./spells/shocking-grasp.webp",
  "./spells/silvery-barbs.webp",
  "./spells/skill-empowerment.webp",
  "./spells/skywrite.webp",
  "./spells/sleep.webp",
  "./spells/sleet-storm.webp",
  "./spells/slow.webp",
  "./spells/speak-with-dead.webp",
  "./spells/spellfire-flare.webp",
  "./spells/spider-climb.webp",
  "./spells/spirit-of-death.webp",
  "./spells/spirit-shroud.webp",
  "./spells/steel-wind-strike.webp",
  "./spells/stone-shape.webp",
  "./spells/storm-sphere.webp",
  "./spells/summon-undead.webp",
  "./spells/sword-burst.webp",
  "./spells/synaptic-static.webp",
  "./spells/tashas-hideous-laughter.webp",
  "./spells/tashas-mind-whip.webp",
  "./spells/telekinesis.webp",
  "./spells/tensers-floating-disk.webp",
  "./spells/theft-of-vitae.webp",
  "./spells/thunder-step.webp",
  "./spells/thunderclap.webp",
  "./spells/tidal-wave.webp",
  "./spells/toll-the-dead.webp",
  "./spells/true-strike.webp",
  "./spells/uncertain-footing.webp",
  "./spells/unseen-servant.webp",
  "./spells/vampiric-touch.webp",
  "./spells/vitriolic-sphere.webp",
  "./spells/wall-of-force.webp",
  "./spells/wall-of-stone.webp",
  "./spells/warding-wind.webp",
  "./spells/water-breathing.webp",
  "./spells/watery-sphere.webp",
  "./spells/web.webp",
  "./spells/wither-and-bloom.webp",
  "./tiles/abilities/animal-speech.webp",
  "./tiles/abilities/last-hint.webp",
  "./tiles/abilities/warding-sigil.webp",
  "./tiles/species/arachnids.webp",
  "./tiles/species/centaurs.webp",
  "./tiles/species/cyclopes.webp",
  "./tiles/species/domovye.webp",
  "./tiles/species/dryads.webp",
  "./tiles/species/dwarves.webp",
  "./tiles/species/elves.webp",
  "./tiles/species/frogs.webp",
  "./tiles/species/goblins.webp",
  "./tiles/species/gorgons.webp",
  "./tiles/species/gremlins.webp",
  "./tiles/species/harpies.webp",
  "./tiles/species/inferids.webp",
  "./tiles/species/kashtars.webp",
  "./tiles/species/leshies.webp",
  "./tiles/species/lirches.webp",
  "./tiles/species/lizardfolk.webp",
  "./tiles/species/minotaurs.webp",
  "./tiles/species/orcs.webp",
  "./tiles/species/primals.webp",
  "./tiles/species/rats.webp",
  "./tiles/species/snakebloods.webp",
  "./tiles/species/troglodytes.webp",
  "./tiles/species/trolls.webp",
  "./tiles/spells/absorb-elements.webp",
  "./tiles/spells/acid-splash.webp",
  "./tiles/spells/air-bubble.webp",
  "./tiles/spells/alarm.webp",
  "./tiles/spells/animate-dead.webp",
  "./tiles/spells/arcane-lock.webp",
  "./tiles/spells/arcane-vigor.webp",
  "./tiles/spells/astral-flood.webp",
  "./tiles/spells/augury.webp",
  "./tiles/spells/backlash.webp",
  "./tiles/spells/blade-ward.webp",
  "./tiles/spells/blight.webp",
  "./tiles/spells/blindness-deafness.webp",
  "./tiles/spells/booming-blade.webp",
  "./tiles/spells/borrowed-knowledge.webp",
  "./tiles/spells/catapult.webp",
  "./tiles/spells/cause-fear.webp",
  "./tiles/spells/chill-touch.webp",
  "./tiles/spells/chromatic-orb.webp",
  "./tiles/spells/cloud-of-daggers.webp",
  "./tiles/spells/contagion.webp",
  "./tiles/spells/continual-flame.webp",
  "./tiles/spells/control-flames.webp",
  "./tiles/spells/control-water.webp",
  "./tiles/spells/counterspell.webp",
  "./tiles/spells/create-bonfire.webp",
  "./tiles/spells/dancing-lights.webp",
  "./tiles/spells/danse-macabre.webp",
  "./tiles/spells/detect-magic.webp",
  "./tiles/spells/detect-poison-and-disease.webp",
  "./tiles/spells/detect-thoughts.webp",
  "./tiles/spells/disguise-self.webp",
  "./tiles/spells/dispel-magic.webp",
  "./tiles/spells/earth-tremor.webp",
  "./tiles/spells/enervation.webp",
  "./tiles/spells/enhance-ability.webp",
  "./tiles/spells/enlarge-reduce.webp",
  "./tiles/spells/evards-black-tentacles.webp",
  "./tiles/spells/false-life.webp",
  "./tiles/spells/feather-fall.webp",
  "./tiles/spells/feign-death.webp",
  "./tiles/spells/find-familiar.webp",
  "./tiles/spells/fire-bolt.webp",
  "./tiles/spells/fire-shield.webp",
  "./tiles/spells/fireball.webp",
  "./tiles/spells/fog-cloud.webp",
  "./tiles/spells/friends.webp",
  "./tiles/spells/frostbite.webp",
  "./tiles/spells/gentle-repose.webp",
  "./tiles/spells/grease.webp",
  "./tiles/spells/green-flame-blade.webp",
  "./tiles/spells/gust-of-wind.webp",
  "./tiles/spells/gust.webp",
  "./tiles/spells/haste.webp",
  "./tiles/spells/ice-knife.webp",
  "./tiles/spells/ice-storm.webp",
  "./tiles/spells/infestation.webp",
  "./tiles/spells/inflict-wounds.webp",
  "./tiles/spells/intellect-fortress.webp",
  "./tiles/spells/invisibility.webp",
  "./tiles/spells/jump.webp",
  "./tiles/spells/levitate.webp",
  "./tiles/spells/life-transference.webp",
  "./tiles/spells/light.webp",
  "./tiles/spells/lightning-bolt.webp",
  "./tiles/spells/lightning-lure.webp",
  "./tiles/spells/locate-creature.webp",
  "./tiles/spells/locate-object.webp",
  "./tiles/spells/longstrider.webp",
  "./tiles/spells/mage-armor.webp",
  "./tiles/spells/mage-hand.webp",
  "./tiles/spells/magic-missile.webp",
  "./tiles/spells/mending.webp",
  "./tiles/spells/message.webp",
  "./tiles/spells/mind-sliver.webp",
  "./tiles/spells/mind-spike.webp",
  "./tiles/spells/minor-illusion.webp",
  "./tiles/spells/mirror-image.webp",
  "./tiles/spells/misty-step.webp",
  "./tiles/spells/mold-earth.webp",
  "./tiles/spells/negative-energy-flood.webp",
  "./tiles/spells/passwall.webp",
  "./tiles/spells/phantom-steed.webp",
  "./tiles/spells/poison-spray.webp",
  "./tiles/spells/polymorph.webp",
  "./tiles/spells/prestidigitation.webp",
  "./tiles/spells/protection-from-energy.webp",
  "./tiles/spells/protection-from-evil-and-good.webp",
  "./tiles/spells/rarys-telepathic-bond.webp",
  "./tiles/spells/ray-of-enfeeblement.webp",
  "./tiles/spells/ray-of-frost.webp",
  "./tiles/spells/ray-of-sickness.webp",
  "./tiles/spells/rimes-binding-ice.webp",
  "./tiles/spells/scorching-ray.webp",
  "./tiles/spells/see-invisibility.webp",
  "./tiles/spells/sending.webp",
  "./tiles/spells/shadow-of-moil.webp",
  "./tiles/spells/shape-water.webp",
  "./tiles/spells/shield.webp",
  "./tiles/spells/shocking-grasp.webp",
  "./tiles/spells/silvery-barbs.webp",
  "./tiles/spells/skill-empowerment.webp",
  "./tiles/spells/skywrite.webp",
  "./tiles/spells/sleep.webp",
  "./tiles/spells/sleet-storm.webp",
  "./tiles/spells/slow.webp",
  "./tiles/spells/speak-with-dead.webp",
  "./tiles/spells/spellfire-flare.webp",
  "./tiles/spells/spider-climb.webp",
  "./tiles/spells/spirit-of-death.webp",
  "./tiles/spells/spirit-shroud.webp",
  "./tiles/spells/steel-wind-strike.webp",
  "./tiles/spells/stone-shape.webp",
  "./tiles/spells/storm-sphere.webp",
  "./tiles/spells/summon-undead.webp",
  "./tiles/spells/sword-burst.webp",
  "./tiles/spells/synaptic-static.webp",
  "./tiles/spells/tashas-hideous-laughter.webp",
  "./tiles/spells/tashas-mind-whip.webp",
  "./tiles/spells/telekinesis.webp",
  "./tiles/spells/tensers-floating-disk.webp",
  "./tiles/spells/theft-of-vitae.webp",
  "./tiles/spells/thunder-step.webp",
  "./tiles/spells/thunderclap.webp",
  "./tiles/spells/tidal-wave.webp",
  "./tiles/spells/toll-the-dead.webp",
  "./tiles/spells/true-strike.webp",
  "./tiles/spells/uncertain-footing.webp",
  "./tiles/spells/unseen-servant.webp",
  "./tiles/spells/vampiric-touch.webp",
  "./tiles/spells/vitriolic-sphere.webp",
  "./tiles/spells/wall-of-force.webp",
  "./tiles/spells/wall-of-stone.webp",
  "./tiles/spells/warding-wind.webp",
  "./tiles/spells/water-breathing.webp",
  "./tiles/spells/watery-sphere.webp",
  "./tiles/spells/web.webp",
  "./tiles/spells/wither-and-bloom.webp",
];

/**
 * Копия кладётся целиком и мимо кэша браузера. Pages отдаёт файлы с max-age=600, и оболочка
 * прошлой сборки при файлах новой — страница без стилей и скриптов, которой воркер отвечает
 * первым, даже когда сеть есть. Неполная копия ломает так же; не установленный воркер оставляет
 * работать прежний, а браузер повторит установку при следующей проверке.
 */
const freshRequest = (path) => new Request(path, { cache: "reload" });

self.addEventListener("install", (event) => {
  // Ждать активации не нужно: свежая версия не должна перехватывать управление посреди боя, и
  // страница сама попросит об этом сообщением SKIP_WAITING.
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll([...SHELL, ...BUILD].map(freshRequest))),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") void self.skipWaiting();
});

/**
 * Скрипт потока страницы сборка запускает с настройками в хеше адреса, а адресом потока браузер
 * берёт адрес ответа: у ответа из кэша хеша нет, и поток встаёт без настроек. У нового ответа
 * адреса нет вовсе — тогда поток берёт адрес запроса, хеш вместе с ним.
 */
const forWorker = (request, response) =>
  request.destination !== "worker" || response === undefined || response.type === "error"
    ? response
    : new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      });

self.addEventListener("fetch", (event) => {
  const { request } = event;
  // Кэшируется только собственная статика: чужие домены приложению не нужны, а запись их ответов
  // в свой кэш означала бы хранить то, за что оно не отвечает. Бэкенд — тоже не статика: снимок
  // из кэша показывал бы вчерашнюю игру и не менялся бы больше никогда.
  const address = new URL(request.url);
  if (
    request.method !== "GET" ||
    address.origin !== self.location.origin ||
    address.pathname.includes("/api/")
  ) {
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached !== undefined) return cached;
      return fetch(request)
        .then((response) => {
          // Кладём только удачные ответы: закэшированная 404 переживёт исправление ошибки.
          if (response.ok) {
            const copy = response.clone();
            void caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          // Навигация без сети и без кэша — это первый запуск в офлайне. Отдаём оболочку: она
          // покажет состояние из IndexedDB, если оно есть.
          request.mode === "navigate" ? caches.match("./index.html") : Response.error(),
        );
    }).then((response) => forWorker(request, response)),
  );
});

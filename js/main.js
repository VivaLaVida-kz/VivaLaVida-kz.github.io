/* =================================================================
   main.js — ВСЕ ИНТЕРАКТИВЫ САЙТА VivaLaVida
   Подключается внизу каждой страницы.
   Каждый блок работает, только если на странице есть нужный элемент,
   поэтому один файл подходит для всех страниц.

   Блоки (ищи по Ctrl+F):
   [1]  Ночная тема
   [2]  Меню: бургер, выпадающие окна, прятать при прокрутке
   [3]  Окно «Нужна помощь» и «Быстрый выход»
   [4]  Появление блоков при прокрутке
   [5]  Счётчики цифр
   [6]  Свечение за курсором, свет на карточках, наклон, Квока за мышкой
   [7]  Облачко со сменяющимися фразами
   [8]  «Как это работает» — подсветка шагов
   [9]  «Как ты сегодня?» — check-in настроения
   [10] Дыхательное упражнение
   [11] Вкладки на страницах разделов
   [12] Уголок спокойствия: 5-4-3-2-1, карточки поддержки, «отпусти мысль»
   [13] Интерактивы: мозг и карта тела (сейчас на deeper.html)
   Остальные интерактивы «Понять себя глубже» — в js/deeper.js
   ================================================================= */

(function () {
  'use strict';

  // Включено ли в системе «уменьшить движение» — тогда меньше анимаций
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover)').matches;
  var root = document.documentElement;


  /* ---------- [1] НОЧНАЯ ТЕМА ------------------------------------- */
  // Выбор темы запоминается в браузере (localStorage).
  // try/catch — на случай, если браузер запрещает сохранять.
  function saveTheme(value) {
    try { localStorage.setItem('vlv-theme', value); } catch (e) {}
  }
  function syncThemeButtons() {
    var isDark = root.getAttribute('data-theme') === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.textContent = isDark ? '☀' : '☾';
      btn.setAttribute('aria-label', isDark ? 'Включить светлую тему' : 'Включить ночную тему');
    });
  }
  document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      saveTheme(next);
      syncThemeButtons();
    });
  });
  syncThemeButtons();


  /* ---------- [2] МЕНЮ --------------------------------------------- */
  var nav = document.querySelector('.nav');
  if (nav) {
    var burger = nav.querySelector('.burger');
    if (burger) {
      burger.addEventListener('click', function () {
        var open = nav.classList.toggle('menu-open');
        burger.setAttribute('aria-expanded', open);
      });
    }

    // Выпадающие окна открываются и по нажатию (для телефонов и клавиатуры)
    nav.querySelectorAll('.nav-item > button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = btn.parentElement;
        var wasOpen = item.classList.contains('open');
        nav.querySelectorAll('.nav-item.open').forEach(function (i) { i.classList.remove('open'); });
        if (!wasOpen) item.classList.add('open');
        btn.setAttribute('aria-expanded', !wasOpen);
      });
    });
    // Нажатие мимо меню — закрыть окна
    document.addEventListener('click', function (e) {
      if (!nav.contains(e.target)) {
        nav.querySelectorAll('.nav-item.open').forEach(function (i) { i.classList.remove('open'); });
      }
    });

    // Листаешь вниз — меню уезжает, вверх — возвращается
    var lastY = window.scrollY;
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (y > lastY && y > 220 && !nav.classList.contains('menu-open')) {
        nav.classList.add('nav-hidden');
      } else if (y < lastY) {
        nav.classList.remove('nav-hidden');
      }
      lastY = y;
    }, { passive: true });
  }


  /* ---------- [3] ОКНО ПОМОЩИ И БЫСТРЫЙ ВЫХОД ---------------------- */
  var modal = document.getElementById('help-modal');
  function openHelp() {
    if (!modal) return;
    modal.classList.add('open');
    var close = modal.querySelector('.modal-close');
    if (close) close.focus();
  }
  function closeHelp() {
    if (modal) modal.classList.remove('open');
  }
  document.querySelectorAll('[data-open-help]').forEach(function (btn) {
    btn.addEventListener('click', function (e) { e.preventDefault(); openHelp(); });
  });
  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('.modal-close')) closeHelp();
    });
  }

  // «Быстрый выход» — сразу открывает Google вместо сайта.
  // location.replace не оставляет наш сайт в кнопке «Назад».
  function quickExit() {
    window.location.replace('https://www.google.com/');
  }
  document.querySelectorAll('[data-quick-exit]').forEach(function (btn) {
    btn.addEventListener('click', quickExit);
  });

  // Esc: закрывает окно помощи; два быстрых Esc подряд — быстрый выход
  var lastEsc = 0;
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (modal && modal.classList.contains('open')) { closeHelp(); return; }
    var now = Date.now();
    if (now - lastEsc < 600) quickExit();
    lastEsc = now;
  });


  /* ---------- [4] ПОЯВЛЕНИЕ ПРИ ПРОКРУТКЕ ------------------------- */
  // Заголовки с data-split (старые страницы) просто мягко проявляются целиком.
  document.querySelectorAll('[data-split]').forEach(function (el) { el.classList.add('reveal'); });

  // Появление при прокрутке: когда элемент виден на экране — добавляем .is-visible
  var revealEls = document.querySelectorAll('.reveal, .split');
  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  }


  /* ---------- [5] СЧЁТЧИКИ ----------------------------------------- */
  // <span data-count="38">0</span> — досчитает от 0 до 38, когда станет видно
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduceMotion) { el.textContent = target + suffix; return; }
    var start = null;
    var duration = 1600;
    function step(time) {
      if (!start) start = time;
      var p = Math.min((time - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);              // сначала быстро, в конце медленно
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { animateCount(entry.target); cio.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(animateCount);
  }


  /* ---------- [6] ЭФФЕКТЫ МЫШИ ------------------------------------- */
  // Свечение за курсором
  var glow = document.querySelector('.cursor-glow');
  if (glow && canHover && !reduceMotion) {
    window.addEventListener('mousemove', function (e) {
      glow.style.setProperty('--gx', e.clientX + 'px');
      glow.style.setProperty('--gy', e.clientY + 'px');
    }, { passive: true });
  }

  // Пятно света внутри карточки + лёгкий наклон (класс .tilt)
  document.querySelectorAll('.t-card').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      var x = e.clientX - r.left;
      var y = e.clientY - r.top;
      card.style.setProperty('--mx', x + 'px');
      card.style.setProperty('--my', y + 'px');
      if (card.classList.contains('tilt') && !reduceMotion) {
        var rx = ((y / r.height) - 0.5) * -7;
        var ry = ((x / r.width) - 0.5) * 7;
        card.style.transform = 'perspective(900px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-4px)';
      }
    });
    card.addEventListener('mouseleave', function () { card.style.transform = ''; });
  });

  // Квока и сердечки слегка следуют за мышкой
  var heroVisual = document.querySelector('.hero-visual');
  if (heroVisual && canHover && !reduceMotion) {
    var heroSection = heroVisual.closest('section') || document.body;
    heroSection.addEventListener('mousemove', function (e) {
      var r = heroVisual.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      heroVisual.style.setProperty('--px', (dx * 18).toFixed(1) + 'px');
      heroVisual.style.setProperty('--py', (dy * 18).toFixed(1) + 'px');
    });
  }

  // Если картинки нет — показываем подпись, какой файл положить в images/
  document.querySelectorAll('img[data-fallback]').forEach(function (img) {
    function showFallback() {
      var box = document.createElement('div');
      box.className = 'img-missing';
      box.textContent = img.getAttribute('data-fallback');
      img.replaceWith(box);
    }
    if (img.complete && img.naturalWidth === 0) showFallback();
    else img.addEventListener('error', showFallback);
  });


  /* ---------- [7] ОБЛАЧКО С ФРАЗАМИ -------------------------------- */
  // <div data-rotate='["Фраза 1","Фраза 2"]'><span class="speech-text">…</span></div>
  document.querySelectorAll('[data-rotate]').forEach(function (el) {
    var phrases;
    try { phrases = JSON.parse(el.getAttribute('data-rotate')); } catch (e) { return; }
    var text = el.querySelector('.speech-text');
    if (!text || !phrases.length) return;
    var i = 0;
    setInterval(function () {
      text.classList.add('swap');
      setTimeout(function () {
        i = (i + 1) % phrases.length;
        text.textContent = phrases[i];
        text.classList.remove('swap');
      }, 500);
    }, 4000);
  });


  /* ---------- [8] «КАК ЭТО РАБОТАЕТ» ------------------------------- */
  var steps = Array.prototype.slice.call(document.querySelectorAll('.story-step'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.story-dots span'));
  function activateStep(index) {
    steps.forEach(function (s, i) { s.classList.toggle('active', i === index); });
    dots.forEach(function (d, i) { d.classList.toggle('active', i === index); });
  }
  if (steps.length) {
    activateStep(0);
    if ('IntersectionObserver' in window) {
      // Шаг считается «текущим», когда он в середине экрана
      var sio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) activateStep(steps.indexOf(entry.target));
        });
      }, { rootMargin: '-45% 0px -45% 0px' });
      steps.forEach(function (s) { sio.observe(s); });
    }
  }


  /* ---------- [9] «КАК ТЫ СЕГОДНЯ?» -------------------------------- */
  // Ответ нигде не сохраняется — просто показываем подходящий совет.
  var MOODS = {
    great: {
      title: 'Как здорово! 💜',
      text: 'Береги это состояние. Можно заметить, что именно сегодня помогло, — и вернуться к этому в трудный день.',
      links: [['Карточки поддержки', 'calm.html#affirm'], ['Уголок спокойствия', 'calm.html']]
    },
    ok: {
      title: '«Нормально» — это тоже нормально',
      text: 'Если хочешь, подыши пару минут вместе с Квокой: иногда этого хватает, чтобы день стал чуть легче.',
      links: [['Подышать минутку', '#breathe'], ['Разобраться в эмоциях', 'emotional.html']]
    },
    meh: {
      title: 'Спасибо, что честно ответил(а)',
      text: '«Так себе» дни бывают у всех. Попробуй понять, что именно ты чувствуешь, — это уже первый шаг.',
      links: [['Что я чувствую?', 'emotional.html'], ['Упражнение 5-4-3-2-1', 'calm.html#ground']]
    },
    sad: {
      title: 'Мне жаль, что тебе грустно',
      text: 'Ты не обязан(а) справляться с этим в одиночку. Поговори с тем, кому доверяешь, или загляни в наши разделы.',
      links: [['Настроение', 'mental.html#mood'], ['Когда меня не понимают', 'emotional.html#misunderstood'], ['Отпустить мысль', 'calm.html#letgo']]
    },
    hard: {
      urgent: true,
      title: 'Если тебе очень тяжело — ты не один(одна)',
      text: 'Пожалуйста, расскажи взрослому, которому доверяешь, или позвони. Тебя выслушают и не будут осуждать.',
      links: [['📞 150 — линия доверия, бесплатно и круглосуточно', 'tel:150'], ['💬 Линия 150 в WhatsApp', 'https://wa.me/77081060810'], ['🚨 112 — если есть опасность', 'tel:112']]
    }
  };
  var moodResult = document.querySelector('.mood-result');
  document.querySelectorAll('[data-mood]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var mood = MOODS[btn.getAttribute('data-mood')];
      if (!mood || !moodResult) return;
      document.querySelectorAll('[data-mood]').forEach(function (b) { b.classList.remove('selected'); });
      btn.classList.add('selected');

      moodResult.hidden = false;
      moodResult.classList.toggle('urgent', !!mood.urgent);
      moodResult.innerHTML = '';
      var h = document.createElement('h3'); h.textContent = mood.title;
      var p = document.createElement('p'); p.textContent = mood.text;
      var links = document.createElement('div'); links.className = 'mood-links';
      mood.links.forEach(function (l) {
        var a = document.createElement('a');
        a.textContent = l[0];
        a.href = l[1];
        if (l[1].indexOf('http') === 0) { a.target = '_blank'; a.rel = 'noopener'; }
        links.appendChild(a);
      });
      moodResult.appendChild(h);
      moodResult.appendChild(p);
      moodResult.appendChild(links);
      // перезапуск анимации появления
      moodResult.style.animation = 'none';
      void moodResult.offsetWidth;
      moodResult.style.animation = '';
    });
  });


  /* ---------- [10] ДЫХАТЕЛЬНОЕ УПРАЖНЕНИЕ -------------------------- */
  // Режим задаётся кнопкой: data-pattern="вдох,задержка,выдох,пауза" в секундах.
  // Например "4,0,6,0" — вдох 4 секунды, выдох 6.
  var PHASES = [
    { name: 'Вдох', scale: 1 },
    { name: 'Задержи', scale: 1 },
    { name: 'Выдох', scale: 0.55 },
    { name: 'Пауза', scale: 0.55 }
  ];
  document.querySelectorAll('.breather').forEach(function (box) {
    var circle = box.querySelector('.b-circle');
    var phaseEl = box.querySelector('.b-phase');
    var countEl = box.querySelector('.b-count');
    var startBtn = box.querySelector('.b-start');
    var cyclesEl = box.querySelector('.b-cycles');
    var pattern = [4, 0, 6, 0];
    var timer = null;
    var running = false;
    var phase = 0;
    var left = 0;
    var cycles = 0;

    function readPattern(btn) {
      return btn.getAttribute('data-pattern').split(',').map(Number);
    }
    var activeMode = box.querySelector('.b-mode.active');
    if (activeMode) pattern = readPattern(activeMode);

    box.querySelectorAll('.b-mode').forEach(function (btn) {
      btn.addEventListener('click', function () {
        box.querySelectorAll('.b-mode').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        pattern = readPattern(btn);
        if (running) { stop(); start(); }
      });
    });

    function setPhase(i) {
      phase = i;
      var secs = pattern[i];
      if (!secs) { nextPhase(); return; }        // фазы с 0 секунд пропускаем
      left = secs;
      circle.style.transitionDuration = secs + 's';
      circle.style.transform = 'scale(' + PHASES[i].scale + ')';
      phaseEl.textContent = PHASES[i].name;
      countEl.textContent = left;
    }
    function nextPhase() {
      var n = (phase + 1) % 4;
      if (n === 0) {
        cycles++;
        if (cyclesEl) cyclesEl.textContent = 'Циклов: ' + cycles;
      }
      setPhase(n);
    }
    function tick() {
      left--;
      if (left <= 0) nextPhase();
      else countEl.textContent = left;
    }
    function start() {
      running = true;
      startBtn.innerHTML = 'Пауза <span class="arr">❚❚</span>';
      setPhase(0);
      timer = setInterval(tick, 1000);
    }
    function stop() {
      running = false;
      clearInterval(timer);
      startBtn.innerHTML = 'Начать <span class="arr">▶</span>';
      circle.style.transitionDuration = '1.2s';
      circle.style.transform = 'scale(0.55)';
      phaseEl.textContent = 'Готов(а)?';
      countEl.textContent = 'нажми «Начать»';
    }
    startBtn.addEventListener('click', function () { running ? stop() : start(); });
  });


  /* ---------- [11] ВКЛАДКИ НА СТРАНИЦАХ РАЗДЕЛОВ ------------------- */
  var tabButtons = document.querySelectorAll('.side-link');
  var tabPanels = document.querySelectorAll('.tab-panel');
  function openTab(id) {
    tabButtons.forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tab') === id); });
    tabPanels.forEach(function (p) { p.classList.toggle('active', p.id === id); });
  }
  if (tabPanels.length) {
    tabButtons.forEach(function (b) {
      b.addEventListener('click', function () {
        openTab(b.getAttribute('data-tab'));
        history.replaceState(null, '', '#' + b.getAttribute('data-tab'));
      });
    });
    // Карточки, «таблетки» и кнопки с data-open="id" тоже открывают вкладку
    // (работает и для кнопок, которые появляются позже — в мозге и теле)
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-open]');
      if (!el) return;
      openTab(el.getAttribute('data-open'));
      history.replaceState(null, '', '#' + el.getAttribute('data-open'));
      var layout = document.querySelector('.topic-layout');
      if (layout) layout.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    // Открыть вкладку из адреса, например mental.html#ocd
    function openFromHash() {
      var id = location.hash.replace('#', '');
      var target = id && document.getElementById(id);
      if (target && target.classList.contains('tab-panel')) openTab(id);
    }
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
  }


  /* ---------- [12] УГОЛОК СПОКОЙСТВИЯ ------------------------------ */

  // 12.1 Упражнение 5-4-3-2-1: нажимаешь на кружочки, когда что-то нашёл(ла)
  var ground = document.querySelector('.ground');
  if (ground) {
    var G_STEPS = [
      ['👀', 5, 'вещей, которые ты видишь'],
      ['✋', 4, 'вещи, которые можешь потрогать'],
      ['👂', 3, 'звука, которые слышишь'],
      ['👃', 2, 'запаха, которые чувствуешь'],
      ['👅', 1, 'вкус, который ощущаешь']
    ];
    var gIndex = 0;
    var gTitle = ground.querySelector('.g-title');
    var gDots = ground.querySelector('.g-dots');
    var gBar = ground.querySelector('.g-bar span');
    var gDone = ground.querySelector('.g-done');
    var gRestart = ground.querySelector('.g-restart');

    function renderGround() {
      gBar.style.width = (gIndex / G_STEPS.length * 100) + '%';
      if (gIndex >= G_STEPS.length) {
        gTitle.textContent = '';
        gDots.innerHTML = '';
        gDone.hidden = false;
        return;
      }
      gDone.hidden = true;
      var s = G_STEPS[gIndex];
      gTitle.innerHTML = '';
      var ico = document.createElement('span'); ico.className = 'g-ico'; ico.textContent = s[0];
      var txt = document.createElement('span');
      txt.textContent = 'Найди ' + s[1] + ' ' + s[2];
      gTitle.appendChild(ico);
      gTitle.appendChild(txt);
      gDots.innerHTML = '';
      for (var i = 0; i < s[1]; i++) {
        var dot = document.createElement('button');
        dot.className = 'g-dot';
        dot.textContent = i + 1;
        dot.setAttribute('aria-label', 'Нашёл(ла) ' + (i + 1));
        dot.addEventListener('click', function (e) {
          var d = e.currentTarget;
          d.classList.add('done');
          d.disabled = true;
          d.textContent = '✓';
          if (gDots.querySelectorAll('.done').length === s[1]) {
            gIndex++;
            setTimeout(renderGround, 700);
          }
        });
        gDots.appendChild(dot);
      }
    }
    if (gRestart) gRestart.addEventListener('click', function () { gIndex = 0; renderGround(); });
    renderGround();
  }

  // 12.2 Карточки поддержки: нажми — карточка перевернётся
  var AFFIRMATIONS = [
    'Ты имеешь право на свои чувства — все они важны.',
    'Просить о помощи — это смелость, а не слабость.',
    'Ты уже справлялся(лась) с трудным. Справишься и сейчас.',
    'Не нужно быть идеальным(ой), чтобы быть ценным(ой).',
    'Отдых — это тоже важное дело.',
    'Плохой день — не значит плохая жизнь.',
    'Маленький шаг — тоже шаг.',
    'Ты не обязан(а) нравиться всем.',
    'Твои границы важны. «Нет» — это полноценный ответ.',
    'Ты не один(одна), даже если сейчас так кажется.',
    'Можно грустить и всё равно двигаться вперёд.',
    'С тобой всё в порядке, даже если сейчас трудно.'
  ];
  var affCard = document.querySelector('.flip-card');
  var affNext = document.querySelector('.aff-next');
  if (affCard) {
    var affText = affCard.querySelector('.flip-back p');
    var lastAff = -1;
    function randomAff() {
      var i;
      do { i = Math.floor(Math.random() * AFFIRMATIONS.length); } while (i === lastAff);
      lastAff = i;
      return AFFIRMATIONS[i];
    }
    affText.textContent = randomAff();
    affCard.addEventListener('click', function () { affCard.classList.toggle('flipped'); });
    if (affNext) {
      affNext.addEventListener('click', function () {
        affCard.classList.remove('flipped');
        setTimeout(function () {
          affText.textContent = randomAff();
          affCard.classList.add('flipped');
        }, 450);
      });
    }
  }

  // 12.3 «Отпусти мысль»: текст улетает и исчезает. Ничего не сохраняется.
  var letgo = document.querySelector('.letgo');
  if (letgo) {
    var lgInput = letgo.querySelector('textarea');
    var lgBtn = letgo.querySelector('.lg-btn');
    var lgSky = letgo.querySelector('.lg-sky');
    var lgMsg = letgo.querySelector('.lg-msg');
    lgBtn.addEventListener('click', function () {
      var text = lgInput.value.trim();
      if (!text) { lgInput.focus(); return; }
      var bubble = document.createElement('div');
      bubble.className = 'lg-bubble';
      bubble.textContent = text.length > 90 ? text.slice(0, 90) + '…' : text;
      bubble.style.left = (15 + Math.random() * 50) + '%';
      lgSky.appendChild(bubble);
      lgInput.value = '';
      lgMsg.hidden = false;
      setTimeout(function () { bubble.remove(); }, 4200);
    });
  }


  /* ---------- [13] ИНТЕРАКТИВЫ: МОЗГ И ТЕЛО ------------------------ */

  // Заполняет панель с объяснением. links: [['Текст', 'tab-id' или 'адрес.html'], ...]
  function fillPanel(panel, data) {
    if (!panel) return;
    panel.querySelector('.ip-tag').textContent = data.tag;
    panel.querySelector('.ip-title').textContent = data.title;
    panel.querySelector('.ip-text').textContent = data.text;
    var block = panel.querySelector('.ip-block');
    var extra = panel.querySelector('.ip-stress, .ip-help');
    if (block && extra) {
      block.hidden = !data.extra;
      extra.textContent = data.extra || '';
    }
    var links = panel.querySelector('.ip-links');
    links.innerHTML = '';
    (data.links || []).forEach(function (l) {
      var el;
      if (l[1].indexOf('.html') === -1) {          // это вкладка на этой же странице
        el = document.createElement('button');
        el.setAttribute('data-open', l[1]);
      } else {                                     // это другая страница
        el = document.createElement('a');
        el.href = l[1];
      }
      el.textContent = l[0] + ' →';
      links.appendChild(el);
    });
    panel.classList.remove('swap');
    void panel.offsetWidth;                        // перезапуск анимации
    panel.classList.add('swap');
  }

  // 13.1 МОЗГ. Тексты можно править здесь.
  var BRAIN = {
    prefrontal: {
      tag: '«Пилот»', title: 'Префронтальная кора',
      text: 'Отвечает за планирование, внимание, решения и самоконтроль. Помогает «притормозить» сильную эмоцию и подумать, прежде чем действовать. Окончательно созревает примерно к 25 годам.',
      extra: 'При сильном стрессе и недосыпе «пилот» работает хуже: труднее сосредоточиться и сдерживаться. Сорваться в стрессе легче — это не «плохой характер».',
      links: [['СДВГ', 'mental.html#adhd'], ['Настроение', 'mental.html#mood']]
    },
    acc: {
      tag: '«Детектор ошибок»', title: 'Передняя поясная кора',
      text: 'Замечает, что «что-то идёт не так», и помогает переключать внимание. Участвует в том, как мы переживаем боль.',
      extra: 'Если «детектор» слишком чувствительный, может казаться, что что-то не так, даже когда всё в порядке. Учёные связывают его работу с ОКР и тревогой.',
      links: [['ОКР', 'mental.html#ocd'], ['Тревожные расстройства', 'mental.html#anxiety']]
    },
    striatum: {
      tag: 'Привычки и награда', title: 'Базальные ганглии',
      text: 'Помогают формировать привычки и запускать действия. Здесь работает дофамин — вещество, связанное с мотивацией и ожиданием награды.',
      extra: 'В стрессе мозг сильнее тянется к привычному и к быстрым «наградам»: телефону, сладкому, играм. Учёные изучают эту систему при ОКР, зависимостях и СДВГ.',
      links: [['ОКР', 'mental.html#ocd'], ['Зависимость', 'mental.html#other'], ['СДВГ', 'mental.html#adhd']]
    },
    hypothalamus: {
      tag: 'Пульт управления телом', title: 'Гипоталамус',
      text: 'Управляет сном, аппетитом и температурой тела. А ещё запускает реакцию на стресс: через гипофиз и надпочечники выделяются гормоны стресса, например кортизол.',
      extra: 'Если стресс длится долго, гормоны стресса остаются высокими: портится сон, меняется аппетит, постоянно чувствуешь усталость.',
      links: [['Проблемы со сном', 'mental.html#other'], ['Настроение', 'mental.html#mood']]
    },
    amygdala: {
      tag: '«Датчик опасности»', title: 'Миндалевидное тело (амигдала)',
      text: 'Быстро замечает возможную опасность и включает реакцию «бей или беги»: сердце бьётся чаще, дыхание ускоряется, мышцы напрягаются.',
      extra: 'При тревоге «датчик» становится слишком громким и срабатывает даже там, где опасности нет. Медленное дыхание и упражнение 5-4-3-2-1 помогают телу понять, что ты в безопасности.',
      links: [['Тревожные расстройства', 'mental.html#anxiety'], ['ПТСР', 'mental.html#ptsd'], ['Подышать', 'calm.html#breathe']]
    },
    hippocampus: {
      tag: '«Библиотека памяти»', title: 'Гиппокамп',
      text: 'Сохраняет новые воспоминания и помогает понять контекст: где и когда что-то случилось. Как будто говорит амигдале: «это было тогда, а сейчас всё в порядке».',
      extra: 'Долгий сильный стресс мешает его работе. Поэтому после травмы воспоминания могут ощущаться так, будто всё происходит прямо сейчас.',
      links: [['ПТСР', 'mental.html#ptsd'], ['Настроение', 'mental.html#mood']]
    },
    cerebellum: {
      tag: 'Баланс', title: 'Мозжечок',
      text: 'Отвечает за координацию движений, равновесие и точность. Учёные находят, что он участвует и в работе внимания и эмоций.',
      extra: 'Хорошая новость: движение — прогулка, танцы, спорт — помогает снижать стресс и улучшает настроение.',
      links: [['Уголок спокойствия', 'calm.html']]
    }
  };
  var STRESS_INFO = {
    tag: 'Мозг в стрессе', title: 'Что меняется при стрессе',
    text: 'Красным светятся зоны, которые становятся активнее: «датчик опасности» и «пульт управления телом». Серым — те, что работают хуже: «пилот» и «библиотека памяти».',
    extra: 'Поэтому в стрессе трудно думать ясно и всё кажется опаснее, чем есть. Это нормальная реакция организма, и она проходит — особенно если помочь себе дыханием.',
    links: [['Подышать сейчас', 'calm.html#breathe'], ['Тревожные расстройства', 'mental.html#anxiety']]
  };

  var brain = document.querySelector('.brain');
  if (brain) {
    var brainPanel = brain.closest('.explorer, .lab').querySelector('.info-panel');
    var spots = brain.querySelectorAll('.br-spot');
    function pickRegion(spot) {
      spots.forEach(function (s) { s.classList.remove('active'); });
      spot.classList.add('active');
      fillPanel(brainPanel, BRAIN[spot.getAttribute('data-region')]);
    }
    spots.forEach(function (spot) {
      spot.addEventListener('click', function () { pickRegion(spot); });
      spot.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickRegion(spot); }
      });
    });
    var stressBtn = document.querySelector('.stress-toggle');
    if (stressBtn) {
      stressBtn.addEventListener('click', function () {
        var on = brain.classList.toggle('stress');
        stressBtn.setAttribute('aria-pressed', on);
        stressBtn.textContent = on ? '🌿 Вернуть спокойный режим' : '⚡ Показать мозг в стрессе';
        spots.forEach(function (s) { s.classList.remove('active'); });
        if (on) fillPanel(brainPanel, STRESS_INFO);
      });
    }
  }

  // 13.2 ТЕЛО. Уровни: 3 — сильно, 2 — средне, 1 — слегка, -1 — тело «затихает».
  // Зоны: head (голова), face (лицо, щёки), throat (горло), chest (грудь),
  //       stomach (живот), arms (руки), legs (ноги).
  var BODY = {
    anxiety: {
      tag: 'Тревога', title: 'Сердце колотится, в животе «комок»',
      levels: { chest: 3, head: 2, stomach: 2, throat: 1 },
      text: 'Чаще всего тревога ощущается в груди: сердце стучит, трудно глубоко вдохнуть. Бывает «комок» в горле и неприятное чувство в животе.',
      extra: 'Сделай выдох длиннее вдоха: вдох на 4 счёта, выдох на 6. Или попробуй заземление 5-4-3-2-1.',
      links: [['Подробнее о тревоге', 'emotional.html#anxiety'], ['Подышать', 'calm.html#breathe']]
    },
    fear: {
      tag: 'Страх', title: 'Тело готовится защищаться',
      levels: { chest: 3, head: 2, stomach: 1, arms: 1 },
      text: 'Страх сильно отдаётся в груди и голове: сердце бьётся быстрее, дыхание сбивается, тело готовится убежать или защититься.',
      extra: 'Напомни себе, где ты находишься и что сейчас ты в безопасности. Назови вслух три вещи, которые видишь вокруг.',
      links: [['Заземление 5-4-3-2-1', 'calm.html#ground']]
    },
    anger: {
      tag: 'Злость', title: 'Жар в голове и кулаках',
      levels: { head: 3, face: 2, chest: 3, arms: 3 },
      text: 'Жар поднимается к голове и груди, руки хочется сжать в кулаки — тело заряжается энергией для действия.',
      extra: 'Злиться — нормально, важно, что ты делаешь дальше. Сделай паузу перед ответом: выйди, подвигайся, медленно подыши.',
      links: [['Постоянный стресс', 'emotional.html#stress'], ['Подышать', 'calm.html#breathe']]
    },
    sadness: {
      tag: 'Грусть', title: 'Тяжесть в груди, нет сил',
      levels: { chest: 2, throat: 1, head: 1, face: 1, arms: -1, legs: -1 },
      text: 'Тяжело в груди, может стоять комок в горле, а руки и ноги будто без сил.',
      extra: 'Дай себе погрустить — слёзы это нормально. Побудь рядом с тем, кому доверяешь, или напиши кому-нибудь.',
      links: [['Когда меня не понимают', 'emotional.html#misunderstood'], ['Настроение', 'mental.html#mood']]
    },
    shame: {
      tag: 'Стыд', title: 'Щёки горят',
      levels: { face: 3, head: 2, chest: 1 },
      text: 'Лицо и щёки горят, хочется спрятаться и стать незаметным(ой).',
      extra: 'Спроси себя: что бы я сказал(а) другу в такой ситуации? А теперь скажи это себе.',
      links: [['Вина и стыд', 'emotional.html#guilt']]
    },
    empty: {
      tag: 'Опустошённость', title: 'Тело как будто «выключилось»',
      levels: { arms: -1, legs: -1, chest: 1 },
      text: 'Руки и ноги тяжёлые, сил почти нет, всё кажется серым и неважным.',
      extra: 'Начни с очень маленького шага: стакан воды, пять минут на улице. Если такое состояние держится дольше двух недель — обязательно расскажи взрослому и обратись к специалисту.',
      links: [['Выгорание', 'emotional.html#burnout'], ['Настроение', 'mental.html#mood']]
    },
    joy: {
      tag: 'Радость', title: 'Тепло по всему телу',
      levels: { head: 3, face: 2, throat: 1, chest: 3, stomach: 2, arms: 2, legs: 2 },
      text: 'Радость разливается теплом почти по всему телу — от головы до ног.',
      extra: 'Заметь, что именно помогло тебе почувствовать радость, — к этому можно возвращаться в трудные дни.',
      links: [['Карточки поддержки', 'calm.html#affirm']]
    },
    love: {
      tag: 'Любовь', title: 'Тепло в груди и «бабочки»',
      levels: { head: 3, face: 2, chest: 3, stomach: 2, arms: 1 },
      text: 'Тепло в голове, груди и животе — те самые «бабочки».',
      extra: 'Поделись этим чувством: напиши близкому человеку что-нибудь тёплое.',
      links: []
    }
  };

  var bodyMap = document.querySelector('.body-map');
  if (bodyMap) {
    var bodyPanel = bodyMap.closest('.explorer, .lab').querySelector('.info-panel');
    var heatParts = bodyMap.querySelectorAll('.bm-heat');
    document.querySelectorAll('[data-emo]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var emo = BODY[chip.getAttribute('data-emo')];
        if (!emo) return;
        document.querySelectorAll('[data-emo]').forEach(function (c) { c.classList.remove('active'); });
        chip.classList.add('active');
        heatParts.forEach(function (part) {
          var level = emo.levels[part.getAttribute('data-part')] || 0;
          part.setAttribute('data-level', level);
        });
        fillPanel(bodyPanel, emo);
      });
    });
  }


  /* ---------- Год в подвале ---------------------------------------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

})();

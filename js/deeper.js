/* =====================================================================
   VivaLaVida — интерактивы страницы «Понять себя глубже» (deeper.html)
   ---------------------------------------------------------------------
   [1] «Таблетки»: переключение модулей и ссылки вида deeper.html#window
   [2] Пульт тела (газ и тормоз)
   [3] Стресс-реакция шаг за шагом
   [4] Окно толерантности
   [5] Нейропластичность — тропинки
   [6] Колесо эмоций Плутчика
   [7] Треугольник КПТ
   [8] Игра «Ловушки мышления»
   [9] Ловушка избегания — график
   Мозг и карта тела работают из js/main.js (блок [13]).
   Ничего из того, что нажимает человек, не сохраняется и не отправляется.
   ===================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  // Плавно меняет число от from до to и вызывает step(значение)
  function tween(from, to, ms, step, done) {
    if (reduceMotion || ms <= 0) { step(to); if (done) done(); return; }
    var t0 = null;
    function frame(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / ms);
      var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;   // плавно в начале и в конце
      step(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(frame); else if (done) done();
    }
    requestAnimationFrame(frame);
  }


  /* ---------- [1] «ТАБЛЕТКИ» — МОДУЛИ ------------------------------- */
  var pills = $$('.pill-tab');
  var modules = $$('.module');
  function openModule(id) {
    pills.forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-module') === id); });
    modules.forEach(function (m) { m.classList.toggle('active', m.id === id); });
  }
  function scrollToEl(el) {
    var top = el.getBoundingClientRect().top + window.pageYOffset - 130;
    window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  pills.forEach(function (p) {
    p.addEventListener('click', function () {
      var id = p.getAttribute('data-module');
      openModule(id);
      history.replaceState(null, '', '#' + id);
      scrollToEl(document.getElementById(id));
    });
  });
  // Адрес вида deeper.html#window: открываем нужный модуль и листаем к интерактиву
  function openFromHash() {
    var id = location.hash.replace('#', '');
    var el = id && document.getElementById(id);
    if (!el) return;
    var mod = el.classList.contains('module') ? el : el.closest('.module');
    if (!mod) return;
    openModule(mod.id);
    setTimeout(function () { scrollToEl(el); }, 80);
  }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);


  /* ---------- [2] ПУЛЬТ ТЕЛА --------------------------------------- */
  var ans = $('#gas-brake');
  if (ans) {
    var range = $('.ans-range', ans);
    var level = 20;
    var busy = false;
    var heart = $('.dash-heart', ans), lungs = $('.dash-lungs', ans), pupil = $('.eye-pupil', ans);
    var stomach = $('.dash-stomach', ans), muscle = $('.dash-muscle', ans);
    var explain = $('.lab-explain', ans);

    function render(v) {
      level = clamp(v, 0, 100);
      var r = Math.round(level);
      range.value = r;
      $('.ans-val', ans).textContent = r;
      var hr = Math.round(62 + level * 0.7);          // 62 → 132 ударов
      var br = Math.round(12 + level * 0.14);         // 12 → 26 вдохов
      $('.hr-val', ans).textContent = hr;
      $('.br-val', ans).textContent = br;
      heart.style.animationDuration = (60 / hr).toFixed(2) + 's';
      lungs.style.animationDuration = (60 / br).toFixed(2) + 's';
      pupil.setAttribute('r', (3 + level * 0.06).toFixed(1));
      $('.pu-val', ans).textContent = level < 35 ? 'обычные' : level < 70 ? 'шире' : 'широкие';
      $('.di-val', ans).textContent = level < 40 ? 'работает' : level < 70 ? 'замедлилось' : 'на паузе';
      $('.mu-val', ans).textContent = level < 35 ? 'расслаблены' : level < 70 ? 'напряжены' : 'готовы к рывку';
      $('.mi-val', ans).textContent = level < 35 ? 'Можно спокойно думать' : level < 70 ? 'Мысли ускоряются' : 'Думать трудно — хочется бежать или спорить';
      stomach.classList.toggle('paused', level >= 70);
      muscle.classList.toggle('tense', level >= 35);
      $('.balance-fill', ans).style.left = level + '%';
      $$('.dash-card', ans).forEach(function (c) { c.classList.toggle('hot', level >= 70); });
      if (!busy) {
        explain.textContent = level < 35
          ? 'Работает «тормоз»: тело в режиме «отдыхай и переваривай» и восстанавливает силы.'
          : level < 70
          ? '«Газ» прибавился: тело собирается и готовится действовать. Немного волнения даже помогает сосредоточиться.'
          : 'Полный «газ» — реакция «бей или беги». Кровь уходит к мышцам, пищеварение на паузе (отсюда «ком» и «бабочки» в животе), а спокойно рассуждать становится трудно.';
      }
    }
    render(level);

    range.addEventListener('input', function () { render(+range.value); });
    $$('.scene', ans).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.scene', ans).forEach(function (x) { x.classList.toggle('active', x === b); });
        tween(level, +b.getAttribute('data-level'), 900, render);
      });
    });

    // Три медленных выдоха: каждый выдох понемногу снижает «газ»
    var exBtn = $('.exhale-btn', ans);
    exBtn.addEventListener('click', function () {
      if (busy) return;
      busy = true;
      exBtn.disabled = true;
      var start = level, target = Math.max(8, level - 40), cycle = 0;
      function breathe() {
        if (cycle >= 3) {
          busy = false; exBtn.disabled = false;
          exBtn.textContent = '🌬 Сделать 3 медленных выдоха';
          explain.textContent = 'Длинный выдох замедлил сердце — «тормоз» включился. Это работает и в жизни: попробуй вдох на 4 счёта и выдох на 6.';
          return;
        }
        exBtn.textContent = 'Вдох… (' + (cycle + 1) + '/3)';
        explain.textContent = 'Медленно вдыхаем носом…';
        setTimeout(function () {
          exBtn.textContent = 'Длинный выдох… (' + (cycle + 1) + '/3)';
          explain.textContent = 'И долго-долго выдыхаем, как будто дуешь на горячий чай.';
          var from = level, to = start - (start - target) * (cycle + 1) / 3;
          tween(from, to, reduceMotion ? 0 : 2600, render, function () { cycle++; breathe(); });
        }, reduceMotion ? 0 : 1600);
      }
      breathe();
    });
  }


  /* ---------- [3] СТРЕСС-РЕАКЦИЯ ПО ШАГАМ -------------------------- */
  var chainBox = $('#stress-response');
  if (chainBox) {
    var chain = $('.chain', chainBox);
    var steps = $$('.chain-step', chainBox);
    var chainText = $('.chain-text', chainBox);
    var playBtn = $('.chain-play', chainBox);
    var chronicBtn = $('.chronic-toggle', chainBox);
    var STEP_TEXT = [
      'Глаза и уши заметили угрозу — резкий звук, крик, злое лицо или пугающее сообщение.',
      'Миндалевидное тело срабатывает так быстро, что можно отпрыгнуть от машины раньше, чем успеешь подумать.',
      'Гипоталамус нажимает на «газ»: включается симпатическая нервная система.',
      'Адреналин: сердце бьётся чаще, дыхание ускоряется, в кровь выходит сахар — энергия для рывка.',
      'Если мозг всё ещё видит опасность, работает второй контур: гипоталамус → гипофиз → надпочечники. Гормон кортизол держит тело настороже.',
      'Опасность прошла: кортизол снижается, а парасимпатическая система успокаивает тело. Так реакция и должна заканчиваться.'
    ];
    var CHRONIC_TEXT = 'Если стресс не прекращается — травля, постоянное давление, ссоры дома, — «тормоз» не успевает сработать. Тело живёт в режиме тревоги, и со временем это сказывается на сне, настроении и здоровье. Хронический стресс — серьёзный повод попросить о помощи.';
    var timers = [];
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }
    function play() {
      clearTimers();
      var chronic = chain.classList.contains('chronic');
      steps.forEach(function (s) { s.classList.remove('lit', 'done'); });
      var last = chronic ? 4 : 5;
      for (var i = 0; i <= last; i++) {
        (function (i) {
          timers.push(setTimeout(function () {
            steps.forEach(function (s, j) {
              s.classList.toggle('lit', j === i);
              s.classList.toggle('done', j < i);
            });
            chainText.textContent = (chronic && i === last) ? CHRONIC_TEXT : STEP_TEXT[i];
          }, reduceMotion ? 0 : i * 1500));
        })(i);
      }
    }
    playBtn.addEventListener('click', play);
    chronicBtn.addEventListener('click', function () {
      var on = !chain.classList.contains('chronic');
      chain.classList.toggle('chronic', on);
      chronicBtn.setAttribute('aria-pressed', on);
      chronicBtn.textContent = on ? '🌿 Вернуть обычный стресс' : '🔁 А если стресс не заканчивается?';
      play();
    });
  }


  /* ---------- [4] ОКНО ТОЛЕРАНТНОСТИ ------------------------------- */
  var wotBox = $('#window');
  if (wotBox) {
    var wot = $('.wot', wotBox), ball = $('.wot-ball', wotBox);
    var resRange = $('.wot-res', wotBox), wotText = $('.wot-text', wotBox);
    var val = 50, res = 50, lo = 30, hi = 70, note = '';
    var TOOLS = {   // [сила, если выше окна; сила, если ниже окна; пояснение]
      breath: [0.6, 0.15, '🌬 Длинный выдох нажимает на «тормоз» — лучше всего помогает, когда тебя «разгоняет».'],
      ground: [0.45, 0.45, '👀 Заметить, что вокруг, — значит вернуть внимание в «здесь и сейчас». Работает в обе стороны.'],
      move:   [0.35, 0.6, '🚶 Движение мягко «будит» тело — особенно помогает, когда ты «выключен(а)». И снимает напряжение мышц.'],
      talk:   [0.45, 0.45, '🫂 Рядом с человеком, которому доверяешь, нервная система успокаивается. А поддержка ещё и расширяет окно.']
    };
    function zone() { return val > hi ? 'hyper' : val < lo ? 'hypo' : 'mid'; }
    function renderWot() {
      var half = 10 + res * 0.25;               // ресурсы 0% → окно 40–60, 100% → 15–85
      lo = 50 - half; hi = 50 + half;
      wot.style.gridTemplateRows = (100 - hi) + 'fr ' + (hi - lo) + 'fr ' + lo + 'fr';
      ball.style.bottom = 'calc(' + val + '% - 15px)';
      var z = zone();
      ball.className = 'wot-ball ' + z;
      $$('.wot-zone', wotBox).forEach(function (el) { el.classList.toggle('here', el.classList.contains(z)); });
      $('.wot-res-val', wotBox).textContent = Math.round(res);
      var main = z === 'hyper'
        ? 'Ты выше окна: «бей или беги». Сердце колотится, мысли скачут, хочется кричать или убежать. Сначала верни тело в окно — серьёзные разговоры подождут.'
        : z === 'hypo'
        ? 'Ты ниже окна: «замри». Пусто, всё равно, трудно говорить и двигаться. Это тоже защитная реакция нервной системы — не лень и не «слабость».'
        : 'Ты в окне: можно чувствовать и при этом ясно думать. Отсюда легче всего решать проблемы и говорить о сложном.';
      wotText.textContent = (note ? note + ' ' : '') + main;
    }
    function moveTo(target) {
      var from = val;
      tween(from, clamp(target, 3, 97), 700, function (v) { val = v; renderWot(); });
    }
    $$('.wot-event', wotBox).forEach(function (b) {
      b.addEventListener('click', function () {
        note = '';
        if (b.textContent.indexOf('выспал') !== -1) { res = clamp(res - 15, 0, 100); resRange.value = res; }
        moveTo(val + (+b.getAttribute('data-move')));
      });
    });
    $$('.wot-tool', wotBox).forEach(function (b) {
      b.addEventListener('click', function () {
        var t = TOOLS[b.getAttribute('data-tool')];
        note = t[2];
        if (b.getAttribute('data-tool') === 'talk') { res = clamp(res + 10, 0, 100); resRange.value = res; }
        var k = val > 50 ? t[0] : t[1];
        moveTo(val + (50 - val) * k);
      });
    });
    resRange.addEventListener('input', function () { res = +resRange.value; note = ''; renderWot(); });
    renderWot();
  }


  /* ---------- [5] НЕЙРОПЛАСТИЧНОСТЬ -------------------------------- */
  var plBox = $('#plasticity');
  if (plBox) {
    var EXAMPLES = [
      ['листаю ленту до ночи', 'медленный выдох и пишу другу'],
      ['«я всё порчу» — ругаю себя', '«ошибаться нормально. Что я понял(а)?»'],
      ['телефон в кровати до 2 ночи', 'телефон на зарядке, тёплый душ, книга']
    ];
    var pathOld = $('.path-old', plBox), pathNew = $('.path-new', plBox), signal = $('.signal', plBox);
    var plText = $('.plast-text', plBox);
    var reps = 0, moving = false;
    function strengths() {
      var sNew = Math.min(1, 0.1 + reps * 0.075);
      var sOld = Math.max(0.25, 1 - Math.max(0, reps - 2) * 0.065);
      return [sOld, sNew];
    }
    function renderPl() {
      var s = strengths();
      pathOld.style.strokeWidth = (3 + 15 * s[0]).toFixed(1);
      pathNew.style.strokeWidth = (3 + 15 * s[1]).toFixed(1);
      pathOld.style.opacity = (0.35 + 0.65 * s[0]).toFixed(2);
      pathNew.style.opacity = (0.35 + 0.65 * s[1]).toFixed(2);
      pathNew.classList.toggle('weak', s[1] < 0.4);
      var pct = Math.round(s[1] * 100);
      $('.meter-fill', plBox).style.width = pct + '%';
      $('.meter-val', plBox).textContent = pct + '%';
      plText.textContent = reps === 0
        ? 'Пока сигнал по привычке бежит по старой, широкой тропинке. Новый путь узкий — им пользовались мало.'
        : reps < 4
        ? 'Первые разы новый путь даётся с трудом — это нормально: мозг ещё не «протоптал» тропинку.'
        : reps < 9
        ? 'Тропинка становится шире: новое действие требует всё меньше усилий.'
        : 'Новый путь стал главным — он срабатывает почти сам. Старая тропинка зарастает, но в трудный день может вернуться. Это не провал, а повод снова потренироваться.';
    }
    function runSignal(path, ms, done) {
      var len = path.getTotalLength();
      tween(0, len, ms, function (d) {
        var p = path.getPointAtLength(d);
        signal.setAttribute('cx', p.x); signal.setAttribute('cy', p.y);
      }, done);
    }
    $('.plast-train', plBox).addEventListener('click', function () {
      if (moving) return;
      moving = true;
      reps++;
      renderPl();
      runSignal(pathNew, 1700 - 1000 * strengths()[1], function () { moving = false; });
    });
    $('.plast-reset', plBox).addEventListener('click', function () {
      reps = 0; renderPl();
      runSignal(pathOld, 900, function () {});
    });
    $$('.plast-pick', plBox).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.plast-pick', plBox).forEach(function (x) { x.classList.toggle('active', x === b); });
        var ex = EXAMPLES[+b.getAttribute('data-ex')];
        $('.old-text', plBox).textContent = ex[0];
        $('.new-text', plBox).textContent = ex[1];
        reps = 0; renderPl();
      });
    });
    renderPl();
  }


  /* ---------- [6] КОЛЕСО ЭМОЦИЙ ПЛУТЧИКА --------------------------- */
  var wheelBox = $('#wheel');
  if (wheelBox) {
    // По кругу, начиная сверху. levels: [слабая, базовая, сильная]
    var EMO = [
      { key: 'joy', ico: '😊', color: '#F2C230', levels: ['умиротворение', 'радость', 'восторг'], func: 'Подсказывает: «это хорошо, хочу ещё». Сближает с людьми и даёт силы.' },
      { key: 'trust', ico: '🤝', color: '#7DBE4B', levels: ['принятие', 'доверие', 'восхищение'], func: 'Помогает сближаться с людьми и чувствовать себя в безопасности рядом с ними.' },
      { key: 'fear', ico: '😨', color: '#2E9E62', levels: ['опасение', 'страх', 'ужас'], func: 'Защищает: заставляет заметить опасность и держаться от неё подальше.' },
      { key: 'surprise', ico: '😲', color: '#2FAFC4', levels: ['рассеянность', 'удивление', 'изумление'], func: 'Останавливает и переключает внимание на новое — «стоп, что это?».' },
      { key: 'sadness', ico: '😢', color: '#4A80D4', levels: ['задумчивость', 'грусть', 'горе'], func: 'Помогает пережить потерю, замедлиться и позвать близких на помощь.' },
      { key: 'disgust', ico: '🤢', color: '#9166C9', levels: ['скука', 'отвращение', 'омерзение'], func: 'Отталкивает то, что может навредить — испорченную еду или то, что противоречит нашим ценностям.' },
      { key: 'anger', ico: '😠', color: '#E2505B', levels: ['раздражение', 'гнев', 'ярость'], func: 'Защищает границы и даёт энергию, чтобы справиться с препятствием или несправедливостью.' },
      { key: 'anticipation', ico: '👀', color: '#EE9036', levels: ['интерес', 'ожидание', 'настороженность'], func: 'Помогает готовиться к будущему, исследовать и строить планы.' }
    ];
    var DYADS = {   // смесь двух соседних лепестков
      '0-1': ['Любовь', 'радость + доверие: тепло и желание быть рядом.'],
      '1-2': ['Покорность', 'доверие + страх: готовность уступить тому, кто сильнее.'],
      '2-3': ['Трепет', 'страх + удивление: когда что-то огромное одновременно пугает и поражает.'],
      '3-4': ['Неодобрение', 'удивление + грусть: «я не ожидал(а), и мне от этого грустно».'],
      '4-5': ['Раскаяние', 'грусть + отвращение (к собственному поступку): «зря я так сделал(а)».'],
      '5-6': ['Презрение', 'отвращение + гнев: желание отстраниться от человека и осудить его.'],
      '6-7': ['Агрессивность', 'гнев + ожидание: готовность напасть или жёстко отстоять своё.'],
      '0-7': ['Оптимизм', 'ожидание + радость: вера, что впереди хорошее.']
    };
    var svg = $('.wheel-svg', wheelBox);
    var NS = 'http://www.w3.org/2000/svg';
    var RADII = [[120, 160], [75, 120], [30, 75]];     // слабая (край), базовая, сильная (центр)
    var OPAC = [0.42, 0.72, 1];
    function polar(r, deg) { var a = deg * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)]; }
    function sector(r1, r2, a1, a2) {
      var p1 = polar(r2, a1), p2 = polar(r2, a2), p3 = polar(r1, a2), p4 = polar(r1, a1);
      return 'M' + p1 + ' A' + r2 + ' ' + r2 + ' 0 0 1 ' + p2 + ' L' + p3 + ' A' + r1 + ' ' + r1 + ' 0 0 0 ' + p4 + ' Z';
    }
    svg.setAttribute('viewBox', '-215 -205 430 410');
    EMO.forEach(function (emo, i) {
      var mid = -90 + i * 45, a1 = mid - 21, a2 = mid + 21;
      var g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'petal');
      g.setAttribute('data-i', i);
      RADII.forEach(function (rr, lv) {
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('d', sector(rr[0], rr[1], a1, a2));
        p.setAttribute('fill', emo.color);
        p.setAttribute('fill-opacity', OPAC[lv]);
        p.setAttribute('class', 'seg');
        p.setAttribute('data-lv', lv);
        p.setAttribute('tabindex', '0');
        p.setAttribute('role', 'button');
        p.setAttribute('aria-label', emo.levels[lv]);
        g.appendChild(p);
      });
      var ip = polar(97, mid);
      var ico = document.createElementNS(NS, 'text');
      ico.setAttribute('x', ip[0]); ico.setAttribute('y', ip[1] + 7);
      ico.setAttribute('class', 'petal-ico');
      ico.textContent = emo.ico;
      g.appendChild(ico);
      var lp = polar(186, mid);
      var lab = document.createElementNS(NS, 'text');
      lab.setAttribute('x', lp[0]); lab.setAttribute('y', lp[1] + 5);
      lab.setAttribute('class', 'petal-label');
      lab.textContent = emo.levels[1];
      g.appendChild(lab);
      svg.appendChild(g);
    });

    var panel = $('.wheel-panel', wheelBox), scale = $('.wheel-scale', wheelBox);
    var mixBtn = $('.mix-toggle', wheelBox);
    var mixing = false, picked = [];
    function showEmotion(i, lv) {
      var e = EMO[i];
      var opp = EMO[(i + 4) % 8];
      $('.ip-tag', panel).textContent = e.ico + ' лепесток «' + e.levels[1] + '»';
      $('.ip-title', panel).textContent = e.levels[lv].charAt(0).toUpperCase() + e.levels[lv].slice(1) + (lv === 0 ? ' — слабая степень' : lv === 2 ? ' — сильная степень' : '');
      $('.ip-text', panel).textContent = e.func + ' Противоположность: ' + opp.levels[1] + '.';
      scale.hidden = false;
      scale.innerHTML = '';
      e.levels.forEach(function (name, k) {
        var s = document.createElement('span');
        s.textContent = name;
        if (k === lv) s.className = 'on';
        s.style.setProperty('--c', e.color);
        scale.appendChild(s);
        if (k < 2) scale.appendChild(document.createTextNode(' → '));
      });
    }
    function markPicked() {
      $$('.petal', svg).forEach(function (g) { g.classList.toggle('picked', picked.indexOf(+g.getAttribute('data-i')) !== -1); });
    }
    function showMix() {
      var a = Math.min(picked[0], picked[1]), b = Math.max(picked[0], picked[1]);
      var d = DYADS[a + '-' + b];
      scale.hidden = true;
      $('.ip-tag', panel).textContent = '🎨 Смесь';
      if (d) {
        $('.ip-title', panel).textContent = EMO[a].ico + ' + ' + EMO[b].ico + ' = ' + d[0];
        $('.ip-text', panel).textContent = d[0] + ' — это ' + d[1] + ' Чувства редко бывают «чистыми» — часто мы чувствуем несколько сразу.';
      } else {
        $('.ip-title', panel).textContent = 'Попробуй соседние лепестки';
        $('.ip-text', panel).textContent = 'Плутчик смешивал эмоции, которые стоят рядом на круге. А те, что напротив друг друга (например, радость и грусть), — противоположности.';
      }
    }
    function onSeg(seg) {
      var i = +seg.parentNode.getAttribute('data-i'), lv = +seg.getAttribute('data-lv');
      if (!mixing) {
        picked = [i]; markPicked(); showEmotion(i, lv);
        return;
      }
      if (picked.length >= 2) picked = [];
      if (picked.indexOf(i) === -1) picked.push(i);
      markPicked();
      if (picked.length === 2) showMix();
      else {
        scale.hidden = true;
        $('.ip-tag', panel).textContent = '🎨 Смесь';
        $('.ip-title', panel).textContent = EMO[i].ico + ' ' + EMO[i].levels[1] + ' + …';
        $('.ip-text', panel).textContent = 'Теперь выбери соседний лепесток.';
      }
    }
    svg.addEventListener('click', function (e) {
      var seg = e.target.closest('.seg');
      if (seg) onSeg(seg);
    });
    svg.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('seg')) { e.preventDefault(); onSeg(e.target); }
    });
    mixBtn.addEventListener('click', function () {
      mixing = !mixing;
      picked = []; markPicked();
      mixBtn.setAttribute('aria-pressed', mixing);
      mixBtn.classList.toggle('active', mixing);
      mixBtn.textContent = mixing ? '✖ Выйти из смешивания' : '🎨 Смешать две эмоции';
      scale.hidden = true;
      $('.ip-tag', panel).textContent = mixing ? '🎨 Смесь' : 'Нажми на лепесток';
      $('.ip-title', panel).textContent = mixing ? 'Выбери два соседних лепестка' : 'Все эмоции нужны';
      $('.ip-text', panel).textContent = mixing ? 'Например, радость и доверие.' : 'Даже неприятные: страх защищает, злость охраняет границы, грусть помогает пережить потерю и позвать поддержку.';
    });
  }


  /* ---------- [7] ТРЕУГОЛЬНИК КПТ ---------------------------------- */
  var cbtBox = $('#cbt');
  if (cbtBox) {
    var SITS = [
      [ { th: 'Он(а) обиделся(ась). Я всем надоедаю.', fe: 'тревога, обида, ком в горле', be: 'пишу ещё пять сообщений или удаляю переписку', bad: true },
        { th: 'Наверное, занят(а) или сел телефон.', fe: 'немного жду, но спокойно', be: 'занимаюсь своими делами, спрошу позже', bad: false } ],
      [ { th: 'Я тупой(ая). У меня никогда ничего не получится.', fe: 'стыд, безнадёжность, тяжесть в теле', be: 'бросаю готовиться — «всё равно бесполезно»', bad: true },
        { th: 'Эту тему я понял(а) плохо. Можно разобрать ошибки.', fe: 'досада, но есть силы', be: 'спрашиваю учителя, что исправить', bad: false } ],
      [ { th: 'Они смеются надо мной. Со мной что-то не так.', fe: 'стыд, жар в лице, хочется исчезнуть', be: 'сажусь подальше и молчу весь день', bad: true },
        { th: 'Может, у них своя шутка — я не знаю, о чём речь.', fe: 'неловкость, которая быстро проходит', be: 'здороваюсь и иду на своё место', bad: false } ]
    ];
    var sit = 0;
    var thBtns = $$('.cbt-th', cbtBox), tri = $('.cbt-triangle', cbtBox);
    function setSit(i) {
      sit = i;
      $$('.cbt-sit', cbtBox).forEach(function (b) { b.classList.toggle('active', +b.getAttribute('data-sit') === i); });
      thBtns.forEach(function (b, k) { b.textContent = '💭 «' + SITS[i][k].th + '»'; b.classList.remove('active'); });
      $('.t-th', cbtBox).textContent = 'Выбери мысль выше';
      $('.t-fe', cbtBox).textContent = '…';
      $('.t-be', cbtBox).textContent = '…';
      tri.classList.remove('bad', 'good', 'on');
      $('.cbt-check', cbtBox).hidden = true;
    }
    thBtns.forEach(function (b, k) {
      b.addEventListener('click', function () {
        var d = SITS[sit][k];
        thBtns.forEach(function (x) { x.classList.toggle('active', x === b); });
        tri.classList.remove('bad', 'good', 'on');
        void tri.offsetWidth;
        tri.classList.add('on', d.bad ? 'bad' : 'good');
        $('.t-th', cbtBox).textContent = '«' + d.th + '»';
        $('.t-fe', cbtBox).textContent = d.fe;
        $('.t-be', cbtBox).textContent = d.be;
        $('.cbt-check', cbtBox).hidden = false;
      });
    });
    $$('.cbt-sit', cbtBox).forEach(function (b) {
      b.addEventListener('click', function () { setSit(+b.getAttribute('data-sit')); });
    });
    setSit(0);
  }


  /* ---------- [8] ИГРА «ЛОВУШКИ МЫШЛЕНИЯ» -------------------------- */
  var trapBox = $('#traps');
  if (trapBox) {
    var TRAPS = {
      catastro: ['Катастрофизация', 'ждать самого худшего исхода'],
      mind: ['Чтение мыслей', 'уверенность, что знаешь, что о тебе думают (и обязательно плохое)'],
      bw: ['Всё или ничего', 'видеть только крайности: идеально или провал'],
      overgen: ['Сверхобобщение', 'один случай превращается в «всегда» и «никогда»'],
      should: ['Долженствования', 'жёсткие правила «я обязан(а)», «мне нельзя»'],
      personal: ['Персонализация', 'брать на себя вину за то, что от тебя не зависит']
    };
    var QUESTIONS = [
      ['Если я завалю этот тест, меня никуда не возьмут и вся жизнь пойдёт под откос.', 'catastro', 'Один тест — это один тест. Что реально случится, если он пройдёт плохо? Что я смогу тогда сделать?'],
      ['Она точно думает, что я странный(ая).', 'mind', 'Я не умею читать мысли. Какие у меня есть факты, а какие — догадки?'],
      ['Если я не получу высший балл — значит, я неудачник(ца).', 'bw', 'Между «идеально» и «провалом» много всего. Хороший результат — тоже результат.'],
      ['Меня не позвали на день рождения. Меня никогда никуда не зовут.', 'overgen', '«Никогда» — это правда? Вспомни случаи, когда звали.'],
      ['Я должен(на) всегда быть сильным(ой) и не плакать.', 'should', 'Чувства не подчиняются правилам. Плакать нормально для любого человека.'],
      ['Родители поссорились — это из-за меня.', 'personal', 'Ссоры взрослых — их ответственность. Ты не отвечаешь за чужие решения.']
    ];
    var qi = 0, score = 0, answered = false;
    var optBox = $('.trap-options', trapBox), fb = $('.trap-feedback', trapBox), next = $('.trap-next', trapBox);
    $('.trap-total', trapBox).textContent = QUESTIONS.length;
    function showQ() {
      answered = false;
      var q = QUESTIONS[qi];
      $('.trap-num', trapBox).textContent = qi + 1;
      $('.trap-score', trapBox).textContent = score;
      $('.trap-thought', trapBox).textContent = '«' + q[0] + '»';
      // правильный ответ + три других, порядок зависит от номера вопроса
      var keys = Object.keys(TRAPS).filter(function (k) { return k !== q[1]; });
      var opts = [q[1], keys[(qi) % 5], keys[(qi + 2) % 5], keys[(qi + 4) % 5]];
      var shift = qi % 4;
      opts = opts.slice(shift).concat(opts.slice(0, shift));
      optBox.innerHTML = '';
      opts.forEach(function (k) {
        var b = document.createElement('button');
        b.className = 'trap-opt';
        b.textContent = TRAPS[k][0];
        b.setAttribute('data-k', k);
        optBox.appendChild(b);
      });
      fb.hidden = true;
      next.hidden = true;
    }
    optBox.addEventListener('click', function (e) {
      var b = e.target.closest('.trap-opt');
      if (!b || answered) return;
      answered = true;
      var q = QUESTIONS[qi], ok = b.getAttribute('data-k') === q[1];
      if (ok) score++;
      $$('.trap-opt', optBox).forEach(function (x) {
        x.disabled = true;
        if (x.getAttribute('data-k') === q[1]) x.classList.add('right');
        else if (x === b) x.classList.add('wrong');
      });
      fb.hidden = false;
      fb.className = 'trap-feedback ' + (ok ? 'ok' : 'no');
      fb.innerHTML = '';
      var h = document.createElement('b');
      h.textContent = (ok ? '✓ Да! ' : 'Почти. ') + TRAPS[q[1]][0] + ' — ' + TRAPS[q[1]][1] + '.';
      var p = document.createElement('p');
      p.textContent = '💬 Можно ответить себе: ' + q[2];
      fb.appendChild(h); fb.appendChild(p);
      $('.trap-score', trapBox).textContent = score;
      next.hidden = false;
      next.textContent = qi < QUESTIONS.length - 1 ? 'Дальше →' : 'Посмотреть итог';
    });
    next.addEventListener('click', function () {
      if (qi === -1) { qi = 0; score = 0; showQ(); return; }      // сыграть ещё раз
      if (qi < QUESTIONS.length - 1) { qi++; showQ(); return; }  // следующий вопрос
      // итог
      $('.trap-thought', trapBox).textContent = 'Угадано ' + score + ' из ' + QUESTIONS.length + ' ♡';
      optBox.innerHTML = '';
      fb.hidden = false;
      fb.className = 'trap-feedback ok';
      fb.textContent = 'Ловушки есть у всех — мозг так экономит силы. Главное — замечать их. Когда поймал(а) мысль, спроси: «Это факт или моя версия?»';
      next.textContent = 'Сыграть ещё раз';
      qi = -1;
    });
    showQ();
  }


  /* ---------- [9] ЛОВУШКА ИЗБЕГАНИЯ -------------------------------- */
  var avBox = $('#avoidance');
  if (avBox) {
    var AVOID = [70, 74, 78, 81, 84, 86, 88];    // тревога, если каждый раз избегать
    var FACE = [72, 64, 55, 47, 40, 33, 28];     // тревога, если идти маленькими шагами
    var nA = 0, nF = 0;
    var chartSvg = $('.avoid-chart', avBox), avText = $('.avoid-text', avBox);
    var loopSteps = $$('.loop-step', avBox);
    function pts(arr, n) {
      var out = [];
      for (var i = 0; i < n; i++) out.push((40 + i * 48) + ',' + (190 - arr[i] * 1.6));
      return out.join(' ');
    }
    function dots(cls, arr, n) {
      $$('.' + cls, chartSvg).forEach(function (c) { c.remove(); });
      for (var i = 0; i < n; i++) {
        var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('cx', 40 + i * 48); c.setAttribute('cy', 190 - arr[i] * 1.6);
        c.setAttribute('r', 5); c.setAttribute('class', cls);
        chartSvg.appendChild(c);
      }
    }
    function renderAv() {
      $('.line-avoid', avBox).setAttribute('points', pts(AVOID, nA));
      $('.line-face', avBox).setAttribute('points', pts(FACE, nF));
      dots('dot-avoid', AVOID, nA);
      dots('dot-face', FACE, nF);
    }
    function lightLoop() {
      loopSteps.forEach(function (s, i) {
        setTimeout(function () {
          loopSteps.forEach(function (x, j) { x.classList.toggle('lit', j === i); });
        }, reduceMotion ? 0 : i * 450);
      });
    }
    $('.avoid-btn', avBox).addEventListener('click', function () {
      if (nA < AVOID.length) nA++;
      renderAv(); lightLoop();
      avText.textContent = nA < AVOID.length
        ? 'Сразу стало легче — но мозг сделал вывод: «это и правда опасно». В следующий раз страшнее, а то, чего хочется избегать, растёт.'
        : 'Тревога почти не снижается, а мир становится меньше: избегать приходится всё больше.';
    });
    $('.face-btn', avBox).addEventListener('click', function () {
      if (nF < FACE.length) nF++;
      renderAv();
      loopSteps.forEach(function (x) { x.classList.remove('lit'); });
      avText.textContent = nF < FACE.length
        ? 'Сначала тревожно, но ничего ужасного не случилось — и мозг это запоминает. С каждым шагом тревога ниже.'
        : 'Тревога снизилась в разы. В КПТ это называют экспозицией — постепенной встречей со страхом маленькими шагами.';
    });
    $('.avoid-reset', avBox).addEventListener('click', function () {
      nA = 0; nF = 0; renderAv();
      loopSteps.forEach(function (x) { x.classList.remove('lit'); });
      avText.textContent = 'Например, страшно отвечать у доски. Нажимай кнопки — каждая точка на графике это одна попытка.';
    });
    renderAv();
  }

  /* ---------- [10] ДОЛИ МОЗГА -------------------------------------- */
  var lobesBox = $('#lobes');
  if (lobesBox) {
    var LOBES = {
      frontal: ['лобная доля', 'Лобная доля — «директор»',
        'Планирование, решения, самоконтроль и внимание. Здесь же моторная кора, которая управляет движениями, и центр речи (зона Брока).',
        'Её передняя часть — префронтальная кора — созревает одной из последних: мозг заканчивает развиваться примерно к 25 годам. Поэтому подросткам бывает труднее притормозить импульс, особенно на эмоциях. Это не «характер», а этап развития.'],
      parietal: ['теменная доля', 'Теменная доля — «карта тела»',
        'Обрабатывает прикосновения, боль и температуру, помогает понимать, где находится тело в пространстве, и участвует в счёте.',
        'Когда тревожно, внимание к сигналам тела усиливается: обычное сердцебиение может казаться «слишком громким».'],
      occipital: ['затылочная доля', 'Затылочная доля — «зрение»',
        'Главный центр обработки того, что мы видим: цвет, форма, движение.',
        'Глаза только ловят свет — а «видит» картинку именно мозг.'],
      temporal: ['височная доля', 'Височная доля — «слух и память»',
        'Слух, понимание речи (зона Вернике), узнавание лиц. В её глубине лежат гиппокамп (память) и миндалевидное тело (эмоции, «датчик опасности»).',
        'Поэтому запах или песня могут резко вернуть воспоминание вместе с чувством: память и эмоции находятся по соседству.'],
      cerebellum: ['мозжечок', 'Мозжечок — «настройщик движений»',
        'Координация, равновесие и точность движений. Помогает учиться навыкам: езде на велосипеде, игре на пианино, почерку.',
        'Учёные находят, что мозжечок участвует и в эмоциях и внимании — его роль шире, чем считали раньше.'],
      stem: ['ствол мозга', 'Ствол мозга — «автопилот»',
        'Дыхание, сердцебиение, сон и бодрствование. Соединяет головной мозг со спинным.',
        'Работает без нашего участия — даже когда мы спим. Медленное дыхание — один из немногих способов «договориться» с этим автопилотом.']
    };
    var lsvg = $('.lobes-svg', lobesBox), lpanel = $('.lobe-panel', lobesBox), lfeel = $('.lobe-feel', lobesBox);
    function pickLobe(el) {
      var d = LOBES[el.getAttribute('data-lobe')];
      $$('.lobe', lsvg).forEach(function (x) { x.classList.toggle('active', x === el); });
      lsvg.classList.add('picked');
      $('.ip-tag', lpanel).textContent = d[0];
      $('.ip-title', lpanel).textContent = d[1];
      $('.ip-text', lpanel).textContent = d[2];
      lfeel.hidden = false;
      lfeel.textContent = '💡 ' + d[3];
    }
    $$('.lobe', lsvg).forEach(function (el) {
      el.addEventListener('click', function () { pickLobe(el); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickLobe(el); }
      });
    });
  }


  /* ---------- [11] НЕЙРОН И СИНАПС --------------------------------- */
  var synBox = $('#synapse');
  if (synBox) {
    var NT = {
      serotonin: ['#8B6CE0', 'Серотонин', 'Влияет на настроение, сон, аппетит и ощущение спокойствия. На серотонин действуют многие лекарства в психиатрии. Его часто называют «гормоном счастья», но это упрощение: учёные спорят, а большой обзор 2022 года не нашёл доказательств, что депрессия вызвана просто «нехваткой серотонина».'],
      dopamine: ['#E9982F', 'Дофамин', 'Мотивация, обучение и ожидание награды — то самое «хочу ещё». Ещё он нужен для управления движениями. Дофамин отвечает скорее за желание, чем за само удовольствие.'],
      gaba: ['#2FA98A', 'ГАМК', 'Главный «тормоз» мозга: снижает активность нейронов и помогает успокоиться. На ГАМК действуют некоторые лекарства от тревоги.'],
      glutamate: ['#E2505B', 'Глутамат', 'Главный «газ» мозга: возбуждает нейроны. Нужен для обучения и памяти — именно с ним связана нейропластичность.'],
      noradrenaline: ['#4A80D4', 'Норадреналин', 'Бодрость, внимание, сон и реакция на стресс. Помогает мозгу включить режим «бей или беги».']
    };
    var REUP = {   // [подпись, сколько молекулы держатся в рецепторе (мс), пояснение]
      1: ['быстрый', 450, 'Насосы быстро забирают молекулы обратно — сигнал короткий и слабый.'],
      2: ['обычный', 1100, 'Молекулы немного «посидели» в рецепторах и вернулись в насосы — обычный сигнал.'],
      3: ['медленный', 2400, 'Насосы работают медленнее, молекулы дольше остаются в щели — сигнал длиннее и сильнее. Так устроены, например, антидепрессанты СИОЗС: они замедляют обратный захват серотонина. Лекарства назначает только врач.']
    };
    var NS2 = 'http://www.w3.org/2000/svg';
    var ssvg = $('.synapse-svg', synBox), molG = $('.mols', ssvg), recG = $('.receptors', ssvg);
var RECX = [170, 210, 250, 290, 330];
    RECX.forEach(function (x) {
      var p = document.createElementNS(NS2, 'path');
p.setAttribute('d', 'M' + (x - 12) + ',259 l0,-13 l6,0 l0,7 l12,0 l0,-7 l6,0 l0,13 z');      p.setAttribute('class', 'receptor');
      recG.appendChild(p);
    });
    var recEls = $$('.receptor', ssvg);
var VES = [[190, 118], [250, 100], [310, 120], [220, 166], [284, 170]];
var PUMPS = [[150, 202], [350, 202]];
    var mols = [];
    for (var m = 0; m < 10; m++) {
      var c = document.createElementNS(NS2, 'circle');
      c.setAttribute('r', 5);
      c.setAttribute('class', 'mol');
      c.style.opacity = 0;
      molG.appendChild(c);
      mols.push(c);
    }
    var ntKey = 'serotonin', busy2 = false;
    var apDot = $('.ap', synBox), myelinG = $('.myelin', synBox), terms = $('.terminals', synBox);
    var meter = $('.syn-meter', synBox), meterVal = $('.syn-val', synBox), synText = $('.syn-text', synBox);
    var reupRange = $('.reuptake', synBox), myelinChk = $('.myelin-toggle', synBox);

    function setNT(k) {
      ntKey = k;
      var d = NT[k];
      synBox.style.setProperty('--nt', d[0]);
      $$('.nt-picks .plast-pick', synBox).forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-nt') === k); });
      $('.nt-panel .ip-title', synBox).textContent = d[1];
      $('.nt-panel .ip-text', synBox).textContent = d[2];
    }
    $$('.nt-picks .plast-pick', synBox).forEach(function (b) {
      b.addEventListener('click', function () { setNT(b.getAttribute('data-nt')); });
    });
    setNT('serotonin');

    reupRange.addEventListener('input', function () { $('.reup-val', synBox).textContent = REUP[reupRange.value][0]; });
    myelinChk.addEventListener('change', function () { myelinG.classList.toggle('off', !myelinChk.checked); });

    function lerp(a, b, k) { return a + (b - a) * k; }
    function ease(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }

    // Шаг 1: импульс бежит по аксону (с миелином — прыжками между перехватами)
    function runAP(done) {
      apDot.classList.add('on');
      var withMyelin = myelinChk.checked;
var stops = withMyelin ? [156, 232, 294, 356, 418, 452] : [156, 452];
      var legMs = withMyelin ? 140 : 1900;
      var i = 0;
      function leg() {
        if (i >= stops.length - 1) {
          apDot.classList.remove('on');
          terms.classList.add('flash');
          setTimeout(function () { terms.classList.remove('flash'); }, 400);
          done();
          return;
        }
        var from = stops[i], to = stops[i + 1];
        tween(from, to, reduceMotion ? 0 : legMs, function (x) { apDot.setAttribute('cx', x); }, function () { i++; leg(); });
      }
      leg();
    }

    // Шаг 2: нейромедиатор перелетает щель, держится в рецепторе, уходит в насос
    function runSynapse(done) {
      var dwell = REUP[reupRange.value][1];
      var plan = mols.map(function (c, i) {
        var v = VES[i % VES.length], r = i % RECX.length;
        var t0 = i * 35, t1 = t0 + 520, t2 = t1 + dwell + Math.random() * 300, t3 = t2 + 650;
var pump = RECX[r] < 250 ? PUMPS[0] : PUMPS[1];
        return { c: c, r: r, sx: v[0], sy: v[1], tx: RECX[r] + (i < 5 ? -3 : 3), ty: 250, px: pump[0], py: pump[1], t0: t0, t1: t1, t2: t2, t3: t3 };
      });
      var end = Math.max.apply(null, plan.map(function (p) { return p.t3; }));
      var area = 0, last = 0;
      $('.vesicles', synBox).classList.add('fuse');
      setTimeout(function () { $('.vesicles', synBox).classList.remove('fuse'); }, 500);
      var start = null;
      function frame(now) {
        if (!start) start = now;
        var t = now - start, bound = [0, 0, 0, 0, 0];
        plan.forEach(function (p) {
          var x, y, o = 1;
          if (t < p.t0) { o = 0; x = p.sx; y = p.sy; }
          else if (t < p.t1) { var k = ease((t - p.t0) / (p.t1 - p.t0)); x = lerp(p.sx, p.tx, k) + Math.sin(t / 60 + p.r) * 3; y = lerp(p.sy, p.ty, k); }
          else if (t < p.t2) { x = p.tx; y = p.ty; bound[p.r]++; }
          else if (t < p.t3) { var k2 = ease((t - p.t2) / (p.t3 - p.t2)); x = lerp(p.tx, p.px, k2); y = lerp(p.ty, p.py, k2); }
          else { o = 0; x = p.px; y = p.py; }
          p.c.setAttribute('cx', x.toFixed(1));
          p.c.setAttribute('cy', y.toFixed(1));
          p.c.style.opacity = o;
        });
        var nBound = bound.reduce(function (a, b) { return a + b; }, 0);
        recEls.forEach(function (el, i) { el.classList.toggle('on', bound[i] > 0); });
        var pct = Math.round(nBound / mols.length * 100);
        meter.style.width = pct + '%';
        meterVal.textContent = pct + '%';
        area += nBound * (t - last); last = t;
        if (t < end) requestAnimationFrame(frame);
        else done(area);
      }
      requestAnimationFrame(frame);
    }

    $('.syn-fire', synBox).addEventListener('click', function () {
      if (busy2) return;
      busy2 = true;
      var btn = this;
      btn.disabled = true;
      synText.textContent = myelinChk.checked
        ? 'Импульс прыгает между промежутками в миелине — так он летит очень быстро (до ~150 м/с).'
        : 'Без миелина импульс ползёт по всей длине аксона — гораздо медленнее.';
      runAP(function () {
        synText.textContent = 'Импульс дошёл до окончания: пузырьки выпускают ' + NT[ntKey][1].toLowerCase() + ' в щель…';
        runSynapse(function (area) {
          var strength = Math.min(100, Math.round(area / 270));
          synText.textContent = REUP[reupRange.value][2] + ' Итоговая сила сигнала: ' + strength + ' из 100.';
          meter.style.width = '0%';
          meterVal.textContent = '0%';
          busy2 = false;
          btn.disabled = false;
        });
      });
    });
  }


  /* ---------- [12] РАВНОВЕСИЕ (ГОМЕОСТАЗ) -------------------------- */
  var hBox = $('#homeostasis');
  if (hBox) {
    var MODES = {
      temp: {
        base: 36.6, lo: 34.6, hi: 39.6, band: 0.5, unit: '°C', digits: 1, k: 0.55,
        buttons: [['☀️ Жара, +30°', 1.5], ['❄️ Мороз, −25°', -1.5], ['🏃 Пробежка', 1.1], ['💦 Холодный душ', -0.9]],
        steps: [['Изменение', 'температура тела сдвинулась'], ['Датчики', 'терморецепторы в коже и мозге'],
                ['Центр управления', 'гипоталамус сравнивает с ~36,6°'], ['Ответ тела', 'пот или дрожь возвращают норму']],
        effectors: [['💧 Пот', 'up'], ['🔴 Сосуды кожи расширяются', 'up'], ['🥶 Дрожь мышц', 'down'], ['⚪ Сосуды кожи сужаются', 'down'], ['🐔 Мурашки', 'down']],
        text: {
          norm: 'Температура в норме. Гипоталамус работает как термостат: держит около 36,6°.',
          up: 'Жарко: гипоталамус включает охлаждение — пот испаряется и уносит тепло, сосуды кожи расширяются (поэтому краснеем).',
          down: 'Холодно: тело экономит и вырабатывает тепло — сосуды кожи сужаются, мышцы дрожат, появляются мурашки.',
          nofb: 'Без обратной связи температура не возвращается сама. У живого человека так долго быть не может: перегрев и переохлаждение опасны.'
        }
      },
      cort: {
        base: 20, lo: 0, hi: 100, band: 10, unit: 'усл. ед.', digits: 0, k: 0.32,
        buttons: [['📚 Завтра контрольная', 35], ['🗣 Ссора с другом', 45], ['🎤 Выступление', 30], ['🌬 Медленное дыхание', -25]],
        steps: [['Стресс', 'мозг заметил угрозу'], ['Гипоталамус', 'выделяет гормон КРГ'],
                ['Гипофиз', 'выделяет гормон АКТГ'], ['Надпочечники', 'выделяют кортизол, а кортизол тормозит шаги 2 и 3']],
        effectors: [['⚡ Больше энергии (сахар в крови)', 'up'], ['🎯 Внимание обостряется', 'up'], ['🍽 Пищеварение на паузе', 'up'], ['🌙 Сон хуже, если долго', 'chronic']],
        text: {
          norm: 'Кортизол в обычном диапазоне. Утром его больше, вечером меньше — это нормальный ритм.',
          up: 'Кортизол поднялся — тело мобилизуется. Когда стресс заканчивается, кортизол сам тормозит свою выработку, и уровень возвращается к норме.',
          down: 'Уровень ниже обычного.',
          nofb: 'Без «тормоза» кортизол долго остаётся высоким.',
          chronic: 'Когда стресс длится неделями, кортизол не успевает вернуться к норме. Это изматывает: хуже сон, настроение и иммунитет. Хронический стресс — серьёзный повод попросить о поддержке.'
        }
      }
    };
    var mode = 'temp', cfg = MODES.temp, v = cfg.base, load = 0, hist = [], stepIdx = 0, stepTimer = 0;
    var hLine = $('.h-line', hBox), hSet = $('.h-set', hBox), hBand = $('.h-band', hBox);
    var fbChk = $('.fb-toggle', hBox), chrChk = $('.chronic-cort', hBox);

    function yOf(val) { return 165 - (val - cfg.lo) / (cfg.hi - cfg.lo) * 160; }
    function buildMode(k) {
      mode = k; cfg = MODES[k]; v = cfg.base; load = 0; hist = [];
      $$('.homeo-tabs .plast-pick', hBox).forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-mode') === k); });
      var btns = $('.homeo-btns', hBox);
      btns.innerHTML = '';
      cfg.buttons.forEach(function (b) {
        var el = document.createElement('button');
        el.className = 'scene';
        el.textContent = b[0];
        el.addEventListener('click', function () { load += b[1]; });
        btns.appendChild(el);
      });
      var loop = $('.fb-loop', hBox);
      loop.innerHTML = '';
      cfg.steps.forEach(function (s) {
        var d = document.createElement('div');
        d.className = 'fb-step';
        var b = document.createElement('b'); b.textContent = s[0];
        d.appendChild(b); d.appendChild(document.createTextNode(s[1]));
        loop.appendChild(d);
      });
      var eff = $('.effectors', hBox);
      eff.innerHTML = '';
      cfg.effectors.forEach(function (e) {
        var s = document.createElement('span');
        s.className = 'eff' + (e[1] === 'down' ? ' cold' : '');
        s.setAttribute('data-dir', e[1]);
        s.textContent = e[0];
        eff.appendChild(s);
      });
      $('.chronic-wrap', hBox).hidden = k !== 'cort';
      chrChk.checked = false;
      $('.hr-unit', hBox).textContent = cfg.unit;
      hSet.setAttribute('y1', yOf(cfg.base)); hSet.setAttribute('y2', yOf(cfg.base));
      hBand.setAttribute('y', yOf(cfg.base + cfg.band));
      hBand.setAttribute('height', yOf(cfg.base - cfg.band) - yOf(cfg.base + cfg.band));
    }
    $$('.homeo-tabs .plast-pick', hBox).forEach(function (b) {
      b.addEventListener('click', function () { buildMode(b.getAttribute('data-mode')); });
    });
    buildMode('temp');

    var DT = 0.1;   // шаг модели — 0,1 секунды
    function tickHomeo() {
      var chronic = mode === 'cort' && chrChk.checked;
      if (chronic) load = Math.max(load, 8);             // стрессор не уходит
      var k = fbChk.checked ? cfg.k * (chronic ? 0.5 : 1) : 0;
      v += (load * 0.9 - k * (v - cfg.base)) * DT;
      load *= chronic ? 1 : Math.pow(0.35, DT);           // внешний толчок со временем проходит
      if (Math.abs(load) < 0.01) load = 0;
      v = clamp(v, cfg.lo, cfg.hi);
      hist.push(v);
      if (hist.length > 90) hist.shift();

      hLine.setAttribute('points', hist.map(function (val, i) { return (i * 4).toFixed(0) + ',' + yOf(val).toFixed(1); }).join(' '));
      $('.hr-big', hBox).textContent = v.toFixed(cfg.digits);
      var dev = v - cfg.base, dir = dev > cfg.band ? 'up' : dev < -cfg.band ? 'down' : 'norm';
      var st = $('.hr-state', hBox);
      st.textContent = dir === 'up' ? 'выше нормы' : dir === 'down' ? 'ниже нормы' : 'норма';
      st.className = 'hr-state' + (dir === 'norm' ? '' : ' ' + dir);

      // Эффекторы включаются, только если обратная связь работает
      var small = cfg.band * 0.3;
      $$('.eff', hBox).forEach(function (e) {
        var d = e.getAttribute('data-dir');
        var on = fbChk.checked && ((d === 'up' && dev > small) || (d === 'down' && dev < -small) || (d === 'chronic' && chronic));
        e.classList.toggle('on', on);
      });
      // Подсветка шагов петли, пока показатель не в норме
      stepTimer += DT;
      var active = Math.abs(dev) > small && fbChk.checked;
      if (stepTimer > 0.45) { stepTimer = 0; stepIdx = (stepIdx + 1) % 4; }
      $$('.fb-step', hBox).forEach(function (s, i) { s.classList.toggle('lit', active && i === stepIdx); });

      var t = cfg.text;
      $('.homeo-text', hBox).textContent = chronic ? t.chronic
        : !fbChk.checked && dir !== 'norm' ? t.nofb
        : t[dir];
    }
    setInterval(tickHomeo, 100);
  }

  /* ---------- [13] МОЗГ В РАЗРЕЗЕ ---------------------------------- */
  var bxBox = $('#brain');
  if (bxBox && $('.bx-svg', bxBox)) {
    // [название, где находится, что делает, связь с чувствами, цвет для кнопки]
    var BX = {
      frontal: ['Лобная доля', 'спереди, за лбом — самая большая доля', 'Планирование, решения, самоконтроль, внимание, речь и произвольные движения. Её передняя часть — префронтальная кора — «директор» мозга.', 'Префронтальная кора созревает одной из последних — примерно к 25 годам. Поэтому подросткам труднее притормозить эмоции: это этап развития, а не «плохой характер».', '#F6B3B4'],
      parietal: ['Теменная доля', 'сверху, за лобной долей', 'Прикосновения, боль, температура, ощущение тела в пространстве, счёт.', 'Когда тревожно, внимание к телу усиливается — обычное сердцебиение может казаться «слишком громким».', '#D7C4E8'],
      occipital: ['Затылочная доля', 'сзади, над мозжечком', 'Зрение: цвет, форма, движение, узнавание того, что видим.', 'Глаза только ловят свет — картинку «собирает» именно мозг.', '#CFDDA4'],
      temporal: ['Височная доля', 'снизу сбоку, на уровне висков (на разрезе видна её внутренняя часть)', 'Слух, понимание речи, память, узнавание лиц. В её глубине — гиппокамп и миндалевидное тело.', 'Поэтому песня или запах могут вернуть воспоминание вместе с чувством.', '#F7C9A0'],
      cingulate: ['Поясная извилина', 'дугой над мозолистым телом — часть лимбической системы', 'Помогает замечать ошибки и конфликты, переключать внимание и связывать эмоции с решениями. Участвует в ощущении боли — и физической, и душевной.', 'Её активность связывают с тревогой и «застреванием» на мыслях. Исследования показывают, что социальное отвержение и физическая боль частично задействуют похожие зоны.', '#F4C07A'],
      callosum: ['Мозолистое тело', 'широкий «мост» в центре, между полушариями', 'Пучок из сотен миллионов нервных волокон: соединяет левое и правое полушария, чтобы они работали как одно целое.', 'В подростковом возрасте связи в мозге становятся быстрее и прочнее — в том числе здесь.', '#FBE3E6'],
      basal: ['Базальные ганглии', 'глубоко внутри, рядом с таламусом', 'Запуск и плавность движений, привычки и автоматические действия, выбор между вариантами.', 'Связаны с формированием привычек — и полезных, и вредных. Их работу изучают при ОКР и СДВГ.', '#E58FA0'],
      accumbens: ['Прилежащее ядро', 'внизу спереди, у основания лобной доли', 'Часть «системы вознаграждения»: реагирует на дофамин и создаёт желание «ещё».', 'Отсюда тяга к лайкам, сладкому, играм. У подростков эта система особенно чувствительна.', '#7B5A86'],
      thalamus: ['Таламус', 'в самом центре мозга, под мозолистым телом', '«Диспетчер»: почти все сигналы от органов чувств (кроме запаха) проходят через него к коре. Участвует во сне и внимании.', 'Помогает мозгу решать, на что обратить внимание, а что отфильтровать.', '#F08C9E'],
      hypothalamus: ['Гипоталамус', 'под таламусом, размером с миндальный орех', 'Главный «регулятор» тела: температура, голод, жажда, сон, гормоны. Управляет гипофизом.', 'Запускает стресс-реакцию: через гипофиз даёт команду надпочечникам выделить кортизол.', '#6FB58E'],
      pituitary: ['Гипофиз', 'маленькая «горошина» на ножке под гипоталамусом', '«Главная железа»: выпускает гормоны, которые управляют ростом, щитовидной железой, надпочечниками и половым созреванием.', 'В стрессе выделяет гормон АКТГ, который заставляет надпочечники вырабатывать кортизол.', '#F2A766'],
      pineal: ['Эпифиз (шишковидная железа)', 'сзади, над стволом мозга', 'Вырабатывает мелатонин — гормон, который подсказывает телу, что пора спать.', 'У подростков мелатонин выделяется позже вечером — поэтому так трудно рано ложиться и рано вставать. Яркий экран перед сном его ещё сильнее сдвигает.', '#F7E2E4'],
      amygdala: ['Миндалевидное тело', 'глубоко в височной доле, размером с миндаль', '«Датчик опасности»: быстро оценивает, есть ли угроза, и запускает страх и стресс-реакцию. Помогает запоминать эмоциональные события.', 'При тревоге оно срабатывает чаще и сильнее. Хорошая новость: дыхание, сон и поддержка помогают его «успокоить».', '#E2505B'],
      hippocampus: ['Гиппокамп', 'внутри височной доли, похож на морского конька', 'Создаёт новые воспоминания и помогает ориентироваться в пространстве. Один из немногих отделов, где новые нейроны появляются и у взрослых.', 'Долгий стресс и недосып мешают его работе — поэтому в тяжёлые периоды хуже запоминается учёба.', '#C9637A'],
      stem: ['Ствол мозга', 'внизу, соединяет мозг со спинным мозгом', '«Автопилот»: дыхание, сердцебиение, давление, сон и бодрствование, глотание.', 'Работает без нашего участия. Медленное дыхание — один из немногих способов на него повлиять.', '#F6C6CC'],
      cerebellum: ['Мозжечок', 'сзади внизу, под затылочной долей', 'Координация, равновесие, точность движений, обучение навыкам. Внутри — узор, похожий на дерево.', 'Учёные выяснили, что он участвует и во внимании и эмоциях — его роль шире, чем думали.', '#F0A9A6'],
      cord: ['Спинной мозг', 'продолжение ствола, идёт внутри позвоночника', 'Передаёт сигналы между мозгом и телом. Отвечает за быстрые рефлексы — например, отдёрнуть руку от горячего.', 'Рефлекс срабатывает ещё до того, как боль осознаётся головным мозгом.', '#F6C6CC']
    };
    var bxSvg = $('.bx-svg', bxBox), bxPanel = $('.bx-panel', bxBox);
    var chipsBox = $('.bx-chips', bxBox);
    Object.keys(BX).forEach(function (k) {
      var b = document.createElement('button');
      b.className = 'bx-chip';
      b.setAttribute('data-part', k);
      var dot = document.createElement('i');
      dot.style.setProperty('--c', BX[k][4]);
      b.appendChild(dot);
      b.appendChild(document.createTextNode(BX[k][0]));
      chipsBox.appendChild(b);
    });
    // части рисунка можно выбрать и с клавиатуры
    $$('.bx-part', bxSvg).forEach(function (el) {
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', BX[el.getAttribute('data-part')][0]);
    });

    function pickPart(k) {
      var d = BX[k];
      if (!d) return;
      bxSvg.classList.add('picked');
      $$('[data-part]', bxBox).forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-part') === k); });
      $('.ip-tag', bxPanel).textContent = 'часть мозга';
      $('.ip-title', bxPanel).textContent = d[0];
      $('.ip-text', bxPanel).textContent = d[2];
      var where = $('.bx-where', bxPanel);
      where.hidden = false;
      where.innerHTML = '';
      var b = document.createElement('b'); b.textContent = '📍 Где: ';
      where.appendChild(b); where.appendChild(document.createTextNode(d[1]));
      var feel = $('.bx-feel', bxPanel);
      feel.hidden = false;
      feel.textContent = '💡 ' + d[3];
    }
    bxBox.addEventListener('click', function (e) {
      var el = e.target.closest('[data-part]');
      if (el && bxBox.contains(el)) pickPart(el.getAttribute('data-part'));
    });
    bxSvg.addEventListener('keydown', function (e) {
      var el = e.target.closest('.bx-part');
      if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickPart(el.getAttribute('data-part')); }
    });

    var stressBtn = $('.bx-stress', bxBox);
    stressBtn.addEventListener('click', function () {
      var on = !bxSvg.classList.contains('stress');
      bxSvg.classList.toggle('stress', on);
      bxSvg.classList.remove('picked');
      $$('[data-part]', bxBox).forEach(function (el) { el.classList.remove('active'); });
      stressBtn.classList.toggle('active', on);
      stressBtn.setAttribute('aria-pressed', on);
      stressBtn.textContent = on ? '🌿 Вернуть спокойствие' : '😰 Мозг в стрессе';
      $('.bx-stress-text', bxBox).hidden = !on;
    });
  }

})();

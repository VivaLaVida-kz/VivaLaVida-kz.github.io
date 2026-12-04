/* =====================================================================
   diary.js — личный дневник состояния (вход и хранение через Firebase)
   Подключается только на diary.html.
   ---------------------------------------------------------------------
   [1] Настройки и помощники      [2] Вход, регистрация, выход
   [3] Отметка за сегодня          [4] Неделя и сравнение с прошлой
   [5] Поделиться с близким        [6] «Я поддерживаю» — чужие недели
   [7] Удалить все записи
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- [1] НАСТРОЙКИ И ПОМОЩНИКИ ----------------------------- */
  // Данные проекта Firebase (публичные — их можно хранить в коде сайта)
  var firebaseConfig = {
    apiKey: "AIzaSyDdBaYYRkJLHFMpZHghPzjhs7HNXkdHsfM",
    authDomain: "vivalavida-48ac3.firebaseapp.com",
    projectId: "vivalavida-48ac3",
    storageBucket: "vivalavida-48ac3.firebasestorage.app",
    messagingSenderId: "326370972039",
    appId: "1:326370972039:web:ff0a669b67085fddef8322"
  };

  firebase.initializeApp(firebaseConfig);
  var fbAuth = firebase.auth();
  var db = firebase.firestore();

  var $ = function (s) { return document.querySelector(s); };
  var EMOJI = { 1: '😣', 2: '😔', 3: '😐', 4: '🙂', 5: '😊' };
  var me = null;          // вошедший человек
  var mood = 0;

  // Дата в формате ГГГГ-ММ-ДД по местному времени. offset = сколько дней назад
  function day(offset) {
    var d = new Date();
    d.setDate(d.getDate() - (offset || 0));
    return d.toLocaleDateString('sv-SE');
  }
  // Где что лежит в базе:
  //   users/{id}/checkins  — личные записи (видит только сам человек)
  //   users/{id}/shared    — только оценка настроения (видят ещё и близкие)
  //   users/{id}/viewers   — кто может смотреть мою неделю
  //   users/{id}/following — чьи недели смотрю я
  //   invites/{код}        — одноразовые коды-приглашения
  function userCol(uid, name) { return db.collection('users').doc(uid).collection(name); }

  function niceError(e) {
    var map = {
      'auth/email-already-in-use': 'эта почта уже зарегистрирована — нажми «Войти».',
      'auth/invalid-email': 'почта написана с ошибкой.',
      'auth/weak-password': 'пароль слишком простой (минимум 6 символов).',
      'auth/invalid-credential': 'неверная почта или пароль.',
      'auth/wrong-password': 'неверный пароль.',
      'auth/user-not-found': 'такого аккаунта нет — нажми «Создать аккаунт».',
      'auth/network-request-failed': 'нет связи с сервером, проверь интернет.',
      'auth/too-many-requests': 'слишком много попыток, подожди пару минут.',
      'permission-denied': 'нет доступа.'
    };
    return map[e.code] || e.message;
  }

  // Рисует столбики за последние 7 дней в контейнер box
  function drawWeek(box, byDay) {
    box.innerHTML = '';
    for (var i = 6; i >= 0; i--) {
      var r = byDay[day(i)];
      var col = document.createElement('div');
      col.className = 'wk-day';
      var emo = document.createElement('span');
      emo.className = 'wk-emo';
      emo.textContent = r ? EMOJI[r.mood] : '·';
      var bar = document.createElement('span');
      bar.className = 'wk-bar' + (r ? '' : ' empty');
      bar.style.height = r ? (r.mood * 20) + '%' : '';
      var label = document.createElement('span');
      label.textContent = i === 0 ? 'сегодня'
        : new Date(day(i) + 'T12:00').toLocaleDateString('ru-RU', { weekday: 'short' });
      col.appendChild(emo); col.appendChild(bar); col.appendChild(label);
      box.appendChild(col);
    }
  }
  function hardDays(byDay) {
    var n = 0;
    for (var j = 0; j <= 6; j++) { var y = byDay[day(j)]; if (y && y.mood <= 2) n++; }
    return n;
  }


  /* ---------- [2] ВХОД, РЕГИСТРАЦИЯ, ВЫХОД ------------------------- */
  async function auth(isNew) {
    var email = $('#auth-email').value.trim();
    var pass = $('#auth-pass').value;
    var msg = $('#auth-msg');
    if (!email || pass.length < 6) { msg.textContent = 'Введи почту и пароль (минимум 6 символов).'; return; }
    msg.textContent = 'Секунду…';
    try {
      if (isNew) await fbAuth.createUserWithEmailAndPassword(email, pass);
      else await fbAuth.signInWithEmailAndPassword(email, pass);
      msg.textContent = '';
    } catch (e) {
      msg.textContent = 'Не получилось: ' + niceError(e);
    }
  }
  $('#btn-login').addEventListener('click', function () { auth(false); });
  $('#btn-signup').addEventListener('click', function () { auth(true); });
  $('#btn-logout').addEventListener('click', function () { fbAuth.signOut(); });

  // При входе, выходе и смене аккаунта — очищаем всё, что осталось от прошлого человека
  function resetScreen() {
    mood = 0;
    document.querySelectorAll('.d-mood').forEach(function (b) { b.classList.remove('selected'); });
    $('#d-energy').value = 3;
    $('#d-sleep').value = 3;
    $('#d-note').value = '';
    $('#save-msg').textContent = '';
    $('#week-chart').innerHTML = '';
    $('#week-text').textContent = '';
    $('#d-alert').hidden = true;
    $('#viewer-list').innerHTML = '';
    $('#following-list').innerHTML = '';
    $('#invite-box').hidden = true;
    $('#follow-msg').textContent = '';
    $('#follow-code').value = '';
    $('#auth-pass').value = '';
  }

  fbAuth.onAuthStateChanged(function (user) {
    me = user;
    resetScreen();
    $('#auth').hidden = !!user;
    $('#diary-app').hidden = !user;
    if (user) {
      $('#user-email').textContent = user.email;
      loadWeek();
      loadViewers();
      loadFollowing();
    }
  });


  /* ---------- [3] ОТМЕТКА ЗА СЕГОДНЯ ------------------------------- */
  function pickMood(v) {
    mood = v;
    document.querySelectorAll('.d-mood').forEach(function (b) {
      b.classList.toggle('selected', +b.getAttribute('data-v') === v);
    });
  }
  document.querySelectorAll('.d-mood').forEach(function (b) {
    b.addEventListener('click', function () { pickMood(+b.getAttribute('data-v')); });
  });

  $('#btn-save').addEventListener('click', async function () {
    var msg = $('#save-msg');
    if (!mood) { msg.textContent = 'Сначала выбери настроение 🙂'; return; }
    msg.textContent = 'Сохраняю…';
    try {
      var batch = db.batch();
      // Полная запись — только для тебя
      batch.set(userCol(me.uid, 'checkins').doc(day(0)), {
        day: day(0),
        mood: mood,
        energy: +$('#d-energy').value,
        sleep: +$('#d-sleep').value,
        note: $('#d-note').value.trim() || null,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      // Копия только с настроением — её видят близкие, если ты им разрешишь
      batch.set(userCol(me.uid, 'shared').doc(day(0)), { day: day(0), mood: mood });
      await batch.commit();
      msg.textContent = 'Сохранено ♡ Если отметишь ещё раз сегодня — запись обновится.';
      loadWeek();
    } catch (e) {
      msg.textContent = 'Не сохранилось: ' + niceError(e);
    }
  });


  /* ---------- [4] НЕДЕЛЯ И СРАВНЕНИЕ С ПРОШЛОЙ --------------------- */
  async function loadWeek() {
    var byDay = {};
    try {
      var snap = await userCol(me.uid, 'checkins').where('day', '>=', day(13)).get();
      snap.forEach(function (doc) { byDay[doc.id] = doc.data(); });
    } catch (e) {
      $('#week-text').textContent = 'Не удалось загрузить записи: ' + niceError(e);
      return;
    }

    // Досинхронизация: копируем оценки за последние 7 дней в общую часть,
    // чтобы близкие видели и те дни, что были сохранены раньше (только настроение)
    try {
      var sync = db.batch(), count = 0;
      for (var s = 0; s <= 6; s++) {
        var rec = byDay[day(s)];
        if (rec) { sync.set(userCol(me.uid, 'shared').doc(day(s)), { day: day(s), mood: rec.mood }); count++; }
      }
      if (count) await sync.commit();
    } catch (e) { /* не страшно — попробуем в следующий раз */ }

    var t = byDay[day(0)];
    if (t) {
      pickMood(t.mood);
      if (t.energy) $('#d-energy').value = t.energy;
      if (t.sleep) $('#d-sleep').value = t.sleep;
      $('#d-note').value = t.note || '';
    }

    drawWeek($('#week-chart'), byDay);

    function avg(from, to) {
      var sum = 0, n = 0;
      for (var k = from; k <= to; k++) { var x = byDay[day(k)]; if (x) { sum += x.mood; n++; } }
      return n ? sum / n : null;
    }
    var now = avg(0, 6), before = avg(7, 13), text;
    if (now === null) text = 'На этой неделе пока нет отметок. Начни с сегодняшней ↑';
    else {
      text = 'Среднее настроение за 7 дней: ' + now.toFixed(1) + ' из 5. ';
      if (before === null) text += 'Через неделю здесь появится сравнение с прошлой.';
      else if (now - before > 0.3) text += 'Это лучше, чем неделей раньше (' + before.toFixed(1) + ') 🌱 Как думаешь, что помогло?';
      else if (before - now > 0.3) text += 'Это ниже, чем неделей раньше (' + before.toFixed(1) + '). Так бывает. Посмотри, что изменилось: сон, нагрузка, люди вокруг.';
      else text += 'Примерно как неделей раньше (' + before.toFixed(1) + ').';
    }
    $('#week-text').textContent = text;
    $('#d-alert').hidden = hardDays(byDay) < 4;
  }


  /* ---------- [5] ПОДЕЛИТЬСЯ С БЛИЗКИМ ----------------------------- */
  // Код из 8 знаков без похожих букв (нет O/0, I/1, L)
  function makeCode() {
    var abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', out = '';
    var rnd = new Uint32Array(8);
    crypto.getRandomValues(rnd);
    for (var i = 0; i < 8; i++) out += abc[rnd[i] % abc.length];
    return out;
  }

  $('#btn-invite').addEventListener('click', async function () {
    var name = $('#share-name').value.trim() || me.email.split('@')[0];
    var code = makeCode();
    try {
      await db.collection('invites').doc(code).set({
        owner: me.uid,
        ownerName: name.slice(0, 40),
        expires: firebase.firestore.Timestamp.fromDate(new Date(Date.now() + 24 * 60 * 60 * 1000))
      });
      $('#invite-code').textContent = code;
      $('#invite-box').hidden = false;
    } catch (e) {
      $('#invite-code').textContent = 'ошибка: ' + niceError(e);
      $('#invite-box').hidden = false;
    }
  });

  // Список тех, кто видит мою неделю, с кнопкой «Закрыть доступ»
  async function loadViewers() {
    var list = $('#viewer-list');
    list.innerHTML = '';
    try {
      var snap = await userCol(me.uid, 'viewers').get();
      if (snap.empty) {
        var li0 = document.createElement('li');
        li0.className = 'muted';
        li0.textContent = 'Пока никто. Твоя неделя видна только тебе.';
        list.appendChild(li0);
        return;
      }
      snap.forEach(function (doc) {
        var li = document.createElement('li');
        var who = document.createElement('span');
        who.textContent = doc.data().viewerEmail || 'без почты';
        var btn = document.createElement('button');
        btn.className = 'link-quiet';
        btn.textContent = 'Закрыть доступ';
        btn.addEventListener('click', async function () {
          if (!confirm('Закрыть доступ для ' + who.textContent + '?')) return;
          await doc.ref.delete();
          loadViewers();
        });
        li.appendChild(who); li.appendChild(btn);
        list.appendChild(li);
      });
    } catch (e) {
      list.textContent = 'Не удалось загрузить: ' + niceError(e);
    }
  }


  /* ---------- [6] «Я ПОДДЕРЖИВАЮ» — ЧУЖИЕ НЕДЕЛИ -------------------- */
  $('#btn-follow').addEventListener('click', async function () {
    var msg = $('#follow-msg');
    var code = $('#follow-code').value.trim().toUpperCase();
    if (code.length !== 8) { msg.textContent = 'Код состоит из 8 знаков.'; return; }
    msg.textContent = 'Проверяю…';
    try {
      var inv = await db.collection('invites').doc(code).get();
      if (!inv.exists) { msg.textContent = 'Такого кода нет или он уже использован.'; return; }
      var d = inv.data();
      if (d.owner === me.uid) { msg.textContent = 'Это твой собственный код 🙂 Передай его близкому.'; return; }
      if (d.expires.toDate() < new Date()) { msg.textContent = 'Срок кода истёк — попроси новый.'; return; }
      var batch = db.batch();
      // Я появляюсь в списке «кто видит» у владельца кода
      batch.set(userCol(d.owner, 'viewers').doc(me.uid), {
        code: code,
        viewerEmail: me.email,
        addedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      // А у меня — в списке «я поддерживаю»
      batch.set(userCol(me.uid, 'following').doc(d.owner), {
        ownerName: d.ownerName,
        addedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      // Код одноразовый — удаляем
      batch.delete(inv.ref);
      await batch.commit();
      msg.textContent = 'Готово! Теперь ты видишь неделю: ' + d.ownerName;
      $('#follow-code').value = '';
      loadFollowing();
    } catch (e) {
      msg.textContent = 'Не получилось: ' + niceError(e);
    }
  });

  async function loadFollowing() {
    var box = $('#following-list');
    box.innerHTML = '';
    var snap;
    try { snap = await userCol(me.uid, 'following').get(); }
    catch (e) { box.textContent = 'Не удалось загрузить: ' + niceError(e); return; }

    snap.forEach(async function (doc) {
      var ownerId = doc.id, info = doc.data();
      var card = document.createElement('div');
      card.className = 'follow-item';
      var head = document.createElement('div');
      head.className = 'follow-head';
      var title = document.createElement('b');
      title.textContent = info.ownerName;
      var del = document.createElement('button');
      del.className = 'link-quiet';
      del.textContent = 'Убрать';
      del.addEventListener('click', async function () {
        if (!confirm('Убрать ' + info.ownerName + ' из списка?')) return;
        await doc.ref.delete();
        try { await userCol(ownerId, 'viewers').doc(me.uid).delete(); } catch (e) { /* доступ уже закрыт */ }
        loadFollowing();
      });
      head.appendChild(title); head.appendChild(del);
      var chart = document.createElement('div');
      chart.className = 'week-chart mini';
      var note = document.createElement('p');
      note.className = 'lab-tip';
      card.appendChild(head); card.appendChild(chart); card.appendChild(note);
      box.appendChild(card);

      try {
        var s = await userCol(ownerId, 'shared').where('day', '>=', day(6)).get();
        var byDay = {};
        s.forEach(function (x) { byDay[x.id] = x.data(); });
        drawWeek(chart, byDay);
        note.textContent = hardDays(byDay) >= 4
          ? '💙 Похоже, неделя у человека тяжёлая. Просто спроси, как дела, и предложи побыть рядом — без расспросов и советов.'
          : 'Ты видишь только настроение по дням — без заметок.';
      } catch (e) {
        chart.remove();
        note.textContent = 'Доступ закрыт. Можно убрать человека из списка.';
      }
    });
  }


  /* ---------- [7] УДАЛИТЬ ВСЕ ЗАПИСИ -------------------------------- */
  $('#btn-delete').addEventListener('click', async function () {
    if (!confirm('Удалить все твои записи в дневнике? Это нельзя отменить.')) return;
    try {
      var batch = db.batch();
      var a = await userCol(me.uid, 'checkins').get();
      var b = await userCol(me.uid, 'shared').get();
      a.forEach(function (doc) { batch.delete(doc.ref); });
      b.forEach(function (doc) { batch.delete(doc.ref); });
      await batch.commit();
      $('#save-msg').textContent = 'Все записи удалены.';
    } catch (e) {
      $('#save-msg').textContent = 'Не удалилось: ' + niceError(e);
    }
    $('#d-note').value = '';
    pickMood(0);
    loadWeek();
  });
})();
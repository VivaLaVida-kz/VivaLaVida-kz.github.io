/* =====================================================================
   i18n.js — переводчик сайта: RU / ҚАЗ / EN
   Страница написана по-русски. Скрипт находит русские тексты
   и меняет их на перевод из словаря:
     js/lang/kk.js — казахский (window.VLV_KK)
     js/lang/en.js — английский (window.VLV_EN)
   Если перевода нет — остаётся русский текст.
   Тексты, которые добавляет JavaScript, переводятся автоматически.
   Выбранный язык запоминается в браузере ('vlv-lang').
   ===================================================================== */
(function () {
  'use strict';

  var LABEL = { ru: 'RU', kk: 'ҚАЗ', en: 'EN' };
  var ORDER = ['ru', 'kk', 'en'];
  var DICT = { kk: window.VLV_KK || {}, en: window.VLV_EN || {} };
  var ATTRS = ['placeholder', 'title', 'aria-label'];

  var lang = 'ru';
  try { lang = localStorage.getItem('vlv-lang') || 'ru'; } catch (e) {}
  if (!LABEL[lang]) lang = 'ru';

  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }

  // Ключи вида "Циклов: {n}" — с изменяемым числом внутри
  function patterns(d) {
    return Object.keys(d).filter(function (k) { return k.indexOf('{n}') !== -1; }).map(function (k) {
      var safe = k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace('{n}', '(.+?)');
      return [new RegExp('^' + safe + '$'), d[k]];
    });
  }
  var PAT = { kk: patterns(DICT.kk), en: patterns(DICT.en) };

  function tr(ru) {
    if (lang === 'ru' || !ru) return null;
    var key = norm(ru);
    if (!key) return null;
    var d = DICT[lang];
    if (Object.prototype.hasOwnProperty.call(d, key)) return d[key];
    var p = PAT[lang];
    for (var i = 0; i < p.length; i++) {
      var m = key.match(p[i][0]);
      if (m) return p[i][1].replace('{n}', m[1]);
    }
    return null;
  }

  var original = new WeakMap();
  var lastSet = new WeakMap();
  var attrStore = new WeakMap();

  function doText(node) {
    var p = node.parentNode;
    if (!p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE') return;
    var cur = node.nodeValue;
    if (!original.has(node) || cur !== lastSet.get(node)) original.set(node, cur);
    var ru = original.get(node);
    var t = tr(ru);
    var out = t ? ru.match(/^\s*/)[0] + t + ru.match(/\s*$/)[0] : ru;
    if (cur !== out) node.nodeValue = out;
    lastSet.set(node, out);
  }

  function doAttrs(el) {
    var s = attrStore.get(el) || {};
    ATTRS.forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      var cur = el.getAttribute(a);
      if (s[a] === undefined || cur !== s['_' + a]) s[a] = cur;
      var out = tr(s[a]) || s[a];
      if (cur !== out) el.setAttribute(a, out);
      s['_' + a] = out;
    });
    attrStore.set(el, s);
  }

  function walk(root) {
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 || root.nodeName === 'SCRIPT' || root.nodeName === 'STYLE') return;
    doAttrs(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    var n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
  }

  var mo = new MutationObserver(function (muts) {
    muts.forEach(function (m) {
      if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doAttrs(m.target);
      else m.addedNodes.forEach(walk);
    });
  });

  var titleRu = document.title;
  function apply() {
    document.documentElement.lang = lang;
    document.title = tr(titleRu) || titleRu;
    walk(document.body);
    document.querySelectorAll('[data-lang-toggle]').forEach(function (b) {
      b.textContent = LABEL[lang];
    });
  }

  function setLang(l) {
    lang = l;
    try { localStorage.setItem('vlv-lang', l); } catch (e) {}
    apply();
  }

  // Кнопка в меню: RU → ҚАЗ → EN → RU
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lang-toggle]');
    if (!b) return;
    setLang(ORDER[(ORDER.indexOf(lang) + 1) % ORDER.length]);
  });

  apply();
  mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
})();
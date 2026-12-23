/* Baraa Lafi: prefs.js
   Theme and language preferences.

   Loaded synchronously in <head>, before the stylesheet and before <body>
   exists. That ordering is the whole point:

   1. The saved theme is written on <html> before the first paint, so a page
      is never drawn in the default theme first.
   2. The saved language is applied while the document is being parsed. A
      MutationObserver callback runs before the browser paints the nodes that
      triggered it, so English text is replaced before it can be seen.

   Preferences live in localStorage. If storage is unavailable, or the site is
   opened straight from disk (file://), they travel in the URL instead. */
(function () {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'mbl-theme';
  var LANG_KEY = 'mbl-lang';
  // Article and publication pages exist as two files: name.html / name-ar.html
  var BILINGUAL = /^(article|publication)-[a-z0-9-]+(\.html)?$/;

  function read(store, key) {
    try { return window[store].getItem(key); } catch (e) { return null; }
  }
  function write(store, key, value) {
    try { window[store].setItem(key, value); return true; } catch (e) { return false; }
  }
  function asTheme(v) { return v === 'dark' || v === 'light' ? v : null; }
  function asLang(v) { return v === 'ar' || v === 'en' ? v : null; }

  function fileFor(filename, lang) {
    var m = filename.match(/^(.*?)(-ar)?(\.html)?$/);
    return m[1] + (lang === 'ar' ? '-ar' : '') + (m[3] || '');
  }

  var params = new URLSearchParams(location.search);
  var filename = location.pathname.split('/').pop();
  var isBilingual = BILINGUAL.test(filename);
  var pageLang = root.getAttribute('lang') === 'ar' ? 'ar' : 'en';
  var storageWorks = write('localStorage', 'mbl-test', '1');
  if (storageWorks) { try { localStorage.removeItem('mbl-test'); } catch (e) {} }
  var useUrl = !storageWorks || location.protocol === 'file:';

  /* ---- Resolve preferences: URL, then saved choice, then the page itself ---- */
  var urlTheme = asTheme(params.get('theme'));
  var urlLang = asLang(params.get('lang'));
  if (urlTheme) write('localStorage', THEME_KEY, urlTheme);
  if (urlLang) write('localStorage', LANG_KEY, urlLang);

  var theme = urlTheme || asTheme(read('localStorage', THEME_KEY)) || 'light';
  var chosenLang = urlLang || asLang(read('localStorage', LANG_KEY));
  var lang;
  if (chosenLang) {
    lang = chosenLang;
  } else if (isBilingual) {
    // Arrived on a shared link without ever choosing a language: follow the
    // page for this visit, without recording it as a lasting preference.
    lang = pageLang;
    write('sessionStorage', LANG_KEY, lang);
  } else {
    lang = asLang(read('sessionStorage', LANG_KEY)) || pageLang;
  }

  // Older links carry ?theme=&lang=. Now that they are saved, tidy the address.
  if (!useUrl && (params.has('theme') || params.has('lang'))) {
    params.delete('theme');
    params.delete('lang');
    var qs = params.toString();
    try { history.replaceState(history.state, '', location.pathname + (qs ? '?' + qs : '') + location.hash); } catch (e) {}
  }

  function paintTheme() {
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme; // also colours the blank canvas and scrollbars
  }
  function paintLang() {
    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  }
  function goToLanguageFile() {
    // This document is being replaced by its counterpart and is never shown.
    root.hidden = true;
    location.replace(fileFor(filename, lang) + location.search + location.hash);
  }

  paintTheme();
  if (isBilingual && lang !== pageLang) { goToLanguageFile(); return; }
  paintLang();

  /* ---- Translation ---- */
  function t(key) {
    var dict = I18N[lang] || I18N.en;
    return dict[key] !== undefined ? dict[key] : I18N.en[key];
  }
  function translate(el) {
    var key = el.getAttribute('data-i18n');
    var value = key && t(key);
    if (value !== undefined && value !== null && el.textContent !== value) el.textContent = value;
    var aria = el.getAttribute('data-i18n-aria');
    if (aria && t(aria) !== undefined && el.getAttribute('aria-label') !== t(aria)) el.setAttribute('aria-label', t(aria));
  }
  function localiseLink(a) {
    var href = a.getAttribute('href');
    if (!href || /^(https?:|mailto:|tel:|#)/.test(href) || a.hasAttribute('download')) return;
    var hash = href.indexOf('#') > -1 ? href.slice(href.indexOf('#')) : '';
    var path = href.split(/[?#]/)[0];
    var cut = path.lastIndexOf('/') + 1;
    var name = path.slice(cut);
    if (!/\.html$/.test(name)) return; // PDFs, data files and images stay as they are
    var next = path.slice(0, cut) + (BILINGUAL.test(name) ? fileFor(name, lang) : name);
    var isTimer = name === 'exam-timer.html'; // standalone tool: reads ?theme= itself
    if (useUrl) next += '?theme=' + theme + '&lang=' + lang;
    else if (isTimer) next += '?theme=' + theme;
    next += hash;
    if (next !== href) a.setAttribute('href', next);
  }
  function pageTitle() {
    var body = document.body;
    if (!body) return;
    var home = { publications: 'nav_publications', articles: 'nav_articles', teaching: 'nav_teaching', cv: 'nav_cv', contact: 'nav_contact' };
    var page = body.getAttribute('data-page');
    var titleKey = body.getAttribute('data-title-key');
    var next = page === 'home' ? 'Baraa Lafi'
      : home[page] ? t(home[page])
      : titleKey && t(titleKey) !== undefined ? t(titleKey) + ' - ' + t('brand_name') : null;
    if (next && document.title !== next) document.title = next;
  }

  var MARKED = '[data-i18n], [data-i18n-aria]';
  function apply(scope) {
    if (scope.nodeType === 1) {
      if (scope.matches(MARKED)) translate(scope);
      if (scope.matches('a[href]')) localiseLink(scope);
      if (scope === document.body) pageTitle();
    }
    if (scope.querySelectorAll) {
      scope.querySelectorAll(MARKED).forEach(translate);
      scope.querySelectorAll('a[href]').forEach(localiseLink);
    }
  }

  var parsing = new MutationObserver(function (records) {
    records.forEach(function (r) {
      // The parser may deliver an element first and its text a moment later.
      var el = r.type === 'characterData' ? r.target.parentElement : r.target;
      if (el && el.nodeType === 1 && el.hasAttribute('data-i18n')) translate(el);
      r.addedNodes.forEach(function (n) { if (n.nodeType === 1) apply(n); });
    });
  });
  parsing.observe(document, { childList: true, subtree: true, characterData: true });
  document.addEventListener('DOMContentLoaded', function () {
    parsing.disconnect();
    apply(document);
    pageTitle();
  });

  /* ---- Changing preferences ---- */
  function announce() {
    document.dispatchEvent(new CustomEvent('mbl:prefs', { detail: { theme: theme, lang: lang } }));
  }
  function syncUrl() {
    if (!useUrl) return;
    var url = new URL(location.href);
    url.searchParams.set('theme', theme);
    url.searchParams.set('lang', lang);
    try { history.replaceState(history.state, '', url); } catch (e) {}
  }
  function refresh() {
    paintTheme();
    paintLang();
    apply(document);
    pageTitle();
    syncUrl();
    announce();
  }
  function setTheme(next) {
    theme = next;
    write('localStorage', THEME_KEY, theme);
    refresh();
  }
  function setLang(next) {
    lang = next;
    write('localStorage', LANG_KEY, lang);
    if (isBilingual && lang !== pageLang) { syncUrl(); goToLanguageFile(); return; }
    refresh();
  }

  // Another tab changed a preference, or Back restored a frozen page.
  function resync() {
    var th = asTheme(read('localStorage', THEME_KEY)) || theme;
    var la = asLang(read('localStorage', LANG_KEY)) || lang;
    if (th === theme && la === lang) return;
    theme = th;
    lang = la;
    if (isBilingual && lang !== pageLang) { goToLanguageFile(); return; }
    refresh();
  }
  window.addEventListener('storage', resync);
  window.addEventListener('pageshow', function (e) { if (e.persisted) resync(); });

  /* ---- Back from an article: its picture shrinks into its card ---- */
  window.addEventListener('pagereveal', function (e) {
    var from = e.viewTransition && window.navigation && navigation.activation && navigation.activation.from;
    if (!from || !from.url) return;
    var file = new URL(from.url).pathname.split('/').pop();
    var card = /^article-/.test(file) && document.querySelector('a.article-card[href^="' + file + '"]');
    if (!card) return;
    var cover = card.querySelector('.article-card-media img');
    cover.style.viewTransitionName = 'cover';
    var clear = function () { cover.style.viewTransitionName = ''; };
    e.viewTransition.finished.then(clear, clear);
  });

  window.MBL = {
    t: t,
    get theme() { return theme; },
    get lang() { return lang; },
    setTheme: setTheme,
    setLang: setLang
  };
})();

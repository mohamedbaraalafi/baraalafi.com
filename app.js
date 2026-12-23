/* Baraa Lafi: app.js
   Page behaviour: recent work, picture frame, share and cite tools, contact page,
   article contents, scroll effects and navigation. Theme and language are handled
   earlier, in prefs.js; the strings live in i18n.js. */

/* Source of truth for "Recent work" on the homepage.
   Combines publications.html and articles.html entries so the two stay in
   sync automatically. `order` is a language-independent YYYYMM sort key.
   Publication titles are kept in their original (English) form across all
   languages, matching the convention already used on publications.html. */
const RECENT_WORK = [
  { kind: 'art', order: 202610, titleKey: 'art16_title', dateKey: 'art16_date', typeKey: 'topic_eco', link: 'article-tunisia-finance-error.html' },
  { kind: 'art', order: 202609, featured: true, titleKey: 'art15_title', dateKey: 'art15_date', typeKey: 'topic_eco', link: 'article-melenchon.html' },
  { kind: 'pub', order: 202609, titleKey: 'pub8_title', typeKey: 'pub8_type', dateKey: 'pub8_date', link: 'https://www.dohainstitute.org/ar/economic-studies/Pages/tunisia-shortage-economy-monopoly-structural-imbalances-and-prospects-for-reform.aspx' },
  { kind: 'art', order: 202609, titleKey: 'art14_title', dateKey: 'art14_date', typeKey: 'topic_eco', link: 'article-tunisie-fmi.html' },
  { kind: 'pub', order: 202608, titleKey: 'pub7_title', typeKey: 'pub7_type', dateKey: 'pub7_date', link: 'publication-tunisia-two-shocks.html' },
  { kind: 'pub', order: 202608, titleKey: 'pub4_title', typeKey: 'pub4_type', dateKey: 'pub4_date', link: 'publication-subsidy-reform-tunisia.html' },
  { kind: 'pub', order: 202607, titleKey: 'pub5_title', typeKey: 'pub5_type', dateKey: 'pub5_date', link: 'publication-public-enterprises-tunisia.html' },
  { kind: 'pub', order: 202605, featured: true, titleKey: 'pub2_title', typeKey: 'pub2_type', dateKey: 'pub2_date', link: 'publication-replication-forbes-warnock.html' },
  { kind: 'pub', order: 202603, featured: true, titleKey: 'pub1_title', typeKey: 'pub1_type', dateKey: 'pub1_date', link: 'publication-saudi-arabia.html' },
  { kind: 'art', order: 202512, titleKey: 'art2_title', dateKey: 'art2_date', typeKey: 'topic_social', link: 'article-subventions-alimentaires.html' },
  { kind: 'art', order: 202512, titleKey: 'art3_title', dateKey: 'art3_date', typeKey: 'topic_eco', link: 'article-maroc.html' },
  { kind: 'art', order: 202511, titleKey: 'art4_title', dateKey: 'art4_date', typeKey: 'topic_eco', link: 'article-dinar.html' },
  { kind: 'art', order: 202511, titleKey: 'art5_title', dateKey: 'art5_date', typeKey: 'topic_politique', link: 'article-vote-usa.html' },
  { kind: 'art', order: 202509, titleKey: 'art7_title', dateKey: 'art7_date', typeKey: 'topic_politique', link: 'article-reconstruction-mena.html' },
  { kind: 'art', order: 202509, titleKey: 'art8_title', dateKey: 'art8_date', typeKey: 'topic_eco', link: 'article-lebanon-20-ans.html' },
  { kind: 'art', order: 202505, titleKey: 'art10_title', dateKey: 'art10_date', typeKey: 'topic_eco', link: 'article-us-gulf-investments.html' },
  { kind: 'art', order: 202504, titleKey: 'art11_title', dateKey: 'art11_date', typeKey: 'topic_politique', link: 'articles.html' },
  { kind: 'art', order: 202504, titleKey: 'art12_title', dateKey: 'art12_date', typeKey: 'topic_politique', link: 'articles.html' },
];
const RECENT_WORK_COUNT = 3;

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function renderRecentWork() {
  const list = document.getElementById('recent-work-grid');
  if (!list) return;
  // Items flagged `featured` are pinned to the homepage; otherwise fall back to the most recent.
  const pinned = RECENT_WORK.filter(i => i.featured);
  const pool = pinned.length ? pinned : RECENT_WORK;
  const items = [...pool].sort((a, b) => b.order - a.order).slice(0, RECENT_WORK_COUNT);
  list.innerHTML = items.map(item => {
    const isExternal = /^https?:\/\//.test(item.link);
    const link = !isExternal && MBL.lang === 'ar' ? item.link.replace(/\.html$/, '-ar.html') : item.link;
    const attrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<div class="pub-row">
        <div>
          <div class="pub-meta-row"><span class="yr">${MBL.t(item.dateKey)}</span><span class="badge">${MBL.t(item.typeKey)}</span></div>
          <h3><a href="${link}"${attrs}>${MBL.t(item.titleKey)}</a></h3>
        </div>
        <span class="dl"><svg class="row-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></span>
      </div>`;
  }).join('');
}

/* Reusable share bar: works on any page that includes the markup below.
   #share-copy button copies the current URL; #share-fb / #share-gmail links
   open pre-filled share dialogs. Safe no-op if the elements aren't present. */
function initShareBar() {
  const url = window.location.href;
  const title = document.title;

  const fb = document.getElementById('share-fb');
  if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);

  const xShare = document.getElementById('share-x');
  if (xShare) xShare.href = 'https://twitter.com/intent/tweet?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(title);

  const linkedin = document.getElementById('share-linkedin');
  if (linkedin) linkedin.href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url);

  const gmail = document.getElementById('share-gmail');
  if (gmail) {
    gmail.href = 'https://mail.google.com/mail/?view=cm&fs=1&su=' + encodeURIComponent(title) +
      '&body=' + encodeURIComponent(title + '\n' + url);
  }

  const copyBtn = document.getElementById('share-copy');
  const copiedMsg = document.getElementById('share-copied-msg');
  if (copyBtn && !copyBtn.dataset.bound) {
    copyBtn.dataset.bound = '1';
    copyBtn.addEventListener('click', () => {
      const done = () => {
        if (copiedMsg) {
          copiedMsg.hidden = false;
          clearTimeout(copyBtn._t);
          copyBtn._t = setTimeout(() => { copiedMsg.hidden = true; }, 2500);
        }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(window.location.href).then(done).catch(done);
      } else {
        const tmp = document.createElement('input');
        tmp.value = window.location.href;
        document.body.appendChild(tmp);
        tmp.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(tmp);
        done();
      }
    });
  }
}

/* Academic "Cite" buttons for publication pages: builds a plain-text
   APA-style citation and a BibTeX entry directly from the page's own
   metadata (title, authors, venue, badge type, date, canonical URL), so
   individual publication pages don't need to hard-code a citation string.
   Safe no-op if the elements aren't present (e.g. on article pages). */
function initCiteBox() {
  const apaBtn = document.getElementById('cite-apa');
  const bibBtn = document.getElementById('cite-bibtex');
  if (!apaBtn && !bibBtn) return;

  const titleEl = document.querySelector('.pub-title');
  const authorsEl = document.querySelector('.pub-authors');
  if (!titleEl || !authorsEl) return;

  const title = titleEl.textContent.trim();
  const venueEl = authorsEl.querySelector('.venue');
  const venue = venueEl ? venueEl.textContent.trim() : '';
  const typeEl = document.querySelector('.badge-type');
  const pubType = typeEl ? typeEl.textContent.trim() : '';
  const dateEl = document.querySelector('.pub-meta-row .tag');
  const dateText = dateEl ? dateEl.textContent.trim() : '';
  const yearMatch = dateText.match(/\d{4}/);
  const year = yearMatch ? yearMatch[0] : '';
  const canonical = document.querySelector('meta[property="og:url"]');
  const url = canonical ? canonical.content : window.location.href;

  let authorNames = Array.prototype.map.call(authorsEl.querySelectorAll('b'), (b) => b.textContent.trim()).filter(Boolean);
  if (!authorNames.length) authorNames = ['Baraa Lafi'];

  const isArabicName = (name) => /[\u0600-\u06FF]/.test(name);
  const initialsOf = (given) => given.split(' ').filter(Boolean).map((part) =>
    part.split('-').map((p) => (p ? p[0].toUpperCase() + '.' : '')).join('-')
  ).join(' ');
  const invert = (name) => {
    if (isArabicName(name)) return name; // Arabic names are kept in natural order (no Latin-style inversion).
    const parts = name.trim().split(/\s+/);
    if (parts.length < 2) return name;
    const family = parts[parts.length - 1];
    return family + ', ' + initialsOf(parts.slice(0, -1).join(' '));
  };
  const invertFull = (name) => {
    if (isArabicName(name)) return name;
    const parts = name.trim().split(/\s+/);
    if (parts.length < 2) return name;
    const family = parts[parts.length - 1];
    return family + ', ' + parts.slice(0, -1).join(' ');
  };
  const joinApa = (list) => {
    if (list.length === 1) return list[0];
    if (list.length === 2) return list[0] + ' & ' + list[1];
    return list.slice(0, -1).join(', ') + ', & ' + list[list.length - 1];
  };

  const apaAuthors = joinApa(authorNames.map(invert));
  const apaParts = [apaAuthors + ' (' + year + ').', title + '.'];
  if (venue) apaParts.push(venue + '.');
  if (pubType) apaParts.push(pubType + '.');
  apaParts.push('Retrieved from ' + url);
  const apaText = apaParts.join(' ');

  const bibAuthorsAttr = authorsEl.getAttribute('data-bibtex-authors');
  const bibAuthors = bibAuthorsAttr || authorNames.map(invertFull).join(' and ');

  const keyAttr = authorsEl.getAttribute('data-cite-key');
  let citeKey = keyAttr;
  if (!citeKey) {
    const lastFamily = (authorNames[0].trim().split(/\s+/).pop() || 'lafi').toLowerCase().replace(/[^a-z]/g, '');
    const slug = window.location.pathname.split('/').pop()
      .replace(/^publication-/, '').replace(/-ar\.html$/, '').replace(/\.html$/, '');
    const firstWord = (slug.split('-')[0] || 'paper').toLowerCase();
    citeKey = lastFamily + year + firstWord;
  }
  const institution = (venue.split('—')[0] || venue).trim();

  const bibtex = '@techreport{' + citeKey + ',\n' +
    '  author      = {' + bibAuthors + '},\n' +
    '  title       = {' + title + '},\n' +
    ((institution || venue) ? '  institution = {' + (institution || venue) + '},\n' : '') +
    '  year        = {' + year + '},\n' +
    (pubType ? '  type        = {' + pubType + '},\n' : '') +
    '  url         = {' + url + '}\n' +
    '}';

  const citedMsg = document.getElementById('cite-copied-msg');
  const copyText = (text) => {
    const done = () => {
      if (citedMsg) {
        citedMsg.hidden = false;
        clearTimeout(citedMsg._t);
        citedMsg._t = setTimeout(() => { citedMsg.hidden = true; }, 2500);
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(done);
    } else {
      const tmp = document.createElement('textarea');
      tmp.value = text;
      document.body.appendChild(tmp);
      tmp.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(tmp);
      done();
    }
  };

  if (apaBtn && !apaBtn.dataset.bound) {
    apaBtn.dataset.bound = '1';
    apaBtn.addEventListener('click', () => copyText(apaText));
  }
  if (bibBtn && !bibBtn.dataset.bound) {
    bibBtn.dataset.bound = '1';
    bibBtn.addEventListener('click', () => copyText(bibtex));
  }
}

/* Copy-to-clipboard for the contact email, with a small "Copied!" confirmation. */
function initEmailCopy() {
  const btn = document.getElementById('emailCopyBtn');
  const label = document.getElementById('emailCopyLabel');
  if (!btn) return;
  const email = btn.getAttribute('data-email') || '';
  btn.addEventListener('click', () => {
    const done = () => {
      btn.classList.add('copied');
      if (label) label.classList.add('show');
      clearTimeout(btn._t);
      btn._t = setTimeout(() => { btn.classList.remove('copied'); if (label) label.classList.remove('show'); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(done).catch(done);
    } else {
      const tmp = document.createElement('input');
      tmp.value = email;
      document.body.appendChild(tmp);
      tmp.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(tmp);
      done();
    }
  });
}

/* Contact page: the word in "Need data? / a collaboration? / ..." changes every
   few seconds. With reduced motion the first word simply stays. */
function initContactRotator() {
  const pill = document.getElementById('composeWord');
  if (!pill || reducedMotion()) return;
  const words = [...pill.children];
  let i = 0;
  setInterval(() => {
    words[i].classList.remove('is-on');
    i = (i + 1) % words.length;
    words[i].classList.add('is-on');
  }, 2800);
}

/* Contact page: current time in Paris and whether it falls in office hours. */
function updateParisClock() {
  const clock = document.getElementById('parisClock');
  if (!clock) return;
  try {
    const parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'short'
    }).formatToParts(new Date()).forEach(p => { parts[p.type] = p.value; });
    const hour = parseInt(parts.hour, 10);
    const available = !['Sat', 'Sun'].includes(parts.weekday) && hour >= 9 && hour < 19;
    clock.textContent = parts.hour + ':' + parts.minute + ' CET';
    document.getElementById('statusDot').classList.toggle('is-on', available);
    document.getElementById('statusLabel').textContent = MBL.t(available ? 'status_on' : 'status_off');
  } catch (e) { /* Intl time zones unsupported: leave the placeholders */ }
}

/* Article pages: a table of contents in the margin column, built from the
   article's own headings, marking the section being read. */
let tocObserver = null;
function initContents() {
  document.querySelectorAll('.toc').forEach(el => el.remove());
  if (tocObserver) { tocObserver.disconnect(); tocObserver = null; }
  const article = document.querySelector('.article-body');
  if (!article) return;
  const heads = [...article.querySelectorAll('h2')];
  if (heads.length < 3) return;

  const nav = document.createElement('nav');
  nav.className = 'toc';
  nav.setAttribute('aria-label', MBL.t('toc_label'));
  const links = new Map();
  heads.forEach((h, i) => {
    if (!h.id) h.id = 'section-' + MBL.lang + '-' + (i + 1);
    const a = document.createElement('a');
    a.href = '#' + h.id;
    a.textContent = h.textContent.trim();
    links.set(h, a);
    nav.appendChild(a);
  });
  article.before(nav);

  const mark = () => {
    let current = null;
    heads.forEach(h => { if (h.getBoundingClientRect().top < innerHeight * 0.35) current = h; });
    links.forEach((a, h) => {
      if (h === current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  };
  tocObserver = new IntersectionObserver(mark, { rootMargin: '0px 0px -64% 0px', threshold: [0, 1] });
  heads.forEach(h => tocObserver.observe(h));
  mark();
}

/* Article pages: a thin line under the header showing reading progress. */
function initReadingProgress() {
  const article = document.querySelector('.article-body');
  const header = document.querySelector('.site-nav');
  if (!article || !header) return;
  const bar = document.createElement('span');
  bar.className = 'reading-progress';
  bar.setAttribute('aria-hidden', 'true');
  header.appendChild(bar);
  let queued = false;
  const update = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();
}

/* Home: scrolling draws the pen-nib outline behind the navy panel. */
function initHomeScroll() {
  const band = document.querySelector('.research-band');
  if (!band || reducedMotion()) return;
  let queued = false;
  const update = () => {
    queued = false;
    const box = band.getBoundingClientRect();
    const drawn = (innerHeight * 0.85 - box.top) / (box.height * 0.95);
    band.style.setProperty('--draw', Math.min(1, Math.max(0, drawn)).toFixed(4));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();
}

/* Writings: the picture of the article being opened grows into its page. The way
   back is handled in prefs.js, which runs early enough to see the arrival. */
function initCoverMorph() {
  const cards = [...document.querySelectorAll('a.article-card')];
  const imageOf = card => card.querySelector('.article-card-media img');
  cards.forEach(card => card.addEventListener('click', () => {
    cards.forEach(c => { imageOf(c).style.viewTransitionName = c === card ? 'cover' : ''; });
  }));
}

/* Theme and language changes cross-fade where the browser supports it. */
function withFade(change) {
  if (!document.startViewTransition || reducedMotion()) { change(); return; }
  // A newer transition may cut this one short; that is not an error.
  const fade = document.startViewTransition(change);
  [fade.ready, fade.finished].forEach(p => p.catch(() => {}));
}

function initNavigation() {
  const toggle = document.getElementById('theme-toggle');
  if (toggle) toggle.addEventListener('click', () => withFade(() => MBL.setTheme(MBL.theme === 'dark' ? 'light' : 'dark')));
  document.querySelectorAll('.lang-switch button').forEach(btn => {
    btn.addEventListener('click', () => { 
      if (btn.dataset.lang === MBL.lang) return;
      const change = () => MBL.setLang(btn.dataset.lang);
      // Article pages load their other-language file: that is a page change already.
      if (document.body.dataset.page === 'article') change(); else withFade(change);
    });
  });

  const burger = document.getElementById('burger');
  const nav = document.getElementById('primary-nav');
  if (!burger || !nav) return;
  const setOpen = open => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  };
  burger.setAttribute('aria-controls', 'primary-nav');
  setOpen(false);
  burger.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); burger.focus(); }
  });
}

/* Everything that depends on the current language. */
function renderLanguage() {
  renderRecentWork();
  initShareBar();
  initCiteBox();
  updateParisClock();
  initContents();
}

/* app.js sits at the end of <body>, so the page is already there. On a page
   that is being swapped for its other-language file, MBL is never defined. */
if (window.MBL) {
  let shownLang = MBL.lang;
  renderLanguage();
  initContactRotator();
  initReadingProgress();
  initHomeScroll();
  initCoverMorph();
  initEmailCopy();
  initNavigation();
  setInterval(updateParisClock, 30000);
  document.addEventListener('mbl:prefs', e => {
    if (e.detail.lang === shownLang) return;
    shownLang = e.detail.lang;
    renderLanguage();
  });
}

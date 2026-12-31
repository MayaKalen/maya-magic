// ==========================================================================
// Maya Kalen — Maya Magic Portfolio
// ==========================================================================

// ---- Clean addresses: old links like /about.html show as /about ----
(function () {
  const path = window.location.pathname;
  if (/\.html$/.test(path) && window.location.protocol !== 'file:') {
    const clean = path.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
    history.replaceState(null, '', clean + window.location.search + window.location.hash);
  }
})();

document.addEventListener('DOMContentLoaded', () => {

  // ---- Spooky season: Halloween mode switches itself on from Oct 24 to
  // Nov 13. Visitors can turn it off with the pumpkin toggle, and
  // ?spooky=1 / ?spooky=0 previews it any time of year ----
  const today = new Date();
  const inSpookySeason = (today.getMonth() === 9 && today.getDate() >= 24) || (today.getMonth() === 10 && today.getDate() <= 13);
  const spookyParam = new URLSearchParams(window.location.search).get('spooky');
  let spookyChoice = null;
  try { spookyChoice = localStorage.getItem('mayaSpooky'); } catch (e) { /* ignore */ }
  const spookyAvailable = inSpookySeason || spookyParam === '1';
  const spookyStartsOn = spookyParam === '1' || (spookyParam !== '0' && inSpookySeason && spookyChoice !== 'off');
  document.documentElement.classList.toggle('spooky', spookyStartsOn);
  const isSpooky = () => document.documentElement.classList.contains('spooky');

  // ---- Thanksgiving: from Thanksgiving Day (the 4th Thursday of November)
  // through Dec 6, so the free audit offer has time for follow-ups.
  // ?thanks=1 / ?thanks=0 previews it any time ----
  const thanksDay = (() => {
    const first = new Date(today.getFullYear(), 10, 1).getDay();
    return 1 + ((4 - first + 7) % 7) + 21;
  })();
  const thanksEnd = new Date(today.getFullYear(), 11, 6, 23, 59, 59);
  const inThanksSeason = today >= new Date(today.getFullYear(), 10, thanksDay) && today <= thanksEnd;
  const thanksParam = new URLSearchParams(window.location.search).get('thanks');
  let thanksChoice = null;
  try { thanksChoice = localStorage.getItem('mayaThanks'); } catch (e) { /* ignore */ }
  const thanksAvailable = inThanksSeason || thanksParam === '1';
  const thanksStartsOn = thanksParam === '1' || (thanksParam !== '0' && inThanksSeason && thanksChoice !== 'off');
  document.documentElement.classList.toggle('thanks', thanksStartsOn);
  const isThanks = () => document.documentElement.classList.contains('thanks');

  // ---- Winter: from Dec 7 (the day after Thanksgiving mode ends) through
  // Jan 15. It is Christmas until Dec 25, then the New Year theme takes over on
  // top of the same snowy base. ?xmas=1 / ?xmas=0 previews it any time, and
  // ?nye=1 / ?nye=0 picks the New Year or the Christmas version ----
  const nyeParam = new URLSearchParams(window.location.search).get('nye');
  const inNyeSeason = (today.getMonth() === 11 && today.getDate() >= 26) || (today.getMonth() === 0 && today.getDate() <= 15);
  const nyeSeason = nyeParam === '1' || (nyeParam !== '0' && inNyeSeason);
  const newYear = today.getMonth() === 0 ? today.getFullYear() : today.getFullYear() + 1;
  const inXmasSeason = (today.getMonth() === 11 && today.getDate() >= 7) || (today.getMonth() === 0 && today.getDate() <= 15);
  const xmasParam = new URLSearchParams(window.location.search).get('xmas');
  let xmasChoice = null;
  try { xmasChoice = localStorage.getItem('mayaXmas'); } catch (e) { /* ignore */ }
  const xmasAvailable = inXmasSeason || xmasParam === '1' || nyeParam === '1';
  const xmasStartsOn = xmasParam === '1' || nyeParam === '1' || (xmasParam !== '0' && inXmasSeason && xmasChoice !== 'off');
  document.documentElement.classList.toggle('xmas', xmasStartsOn);
  document.documentElement.classList.toggle('nye', nyeSeason && xmasAvailable);
  const isXmas = () => document.documentElement.classList.contains('xmas');
  const isNye = () => isXmas() && nyeSeason;

  // ---- Footer year ----
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---- Mobile nav toggle ----
  const navToggle = document.getElementById('nav-toggle');
  const siteNav = document.getElementById('site-nav');

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = siteNav.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // dropdowns: mark the current page, and open sub menus with the arrow on phones
    const here = (window.location.pathname.replace(/\.html$/, '').replace(/(.)\/$/, '$1')) || '/';
    const norm = (h) => (h.replace(/\.html$/, '').replace(/(.)\/$/, '$1')) || '/';
    siteNav.querySelectorAll('a[href]').forEach((a) => {
      if (norm(a.getAttribute('href')) !== here) return;
      a.classList.add('active');
      const parent = a.closest('.nav-item');
      if (parent) parent.querySelector('.nav-link').classList.add('active');
    });
    siteNav.querySelectorAll('.sub-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.nav-item');
        const open = !item.classList.contains('sub-open');
        siteNav.querySelectorAll('.nav-item.sub-open').forEach((i) => { i.classList.remove('sub-open'); i.querySelector('.sub-toggle').setAttribute('aria-expanded', 'false'); });
        item.classList.toggle('sub-open', open);
        btn.setAttribute('aria-expanded', String(open));
      });
    });
    siteNav.querySelectorAll('.sub-link').forEach((link) => link.addEventListener('click', () => {
      siteNav.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    }));

    siteNav.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        siteNav.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---- Scroll progress bar ----
  const progressBar = document.getElementById('scroll-progress-bar');
  if (progressBar) {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      progressBar.style.width = `${Math.min(100, Math.max(0, pct)).toFixed(1)}%`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
  }

  // ---- Scroll-reveal animation ----
  const animatedEls = document.querySelectorAll('[data-animate]');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    animatedEls.forEach((el) => observer.observe(el));

    // Elements already inside the viewport on load (e.g. a direct link to
    // #services) can end up with an observer entry that never reports
    // intersecting if layout settles a beat late — force those visible.
    window.requestAnimationFrame(() => {
      animatedEls.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('in-view');
      });
    });
  } else {
    animatedEls.forEach((el) => el.classList.add('in-view'));
  }

  // ---- Process journey: draw the trail through the real badge positions ----
  const journey = document.getElementById('journey');
  // ---- Home stats: numbers count up while the potion bottles fill ----
  const potionRow = document.querySelector('.potion-row');
  if (potionRow && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const counters = [...potionRow.querySelectorAll('[data-count]')];
    counters.forEach((el) => { el.textContent = `0${el.dataset.suffix || ''}`; });
    new IntersectionObserver((entries, obs) => {
      if (!entries[0].isIntersecting) return;
      obs.disconnect();
      const start = performance.now() + 300;
      const duration = 2000;
      const tick = (now) => {
        const t = Math.min(Math.max((now - start) / duration, 0), 1);
        const eased = 1 - Math.pow(1 - t, 3);
        counters.forEach((el) => { el.textContent = `${Math.round(Number(el.dataset.count) * eased)}${el.dataset.suffix || ''}`; });
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.35 }).observe(potionRow);
  }

  // ---- Potions are unstable: tap one and it blows its cork, bursts into
  // flames and sparks, spills everywhere, then quietly refills itself ----
  const potions = document.querySelectorAll('.potion');
  if (potions.length) {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rand = (min, max) => min + Math.random() * (max - min);
    const piece = (layer, cls, vars) => {
      const el = document.createElement('span');
      el.className = cls;
      Object.entries(vars).forEach(([k, v]) => el.style.setProperty(k, v));
      layer.appendChild(el);
    };
    const explode = (potion) => {
      // in Christmas mode the potions are treats, and a tap takes a bite
      if (isXmas() && potion.biteTreat) { potion.biteTreat(); return; }
      if (potion.classList.contains('is-shaking') || potion.classList.contains('is-boom')) return;
      const layer = document.createElement('span');
      layer.className = 'potion-fx';
      layer.setAttribute('aria-hidden', 'true');
      potion.appendChild(layer);
      const rect = potion.querySelector('.potion-bottle').getBoundingClientRect();
      document.dispatchEvent(new CustomEvent('magic:potion', { detail: { x: rect.left + rect.width / 2, y: rect.top + 20 } }));

      if (calm) {
        for (let i = 0; i < 8; i += 1) piece(layer, 'fx-spark', { '--dx': `${rand(-70, 70)}px`, '--dy': `${rand(-90, -20)}px`, '--d': `${rand(0, 0.2)}s` });
        setTimeout(() => layer.remove(), 1400);
        return;
      }

      potion.classList.add('is-shaking');
      setTimeout(() => {
        potion.classList.remove('is-shaking');
        potion.classList.add('is-boom');
        piece(layer, 'fx-flash', {});
        for (let i = 0; i < 7; i += 1) piece(layer, 'fx-flame', { '--dx': `${rand(-26, 26)}px`, '--h': `${rand(34, 58)}px`, '--d': `${rand(0, 0.5)}s`, '--t': `${rand(0.7, 1.1)}s`, '--r': `${rand(-14, 14)}deg` });
        for (let i = 0; i < 22; i += 1) {
          const a = rand(-Math.PI * 0.95, -Math.PI * 0.05);
          const dist = rand(60, 140);
          piece(layer, i % 3 ? 'fx-spark' : 'fx-spark fx-star', { '--dx': `${Math.cos(a) * dist}px`, '--dy': `${Math.sin(a) * dist}px`, '--d': `${rand(0, 0.15)}s` });
        }
        for (let i = 0; i < 10; i += 1) {
          const side = i % 2 ? 1 : -1;
          piece(layer, 'fx-drop', { '--dx': `${side * rand(30, 110)}px`, '--up': `${rand(-70, -30)}px`, '--d': `${rand(0, 0.25)}s`, '--s': `${rand(6, 11)}px` });
        }
        for (let i = 0; i < 4; i += 1) piece(layer, 'fx-smoke', { '--dx': `${rand(-30, 30)}px`, '--d': `${0.3 + i * 0.25}s` });
        piece(layer, 'fx-puddle', {});
        piece(layer, 'fx-cork', { '--dx': `${rand(-60, 60)}px`, '--r': `${rand(-540, 540)}deg` });
      }, 520);
      setTimeout(() => potion.classList.remove('is-boom'), 3400);
      setTimeout(() => layer.remove(), 4400);
    };
    potions.forEach((potion) => {
      potion.setAttribute('tabindex', '0');
      potion.setAttribute('role', 'button');
      potion.setAttribute('aria-label', `${potion.querySelector('.const-label')?.textContent || 'Potion'}. Careful, this potion is unstable.`);
      potion.addEventListener('click', () => explode(potion));
      potion.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); explode(potion); }
      });
    });
  }

  // ---- About: Things Maya Loves cards wake up on hover, or on tap/Enter ----
  const loveCards = [...document.querySelectorAll('[data-love]')];
  if (loveCards.length) {
    const canHover = window.matchMedia('(hover: hover)').matches;
    const calmLove = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const feast = (card) => {
      if (calmLove) return;
      const r = card.querySelector('.love-icon').getBoundingClientRect();
      ['🍝', '🥖', '🧄', '🍝', '✨', '🥖'].forEach((emoji, i) => {
        const pop = document.createElement('span');
        pop.className = 'love-pop';
        pop.textContent = emoji;
        pop.style.left = `${r.left + r.width / 2}px`;
        pop.style.top = `${r.top + r.height / 2}px`;
        const a = -Math.PI * (0.1 + (0.8 * i) / 5);
        pop.style.setProperty('--dx', `${Math.cos(a) * 80}px`);
        pop.style.setProperty('--dy', `${Math.sin(a) * 80}px`);
        pop.style.setProperty('--r', `${(Math.random() - 0.5) * 80}deg`);
        document.body.appendChild(pop);
        setTimeout(() => pop.remove(), 1200);
      });
    };
    const toggle = (card) => {
      const on = !card.classList.contains('is-on');
      loveCards.forEach((c) => c.classList.remove('is-on'));
      card.classList.toggle('is-on', on);
    };
    loveCards.forEach((card) => {
      card.setAttribute('role', 'button');
      card.setAttribute('aria-pressed', 'false');
      card.addEventListener('click', () => {
        if (!canHover) toggle(card);
        if (card.classList.contains('love-card--food')) feast(card);
        loveCards.forEach((c) => c.setAttribute('aria-pressed', String(c.classList.contains('is-on'))));
      });
      card.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        toggle(card);
        if (card.classList.contains('love-card--food')) feast(card);
        loveCards.forEach((c) => c.setAttribute('aria-pressed', String(c.classList.contains('is-on'))));
      });
    });
  }

  if (journey) {
    const svgLine = journey.querySelector('.journey-line');
    const glow = journey.querySelector('.journey-glow');
    const trail = journey.querySelector('.journey-trail');
    const spark = journey.querySelector('.journey-spark');
    const badges = [...journey.querySelectorAll('.journey-badge')];
    const reduceJourneyMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let drawn = false;

    const drawTrail = () => {
      const box = journey.getBoundingClientRect();
      const pts = badges.map((badge) => {
        const r = badge.getBoundingClientRect();
        return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
      });
      const horizontal = Math.abs(pts[1].x - pts[0].x) > 20;
      let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i += 1) {
        const a = pts[i - 1];
        const b = pts[i];
        const c1 = horizontal ? [a.x + (b.x - a.x) / 2, a.y] : [a.x, a.y + (b.y - a.y) / 2];
        const c2 = horizontal ? [b.x - (b.x - a.x) / 2, b.y] : [b.x, b.y - (b.y - a.y) / 2];
        d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}`;
      }

      svgLine.setAttribute('viewBox', `0 0 ${box.width.toFixed(0)} ${box.height.toFixed(0)}`);
      glow.setAttribute('d', d);
      trail.setAttribute('d', d);
      if (spark) spark.style.offsetPath = `path('${d}')`;

      const length = glow.getTotalLength();
      glow.style.transition = 'none';
      glow.style.strokeDasharray = `${length}`;
      glow.style.strokeDashoffset = drawn || reduceJourneyMotion ? '0' : `${length}`;
      void glow.getBoundingClientRect();
      glow.style.transition = '';
    };

    drawTrail();
    if ('ResizeObserver' in window) new ResizeObserver(drawTrail).observe(journey);
    window.addEventListener('load', drawTrail);

    const revealTrail = () => {
      drawn = true;
      glow.style.strokeDashoffset = '0';
      journey.classList.add('is-drawn');
    };
    if (reduceJourneyMotion || !('IntersectionObserver' in window)) {
      revealTrail();
    } else {
      new IntersectionObserver((entries, obs) => {
        if (entries[0].isIntersecting) { revealTrail(); obs.disconnect(); }
      }, { threshold: 0.25 }).observe(journey);
    }
  }

  // ---- Portfolio bookcase: hero stats always match the real shelves ----
  const shelfBooks = document.querySelectorAll('.bookcase .book');
  if (shelfBooks.length) {
    const setText = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
    setText('project-total', shelfBooks.length);
    setText('platform-total', document.querySelectorAll('.bookcase .shelf').length);
  }

  // ---- Portfolio bookcase: pull a book off the shelf to see its cover ----
  const cover = document.getElementById('book-cover');
  const coverBackdrop = document.getElementById('cover-backdrop');

  if (cover && shelfBooks.length) {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const coverReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coverEls = {
      platform: document.getElementById('cover-platform'),
      emblem: document.getElementById('cover-emblem'),
      title: document.getElementById('cover-title'),
      host: document.getElementById('cover-host'),
      cta: document.getElementById('cover-cta'),
      close: document.getElementById('cover-close'),
    };
    let activeBook = null;
    let showTimer = null;
    let hideTimer = null;

    // every book remembers its platform (and its tech, if it has one),
    // so the cover reads right whichever way the shelves are sorted
    const plaqueText = (shelf) => {
      const plaque = shelf.querySelector('.shelf-plaque').cloneNode(true);
      plaque.querySelectorAll('span, em').forEach((el) => el.remove());
      return plaque.textContent.trim();
    };
    shelfBooks.forEach((book) => {
      book.dataset.platform = plaqueText(book.closest('.shelf'));
      book.homeRow = book.parentElement;
    });

    const fillCover = (book) => {
      const shelf = book.closest('.shelf');
      const coverBits = [book.dataset.platform, book.dataset.tech].filter(Boolean);
      if (shelf.dataset.indShelf) coverBits.unshift(plaqueText(shelf));
      coverEls.platform.textContent = coverBits.join(' · ');
      coverEls.emblem.textContent = book.querySelector('.book-mono').textContent;
      coverEls.title.textContent = book.querySelector('.book-title').textContent;
      coverEls.host.textContent = book.querySelector('.book-tag').textContent.replace('↗', '').trim();
      coverEls.cta.href = book.href;
      const palette = [...book.classList].find((c) => /^p[1-6]$/.test(c)) || 'p1';
      cover.className = `book-cover ${palette}`;
      cover.style.setProperty('--cat', getComputedStyle(shelf).getPropertyValue('--cat'));
    };

    const placeCover = (book, modal) => {
      const w = cover.offsetWidth;
      const h = cover.offsetHeight;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let left;
      let top;
      if (modal) {
        left = (vw - w) / 2;
        top = (vh - h) / 2;
      } else {
        // rise up out of the shelf, centred on the book, overlapping its top a little
        const r = book.getBoundingClientRect();
        left = r.left + r.width / 2 - w / 2;
        top = r.top - h + 24;
        if (top < 96) top = r.bottom - 24; // not enough room above: drop below instead
        if (top + h > vh - 12) top = Math.max(96, vh - h - 12);
      }
      left = Math.min(Math.max(12, left), vw - w - 12);
      cover.style.left = `${Math.round(left)}px`;
      cover.style.top = `${Math.round(top)}px`;
    };

    const openCover = (book, modal = false) => {
      clearTimeout(hideTimer);
      if (activeBook && activeBook !== book) activeBook.classList.remove('is-out');
      activeBook = book;
      fillCover(book);
      cover.classList.toggle('is-modal', modal);
      placeCover(book, modal);
      book.classList.add('is-out');
      document.dispatchEvent(new CustomEvent('magic:book'));
      void cover.offsetWidth;
      cover.classList.add('open');
      if (modal && coverBackdrop) coverBackdrop.classList.add('open');
      if (!coverReduceMotion && typeof spawnCardSparkle === 'function') spawnCardSparkle(cover.querySelector('.cover-face'), 5);
    };

    const closeCover = () => {
      clearTimeout(showTimer);
      cover.classList.remove('open');
      if (coverBackdrop) coverBackdrop.classList.remove('open');
      if (activeBook) activeBook.classList.remove('is-out');
      activeBook = null;
    };
    const scheduleClose = () => {
      clearTimeout(hideTimer);
      hideTimer = setTimeout(closeCover, 220);
    };

    shelfBooks.forEach((book) => {
      if (canHover) {
        book.addEventListener('mouseenter', () => {
          clearTimeout(hideTimer);
          clearTimeout(showTimer);
          showTimer = setTimeout(() => openCover(book), activeBook ? 0 : 110);
        });
        book.addEventListener('mouseleave', () => { clearTimeout(showTimer); scheduleClose(); });
      } else {
        // touch: the first tap takes the book off the shelf, the button opens the site
        book.addEventListener('click', (e) => {
          e.preventDefault();
          openCover(book, true);
        });
      }
      book.addEventListener('focus', () => { if (canHover) openCover(book); });
      book.addEventListener('blur', () => { if (canHover) scheduleClose(); });
    });

    cover.addEventListener('mouseenter', () => clearTimeout(hideTimer));
    cover.addEventListener('mouseleave', () => { if (!cover.classList.contains('is-modal')) scheduleClose(); });
    coverEls.close.addEventListener('click', closeCover);
    if (coverBackdrop) coverBackdrop.addEventListener('click', closeCover);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && activeBook) closeCover(); });
    window.addEventListener('scroll', () => {
      if (activeBook && !cover.classList.contains('is-modal')) placeCover(activeBook, false);
    }, { passive: true });
    window.addEventListener('resize', () => { if (activeBook) placeCover(activeBook, cover.classList.contains('is-modal')); });

    // ---- flip the bookcase: shelve the same books by industry instead ----
    const sortBtns = document.querySelectorAll('.shelf-sort-btn');
    const bookcase = document.querySelector('.bookcase');
    const platformInner = bookcase && bookcase.querySelector('.bookcase-inner');
    if (sortBtns.length && platformInner) {
      const INDUSTRIES = [
        { key: 'creative', label: 'Agencies & Creative', curio: '🎨', color: '#CC704B' },
        { key: 'food', label: 'Food & Drink', curio: '🍷', color: '#E8C07D' },
        { key: 'health', label: 'Health & Wellness', curio: '🌿', color: '#9FC088' },
        { key: 'retail', label: 'Fashion, Beauty & Retail', curio: '🛍️', color: '#d99478' },
        { key: 'hospitality', label: 'Hotels & Travel', curio: '🧳', color: '#c9a66b' },
        { key: 'business', label: 'Business & Trades', curio: '💼', color: '#a68a64' },
        { key: 'realestate', label: 'Real Estate', curio: '🔑', color: '#7a5a3a' },
        { key: 'home', label: 'Home & Interiors', curio: '🛋️', color: '#86a86e' },
        { key: 'community', label: 'Coaching & Causes', curio: '🕊️', color: '#55734a' },
      ];
      const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
      const books = [...shelfBooks];
      const groups = INDUSTRIES
        .map((ind) => ({ ...ind, books: books.filter((b) => b.dataset.ind === ind.key) }))
        .filter((g) => g.books.length);

      // pack the industries into tiers of up to 16 books, biggest first,
      // the same way the platform shelves are laid out
      const tiersOut = [];
      [...groups].sort((a, b) => b.books.length - a.books.length).forEach((g) => {
        const tier = tiersOut.find((t) => t.count + g.books.length <= 16);
        if (tier) { tier.groups.push(g); tier.count += g.books.length; } else tiersOut.push({ groups: [g], count: g.books.length });
      });

      const industryInner = document.createElement('div');
      industryInner.className = 'bookcase-inner';
      industryInner.hidden = true;
      const rows = {};
      let shelfNo = 0;
      tiersOut.forEach((t) => {
        const tierEl = document.createElement('div');
        tierEl.className = 'shelf-tier';
        t.groups.forEach((g) => {
          const shelf = document.createElement('div');
          shelf.className = 'shelf';
          shelf.dataset.indShelf = g.key;
          shelf.dataset.curio = g.curio;
          shelf.style.setProperty('--n', g.books.length);
          shelf.style.setProperty('--cat', g.color);
          const plaque = document.createElement('p');
          plaque.className = 'shelf-plaque';
          const num = document.createElement('span');
          num.textContent = ROMAN[shelfNo] || '';
          const count = document.createElement('em');
          count.textContent = g.books.length;
          plaque.append(num, ` ${g.label} `, count);
          const row = document.createElement('div');
          row.className = 'shelf-row';
          const plank = document.createElement('div');
          plank.className = 'shelf-plank';
          plank.setAttribute('aria-hidden', 'true');
          shelf.append(plaque, row, plank);
          tierEl.appendChild(shelf);
          rows[g.key] = row;
          shelfNo += 1;
        });
        industryInner.appendChild(tierEl);
      });
      platformInner.after(industryInner);

      const flipReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let sortMode = 'platform';
      let flipping = false;
      const arrange = (mode) => {
        books.forEach((b) => (mode === 'industry' ? rows[b.dataset.ind] : b.homeRow)?.appendChild(b));
        platformInner.hidden = mode === 'industry';
        industryInner.hidden = mode !== 'industry';
        bookcase.querySelectorAll('.shelf-row').forEach((r) => { r.scrollLeft = 0; });
        sortBtns.forEach((btn) => btn.setAttribute('aria-pressed', btn.dataset.sort === mode ? 'true' : 'false'));
        sortMode = mode;
      };
      const setSort = (mode, animate = true) => {
        if (mode === sortMode || flipping) return;
        closeCover();
        try { localStorage.setItem('mayaShelfSort', mode); } catch (e) { /* ignore */ }
        if (!animate || flipReduceMotion) { arrange(mode); return; }
        flipping = true;
        bookcase.classList.add('is-flip-out');
        setTimeout(() => {
          arrange(mode);
          bookcase.classList.remove('is-flip-out');
          bookcase.classList.add('is-flip-in');
          setTimeout(() => { bookcase.classList.remove('is-flip-in'); flipping = false; }, 460);
        }, 380);
      };
      sortBtns.forEach((btn) => btn.addEventListener('click', () => setSort(btn.dataset.sort)));
      let savedSort = null;
      try { savedSort = localStorage.getItem('mayaShelfSort'); } catch (e) { /* ignore */ }
      if (savedSort === 'industry') setSort('industry', false);
    }
  }



  // ---- Portfolio: the Restricted Section. Break a tome's seal and its
  // case file opens as a two-page book ----
  const tomeReader = document.getElementById('tome-reader');
  const tomes = document.querySelectorAll('[data-tome]');
  if (tomeReader && tomes.length) {
    // live at the top of the page, above the header and the floating buttons
    document.body.appendChild(tomeReader);
    const spread = tomeReader.querySelector('.tome-spread');
    const tomeReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastTome = null;

    const closeReader = () => {
      if (tomeReader.hidden) return;
      tomeReader.hidden = true;
      spread.innerHTML = '';
      document.documentElement.style.overflow = '';
      if (lastTome) lastTome.querySelector('.tome-cover').focus({ preventScroll: true });
    };
    const openReader = (tome) => {
      spread.innerHTML = tome.querySelector('.tome-pages').innerHTML;
      const heading = spread.querySelector('h3');
      if (heading) heading.id = 'tome-reader-title';
      tomeReader.querySelector('.tome-book').style.setProperty('--book-leather', getComputedStyle(tome).getPropertyValue('--tome'));
      tomeReader.hidden = false;
      spread.scrollTop = 0;
      document.documentElement.style.overflow = 'hidden';
      tomeReader.querySelector('.tome-close').focus({ preventScroll: true });
    };

    tomes.forEach((tome) => {
      tome.querySelector('.tome-cover').addEventListener('click', (e) => {
        lastTome = tome;
        if (tome.classList.contains('is-open') || tomeReduceMotion) {
          tome.classList.add('is-open');
          openReader(tome);
          findEgg('vault', e.clientX, e.clientY);
          return;
        }
        tome.classList.add('is-unlocking');
        const r = tome.getBoundingClientRect();
        for (let i = 0; i < 10; i += 1) {
          setTimeout(() => spawnViewportStar(r.left + r.width / 2 + (Math.random() - 0.5) * 60, r.top + r.height / 2 + (Math.random() - 0.5) * 50), 250 + i * 30);
        }
        setTimeout(() => {
          tome.classList.remove('is-unlocking');
          tome.classList.add('is-open');
          openReader(tome);
          findEgg('vault', e.clientX, e.clientY);
        }, 900);
      });
    });

    tomeReader.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeReader(); });
    document.addEventListener('keydown', (e) => {
      if (tomeReader.hidden) return;
      if (e.key === 'Escape') closeReader();
      if (e.key === 'Tab') {
        // keep focus inside the open book
        const focusables = [...tomeReader.querySelectorAll('button, a[href]')];
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  // ---- Toolkit: click the cabinet doors to swing them open ----
  const cabinet = document.getElementById('cabinet');
  const cabinetDoors = document.getElementById('cabinet-doors');
  if (cabinet && cabinetDoors) {
    cabinetDoors.addEventListener('click', () => {
      if (cabinet.classList.contains('open')) return;
      cabinet.classList.add('open');
      if (!prefersReducedMotion) {
        const rect = cabinet.getBoundingClientRect();
        for (let i = 0; i < 10; i += 1) {
          setTimeout(() => spawnViewportStar(
            rect.left + rect.width / 2 + (Math.random() - 0.5) * rect.width * 0.5,
            rect.top + rect.height / 2 + (Math.random() - 0.5) * 40,
          ), i * 30);
        }
      }
    });
  }

  // ---- Toolkit: shelves of jars. Tabs switch shelves, hovering a jar shows
  // what it is for, and jars can be tapped or dragged into the cauldron ----
  const cauldron = document.getElementById('cauldron');
  const jarCabinet = document.getElementById('jar-cabinet');
  const jars = [...document.querySelectorAll('.jar')];

  if (cauldron && jarCabinet && jars.length) {
    const pot = document.getElementById('cauldron-pot');
    const picksList = document.getElementById('cauldron-picks');
    const sendLink = document.getElementById('cauldron-send');
    const clearBtn = document.getElementById('cauldron-clear');
    const hint = document.getElementById('cauldron-hint');
    const result = document.getElementById('potion-result');
    const tip = document.getElementById('jar-tip');
    const tabs = [...jarCabinet.querySelectorAll('.jar-tab')];
    const shelves = [...jarCabinet.querySelectorAll('.jar-shelf')];
    const defaultHint = hint ? hint.textContent : '';
    const picks = new Set();
    const MAX_PICKS = 12;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const CATS = {
      ai: { color: [159, 192, 136], name: 'AI & Automation', word: 'Clockwork', does: 'runs itself' },
      seo: { color: [232, 192, 125], name: 'SEO & AEO', word: 'Starlight', does: 'gets found on Google and in AI answers' },
      platforms: { color: [204, 112, 75], name: 'Platforms', word: "Builder's", does: '' },
      code: { color: [167, 138, 90], name: 'Code', word: "Alchemist's", does: 'is custom-coded where it counts' },
      design: { color: [232, 191, 174], name: 'Design', word: 'Velvet', does: 'has a look all its own' },
      hosting: { color: [111, 143, 92], name: 'Hosting', word: 'Steadfast', does: 'stays fast and safe' },
    };
    const byName = new Map(jars.map((jar) => [jar.textContent.trim(), jar]));

    // dress each button as a little glass jar
    jars.forEach((jar, i) => {
      const name = jar.textContent.trim();
      jar.dataset.tool = name;
      const c = CATS[jar.dataset.cat]?.color || [159, 192, 136];
      jar.style.setProperty('--jar', `rgb(${c.join(',')})`);
      jar.style.setProperty('--fill', `${48 + ((i * 37) % 30)}%`);
      jar.style.setProperty('--tilt', `${((i * 53) % 7) - 3}deg`);
      jar.innerHTML = `<span class="jar-lid" aria-hidden="true"></span><span class="jar-glass" aria-hidden="true"><span class="jar-liquid"></span></span><span class="jar-label">${name.replace(/\./g, '.<wbr>')}</span>`;
      jar.setAttribute('aria-pressed', 'false');
      jar.setAttribute('draggable', 'true');
      if (name.split(' ').some((w) => w.length > 10)) jar.classList.add('jar--long');
    });

    const ingredientCount = document.getElementById('ingredient-count');
    const shelfCount = document.getElementById('shelf-count');
    if (ingredientCount) ingredientCount.textContent = jars.length;
    if (shelfCount) shelfCount.textContent = shelves.length;

    // ---- shelf tabs ----
    const showShelf = (cat, focus) => {
      tabs.forEach((tab) => {
        const on = tab.dataset.cat === cat;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
        if (on && focus) tab.focus();
      });
      shelves.forEach((shelf) => { shelf.hidden = shelf.dataset.cat !== cat; });
      hideTip();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => showShelf(tab.dataset.cat));
      tab.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        showShelf(next.dataset.cat, true);
      });
    });

    // ---- the label that flips out of a jar ----
    let tipTimer = null;
    function hideTip() { if (tip) tip.hidden = true; }
    const showTip = (jar) => {
      if (!tip) return;
      clearTimeout(tipTimer);
      const inPot = picks.has(jar.dataset.tool);
      tip.innerHTML = `<p class="jar-tip-shelf">${CATS[jar.dataset.cat]?.name || ''}</p>
        <p class="jar-tip-name">${jar.dataset.tool}</p>
        <p class="jar-tip-use">${jar.dataset.use || ''}</p>
        <p class="jar-tip-do">${inPot ? '✦ In your cauldron. Tap to take it out.' : 'Tap or drag it into the cauldron'}</p>`;
      tip.style.setProperty('--tip-c', jar.style.getPropertyValue('--jar'));
      tip.hidden = false;
      const box = jarCabinet.getBoundingClientRect();
      const r = jar.getBoundingClientRect();
      const tw = tip.offsetWidth;
      let left = r.left - box.left + r.width / 2 - tw / 2;
      left = Math.max(8, Math.min(left, box.width - tw - 8));
      let top = r.top - box.top - tip.offsetHeight - 10;
      tip.classList.toggle('below', top < 6);
      if (top < 6) top = r.bottom - box.top + 10;
      tip.style.left = `${left}px`;
      tip.style.top = `${top}px`;
      tip.style.setProperty('--arrow', `${r.left - box.left + r.width / 2 - left}px`);
    };
    jars.forEach((jar) => {
      jar.addEventListener('mouseenter', () => showTip(jar));
      jar.addEventListener('focus', () => showTip(jar));
      jar.addEventListener('mouseleave', () => { tipTimer = setTimeout(hideTip, 80); });
      jar.addEventListener('blur', hideTip);
    });

    // ---- the brew: its colour is a mix of everything in the pot ----
    const brewColor = () => {
      if (!picks.size) return null;
      const sum = [0, 0, 0];
      picks.forEach((name) => {
        const c = CATS[byName.get(name)?.dataset.cat]?.color || [159, 192, 136];
        c.forEach((v, k) => { sum[k] += v; });
      });
      return `rgb(${sum.map((v) => Math.round(v / picks.size)).join(',')})`;
    };

    // a potion name and a one-line description from what is in the pot
    let recipeResult = null;
    const namePotion = () => {
      if (recipeResult) return recipeResult;
      const counts = {};
      picks.forEach((name) => { const cat = byName.get(name)?.dataset.cat; counts[cat] = (counts[cat] || 0) + 1; });
      const order = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
      const NOUNS = ['Elixir', 'Tonic', 'Draught', 'Brew'];
      const title = `The ${CATS[order[0]].word} ${NOUNS[picks.size % NOUNS.length]}`;
      const platform = [...picks].find((name) => byName.get(name)?.dataset.cat === 'platforms');
      const traits = order.map((cat) => CATS[cat].does).filter(Boolean).slice(0, 2);
      const base = platform ? `a ${platform} site` : 'a website';
      const desc = traits.length ? `${base} that ${traits.join(' and ')}` : `${base} built just for you`;
      return { title, desc: desc.charAt(0).toUpperCase() + desc.slice(1) + '.' };
    };

    let brewed = false;
    const render = () => {
      picksList.innerHTML = '';
      picks.forEach((name) => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('aria-label', `Remove ${name} from the cauldron`);
        btn.innerHTML = '<span aria-hidden="true">×</span>';
        btn.prepend(document.createTextNode(name));
        btn.addEventListener('click', () => toggle(name));
        li.appendChild(btn);
        picksList.appendChild(li);
      });

      const count = picks.size;
      cauldron.classList.toggle('has-picks', count > 0);
      const color = brewColor();
      if (color) pot?.style.setProperty('--brew', color); else pot?.style.removeProperty('--brew');
      pot?.style.setProperty('--fill', Math.min(count, 8));
      clearBtn.hidden = count === 0;
      sendLink.setAttribute('aria-disabled', count === 0 ? 'true' : 'false');

      const ready = count >= 3;
      let potion = null;
      if (ready) {
        potion = namePotion();
        result.querySelector('.potion-result-name').textContent = `✨ ${potion.title}`;
        result.querySelector('.potion-result-desc').textContent = potion.desc;
      }
      result.hidden = !ready;
      if (ready && !brewed) {
        brewed = true;
        cauldron.classList.remove('brew-over');
        void cauldron.offsetWidth;
        cauldron.classList.add('brew-over');
        if (!calm && pot) {
          const r = pot.getBoundingClientRect();
          for (let i = 0; i < 12; i += 1) {
            setTimeout(() => spawnViewportStar(r.left + r.width / 2 + (Math.random() - 0.5) * r.width, r.top + 20 + (Math.random() - 0.5) * 30), i * 40);
          }
        }
      }
      if (!ready) brewed = false;

      if (hint && !recipeResult) {
        hint.textContent = count === 0
          ? defaultHint
          : count < 3
            ? `${count} ingredient${count === 1 ? '' : 's'} bubbling. Add ${3 - count} more to see what you've brewed.`
            : 'Your potion is ready. Add more, or send the recipe my way.';
      }

      const list = [...picks].map((name) => `- ${name}`).join('\n');
      const subject = potion ? `${potion.title}: a project brewed on your Toolkit page` : 'A project brewed on your Toolkit page';
      const brewLine = potion ? `I brewed "${potion.title}": ${potion.desc}\n\n` : '';
      const body = `Hi Maya,\n\n${brewLine}I would love to build something with these ingredients:\n${list}\n\nHere is a little about what I have in mind:\n\n`;
      sendLink.href = `mailto:kalen.mayaa@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      jars.forEach((jar) => jar.setAttribute('aria-pressed', picks.has(jar.dataset.tool) ? 'true' : 'false'));
    };

    // a little jar flies along an arc from the shelf into the pot
    const fly = (jar) => new Promise((resolve) => {
      if (calm || !pot || !jar.offsetParent) { resolve(); return; }
      const from = jar.getBoundingClientRect();
      const to = pot.getBoundingClientRect();
      const ghost = document.createElement('span');
      ghost.className = 'jar-ghost';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.style.setProperty('--jar', jar.style.getPropertyValue('--jar'));
      ghost.style.left = `${from.left + from.width / 2 - 18}px`;
      ghost.style.top = `${from.top + 10}px`;
      document.body.appendChild(ghost);
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + 28 - (from.top + 10);
      const lift = Math.min(160, Math.abs(dx) * 0.35 + 70);
      const anim = ghost.animate([
        { transform: 'translate(0, 0) rotate(0) scale(1)', opacity: 1 },
        { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - lift}px) rotate(${dx > 0 ? 200 : -200}deg) scale(0.9)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) rotate(${dx > 0 ? 400 : -400}deg) scale(0.35)`, opacity: 0.2 },
      ], { duration: 540, easing: 'cubic-bezier(.4,.1,.5,1)' });
      let done = false;
      const finish = () => { if (done) return; done = true; ghost.remove(); resolve(); };
      anim.onfinish = finish;
      setTimeout(finish, 700);
    });

    const splash = () => {
      if (!pot || calm) return;
      pot.classList.remove('splash');
      void pot.offsetWidth;
      pot.classList.add('splash');
    };

    const add = async (name, animate = true) => {
      if (picks.has(name)) return;
      if (picks.size >= MAX_PICKS) { cauldronToast('The cauldron is full! Send this brew first.'); return; }
      const jar = byName.get(name);
      if (jar && animate) {
        jar.classList.add('is-flying');
        await fly(jar);
        jar.classList.remove('is-flying');
      }
      picks.add(name);
      splash();
      render();
    };
    const toggle = (name) => {
      recipeResult = null;
      recipeButtons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      if (picks.has(name)) { picks.delete(name); render(); return; }
      add(name);
      cauldronToast(`🧪 ${name} added to your cauldron`);
    };

    const cauldronToast = (text) => {
      if (!toast) return;
      const rect = cauldron.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) return;
      toast.textContent = text;
      toast.classList.add('show');
      clearTimeout(cauldronToast.timer);
      cauldronToast.timer = setTimeout(() => toast.classList.remove('show'), 1600);
    };

    jars.forEach((jar) => {
      jar.addEventListener('click', () => {
        toggle(jar.dataset.tool);
        if (window.matchMedia('(hover: none)').matches) {
          showTip(jar);
          clearTimeout(tipTimer);
          tipTimer = setTimeout(hideTip, 2600);
        } else if (!tip.hidden) {
          setTimeout(() => showTip(jar), 700);
        }
      });
      // drag a jar into the cauldron
      jar.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', jar.dataset.tool);
        e.dataTransfer.effectAllowed = 'copy';
        jar.classList.add('is-dragging');
        cauldron.classList.add('drop-ready');
        hideTip();
      });
      jar.addEventListener('dragend', () => {
        jar.classList.remove('is-dragging');
        cauldron.classList.remove('drop-ready', 'drop-over');
      });
    });
    cauldron.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      cauldron.classList.add('drop-over');
    });
    cauldron.addEventListener('dragleave', (e) => {
      if (!cauldron.contains(e.relatedTarget)) cauldron.classList.remove('drop-over');
    });
    cauldron.addEventListener('drop', (e) => {
      e.preventDefault();
      cauldron.classList.remove('drop-ready', 'drop-over');
      const name = e.dataTransfer.getData('text/plain');
      if (!byName.has(name) || picks.has(name)) return;
      recipeResult = null;
      recipeButtons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      add(name, false);
    });
    clearBtn.addEventListener('click', () => {
      picks.clear();
      recipeResult = null;
      recipeButtons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      render();
    });

    // ---- "What are you building?" recipes: Maya pulls the jars herself ----
    const RECIPES = {
      store: {
        tools: ['Shopify', 'Figma', 'Schema Markup', 'Google Analytics', 'Mailchimp', 'Zapier'],
        title: "The Shopkeeper's Elixir",
        desc: 'A Shopify store that looks like you, shows up in search, and brings buyers back.',
        line: "For an online store I'd brew Shopify for the shop, Figma for the look, Schema Markup so products show up in search, and Mailchimp to bring buyers back.",
      },
      bookings: {
        tools: ['WordPress', 'Go High Level', 'AI Chatbots', 'Zapier', 'Google Search Console'],
        title: 'The Busy Calendar Brew',
        desc: 'A site that answers questions day and night and fills your calendar for you.',
        line: "For more bookings I'd brew a WordPress site, Go High Level calendars, an AI chatbot that answers at 2am, and Zapier to send every lead where it belongs.",
      },
      found: {
        tools: ['Answer Engine Optimization', 'Google AI Overviews', 'Schema Markup', 'Core Web Vitals', 'Google Search Console', 'Ahrefs'],
        title: 'The Findability Tonic',
        desc: 'A site that ranks on Google and gets quoted by ChatGPT and AI search.',
        line: "To get found I'd brew AEO so AI search quotes you, Schema Markup so Google understands you, and Core Web Vitals so every page loads fast.",
      },
      automate: {
        tools: ['Make.com', 'n8n', 'Zapier', 'AI Agents', 'Claude API'],
        title: 'The Time-Saver Draught',
        desc: 'Automations and AI helpers that do the busywork while you do the real work.',
        line: "To automate your admin I'd brew Make.com and n8n for the workflows, AI agents to sort and follow up, and the Claude API to write the boring bits.",
      },
      course: {
        tools: ['Kajabi', 'Canva', 'ClickFunnels', 'Mailchimp', 'Zapier'],
        title: "The Teacher's Potion",
        desc: 'A course home, a funnel that fills it, and emails that keep students coming back.',
        line: "To launch a course I'd brew Kajabi for the lessons, a ClickFunnels page to sell it, Canva for the visuals, and Mailchimp to keep students engaged.",
      },
      app: {
        tools: ['Figma', 'React JS', 'Node JS', 'PostgreSQL', 'AWS', 'GitHub'],
        title: "The Builder's Brew",
        desc: 'A custom web app, designed first, built to scale, and hosted to last.',
        line: "For a custom app I'd brew Figma to design it, React and Node to build it, PostgreSQL for the data, and AWS to keep it running.",
      },
    };
    const recipeButtons = [...document.querySelectorAll('.recipe-pick')];
    let brewing = false;
    const openCabinet = () => {
      if (cabinet && !cabinet.classList.contains('open')) cabinetDoors?.click();
    };
    recipeButtons.forEach((btn) => {
      btn.addEventListener('click', async () => {
        const recipe = RECIPES[btn.dataset.recipe];
        if (!recipe || brewing) return;
        brewing = true;
        recipeButtons.forEach((b) => { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); b.disabled = true; });
        const wasClosed = cabinet && !cabinet.classList.contains('open');
        openCabinet();
        picks.clear();
        recipeResult = { title: recipe.title, desc: recipe.desc };
        if (hint) hint.textContent = 'Let me grab a few things from the shelves…';
        render();
        if (!calm && wasClosed) await new Promise((r) => setTimeout(r, 900));
        if (!calm && window.innerWidth > 800) jarCabinet.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        for (const name of recipe.tools) {
          const jar = byName.get(name);
          if (!jar) continue;
          if (calm) { picks.add(name); continue; }
          showShelf(jar.dataset.cat);
          jar.classList.add('is-chosen');
          await new Promise((r) => setTimeout(r, 260));
          jar.classList.remove('is-chosen');
          await add(name);
          await new Promise((r) => setTimeout(r, 60));
        }
        if (hint) hint.textContent = recipe.line;
        render();
        recipeButtons.forEach((b) => { b.disabled = false; });
        brewing = false;
        if (window.innerWidth <= 800) cauldron.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
      });
    });

    render();
  }

  // ---- Services: the pretend AI answer types itself out when it scrolls into view ----
  const answerTyped = document.getElementById('answer-typed');
  if (answerTyped) {
    const fullText = answerTyped.dataset.text || '';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      answerTyped.textContent = fullText;
    } else {
      let typingTimer = null;
      const typeAnswer = () => {
        clearInterval(typingTimer);
        let i = 0;
        answerTyped.textContent = '';
        typingTimer = setInterval(() => {
          i += 1;
          answerTyped.textContent = fullText.slice(0, i);
          if (i >= fullText.length) clearInterval(typingTimer);
        }, 28);
      };
      new IntersectionObserver((entries, obs) => {
        if (entries[0].isIntersecting) { typeAnswer(); obs.disconnect(); }
      }, { threshold: 0.6 }).observe(answerTyped.closest('.answer-demo'));
      answerTyped.closest('.spotlight-card')?.addEventListener('mouseenter', () => {
        if (answerTyped.textContent.length === fullText.length) typeAnswer();
      });
    }
  }

  // ---- Scroll parallax for the floating shapes & blobs ----
  const parallaxLayers = [
    ...[...document.querySelectorAll('.floaties')].map((el) => ({ el, speed: 0.14 })),
    ...[...document.querySelectorAll('.blob-layer')].map((el) => ({ el, speed: 0.07 })),
  ];

  if (parallaxLayers.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const updateParallax = () => {
      const vh = window.innerHeight;
      parallaxLayers.forEach(({ el, speed }) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > vh + 200) return;
        const centerDelta = (rect.top + rect.height / 2) - vh / 2;
        el.style.transform = `translateY(${(centerDelta * speed).toFixed(1)}px)`;
      });
    };

    let parallaxTicking = false;
    window.addEventListener('scroll', () => {
      if (!parallaxTicking) {
        window.requestAnimationFrame(() => {
          updateParallax();
          parallaxTicking = false;
        });
        parallaxTicking = true;
      }
    }, { passive: true });

    window.addEventListener('resize', updateParallax);
    updateParallax();
  }

  // ---- Floating "Email Me" button: always on, except while the big Contact
  // card on the Contact page is on screen ----
  const emailFab = document.getElementById('email-fab');
  const fabTargets = [document.getElementById('contact')].filter(Boolean);
  if (emailFab && !fabTargets.length) emailFab.classList.remove('is-hidden');

  if (emailFab && fabTargets.length && 'IntersectionObserver' in window) {
    const visibleTargets = new Set();
    const fabObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visibleTargets.add(entry.target);
        else visibleTargets.delete(entry.target);
      });
      emailFab.classList.toggle('is-hidden', visibleTargets.size > 0);
    }, { threshold: 0.25 });

    fabTargets.forEach((target) => fabObserver.observe(target));
  }

  // ---- Shared sparkle helpers ----
  const STAR_CHARS = ['✨', '⭐', '🌟'];
  const STAR_COLORS = ['var(--gold)', 'var(--green)', 'var(--gold-dark)'];
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Spawns a star fixed to the viewport (used by the cursor trail).
  const spawnViewportStar = (x, y) => {
    const star = document.createElement('span');
    star.className = 'magic-star';
    star.textContent = STAR_CHARS[Math.floor(Math.random() * STAR_CHARS.length)];
    star.style.setProperty('--star-color', STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)]);
    const size = 8 + Math.random() * 10;
    const dx = (Math.random() - 0.5) * 44;
    const dy = 18 + Math.random() * 32;
    star.style.setProperty('--size', `${size}px`);
    star.style.setProperty('--dx', `${dx}px`);
    star.style.setProperty('--dy', `${dy}px`);
    star.style.left = `${x}px`;
    star.style.top = `${y}px`;
    document.body.appendChild(star);
    setTimeout(() => star.remove(), 950);
  };

  // Spawns a small burst of sparkles anchored inside a card (used on hover).
  const spawnCardSparkle = (host, count = 3) => {
    if (prefersReducedMotion) return;
    const rect = host.getBoundingClientRect();
    for (let i = 0; i < count; i += 1) {
      const spark = document.createElement('span');
      spark.className = 'hover-spark';
      spark.textContent = STAR_CHARS[Math.floor(Math.random() * STAR_CHARS.length)];
      spark.style.setProperty('--spark-color', STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)]);
      const size = 9 + Math.random() * 8;
      const startX = 10 + Math.random() * (rect.width - 20);
      const startY = 10 + Math.random() * (rect.height - 20);
      const dx = (Math.random() - 0.5) * 30;
      const dy = -14 - Math.random() * 20;
      spark.style.setProperty('--size', `${size}px`);
      spark.style.setProperty('--dx', `${dx}px`);
      spark.style.setProperty('--dy', `${dy}px`);
      spark.style.left = `${startX}px`;
      spark.style.top = `${startY}px`;
      host.appendChild(spark);
      setTimeout(() => spark.remove(), 720);
    }
  };

  // ---- Hover sparkle bursts on interactive cards ----
  if (!prefersReducedMotion) {
    document.querySelectorAll('.sparkle-host').forEach((host) => {
      let cooldown = false;
      host.addEventListener('mouseenter', () => {
        if (cooldown) return;
        cooldown = true;
        spawnCardSparkle(host, 3);
        setTimeout(() => { cooldown = false; }, 500);
      });
    });
  }

  // ---- Footer night sky: twinkling stars, shooting stars, fortunes ----
  const footer = document.getElementById('site-footer');
  const footerStars = document.getElementById('footer-stars');

  if (footer && footerStars) {
    for (let i = 0; i < 48; i += 1) {
      const star = document.createElement('span');
      star.className = Math.random() < 0.25 ? 'footer-star glint' : 'footer-star';
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${4 + Math.random() * 90}%`;
      star.style.setProperty('--s', `${1.5 + Math.random() * 2.5}px`);
      star.style.setProperty('--d', `${2.2 + Math.random() * 3}s`);
      star.style.setProperty('--delay', `${Math.random() * -5}s`);
      footerStars.appendChild(star);
    }

    const shootStar = () => {
      if (prefersReducedMotion) return;
      const streak = document.createElement('span');
      streak.className = 'shooting-star';
      const angle = 14 + Math.random() * 22;
      const distance = 260 + Math.random() * 220;
      const rad = (angle * Math.PI) / 180;
      streak.style.left = `${Math.random() * 65}%`;
      streak.style.top = `${4 + Math.random() * 35}%`;
      streak.style.setProperty('--angle', `${angle}deg`);
      streak.style.setProperty('--tx', `${(Math.cos(rad) * distance).toFixed(0)}px`);
      streak.style.setProperty('--ty', `${(Math.sin(rad) * distance).toFixed(0)}px`);
      streak.style.setProperty('--dur', `${0.9 + Math.random() * 0.5}s`);
      footerStars.appendChild(streak);
      setTimeout(() => streak.remove(), 1600);
    };

    // an occasional ambient streak, only while the footer is on screen
    let skyTimer = null;
    const scheduleStreak = () => {
      skyTimer = setTimeout(() => { shootStar(); scheduleStreak(); }, 5000 + Math.random() * 5000);
    };
    new IntersectionObserver(([entry]) => {
      clearTimeout(skyTimer);
      if (entry.isIntersecting) scheduleStreak();
    }).observe(footer);

    const FORTUNES = [
      'A website you love is closer than you think.',
      'The stars say your next launch goes smoothly.',
      'Wish granted: fewer plugins, faster pages.',
      'Your brand is about to have a glow up.',
      'Somewhere, a perfectly aligned div awaits you.',
      'Today is a very good day to hit publish.',
      'The cosmos approves of your color palette.',
      'Great things are loading. Please stand by.',
    ];
    const SPOOKY_FORTUNES = [
      'A ghost in your inbox whispers: launch the site.',
      'The pumpkins predict a hauntingly fast homepage.',
      'Beware: your competitors will be spooked by your new site.',
      'A friendly witch says your bounce rate is about to vanish.',
      'Something wicked good this way comes. It is your launch day.',
      'The bats have spoken: more visitors are flying your way.',
    ];
    const starCatch = document.getElementById('star-catch');
    const fortuneEl = document.getElementById('footer-fortune');
    let lastFortune = -1;

    if (starCatch && fortuneEl) {
      starCatch.addEventListener('click', () => {
        const pool = isSpooky() ? SPOOKY_FORTUNES : FORTUNES;
        let pick;
        do { pick = Math.floor(Math.random() * pool.length); } while (pick === lastFortune && pool.length > 1);
        lastFortune = pick;
        fortuneEl.classList.remove('show');
        shootStar();
        spawnCardSparkle(starCatch, 6);
        setTimeout(() => {
          fortuneEl.textContent = pool[pick];
          fortuneEl.classList.add('show');
        }, prefersReducedMotion ? 0 : 450);
      });
    }

    // "Fly back up" points at the header, but the header is sticky, so the
    // browser thinks it is already in view and barely scrolls. Scroll to the
    // very top ourselves instead, then hand keyboard focus back to the header.
    const backToTop = document.getElementById('back-to-top');
    if (backToTop) {
      backToTop.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        const firstLink = document.querySelector('.site-header a');
        if (firstLink) firstLink.focus({ preventScroll: true });
        if (prefersReducedMotion) return;
        backToTop.classList.remove('flying');
        void backToTop.offsetWidth;
        backToTop.classList.add('flying');
        setTimeout(() => backToTop.classList.remove('flying'), 1200);
      });
    }
  }

  // ---- Maya's avatar (About page only): click for a fun qualification ----
  const mayaAvatar = document.getElementById('maya-avatar');
  const avatarBubble = document.getElementById('avatar-bubble');
  if (mayaAvatar && avatarBubble) {
    const FACTS = [
      '8+ years turning ideas into working websites.',
      "Bachelor's degree in Computer Science and Engineering.",
      'Fluent in WordPress, Shopify, Webflow, HubSpot, Squarespace, Wix, Kajabi and Go High Level.',
      'Comfortable in HTML, CSS, JavaScript, PHP, React and Node.',
      'Also does SEO, graphic design, marketing and automation.',
      'Currently learning new AI tools for design and automation.',
      'Believes actions speak louder than words.',
      'The magic behind Maya Magic, since day one.',
      '150+ projects shipped and counting.',
      '100% client satisfaction. Ask around.',
    ];
    const SPOOKY_FACTS = [
      'Dressed for Halloween, still shipping websites. 🎃',
      'This cape is mostly for dramatic page loads.',
      'Favorite potion: a fast website with a dash of SEO.',
      'The pumpkin is my intern. It mostly glows.',
      '150+ projects shipped, not one of them haunted. Probably.',
      "Bachelor's in Computer Science, minor in broomstick aerodynamics.",
    ];
    let avatarBubbleTimer;
    mayaAvatar.addEventListener('click', () => {
      const factPool = isSpooky() && Math.random() < 0.65 ? SPOOKY_FACTS : FACTS;
      avatarBubble.textContent = factPool[Math.floor(Math.random() * factPool.length)];
      avatarBubble.classList.remove('show');
      void avatarBubble.offsetWidth;
      avatarBubble.classList.add('show');
      clearTimeout(avatarBubbleTimer);
      avatarBubbleTimer = setTimeout(() => avatarBubble.classList.remove('show'), 5000);

      if (!prefersReducedMotion) {
        const rect = mayaAvatar.getBoundingClientRect();
        for (let i = 0; i < 8; i += 1) {
          setTimeout(() => spawnViewportStar(
            rect.left + rect.width / 2 + (Math.random() - 0.5) * rect.width * 0.7,
            rect.top + rect.height / 2 + (Math.random() - 0.5) * rect.height * 0.5,
          ), i * 30);
        }
      }
    });
  }

  // ---- About hero: Maya's eyes track the real cursor, and the whole
  // scene drifts toward it, effortlessly, no click needed ----
  const aboutHero = document.getElementById('about-top');
  const avatarEyes = document.querySelector('.maya-avatar-eyes');
  const avatarWrap = document.querySelector('.maya-avatar-wrap');
  const aboutFloaties = aboutHero ? aboutHero.querySelector('.floaties') : null;

  if (aboutHero && avatarEyes && avatarWrap && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    const EYE_RANGE = 4.5;
    const AVATAR_RANGE = 14;
    const FLOATY_RANGE = 8;

    aboutHero.addEventListener('mousemove', (e) => {
      const heroRect = aboutHero.getBoundingClientRect();
      const heroCx = heroRect.left + heroRect.width / 2;
      const heroCy = heroRect.top + heroRect.height / 2;
      const nx = Math.max(-1, Math.min(1, (e.clientX - heroCx) / (heroRect.width / 2)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - heroCy) / (heroRect.height / 2)));

      // eyes look straight at the actual pointer position
      const eyeRect = avatarEyes.getBoundingClientRect();
      const eyeCx = eyeRect.left + eyeRect.width / 2;
      const eyeCy = eyeRect.top + eyeRect.height / 2;
      const ex = e.clientX - eyeCx;
      const ey = e.clientY - eyeCy;
      const eDist = Math.hypot(ex, ey) || 1;
      const eScale = Math.min(1, eDist / 220) * EYE_RANGE;
      avatarEyes.style.transform = `translate(${(ex / eDist * eScale).toFixed(2)}px, ${(ey / eDist * eScale).toFixed(2)}px)`;

      // the whole avatar leans toward the cursor, a little
      avatarWrap.style.transform = `translate(${(nx * AVATAR_RANGE).toFixed(1)}px, ${(ny * AVATAR_RANGE * 0.6).toFixed(1)}px)`;

      // ambient props drift the opposite way, for a touch of depth
      if (aboutFloaties) {
        aboutFloaties.style.transform = `translate(${(-nx * FLOATY_RANGE).toFixed(1)}px, ${(-ny * FLOATY_RANGE).toFixed(1)}px)`;
      }
    }, { passive: true });

    aboutHero.addEventListener('mouseleave', () => {
      avatarEyes.style.transform = 'translate(0, 0)';
      avatarWrap.style.transform = 'translate(0, 0)';
      if (aboutFloaties) aboutFloaties.style.transform = 'translate(0, 0)';
    });
  }

  // ---- Services page: click a flip-card to see the back ----
  document.querySelectorAll('.flip-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      // don't flip when the click is on a link/button inside the card
      if (e.target.closest('a, button')) return;
      card.classList.toggle('flipped');
    });
  });

  // ---- The magical desk in the home hero: Maya and Wisp watch the cursor,
  // the layers drift for depth, and each object or button casts a spell ----
  const desk = document.querySelector('.magic-desk');
  if (desk) {
    const art = desk.querySelector('.magic-desk-svg');
    const caption = document.getElementById('md-caption');
    const sparkLayer = document.getElementById('md-sparks');
    const flow = document.getElementById('md-flow');
    const letter = document.getElementById('md-letter');
    const nodes = [...desk.querySelectorAll('.md-node')]; // bolt, gear, envelope: the order the letter meets them
    const chips = [...desk.querySelectorAll('.md-spells button')];
    const NS = 'http://www.w3.org/2000/svg';
    const SPELLS = {
      web: { say: 'WordPress, Shopify & more', at: [[90, 190], [510, 290]], ms: 2300 },
      design: { say: 'Logos, banners & brand kits', at: [[472, 112], [154, 412]], ms: 1700 },
      seo: { say: 'Ranking that actually shows', at: [[70, 346]], ms: 2300 },
      auto: { say: 'Zapier, Make.com & n8n', at: [[352, 68]], ms: 2300 },
    };
    const ORDER = Object.keys(SPELLS);
    let look = 0; let castTimer; let letterRun = 0; let touched = false; let current = 0;
    // the pieces of each drawn website pop in one after another
    desk.querySelectorAll('.md-page').forEach((page) => [...page.children].forEach((g, i) => { g.style.animationDelay = `${0.12 + i * 0.12}s`; }));

    const spark = (x0, y0, x1, y1, n, color) => {
      if (prefersReducedMotion) return;
      for (let i = 0; i < n; i += 1) {
        const s = document.createElementNS(NS, 'path');
        const r = 3 + Math.random() * 5;
        s.setAttribute('d', `M0 ${-r}L${r * 0.28} ${-r * 0.28}L${r} 0L${r * 0.28} ${r * 0.28}L0 ${r}L${-r * 0.28} ${r * 0.28}L${-r} 0L${-r * 0.28} ${-r * 0.28}Z`);
        s.setAttribute('fill', color || ['#e8963c', '#e8c07d', '#cc704b', '#fff3d2'][i % 4]);
        sparkLayer.appendChild(s);
        const jx = (Math.random() - 0.5) * 60; const jy = (Math.random() - 0.5) * 50;
        s.animate([
          { transform: `translate(${x0}px, ${y0}px) scale(0.3)`, opacity: 1 },
          { transform: `translate(${(x0 + x1) / 2 + jx}px, ${(y0 + y1) / 2 - 30 + jy}px) scale(1)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${x1 + jx}px, ${y1 + jy}px) scale(0)`, opacity: 0 },
        ], { duration: 700 + Math.random() * 500, delay: i * 22, easing: 'ease-out', fill: 'backwards' }).onfinish = () => s.remove();
      }
    };

    // a letter rides the dotted trail, lighting each step as it passes
    const sendLetter = () => {
      const run = ++letterRun; const len = flow.getTotalLength(); const t0 = performance.now();
      nodes.forEach((n) => n.classList.remove('is-lit'));
      const ride = (now) => {
        if (run !== letterRun) return;
        const k = Math.min(1, (now - t0) / 1900);
        const p = flow.getPointAtLength(len * k);
        letter.setAttribute('transform', `translate(${p.x} ${p.y})`);
        letter.setAttribute('opacity', k > 0.94 ? (1 - k) / 0.06 : 1);
        [0.42, 0.62, 0.8].forEach((at, i) => { if (k >= at) nodes[i].classList.add('is-lit'); });
        if (k < 1) { requestAnimationFrame(ride); return; }
        letter.setAttribute('opacity', 0);
        spark(136, 106, 120, 120, 8);
        setTimeout(() => { if (run === letterRun) nodes.forEach((n) => n.classList.remove('is-lit')); }, 900);
      };
      requestAnimationFrame(ride);
    };

    const cast = (name) => {
      const spell = SPELLS[name];
      current = ORDER.indexOf(name);
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.cast === name)));
      caption.textContent = spell.say;
      if (name === 'design') { look = (look + 1) % 4; desk.dataset.look = look; }
      if (prefersReducedMotion) return;
      clearTimeout(castTimer);
      ORDER.forEach((o) => desk.classList.remove(`cast-${o}`));
      desk.classList.remove('is-casting');
      void desk.offsetWidth; // restart the animations
      desk.classList.add(`cast-${name}`, 'is-casting');
      spell.at.forEach(([x, y]) => spark(425, 226, x, y, 12));
      letterRun += 1; letter.setAttribute('opacity', 0); nodes.forEach((n) => n.classList.remove('is-lit'));
      if (name === 'auto') sendLetter();
      castTimer = setTimeout(() => desk.classList.remove(`cast-${name}`, 'is-casting'), spell.ms);
    };
    // Webster the spider leaps out of the drawer at the screen, hangs there for
    // a moment, then hauls himself up and away on his thread
    let websterBusy = false;
    const WEBSTER = `<svg viewBox="0 0 400 400"><path d="M200 130V-900" stroke="#fdf6e9" stroke-width="3" opacity="0.9"/>
      <g class="webster-legs"><g><path d="M160 190C110 150 90 110 40 120L10 70M155 225C100 225 80 250 40 250L8 300"/><path d="M240 190C290 150 310 110 360 120L390 70M245 225C300 225 320 250 360 250L392 300"/></g>
      <g><path d="M155 205C100 190 70 180 30 190L0 180M165 245C130 275 120 310 80 330L70 385"/><path d="M245 205C300 190 330 180 370 190L400 180M235 245C270 275 280 310 320 330L330 385"/></g></g>
      <ellipse cx="200" cy="150" rx="66" ry="60" fill="#2b1a0e"/><path d="M200 112l9 22 22 9-22 9-9 22-9-22-22-9 22-9Z" fill="#cc704b"/>
      <circle cx="200" cy="232" r="62" fill="#20130a"/><path d="M150 200l-10-14M164 186l-6-16M250 200l10-14M236 186l6-16" stroke="#20130a" stroke-width="5" stroke-linecap="round"/>
      <circle cx="176" cy="226" r="23" fill="#fff8e6"/><circle cx="226" cy="226" r="25" fill="#fff8e6"/><circle cx="178" cy="229" r="9" fill="#20130a"/><circle cx="224" cy="229" r="9" fill="#20130a"/><circle cx="152" cy="200" r="8" fill="#fff8e6"/><circle cx="250" cy="199" r="8" fill="#fff8e6"/><circle cx="153" cy="201" r="3.5" fill="#20130a"/><circle cx="249" cy="200" r="3.5" fill="#20130a"/>
      <path d="M168 262q32 26 64 0q-6 24-32 25q-26-1-32-25Z" fill="#7a1f2c"/><path d="M180 268l5 15 7-12ZM220 268l-5 15-7-12Z" fill="#fff8e6"/></svg>`;
    const openDrawer = (drawer) => {
      if (websterBusy) return;
      websterBusy = true;
      drawer.classList.add('is-open');
      const done = () => { drawer.classList.remove('is-open'); websterBusy = false; };
      if (prefersReducedMotion) {
        // no leaping for people who ask for less motion: just the eyes
        caption.textContent = 'Someone lives in there. Best leave him be.';
        setTimeout(done, 2500);
        return;
      }
      caption.textContent = 'Hm. What was that?';
      setTimeout(() => {
        const box = drawer.getBoundingClientRect();
        const el = document.createElement('div');
        el.className = 'webster';
        el.setAttribute('aria-hidden', 'true');
        el.innerHTML = WEBSTER;
        document.body.appendChild(el);
        const from = `translate(${box.left + box.width / 2 - window.innerWidth / 2}px, ${box.top + 10 - window.innerHeight * 0.46}px) scale(0.04)`;
        const leap = el.animate([
          { transform: from, offset: 0, easing: 'cubic-bezier(.5,0,.9,.6)' },
          { transform: 'translate(0, 0) scale(1.18) rotate(-4deg)', offset: 0.16 },
          { transform: 'translate(-12px, 6px) scale(1.05) rotate(4deg)', offset: 0.22 },
          { transform: 'translate(10px, -4px) scale(1.1) rotate(-3deg)', offset: 0.28 },
          { transform: 'translate(0, 0) scale(1) rotate(0deg)', offset: 0.36 },
          { transform: 'translate(0, 0) scale(1) rotate(0deg)', offset: 0.68, easing: 'ease-in' },
          { transform: 'translate(0, 5vh) scale(0.94)', offset: 0.76, easing: 'cubic-bezier(.6,0,.9,.5)' },
          { transform: 'translate(0, -120vh) scale(0.8)', offset: 1 },
        ], { duration: 2100, fill: 'both' });
        setTimeout(() => { caption.textContent = "Boo! That's Webster. He's in web development too."; }, 700);
        leap.onfinish = () => { el.remove(); done(); };
      }, 1050);
    };
    const play = {
      moon: () => { desk.classList.toggle('is-night'); spark(280, 130, 280, 90, 14, '#f3dfae'); },
      drawer: openDrawer,
      wisp: () => {
        const cat = desk.querySelector('.md-wisp');
        cat.classList.remove('is-happy'); void cat.getBoundingClientRect(); cat.classList.add('is-happy');
        spark(484, 380, 490, 330, 10, '#e07f5b');
        caption.textContent = ['Purrr. Approved by Wisp.', 'Wisp handles quality control.', 'More of that, please.'][Math.floor(Math.random() * 3)];
      },
    };
    const act = (el) => {
      touched = true;
      if (el.dataset.cast) cast(el.dataset.cast); else play[el.dataset.play](el);
    };
    desk.addEventListener('click', (e) => {
      const el = e.target.closest('[data-cast], [data-play]');
      if (!el) return;
      e.stopPropagation();
      act(el);
    });
    art.addEventListener('keydown', (e) => {
      const el = e.target.closest('[data-play]');
      if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); act(el); }
    });

    if (!prefersReducedMotion) {
      // until someone plays with it, the desk shows off one spell at a time
      let seen = false;
      new IntersectionObserver((en) => {
        seen = en[0].isIntersecting;
        art.classList.toggle('is-asleep', !seen); // no animation cost off screen
      }, { threshold: 0.25 }).observe(art);
      setInterval(() => {
        if (seen && !touched && !document.hidden && !desk.matches(':hover')) cast(ORDER[(current + 1) % ORDER.length]);
      }, 5000);

      if (window.matchMedia('(hover: hover)').matches) {
        const layers = [...desk.querySelectorAll('.md-layer')];
        const eyes = [...desk.querySelectorAll('.md-look')];
        let queued = false; let mx = 0; let my = 0;
        window.addEventListener('pointermove', (e) => {
          mx = e.clientX; my = e.clientY;
          if (queued || !seen) return;
          queued = true;
          requestAnimationFrame(() => {
            queued = false;
            const r = art.getBoundingClientRect();
            const dx = Math.max(-1, Math.min(1, (mx - r.left - r.width / 2) / r.width));
            const dy = Math.max(-1, Math.min(1, (my - r.top - r.height / 2) / r.height));
            layers.forEach((l) => { l.style.transform = `translate(${(dx * l.dataset.depth).toFixed(1)}px, ${(dy * l.dataset.depth * 0.6).toFixed(1)}px)`; });
            eyes.forEach((g) => {
              const b = g.getBoundingClientRect(); const a = Math.atan2(my - b.top, mx - b.left);
              g.style.transform = `translate(${(Math.cos(a) * 3).toFixed(1)}px, ${(Math.sin(a) * 2.4).toFixed(1)}px)`;
            });
          });
        });
      }
    }
  }

  // ---- Footer night sky: stars drift together into the outline of a
  // website (or a Christmas tree in Christmas mode),
  // and the cursor leaves a sparkle trail. Runs in every page footer ----
  const skyHost = document.querySelector('.site-footer');
  const skyCanvas = document.getElementById('sky-canvas');
  const skyStage = document.getElementById('sky-stage');
  if (skyHost && skyCanvas && skyStage && skyCanvas.getContext) {
    const ctx = skyCanvas.getContext('2d');
    const COLORS = ['#fdf6e9', '#e8c07d', '#e8c07d', '#9fc088', '#cc704b'];
    let W = 0; let H = 0; let dpr = 1;
    let dust = [];      // background twinkles
    let snow = [];      // Christmas snowflakes
    let shape = [];     // stars that form the picture
    let lines = [];     // [a, b, colour] links between shape stars
    let trail = [];     // cursor sparkles
    let shooting = null;
    let mouse = null;
    let start = 0;
    let running = false;
    let topStar = null; // the tree's star, once it is lit
    let bursts = [];    // New Year fireworks over the footer
    let nextBurst = 0;
    const skyBurst = (x, y, now) => {
      const main = ['#e8c07d', '#ff9d6e', '#ff7f92', '#b7e09c', '#9fd4f5', '#d9b3ff'][Math.floor(Math.random() * 6)];
      const n = 44; const reach = 46 + Math.random() * 46;
      bursts.push({ x, y, born: now, c: main, rays: Array.from({ length: n }, (_, i) => ({ a: (i / n) * Math.PI * 2, d: reach * (i % 2 ? 1 : 0.62) * (0.85 + Math.random() * 0.2) })) });
    };
    const FORM_MS = 2600;
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    // pictures, in 0..1 units of the stage box
    const rect = (x1, y1, x2, y2) => [[x1, y1], [x2, y1], [x2, y2], [x1, y2], [x1, y1]];
    const GOLD = '#e8c07d';
    const WEBSITE = {
      polys: [
        rect(0, 0, 1, 1),                                   // browser window
        [[0, 0.13], [1, 0.13]],                             // toolbar
        [[0.07, 0.29], [0.52, 0.29]],                       // headline
        [[0.07, 0.38], [0.4, 0.38]],
        rect(0.07, 0.48, 0.27, 0.57),                       // button
        rect(0.6, 0.24, 0.93, 0.6),                         // image
        [[0.6, 0.6], [0.69, 0.45], [0.76, 0.53], [0.84, 0.38], [0.93, 0.6]],
        rect(0.07, 0.7, 0.3, 0.9),                          // three cards
        rect(0.385, 0.7, 0.615, 0.9),
        rect(0.7, 0.7, 0.93, 0.9),
      ].map((p) => ({ p, line: GOLD })),
      dots: [[0.045, 0.065], [0.085, 0.065], [0.125, 0.065]].map(([x, y]) => ({ x, y }))
        .concat([{ x: 0.865, y: 0.33, kind: 'moon', c: GOLD }]),
    };
    const TREE = {
      polys: [
        { // the tree: three tiers and a trunk
          p: [[0.5, 0.13], [0.6, 0.33], [0.555, 0.33], [0.665, 0.56], [0.605, 0.56], [0.73, 0.82],
            [0.55, 0.82], [0.55, 0.95], [0.45, 0.95], [0.45, 0.82], [0.27, 0.82], [0.395, 0.56],
            [0.335, 0.56], [0.445, 0.33], [0.4, 0.33], [0.5, 0.13]],
          c: '#9fc088', line: '#9fc088',
        },
        { p: [[0.43, 0.29], [0.5, 0.315], [0.565, 0.29]], c: GOLD, line: GOLD },          // garlands
        { p: [[0.39, 0.47], [0.5, 0.515], [0.615, 0.47]], c: GOLD, line: GOLD },
        { p: [[0.335, 0.72], [0.5, 0.775], [0.67, 0.72]], c: GOLD, line: GOLD },
      ],
      dots: [
        [0.49, 0.22, '#cc704b'], [0.46, 0.41, '#fdf6e9'], [0.56, 0.4, '#cc704b'], [0.43, 0.6, GOLD],
        [0.53, 0.63, '#cc704b'], [0.62, 0.62, '#fdf6e9'], [0.38, 0.68, '#cc704b'], [0.47, 0.7, '#fdf6e9'],
        [0.58, 0.7, GOLD], [0.64, 0.79, '#cc704b'], [0.41, 0.79, GOLD],
      ].map(([x, y, c]) => ({ x, y, c, kind: 'ornament' }))
        .concat([{ x: 0.5, y: 0.075, kind: 'topstar', c: GOLD }]),
    };
    // the new year written in stars, under one big star
    const DIGITS = {
      0: [[0.2, 0], [0.8, 0], [1, 0.2], [1, 0.8], [0.8, 1], [0.2, 1], [0, 0.8], [0, 0.2], [0.2, 0]],
      1: [[0.15, 0.2], [0.55, 0], [0.55, 1]],
      2: [[0, 0.22], [0.22, 0], [0.8, 0], [1, 0.2], [1, 0.4], [0, 1], [1, 1]],
      3: [[0, 0], [1, 0], [0.45, 0.42], [1, 0.62], [0.85, 1], [0, 1]],
      4: [[0.75, 1], [0.75, 0], [0, 0.7], [1, 0.7]],
      5: [[1, 0], [0.1, 0], [0, 0.45], [0.8, 0.45], [1, 0.65], [0.8, 1], [0, 1]],
      6: [[0.8, 0], [0.1, 0.5], [0, 0.8], [0.25, 1], [0.8, 1], [1, 0.75], [0.8, 0.5], [0.1, 0.5]],
      7: [[0, 0], [1, 0], [0.35, 1]],
      8: [[0.5, 0.46], [0.1, 0.22], [0.5, 0], [0.9, 0.22], [0.5, 0.46], [0, 0.76], [0.5, 1], [1, 0.76], [0.5, 0.46]],
      9: [[0.9, 0.5], [0.2, 0.5], [0, 0.25], [0.25, 0], [0.8, 0], [1, 0.2], [0.9, 0.5], [0.3, 1]],
    };
    const YEAR = {
      step: 14,
      polys: String(newYear).split('').map((d, i) => ({
        p: DIGITS[d].map(([x, y]) => [0.02 + i * 0.255 + x * 0.195, 0.4 + y * 0.42]),
        c: i % 2 ? '#fdf6e9' : GOLD, line: GOLD,
      })),
      dots: [[0.1, 0.24, '#cc704b'], [0.27, 0.14, '#9fc088'], [0.73, 0.14, '#cc704b'], [0.9, 0.24, '#9fc088'], [0.2, 0.95, '#9fc088'], [0.5, 0.95, '#cc704b'], [0.8, 0.95, GOLD]]
        .map(([x, y, c]) => ({ x, y, c, kind: 'ornament' }))
        .concat([{ x: 0.5, y: 0.16, kind: 'topstar', c: GOLD }]),
    };
    const picture = () => (isNye() ? YEAR : isXmas() ? TREE : WEBSITE);

    const buildTargets = () => {
      const hr = skyHost.getBoundingClientRect();
      const sr = skyStage.getBoundingClientRect();
      const ox = sr.left - hr.left; const oy = sr.top - hr.top;
      const sw = sr.width; const sh = sr.height;
      const pts = []; const segs = [];
      const pic = picture();
      const step = pic.step || Math.max(20, sw / 12);
      pic.polys.forEach(({ p: poly, c, line }) => {
        const first = pts.length;
        let prev = -1;
        for (let i = 0; i < poly.length - 1; i += 1) {
          const [ax, ay] = poly[i]; const [bx, by] = poly[i + 1];
          const len = Math.hypot((bx - ax) * sw, (by - ay) * sh);
          const n = Math.max(1, Math.round(len / step));
          for (let k = (i === 0 ? 0 : 1); k <= n; k += 1) {
            const t = k / n;
            // a closed shape ends where it began: link back to its first star
            const closing = i === poly.length - 2 && k === n && poly[0][0] === bx && poly[0][1] === by;
            let idx = first;
            if (!closing) {
              idx = pts.length;
              pts.push({ x: ox + (ax + (bx - ax) * t) * sw, y: oy + (ay + (by - ay) * t) * sh, big: k === 0 || k === n, c });
            }
            if (prev >= 0) segs.push([prev, idx, line]);
            prev = idx;
          }
        }
      });
      pic.dots.forEach((d) => pts.push({ x: ox + d.x * sw, y: oy + d.y * sh, big: true, kind: d.kind, c: d.c }));
      return { pts, segs };
    };

    // where each star is drawn right now, so a new picture can start from there
    let lastPos = [];
    const reshape = (fromCurrent) => {
      const { pts, segs } = buildTargets();
      lines = segs;
      shape = pts.map((p, i) => {
        const from = fromCurrent && lastPos.length ? lastPos[i % lastPos.length] : null;
        return {
          tx: p.x, ty: p.y, big: p.big, kind: p.kind,
          sx: from ? from.x : Math.random() * W, sy: from ? from.y : Math.random() * H,
          d: Math.random() * 0.35,
          c: p.c || COLORS[i % COLORS.length],
          p: Math.random() * Math.PI * 2,
          ox: 0, oy: 0,
        };
      });
    };

    const resize = (fresh) => {
      const r = skyHost.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      skyCanvas.width = Math.round(W * dpr); skyCanvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(220, (W * H) / 6500));
      dust = Array.from({ length: count }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        r: 0.4 + Math.random() * 1.1,
        c: Math.random() < 0.75 ? '#fdf6e9' : GOLD,
        p: Math.random() * Math.PI * 2, s: 0.6 + Math.random() * 1.6,
      }));
      snow = Array.from({ length: Math.round(Math.min(90, (W * H) / 14000)) }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        r: 0.8 + Math.random() * 2.2, v: 14 + Math.random() * 26, p: Math.random() * Math.PI * 2,
      }));
      if (fresh) reshape(false);
      else if (buildTargets().pts.length !== shape.length) reshape(true); // a new size can need more or fewer stars
      else {
        // keep finished stars in place: just move their targets
        const { pts, segs } = buildTargets();
        lines = segs;
        shape.forEach((s, i) => { if (pts[i]) { s.tx = pts[i].x; s.ty = pts[i].y; s.sx = pts[i].x; s.sy = pts[i].y; } });
      }
    };

    const starPath = (x, y, outer, inner) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 ? inner : outer;
        ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.closePath();
    };
    const flakePath = (x, y, r) => {
      ctx.beginPath();
      for (let i = 0; i < 3; i += 1) {
        const a = (i * Math.PI) / 3;
        ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
        ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
    };

    let lastNow = 0;
    const draw = (now) => {
      const t = now - start;
      const dt = Math.min(0.05, (now - (lastNow || now)) / 1000);
      lastNow = now;
      const xmas = isXmas();
      ctx.clearRect(0, 0, W, H);
      // background twinkles
      dust.forEach((s) => {
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(now / 1000 * s.s + s.p));
        ctx.globalAlpha = a;
        ctx.fillStyle = s.c;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      });
      // gentle snow, only in Christmas mode
      if (xmas) {
        ctx.fillStyle = '#fdf6e9';
        snow.forEach((f) => {
          f.y += f.v * dt;
          f.x += Math.sin(now / 1500 + f.p) * 0.25;
          if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
          ctx.globalAlpha = 0.35 + f.r * 0.15;
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
        });
      }
      // New Year fireworks bloom behind the picture
      if (isNye() && !prefersReducedMotion) {
        if (now > nextBurst) {
          if (bursts.length < 4) skyBurst(W * (0.06 + Math.random() * 0.88), H * (0.12 + Math.random() * 0.4), now);
          nextBurst = now + 900 + Math.random() * 1300;
        }
        bursts = bursts.filter((b) => now - b.born < 1900);
        ctx.lineCap = 'round'; ctx.lineWidth = 1.8;
        bursts.forEach((b) => {
          const age = Math.max(0, (now - b.born) / 1900);
          const out = 1 - Math.pow(1 - age, 3); const tail = 1 - Math.pow(1 - Math.max(0, age - 0.07), 3);
          const drop = age * age * 34;
          ctx.globalAlpha = (1 - age) * 0.8; ctx.strokeStyle = b.c;
          ctx.beginPath();
          b.rays.forEach((r) => {
            const cx = Math.cos(r.a) * r.d; const cy = Math.sin(r.a) * r.d;
            ctx.moveTo(b.x + cx * tail, b.y + cy * tail + drop * 0.8); ctx.lineTo(b.x + cx * out, b.y + cy * out + drop);
          });
          ctx.stroke();
        });
      }
      // the picture
      const pos = shape.map((s) => {
        const k = ease(Math.min(1, Math.max(0, (t / FORM_MS - s.d) / (1 - 0.35))));
        let x = s.sx + (s.tx - s.sx) * k + Math.sin(now / 1400 + s.p) * 1.2 * k;
        let y = s.sy + (s.ty - s.sy) * k + Math.cos(now / 1700 + s.p) * 1.2 * k;
        if (mouse && s.kind !== 'topstar') {
          const dx = x - mouse.x; const dy = y - mouse.y; const dist = Math.hypot(dx, dy);
          const push = dist < 90 ? (1 - dist / 90) * 10 : 0;
          s.ox += ((dist ? dx / dist : 0) * push - s.ox) * 0.15;
          s.oy += ((dist ? dy / dist : 0) * push - s.oy) * 0.15;
        } else { s.ox *= 0.9; s.oy *= 0.9; }
        x += s.ox; y += s.oy;
        return { x, y, k };
      });
      lastPos = pos;
      const lineAlpha = Math.min(1, Math.max(0, (t - FORM_MS * 0.75) / 900));
      if (lineAlpha > 0) {
        ctx.lineWidth = 1;
        const byColor = {};
        lines.forEach(([a, b, c]) => { (byColor[c] = byColor[c] || []).push([a, b]); });
        Object.entries(byColor).forEach(([c, segs]) => {
          ctx.globalAlpha = (c === GOLD ? 0.38 : 0.5) * lineAlpha;
          ctx.strokeStyle = c;
          ctx.beginPath();
          segs.forEach(([a, b]) => { ctx.moveTo(pos[a].x, pos[a].y); ctx.lineTo(pos[b].x, pos[b].y); });
          ctx.stroke();
        });
      }
      topStar = null;
      shape.forEach((s, i) => {
        const { x, y } = pos[i];
        const tw = 0.6 + 0.4 * Math.sin(now / 700 + s.p);
        ctx.fillStyle = s.c;
        if (s.kind === 'topstar') {
          // lights up last, then glows and slowly turns
          const lit = lineAlpha;
          if (lit <= 0) return;
          const glow = ctx.createRadialGradient(x, y, 0, x, y, 46);
          glow.addColorStop(0, `rgba(248, 226, 176, ${0.55 * lit})`);
          glow.addColorStop(1, 'rgba(248, 226, 176, 0)');
          ctx.globalAlpha = 1; ctx.fillStyle = glow;
          ctx.beginPath(); ctx.arc(x, y, 46, 0, Math.PI * 2); ctx.fill();
          ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(now / 1800) * 0.12);
          ctx.globalAlpha = lit; ctx.fillStyle = '#f8e2b0';
          starPath(0, 0, 13 + tw * 1.5, 5.5); ctx.fill();
          ctx.restore();
          topStar = { x, y };
          return;
        }
        const r = s.kind === 'moon' ? 5 : s.kind === 'ornament' ? 3.6 : (s.big ? 2.4 : 1.5);
        ctx.globalAlpha = 0.25 * tw;
        ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.75 + 0.25 * tw;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      });
      // a shooting star every so often
      if (!shooting && t > FORM_MS && Math.random() < 0.004) {
        shooting = { x: Math.random() * W * 0.6, y: Math.random() * H * 0.3, born: now };
      }
      if (shooting) {
        const age = (now - shooting.born) / 900;
        if (age >= 1) shooting = null;
        else {
          const x = shooting.x + age * 340; const y = shooting.y + age * 120;
          const g = ctx.createLinearGradient(x - 90, y - 32, x, y);
          g.addColorStop(0, 'rgba(232,192,125,0)'); g.addColorStop(1, 'rgba(253,246,233,0.9)');
          ctx.globalAlpha = 1 - age;
          ctx.strokeStyle = g; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(x - 90, y - 32); ctx.lineTo(x, y); ctx.stroke();
        }
      }
      // cursor trail (and the top-star burst): sparkles, or snowflakes at Christmas
      trail = trail.filter((p) => now - p.born < (p.life || 900));
      trail.forEach((p) => {
        const life = p.life || 900;
        const age = (now - p.born) / life;
        ctx.globalAlpha = (1 - age) * 0.9;
        const r = p.r * (1 - age * 0.6);
        const x = p.x + p.vx * age * (p.life ? 90 : 30); const y = p.y + (p.vy !== undefined ? p.vy * age * 90 : age * 26);
        if (xmas && !isNye() && !p.life) {
          ctx.strokeStyle = '#fdf6e9'; ctx.lineWidth = 1.2;
          flakePath(x, y, r * 2.2); ctx.stroke();
          return;
        }
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.moveTo(x, y - r * 2.2); ctx.lineTo(x + r * 0.6, y - r * 0.6); ctx.lineTo(x + r * 2.2, y);
        ctx.lineTo(x + r * 0.6, y + r * 0.6); ctx.lineTo(x, y + r * 2.2); ctx.lineTo(x - r * 0.6, y + r * 0.6);
        ctx.lineTo(x - r * 2.2, y); ctx.lineTo(x - r * 0.6, y - r * 0.6); ctx.closePath(); ctx.fill();
      });
      ctx.globalAlpha = 1;
    };

    const loop = (now) => {
      if (!running) return;
      draw(now);
      requestAnimationFrame(loop);
    };
    const play = () => { if (!running && !prefersReducedMotion) { running = true; requestAnimationFrame(loop); } };
    const pause = () => { running = false; };

    resize(true);
    if (prefersReducedMotion) {
      start = -FORM_MS * 3;
      draw(performance.now());
    } else {
      // the stars only start gathering once the footer scrolls into view
      let started = false;
      new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting && !started) { started = true; resize(true); start = performance.now(); }
          if (en.isIntersecting && !document.hidden) play(); else pause();
        });
      }, { threshold: 0.15 }).observe(skyHost);
      document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));
      skyHost.addEventListener('pointermove', (e) => {
        const r = skyHost.getBoundingClientRect();
        mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
        if (e.pointerType === 'mouse' && trail.length < 60) {
          trail.push({ x: mouse.x, y: mouse.y, born: performance.now(), r: 1.6 + Math.random() * 2.2, vx: Math.random() - 0.5, c: COLORS[Math.floor(Math.random() * COLORS.length)] });
        }
      });
      skyHost.addEventListener('pointerleave', () => { mouse = null; });
    }

    // click the star on top of the tree for a burst of sparkles
    skyHost.addEventListener('click', (e) => {
      if (!topStar || prefersReducedMotion) return;
      const r = skyHost.getBoundingClientRect();
      const x = e.clientX - r.left; const y = e.clientY - r.top;
      if (Math.hypot(x - topStar.x, y - topStar.y) > 30) return;
      const now = performance.now();
      if (isNye()) for (let i = 0; i < 5; i += 1) skyBurst(W * (0.1 + i * 0.2), H * (0.14 + Math.random() * 0.36), now + i * 160);
      for (let i = 0; i < 26; i += 1) {
        const a = Math.random() * Math.PI * 2;
        trail.push({ x: topStar.x, y: topStar.y, born: now, life: 1200, r: 1.5 + Math.random() * 2.5, vx: Math.cos(a) * (0.6 + Math.random()), vy: Math.sin(a) * (0.6 + Math.random()), c: COLORS[i % COLORS.length] });
      }
    });
    skyHost.addEventListener('pointermove', (e) => {
      if (!topStar) { skyHost.style.cursor = ''; return; }
      const r = skyHost.getBoundingClientRect();
      skyHost.style.cursor = Math.hypot(e.clientX - r.left - topStar.x, e.clientY - r.top - topStar.y) < 30 ? 'pointer' : '';
    });

    // switching Christmas mode on or off re-forms the stars into the new picture
    document.addEventListener('maya:season', () => {
      reshape(true);
      start = performance.now();
      if (prefersReducedMotion) { start = -FORM_MS * 3; draw(performance.now()); }
    });

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const w = skyHost.getBoundingClientRect().width;
        if (Math.abs(w - W) < 2 && !prefersReducedMotion) return; // ignore mobile URL-bar height jitter
        resize(false);
        if (prefersReducedMotion) draw(performance.now());
      }, 150);
    });
  }

  // ---- Brand-mark easter egg: click it to cast a little spell ----
  const brandMark = document.querySelector('.brand');
  const toast = document.getElementById('magic-toast');
  if (brandMark && !prefersReducedMotion) {
    let toastTimer;
    brandMark.addEventListener('click', () => {
      const rect = brandMark.getBoundingClientRect();
      for (let i = 0; i < 10; i += 1) {
        setTimeout(() => spawnViewportStar(
          rect.left + rect.width / 2 + (Math.random() - 0.5) * 30,
          rect.top + rect.height / 2 + (Math.random() - 0.5) * 20,
        ), i * 30);
      }
      if (toast) {
        toast.textContent = '✨ Magic cast!';
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 1400);
      }
    });
  }

  // ---- Magic wand cursor with a trailing sparkle of stars ----
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  if (isFinePointer && !prefersReducedMotion) {
    const cursor = document.createElement('div');
    cursor.className = 'magic-cursor';
    cursor.textContent = '🪄';
    cursor.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cursor);
    document.documentElement.classList.add('has-wand');

    let lastX = window.innerWidth / 2;
    let lastY = window.innerHeight / 2;
    let lastSpawn = 0;
    const SPAWN_INTERVAL = 45;

    const TIP_X = 22.5;
    const TIP_Y = 7.5;
    const positionCursor = (x, y) => {
      // the wand pivots on its tip (TIP_X, TIP_Y inside the emoji), which is
      // pinned to the real click point, then leans left like a pointer
      cursor.style.transform = `translate(${x - TIP_X}px, ${y - TIP_Y}px) rotate(-68deg)`;
    };
    positionCursor(lastX, lastY);

    window.addEventListener('mousemove', (e) => {
      lastX = e.clientX;
      lastY = e.clientY;

      // Over the header, hide the wand entirely and let the real pointer
      // show through — nav links are the most important click target on
      // the site and deserve zero ambiguity about where the click lands.
      // Text fields keep their own I-beam cursor too, so the wand steps aside.
      if (e.target.closest('.site-header, input, textarea, select')) {
        cursor.style.opacity = '0';
        return;
      }
      cursor.style.opacity = '1';
      positionCursor(lastX, lastY);

      const now = performance.now();
      if (now - lastSpawn < SPAWN_INTERVAL) return;
      lastSpawn = now;
      spawnViewportStar(lastX, lastY);
    }, { passive: true });

    window.addEventListener('mousedown', () => {
      for (let i = 0; i < 6; i += 1) {
        setTimeout(() => spawnViewportStar(lastX, lastY), i * 20);
      }
    });

    document.addEventListener('mouseleave', () => { cursor.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { cursor.style.opacity = '1'; });
  }

  // ---- Magnetic buttons: nudge toward the cursor when it's nearby ----
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    const PULL_RADIUS = 70;
    const PULL_STRENGTH = 0.35;

    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > PULL_RADIUS + rect.width / 2) return;
        btn.style.transform = `translate(${(dx * PULL_STRENGTH).toFixed(1)}px, ${(dy * PULL_STRENGTH).toFixed(1)}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }

  // ---- Wisp: a floating companion on every page, with a speech bubble ----
  const wisp = document.getElementById('wisp');
  const wispBubble = document.getElementById('wisp-bubble');
  if (wisp && wispBubble) {
    const WISP_LINES = [
      'Meow. I mean, greetings, traveler. 🐈‍⬛',
      'You found me! That is worth at least 10 magic points. ✨',
      'I once turned a client bug into a "feature." True story.',
      'Psst, the Spellbook is this way. If you dare. 📖',
      'Maya says hi. I say nothing, I am a cat.',
      'Fun fact: I have opinions about Comic Sans.',
      'Still here. Still magic. Carry on. 🪄',
      'Just floating here, guarding the portfolio.',
      'Eight years of magic and I have seen things.',
      'Don’t mind me. I am load-bearing decoration.',
      'I do not do tricks. I do spells. Big difference.',
      'Nine lives, zero of them spent debugging CSS.',
      'This whole site runs on vibes and a little bit of code.',
      'I would high-five you, but, paws.',
      'Somewhere a wand is casting spells. Probably nearby.',
      'Rumor has it I am the real web developer here.',
      'Click around. The spellbook does not bite. Much.',
      'I have been awake this whole time, watching.',
      'Magic tip: hover over everything. Everything.',
      'You seem like someone who reads the fine print. Respect.',
      'The wand cursor and I are old friends.',
      'Ten out of ten cats recommend this portfolio.',
      'I guard this corner. It is a very important job.',
      'Between us, the toolkit page has the best snacks.',
    ];
    const SPOOKY_WISP_LINES = [
      'Boo. Did I scare you? I am a black cat, it is literally my season. 🎃',
      'Happy Halloween! I am dressed as a cat. Very original, I know.',
      'Psst, a pumpkin is hiding somewhere on this site. I did not tell you.',
      'Trick or treat? I accept treats. The trick is my outfit.',
      'The bats in the footer owe me rent.',
      'I tried to carve a pumpkin. It carved me a website instead.',
      'Witch hat: borrowed. Attitude: my own. 🧙',
    ];
    const THANKS_WISP_LINES = [
      'Happy Thanksgiving! I am thankful for naps, sunbeams, and you. 🍁',
      'Do you like my pilgrim hat? It took me four naps to put on.',
      'Leaves keep falling on this website. Catch 5 of them, I dare you. 🍂',
      'I would like the turkey, please. All of it.',
      'Psst, Maya is doing free homepage audits until Dec 6. The Contact page has the details.',
      'Grateful for a warm laptop to sleep on. Maya calls it "her work".',
      'I will not chase the falling leaves. I will not chase the falling leaves. I will.',
    ];
    const XMAS_WISP_LINES = [
      'I asked Santa for faster page speeds. And tuna. Mostly tuna. 🎄',
      'Do you like my Santa hat? It keeps falling over one eye. I am still festive.',
      'Psst, click the star on top of the tree down in the footer. ✨',
      'I have been very good this year. Please do not check the curtains.',
      'Maya is wrapping up websites. I am wrapping myself in the wrapping paper.',
      'The string lights are not a toy. I have been told this several times.',
      'Snow is just the sky sprinkling glitter on the website. ❄️',
    ];
    const NYE_WISP_LINES = [
      `My resolution for ${newYear}: more naps. I am already ahead of schedule.`,
      'Do you like my party hat? I have been told it is not a snack. 🎉',
      'Click an empty spot at the top of the page. Go on. I will cover my ears. ✨',
      'Psst, click the big star above the year, down in the footer. ✨',
      `Maya is giving away the first gift of ${newYear}. It is a free website audit. I wanted tuna.`,
      'I stayed up until midnight. I also stayed up until noon.',
      'New year, new website? I know someone. She feeds me.',
    ];
    // in a holiday season Wisp mostly talks about the holiday, with the odd usual line
    const pickWispLine = () => {
      let pool = WISP_LINES;
      if (isSpooky() && Math.random() < 0.7) pool = SPOOKY_WISP_LINES;
      else if (isThanks() && Math.random() < 0.7) pool = THANKS_WISP_LINES;
      else if (isNye() && Math.random() < 0.7) pool = NYE_WISP_LINES;
      else if (isXmas() && Math.random() < 0.7) pool = XMAS_WISP_LINES;
      return pool[Math.floor(Math.random() * pool.length)];
    };

    let bubbleTimer;
    const showWispBubble = (text) => {
      wispBubble.textContent = text;
      wispBubble.classList.add('show');
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(() => wispBubble.classList.remove('show'), 5000);
    };

    wisp.addEventListener('click', () => {
      const rect = wisp.getBoundingClientRect();
      if (!prefersReducedMotion) {
        for (let i = 0; i < 8; i += 1) {
          setTimeout(() => spawnViewportStar(
            rect.left + rect.width / 2 + (Math.random() - 0.5) * 40,
            rect.top + (Math.random() - 0.5) * 20,
          ), i * 30);
        }
      }
      showWispBubble(pickWispLine());
    });

    // Wisp also talks on its own every so often, so the corner never feels
    // static even if nobody clicks.
    const scheduleWispChatter = () => {
      const delay = 10000 + Math.random() * 5000;
      setTimeout(() => {
        if (!document.hidden) {
          showWispBubble(pickWispLine());
        }
        scheduleWispChatter();
      }, delay);
    };
    scheduleWispChatter();
  }

  // ---- Gatekeeper modal: a playful "are you sure" before opening the Spellbook ----
  const gateOverlay = document.getElementById('gate-overlay');
  const gateTrigger = document.getElementById('gate-trigger');
  if (gateOverlay && gateTrigger) {
    const gateYes = document.getElementById('gate-yes');
    const gateNo = document.getElementById('gate-no');
    const gateDestination = gateTrigger.getAttribute('href');
    const DECLINE_LINES = [
      'Smart. It is a lot in there. 😅',
      'Wise choice. The spellbook bites sometimes. 📖',
      'Fair enough. Magic is not for everyone.',
      'No shame in that. The wand cursor scares people off too.',
    ];

    const noOriginalText = gateNo ? gateNo.textContent : '';
    let noDisabled = false;

    const resetGateNo = () => {
      noDisabled = false;
      if (!gateNo) return;
      gateNo.classList.remove('gate-no-disabled');
      gateNo.textContent = noOriginalText;
    };

    const openGate = (e) => {
      e.preventDefault();
      resetGateNo();
      gateOverlay.classList.add('open');
    };
    const closeGate = () => gateOverlay.classList.remove('open');

    gateTrigger.addEventListener('click', openGate);

    if (gateYes) {
      gateYes.addEventListener('click', () => {
        window.location.href = gateDestination;
      });
    }
    if (gateNo) {
      // Hovering "Maybe not" is the joke: it locks itself out before you
      // can even click it.
      gateNo.addEventListener('mouseenter', () => {
        if (noDisabled) return;
        noDisabled = true;
        gateNo.classList.add('gate-no-disabled');
        gateNo.textContent = 'Too Late';
      });

      gateNo.addEventListener('click', () => {
        if (noDisabled) {
          if (toast) {
            toast.textContent = '😏 Told you. No backing out now.';
            toast.classList.add('show');
            clearTimeout(gateNo._toastTimer);
            gateNo._toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
          }
          return;
        }
        closeGate();
        if (toast) {
          toast.textContent = DECLINE_LINES[Math.floor(Math.random() * DECLINE_LINES.length)];
          toast.classList.add('show');
          clearTimeout(gateNo._toastTimer);
          gateNo._toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
        }
      });
    }
    gateOverlay.addEventListener('click', (e) => { if (e.target === gateOverlay) closeGate(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeGate(); });
  }

  // ---- "Make a Wish" widget (Contact page): sends the wish + email to
  // Formspree (once configured), then hands off to the Thank You page ----
  const wishForm = document.getElementById('wish-form');
  if (wishForm) {
    const wishInput = document.getElementById('wish-input');
    const wishEmail = document.getElementById('wish-email');
    const wishResponse = document.getElementById('wish-response');
    const wishCount = document.getElementById('wish-count');
    const wishSubmitBtn = wishForm.querySelector('button[type="submit"]');
    const RESPONSES = [
      'Sent it up with the stars. ✨',
      'The universe just noted that one down. 🌙',
      'Consider it sprinkled with a little magic. 🪄',
      'Filed away in the spellbook for safekeeping. 📖',
      'That wish is officially in the works. 🌟',
      'Wishes like that tend to come true. Watch this space. ✨',
    ];
    const isFormConfigured = !wishForm.action.includes('REPLACE_WITH_FORM_ID');

    let count = Number(sessionStorage.getItem('mayaMagicWishCount') || 0);
    const updateCount = () => {
      if (wishCount) wishCount.textContent = count === 0 ? '' : `${count} wish${count === 1 ? '' : 'es'} sent this visit`;
    };
    updateCount();

    const celebrate = () => {
      count += 1;
      sessionStorage.setItem('mayaMagicWishCount', String(count));
      updateCount();

      if (wishResponse) {
        wishResponse.textContent = RESPONSES[Math.floor(Math.random() * RESPONSES.length)];
        wishResponse.classList.remove('show');
        void wishResponse.offsetWidth;
        wishResponse.classList.add('show');
      }

      if (!prefersReducedMotion) {
        const rect = wishForm.getBoundingClientRect();
        for (let i = 0; i < 8; i += 1) {
          setTimeout(() => spawnViewportStar(
            rect.left + rect.width / 2 + (Math.random() - 0.5) * rect.width * 0.6,
            rect.top + (Math.random() - 0.5) * 20,
          ), i * 40);
        }
      }
    };

    wishForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const value = (wishInput?.value || '').trim();
      const email = (wishEmail?.value || '').trim();
      if (!value || !email) return;

      celebrate();

      // Formspree isn't wired up yet (no real form id) — stay on the page
      // and just play the local celebration so nothing breaks in the
      // meantime.
      if (!isFormConfigured) {
        wishInput.value = '';
        if (wishEmail) wishEmail.value = '';
        return;
      }

      if (wishSubmitBtn) wishSubmitBtn.disabled = true;

      fetch(wishForm.action, {
        method: 'POST',
        body: new FormData(wishForm),
        headers: { Accept: 'application/json' },
      })
        .then((res) => {
          if (res.ok) {
            // Hand the email to the thank-you page privately (never in the URL)
            try { sessionStorage.setItem('mayaMagicWishEmail', email); } catch (err) { /* storage blocked */ }
            window.location.href = '/thank-you';
          } else {
            throw new Error('Form submission failed');
          }
        })
        .catch(() => {
          if (wishResponse) {
            wishResponse.textContent = 'That one got lost in the ether. Mind trying again, or emailing me directly?';
            wishResponse.classList.add('show');
          }
          if (wishSubmitBtn) wishSubmitBtn.disabled = false;
        });
    });
  }

  // ==========================================================================
  // Hidden magic: secrets worth magic points, a footer meter with hints,
  // a "leaving so soon?" goodbye, and Midnight the shy lurking cat
  // ==========================================================================
  const EGGS = {
    brand: { label: 'You cast a spell on my name', hint: 'Names have power. Try mine, right at the top.' },
    wisp: { label: 'You said hi to Wisp', hint: 'The little cat in the corner has opinions.' },
    stars: { label: 'The stars read your fortune', hint: 'The night sky down in the footer reads fortunes.' },
    moon: { label: 'You waved at the moon', hint: 'Someone should say hello to the moon in the footer.' },
    avatar: { label: 'Maya shared a secret fact', hint: 'Maya has fun facts, if you give her a poke on the About page.' },
    flip: { label: 'You found the other side of a card', hint: 'Every card has two sides. Peek behind one on the Services page.' },
    cabinet: { label: 'You unlocked the cabinet', hint: 'Every cabinet has a key. Find it on the Toolkit page.' },
    cauldron: { label: 'Something is brewing', hint: 'A cauldron on the Toolkit page is hungry for ingredients.' },
    book: { label: 'You pulled a book off the shelf', hint: 'Some books want to be read. Visit the Portfolio shelves.' },
    gate: { label: 'Brave soul, you dared to enter', hint: 'The home page guards the Spellbook. Dare to enter it.' },
    cat: { label: 'You caught Midnight, Wisp\'s shy cousin', hint: 'A shy black cat peeks out between sections. Catch her if you can.' },
    spell: { label: 'You spoke the secret word', hint: 'Every wizard knows the magic word. Just type it, anywhere on the page.' },
    potion: { label: 'Oops, you blew up a potion', hint: 'The potions on the home page look a little unstable. Give one a tap.' },
    vault: { label: 'You broke into the Restricted Section', hint: 'The Portfolio page keeps a locked cabinet of secret books. Break one of the seals.' },
    // a seasonal bonus: it only appears in spooky season and never counts
    // against the regular 12, so the hunt stays fair the rest of the year
    pumpkin: { label: 'You found the hidden pumpkin', hint: 'A pumpkin is hiding somewhere on every page this Halloween. Look low, near the corners.', points: 13, bonus: true, emoji: '🎃', greeting: 'Happy Halloween!', word: 'spooky' },
    leaves: { label: 'You caught 5 falling leaves', hint: 'Leaves are drifting down every page this Thanksgiving. Tap 5 of them before they land.', points: 11, bonus: true, emoji: '🍁', greeting: 'Happy Thanksgiving!', word: 'cozy' },
  };
  const EGG_IDS = Object.keys(EGGS).filter((id) => !EGGS[id].bonus);
  const EGG_POINTS = 10;
  const EGG_KEY = 'mayaMagicSecrets';
  const reduceMagicMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const loadFound = () => {
    try { return new Set(JSON.parse(localStorage.getItem(EGG_KEY) || '[]').filter((id) => EGGS[id])); } catch (e) { return new Set(); }
  };
  const foundEggs = loadFound();
  const saveFound = () => {
    try { localStorage.setItem(EGG_KEY, JSON.stringify([...foundEggs])); } catch (e) { /* private mode: keep it in memory */ }
  };
  const eggPoints = (id) => EGGS[id].points || EGG_POINTS;
  const magicPoints = () => [...foundEggs].reduce((sum, id) => sum + eggPoints(id), 0);
  const countFound = () => EGG_IDS.filter((id) => foundEggs.has(id)).length;
  const huntableIds = () => [...EGG_IDS, ...(isSpooky() ? ['pumpkin'] : []), ...(isThanks() ? ['leaves'] : [])];
  const bonusBadges = () => Object.keys(EGGS).filter((id) => EGGS[id].bonus && foundEggs.has(id)).map((id) => EGGS[id].emoji).join(' ');

  // a small toast of its own, so it never fights the other site toasts
  const eggToast = document.createElement('div');
  eggToast.className = 'egg-toast';
  eggToast.setAttribute('role', 'status');
  eggToast.setAttribute('aria-live', 'polite');
  document.body.appendChild(eggToast);
  let eggToastTimer;
  const showEggToast = (html, ms = 3200) => {
    eggToast.innerHTML = html;
    eggToast.classList.add('show');
    clearTimeout(eggToastTimer);
    eggToastTimer = setTimeout(() => eggToast.classList.remove('show'), ms);
  };

  // the footer meter: subtle, and a hint machine when clicked
  const footerBottom = document.querySelector('.footer-bottom');
  let eggCountEl = null;
  let eggBonusEl = null;
  if (footerBottom) {
    const meter = document.createElement('button');
    meter.type = 'button';
    meter.className = 'egg-meter';
    meter.innerHTML = `<span aria-hidden="true">✦</span> Psst… there's hidden magic on this site <strong><span id="egg-count">${countFound()}</span>/${EGG_IDS.length}</strong> found<em class="egg-bonus" aria-label="plus bonus secrets">${bonusBadges() ? ` + ${bonusBadges()}` : ''}</em>`;
    meter.title = 'Click for a hint';
    footerBottom.insertBefore(meter, footerBottom.querySelector('.back-to-top'));
    eggCountEl = meter.querySelector('#egg-count');
    eggBonusEl = meter.querySelector('.egg-bonus');
    meter.addEventListener('click', () => {
      const missing = huntableIds().filter((id) => !foundEggs.has(id));
      if (!missing.length) {
        showEggToast(`🏆 <strong>Every secret found!</strong> You are officially a wizard. ${magicPoints()} magic points.`, 4200);
        return;
      }
      const pick = missing[Math.floor(Math.random() * missing.length)];
      showEggToast(`${EGGS[pick].emoji || '🔮'} <strong>Hint:</strong> ${EGGS[pick].hint}`, 5200);
    });
  }

  const findEgg = (id, x, y) => {
    if (!EGGS[id] || foundEggs.has(id)) return;
    foundEggs.add(id);
    saveFound();
    if (eggCountEl) eggCountEl.textContent = countFound();
    if (eggBonusEl && bonusBadges()) eggBonusEl.textContent = ` + ${bonusBadges()}`;
    const pts = eggPoints(id);
    const allFound = !EGGS[id].bonus && countFound() === EGG_IDS.length;
    setTimeout(() => {
      let msg;
      if (EGGS[id].bonus) msg = `${EGGS[id].emoji} <strong>+${pts} ${EGGS[id].word} points!</strong> ${EGGS[id].label}. ${EGGS[id].greeting} <span>Bonus secret found</span>`;
      else if (allFound) msg = `🏆 <strong>+${pts} magic points!</strong> ${EGGS[id].label}. That's all ${EGG_IDS.length} secrets. You are officially a wizard!`;
      else msg = `✨ <strong>+${pts} magic points!</strong> ${EGGS[id].label}. <span>${countFound()}/${EGG_IDS.length} secrets found</span>`;
      showEggToast(msg, allFound || EGGS[id].bonus ? 5200 : 3400);
      if (!reduceMagicMotion) {
        const cx = x ?? window.innerWidth / 2;
        const cy = y ?? window.innerHeight - 120;
        for (let i = 0; i < 14; i += 1) {
          setTimeout(() => spawnViewportStar(cx + (Math.random() - 0.5) * 120, cy + (Math.random() - 0.5) * 60), i * 25);
        }
      }
    }, 450);
  };


  // secrets hidden in things people can already click
  document.addEventListener('click', (e) => {
    const t = e.target;
    const at = [e.clientX, e.clientY];
    if (t.closest('.brand')) findEgg('brand', ...at);
    else if (t.closest('#wisp')) findEgg('wisp', ...at);
    else if (t.closest('#star-catch')) findEgg('stars', ...at);
    else if (t.closest('.footer-moon')) findEgg('moon', ...at);
    else if (t.closest('#maya-avatar')) findEgg('avatar', ...at);
    else if (t.closest('.flip-card')) findEgg('flip', ...at);
    else if (t.closest('#cabinet-doors')) findEgg('cabinet', ...at);
    else if (t.closest('.jar')) findEgg('cauldron', ...at);
    else if (t.closest('#gate-yes')) findEgg('gate', ...at);
  });
  document.addEventListener('magic:book', () => findEgg('book'));
  document.addEventListener('magic:potion', (e) => findEgg('potion', e.detail?.x, e.detail?.y));

  // the moon in the footer is secretly clickable
  const footerMoon = document.querySelector('.footer-moon');
  if (footerMoon) {
    footerMoon.addEventListener('click', () => {
      footerMoon.classList.remove('wave');
      void footerMoon.offsetWidth;
      footerMoon.classList.add('wave');
    });
  }

  // the secret word: type "magic" anywhere on the page (letters are read from
  // the physical keys, so caps lock and keyboard layout never get in the way)
  const SECRET_WORD = 'magic';
  let typed = '';
  document.addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input, textarea, select')) return;
    const letter = /^Key[A-Z]$/.test(e.code || '') ? e.code.slice(3).toLowerCase() : (e.key || '').toLowerCase();
    if (letter.length !== 1) return;
    typed = (typed + letter).slice(-SECRET_WORD.length);
    if (typed === SECRET_WORD) {
      typed = '';
      if (foundEggs.has('spell')) showEggToast('🪄 <strong>Abracadabra!</strong> You already found this secret, but have some stars anyway.', 3200);
      findEgg('spell');
      if (!reduceMagicMotion) {
        for (let i = 0; i < 40; i += 1) {
          setTimeout(() => spawnViewportStar(Math.random() * window.innerWidth, Math.random() * window.innerHeight * 0.8), i * 30);
        }
      }
    }
  });

  // ---- "Leaving so soon?": when the pointer heads for the tab bar or close
  // button, once per visit, desktop only (browsers do not allow custom text
  // in the real close-tab dialog, so this is the friendly version) ----
  const canSenseExit = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (canSenseExit) {
    const arrivedAt = Date.now();
    let leaveShown = false;
    try { leaveShown = sessionStorage.getItem('mayaLeaveShown') === '1'; } catch (e) { /* ignore */ }

    const leave = document.createElement('div');
    leave.className = 'gate-overlay leave-overlay';
    leave.innerHTML = `
      <div class="gate-modal leave-modal" role="dialog" aria-modal="true" aria-labelledby="leave-title">
        <span class="gate-mascot" aria-hidden="true">🧙‍♀️</span>
        <h3 id="leave-title">Leaving so soon?</h3>
        <p class="leave-score"></p>
        <div class="gate-actions">
          <button type="button" class="btn btn-primary leave-stay">Stay and explore</button>
          <a href="/contact" class="btn btn-outline">Say hi before I go</a>
        </div>
        <button type="button" class="leave-hint">Need a hint?</button>
      </div>`;
    document.body.appendChild(leave);
    const leaveScore = leave.querySelector('.leave-score');
    const leaveHint = leave.querySelector('.leave-hint');

    const closeLeave = () => leave.classList.remove('open');
    const openLeave = () => {
      const n = countFound();
      const total = EGG_IDS.length;
      leaveScore.innerHTML = n === 0
        ? `There are <strong>${total} secrets</strong> hidden around this magic world and you haven't found one yet. Sure you want to leave?`
        : n === total
          ? `You found <strong>every single secret</strong> and collected <strong>${magicPoints()} magic points</strong>. Legendary. Come back soon, wizard!`
          : `Congrats, you've collected <strong>${magicPoints()} magic points</strong> and found <strong>${n} of ${total}</strong> secrets. Are you sure you want to leave the magic world?`;
      leaveHint.hidden = n === total;
      leave.classList.add('open');
      leave.querySelector('.leave-stay').focus();
    };

    document.addEventListener('mouseout', (e) => {
      if (leaveShown || e.relatedTarget || e.clientY > 8) return;
      if (Date.now() - arrivedAt < 8000) return;
      if (document.querySelector('.gate-overlay.open, .book-cover.open')) return;
      leaveShown = true;
      try { sessionStorage.setItem('mayaLeaveShown', '1'); } catch (err) { /* ignore */ }
      openLeave();
    });
    leave.addEventListener('click', (e) => { if (e.target === leave) closeLeave(); });
    leave.querySelector('.leave-stay').addEventListener('click', closeLeave);
    leaveHint.addEventListener('click', () => {
      closeLeave();
      const missing = EGG_IDS.filter((id) => !foundEggs.has(id));
      if (missing.length) showEggToast(`🔮 <strong>Hint:</strong> ${EGGS[missing[Math.floor(Math.random() * missing.length)]].hint}`, 5200);
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLeave(); });
  }

  // ---- Midnight, Wisp's shy cousin, lurks around the page ----
  if (!reduceMagicMotion) {
    const CAT_SVG = `
      <svg viewBox="0 0 120 92" aria-hidden="true">
        <path d="M22 50 14 8l30 22Z" fill="#2b1d10"/><path d="M98 50l8-42-30 22Z" fill="#2b1d10"/>
        <path d="M24 40 19 17l15 12Z" fill="#cc704b" opacity=".75"/><path d="M96 40l5-23-15 12Z" fill="#cc704b" opacity=".75"/>
        <ellipse cx="60" cy="58" rx="44" ry="36" fill="#2b1d10"/>
        <g class="lurker-eyes">
          <ellipse cx="43" cy="54" rx="9" ry="10" fill="#e8c07d"/><ellipse cx="77" cy="54" rx="9" ry="10" fill="#e8c07d"/>
          <ellipse class="lurker-pupil" cx="43" cy="55" rx="3.2" ry="7.5" fill="#1a1109"/><ellipse class="lurker-pupil" cx="77" cy="55" rx="3.2" ry="7.5" fill="#1a1109"/>
          <circle cx="45.5" cy="51" r="2" fill="#fff"/><circle cx="79.5" cy="51" r="2" fill="#fff"/>
        </g>
        <path d="M56 68h8l-4 4.5Z" fill="#cc704b"/>
        <path d="M30 66 8 62M30 71 9 73M90 66l22-4M90 71l21 2" stroke="#f1d9b1" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
        <ellipse cx="34" cy="88" rx="13" ry="8" fill="#2b1d10"/><ellipse cx="86" cy="88" rx="13" ry="8" fill="#2b1d10"/>
      </svg>`;

    const lurker = document.createElement('button');
    lurker.type = 'button';
    lurker.className = 'lurker';
    lurker.setAttribute('aria-label', 'A shy black cat is peeking at you. Catch her!');
    lurker.innerHTML = CAT_SVG;
    const runner = document.createElement('span');
    runner.className = 'lurker-runner';
    runner.setAttribute('aria-hidden', 'true');
    runner.textContent = '🐈‍⬛';

    let catBusy = false;
    let hideTimer = null;
    let shyTimer = null;

    const visibleSections = () => [...document.querySelectorAll('main > section')].filter((s) => {
      const r = s.getBoundingClientRect();
      // the section's bottom edge must be on screen, clear of the header
      return r.bottom > 160 && r.bottom < window.innerHeight - 20 && r.width > 300;
    });

    const hideCat = (fast) => {
      clearTimeout(hideTimer);
      clearTimeout(shyTimer);
      lurker.classList.remove('peek');
      lurker.classList.toggle('duck', !!fast);
      setTimeout(() => { lurker.remove(); lurker.classList.remove('duck', 'caught'); catBusy = false; }, fast ? 300 : 700);
    };

    const peek = (section) => {
      lurker.style.left = `${8 + Math.random() * 76}%`;
      lurker.classList.toggle('flip', Math.random() < 0.5);
      section.appendChild(lurker);
      void lurker.offsetWidth;
      lurker.classList.add('peek');
      hideTimer = setTimeout(() => hideCat(false), 4200 + Math.random() * 2200);
    };

    const dash = (section) => {
      const toRight = Math.random() < 0.5;
      runner.classList.toggle('to-left', !toRight);
      section.appendChild(runner);
      void runner.offsetWidth;
      runner.classList.add('run');
      setTimeout(() => { runner.classList.remove('run'); runner.remove(); catBusy = false; }, 2600);
    };

    const visit = () => {
      if (!catBusy && !document.hidden && !document.querySelector('.gate-overlay.open, .book-cover.open')) {
        const spots = visibleSections();
        if (spots.length) {
          catBusy = true;
          const section = spots[Math.floor(Math.random() * spots.length)];
          if (Math.random() < 0.72) peek(section); else dash(section);
        }
      }
      // black cats are the stars of Halloween, so Midnight visits more often then
      setTimeout(visit, isSpooky() ? 13000 + Math.random() * 12000 : 22000 + Math.random() * 20000);
    };
    setTimeout(visit, 9000 + Math.random() * 6000);

    // she is shy: linger over her too long and she ducks away
    lurker.addEventListener('mouseenter', () => {
      clearTimeout(shyTimer);
      shyTimer = setTimeout(() => { if (lurker.classList.contains('peek')) hideCat(true); }, 900);
    });
    lurker.addEventListener('mouseleave', () => clearTimeout(shyTimer));
    lurker.addEventListener('click', (e) => {
      if (!lurker.classList.contains('peek')) return;
      clearTimeout(shyTimer);
      lurker.classList.add('caught');
      findEgg('cat', e.clientX, e.clientY);
      setTimeout(() => hideCat(true), 650);
    });
  }

  // ==========================================================================
  // Spooky mode: Halloween props, a home banner, a hidden pumpkin on every
  // page, and bats in the footer sky. Only built during spooky season.
  // ==========================================================================
  if (spookyAvailable) {
    const SPOOKY_PROPS = ['🎃', '🦇', '🕸️', '👻', '🕯️', '🦇'];
    const props = [...document.querySelectorAll('.floaty.prop')];

    const applyProps = (on) => {
      props.forEach((el, i) => {
        if (!el.dataset.everyday) el.dataset.everyday = el.textContent;
        // swap about two of every three props, so the site still feels like itself
        el.textContent = on && i % 3 !== 2 ? SPOOKY_PROPS[i % SPOOKY_PROPS.length] : el.dataset.everyday;
      });
    };

    // ---- the pumpkin toggle, tucked just above Wisp ----
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'spooky-toggle';
    toggle.innerHTML = '<span aria-hidden="true">🎃</span>';
    const syncToggle = () => {
      const on = isSpooky();
      toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
      toggle.setAttribute('aria-label', on ? 'Turn off Halloween mode' : 'Turn on Halloween mode');
      toggle.title = on ? 'Halloween mode is on. Click to turn it off.' : 'Halloween mode is off. Click to turn it on.';
    };
    document.body.appendChild(toggle);
    document.documentElement.classList.add('has-spooky-toggle');

    // ---- a slim, dismissible banner on the home page ----
    let banner = null;
    let bannerDismissed = false;
    try { bannerDismissed = localStorage.getItem('mayaSpookyBanner') === 'closed'; } catch (e) { /* ignore */ }
    const onHome = !!document.querySelector('.constellation-section, #explore');
    if (onHome && !bannerDismissed) {
      banner = document.createElement('div');
      banner.className = 'spooky-banner';
      banner.setAttribute('role', 'note');
      banner.innerHTML = `<p><span aria-hidden="true">🎃</span> Happy Halloween<span class="banner-long"> from the Maya Magic world</span>! A pumpkin is hiding<span class="banner-long"> somewhere</span> on this site. <strong>Find it for a treat.</strong></p>
        <button type="button" class="spooky-banner-close" aria-label="Close the Halloween banner">×</button>`;
      document.body.insertBefore(banner, document.body.firstChild);
      banner.querySelector('.spooky-banner-close').addEventListener('click', () => {
        banner.remove();
        banner = null;
        try { localStorage.setItem('mayaSpookyBanner', 'closed'); } catch (e) { /* ignore */ }
      });
    }

    // ---- one hidden pumpkin per page, in a low corner of a random section ----
    const sections = [...document.querySelectorAll('main > section')];
    const pumpkinHome = sections.length > 1 ? sections[1 + Math.floor(Math.random() * (sections.length - 1))] : sections[0];
    let pumpkin = null;
    if (pumpkinHome) {
      pumpkin = document.createElement('button');
      pumpkin.type = 'button';
      pumpkin.className = 'hidden-pumpkin';
      pumpkin.setAttribute('aria-label', 'A hidden pumpkin! Click it');
      pumpkin.innerHTML = '<span aria-hidden="true">🎃</span><em aria-hidden="true">Hehehe!</em>';
      const onLeft = Math.random() < 0.5;
      pumpkin.style[onLeft ? 'left' : 'right'] = `${3 + Math.random() * 6}%`;
      pumpkinHome.appendChild(pumpkin);
      pumpkin.addEventListener('click', (e) => {
        pumpkin.classList.remove('lit');
        void pumpkin.offsetWidth;
        pumpkin.classList.add('lit');
        if (!reduceMagicMotion) {
          const r = pumpkin.getBoundingClientRect();
          for (let i = 0; i < 12; i += 1) {
            setTimeout(() => spawnViewportStar(r.left + r.width / 2 + (Math.random() - 0.5) * 60, r.top + (Math.random() - 0.5) * 30), i * 30);
          }
        }
        findEgg('pumpkin', e.clientX, e.clientY);
      });
    }

    // ---- bats flutter across the footer sky ----
    const footerSkyStars = document.getElementById('footer-stars');
    const footerEl = document.getElementById('site-footer');
    if (footerSkyStars && footerEl && !reduceMagicMotion) {
      const releaseBat = () => {
        if (!isSpooky() || document.hidden) return;
        const r = footerEl.getBoundingClientRect();
        if (r.top > window.innerHeight || r.bottom < 0) return;
        const bat = document.createElement('span');
        bat.className = 'footer-bat';
        bat.textContent = '🦇';
        bat.style.top = `${8 + Math.random() * 40}%`;
        bat.style.setProperty('--bat-size', `${1 + Math.random() * 0.9}rem`);
        bat.style.setProperty('--bat-dur', `${5 + Math.random() * 3}s`);
        if (Math.random() < 0.5) bat.classList.add('to-left');
        footerSkyStars.appendChild(bat);
        setTimeout(() => bat.remove(), 9000);
      };
      setInterval(releaseBat, 3800);
    }

    // ---- Halloween headlines, page by page (the everyday copy is restored
    // the moment spooky mode is switched off) ----
    const pageName = (window.location.pathname.split('/').pop() || 'index.html').replace('.html', '') || 'index';
    const SPOOKY_COPY = {
      index: [
        ['.hero .eyebrow', '🎃 Web Developer &amp; Designer · Halloween Edition'],
        ['.hero h1', 'Hi, I\'m Maya.<br>I build <span class="accent">spooky good</span> websites.'],
        ['.hero .hero-tagline', 'Brewing websites with a dash of Halloween magic 🎃'],
      ],
      about: [['#about-top .hero-tagline', 'Dressed for Halloween, still designing with Maya Magic 🎃']],
      services: [['.page-hero .eyebrow', 'What I Conjure'], ['.page-hero h1', 'My Craft, Haunted Edition']],
      toolkit: [['.page-hero .eyebrow', 'The Potion Pantry']],
      process: [['.page-hero .eyebrow', 'The Midnight Ritual']],
      portfolio: [['.page-hero .eyebrow', 'The Haunted Library']],
      contact: [['.invite-card .eyebrow', 'Summon Me']],
    };
    const copySwaps = (SPOOKY_COPY[pageName] || [])
      .map(([sel, html]) => ({ el: document.querySelector(sel), html }))
      .filter((s) => s.el);
    copySwaps.forEach((s) => { s.everyday = s.el.innerHTML; });
    const applyCopy = (on) => copySwaps.forEach((s) => { s.el.innerHTML = on ? s.html : s.everyday; });

    const setSpooky = (on, remember) => {
      document.documentElement.classList.toggle('spooky', on);
      applyProps(on);
      applyCopy(on);
      if (banner) banner.hidden = !on;
      if (pumpkin) pumpkin.hidden = !on;
      syncToggle();
      if (remember) {
        try { localStorage.setItem('mayaSpooky', on ? 'on' : 'off'); } catch (e) { /* ignore */ }
      }
    };
    toggle.addEventListener('click', () => {
      const on = !isSpooky();
      setSpooky(on, true);
      showEggToast(on ? '🎃 <strong>Halloween mode on.</strong> Happy haunting!' : '✨ <strong>Halloween mode off.</strong> Back to everyday magic.', 2600);
    });
    setSpooky(isSpooky(), false);
  }


  // ==========================================================================
  // Thanksgiving mode: a warm banner, falling leaves to catch, Wisp in a
  // pilgrim hat, seasonal potions, and a free homepage audit on the Contact
  // page. Only built from Thanksgiving Day through Dec 6.
  // ==========================================================================
  if (thanksAvailable) {
    const root = document.documentElement;

    // ---- the leaf toggle, in the same spot as the Halloween pumpkin ----
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'spooky-toggle thanks-toggle';
    toggle.innerHTML = '<span aria-hidden="true">🍁</span>';
    const syncToggle = () => {
      const on = isThanks();
      toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
      toggle.setAttribute('aria-label', on ? 'Turn off Thanksgiving mode' : 'Turn on Thanksgiving mode');
      toggle.title = on ? 'Thanksgiving mode is on. Click to turn it off.' : 'Thanksgiving mode is off. Click to turn it on.';
    };
    document.body.appendChild(toggle);
    root.classList.add('has-spooky-toggle');

    // ---- a warm wish across the top of every page, until it is closed ----
    let banner = null;
    let bannerClosed = false;
    try { bannerClosed = localStorage.getItem('mayaThanksBanner') === 'closed'; } catch (e) { /* ignore */ }
    if (!bannerClosed) {
      banner = document.createElement('div');
      banner.className = 'spooky-banner thanks-banner';
      banner.setAttribute('role', 'note');
      banner.innerHTML = `<p><span aria-hidden="true">🍁</span> Happy Thanksgiving! May this season fill your home with warmth<span class="banner-long">, your table with good food</span> and your heart with happiness. <strong>Psst, catch 5 falling leaves for a surprise.</strong></p>
        <button type="button" class="spooky-banner-close" aria-label="Close the Thanksgiving banner">×</button>`;
      document.body.insertBefore(banner, document.body.firstChild);
      banner.querySelector('.spooky-banner-close').addEventListener('click', () => {
        banner.remove();
        banner = null;
        try { localStorage.setItem('mayaThanksBanner', 'closed'); } catch (e) { /* ignore */ }
      });
    }

    // ---- falling leaves: tap 5 of them to unlock the bonus secret ----
    const LEAF_GOAL = 5;
    const LEAF_KEY = 'mayaLeavesCaught';
    let leavesCaught = 0;
    try { leavesCaught = Math.min(LEAF_GOAL, parseInt(localStorage.getItem(LEAF_KEY) || '0', 10) || 0); } catch (e) { /* ignore */ }
    const leafSky = document.createElement('div');
    leafSky.className = 'leaf-sky';
    leafSky.setAttribute('aria-label', 'Falling leaves');
    document.body.appendChild(leafSky);
    const LEAVES = ['🍁', '🍂', '🍁', '🍂', '🍃'];

    const catchLeaf = (leaf, e) => {
      if (leaf.classList.contains('caught')) return;
      leaf.classList.add('caught');
      setTimeout(() => leaf.remove(), 600);
      if (!reduceMagicMotion) {
        for (let i = 0; i < 6; i += 1) setTimeout(() => spawnViewportStar(e.clientX + (Math.random() - 0.5) * 40, e.clientY + (Math.random() - 0.5) * 30), i * 30);
      }
      if (foundEggs.has('leaves')) return;
      leavesCaught += 1;
      try { localStorage.setItem(LEAF_KEY, String(leavesCaught)); } catch (err) { /* ignore */ }
      if (leavesCaught >= LEAF_GOAL) findEgg('leaves', e.clientX, e.clientY);
      else showEggToast(`🍂 <strong>Leaf caught!</strong> ${leavesCaught}/${LEAF_GOAL}. Keep going.`, 1800);
    };

    const dropLeaf = () => {
      if (!isThanks() || document.hidden || leafSky.childElementCount >= 6) return;
      const leaf = document.createElement('button');
      leaf.type = 'button';
      leaf.className = 'falling-leaf';
      leaf.setAttribute('aria-label', 'Catch this falling leaf');
      leaf.innerHTML = `<span aria-hidden="true">${LEAVES[Math.floor(Math.random() * LEAVES.length)]}</span>`;
      leaf.style.left = `${4 + Math.random() * 88}%`;
      leaf.style.setProperty('--leaf-size', `${1.5 + Math.random() * 0.8}rem`);
      leaf.style.setProperty('--leaf-dur', `${10 + Math.random() * 6}s`);
      leaf.style.setProperty('--leaf-sway', `${2.2 + Math.random() * 1.2}s`);
      leaf.style.setProperty('--leaf-drift', `${(Math.random() - 0.5) * 120}px`);
      if (reduceMagicMotion) leaf.style.top = `${15 + Math.random() * 65}%`;
      leaf.addEventListener('click', (e) => catchLeaf(leaf, e));
      leaf.addEventListener('animationend', (e) => { if (e.target === leaf) leaf.remove(); });
      leafSky.appendChild(leaf);
    };
    setTimeout(dropLeaf, 1200);
    setTimeout(dropLeaf, 3000);
    setInterval(dropLeaf, reduceMagicMotion ? 5000 : 2800);

    // ---- seasonal potions on the home page ----
    const FLAVORS = [
      { name: 'Pumpkin Spice', color: '#e0823f' },
      { name: 'Cranberry', color: '#b5384a' },
      { name: 'Maple Syrup', color: '#c4892f' },
    ];
    const potions = [...document.querySelectorAll('.potion')];
    potions.forEach((p, i) => {
      const flavor = FLAVORS[i % FLAVORS.length];
      p.dataset.everydayLiquid = p.style.getPropertyValue('--liquid');
      const tag = document.createElement('span');
      tag.className = 'potion-flavor';
      tag.textContent = flavor.name;
      p.appendChild(tag);
      p.dataset.flavor = flavor.color;
    });
    const applyPotions = (on) => potions.forEach((p) => p.style.setProperty('--liquid', on ? p.dataset.flavor : p.dataset.everydayLiquid));

    // ---- a free homepage audit, offered on the Contact page ----
    const wishWidget = document.querySelector('.wish-widget');
    const wishInput = document.getElementById('wish-input');
    let audit = null;
    if (wishWidget && wishInput) {
      audit = document.createElement('div');
      audit.className = 'audit-offer';
      audit.innerHTML = `<span class="audit-badge">🍁 Thanksgiving gift · until Dec 6</span>
        <h3>A Free Homepage Audit</h3>
        <p>Send me your website and I will look over your homepage, then reply with a short list of quick wins for design, speed and SEO. No strings attached, just my way of saying thank you.</p>
        <button type="button" class="btn btn-primary magnetic">Claim My Free Audit</button>`;
      audit.id = 'free-audit';
      wishWidget.parentNode.insertBefore(audit, wishWidget);
      audit.querySelector('button').addEventListener('click', () => {
        wishInput.value = 'Free homepage audit please! My site: ';
        wishWidget.scrollIntoView({ behavior: reduceMagicMotion ? 'auto' : 'smooth', block: 'center' });
        setTimeout(() => {
          wishInput.focus();
          wishInput.setSelectionRange(wishInput.value.length, wishInput.value.length);
        }, reduceMagicMotion ? 0 : 450);
      });
    }

    // arriving from the gift button or the home band: glide to the offer
    if (audit && window.location.hash === '#free-audit') {
      setTimeout(() => {
        audit.scrollIntoView({ behavior: reduceMagicMotion ? 'auto' : 'smooth', block: 'center' });
        audit.classList.add('is-glowing');
      }, 500);
    }

    // ---- the gift, everywhere: a floating button on every page but Contact ----
    let giftFab = null;
    if (!audit) {
      giftFab = document.createElement('a');
      giftFab.href = '/contact#free-audit';
      giftFab.className = 'gift-fab';
      giftFab.setAttribute('aria-label', 'Thanksgiving gift: get a free homepage audit');
      giftFab.innerHTML = '<span class="gift-fab-icon" aria-hidden="true">🎁</span><span class="gift-fab-text">Free Homepage Audit</span>';
      document.body.appendChild(giftFab);
    }

    // ---- and a gift band on the home page, right under the hero ----
    let giftBand = null;
    const homeHero = document.querySelector('section.hero#home');
    if (homeHero) {
      giftBand = document.createElement('section');
      giftBand.className = 'gift-band';
      giftBand.setAttribute('aria-label', 'Thanksgiving gift');
      giftBand.innerHTML = `<div class="container gift-band-inner">
          <span class="gift-band-box" aria-hidden="true">🎁</span>
          <div class="gift-band-copy">
            <p class="gift-band-tag">🍁 A Thanksgiving gift · until Dec 6</p>
            <h2>A free homepage audit, on me</h2>
            <p>Send me your website and I will reply with a short list of quick wins for design, speed and SEO. No strings attached.</p>
          </div>
          <a href="/contact#free-audit" class="btn btn-primary magnetic">Claim My Free Audit</a>
        </div>`;
      homeHero.insertAdjacentElement('afterend', giftBand);
    }

    // ---- a few Thanksgiving headlines (restored when the mode is off) ----
    const pageName = (window.location.pathname.split('/').pop() || 'index.html').replace('.html', '') || 'index';
    const THANKS_COPY = {
      index: [
        ['.hero .eyebrow', '🍁 Web Developer &amp; Designer · Thanksgiving Edition'],
        ['.hero .hero-tagline', 'Grateful for every pixel, and for you 🍂'],
      ],
      about: [['#about-top .hero-tagline', 'Thankful for good food, good code and good people 🍁']],
      contact: [['.invite-card .eyebrow', 'Happy Thanksgiving']],
    };
    const copySwaps = (THANKS_COPY[pageName] || [])
      .map(([sel, html]) => ({ el: document.querySelector(sel), html }))
      .filter((s) => s.el);
    copySwaps.forEach((s) => { s.everyday = s.el.innerHTML; });

    const setThanks = (on, remember) => {
      root.classList.toggle('thanks', on);
      copySwaps.forEach((s) => { s.el.innerHTML = on ? s.html : s.everyday; });
      applyPotions(on);
      if (banner) banner.hidden = !on;
      if (audit) audit.hidden = !on;
      if (giftFab) giftFab.hidden = !on;
      if (giftBand) giftBand.hidden = !on;
      leafSky.hidden = !on;
      syncToggle();
      if (remember) {
        try { localStorage.setItem('mayaThanks', on ? 'on' : 'off'); } catch (e) { /* ignore */ }
      }
    };
    toggle.addEventListener('click', () => {
      const on = !isThanks();
      setThanks(on, true);
      showEggToast(on ? '🍁 <strong>Thanksgiving mode on.</strong> Happy Thanksgiving!' : '✨ <strong>Thanksgiving mode off.</strong> Back to everyday magic.', 2600);
    });
    setThanks(isThanks(), false);
  }

  // ==========================================================================
  // Christmas mode: a cozy wish with a countdown, string lights on the menu,
  // gentle snow, Wisp in a Santa hat, winter potions, and the home page
  // stars forming a Christmas tree. From Dec 7 through New Year's Day.
  // ==========================================================================
  if (xmasAvailable) {
    const root = document.documentElement;

    // ---- the tree toggle: a small switch in the footer (floating only on pages without one) ----
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'spooky-toggle xmas-toggle';
    toggle.innerHTML = `<span aria-hidden="true">${nyeSeason ? '🥂' : '🎄'}</span><span class="season-label"></span>`;
    const modeName = nyeSeason ? 'New Year mode' : 'Christmas mode';
    const syncToggle = () => {
      const on = isXmas();
      toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
      toggle.setAttribute('aria-label', on ? `Turn off ${modeName}` : `Turn on ${modeName}`);
      toggle.title = on ? `${modeName} is on. Click to turn it off.` : `${modeName} is off. Click to turn it on.`;
      if (toggle.lastChild.className === 'season-label') toggle.lastChild.textContent = toggle.closest('.footer-signoff') ? `${modeName}: ${on ? 'on' : 'off'}` : '';
    };
    const footerRow = document.querySelector('.site-footer .footer-signoff');
    if (footerRow) footerRow.appendChild(toggle);
    else { document.body.appendChild(toggle); root.classList.add('has-spooky-toggle'); }

    // ---- a warm wish with a countdown to Christmas, then to New Year ----
    const countdownText = () => {
      const now = new Date();
      const y = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const days = (d) => Math.round((d - midnight) / 86400000);
      const toXmas = days(new Date(y, 11, 25));
      const toNewYear = days(new Date(y + 1, 0, 1));
      if (toXmas > 1) return `🎁 ${toXmas} days until Christmas`;
      if (toXmas === 1) return '🎁 Christmas is tomorrow!';
      if (toXmas === 0) return '🎄 Merry Christmas!';
      if (toNewYear > 1) return `🥂 ${toNewYear} days until the new year`;
      if (toNewYear === 1) {
        const s = Math.max(0, Math.floor((new Date(y + 1, 0, 1) - now) / 1000));
        const two = (v) => String(v).padStart(2, '0');
        return `🥂 ${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)} until ${y + 1}`;
      }
      return '🥂 Happy New Year!';
    };
    let banner = null;
    let bannerClosed = false;
    const bannerKey = nyeSeason ? `mayaNyeBanner${newYear}` : 'mayaXmasBanner';
    try { bannerClosed = localStorage.getItem(bannerKey) === 'closed'; } catch (e) { /* ignore */ }
    if (!bannerClosed) {
      banner = document.createElement('div');
      banner.className = 'spooky-banner xmas-banner';
      banner.setAttribute('role', 'note');
      const wish = nyeSeason
        ? `<span aria-hidden="true">🎉</span> <span class="nye-wish">Wishing you a bright, magical ${newYear}<span class="banner-long"> full of good things</span>.</span>`
        : '<span aria-hidden="true">🎄</span> Wishing you a cozy, joyful season<span class="banner-long"> and a bright new year</span>.';
      banner.innerHTML = `<p>${wish} <strong>${countdownText()}</strong></p>
        <button type="button" class="spooky-banner-close" aria-label="Close the holiday banner">×</button>`;
      document.body.insertBefore(banner, document.body.firstChild);
      banner.querySelector('.spooky-banner-close').addEventListener('click', () => {
        banner.remove();
        banner = null;
        try { localStorage.setItem(bannerKey, 'closed'); } catch (e) { /* ignore */ }
      });
    }

    // ---- New Year fireworks: one see-through canvas over the page. It only
    // draws while something is in the air, and never blocks a click ----
    let launchFirework = () => {};
    let fireworkShow = () => {};
    if (nyeSeason && !reduceMagicMotion) {
      const sky = document.createElement('canvas');
      sky.className = 'nye-fireworks';
      sky.setAttribute('aria-hidden', 'true');
      document.body.appendChild(sky);
      const fx = sky.getContext('2d');
      const FIRE = ['#b5384a', '#d9822b', '#c99b2e', '#5f8f4e', '#3f7fa8', '#8a5bb0', '#d0608a'];
      let rockets = []; let sparks = []; let flying = false; let lastT = 0; let fw = 0; let fh = 0;
      const fit = () => {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        fw = window.innerWidth; fh = window.innerHeight;
        sky.width = Math.round(fw * ratio); sky.height = Math.round(fh * ratio);
        fx.setTransform(ratio, 0, 0, ratio, 0, 0);
      };
      const explode = (x, y, size) => {
        const main = FIRE[Math.floor(Math.random() * FIRE.length)];
        const second = FIRE[Math.floor(Math.random() * FIRE.length)];
        const ring = Math.random() < 0.35;
        const n = Math.round((fw < 640 ? 46 : 74) * size);
        for (let i = 0; i < n; i += 1) {
          const a = (i / n) * Math.PI * 2 + Math.random() * 0.12;
          const inner = i % 3 === 0;
          const v = (ring ? 230 : 90 + Math.random() * 190) * size * (inner ? 0.55 : 1) * (fw < 640 ? 0.75 : 1);
          sparks.push({ x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, fade: 0.55 + Math.random() * 0.35, w: inner ? 2.6 : 2, c: inner ? second : main });
        }
      };
      const tick = (now) => {
        const dt = Math.min(0.04, (now - (lastT || now)) / 1000); lastT = now;
        fx.clearRect(0, 0, fw, fh);
        fx.lineCap = 'round';
        rockets = rockets.filter((r) => {
          r.t += dt / r.dur;
          const k = 1 - Math.pow(1 - Math.min(1, r.t), 2.2);
          const y = r.y0 + (r.y1 - r.y0) * k; const x = r.x + Math.sin(r.t * 7) * 4;
          const g = fx.createLinearGradient(x, y, x, y + 54);
          g.addColorStop(0, 'rgba(217, 130, 43, 0.95)'); g.addColorStop(1, 'rgba(232, 192, 125, 0)');
          fx.globalAlpha = 1; fx.strokeStyle = g; fx.lineWidth = 3;
          fx.beginPath(); fx.moveTo(x, y); fx.lineTo(x, y + 54); fx.stroke();
          if (r.t >= 1) { explode(x, y, r.size); return false; }
          return true;
        });
        const drag = Math.pow(0.18, dt);
        sparks = sparks.filter((s) => {
          s.life -= dt * s.fade;
          if (s.life <= 0) return false;
          s.vx *= drag; s.vy = s.vy * drag + 70 * dt;
          s.x += s.vx * dt; s.y += s.vy * dt;
          s.px += (s.x - s.px) * Math.min(1, dt * 7); s.py += (s.y - s.py) * Math.min(1, dt * 7);
          fx.globalAlpha = Math.min(1, s.life * 1.6);
          fx.strokeStyle = s.c; fx.lineWidth = s.w * (0.5 + s.life * 0.6);
          fx.beginPath(); fx.moveTo(s.px, s.py); fx.lineTo(s.x + 0.1, s.y); fx.stroke();
          return true;
        });
        fx.globalAlpha = 1;
        if (rockets.length || sparks.length) requestAnimationFrame(tick);
        else { flying = false; fx.clearRect(0, 0, fw, fh); }
      };
      launchFirework = (x, y, size = 1) => {
        if (!isNye() || document.hidden || sparks.length > 700) return;
        rockets.push({ x, y0: fh + 10, y1: y, t: 0, dur: 0.75 + Math.random() * 0.3, size });
        if (!flying) { flying = true; lastT = 0; requestAnimationFrame(tick); }
      };
      fireworkShow = (n) => {
        for (let i = 0; i < n; i += 1) {
          setTimeout(() => launchFirework(fw * (0.1 + Math.random() * 0.8), fh * (0.14 + Math.random() * 0.3), 0.8 + Math.random() * 0.45), i * 420);
        }
      };
      fit();
      window.addEventListener('resize', fit);

      // a full show once per visit, then a small hello on each page after that
      let seenShow = false;
      try { seenShow = sessionStorage.getItem('mayaNyeShow') === 'seen'; sessionStorage.setItem('mayaNyeShow', 'seen'); } catch (e) { /* ignore */ }
      setTimeout(() => fireworkShow(seenShow ? 1 : 6), 900);

      // while the home hero is on screen, one goes up now and then,
      // and clicking any empty spot in a page's top section sends one there
      const heroHost = document.querySelector('section.hero#home') || document.querySelector('main section, body > section');
      if (heroHost) {
        let heroSeen = false;
        new IntersectionObserver((en) => { heroSeen = en[0].isIntersecting; }, { threshold: 0.4 }).observe(heroHost);
        if (heroHost.id === 'home') setInterval(() => { if (heroSeen && !flying) fireworkShow(1); }, 9000);
        heroHost.addEventListener('click', (e) => {
          if (e.target.closest('a, button, input, textarea, select, label, summary, [role="button"], [tabindex]')) return;
          launchFirework(e.clientX, e.clientY, 1);
        });
      }
    }

    // on New Year's Eve the banner counts down live, and midnight sets off a finale
    if (nyeSeason && new Date().getMonth() === 11 && new Date().getDate() === 31) {
      const timer = setInterval(() => {
        const slot = banner && banner.querySelector('strong');
        if (slot) slot.textContent = countdownText();
        if (new Date().getFullYear() < newYear) return;
        clearInterval(timer);
        if (!isNye()) return;
        fireworkShow(14);
        showEggToast(`🎉 <strong>Happy New Year!</strong> Welcome to ${newYear}.`, 6000);
      }, 1000);
    }

    // ---- string lights along the top of the menu bar ----
    let lights = null;
    const headerInner = document.querySelector('.header-inner');
    if (headerInner) {
      lights = document.createElement('div');
      lights.className = 'xmas-lights';
      lights.setAttribute('aria-hidden', 'true');
      const BULBS = ['#cc704b', '#e8c07d', '#9fc088', '#fdf6e9'];
      const count = window.innerWidth < 640 ? 12 : 26;
      lights.innerHTML = Array.from({ length: count }, (_, i) => `<i style="--bulb:${BULBS[i % BULBS.length]}; animation-delay:${((i * 0.37) % 2.4).toFixed(2)}s"></i>`).join('');
      headerInner.appendChild(lights);
    }

    // ---- gentle snow over every page (decoration only, never in the way) ----
    let snowSky = null;
    if (!reduceMagicMotion) {
      snowSky = document.createElement('div');
      snowSky.className = 'snow-sky';
      snowSky.setAttribute('aria-hidden', 'true');
      snowSky.innerHTML = Array.from({ length: 18 }, () => {
        const size = (3 + Math.random() * 3.5).toFixed(1);
        return `<i style="left:${(Math.random() * 100).toFixed(1)}%; --s:${size}px; --dur:${(11 + Math.random() * 10).toFixed(1)}s; --delay:-${(Math.random() * 20).toFixed(1)}s; --drift:${((Math.random() - 0.5) * 80).toFixed(0)}px"></i>`;
      }).join('');
      document.body.appendChild(snowSky);
    }

    // ---- a garland with swinging baubles across the top of the home hero ----
    let garland = null;
    const homeHero = document.querySelector('section.hero#home');
    const garlandHost = homeHero || document.querySelector('main section, body > section');
    if (garlandHost) {
      const swags = window.innerWidth < 640 ? 4 : 8;
      const unit = 1200 / swags;
      let d = 'M0,8';
      for (let i = 0; i < swags; i += 1) d += ` Q${(i + 0.5) * unit},70 ${(i + 1) * unit},8`;
      const BAUBLES = nyeSeason ? ['#e8c07d', '#3d2816', '#c99b52', '#cc704b'] : ['#cc704b', '#e8c07d', '#9fc088', '#b5384a'];
      garland = document.createElement('div');
      garland.className = 'hero-garland';
      garland.setAttribute('aria-hidden', 'true');
      garland.innerHTML = `<svg viewBox="0 0 1200 56" preserveAspectRatio="none">
          <path d="${d}" fill="none" stroke="${nyeSeason ? '#c99b52' : '#6f8f5c'}" stroke-width="${nyeSeason ? 7 : 10}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
          <path d="${d}" fill="none" stroke="${nyeSeason ? '#fdf0cf' : '#9fc088'}" stroke-width="4" stroke-dasharray="2 5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
        </svg>${Array.from({ length: swags }, (_, i) => `<span class="bauble" style="--x:${(((i + 0.5) / swags) * 100).toFixed(2)}%; --c:${BAUBLES[i % BAUBLES.length]}; --sz:${i % 2 ? 18 : 23}px; --d:-${(i * 0.45).toFixed(2)}s"></span>`).join('')}`;
      garlandHost.insertBefore(garland, garlandHost.firstChild);
      garlandHost.classList.add('has-garland');
    }

    // ---- a sleigh glides across the home hero now and then ----
    if (homeHero && !nyeSeason) {
      const sleigh = document.createElement('span');
      sleigh.className = 'xmas-sleigh';
      sleigh.setAttribute('aria-hidden', 'true');
      sleigh.innerHTML = '<i>🦌</i><i>🦌</i><i>🛷</i>';
      homeHero.appendChild(sleigh);
    }

    // ---- the bow used on the ribbon-wrapped platform cards ----
    const BOW = '<svg viewBox="0 0 44 34"><path d="M22 17C14 4 2 4 3 12s11 7 19 5Z" fill="currentColor"/><path d="M22 17C30 4 42 4 41 12s-11 7-19 5Z" fill="currentColor"/><path d="M22 17C17 22 14 29 11 33M22 17c5 5 8 12 11 16" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M8 10c3-2 7-1 10 4M36 10c-3-2-7-1-10 4" stroke="rgba(255,255,255,.45)" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="22" cy="17" r="4.5" fill="currentColor" stroke="rgba(0,0,0,.18)" stroke-width="1"/></svg>';

    // ---- a sprig of holly (or a little firework at New Year) tucked into cards ----
    const SPARKLER = `<svg viewBox="0 0 42 34"><g stroke-width="2.4" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6; const r = i % 2 ? 11 : 15; const c = ['#c99b52', '#b5384a', '#c99b52', '#6f8f5c'][i % 4];
      return `<path stroke="${c}" d="M${(21 + Math.cos(a) * 5).toFixed(1)} ${(17 + Math.sin(a) * 5).toFixed(1)}L${(21 + Math.cos(a) * r).toFixed(1)} ${(17 + Math.sin(a) * r).toFixed(1)}"/>`;
    }).join('')}</g><circle cx="21" cy="17" r="2.6" fill="#e8c07d"/></svg>`;
    const HOLLY = '<svg viewBox="0 0 42 34"><path d="M20 20C14 9 6 13 2 6c4 0 5-3 9-1 0-3 4-3 5 0 2-2 5 0 5 3-2 1-1 4 1 5Z" fill="#6f8f5c"/><path d="M22 20c6-11 14-7 18-14-4 0-5-3-9-1 0-3-4-3-5 0-2-2-5 0-5 3 2 1 1 4-1 5Z" fill="#9fc088"/><path d="M5 7.5C10 11 15 15 20 20M37 7.5C32 11 27 15 22 20" stroke="rgba(0,0,0,.18)" stroke-width="1" fill="none"/><circle cx="17" cy="24" r="4.6" fill="#b5384a"/><circle cx="25" cy="24" r="4.6" fill="#cc704b"/><circle cx="21" cy="29" r="4.6" fill="#b5384a"/><circle cx="15.6" cy="22.6" r="1.3" fill="rgba(255,255,255,.6)"/><circle cx="23.6" cy="22.6" r="1.3" fill="rgba(255,255,255,.6)"/></svg>';
    document.querySelectorAll('.hub-card, .testimonial-card, .bento-card-front, .spotlight-card, .love-card, .journey-card, .invite-card, .post-card, .cauldron-card').forEach((card) => {
      if (getComputedStyle(card).position === 'static') card.classList.add('xmas-rel');
      const sprig = document.createElement('span');
      sprig.className = 'xmas-deco';
      sprig.setAttribute('aria-hidden', 'true');
      sprig.innerHTML = nyeSeason ? SPARKLER : HOLLY;
      card.appendChild(sprig);
    });

    // ---- every card gets a cap of snow; the platform cards are wrapped
    // like presents with a ribbon across the corner and a bow ----
    document.querySelectorAll('.hub-card, .testimonial-card, .bento-card-front, .love-card, .journey-card, .invite-card, .post-card, .cauldron-card').forEach((card) => {
      const cap = document.createElement('span');
      cap.className = 'xmas-snowcap';
      cap.setAttribute('aria-hidden', 'true');
      card.appendChild(cap);
    });
    const RIBBONS = nyeSeason ? ['#5c3b20', '#cc704b', '#b5384a', '#6f8f5c'] : ['#b5384a', '#cc704b', '#6f8f5c', '#c99b52'];
    document.querySelectorAll('.bento-card-front').forEach((face, i) => {
      face.querySelector('.xmas-deco')?.remove();
      const corner = document.createElement('span');
      corner.className = 'xmas-ribbon-corner';
      corner.setAttribute('aria-hidden', 'true');
      corner.style.setProperty('--ribbon', RIBBONS[i % RIBBONS.length]);
      corner.innerHTML = `<span class="xmas-bow">${BOW}</span>`;
      face.appendChild(corner);
    });

    // ---- Santa pops up above the Email Me button with an offer ----
    const santa = document.createElement('div');
    santa.className = 'xmas-santa';
    santa.innerHTML = `<div class="santa-msg"><a class="santa-bubble" href="mailto:kalen.mayaa@gmail.com?subject=Free%20website%20audit&amp;body=Hi%20Maya%2C%20I%27d%20love%20a%20free%20website%20audit.%20My%20site%3A%20">
        <strong>Ho Ho Ho!</strong> Email for a free website audit <span aria-hidden="true">🎁</span></a>
      <button type="button" class="santa-close" aria-label="Hide Santa's message">×</button></div>
      <a class="santa-figure" href="mailto:kalen.mayaa@gmail.com?subject=Free%20website%20audit" aria-label="Email Maya for a free website audit">
        <svg viewBox="0 0 100 104" aria-hidden="true">
          <g class="santa-wave"><circle cx="90" cy="64" r="8" fill="#b5384a"/><rect x="82" y="69" width="15" height="6" rx="3" fill="#fdf6e9"/></g>
          <path d="M27 33Q33 7 57 6Q80 7 87 30L79 34Q75 21 65 18Q72 26 73 33Z" fill="#b5384a"/>
          <circle cx="50" cy="52" r="21" fill="#f3c9a0"/>
          <path d="M23 52Q21 92 50 101Q79 92 77 52Q66 68 50 66Q34 68 23 52Z" fill="#fdf6e9"/>
          <path d="M28 54q-1 20 8 30M72 54q1 20-8 30M50 74v18" stroke="rgba(97,65,36,0.12)" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M41 49q2.5-3 5 0M54 49q2.5-3 5 0" stroke="#3b2613" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <circle cx="37" cy="56" r="4" fill="#e8998a" opacity="0.7"/><circle cx="63" cy="56" r="4" fill="#e8998a" opacity="0.7"/>
          <ellipse cx="43" cy="63" rx="8" ry="4.5" fill="#fdf6e9" transform="rotate(-10 43 63)"/>
          <ellipse cx="57" cy="63" rx="8" ry="4.5" fill="#fdf6e9" transform="rotate(10 57 63)"/>
          <circle cx="50" cy="59" r="4" fill="#e0866f"/>
          <path d="M45 72q5 4 10 0" stroke="#b5384a" stroke-width="2" fill="none" stroke-linecap="round"/>
          <rect x="24" y="29" width="53" height="12" rx="6" fill="#fdf6e9"/>
          <circle cx="86" cy="34" r="6.5" fill="#fdf6e9"/>
        </svg>
      </a>`;
    // at New Year a present in a party hat takes over from Santa
    if (nyeSeason) {
      santa.classList.add('nye-gift');
      const mail = `mailto:kalen.mayaa@gmail.com?subject=${encodeURIComponent(`My first gift of ${newYear}: a free website audit`)}&amp;body=${encodeURIComponent("Hi Maya, I'd love my free website audit. My site: ")}`;
      santa.innerHTML = `<div class="santa-msg"><a class="santa-bubble" href="${mail}">
        <strong>Your first gift of ${newYear}</strong> A free website audit, from me to you <span aria-hidden="true">🎁</span></a>
      <button type="button" class="santa-close" aria-label="Hide this message">×</button></div>
      <a class="santa-figure" href="${mail}" aria-label="Your first gift of ${newYear}: email Maya for a free website audit">
        <svg viewBox="0 0 100 104" aria-hidden="true">
          <g class="gift-sparks" fill="none" stroke-linecap="round" stroke-width="3"><path d="M18 34L9 24" stroke="#c99b52"/><path d="M14 46L3 44" stroke="#b5384a"/><path d="M82 34l9-10" stroke="#6f8f5c"/><path d="M86 46l11-2" stroke="#c99b52"/></g>
          <rect x="17" y="54" width="66" height="47" rx="7" fill="#b5384a"/>
          <rect x="44" y="54" width="12" height="47" fill="#e8c07d"/>
          <path d="M17 60h66v6H17z" fill="rgba(61,20,20,0.2)"/>
          <circle cx="33" cy="76" r="3.4" fill="#fdf6e9"/><circle cx="67" cy="76" r="3.4" fill="#fdf6e9"/>
          <path d="M40 83q10 10 20 0" stroke="#3b2613" stroke-width="3" fill="none" stroke-linecap="round"/>
          <circle cx="27" cy="84" r="4" fill="#f0a08f" opacity="0.75"/><circle cx="73" cy="84" r="4" fill="#f0a08f" opacity="0.75"/>
          <g class="gift-lid">
            <rect x="11" y="42" width="78" height="17" rx="6" fill="#cb4a5c"/><rect x="43" y="42" width="14" height="17" fill="#f3d79c"/>
            <path d="M50 6L66 43H34Z" fill="#3d2816" stroke="#3d2816" stroke-width="3" stroke-linejoin="round"/>
            <path d="M44.5 20l12 3M40 31l21 4" stroke="#e8c07d" stroke-width="4" stroke-linecap="round"/>
            <circle cx="50" cy="6" r="6" fill="#e8c07d"/>
          </g>
        </svg>
      </a>`;
    }
    document.body.appendChild(santa);
    const offerKey = nyeSeason ? 'mayaNyeGift' : 'mayaSanta';
    let santaQuiet = false;
    try { santaQuiet = sessionStorage.getItem(offerKey) === 'quiet'; } catch (e) { /* ignore */ }
    if (santaQuiet) santa.classList.add('is-quiet');
    santa.querySelector('.santa-close').addEventListener('click', () => {
      santa.classList.add('is-quiet');
      try { sessionStorage.setItem(offerKey, 'quiet'); } catch (e) { /* ignore */ }
    });
    // the "Ho Ho Ho" bubble shows once per visit for a couple of seconds, then
    // tucks itself away; Santa stays and keeps waving (tapping him emails Maya)
    setTimeout(() => {
      santa.classList.add('is-up');
      if (santaQuiet) return;
      setTimeout(() => {
        santa.classList.add('is-quiet');
        try { sessionStorage.setItem(offerKey, 'quiet'); } catch (e) { /* ignore */ }
      }, nyeSeason ? 4200 : 2600);
    }, reduceMagicMotion ? 0 : 1500);

    // ---- the floating props turn festive ----
    const FESTIVE = { '🌳': '🎄', '🔮': '🎁', '🌙': '⭐', '🪶': '❄️', '💻': '🍪', '🦊': '🦌' };
    const festiveProps = [...document.querySelectorAll('.floaty.prop')].filter((el) => FESTIVE[el.textContent.trim()]);
    festiveProps.forEach((el) => { el.dataset.everyday = el.textContent.trim(); });
    const applyFestive = (on) => {
      // at New Year the floating emojis step aside for the fireworks
      festiveProps.forEach((el) => {
        el.style.display = on && nyeSeason ? 'none' : '';
        el.textContent = on && !nyeSeason ? FESTIVE[el.dataset.everyday] : el.dataset.everyday;
      });
    };

    // ---- the potions become Christmas treats: each tap takes a bite, and
    // once one is gone a fresh one comes out of the oven ----
    const ICING = '#fdf6e9';
    const TREATS = [
      {
        name: 'Gingerbread', color: '#b0703a', crumb: ['#b0703a', '#8a5329', '#fdf6e9'],
        body: `<g fill="#b0703a">
            <circle cx="60" cy="38" r="19"/><rect x="41" y="52" width="38" height="46" rx="15"/>
            <rect x="20" y="57" width="80" height="18" rx="9"/>
            <rect x="40" y="84" width="17" height="42" rx="8.5" transform="rotate(14 48 88)"/>
            <rect x="63" y="84" width="17" height="42" rx="8.5" transform="rotate(-14 72 88)"/>
          </g>
          <g fill="none" stroke="${ICING}" stroke-width="2.6" stroke-linecap="round">
            <path d="M52 45q8 7 16 0"/><path d="M27 59l3 4-3 4 3 4"/><path d="M93 59l-3 4 3 4-3 4"/>
            <path d="M33 118l5 3 4-3 5 3"/><path d="M73 121l5-3 4 3 5-3"/>
          </g>
          <circle cx="53" cy="35" r="2.6" fill="${ICING}"/><circle cx="67" cy="35" r="2.6" fill="${ICING}"/>
          <circle cx="60" cy="64" r="4" fill="#b5384a"/><circle cx="60" cy="78" r="4" fill="#6f8f5c"/><circle cx="60" cy="91" r="3.4" fill="${ICING}"/>`,
        bites: [[[99, 61, 9], [101, 71, 9], [93, 66, 7]], [[45, 24, 10], [52, 20, 8], [41, 32, 8]], [[34, 124, 10], [42, 130, 9], [30, 116, 8]], [[86, 122, 10], [80, 129, 9], [90, 114, 8]]],
      },
      {
        name: 'Christmas Pudding', color: '#7a4526', crumb: ['#7a4526', '#4d2a16', '#fdf6e9'],
        plate: '<ellipse cx="60" cy="116" rx="52" ry="9" fill="#fdf6e9" opacity="0.9"/>',
        body: `<path d="M16 112Q16 52 60 50Q104 52 104 112Z" fill="#7a4526"/>
          <g fill="#3f2212"><circle cx="34" cy="98" r="2.6"/><circle cx="50" cy="104" r="2.2"/><circle cx="72" cy="100" r="2.8"/><circle cx="90" cy="96" r="2.2"/><circle cx="42" cy="86" r="2"/><circle cx="82" cy="84" r="2.4"/><circle cx="62" cy="90" r="2"/></g>
          <path d="M24 80Q28 56 60 54Q92 56 96 80q-5 7-9 0q-4 11-9 1q-5 8-10-1q-5 12-10 0q-5 9-10 0q-5 10-9-1q-5 7-9 1Z" fill="${ICING}"/>
          <ellipse cx="52" cy="50" rx="11" ry="5" fill="#6f8f5c" transform="rotate(-24 52 50)"/>
          <ellipse cx="69" cy="50" rx="11" ry="5" fill="#9fc088" transform="rotate(24 69 50)"/>
          <circle cx="58" cy="46" r="4" fill="#b5384a"/><circle cx="64" cy="43" r="4" fill="#cc704b"/><circle cx="62" cy="50" r="3.6" fill="#b5384a"/>`,
        bites: [[[103, 92, 11], [100, 104, 10], [104, 80, 8]], [[17, 98, 11], [20, 110, 10], [17, 86, 8]], [[86, 60, 10], [94, 68, 9], [78, 56, 7]], [[36, 60, 10], [28, 68, 9], [44, 56, 7]]],
      },
      {
        name: 'Iced Star Cookie', color: '#e8c07d', crumb: ['#e8c07d', '#c99b52', '#fdf6e9'],
        body: `<path d="M60 30L73 59L105 63L81 85L87 117L60 101L33 117L39 85L15 63L47 59Z" fill="#e8c07d" stroke="#e8c07d" stroke-width="9" stroke-linejoin="round"/>
          <path d="M60 30L73 59L105 63L81 85L87 117L60 101L33 117L39 85L15 63L47 59Z" fill="none" stroke="${ICING}" stroke-width="2.8" stroke-linejoin="round" stroke-dasharray="7 4" transform="translate(60 77) scale(0.74) translate(-60 -77)"/>
          <g><rect x="55" y="66" width="7" height="2.6" rx="1.3" fill="#cc704b" transform="rotate(30 58 67)"/><rect x="66" y="80" width="7" height="2.6" rx="1.3" fill="#6f8f5c" transform="rotate(-40 69 81)"/>
          <rect x="47" y="84" width="7" height="2.6" rx="1.3" fill="#b5384a" transform="rotate(70 50 85)"/><rect x="58" y="92" width="7" height="2.6" rx="1.3" fill="#9fc088" transform="rotate(-10 61 93)"/>
          <circle cx="60" cy="78" r="3" fill="#cc704b"/></g>`,
        bites: [[[106, 64, 11], [98, 56, 8], [100, 72, 8]], [[60, 28, 10], [52, 34, 8], [68, 34, 8]], [[33, 119, 11], [26, 112, 8], [41, 116, 8]], [[13, 64, 11], [20, 56, 8], [20, 72, 8]]],
      },
    ];
    const NYE_TREATS = [
      {
        name: 'Midnight Cupcake', color: '#c99b52', crumb: ['#8a5329', '#fdf6e9', '#e8c07d'],
        body: `<path d="M26 82H94L84 128Q60 134 36 128Z" fill="#8a5329"/>
          <path d="M40 84l5 44M53 84l2 46M67 84l-2 46M80 84l-5 44" stroke="#6b3d1c" stroke-width="3" stroke-linecap="round"/>
          <path d="M20 84Q14 68 32 64Q32 48 48 48Q60 30 72 48Q88 48 88 64Q106 68 100 84Q60 94 20 84Z" fill="#fdf6e9"/>
          <path d="M32 66Q60 76 88 64M46 50Q60 58 74 49" stroke="#e8c07d" stroke-width="3" fill="none" stroke-linecap="round"/>
          <path d="M60 40V20" stroke="#6b3d1c" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M60 4v9M60 22v5M48 16h8M64 16h8M51 7l6 6M69 7l-6 6M51 25l5-5M69 25l-5-5" stroke="#e8c07d" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="38" cy="74" r="2.6" fill="#b5384a"/><circle cx="55" cy="66" r="2.6" fill="#6f8f5c"/><circle cx="78" cy="75" r="2.6" fill="#cc704b"/><circle cx="68" cy="58" r="2.4" fill="#b5384a"/>`,
        bites: [[[100, 76, 11], [96, 66, 9], [98, 86, 8]], [[22, 74, 11], [28, 64, 8], [24, 85, 8]], [[86, 118, 11], [90, 106, 8], [78, 126, 7]], [[34, 118, 11], [30, 106, 8], [42, 126, 7]]],
      },
      {
        name: 'Lucky Chocolate Coin', color: '#e8c07d', crumb: ['#7a4526', '#e8c07d', '#4d2a16'],
        body: `<circle cx="60" cy="80" r="46" fill="#c99b52"/><circle cx="60" cy="80" r="43" fill="none" stroke="#a87a35" stroke-width="3" stroke-dasharray="2.5 4"/>
          <circle cx="60" cy="80" r="36" fill="#e8c07d"/>
          <path d="M60 54L67 72L86 73L71 85L76 103L60 93L44 103L49 85L34 73L53 72Z" fill="#fdf0cf" stroke="#c99b52" stroke-width="2" stroke-linejoin="round"/>
          <path d="M30 62Q38 46 54 41" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.6"/>`,
        bites: [[[104, 74, 12], [102, 88, 10], [98, 62, 8]], [[16, 86, 12], [20, 72, 9], [22, 100, 9]], [[60, 126, 12], [74, 122, 9], [46, 122, 9]], [[62, 36, 12], [76, 38, 9], [48, 38, 9]]],
      },
    ];
    if (nyeSeason) TREATS.splice(0, 2, ...NYE_TREATS);
    const potions = [...document.querySelectorAll('.potion')];
    const treats = [];
    potions.forEach((p, i) => {
      const treat = TREATS[i % TREATS.length];
      p.dataset.everydayLiquid = p.style.getPropertyValue('--liquid');
      p.dataset.everydayLabel = p.getAttribute('aria-label') || '';
      p.dataset.flavor = treat.color;
      const tag = document.createElement('span');
      tag.className = 'potion-flavor';
      tag.textContent = treat.name;
      p.appendChild(tag);

      const wrap = document.createElement('span');
      wrap.className = 'treat';
      wrap.setAttribute('aria-hidden', 'true');
      wrap.innerHTML = `<svg class="treat-svg" viewBox="0 0 120 160">
          <defs><mask id="treat-mask-${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="160"><rect width="120" height="160" fill="#fff"/><g class="treat-bites"></g></mask></defs>
          ${treat.plate || ''}<g class="treat-body" mask="url(#treat-mask-${i})">${treat.body}</g></svg>`;
      p.insertBefore(wrap, p.querySelector('.potion-label'));
      const bitesLayer = wrap.querySelector('.treat-bites');
      let bitten = 0;
      let busy = false;

      const crumbs = (x, y, n, spread) => {
        const layer = document.createElement('span');
        layer.className = 'potion-fx';
        layer.setAttribute('aria-hidden', 'true');
        p.appendChild(layer);
        const scale = wrap.offsetWidth / 120;
        const ox = wrap.offsetLeft + x * scale; const oy = wrap.offsetTop + y * scale;
        for (let k = 0; k < n; k += 1) {
          const el = document.createElement('span');
          el.className = 'fx-crumb';
          const s = 3 + Math.random() * 5;
          el.style.cssText = `left:${ox}px; top:${oy}px; --s:${s.toFixed(1)}px; --c:${treat.crumb[k % treat.crumb.length]}; --dx:${((Math.random() - 0.5) * spread).toFixed(0)}px; --dy:${(40 + Math.random() * 70).toFixed(0)}px; --r:${(Math.random() * 360).toFixed(0)}deg; --d:${(Math.random() * 0.12).toFixed(2)}s`;
          layer.appendChild(el);
        }
        setTimeout(() => layer.remove(), 1400);
      };
      const say = (text) => {
        const el = document.createElement('span');
        el.className = 'fx-nom';
        el.textContent = text;
        el.style.top = `${wrap.offsetTop + 10}px`;
        p.appendChild(el);
        setTimeout(() => el.remove(), 1300);
      };
      const NOMS = ['Nom!', 'Crunch!', 'Mmm!', 'So good!'];
      p.biteTreat = () => {
        if (busy) return;
        if (bitten < treat.bites.length) {
          const bite = treat.bites[bitten];
          bitesLayer.insertAdjacentHTML('beforeend', bite.map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${(r * 1.45).toFixed(1)}" fill="#000"/>`).join(''));
          bitten += 1;
          wrap.classList.remove('is-nom');
          void wrap.offsetWidth;
          wrap.classList.add('is-nom');
          crumbs(bite[0][0], bite[0][1], 9, 70);
          say(NOMS[(bitten - 1) % NOMS.length]);
          return;
        }
        // the last bite: it's gone, then a fresh one comes out of the oven
        busy = true;
        wrap.classList.add('is-gone');
        crumbs(60, 80, 16, 130);
        say('All gone! 😋');
        setTimeout(() => {
          bitesLayer.innerHTML = '';
          bitten = 0;
          wrap.classList.remove('is-gone', 'is-nom');
          wrap.classList.add('is-fresh');
          say('Fresh from the oven!');
          setTimeout(() => { wrap.classList.remove('is-fresh'); busy = false; }, 700);
        }, 1500);
      };
      treats.push({ p, treat });
    });
    const treatHint = document.createElement('p');
    treatHint.className = 'treat-hint';
    treatHint.innerHTML = nyeSeason ? 'Midnight snacks for the new year. Go on, take a bite <span aria-hidden="true">🧁</span>' : 'Fresh out of the oven. Go on, take a bite <span aria-hidden="true">🍪</span>';
    if (potions.length) potions[0].closest('.potion-row').insertAdjacentElement('afterend', treatHint);
    const applyPotions = (on) => treats.forEach(({ p, treat }) => {
      p.style.setProperty('--liquid', on ? treat.color : p.dataset.everydayLiquid);
      const label = p.querySelector('.const-label')?.textContent || '';
      p.setAttribute('aria-label', on ? `${label}. A ${treat.name.toLowerCase()} you can take a bite of.` : p.dataset.everydayLabel);
      treatHint.hidden = !on;
    });

    // ---- a few festive headlines (restored when the mode is off) ----
    const pageFile = (window.location.pathname.split('/').pop() || 'index.html').replace('.html', '') || 'index';
    const pageName = window.location.pathname.startsWith('/blog/') ? `blog-${pageFile}` : pageFile;
    const SIGNOFF = ['.footer-script', nyeSeason ? `Happy ${newYear} <span aria-hidden="true">✦</span>` : 'Merry everything <span aria-hidden="true">✦</span>'];
    const NYE_COPY = {
      index: [
        ['.hero .eyebrow', `Web Developer &amp; Designer · Hello, ${newYear}`],
        ['.hero .hero-tagline', 'New year, new website, same magic'],
        ['.potion-eyebrow', 'Midnight Snacks'],
      ],
      about: [['#about-top .hero-tagline', 'Powered by code, confetti and big plans']],
      contact: [['.invite-card .eyebrow', 'Happy New Year']],
      services: [['.page-hero .eyebrow', `What I Can Build for You in ${newYear}`]],
      toolkit: [['.page-hero .eyebrow', 'Stocked Up for the New Year']],
      process: [['.page-hero .eyebrow', 'A Fresh Start, Step by Step']],
      portfolio: [['.page-hero .eyebrow', 'The Highlight Reel']],
      'blog-index': [['.page-hero .eyebrow', 'Fresh Reads for a Fresh Year']],
      'thank-you': [['.eyebrow', 'Your Wish Went Up Like a Firework']],
    };
    const XMAS_COPY = {
      index: [
        ['.hero .eyebrow', 'Web Developer &amp; Designer · Holiday Edition'],
        ['.hero .hero-tagline', 'Wrapping up websites with a bow on top 🎁'],
        ['.potion-eyebrow', 'Baked Over the Years'],
      ],
      about: [['#about-top .hero-tagline', 'Powered by cocoa, code and fairy lights 🎄']],
      contact: [['.invite-card .eyebrow', 'Happy Holidays']],
      services: [['.page-hero .eyebrow', 'What I Wrap Up for You']],
      toolkit: [['.page-hero .eyebrow', 'The Holiday Pantry']],
      process: [['.page-hero .eyebrow', 'The Process, Gift Wrapped']],
      portfolio: [['.page-hero .eyebrow', "Gifts I've Wrapped"]],
      'blog-index': [['.page-hero .eyebrow', 'Cozy Reads by the Fire']],
      'thank-you': [['.eyebrow', 'Wish Sent to the North Pole']],
    };
    const copySwaps = ((nyeSeason ? NYE_COPY : XMAS_COPY)[pageName] || []).concat([SIGNOFF])
      .map(([sel, html]) => ({ el: document.querySelector(sel), html }))
      .filter((s) => s.el);
    copySwaps.forEach((s) => { s.everyday = s.el.innerHTML; });

    const setXmas = (on, remember) => {
      root.classList.toggle('xmas', on);
      copySwaps.forEach((s) => { s.el.innerHTML = on ? s.html : s.everyday; });
      applyPotions(on);
      if (banner) banner.hidden = !on;
      if (lights) lights.hidden = !on;
      if (garland) garland.hidden = !on;
      applyFestive(on);
      if (snowSky) snowSky.hidden = !on;
      santa.hidden = !on;
      syncToggle();
      if (remember) {
        try { localStorage.setItem('mayaXmas', on ? 'on' : 'off'); } catch (e) { /* ignore */ }
      }
    };
    toggle.addEventListener('click', () => {
      const on = !isXmas();
      setXmas(on, true);
      document.dispatchEvent(new CustomEvent('maya:season'));
      if (nyeSeason) {
        if (on) fireworkShow(4);
        showEggToast(on ? `🎉 <strong>New Year mode on.</strong> Happy ${newYear}!` : '✨ <strong>New Year mode off.</strong> Back to everyday magic.', 2600);
        return;
      }
      showEggToast(on ? '🎄 <strong>Christmas mode on.</strong> Happy holidays!' : '✨ <strong>Christmas mode off.</strong> Back to everyday magic.', 2600);
    });
    setXmas(isXmas(), false);
  }

});

// ==========================================================================
// New pages: Case Studies filters and stamps, Free Audit form, the FAQ
// oracle search, and the 404 signpost
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Case Studies: filter chips, and a "spell cast" stamp as each file scrolls in ----
  const caseList = document.getElementById('case-list');
  if (caseList) {
    const files = [...caseList.querySelectorAll('.case-file')];
    const chips = document.querySelectorAll('.case-chip');
    const countEl = document.getElementById('case-count');
    const LABELS = { websites: 'websites & SEO', automation: 'automations & CRM', apps: 'custom apps & tools', funnels: 'funnels' };
    const applyFilter = (key) => {
      let shown = 0;
      files.forEach((f) => {
        const match = key === 'all' || f.dataset.cats.split(' ').includes(key);
        f.classList.toggle('is-filtered', !match);
        if (match) shown += 1;
      });
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === key)));
      if (countEl) countEl.textContent = key === 'all' ? '' : `${shown} case file${shown === 1 ? '' : 's'} about ${LABELS[key]}`;
    };
    chips.forEach((c) => c.addEventListener('click', () => applyFilter(c.dataset.filter)));

    if ('IntersectionObserver' in window && !calmMotion) {
      const stampObs = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          setTimeout(() => e.target.classList.add('is-stamped'), 350);
          stampObs.unobserve(e.target);
        });
      }, { threshold: 0.45 });
      files.forEach((f) => stampObs.observe(f));
    } else {
      files.forEach((f) => f.classList.add('is-stamped'));
    }
  }

  // ---- Free Audit: tappable check cards, and the form ----
  document.querySelectorAll('.audit-card').forEach((card) => {
    card.addEventListener('click', () => {
      const on = card.getAttribute('aria-pressed') !== 'true';
      document.querySelectorAll('.audit-card').forEach((c) => c.setAttribute('aria-pressed', 'false'));
      card.setAttribute('aria-pressed', String(on));
    });
  });

  const auditForm = document.getElementById('audit-form-el');
  if (auditForm) {
    const urlIn = document.getElementById('audit-url');
    const emailIn = document.getElementById('audit-email');
    const errEl = document.getElementById('audit-error');
    const done = document.getElementById('audit-done');
    const submitBtn = auditForm.querySelector('button[type="submit"]');
    const looksLikeSite = (v) => /^(https?:\/\/)?[^\s/]+\.[^\s]{2,}/i.test(v);
    const looksLikeEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    [urlIn, emailIn].forEach((el) => el.addEventListener('input', () => el.classList.remove('is-invalid')));

    auditForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const site = urlIn.value.trim();
      const email = emailIn.value.trim();
      urlIn.classList.toggle('is-invalid', !looksLikeSite(site));
      emailIn.classList.toggle('is-invalid', !looksLikeEmail(email));
      if (!looksLikeSite(site)) { errEl.textContent = 'Pop in your website address, like yourbusiness.com'; urlIn.focus(); return; }
      if (!looksLikeEmail(email)) { errEl.textContent = 'I need an email address to send your quick wins to.'; emailIn.focus(); return; }
      errEl.textContent = '';
      submitBtn.disabled = true;
      submitBtn.firstChild.textContent = 'Sending… ';

      fetch(auditForm.action, { method: 'POST', body: new FormData(auditForm), headers: { Accept: 'application/json' } })
        .then((res) => { if (!res.ok) throw new Error('Form submission failed'); })
        .then(() => {
          document.getElementById('audit-done-email').textContent = email;
          auditForm.hidden = true;
          done.hidden = false;
          done.focus();
          if (!calmMotion && typeof window.mayaSparkle === 'function') window.mayaSparkle(done);
        })
        .catch(() => {
          errEl.innerHTML = 'That one got lost in the ether. Try again, or email <a href="mailto:kalen.mayaa@gmail.com?subject=Free%20website%20audit">kalen.mayaa@gmail.com</a> with your link.';
          submitBtn.disabled = false;
          submitBtn.firstChild.textContent = 'Send It Over ';
        });
    });
  }

  // ---- FAQ: the oracle filters questions as you type ----
  const oracleIn = document.getElementById('oracle-search');
  if (oracleIn) {
    const wrap = oracleIn.closest('.oracle-ball-wrap');
    const groups = [...document.querySelectorAll('.oracle-group')];
    const qs = [...document.querySelectorAll('.oracle-q')];
    const status = document.getElementById('oracle-status');
    const empty = document.getElementById('oracle-empty');
    const ask = document.getElementById('oracle-ask');
    const SYNONYMS = { price: 'cost', pricing: 'cost', budget: 'cost', quote: 'cost', time: 'long', timeline: 'long', fast: 'long', google: 'seo', mobile: 'phones', ai: 'ai', chatgpt: 'ai', edit: 'update', maintenance: 'support', help: 'support' };
    let thinkTimer;
    const run = () => {
      const raw = oracleIn.value.trim().toLowerCase();
      const words = raw.split(/\s+/).filter((w) => w.length > 1).map((w) => SYNONYMS[w] || w);
      let shown = 0;
      qs.forEach((q) => {
        const hay = q.textContent.toLowerCase();
        const match = !words.length || words.some((w) => hay.includes(w));
        q.hidden = !match;
        if (match) shown += 1;
        if (words.length && match) q.open = shown <= 2;
        if (!words.length) q.open = false;
      });
      groups.forEach((g) => { g.hidden = !g.querySelector('.oracle-q:not([hidden])'); });
      empty.hidden = shown > 0;
      if (!shown && ask) ask.href = `mailto:kalen.mayaa@gmail.com?subject=${encodeURIComponent('A question for the oracle')}&body=${encodeURIComponent(`Hi Maya, I couldn't find this in your FAQ: ${oracleIn.value.trim()}`)}`;
      status.textContent = !words.length ? '' : shown ? `The mist clears… ${shown} answer${shown === 1 ? '' : 's'} found ✦` : '';
      wrap.classList.add('is-thinking');
      clearTimeout(thinkTimer);
      thinkTimer = setTimeout(() => wrap.classList.remove('is-thinking'), 600);
    };
    oracleIn.addEventListener('input', run);
  }

  // ---- 404: show the lost path, and let Wisp point the way ----
  const lostPath = document.getElementById('lost-path');
  if (lostPath) {
    lostPath.textContent = decodeURIComponent(window.location.pathname);
    const signs = [...document.querySelectorAll('.signpost .sign')];
    const LINES = [
      'Psst… the Portfolio shelves are this way. 📚',
      'Home is always a good idea. 🏡',
      'The Case Files have the best stories. 📜',
      'Lost? Maya answers every message. 💌',
      'Try Services, that is where the spells are. 🪄',
    ];
    const ORDER = [1, 0, 3, 4, 2];
    let turn = 0;
    const btn = document.getElementById('ask-wisp');
    const says = document.getElementById('wisp-says');
    btn.addEventListener('click', () => {
      const i = turn % LINES.length;
      signs.forEach((s) => s.classList.remove('is-pointed'));
      signs[ORDER[i]].classList.add('is-pointed');
      says.textContent = LINES[i];
      turn += 1;
    });
  }
});

// Testimonial videos load the (heavy) Google Drive player only when tapped
document.addEventListener('click', (e) => {
  const facade = e.target.closest('.video-facade');
  if (!facade) return;
  const frame = document.createElement('iframe');
  frame.src = facade.dataset.src;
  frame.title = facade.dataset.title || 'Video';
  frame.allow = 'autoplay; fullscreen';
  frame.allowFullscreen = true;
  facade.replaceWith(frame);
  frame.focus();
});

// ---- Christmas: a snow yard along the top of the footer. Falling snow piles
// up on the ground; drag along it to roll a snowball that grows as it picks up
// snow, lift a ball and drop it on a bigger one to stack it, and a stack of
// two or more turns into a snowman with a face, scarf and stick arms ----
document.addEventListener('DOMContentLoaded', () => {
  const footerMain = document.querySelector('.site-footer .footer-main');
  if (!footerMain || !document.documentElement.classList.contains('xmas')) return;

  const yard = document.createElement('div');
  yard.className = 'snow-yard container';
  yard.innerHTML = '<canvas class="snow-yard-canvas" aria-label="Snow yard: drag along the snow to roll a snowball, then stack snowballs to build a snowman" role="img"></canvas><p class="snow-yard-hint">Drag along the snow to roll a snowball, then stack them into a snowman ✦</p>';
  footerMain.parentNode.insertBefore(yard, footerMain);
  const canvas = yard.querySelector('canvas');
  const hint = yard.querySelector('.snow-yard-hint');
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const H = 170;          // canvas height in css px
  const BASE = H - 10;    // y of the bare ground
  const BIN = 2;          // px per snow column
  const MAX_SNOW = 30;
  const SCARVES = ['#CC704B', '#9FC088', '#E8C07D'];
  let W = 0, dpr = 1, cols = 0;
  let snow = new Float32Array(0);
  const flakes = [];
  const balls = [];
  let nextScarf = 0;

  const surfaceAt = (x) => {
    const i = Math.max(0, Math.min(cols - 1, Math.floor(x / BIN)));
    return BASE - snow[i];
  };
  // where a ball of radius r sits: averaged over the snow under it, so it never jitters
  const restY = (x, r) => {
    const i0 = Math.max(0, Math.floor((x - r * 0.6) / BIN)), i1 = Math.min(cols - 1, Math.floor((x + r * 0.6) / BIN));
    let sum = 0, n = 0;
    for (let i = i0; i <= i1; i++) { sum += snow[i]; n++; }
    return BASE - (n ? sum / n : 0) - r * 0.85;
  };

  const resize = () => {
    const w = Math.round(canvas.clientWidth);
    if (!w || w === W) return;
    const old = snow, oldCols = cols;
    W = w; dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / BIN);
    snow = new Float32Array(cols);
    for (let i = 0; i < cols; i++) {
      snow[i] = oldCols ? old[Math.min(oldCols - 1, Math.floor(i * oldCols / cols))]
        : 7 + Math.sin(i * 0.05) * 2 + Math.sin(i * 0.013 + 1) * 3 + (reduce ? 8 : 0);
    }
  };

  // a little ready-made snowman so people see what's possible
  const makeBall = (x, r) => ({ x, y: restY(x, r), r, vy: 0, spin: Math.random() * 6, parent: null, child: null, scarf: SCARVES[nextScarf++ % SCARVES.length], resting: true });
  resize();
  {
    const b1 = makeBall(70, 20), b2 = makeBall(70, 14), b3 = makeBall(70, 10);
    b2.parent = b1; b1.child = b2; b3.parent = b2; b2.child = b3;
    b1.scarf = b2.scarf = b3.scarf = SCARVES[0];
    b2.settled = b3.settled = true;
    balls.push(b1, b2, b3);
  }

  const rootOf = (b) => { while (b.parent) b = b.parent; return b; };
  const stackOf = (root) => { const s = []; let b = root; while (b) { s.push(b); b = b.child; } return s; };

  // ---- input ----
  let held = null, lastX = 0, carried = false;
  const local = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const ballAt = (p) => {
    let best = null;
    balls.forEach((b) => { if (Math.hypot(p.x - b.x, p.y - b.y) <= b.r + 6 && (!best || b.y < best.y)) best = b; });
    return best;
  };

  canvas.addEventListener('pointerdown', (e) => {
    const p = local(e);
    let b = ballAt(p);
    if (b) {
      if (b.parent) { b.parent.child = null; b.parent = null; b.settled = false; }
    } else {
      if (p.y < surfaceAt(p.x) - 40 || balls.length >= 18) return;
      const i = Math.floor(p.x / BIN);
      if (snow[i] < 2) return;
      b = makeBall(p.x, 5);
      balls.push(b);
      snow[i] = Math.max(0, snow[i] - 1.5);
    }
    held = b; offX = p.x - b.x; offY = p.y - b.y; lastX = b.x; tx = b.x; ty = b.y; carried = false;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    yard.classList.add('is-playing');
    e.preventDefault();
  });

  let tx = 0, ty = 0, offX = 0, offY = 0;
  // move the held ball straight to the pointer (called on every pointer move
  // and every frame, so it never trails behind)
  const moveHeld = () => {
    const nx = tx;
    if (carried) {
      held.y = Math.min(ty, restY(nx, held.r));
      held.resting = false; held.vy = 0;
    } else {
      // roll along the ground, scooping up snow as it goes
      const dx = nx - held.x;
      held.spin += dx / held.r;
      // scoop from every column rolled over since the last frame, so a
      // slow frame never skips any snow
      const lo = Math.min(held.x, nx), hi = Math.max(held.x, nx);
      const i0 = Math.max(0, Math.floor((lo - held.r * 0.5) / BIN)), i1 = Math.min(cols - 1, Math.floor((hi + held.r * 0.5) / BIN));
      const amt = dx ? Math.min(0.6, 0.04 + Math.abs(dx) * 0.05) : 0;
      for (let i = i0; i <= i1; i++) {
        const take = Math.min(snow[i], amt);
        snow[i] -= take;
        if (held.r < 34) held.r = Math.sqrt(held.r * held.r + take * 2.2);
      }
      held.y = restY(nx, held.r);
      held.resting = true;
    }
    held.x = nx;
  };

  canvas.addEventListener('pointermove', (e) => {
    if (!held) { canvas.style.cursor = ballAt(local(e)) ? 'grab' : ''; return; }
    const p = local(e);
    // the ball stays exactly under the pointer, keeping the spot you grabbed it by
    tx = Math.max(held.r, Math.min(W - held.r, p.x - offX));
    ty = p.y - offY;
    carried = ty < restY(tx, held.r) - held.r - 14;
    moveHeld();
  });

  const release = () => {
    if (!held) return;
    const b = held; held = null;
    if (carried) {
      // drop onto the top of a stack if it lands on one that's big enough
      let target = null;
      balls.forEach((o) => {
        if (o === b || o.child || rootOf(o) === b) return;
        if (Math.abs(o.x - b.x) < o.r + b.r * 0.4 && b.y < o.y && b.r <= o.r * 1.15) {
          if (!target || o.y < target.y) target = o;
        }
      });
      if (target) {
        b.parent = target; target.child = b; b.scarf = rootOf(target).scarf; b.settled = false;
        if (stackOf(rootOf(target)).length === 2) burst(target.x, target.y - target.r - b.r);
        if (hint) hint.classList.add('is-done');
      } else { b.resting = false; b.vy = 0; }
    }
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  // ---- sparkles when a snowman comes to life ----
  const sparks = [];
  const burst = (x, y) => {
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 70;
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: 1, c: SCARVES[i % 3] });
    }
  };

  // ---- drawing ----
  const drawBall = (b) => {
    const g = ctx.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.2, b.x, b.y, b.r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.75, '#fbf5ec'); g.addColorStop(1, '#d9e1ea');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    // a few lumps that turn as it rolls
    ctx.fillStyle = 'rgba(190, 200, 214, 0.45)';
    for (let k = 0; k < 3; k++) {
      const a = b.spin + k * 2.1;
      ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * b.r * 0.55, b.y + Math.sin(a) * b.r * 0.55, Math.max(1, b.r * 0.09), 0, Math.PI * 2); ctx.fill();
    }
  };

  const drawSnowman = (stack) => {
    if (stack.length < 2) return;
    const head = stack[stack.length - 1];
    const body = stack[stack.length - 2];
    const r = head.r;
    // stick arms on the ball under the head
    ctx.strokeStyle = '#5a3a22'; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1.5, body.r * 0.1);
    [-1, 1].forEach((s) => {
      const sx = body.x + s * body.r * 0.85, sy = body.y - body.r * 0.15;
      const ex = sx + s * body.r * 0.75, ey = sy - body.r * 0.55;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey);
      ctx.moveTo(sx + s * body.r * 0.5, sy - body.r * 0.36); ctx.lineTo(sx + s * body.r * 0.6, sy - body.r * 0.7);
      ctx.stroke();
    });
    // buttons
    ctx.fillStyle = '#3a2414';
    [-0.25, 0.2].forEach((k) => { ctx.beginPath(); ctx.arc(body.x, body.y + body.r * k, Math.max(1, body.r * 0.08), 0, Math.PI * 2); ctx.fill(); });
    // scarf at the neck
    ctx.fillStyle = head.scarf;
    const ny = head.y + r * 0.78;
    ctx.beginPath(); ctx.ellipse(head.x, ny, r * 0.95, Math.max(2, r * 0.2), 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(head.x + r * 0.3, ny, Math.max(2, r * 0.28), r * 0.75);
    // a party hat at New Year
    if (document.documentElement.classList.contains('nye')) {
      const by = head.y - r * 0.82;
      ctx.fillStyle = head.scarf;
      ctx.beginPath(); ctx.moveTo(head.x - r * 0.5, by); ctx.lineTo(head.x, by - r * 1.15); ctx.lineTo(head.x + r * 0.5, by); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e8c07d';
      ctx.beginPath(); ctx.arc(head.x, by - r * 1.15, Math.max(2, r * 0.18), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(head.x, by, r * 0.54, Math.max(1.5, r * 0.11), 0, 0, Math.PI * 2); ctx.fill();
    }
    // face
    ctx.fillStyle = '#3a2414';
    [-1, 1].forEach((s) => { ctx.beginPath(); ctx.arc(head.x + s * r * 0.33, head.y - r * 0.2, Math.max(1, r * 0.11), 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#E07A3F';
    ctx.beginPath(); ctx.moveTo(head.x, head.y - r * 0.02); ctx.lineTo(head.x + r * 0.75, head.y + r * 0.1); ctx.lineTo(head.x, head.y + r * 0.2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3a2414'; ctx.lineWidth = Math.max(1, r * 0.07);
    ctx.beginPath(); ctx.arc(head.x, head.y + r * 0.2, r * 0.35, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  };

  const drawSnow = () => {
    ctx.fillStyle = '#fffaf2';
    ctx.beginPath(); ctx.moveTo(0, H);
    ctx.lineTo(0, BASE - snow[0]);
    for (let i = 2; i < cols - 2; i += 2) {
      const xm = (i + 1) * BIN, ym = BASE - (snow[i] + snow[i + 2]) / 2;
      ctx.quadraticCurveTo(i * BIN, BASE - snow[i], xm, ym);
    }
    ctx.lineTo(W, BASE - snow[cols - 1]); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  };

  // ---- loop ----
  let running = false, last = 0, flakeClock = 0;
  const step = (now) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    resize();

    // new flakes, a steady gentle fall
    if (!reduce) {
      flakeClock += dt;
      while (flakeClock > 0.035) { flakeClock -= 0.035; flakes.push({ x: Math.random() * W, y: -4, v: 22 + Math.random() * 26, r: 1 + Math.random() * 1.6, p: Math.random() * 6 }); }
    }
    for (let i = flakes.length - 1; i >= 0; i--) {
      const f = flakes[i];
      f.y += f.v * dt; f.x += Math.sin(now / 900 + f.p) * 0.3;
      const c = Math.floor(f.x / BIN);
      let land = c >= 0 && c < cols && f.y >= BASE - snow[c];
      // flakes landing on a snowball just melt into it
      if (!land) for (const b of balls) { if (Math.hypot(f.x - b.x, f.y - b.y) < b.r) { land = true; break; } }
      if (land) {
        if (c >= 0 && c < cols && snow[c] < MAX_SNOW && f.y >= BASE - snow[c] - 1) {
          [[-2, 0.15], [-1, 0.3], [0, 0.45], [1, 0.3], [2, 0.15]].forEach(([o, w]) => { const k = c + o; if (k >= 0 && k < cols) snow[k] += w; });
        }
        flakes.splice(i, 1);
      } else if (f.y > H) flakes.splice(i, 1);
    }
    // snow settles into soft slopes
    for (let i = 0; i < cols - 1; i++) {
      const d = snow[i] - snow[i + 1];
      if (Math.abs(d) > 0.5) { const m = d * 0.18; snow[i] -= m; snow[i + 1] += m; }
    }

    const ease = 1 - Math.exp(-dt * 20);
    if (held) moveHeld();
    // loose balls settle onto the snow (or drop to it)
    balls.forEach((b) => {
      if (b.parent || b === held) return;
      const rest = restY(b.x, b.r);
      if (b.resting) b.y += (rest - b.y) * Math.min(1, dt * 10);
      else { b.vy += 900 * dt; b.y += b.vy * dt; if (b.y >= rest) { b.y = rest; b.vy = b.vy > 120 ? -b.vy * 0.25 : 0; if (!b.vy) b.resting = true; } }
    });
    // stacked balls glide onto the ball below them
    balls.forEach((b) => {
      if (b.parent) return;
      let p = b, c = b.child;
      while (c) {
        const k = c.settled ? 1 : ease;
        c.x += (p.x - c.x) * k;
        c.y += (p.y - p.r * 0.82 - c.r * 0.82 - c.y) * k;
        if (!c.settled && Math.abs(c.x - p.x) < 0.5 && Math.abs(p.y - p.r * 0.82 - c.r * 0.82 - c.y) < 0.5) c.settled = true;
        p = c; c = c.child;
      }
    });

    // draw
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fdf6e9';
    flakes.forEach((f) => { ctx.globalAlpha = 0.55 + f.r * 0.15; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill(); });
    ctx.globalAlpha = 1;
    drawSnow();
    balls.filter((b) => !b.parent).sort((a, b) => a.x - b.x).forEach((root) => {
      const stack = stackOf(root);
      stack.forEach(drawBall);
      drawSnowman(stack);
    });
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt * 1.2; if (s.life <= 0) { sparks.splice(i, 1); continue; }
      s.vy += 120 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      ctx.globalAlpha = s.life; ctx.fillStyle = s.c;
      ctx.beginPath(); ctx.arc(s.x, s.y, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(step);
  };

  let raf = 0;
  const start = () => { if (!running) { running = true; last = 0; raf = requestAnimationFrame(step); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  let inView = !('IntersectionObserver' in window);
  if (!inView) {
    new IntersectionObserver((entries) => {
      inView = entries.some((e) => e.isIntersecting);
      if (inView && !document.hidden) start(); else stop();
    }).observe(yard);
  } else start();
  // pause in a background tab, and pick up again on return
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop(); else if (inView) start();
  });
});

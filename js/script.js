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

  // ---- Toolkit accordion ----
  const accordionItems = document.querySelectorAll('.accordion-item');
  accordionItems.forEach((item) => {
    const head = item.querySelector('.accordion-head');
    if (!head) return;
    head.addEventListener('click', () => {
      const willOpen = !item.classList.contains('open');
      accordionItems.forEach((other) => {
        other.classList.remove('open');
        other.querySelector('.accordion-head')?.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('open');
        head.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ---- Toolkit cauldron: tap ingredients to drop them in, then email the recipe ----
  const cauldron = document.getElementById('cauldron');
  const toolChips = document.querySelectorAll('.accordion button.chip');

  if (cauldron && toolChips.length) {
    const pot = document.getElementById('cauldron-pot');
    const picksList = document.getElementById('cauldron-picks');
    const sendLink = document.getElementById('cauldron-send');
    const clearBtn = document.getElementById('cauldron-clear');
    const hint = document.getElementById('cauldron-hint');
    const defaultHint = hint ? hint.textContent : '';
    const picks = new Set();
    const MAX_PICKS = 12;

    const ingredientCount = document.getElementById('ingredient-count');
    const shelfCount = document.getElementById('shelf-count');
    if (ingredientCount) ingredientCount.textContent = toolChips.length;
    if (shelfCount) shelfCount.textContent = document.querySelectorAll('.accordion-item').length;

    toolChips.forEach((chip) => chip.setAttribute('aria-pressed', 'false'));

    const cauldronToast = (text) => {
      if (!toast) return;
      const rect = cauldron.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) return;
      toast.textContent = text;
      toast.classList.add('show');
      clearTimeout(cauldronToast.timer);
      cauldronToast.timer = setTimeout(() => toast.classList.remove('show'), 1600);
    };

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
      pot?.style.setProperty('--fill', Math.min(count, 8));
      clearBtn.hidden = count === 0;
      sendLink.setAttribute('aria-disabled', count === 0 ? 'true' : 'false');
      if (hint) {
        hint.textContent = count === 0
          ? defaultHint
          : `${count} ingredient${count === 1 ? '' : 's'} bubbling. Add more, or send the recipe my way.`;
      }

      const list = [...picks].map((name) => `- ${name}`).join('\n');
      const subject = 'A project brewed on your Toolkit page';
      const body = `Hi Maya,\n\nI would love to brew a project with these ingredients:\n${list}\n\nHere is a little about what I have in mind:\n\n`;
      sendLink.href = `mailto:kalen.mayaa@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      toolChips.forEach((chip) => chip.setAttribute('aria-pressed', picks.has(chip.textContent.trim()) ? 'true' : 'false'));
    };

    const toggle = (name, sourceEl) => {
      if (picks.has(name)) {
        picks.delete(name);
      } else {
        if (picks.size >= MAX_PICKS) {
          cauldronToast('The cauldron is full! Send this brew first.');
          return;
        }
        picks.add(name);
        if (pot && !prefersReducedMotion) {
          pot.classList.remove('splash');
          void pot.offsetWidth;
          pot.classList.add('splash');
        }
        if (sourceEl) spawnCardSparkle(sourceEl.closest('.accordion-body') || cauldron, 3);
        cauldronToast(`🧪 ${name} added to your cauldron`);
      }
      render();
    };

    toolChips.forEach((chip) => {
      chip.addEventListener('click', () => toggle(chip.textContent.trim(), chip));
    });
    clearBtn.addEventListener('click', () => { picks.clear(); render(); });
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

  // ---- Floating "Email Me" button: hide once the real Contact card, or the
  // footer (which has its own email link), is on screen ----
  const emailFab = document.getElementById('email-fab');
  const fabTargets = [document.getElementById('contact'), document.getElementById('site-footer')].filter(Boolean);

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

  // ---- Hero collage: the whole scene tilts gently toward the cursor ----
  const collage = document.getElementById('collage');
  const collageGrid = document.getElementById('collage-grid');
  if (collage && collageGrid && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    collage.addEventListener('mousemove', (e) => {
      const rect = collage.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      collageGrid.style.transform = `rotateX(${(-py * 10).toFixed(1)}deg) rotateY(${(px * 10).toFixed(1)}deg)`;
    });
    collage.addEventListener('mouseleave', () => {
      collageGrid.style.transform = 'rotateX(0) rotateY(0)';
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

    const positionCursor = (x, y) => {
      cursor.style.transform = `translate(${x - 4}px, ${y - 26}px) rotate(-40deg)`;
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
    // in a holiday season Wisp mostly talks about the holiday, with the odd usual line
    const pickWispLine = () => {
      let pool = WISP_LINES;
      if (isSpooky() && Math.random() < 0.7) pool = SPOOKY_WISP_LINES;
      else if (isThanks() && Math.random() < 0.7) pool = THANKS_WISP_LINES;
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
    else if (t.closest('.accordion button.chip')) findEgg('cauldron', ...at);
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

});

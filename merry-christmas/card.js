// Maya's Christmas House.
// A cinematic stage of five rendered scenes sits behind the page. Scrolling
// flies the camera through them: in between snowy branches, over a valley,
// down a lit village street, up to a house with six glowing windows (each one
// opens a gift), and finally inside by the fire to write a wish list.
// Add ?name=Sarah to the link to greet someone by name.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const phone = () => innerWidth < 760;
  const IW = 1536, IH = 864;
  const PARTY = ['#ff4d6d', '#ffd23f', '#3ddc84', '#4cc9f0', '#c77dff', '#ff8fab', '#ffffff'];

  // ---------------------------------------------------------------- name
  const rawName = (new URLSearchParams(location.search).get('name') || '').trim().slice(0, 40);
  const name = rawName ? rawName.charAt(0).toUpperCase() + rawName.slice(1) : '';
  if (!name) document.querySelector(".note-dear").textContent = "Hey there,";
  if (name) {
    $('dear-name').textContent = name;
    $('greet-name').textContent = `, ${name}`;
    $('hero-name').textContent = `, ${name}`;
    $('loader-name').textContent = name;
    $('loader-for').hidden = false;
    $('wish-name').value = name;
    $('sign-name').textContent = name;
    document.title = `Merry Christmas, ${name} ✦`;
  }

  // ---------------------------------------------------- words that fill in
  const reveals = [...document.querySelectorAll('[data-reveal]')];
  const splitWords = (el) => {
    [...el.childNodes].forEach((node) => {
      if (node.nodeType === 3) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s);
        });
        node.replaceWith(frag);
      } else if (node.nodeType === 1) splitWords(node);
    });
  };
  reveals.forEach((el) => { splitWords(el); el._words = [...el.querySelectorAll('.w')]; el._on = 0; });
  const io = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-fade]').forEach((el) => io.observe(el));

  // ---------------------------------------------------------------- Santa art
  document.querySelector('.sleigh-art').innerHTML = '<img class="sleigh" src="/merry-christmas/santa-sleigh.webp" alt="" width="1100" height="488" decoding="async">';

  // ============================================================ the stage
  const shots = {};
  document.querySelectorAll('.shot').forEach((el) => { shots[el.dataset.shot] = { el, frame: el.querySelector('.frame'), op: -1, tf: '' }; });
  let W = innerWidth, H = innerHeight;

  // where the camera looks: zoom z around a focal point (fx, fy) of the image
  const placement = (z, fx, fy, fitW) => {
    let s = Math.max(W / IW, H / IH);
    if (fitW && W / H < 1.3) s = Math.min(s, W / fitW);
    const S = s * z;
    let tx = W * 0.5 - fx * IW * S, ty = H * 0.5 - fy * IH * S;
    if (IW * S >= W) tx = clamp(tx, W - IW * S, 0); else tx = (W - IW * S) / 2;
    if (IH * S >= H) ty = clamp(ty, H - IH * S, 0); else ty = (H - IH * S) / 2;
    return { S, tx, ty, base: s };
  };
  const apply = (sh, op, p, blur) => {
    if (Math.abs(op - sh.op) > 0.002) { sh.el.style.opacity = op.toFixed(3); sh.op = op; }
    sh.el.style.visibility = op < 0.003 ? 'hidden' : 'visible';
    if (op < 0.003) return;
    const tf = `translate3d(${p.tx.toFixed(2)}px, ${p.ty.toFixed(2)}px, 0) scale(${p.S.toFixed(5)})`;
    if (tf !== sh.tf) { sh.frame.style.transform = tf; sh.tf = tf; }
    const f = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : 'none';
    if (f !== sh.blur) { sh.frame.style.filter = f; sh.blur = f; }
  };

  // section anchors, measured in pixels of scroll
  let A = {}, maxScroll = 1;
  const measure = () => {
    W = innerWidth; H = innerHeight;
    maxScroll = Math.max(1, document.documentElement.scrollHeight - H);
    const top = (id) => $(id).offsetTop, h = (id) => $(id).offsetHeight;
    A = {
      heroEnd: top('hero') + h('hero') - H,
      greet: top('greeting'), note: top('note'), village: top('village'),
      house: top('house'), houseEnd: top('house') + h('house') - H,
      bonus: top('bonus'), bonusH: h('bonus'), wish: top('wishes'),
    };
    santaKeys = null;
    sizeFx();
  };

  // ============================================================ six windows
  const GIFTS = [
    { c: '#d23a45', wrap: ['#d23a45', '#8f1d26'], rib: '#fbf3e4', item: '✉️', label: 'For more enquiries', title: 'A website that brings in leads.', desc: 'Clear pages, one obvious next step and forms people actually fill in, built around the calls, bookings or sales you want.', r: [455, 262, 152, 182] },
    { c: '#2f9e5b', wrap: ['#2f9e5b', '#145233'], rib: '#f2c46d', item: '🔍', label: 'For being found', title: 'SEO & AEO, on Google and inside AI answers.', desc: "Show up on Google and in answers from tools like ChatGPT, so people find you right when they're ready to buy.", r: [688, 236, 172, 204] },
    { c: '#e0a72a', wrap: ['#f2c46d', '#c48a1d'], rib: '#d23a45', item: '🛍️', label: 'For selling online', title: 'A Shopify store people love to shop.', desc: "A shop that's easy to browse, quick to check out and simple for you to run.", r: [930, 262, 160, 182] },
    { c: '#2f6fe0', wrap: ['#2f6fe0', '#173f86'], rib: '#fbf3e4', item: '⚙️', label: 'For your free time', title: 'Automations that do the admin for you.', desc: "Zapier, Make and n8n quietly handle the follow-ups, bookings and admin, so you don't have to.", r: [450, 466, 162, 210] },
    { c: '#e0569b', wrap: ['#e0569b', '#9c2d66'], rib: '#fbf3e4', item: '💬', label: 'For round-the-clock help', title: 'An AI chatbot that answers while you sleep.', desc: 'A friendly assistant on your site that answers questions and books calls, day and night.', r: [684, 458, 170, 252] },
    { c: '#8a5ce6', wrap: ['#8a5ce6', '#4f2f9c'], rib: '#f2c46d', item: '🎨', label: 'For a fresh look', title: 'Brand & design that looks as good as you are.', desc: 'Logos, banners and brand kits that make your business instantly recognisable.', r: [930, 466, 162, 210] },
  ];
  const hotspots = $('hotspots');
  const dots = $('dots');
  const opened = GIFTS.map(() => false);
  GIFTS.forEach((g, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'win';
    b.style.cssText = `left:${g.r[0]}px;top:${g.r[1]}px;width:${g.r[2]}px;height:${g.r[3]}px;--d:${(i * 0.37).toFixed(2)}s`;
    b.setAttribute('aria-label', `Open window ${i + 1}: ${g.label}`);
    b.innerHTML = `<span class="win-tag" aria-hidden="true">${i + 1}</span>`;
    b.addEventListener('click', () => openGift(i));
    hotspots.appendChild(b);
    const d = document.createElement('i'); d.style.setProperty('--c', g.c); dots.appendChild(d);
  });
  const wins = [...hotspots.children];

  // the house camera can leave the scroll path to look into one window
  const houseCam = { z: 1, fx: 0.5, fy: 0.56, vz: 0, vfx: 0, vfy: 0 };
  let openIdx = -1;

  const gift = $('gift');
  const present = $('present');
  let presentAnim = 0;
  const unwrap = () => {
    cancelAnimationFrame(presentAnim);
    const set = (b, l, g) => { present.style.setProperty('--bow', b); present.style.setProperty('--lid', l); present.style.setProperty('--glow', g); };
    if (reduce) { set(1, 1, 1); return; }
    set(0, 0, 0);
    const t0 = performance.now();
    let burst = false;
    const step = (now) => {
      const t = (now - t0) / 1000;
      set(sstep(0.35, 0.8, t), sstep(0.7, 1.15, t), sstep(1.0, 1.6, t));
      if (!burst && t > 1.0) { burst = true; const r = present.getBoundingClientRect(); pop(r.left + r.width / 2, r.top + r.height * 0.4, 34); }
      if (t < 1.7) presentAnim = requestAnimationFrame(step);
    };
    presentAnim = requestAnimationFrame(step);
  };
  const fillGift = (i) => {
    const g = GIFTS[i];
    $('gift-num').textContent = `Window ${i + 1} of 6`;
    $('gift-card').style.setProperty('--c', g.c);
    $('gift-label').textContent = g.label;
    $('gift-title').textContent = g.title;
    $('gift-desc').textContent = g.desc;
    $('gift-item').textContent = g.item;
    present.style.setProperty('--wrap', g.wrap[0]); present.style.setProperty('--wrap2', g.wrap[1]); present.style.setProperty('--ribbon', g.rib);
    $('gift-prev').hidden = i === 0;
    $('gift-next').textContent = i === 5 ? 'Back to the house' : 'Next window →';
  };
  let lastFocus = null, showTimer = 0;
  const openGift = (i) => {
    if (openIdx === -1) lastFocus = document.activeElement;
    openIdx = i;
    document.documentElement.classList.add('is-modal');
    document.documentElement.style.overflow = 'hidden';
    wins.forEach((w, k) => w.classList.toggle('is-active', k === i));
    sparkleBurst(i);
    clearTimeout(showTimer);
    fillGift(i);
    const show = () => {
      gift.hidden = false;
      requestAnimationFrame(() => gift.classList.add('is-open'));
      unwrap();
      $('gift-next').focus({ preventScroll: true });
    };
    if (gift.hidden) showTimer = setTimeout(show, reduce ? 0 : 650); else unwrap();
    if (!opened[i]) {
      opened[i] = true;
      wins[i].classList.add('is-opened');
      dots.children[i].classList.add('is-on');
      const n = opened.filter(Boolean).length;
      $('count-text').textContent = n === 6 ? 'All 6 opened! Keep scrolling for one more' : `${n} of 6 opened`;
      chime(i);
    }
  };
  const closeGift = () => {
    if (openIdx === -1) return;
    const all = opened.every(Boolean);
    openIdx = -1;
    gift.classList.remove('is-open');
    clearTimeout(showTimer);
    setTimeout(() => { if (openIdx === -1) gift.hidden = true; }, 600);
    wins.forEach((w) => w.classList.remove('is-active'));
    document.documentElement.classList.remove('is-modal');
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    if (all && !celebrated) { celebrated = true; setTimeout(() => { say('You opened them all! One more below ↓', 3600); pop(W / 2, H * 0.4, 70); }, 700); }
  };
  let celebrated = false;
  $('gift-close').addEventListener('click', closeGift);
  $('gift-prev').addEventListener('click', () => { if (openIdx > 0) openGift(openIdx - 1); });
  $('gift-next').addEventListener('click', () => { if (openIdx < 5) openGift(openIdx + 1); else closeGift(); });
  gift.addEventListener('click', (e) => { if (e.target === gift) closeGift(); });
  addEventListener('keydown', (e) => {
    if (openIdx === -1) return;
    if (e.key === 'Escape') closeGift();
    else if (e.key === 'ArrowRight' && openIdx < 5) openGift(openIdx + 1);
    else if (e.key === 'ArrowLeft' && openIdx > 0) openGift(openIdx - 1);
  });

  // ============================================================ snow & sparkle
  const fx = $('fx');
  const g2 = fx.getContext('2d');
  let DPR = 1, flakes = [], sparks = [], snowOn = true, snowAmt = 1;
  const bokeh = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
  })();
  const sizeFx = () => {
    DPR = Math.min(phone() ? 1.5 : 1.25, devicePixelRatio || 1);
    fx.width = Math.round(W * DPR); fx.height = Math.round(H * DPR);
    g2.setTransform(DPR, 0, 0, DPR, 0, 0);
    const n = reduce ? 0 : (phone() ? 90 : 190);
    if (flakes.length !== n) flakes = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), z: Math.pow(Math.random(), 1.6), p: Math.random() * 6.28 }));
  };
  const sparkle = (x, y, n, spread = 40) => {
    if (reduce) return;
    for (let i = 0; i < n; i++) sparks.push({ x: x + (Math.random() - 0.5) * 12, y: y + (Math.random() - 0.5) * 12, vx: (Math.random() - 0.5) * spread, vy: (Math.random() - 0.5) * spread, life: 0.7 + Math.random() * 0.6, r: 1.2 + Math.random() * 2, c: PARTY[Math.floor(Math.random() * PARTY.length)] });
  };
  const sparkleBurst = (i) => {
    const r = GIFTS[i].r, hs = hotspots.getBoundingClientRect(), k = hs.width / IW;
    sparkle(hs.left + (r[0] + r[2] / 2) * k, hs.top + (r[1] + r[3] / 2) * k, 40, 260);
  };
  const drawFx = (dt, t) => {
    g2.clearRect(0, 0, W, H);
    snowAmt = lerp(snowAmt, snowOn ? 1 : 0, 1 - Math.exp(-dt * 3));
    if (snowAmt > 0.01) {
      const wind = Math.sin(t * 0.25) * 18;
      flakes.forEach((f) => {
        const depth = 0.25 + f.z * 0.95;
        f.y += (dt * (28 + 70 * depth) - scrollVel * dt * 0.22 * depth) / H;
        f.x += (dt * (wind * depth + Math.sin(t * 0.9 + f.p) * 14 * depth)) / W;
        if (f.y > 1.05) { f.y -= 1.1; f.x = Math.random(); } else if (f.y < -0.05) { f.y += 1.1; f.x = Math.random(); }
        if (f.x > 1.05) f.x -= 1.1; else if (f.x < -0.05) f.x += 1.1;
        const x = f.x * W, y = f.y * H;
        if (f.z > 0.93) {                       // big soft flakes right by the camera
          const s = 22 + (f.z - 0.93) * 500;
          g2.globalAlpha = 0.28 * snowAmt; g2.drawImage(bokeh, x - s / 2, y - s / 2, s, s);
        } else {
          const r = 0.6 + depth * 2.1;
          g2.globalAlpha = (0.35 + depth * 0.55) * snowAmt;
          const stretch = clamp(Math.abs(scrollVel) * 0.012 * depth, 0, 14);
          if (stretch > 1.5) { g2.strokeStyle = '#fff'; g2.lineWidth = r * 1.4; g2.lineCap = 'round'; g2.beginPath(); g2.moveTo(x, y); g2.lineTo(x, y + Math.sign(scrollVel) * stretch); g2.stroke(); }
          else { g2.drawImage(bokeh, x - r * 2, y - r * 2, r * 4, r * 4); }
        }
      });
    }
    g2.globalCompositeOperation = 'lighter';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 26 * dt; s.vx *= 0.985;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      const r = s.r * Math.min(1, s.life * 1.5);
      g2.globalAlpha = Math.min(1, s.life * 1.4); g2.fillStyle = s.c;
      g2.beginPath(); g2.moveTo(s.x, s.y - r * 2.4); g2.quadraticCurveTo(s.x, s.y, s.x + r * 2.4, s.y); g2.quadraticCurveTo(s.x, s.y, s.x, s.y + r * 2.4); g2.quadraticCurveTo(s.x, s.y, s.x - r * 2.4, s.y); g2.quadraticCurveTo(s.x, s.y, s.x, s.y - r * 2.4); g2.fill();
    }
    g2.globalCompositeOperation = 'source-over'; g2.globalAlpha = 1;
  };
  const pop = (x, y, n = 26) => {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.className = 'pop';
      const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 220;
      p.style.cssText = `left:${x}px;top:${y}px;background:${PARTY[i % 6]};--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d - 60).toFixed(0)}px;--r:${(Math.random() * 720 - 360).toFixed(0)}deg;border-radius:${i % 3 ? '2px' : '50%'}`;
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 1300);
    }
  };

  // ============================================================ Santa
  const float = $('santa-float'), turn = float.querySelector('.santa-turn'), says = $('santa-says');
  const fl = { x: -600, y: 0, s: 1, o: 0, tilt: 0, face: 1, want: 1, vx: 0, vy: 0, vs: 0, vt: 0, vf: 0 };
  const gd = { x: 0, y: 0, s: 1, vx: 0, vy: 0, vs: 0 };
  let vxF = 0, vyF = 0, FW = 0;
  const floatW = () => FW || (FW = float.offsetWidth || 300);
  const spring = (x, v, to, T, dt) => {
    const w = 2 / T, k = w * dt, e = 1 / (1 + k + 0.48 * k * k + 0.235 * k * k * k);
    const c = x - to, tt = (v + w * c) * dt;
    return [to + (c + tt) * e, (v - w * tt) * e];
  };
  let santaKeys = null;
  const pose = (cx, cy, s, o = 1, say) => ({ cx, cy, s, o, say });
  const buildSantaKeys = () => {
    const p = phone();
    return [
      [0, p ? pose(0.5, 0.14, 0.9) : pose(0.76, 0.2, 0.9)],
      [A.heroEnd * 0.85, p ? pose(0.5, 0.1, 0.6) : pose(0.68, 0.14, 0.55)],
      [A.greet + H * 0.2, p ? pose(0.5, 0.62, 0.55, 1, 'Follow me!') : pose(0.82, 0.52, 0.5, 1, 'Follow me!')],
      [A.note + H * 0.3, p ? pose(0.5, 0.08, 0.6) : pose(0.8, 0.3, 0.6)],
      [A.village + H * 0.1, p ? pose(0.5, 0.12, 0.6, 1, 'This way!') : pose(0.5, 0.13, 0.5, 1, 'This way!')],
      [A.house + H * 0.15, p ? pose(0.5, 0.1, 0.55, 1, 'Open a window!') : pose(0.86, 0.2, 0.42, 1, 'Open a window!')],
      [A.houseEnd, p ? pose(0.5, 0.1, 0.55) : pose(0.86, 0.2, 0.42)],
      [A.bonus + A.bonusH * 0.45, p ? pose(0.45, 0.14, 0.4) : pose(0.76, 0.22, 0.32)],
      [A.wish + H * 0.1, p ? pose(0.5, 0.1, 0.45, 1, "I'll deliver your wishes!") : pose(0.24, 0.86, 0.34, 1, "I'll deliver your wishes to Maya!")],
      [maxScroll, p ? pose(0.5, 0.56, 0.45, 1, 'Merry everything!') : pose(0.22, 0.62, 0.36, 1, 'Merry everything!')],
    ];
  };
  const cr = (p0, p1, p2, p3, t) => 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  const santaTarget = (y) => {
    if (!santaKeys) santaKeys = buildSantaKeys();
    const K = santaKeys;
    let i = 0;
    while (i < K.length - 2 && y >= K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1];
    const t = clamp((y - a[0]) / Math.max(1, b[0] - a[0]), 0, 1);
    const p0 = K[Math.max(0, i - 1)][1], p3 = K[Math.min(K.length - 1, i + 2)][1];
    const v = (k) => cr(p0[k], a[1][k], b[1][k], p3[k], t);
    const s = clamp(v('s'), 0.2, 1.2), w = floatW() * s;
    let near = null;
    K.forEach((k) => { if (k[1].say && Math.abs(y - k[0]) < H * 0.3) near = k; });
    return { x: v('cx') * W - w / 2, y: v('cy') * H - w * 0.22, s, near };
  };
  let santaMode = 'wait', introT0 = 0, lastSaid = null, restFor = 0, sayTimer = 0;
  const say = (text, ms = 2800) => {
    clearTimeout(sayTimer);
    says.textContent = text; says.classList.add('is-on');
    sayTimer = setTimeout(() => says.classList.remove('is-on'), ms);
  };
  const introPos = (k) => {
    const end = santaTarget(smoothY);
    const p0 = { x: -floatW() * 1.3, y: H * 0.75 }, p1 = { x: W * 0.2, y: H * 0.85 }, p2 = { x: W * 0.45, y: -H * 0.05 }, p3 = { x: end.x, y: end.y };
    const u = 1 - k;
    return { x: u * u * u * p0.x + 3 * u * u * k * p1.x + 3 * u * k * k * p2.x + k * k * k * p3.x, y: u * u * u * p0.y + 3 * u * u * k * p1.y + 3 * u * k * k * p2.y + k * k * k * p3.y, s: lerp(1.3, end.s, k) };
  };
  const moveSanta = (now, dt) => {
    if (santaMode === 'wait') return;
    if (santaMode === 'intro') {
      const k = clamp((now - introT0) / 4200, 0, 1);
      const e = k * k * k * (k * (k * 6 - 15) + 10);
      const p = introPos(e), px = fl.x, py = fl.y;
      fl.x = p.x; fl.y = p.y; fl.s = p.s; fl.o = Math.min(1, k * 5);
      fl.vx = (fl.x - px) / Math.max(dt, 0.001); fl.vy = (fl.y - py) / Math.max(dt, 0.001);
      if (k > 0.72 && !lastSaid) { lastSaid = 'intro'; say(name ? `Ho ho ho! Merry Christmas, ${name}!` : 'Ho ho ho! Merry Christmas!', 3200); }
      if (k >= 1) { santaMode = 'scroll'; Object.assign(gd, { x: fl.x, y: fl.y, s: fl.s, vx: 0, vy: 0, vs: 0 }); }
    } else {
      const tgt = santaTarget(smoothY);
      [gd.x, gd.vx] = spring(gd.x, gd.vx, tgt.x, 0.5, dt);
      [gd.y, gd.vy] = spring(gd.y, gd.vy, tgt.y, 0.5, dt);
      [gd.s, gd.vs] = spring(gd.s, gd.vs, tgt.s, 0.6, dt);
      [fl.x, fl.vx] = spring(fl.x, fl.vx, gd.x, 0.42, dt);
      [fl.y, fl.vy] = spring(fl.y, fl.vy, gd.y, 0.42, dt);
      [fl.s, fl.vs] = spring(fl.s, fl.vs, gd.s, 0.5, dt);
      fl.o = lerp(fl.o, openIdx === -1 ? 1 : 0, 1 - Math.exp(-dt * 4));
      const resting = Math.abs(scrollVel) < 30 && openIdx === -1;
      if (tgt.near && tgt.near !== lastSaid && resting) { restFor += dt; if (restFor > 0.6) { lastSaid = tgt.near; say(tgt.near[1].say); } }
      else restFor = 0;
    }
    const lp = 1 - Math.exp(-dt * 2.5);
    vxF = lerp(vxF, fl.vx, lp); vyF = lerp(vyF, fl.vy, lp);
    if (vxF > 170) fl.want = 1; else if (vxF < -170) fl.want = -1;
    [fl.face, fl.vf] = spring(fl.face, fl.vf, fl.want, 0.7, dt);
    const f = clamp(fl.face, -1, 1), sign = f >= 0 ? 1 : -1;
    const bank = clamp(vyF * 0.012, -8, 8) * sign + clamp(Math.abs(vxF) * 0.0025, 0, 4) * sign;
    [fl.tilt, fl.vt] = spring(fl.tilt, fl.vt, bank, 0.6, dt);
    const t = now / 1000, amp = reduce ? 0 : fl.s;
    const ix = (Math.sin(t * 0.55) * 12 + Math.sin(t * 0.23 + 1) * 8) * amp;
    const iy = (Math.sin(t * 0.83) * 9 + Math.sin(t * 0.31 + 2) * 6) * amp;
    const ir = Math.sin(t * 0.7 + 0.5) * 1.4;
    const turnK = Math.sin(Math.PI / 2 * (1 - Math.abs(f)));
    float.style.opacity = fl.o.toFixed(3);
    float.style.transform = `translate3d(${(fl.x + ix).toFixed(2)}px, ${(fl.y + iy + turnK * 10).toFixed(2)}px, 0) rotate(${(fl.tilt + ir).toFixed(3)}deg) scale(${fl.s.toFixed(4)})`;
    turn.style.transform = `perspective(1100px) rotateY(${((1 - f) * 90).toFixed(2)}deg)`;
    const speed = Math.hypot(fl.vx, fl.vy);
    if (speed > 40 && fl.o > 0.3 && !reduce) {
      const w = floatW() * fl.s;
      sparkle(fl.x + ix + w * (f > 0 ? 0.04 : 0.96), fl.y + iy + w * 0.36, Math.min(3, Math.ceil(speed / 260)), 40);
    }
  };

  // ============================================================ music box
  // "We Wish You a Merry Christmas" (traditional), played on a little music box
  let actx = null, master = null, musicOn = false, musicTimer = 0, nextAt = 0, noteIdx = 0;
  const N = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const D4 = 62, E4 = 64, F4s = 66, G4 = 67, A4 = 69, B4 = 71, C5 = 72, D5 = 74, G3 = 55, C4 = 60, D3 = 50, B3 = 59;
  const TUNE = [
    [D4, 1], [G4, 1], [G4, 0.5], [A4, 0.5], [G4, 0.5], [F4s, 0.5], [E4, 1], [E4, 1], [E4, 1],
    [A4, 1], [A4, 0.5], [B4, 0.5], [A4, 0.5], [G4, 0.5], [F4s, 1], [D4, 1], [D4, 1],
    [B4, 1], [B4, 0.5], [C5, 0.5], [B4, 0.5], [A4, 0.5], [G4, 1], [E4, 1], [D4, 0.5], [D4, 0.5],
    [E4, 1], [A4, 1], [F4s, 1], [G4, 2], [0, 1],
    [D4, 1], [G4, 1], [G4, 1], [G4, 1], [F4s, 2], [F4s, 1], [G4, 1], [F4s, 1], [E4, 1], [D4, 2],
    [A4, 1], [B4, 1], [A4, 1], [G4, 1], [D5, 1], [D4, 1], [D4, 0.5], [D4, 0.5], [E4, 1], [A4, 1], [F4s, 1], [G4, 2], [0, 3],
  ];
  const BASS = [G3, C4, B3, D3, G3, C4, D3, G3];
  const ensureAudio = () => {
    if (actx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    actx = new AC();
    master = actx.createGain(); master.gain.value = 0;
    const echo = actx.createDelay(); echo.delayTime.value = 0.32;
    const fb = actx.createGain(); fb.gain.value = 0.28;
    const wet = actx.createGain(); wet.gain.value = 0.35;
    master.connect(actx.destination); master.connect(echo); echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(actx.destination);
  };
  const bell = (freq, at, vol = 0.18, len = 1.6) => {
    [[1, 1], [2.01, 0.35], [3.98, 0.12]].forEach(([m, a]) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sine'; o.frequency.value = freq * m;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol * a, at + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, at + len / m);
      o.connect(g); g.connect(master); o.start(at); o.stop(at + len + 0.05);
    });
  };
  const BEAT = 0.42;
  let bar = 0, beatInBar = 0;
  const schedule = () => {
    if (!musicOn) return;
    while (nextAt < actx.currentTime + 0.6) {
      const [n, d] = TUNE[noteIdx];
      if (n) bell(N(n + 12), nextAt, 0.16);
      if (beatInBar === 0) bell(N(BASS[bar % BASS.length]), nextAt, 0.07, 2.4);
      beatInBar += d; while (beatInBar >= 3) { beatInBar -= 3; bar++; }
      nextAt += d * BEAT;
      noteIdx = (noteIdx + 1) % TUNE.length;
    }
    musicTimer = setTimeout(schedule, 150);
  };
  const setMusic = (on) => {
    ensureAudio();
    if (!actx) return;
    musicOn = on;
    const tog = $('tog-music');
    tog.classList.toggle('is-on', on); tog.setAttribute('aria-pressed', String(on));
    if (on) {
      actx.resume();
      master.gain.cancelScheduledValues(actx.currentTime); master.gain.setTargetAtTime(0.9, actx.currentTime, 0.4);
      nextAt = actx.currentTime + 0.15; clearTimeout(musicTimer); schedule();
    } else {
      master.gain.setTargetAtTime(0, actx.currentTime, 0.2); clearTimeout(musicTimer);
    }
  };
  const chime = (i) => {
    if (!musicOn || !actx) return;
    const at = actx.currentTime + 0.02;
    [0, 4, 7, 12].forEach((s, k) => bell(N(79 + s + (i % 3)), at + k * 0.07, 0.12, 1.2));
  };
  $('tog-music').addEventListener('click', () => setMusic(!musicOn));
  $('tog-snow').addEventListener('click', (e) => {
    snowOn = !snowOn;
    e.currentTarget.classList.toggle('is-on', snowOn); e.currentTarget.setAttribute('aria-pressed', String(snowOn));
  });

  // ============================================================ the entrance
  const loader = $('loader');
  const pct = $('loader-pct');
  const assets = ['branch', 'forest', 'village', 'house', 'room'].map((n) => `/merry-christmas/scenes/${n}.webp`).concat('/merry-christmas/santa-sleigh.webp');
  let loaded = 0;
  const minShow = new Promise((r) => setTimeout(r, reduce ? 0 : 1800));
  const loads = assets.map((src) => new Promise((res) => {
    const im = new Image();
    im.onload = im.onerror = () => { loaded++; pct.textContent = `${Math.round(loaded / assets.length * 100)}%`; res(); };
    im.src = src;
  }));
  Promise.all([...loads, minShow, document.fonts ? document.fonts.ready : 0]).then(() => {
    pct.classList.add('is-done');
    $('loader-actions').classList.add('is-ready');
    $('enter-music').focus({ preventScroll: true });
  });
  const enter = (music) => {
    if (music) setMusic(true);
    loader.classList.add('is-gone');
    document.body.classList.remove('is-locked');
    measure();
    if (reduce) { santaMode = 'scroll'; fl.o = 1; Object.assign(fl, santaTarget(0)); Object.assign(gd, fl); }
    else setTimeout(() => { introT0 = performance.now(); santaMode = 'intro'; }, 500);
  };
  $('enter-music').addEventListener('click', () => enter(true));
  $('enter-quiet').addEventListener('click', () => enter(false));

  // ============================================================ the camera
  const heroInner = $('hero-inner');
  const labelEl = $('chapter-label');
  const labelled = [...document.querySelectorAll('[data-label]')];
  let lastLabel = '';
  const ease = (k) => k * k * (3 - 2 * k);
  const updateStage = (Y, dt) => {
    // 1. the branches: the camera pushes through the gap
    const k0 = clamp(Y / Math.max(1, A.heroEnd), 0, 1);
    apply(shots.branch, 1 - sstep(0.5, 0.95, k0), placement(1 + 1.7 * k0 * k0, 0.5, 0.5), sstep(0.35, 1, k0) * 12);
    // hero text flies past the camera
    heroInner.style.opacity = (1 - sstep(0.05, 0.45, k0)).toFixed(3);
    heroInner.style.transform = `scale(${(1 + k0 * 0.9).toFixed(4)})`;
    heroInner.style.filter = k0 > 0.05 ? `blur(${(sstep(0.05, 0.45, k0) * 8).toFixed(1)}px)` : 'none';

    // 2. over the valley, drifting towards the village lights
    const fIn = sstep(A.heroEnd * 0.5, A.heroEnd * 0.98, Y);
    const fLife = clamp((Y - A.heroEnd * 0.5) / Math.max(1, A.village - A.heroEnd * 0.5), 0, 1);
    const fOut = sstep(A.village - H * 1.1, A.village - H * 0.1, Y);
    apply(shots.forest, fIn * (1 - sstep(0.35, 1, fOut)), placement(lerp(1.25, 1, ease(fIn)) * (1 + 0.14 * fLife) * (1 + 1.5 * fOut * fOut), 0.6, 0.74), (1 - fIn) * 8 + fOut * 10);

    // 3. down the village street towards the big tree
    const vIn = sstep(A.village - H * 1.0, A.village - H * 0.15, Y);
    const vLife = clamp((Y - (A.village - H * 0.5)) / Math.max(1, A.house - A.village + H * 0.5), 0, 1);
    const vOut = sstep(A.house - H * 1.05, A.house - H * 0.1, Y);
    apply(shots.village, vIn * (1 - sstep(0.35, 1, vOut)), placement(lerp(1.3, 1, ease(vIn)) * (1 + 0.3 * vLife) * (1 + 1.3 * vOut * vOut), 0.5, 0.55), (1 - vIn) * 8 + vOut * 10);

    // 4. the house (the camera may break away to look into a window)
    const hIn = sstep(A.house - H * 1.0, A.house - H * 0.1, Y);
    const hOut = sstep(A.bonus - H * 0.25, A.bonus + A.bonusH * 0.45, Y);
    let tz = lerp(1.2, 1, ease(hIn)) * (1 + 0.6 * hOut * hOut), tfx = 0.5;
    const hS = placement(1, 0.5, 0.5, 940).base * tz;
    // keep the front door clear of the caption bar at the bottom
    let tfy = lerp((745 * hS - H * 0.5 + (phone() ? 150 : 142)) / (IH * hS), 0.4, hOut);
    if (openIdx !== -1) {
      const r = GIFTS[openIdx].r, base = placement(1, 0.5, 0.5, 940).base;
      tz = clamp((H * 0.5) / (r[3] * base), 1.4, 3.6);
      tfx = (r[0] + r[2] / 2) / IW; tfy = (r[1] + r[3] / 2) / IH;
    }
    const T = openIdx !== -1 || Math.abs(houseCam.z - tz) > 0.02 ? 0.45 : 0.12;
    [houseCam.z, houseCam.vz] = spring(houseCam.z, houseCam.vz, tz, T, dt);
    [houseCam.fx, houseCam.vfx] = spring(houseCam.fx, houseCam.vfx, tfx, T, dt);
    [houseCam.fy, houseCam.vfy] = spring(houseCam.fy, houseCam.vfy, tfy, T, dt);
    const hp = placement(houseCam.z, houseCam.fx, houseCam.fy, 940);
    const hOp = hIn * (1 - sstep(0.3, 1, hOut));
    apply(shots.house, hOp, hp, (1 - hIn) * 8 + hOut * 8);
    hotspots.style.transform = `translate3d(${hp.tx.toFixed(2)}px, ${hp.ty.toFixed(2)}px, 0) scale(${hp.S.toFixed(5)})`;
    const live = hOp > 0.85 && hOut < 0.05 && openIdx === -1;
    if (live !== hotspots._live) { hotspots._live = live; hotspots.classList.toggle('is-live', live); }

    // 5. inside by the fire
    const rIn = sstep(A.bonus - H * 0.25, A.bonus + A.bonusH * 0.45, Y);
    const rLife = clamp((Y - A.bonus) / Math.max(1, maxScroll - A.bonus), 0, 1);
    apply(shots.room, rIn, placement(lerp(1.35, 1.04, ease(rIn)) * (1 - 0.04 * rLife), 0.42, 0.42), (1 - rIn) * 10);
  };
  const updateText = () => {
    reveals.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > H + 50) return;
      const p = clamp((H * 0.88 - r.top) / (H * 0.55), 0, 1);
      const on = Math.round(p * el._words.length);
      if (on !== el._on) { el._words.forEach((w, i) => w.classList.toggle('is-on', i < on)); el._on = on; }
    });
    let current = labelled[0];
    labelled.forEach((el) => { if (el.getBoundingClientRect().top < H * 0.55) current = el; });
    const text = current.dataset.label;
    if (text !== lastLabel) { lastLabel = text; labelEl.style.opacity = '0'; setTimeout(() => { labelEl.textContent = text; labelEl.style.opacity = ''; }, 250); }
  };

  // =================================================================== loop
  let smoothY = scrollY, lastSmooth = smoothY, scrollVel = 0, last = 0;
  const fill = $('progress-fill');
  const frame = (now) => {
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    const sy = scrollY;
    smoothY = reduce ? sy : lerp(smoothY, sy, 1 - Math.exp(-dt * 6));
    if (Math.abs(smoothY - sy) < 0.05) smoothY = sy;
    scrollVel = lerp(scrollVel, (smoothY - lastSmooth) / Math.max(dt, 0.001), 0.25);
    lastSmooth = smoothY;
    updateStage(smoothY, dt);
    moveSanta(now, dt);
    drawFx(dt, now / 1000);
    updateText();
    fill.style.width = `${(clamp(smoothY / maxScroll, 0, 1) * 100).toFixed(2)}%`;
    requestAnimationFrame(frame);
  };
  addEventListener('resize', () => { FW = 0; measure(); });
  addEventListener('load', measure);
  if (document.fonts) document.fonts.ready.then(measure);
  measure();
  requestAnimationFrame(frame);

  // ======================================================== the wish list
  const form = $('wish-form');
  const other = $('wish-other');
  const otherBox = $('wish-other-box');
  const nameField = $('wish-name');
  const sign = $('sign-name');
  const error = $('wish-error');
  other.addEventListener('input', () => { otherBox.checked = other.value.trim() !== ''; });
  nameField.addEventListener('input', () => { sign.textContent = nameField.value.trim() || 'me'; });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    error.hidden = true;
    const email = $('wish-email');
    const picked = form.querySelectorAll('input[name="wish"]:checked').length;
    if (!picked) { error.textContent = 'Tick at least one wish first ✦'; error.hidden = false; return; }
    if (!email.value.trim() || !email.checkValidity()) { error.textContent = 'Add your email so I can write back.'; error.hidden = false; email.focus(); return; }
    const send = $('wish-send');
    send.disabled = true;
    send.firstChild.textContent = 'Sending to the North Pole… ';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then((r) => { if (!r.ok) throw new Error('send failed'); })
      .then(() => {
        const b = form.getBoundingClientRect();
        pop(b.left + b.width / 2, b.top + b.height / 2, 44);
        chime(2);
        const done = () => { form.hidden = true; $('wish-sent').hidden = false; say('Delivering it to Maya now!', 3200); };
        if (reduce) { done(); return; }
        form.classList.add('is-flying');
        setTimeout(done, 850);
      })
      .catch(() => {
        send.disabled = false;
        send.firstChild.textContent = 'Send my wish list ';
        error.innerHTML = 'Hmm, that didn\'t send. You can email me at <a href="mailto:kalen.mayaa@gmail.com?subject=My%202027%20website%20wish%20list">kalen.mayaa@gmail.com</a> instead.';
        error.hidden = false;
      });
  });
})();

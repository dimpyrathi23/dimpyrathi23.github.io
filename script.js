(function () {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- theme ---------- */
  const toggle = $('.theme-toggle');
  const syncToggle = () => toggle.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  const flipTheme = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', root.dataset.theme);
    syncToggle();
  };
  toggle.addEventListener('click', flipTheme);
  syncToggle();
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea/i.test(document.activeElement.tagName) && document.activeElement.type !== 'range') return;
    if (e.key.toLowerCase() === 't') flipTheme();
  });

  /* ---------- clock ---------- */
  const clock = $('#clock');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 20000);
  }

  /* ---------- marquee: clone tracks for a seamless loop ---------- */
  $$('.marquee').forEach((m) => {
    const t = $('.track', m);
    const clone = t.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    $$('img', clone).forEach((i) => (i.alt = ''));
    m.appendChild(clone);
  });

  // touch screens have no hover, so a tap toggles the pause instead
  if (matchMedia('(hover: none)').matches) {
    $$('.marquee').forEach((m) => m.addEventListener('click', () => m.classList.toggle('paused')));
  }

  /* ---------- passport stamps: random tilt + stagger ---------- */
  $$('.stamp').forEach((s, i) => {
    s.style.setProperty('--i', i);
    s.style.setProperty('--rot', (Math.random() * 28 - 14).toFixed(1) + 'deg');
  });

  /* ---------- counters ---------- */
  const countUp = (el) => {
    if (reduced) return;
    const target = +el.dataset.count, suffix = el.dataset.suffix || '';
    const start = performance.now(), dur = 1400;
    const step = (t) => {
      const p = Math.min(1, (t - start) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(target * e) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      $$('[data-count]', en.target).forEach(countUp);
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  $$('.reveal').forEach((el) => io.observe(el));

  /* ---------- hero parallax ---------- */
  const art = $('.hero-art');
  if (art && !reduced && matchMedia('(pointer: fine)').matches) {
    const layers = $$('[data-depth]', art);
    let raf = 0;
    addEventListener('pointermove', (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
        layers.forEach((l) => { const d = +l.dataset.depth; l.style.translate = `${x * d}px ${y * d}px`; });
      });
    });
  }

  /* ---------- header: active section ---------- */
  const links = $$('.main-nav a');
  const sections = links.map((a) => $(a.getAttribute('href')));
  const markNav = () => {
    const y = innerHeight * 0.4;
    let idx = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < y) idx = i; });
    links.forEach((a, i) => a.classList.toggle('active', i === idx));
  };
  addEventListener('scroll', markNav, { passive: true }); markNav();

  /* ---------- header: hide on scroll down, show on scroll up ---------- */
  const header = $('.site-header');
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    header.classList.toggle('scrolled', y > 10);
    header.classList.toggle('hide', y > 300 && y > lastY + 4);
    if (y < lastY - 4 || y < 300) header.classList.remove('hide');
    lastY = y;
  }, { passive: true });

  /* ---------- case-competition deck ---------- */
  const deck = $('#deck');
  if (deck) {
    const cards = $$('.cc', deck);
    let order = cards.map((_, i) => i);
    const paint = () => { order.forEach((ci, pos) => cards[ci].dataset.pos = pos); $('#deck-n').textContent = order[0] + 1; };
    paint();
    const next = () => {
      const top = cards[order[0]];
      top.classList.add('leaving');
      setTimeout(() => {
        top.classList.remove('leaving');
        order.push(order.shift());
        paint();
      }, reduced ? 0 : 420);
    };
    $('#deck-next').addEventListener('click', next);
    cards.forEach((c) => c.addEventListener('click', (e) => { if (!e.target.closest('a') && c.dataset.pos !== '0') { while (order[0] !== cards.indexOf(c)) order.push(order.shift()); paint(); } }));
  }

  /* ---------- tier brand switch ---------- */
  $$('.tiers').forEach((box) => {
    const btns = $$('.brand-switch button', box);
    btns.forEach((b) => b.addEventListener('click', () => {
      box.dataset.brand = b.dataset.b;
      btns.forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    }));
  });

  /* ---------- before / after ---------- */
  $$('.compare').forEach((c) => {
    const input = $('input', c);
    const set = (v) => c.style.setProperty('--pos', v + '%');
    input.addEventListener('input', () => { input.dataset.touched = 1; set(input.value); });
    const hint = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting || reduced) return;
      hint.disconnect();
      let t0 = null;
      const anim = (t) => {
        if (t0 === null) t0 = t;
        const p = (t - t0) / 1800;
        if (input.dataset.touched) return;
        if (p >= 1) { set(50); return; }
        set(50 + Math.sin(p * Math.PI * 2) * 20);
        requestAnimationFrame(anim);
      };
      setTimeout(() => requestAnimationFrame(anim), 400);
    }, { threshold: 0.5 });
    hint.observe(c);
  });

  /* ---------- abacus (soroban) ---------- */
  const sor = $('#soroban');
  if (sor) {
    const RODS = 5, H = 200, BEAD = 20;
    const rods = [];
    for (let r = 0; r < RODS; r++) {
      const rod = document.createElement('div'); rod.className = 'rod';
      const beam = document.createElement('span'); beam.className = 'beam';
      const heaven = document.createElement('span'); heaven.className = 'bead heaven';
      rod.append(heaven);
      const earth = [];
      for (let i = 0; i < 4; i++) { const b = document.createElement('span'); b.className = 'bead'; rod.append(b); earth.push(b); }
      sor.append(rod);
      rods.push({ heaven, earth, val: 0 });
      // click to set: heaven toggles 5, earth bead i sets 1..4
      heaven.addEventListener('click', () => setRod(r, (rods[r].val + 5) % 10));
      earth.forEach((b, i) => b.addEventListener('click', () => {
        const v = rods[r].val, ones = v % 5;
        setRod(r, v - ones + (ones === i + 1 ? i : i + 1));
      }));
    }
    sor.insertAdjacentHTML('beforeend', '<span class="beam" style="left:10px;right:10px;top:72px;position:absolute"></span>');
    sor.style.setProperty('--h', H + 'px');
    function setRod(r, v) {
      const rod = rods[r]; rod.val = v;
      const five = v >= 5, ones = v % 5;
      rod.heaven.style.top = (five ? 38 : 6) + 'px';
      rod.earth.forEach((b, i) => { b.style.top = (i < ones ? 69 + BEAD * i : 114 + BEAD * i) + 'px'; });
    }
    function show(n) {
      const digits = String(n).padStart(RODS, '0').slice(-RODS).split('').map(Number);
      digits.forEach((d, i) => setTimeout(() => setRod(i, d), reduced ? 0 : i * 140));
    }
    rods.forEach((_, i) => setRod(i, 0));
    $$('.rod', sor).forEach((r) => (r.style.height = H + 'px'));
    show(2026);

    const qEl = $('#ab-sum'), aEl = $('#ab-ans'), btn = $('#ab-btn');
    const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
    const make = () => {
      const k = rnd(0, 2);
      if (k === 0) { const a = rnd(1200, 8999), b = rnd(1200, 8999); return [`${a.toLocaleString('en-IN')} + ${b.toLocaleString('en-IN')}`, a + b]; }
      if (k === 1) { const a = rnd(120, 999), b = rnd(12, 99); return [`${a} × ${b}`, a * b]; }
      const a = rnd(2000, 9999), b = rnd(3, 9); return [`${a.toLocaleString('en-IN')} × ${b}`, a * b];
    };
    let busy = false;
    btn.addEventListener('click', () => {
      if (busy) return; busy = true;
      const [q, ans] = make();
      qEl.textContent = q + ' ='; aEl.textContent = '';
      // "finger flicks": scramble a little, then settle on the answer
      let n = 0;
      const scr = setInterval(() => { show(rnd(0, 99999)); if (++n > 4) { clearInterval(scr); show(ans); setTimeout(() => { aEl.textContent = ans.toLocaleString('en-IN'); busy = false; }, reduced ? 0 : 800); } }, reduced ? 0 : 260);
    });
  }

  /* ---------- copy email ---------- */
  const mail = $('.copy-mail');
  mail.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(mail.dataset.mail); }
    catch { location.href = 'mailto:' + mail.dataset.mail; return; }
    mail.classList.add('ok'); setTimeout(() => mail.classList.remove('ok'), 1600);
  });
})();

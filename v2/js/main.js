/* =========================================================
   Lola Valenzuela — Portfolio v2
   Interacciones: titular con miniaturas, collage → foto completa
   con frases que rotan, portada que sigue al cursor, apariciones
   al scrollear, videos que se pausan fuera de pantalla.
   Todo respeta "reducir movimiento" del sistema.
   ========================================================= */
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);

  /* ---------- entrada del titular ---------- */
  const ready = () => requestAnimationFrame(() => root.classList.add('is-loaded'));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ready); else ready();
  setTimeout(ready, 1200);

  // escalonado de palabras del titular
  document.querySelectorAll('.headline .w, .headline .pill, .headline .thumb').forEach((el, i) => {
    el.style.transitionDelay = (i * 55) + 'ms';
  });

  /* ---------- nav ---------- */
  const nav = document.querySelector('.nav');
  const reveal = document.querySelector('.reveal');

  /* ---------- miniaturas del titular que van cambiando ---------- */
  if (!reduce) {
    document.querySelectorAll('.headline .thumb').forEach((thumb, k) => {
      const imgs = [...thumb.querySelectorAll('img')];
      if (imgs.length < 2) return;
      let i = 0;
      setTimeout(() => setInterval(() => {
        imgs[i].classList.remove('is-on');
        i = (i + 1) % imgs.length;
        imgs[i].classList.add('is-on');
      }, 2200), k * 700);
    });
  }

  /* ---------- collage → foto completa ---------- */
  let phraseTimer = null;
  const full = reveal && reveal.querySelector('.reveal__full');
  const stage = reveal && reveal.querySelector('.reveal__stage');
  const items = reveal ? [...reveal.querySelectorAll('.collage__item')] : [];
  const track = reveal && reveal.querySelector('.phrases__track');
  const words = track ? [...track.children] : [];
  const counter = reveal && reveal.querySelector('.phrases__count');
  let wi = 0;

  // recorte inicial de la foto central (en %), sale del CSS
  const START = { t: 34, r: 37, b: 30, l: 37 };
  const setStart = () => {
    if (window.innerWidth < 760) Object.assign(START, { t: 36, r: 24, b: 30, l: 24 });
    else Object.assign(START, { t: 34, r: 37, b: 30, l: 37 });
  };
  setStart();

  const showWord = i => {
    wi = (i + words.length) % words.length;
    words.forEach((w, j) => w.classList.toggle('is-on', j === wi));
    track.style.setProperty('--x', -words[wi].offsetLeft + 'px');
    if (counter) counter.textContent = String(wi + 1).padStart(2, '0') + ' / ' + String(words.length).padStart(2, '0');
  };
  const startPhrases = () => {
    if (phraseTimer || reduce || !words.length) return;
    phraseTimer = setInterval(() => showWord(wi + 1), 2600);
  };
  const stopPhrases = () => { clearInterval(phraseTimer); phraseTimer = null; };
  if (words.length) showWord(0);

  const onReveal = () => {
    if (!reveal || reduce) return;
    const r = reveal.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = clamp(-r.top / (r.height - vh));
    const e = ease(clamp(p / 0.42));
    const f = 1 - e;
    full.style.setProperty('--t', START.t * f + '%');
    full.style.setProperty('--r', START.r * f + '%');
    full.style.setProperty('--b', START.b * f + '%');
    full.style.setProperty('--l', START.l * f + '%');
    full.style.setProperty('--s', 1.12 - 0.12 * e);
    full.style.setProperty('--shade', e);
    items.forEach(it => {
      const dx = +it.dataset.dx || 0, dy = +it.dataset.dy || 0;
      it.style.transform = `translate3d(${dx * e * 55}vw, ${dy * e * 60}vh, 0) scale(${1 + e * .15})`;
      it.style.opacity = clamp(1 - e * 1.6);
    });
    const ph = clamp((p - 0.4) / 0.1);
    stage.style.setProperty('--ph', ph);
    if (ph > .6) startPhrases(); else stopPhrases();
    // nav en blanco mientras la foto ocupa la pantalla
    const onPhoto = e > .55 && r.bottom > 60;
    nav && nav.classList.toggle('is-dark', onPhoto);
  };

  const onScroll = () => {
    nav && nav.classList.toggle('is-scrolled', window.scrollY > 20);
    onReveal();
  };
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', () => { setStart(); onScroll(); if (words.length) showWord(wi); });
  onScroll();
  if (reduce && nav && reveal) {
    // sin animación: nav en blanco solo mientras la foto está debajo
    new IntersectionObserver(([en]) => nav.classList.toggle('is-dark', en.isIntersecting && en.boundingClientRect.top <= 0), { threshold: [0, .1, .9] }).observe(reveal);
  }

  /* ---------- índice: portada que sigue al cursor ---------- */
  const index = document.querySelector('.index');
  const prev = document.querySelector('.cursor-preview');
  if (index && prev && window.matchMedia('(hover: hover)').matches) {
    const pics = [...prev.querySelectorAll('img')];
    let x = 0, y = 0, cx = 0, cy = 0, raf = null;
    const loop = () => {
      cx += (x - cx) * (reduce ? 1 : .16);
      cy += (y - cy) * (reduce ? 1 : .16);
      prev.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    index.addEventListener('mousemove', ev => { x = ev.clientX; y = ev.clientY; });
    index.addEventListener('mouseenter', ev => { cx = x = ev.clientX; cy = y = ev.clientY; prev.classList.add('is-on'); if (!raf) loop(); });
    index.addEventListener('mouseleave', () => { prev.classList.remove('is-on'); cancelAnimationFrame(raf); raf = null; });
    index.querySelectorAll('.index__row').forEach((row, i) => {
      row.addEventListener('mouseenter', () => pics.forEach((p, j) => p.classList.toggle('is-on', j === i)));
    });
  }

  /* ---------- apariciones al scrollear ---------- */
  const revs = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    revs.forEach(el => io.observe(el));
  } else revs.forEach(el => el.classList.add('is-in'));

  /* ---------- videos en loop: solo se reproducen en pantalla ---------- */
  const loops = document.querySelectorAll('video[data-loop]');
  if (reduce) {
    loops.forEach(v => { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
  } else if ('IntersectionObserver' in window) {
    const vio = new IntersectionObserver(entries => entries.forEach(en => {
      const v = en.target;
      if (en.isIntersecting) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } else v.pause();
    }), { threshold: .15 });
    loops.forEach(v => vio.observe(v));
  }

  /* ---------- copiar mail ---------- */
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const label = btn.querySelector('[data-copy-label]') || btn;
      const old = label.textContent;
      try { await navigator.clipboard.writeText(btn.dataset.copy); label.textContent = document.documentElement.lang === 'en' ? 'Copied ✓' : 'Copiado ✓'; }
      catch { window.location.href = 'mailto:' + btn.dataset.copy; return; }
      setTimeout(() => { label.textContent = old; }, 1800);
    });
  });
})();

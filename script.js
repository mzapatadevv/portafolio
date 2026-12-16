(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  // set in <head>: system preference unless the visitor overrode it
  const reduced = window.__reduced ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toggleMotion = () => { try { localStorage.setItem('motion', reduced ? 'on' : 'off'); } catch {} location.reload(); };
  const fine = matchMedia('(pointer:fine)').matches;
  const hasLibs = !reduced && window.gsap && window.ScrollTrigger && window.SplitText && window.Lenis;
  if (!hasLibs) root.classList.remove('anim');
  if (hasLibs) gsap.registerPlugin(ScrollTrigger, SplitText);
  let lenis = null;

  /* ---------- static enhancements (run with or without motion) ---------- */
  // experience timeline rail
  const expBody = $('#experiencia .body');
  if (expBody) { expBody.classList.add('timeline'); expBody.insertAdjacentHTML('afterbegin', '<i class="tl" aria-hidden="true"><i></i></i>'); }

  // pine forest silhouette (seeded, so it never changes between visits)
  const buildForest = () => {
    const host = $('.forest'); if (!host) return;
    let s = 7;
    const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const W = 1600, H = 240;
    const layer = (cls, fill, hMin, hMax, gap, base) => {
      let d = `M0 ${base}H${W}V${H}H0Z`;
      for (let x = -20; x < W + 20; x += gap * (0.6 + rnd() * 0.8)) {
        const h = hMin + rnd() * (hMax - hMin), w = h * (0.42 + rnd() * 0.14);
        for (let k = 0; k < 3; k++) {
          const ay = base - h + k * h * 0.27, by = ay + h * 0.46, hw = w * (0.3 + k * 0.17);
          d += `M${x.toFixed(1)} ${ay.toFixed(1)}L${(x + hw).toFixed(1)} ${by.toFixed(1)}L${(x - hw).toFixed(1)} ${by.toFixed(1)}Z`;
        }
      }
      return `<g class="${cls}"><path fill="${fill}" d="${d}"/></g>`;
    };
    host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" focusable="false">${layer('f-back', '#14111c', 70, 150, 26, H - 22)}${layer('f-front', '#09080b', 50, 120, 34, H - 8)}</svg>`;
  };
  buildForest();

  /* ---------- i18n (Spanish is the static, indexable content; English lives in data-en) ---------- */
  const items = $$('[data-en]');
  items.forEach(el => { el.dataset.es = el.textContent; });
  const langBtn = $('#lang');
  const statements = $$('.statement');
  const pal = $('#palette'), palQ = $('#pal-q'), palList = $('#pal-list');
  const palText = {
    es: { ph: 'Ir a una sección o ejecutar una acción…', label: 'Menú de comandos', none: 'Sin resultados' },
    en: { ph: 'Jump to a section or run an action…', label: 'Command menu', none: 'No results' }
  };
  const motionBtn = $('#motion');
  const motionText = {
    es: { off: 'Animaciones desactivadas · Activar', on: 'Animaciones activadas · Desactivar' },
    en: { off: 'Animations off · Turn on', on: 'Animations on · Turn off' }
  };
  motionBtn.addEventListener('click', toggleMotion);
  let splits = [];
  let current = 'es';
  try { current = localStorage.getItem('lang') || ((navigator.language || '').startsWith('en') ? 'en' : 'es'); } catch {}

  const applyLang = lang => {
    splits.forEach(s => s.revert()); splits = [];
    root.lang = lang;
    items.forEach(el => { el.textContent = el.dataset[lang]; });
    langBtn.innerHTML = lang === 'es' ? '<b>ES</b> / EN' : 'ES / <b>EN</b>';
    palQ.placeholder = palText[lang].ph; pal.setAttribute('aria-label', palText[lang].label);
    motionBtn.textContent = motionText[lang][reduced ? 'off' : 'on'];
    try { localStorage.setItem('lang', lang); } catch {}
    if (hasLibs) { splitStatements(false); ScrollTrigger.refresh(); }
  };
  const toggleLang = () => {
    current = current === 'es' ? 'en' : 'es';
    if (document.startViewTransition && !reduced) document.startViewTransition(() => applyLang(current));
    else applyLang(current);
  };
  langBtn.addEventListener('click', toggleLang);

  /* ---------- statements: masked line reveal ---------- */
  function splitStatements(animate) {
    statements.forEach(el => {
      gsap.set(el, { opacity: 1 });
      splits.push(SplitText.create(el, {
        type: 'lines', mask: 'lines', aria: 'auto', autoSplit: true,
        onSplit(self) {
          if (!animate) return;
          return gsap.from(self.lines, {
            yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: .1,
            scrollTrigger: { trigger: el, start: 'top 85%', once: true }
          });
        }
      }));
    });
  }

  /* ---------- contact form (serverless endpoint /api/send) ---------- */
  const form = $('#contact-form');
  const status = $('#form-status');
  const msg = {
    es: { sending: 'Enviando…', ok: '¡Mensaje enviado! Te responderé pronto.', bad: 'Revisa los campos del formulario.', err: 'No pude enviar el mensaje. Escríbeme a miguelzj0909@gmail.com.' },
    en: { sending: 'Sending…', ok: 'Message sent! I will get back to you soon.', bad: 'Please check the form fields.', err: 'I could not send the message. Write to me at miguelzj0909@gmail.com.' }
  };
  const say = (key, cls = '') => { status.textContent = msg[current][key]; status.className = 'mono ' + cls; };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); say('bad', 'err'); return; }
    const btn = $('button[type=submit]', form);
    const data = Object.fromEntries(new FormData(form));
    btn.disabled = true; say('sending');
    try {
      const res = await fetch('/api/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error('send failed');
      form.reset(); say('ok', 'ok');
    } catch { say('err', 'err'); }
    finally { btn.disabled = false; }
  });

  /* ---------- copy email ---------- */
  const copy = $('#copy');
  const copyEmail = async () => {
    const old = copy.dataset[current] || copy.textContent;
    try { await navigator.clipboard.writeText('miguelzj0909@gmail.com'); copy.textContent = current === 'es' ? '¡Copiado!' : 'Copied!'; }
    catch { location.href = 'mailto:miguelzj0909@gmail.com'; }
    setTimeout(() => { copy.textContent = old; }, 1600);
  };
  copy.addEventListener('click', copyEmail);

  /* ---------- command menu (Ctrl/⌘ + K) ---------- */
  const go = sel => {
    const t = $(sel); if (!t) return;
    if (lenis) lenis.scrollTo(t, { offset: -70, duration: 1.5 });
    else t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };
  const open = url => window.open(url, '_blank', 'noopener');
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const cmds = [
    { es: 'Sobre mí', en: 'About', hint: '01', run: () => go('#sobre-mi') },
    { es: 'Experiencia', en: 'Experience', hint: '02', run: () => go('#experiencia') },
    { es: 'Proyectos', en: 'Projects', hint: '03', run: () => go('#proyectos') },
    { es: 'Stack', en: 'Stack', hint: '04', run: () => go('#stack') },
    { es: 'Formación', en: 'Education', hint: '05', run: () => go('#formacion') },
    { es: 'Certificaciones', en: 'Certifications', hint: '06', run: () => go('#certificaciones') },
    { es: 'Contacto', en: 'Contact', hint: '07', run: () => go('#contacto') },
    { es: 'Cambiar idioma a inglés / español', en: 'Switch language to Spanish / English', hint: 'ES / EN', k: 'idioma language', run: toggleLang },
    { get es() { return reduced ? 'Activar animaciones' : 'Desactivar animaciones'; }, get en() { return reduced ? 'Turn animations on' : 'Turn animations off'; }, hint: 'FX', k: 'movimiento motion animaciones animations', run: toggleMotion },
    { es: 'Copiar mi correo', en: 'Copy my email', hint: '↵', k: 'email correo mail', run: copyEmail },
    { es: 'Enviar un correo', en: 'Send an email', hint: 'mailto', k: 'email correo mail', run: () => { location.href = 'mailto:miguelzj0909@gmail.com'; } },
    { es: 'Abrir LinkedIn', en: 'Open LinkedIn', hint: '↗', run: () => open('https://www.linkedin.com/in/miguel-zapata/') },
    { es: 'Abrir GitHub', en: 'Open GitHub', hint: '↗', run: () => open('https://github.com/mzapatadevv') },
    { es: 'Abrir Instagram', en: 'Open Instagram', hint: '↗', run: () => open('https://www.instagram.com/miguelzj_/') },
    { es: 'Ver el juego Ahorcadito', en: 'Play the Ahorcadito game', hint: '↗', k: 'demo hangman', run: () => open('https://ahorcadito-minigame.vercel.app') }
  ];
  let shown = [], sel = 0;
  const mark = () => {
    $$('li[role=option]', palList).forEach((li, i) => { li.setAttribute('aria-selected', i === sel); if (i === sel) li.scrollIntoView({ block: 'nearest' }); });
    palQ.setAttribute('aria-activedescendant', shown.length ? 'pal-' + sel : '');
  };
  const runCmd = i => { const c = shown[i]; if (!c) return; pal.close(); setTimeout(c.run, 80); };
  const render = () => {
    const q = norm(palQ.value.trim());
    shown = cmds.filter(c => !q || norm(`${c.es} ${c.en} ${c.k || ''}`).includes(q));
    sel = Math.min(sel, Math.max(shown.length - 1, 0));
    palList.textContent = '';
    shown.forEach((c, i) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option'); li.id = 'pal-' + i;
      const a = document.createElement('span'); a.textContent = c[current];
      const b = document.createElement('i'); b.className = 'mono'; b.textContent = c.hint || '';
      li.append(a, b);
      li.addEventListener('click', () => runCmd(i));
      li.addEventListener('pointermove', () => { if (sel !== i) { sel = i; mark(); } });
      palList.append(li);
    });
    if (!shown.length) { const li = document.createElement('li'); li.className = 'none'; li.textContent = palText[current].none; palList.append(li); }
    mark();
  };
  const openPalette = () => { if (pal.open) return; pal.showModal(); palQ.value = ''; sel = 0; render(); palQ.focus(); if (lenis) lenis.stop(); };
  pal.addEventListener('close', () => { if (lenis) lenis.start(); });
  pal.addEventListener('click', e => { if (e.target === pal) pal.close(); });
  palQ.addEventListener('input', () => { sel = 0; render(); });
  palQ.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = shown.length ? (sel + 1) % shown.length : 0; mark(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = shown.length ? (sel - 1 + shown.length) % shown.length : 0; mark(); }
    else if (e.key === 'Enter') { e.preventDefault(); runCmd(sel); }
  });
  $('#cmdk').addEventListener('click', openPalette);
  $('.k-desk').textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.open ? pal.close() : openPalette(); } });

  /* ---------- nav spy ---------- */
  const links = $$('.top nav a');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.map(a => $(a.getAttribute('href'))).filter(Boolean).forEach(s => spy.observe(s));

  /* ---------- progress bar ---------- */
  const bar = $('.progress');
  const setBar = () => { const h = root; bar.style.width = (h.scrollTop / Math.max(h.scrollHeight - h.clientHeight, 1) * 100) + '%'; };
  if (!hasLibs) { addEventListener('scroll', setBar, { passive: true }); setBar(); }

  /* ---------- 3D hero (lazy, after first paint) ---------- */
  const loadScene = () => import('./vendor/hero3d.js').then(m => {
    const scene = m.initHero($('#scene'), { reduced });
    $('.hero-3d').classList.add('ready');
    const onScroll = () => scene.setScroll(Math.min(Math.max(scrollY / innerHeight, 0), 1));
    addEventListener('scroll', onScroll, { passive: true });
  }).catch(() => { /* no WebGL: the page works without the scene */ });
  (window.requestIdleCallback || (f => setTimeout(f, 300)))(loadScene);

  /* ---------- helpers that need the motion libraries ---------- */
  const scramble = el => {
    const glyphs = '01<>/\\_+#', target = el.textContent, o = { p: 0 };
    gsap.to(o, {
      p: 1, duration: .9, ease: 'none',
      onUpdate() { el.textContent = [...target].map((ch, i) => (/[\s—\d]/.test(ch) || i < target.length * o.p) ? ch : glyphs[Math.random() * glyphs.length | 0]).join(''); },
      onComplete() { el.textContent = el.dataset[current] || target; }
    });
  };

  const runLoader = done => {
    const el = document.createElement('div');
    el.className = 'loader'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<span class="mark">mz<span>.</span></span><i class="bar"><i></i></i><b class="pct mono">0</b>';
    document.body.append(el);
    const fill = $('.bar i', el), pct = $('.pct', el), n = { v: 0 };
    root.style.overflow = 'hidden'; lenis.stop();
    gsap.timeline({ onComplete() { el.remove(); root.style.overflow = ''; lenis.start(); try { sessionStorage.setItem('seen', '1'); } catch {} } })
      .to(n, { v: 100, duration: 1.1, ease: 'power2.inOut', onUpdate() { pct.textContent = Math.round(n.v); fill.style.transform = `scaleX(${n.v / 100})`; } })
      .to(el.children, { y: -18, opacity: 0, duration: .45, ease: 'power2.in', stagger: .05 })
      .to(el, { yPercent: -100, duration: .9, ease: 'expo.inOut' }, '-=.1')
      .add(done, '-=.6');
  };

  /* ---------- everything below needs the motion libraries ---------- */
  const init = () => {
    if (!hasLibs) { applyLang(current); return; }

    // smooth scroll
    lenis = new Lenis({ lerp: .09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const t = $(a.getAttribute('href'));
      if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -70, duration: 1.5 }); }
    }));

    applyLang(current);      // sets text, then creates (non-animated) splits...
    splits.forEach(s => s.revert()); splits = [];
    splitStatements(true);   // ...replaced by the animated ones

    // progress
    gsap.to(bar, { width: '100%', ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .2 } });

    // intro (after the loader on the first visit of a session)
    const intro = () => {
      const h1 = $('.hero h1');
      const hs = SplitText.create(h1, { type: 'lines,chars', mask: 'lines', aria: 'auto' });
      gsap.set(h1, { opacity: 1 });
      const rest = ['.kicker', '.role', '.facts', '.actions'].map(s => $('.hero ' + s));
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .from('.top', { yPercent: -100, opacity: 0, duration: 1 })
        .from(hs.chars, { yPercent: 120, duration: 1.3, stagger: .03 }, .1)
        .fromTo(rest, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1, stagger: .12 }, .5)
        .from('.portrait', { opacity: 0, scale: 1.08, duration: 2.2, ease: 'power3.out' }, 0)
        .from('.forest svg', { yPercent: 40, opacity: 0, duration: 1.6, ease: 'power3.out' }, .2);
    };
    let seen = null; try { seen = sessionStorage.getItem('seen'); } catch {}
    if (seen) intro(); else runLoader(intro);

    // hero parallax
    const heroScrub = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.hero h1', { yPercent: -10, ease: 'none', scrollTrigger: heroScrub });
    gsap.to('.hero-3d', { yPercent: -8, ease: 'none', scrollTrigger: heroScrub });
    gsap.to('.portrait', { yPercent: 8, ease: 'none', scrollTrigger: heroScrub });
    gsap.to('.f-back', { y: 22, ease: 'none', scrollTrigger: heroScrub });
    gsap.to('.f-front', { y: 52, ease: 'none', scrollTrigger: heroScrub });

    // block reveals (+ scrambled section labels)
    $$('.block').forEach(b => {
      const trig = { once: true, start: 'top 82%' };
      const label = $('.label', b);
      gsap.fromTo(label, { x: -18, opacity: 0 }, { x: 0, opacity: 1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: b, ...trig, onEnter: () => scramble(label) } });
      $$('.body > :not(.statement):not(.tl)', b).forEach(k => {
        gsap.fromTo(k, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: k, start: 'top 90%', once: true } });
      });
    });
    $$('.job').forEach(j => gsap.from($$('li', j), { opacity: 0, y: 14, duration: .8, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: j, start: 'top 80%', once: true } }));
    $$('.stack > div').forEach(r => gsap.from(r, { opacity: 0, x: -20, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: r, start: 'top 92%', once: true } }));

    // experience timeline fills as you scroll
    const rail = $('.tl i');
    if (rail) gsap.fromTo(rail, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#experiencia .body', start: 'top 65%', end: 'bottom 70%', scrub: .4 } });

    // certifications: staggered cards + counter
    gsap.from($$('.cert'), { opacity: 0, y: 40, duration: 1, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.certs', start: 'top 85%', once: true } });
    $$('.count').forEach(c => {
      const to = +c.dataset.to, o = { v: 0 };
      c.textContent = '0';
      gsap.to(o, { v: to, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: c, start: 'top 90%', once: true }, onUpdate() { c.textContent = Math.round(o.v); } });
    });

    // ticker reacts to scroll velocity
    const tw = gsap.to('.ticker-track', { xPercent: -50, duration: 40, ease: 'none', repeat: -1 });
    ScrollTrigger.create({
      onUpdate: s => tw.timeScale(gsap.utils.clamp(-6, 6, s.direction * (1 + Math.abs(s.getVelocity()) / 260))),
      onToggle: s => s.isActive || gsap.to(tw, { timeScale: 1, duration: 1.2 })
    });
    ScrollTrigger.addEventListener('scrollEnd', () => gsap.to(tw, { timeScale: 1, duration: 1.2, overwrite: true }));

    // case studies: one open at a time + staggered content
    const cases = $$('.case');
    cases.forEach(d => d.addEventListener('toggle', () => {
      if (d.open) {
        cases.forEach(o => { if (o !== d) o.open = false; });
        gsap.from($$('.detail > *', d), { opacity: 0, y: 18, duration: .7, stagger: .08, ease: 'power3.out' });
      }
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }));
    $$('.badges').forEach(d => d.addEventListener('toggle', () => requestAnimationFrame(() => ScrollTrigger.refresh())));

    if (fine) {
      // magnetic controls
      $$('.btn, .lang, .copy, .mark').forEach(el => {
        const qx = gsap.quickTo(el, 'x', { duration: .5, ease: 'power3' });
        const qy = gsap.quickTo(el, 'y', { duration: .5, ease: 'power3' });
        el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * .28); qy((e.clientY - r.top - r.height / 2) * .38); });
        el.addEventListener('pointerleave', () => { qx(0); qy(0); });
      });

      // certificate cards: spotlight + tilt
      $$('.cert').forEach(c => {
        gsap.set(c, { transformPerspective: 900 });
        const rx = gsap.quickTo(c, 'rotationX', { duration: .6, ease: 'power3' });
        const ry = gsap.quickTo(c, 'rotationY', { duration: .6, ease: 'power3' });
        c.addEventListener('pointermove', e => {
          const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
          ry((x - .5) * 5); rx(-(y - .5) * 5);
        });
        c.addEventListener('pointerleave', () => { rx(0); ry(0); });
      });

      // forest sways against the pointer
      const bx = gsap.quickTo('.f-back', 'x', { duration: 1.2, ease: 'power3' });
      const fx = gsap.quickTo('.f-front', 'x', { duration: 1.2, ease: 'power3' });
      addEventListener('pointermove', e => { const p = e.clientX / innerWidth - .5; bx(p * -14); fx(p * -34); }, { passive: true });

      // cursor ring
      const ring = $('.cursor');
      const cx = gsap.quickTo(ring, 'x', { duration: .35, ease: 'power3' });
      const cy = gsap.quickTo(ring, 'y', { duration: .35, ease: 'power3' });
      addEventListener('pointermove', e => { ring.classList.add('on'); cx(e.clientX); cy(e.clientY); }, { passive: true });
      document.addEventListener('pointerover', e => ring.classList.toggle('hot', !!e.target.closest('a,button,summary')));
      document.addEventListener('pointerleave', () => ring.classList.remove('on'));
    }

    addEventListener('load', () => ScrollTrigger.refresh());
  };

  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(init);
})();

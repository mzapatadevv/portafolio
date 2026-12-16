(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasLibs = !reduced && window.gsap && window.ScrollTrigger && window.SplitText && window.Lenis;
  if (!hasLibs) root.classList.remove('anim');
  if (hasLibs) gsap.registerPlugin(ScrollTrigger, SplitText);

  /* ---------- i18n (Spanish is the static, indexable content; English lives in data-en) ---------- */
  const items = $$('[data-en]');
  items.forEach(el => { el.dataset.es = el.textContent; });
  const langBtn = $('#lang');
  const statements = $$('.statement');
  let splits = [];
  let current = 'es';
  try { current = localStorage.getItem('lang') || ((navigator.language || '').startsWith('en') ? 'en' : 'es'); } catch {}

  const applyLang = lang => {
    splits.forEach(s => s.revert()); splits = [];
    root.lang = lang;
    items.forEach(el => { el.textContent = el.dataset[lang]; });
    langBtn.innerHTML = lang === 'es' ? '<b>ES</b> / EN' : 'ES / <b>EN</b>';
    try { localStorage.setItem('lang', lang); } catch {}
    if (hasLibs) { splitStatements(false); ScrollTrigger.refresh(); }
  };
  langBtn.addEventListener('click', () => {
    current = current === 'es' ? 'en' : 'es';
    if (document.startViewTransition && !reduced) document.startViewTransition(() => applyLang(current));
    else applyLang(current);
  });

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
  copy.addEventListener('click', async () => {
    const old = copy.textContent;
    try { await navigator.clipboard.writeText('miguelzj0909@gmail.com'); copy.textContent = current === 'es' ? '¡Copiado!' : 'Copied!'; }
    catch { location.href = 'mailto:miguelzj0909@gmail.com'; }
    setTimeout(() => { copy.textContent = old; }, 1600);
  });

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

  /* ---------- everything below needs the motion libraries ---------- */
  const init = () => {
    if (!hasLibs) { applyLang(current); return; }

    // smooth scroll
    const lenis = new Lenis({ lerp: .09, smoothWheel: true });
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

    // intro
    const h1 = $('.hero h1');
    const hs = SplitText.create(h1, { type: 'lines,chars', mask: 'lines', aria: 'auto' });
    gsap.set(h1, { opacity: 1 });
    const rest = ['.kicker', '.role', '.facts', '.actions'].map(s => $('.hero ' + s));
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.top', { yPercent: -100, opacity: 0, duration: 1 })
      .from(hs.chars, { yPercent: 120, duration: 1.3, stagger: .03 }, .1)
      .fromTo(rest, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1, stagger: .12 }, .5);

    // hero parallax
    gsap.to('.hero h1', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-3d', { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // block reveals
    $$('.block').forEach(b => {
      const trig = { once: true, start: 'top 82%' };
      gsap.fromTo($('.label', b), { x: -18, opacity: 0 }, { x: 0, opacity: 1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: b, ...trig } });
      $$('.body > :not(.statement)', b).forEach(k => {
        gsap.fromTo(k, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: k, start: 'top 90%', once: true } });
      });
    });
    $$('.job').forEach(j => gsap.from($$('li', j), { opacity: 0, y: 14, duration: .8, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: j, start: 'top 80%', once: true } }));
    $$('.stack > div').forEach(r => gsap.from(r, { opacity: 0, x: -20, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: r, start: 'top 92%', once: true } }));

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

    // magnetic controls
    if (matchMedia('(pointer:fine)').matches) {
      $$('.btn, .lang, .copy, .mark').forEach(el => {
        const qx = gsap.quickTo(el, 'x', { duration: .5, ease: 'power3' });
        const qy = gsap.quickTo(el, 'y', { duration: .5, ease: 'power3' });
        el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * .28); qy((e.clientY - r.top - r.height / 2) * .38); });
        el.addEventListener('pointerleave', () => { qx(0); qy(0); });
      });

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

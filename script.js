(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  document.documentElement.classList.add('js');

  // i18n: Spanish is the static content (good for SEO); English lives in data-en.
  const items = $$('[data-en]');
  items.forEach(el => { el.dataset.es = el.textContent; });
  const langBtn = $('#lang');
  const setLang = lang => {
    document.documentElement.lang = lang;
    items.forEach(el => { el.textContent = el.dataset[lang]; });
    langBtn.innerHTML = lang === 'es' ? '<b>ES</b> / EN' : 'ES / <b>EN</b>';
    try { localStorage.setItem('lang', lang); } catch {}
  };
  let current = 'es';
  try { current = localStorage.getItem('lang') || ((navigator.language || '').startsWith('en') ? 'en' : 'es'); } catch {}
  if (current === 'en') setLang('en');
  langBtn.addEventListener('click', () => { current = current === 'es' ? 'en' : 'es'; setLang(current); });

  // reveal on scroll
  const revealTargets = $$('.block, .hero');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  revealTargets.forEach(el => io.observe(el));

  // active nav link + reading progress
  const links = $$('.top nav a');
  const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));
  const bar = $('.progress');
  const onScroll = () => { const h = document.documentElement; bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%'; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // only one case study open at a time
  const cases = $$('.case');
  cases.forEach(d => d.addEventListener('toggle', () => { if (d.open) cases.forEach(o => { if (o !== d) o.open = false; }); }));

  // copy email
  const copy = $('#copy');
  copy.addEventListener('click', async () => {
    const old = copy.textContent;
    try { await navigator.clipboard.writeText('miguelzj0909@gmail.com'); copy.textContent = current === 'es' ? '¡Copiado!' : 'Copied!'; }
    catch { location.href = 'mailto:miguelzj0909@gmail.com'; }
    setTimeout(() => { copy.textContent = old; }, 1600);
  });
})();

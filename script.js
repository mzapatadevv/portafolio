(() => {
  const projects = [
    { id: 'FrontEndAntivirus', cat: 'front', n: '01',
      es: ['Plataforma web antivirus', 'Gestión de usuarios, instituciones, categorías y oportunidades.'],
      en: ['Antivirus web platform', 'Management of users, institutions, categories and opportunities.'],
      tags: ['JavaScript', 'Azure Static Web Apps', 'Equipo'] },
    { id: 'Inteia.Api', cat: 'back', n: '02',
      es: ['Inteia API', 'API REST en C# / .NET para usuarios, login y portafolios.'],
      en: ['Inteia API', 'C# / .NET REST API for users, login and portfolios.'],
      tags: ['C#', '.NET', 'REST', 'Render'] },
    { id: 'productapp_backend', cat: 'back', n: '03',
      es: ['ProductApp Backend', 'CRUD de productos con Express, MySQL y Docker.'],
      en: ['ProductApp Backend', 'Product CRUD with Express, MySQL and Docker.'],
      tags: ['Node.js', 'Express 5', 'MySQL', 'Docker'] },
    { id: 'HojaDeVida', cat: 'front', n: '04',
      es: ['Hoja de vida web', 'Currículo interactivo con formulario de contacto serverless.'],
      en: ['Web résumé', 'Interactive résumé with a serverless contact form.'],
      tags: ['Pug', 'JavaScript', 'Nodemailer', 'Vercel'] },
    { id: 'ahorcadito-minigame', cat: 'learn', n: '05',
      es: ['Ahorcadito', 'Ahorcado con palabras y pistas de programación.'],
      en: ['Ahorcadito', 'Hangman with programming words and hints.'],
      tags: ['HTML', 'CSS', 'JavaScript'] },
    { id: 'library_oop', cat: 'learn', n: '06',
      es: ['Biblioteca OOP', 'Libros, usuarios y préstamos aplicando POO en Java.'],
      en: ['Library OOP', 'Books, users and loans applying OOP in Java.'],
      tags: ['Java', 'POO'] },
    { id: 'Stack-data-structure', cat: 'learn', n: '07',
      es: ['Stack genérico', 'Pila LIFO sobre lista enlazada en TypeScript.'],
      en: ['Generic Stack', 'LIFO stack over a linked list in TypeScript.'],
      tags: ['TypeScript', 'Estructuras de datos'] },
    { id: 'exerciseJS', cat: 'learn', n: '08',
      es: ['Ejercicios JS', '30+ ejercicios de lógica y algoritmos.'],
      en: ['JS Exercises', '30+ logic and algorithm exercises.'],
      tags: ['JavaScript', 'Algoritmos'] }
  ];

  let lang = 'es';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // cards
  const deck = $('#deck');
  deck.innerHTML = projects.map(p => `
    <article class="card" data-cat="${p.cat}" tabindex="0" aria-label="${p.id}">
      <div class="in">
        <div class="face front">
          <div class="top"><span>${p.n} / ${String(projects.length).padStart(2, '0')}</span><span>${p.cat.toUpperCase()}</span></div>
          <div class="big">${p.n}</div>
          <div><h3 data-es="${p.es[0]}" data-en="${p.en[0]}">${p.es[0]}</h3><p data-es="${p.es[1]}" data-en="${p.en[1]}">${p.es[1]}</p></div>
        </div>
        <div class="face back">
          <div class="top"><span>${p.id}</span><span>↺</span></div>
          <div><div class="tags">${p.tags.map(t => `<span>${t}</span>`).join('')}</div></div>
          <a href="https://github.com/mzapatadevv/${p.id}" target="_blank" rel="noopener" data-es="Ver código →" data-en="View code →">Ver código →</a>
        </div>
      </div>
    </article>`).join('');
  $$('.card').forEach(c => {
    const toggle = e => { if (e.target.closest('a')) return; c.classList.toggle('flip'); };
    c.addEventListener('click', toggle);
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(e); } });
  });

  // filters
  $$('.chip').forEach(b => b.addEventListener('click', () => {
    $$('.chip').forEach(x => x.classList.toggle('on', x === b));
    $$('.card').forEach(c => c.classList.toggle('hide', b.dataset.f !== 'all' && c.dataset.cat !== b.dataset.f));
    deck.scrollTo({ left: 0, behavior: 'smooth' });
  }));

  // language
  const setLang = l => {
    lang = l; document.documentElement.lang = l;
    $$('[data-es]').forEach(el => { el.textContent = el.dataset[l]; });
    $('#lang').textContent = l === 'es' ? 'EN' : 'ES';
  };
  $('#lang').addEventListener('click', () => setLang(lang === 'es' ? 'en' : 'es'));

  // motion toggle
  $('#motion').addEventListener('click', e => {
    const on = document.body.classList.toggle('calm');
    e.currentTarget.setAttribute('aria-pressed', on);
  });

  // reveal + counters
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in'); io.unobserve(en.target);
    $$('.count', en.target).forEach(c => {
      const to = +c.dataset.to, suf = c.dataset.suffix || ''; let t0;
      const step = t => { t0 ??= t; const k = Math.min((t - t0) / 1200, 1); c.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + suf; if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }), { threshold: .2 });
  $$('.reveal').forEach(el => io.observe(el));

  // copy email
  $('#copy').addEventListener('click', async e => {
    const b = e.currentTarget, old = b.textContent;
    try { await navigator.clipboard.writeText('miguelzj0909@gmail.com'); b.textContent = lang === 'es' ? '¡Copiado!' : 'Copied!'; }
    catch { location.href = 'mailto:miguelzj0909@gmail.com'; }
    setTimeout(() => { b.textContent = old; }, 1600);
  });

  // constellation background
  const cv = $('#bg'), cx = cv.getContext('2d'); let W, H, pts = [], mouse = { x: -999, y: -999 };
  const resize = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; pts = Array.from({ length: Math.min(90, W / 14 | 0) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 })); };
  addEventListener('resize', resize); resize();
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  const draw = () => {
    cx.clearRect(0, 0, W, H);
    if (!document.body.classList.contains('calm') && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      pts.forEach(p => { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; });
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i]; cx.fillStyle = '#f2f0ea55'; cx.fillRect(a.x, a.y, 1.6, 1.6);
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 120) { cx.strokeStyle = `rgba(242,240,234,${.12 * (1 - d / 120)})`; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); }
      }
      const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (dm < 160) { cx.strokeStyle = `rgba(255,77,46,${.5 * (1 - dm / 160)})`; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(mouse.x, mouse.y); cx.stroke(); }
    }
    requestAnimationFrame(draw);
  };
  draw();
})();

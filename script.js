(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const page = document.body.dataset.page || 'home';

  /* ============ DATA ============ */
  const PROJECTS = [
    { slug: 'house-mokoena', name: 'House Mokoena', cat: 'residential', service: 'Architectural Design | 3D Design | Construction', period: '2024', img: 'house-mokoena.jpg',
      desc: 'A family home organised around light and a courtyard of mature trees. Timber cladding softens a strict black volume, while a cantilevered upper floor shades the glazing below.' },
    { slug: 'villa-nandoni', name: 'Villa Nandoni', cat: 'residential', service: 'Architectural Design | 3D Design', period: '2023', img: 'villa-nandoni.jpg',
      desc: 'A sculptural white villa of stacked cubes, stepped to catch breezes and frame the garden. Thick walls and deep reveals keep the interior cool without mechanical help.' },
    { slug: 'minerva-offices', name: 'Minerva Offices', cat: 'commercial', service: 'Architectural Design | Construction', period: '2024', img: 'minerva-offices.jpg',
      desc: 'A glazed headquarters for a growing professional firm. Floor plates were pushed to the edges to give every desk daylight, with shaded terraces on the northern face.' },
    { slug: 'ridgeview-township', name: 'Ridgeview Township', cat: 'planning', service: 'Town Planning | GIS | Feasibility', period: '2022', img: 'ridgeview-township.jpg',
      desc: 'Township establishment and site demarcation for a mixed-use neighbourhood. GIS modelling guided street orientation, drainage and the placement of public space.' },
    { slug: 'house-phalane', name: 'House Phalane', cat: 'residential', service: 'Architectural Design | Construction', period: '2023', img: 'house-phalane.jpg',
      desc: 'A contemporary home that opens fully to its landscaped garden. Simple materials, a calm palette and a carefully proportioned roofline give it a quiet presence on the street.' },
    { slug: 'arcade-retail', name: 'Arcade Retail Hub', cat: 'commercial', service: 'Site Acquisition | Architectural Design', period: '2022', img: 'arcade-retail.jpg',
      desc: 'From site acquisition and lease negotiation to the final facade, a retail hub whose angular form makes it a landmark on a busy intersection.' }
  ];

  /* ============ SHELL (header, menu, cta, footer) ============ */
  const LOGO = '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 28V15a11 11 0 0 1 22 0v13"/><path d="M11 28V16a5 5 0 0 1 10 0v12"/><path d="M2 28h28"/></svg>';
  const ARROW = '<svg viewBox="0 0 24 24"><path d="M3 12h17M14 6l6 6-6 6"/></svg>';
  const arrowLink = (href, text, cls = '') =>
    `<a href="${href}" class="arrow-link ${cls}"><span class="arrow-link__ic">${ARROW}${ARROW}</span><span class="roll"><span>${text}</span><span>${text}</span></span></a>`;
  const NAV = [['Home', 'index.html', 'home'], ['Work', 'work.html', 'work'], ['About', 'about.html', 'about'], ['Services', 'services.html', 'services'], ['Contact', 'contact.html', 'contact']];
  const SOCIAL = `
    <a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></svg></a>
    <a href="#" aria-label="X / Twitter"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 4l16 16M20 4L4 20"/></svg></a>
    <a href="#" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/></svg></a>`;

  const header = `
    <header class="topbar">
      <a href="index.html" class="brand" aria-label="Arcreate Design home">${LOGO}<span>Arcreate</span></a>
      <button class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="menu" aria-label="Open menu">
        <span class="menu-btn__label"><b>Menu</b><b>Close</b></span>
        <span class="menu-btn__lines"><span></span><span></span></span>
      </button>
    </header>
    <div class="menu" id="menu" aria-hidden="true">
      <div class="menu__inner">
        <nav class="menu__links" aria-label="Primary">
          ${NAV.map(([t, h, k], i) => `<div class="menu__link"><a href="${h}" ${k === page ? 'aria-current="page"' : ''}><small>0${i + 1}</small>${t}</a></div>`).join('')}
        </nav>
        <div class="menu__side">
          <div><h6>Say hello</h6><a class="menu__mail" href="mailto:info@arcreatedesign.co.za">info@arcreatedesign.co.za</a></div>
          <div><h6>Polokwane</h6><p>12 Example Street, Polokwane Central<br>+27 00 000 0000</p></div>
          <div><h6>Sandton</h6><p>34 Sample Avenue, Sandton<br>+27 00 000 0001</p></div>
          <div class="socials">${SOCIAL}</div>
        </div>
      </div>
    </div>
    <div class="cursor" aria-hidden="true"><div class="cursor__dot"></div><div class="cursor__ring"><span>View</span></div></div>`;

  const cta = `
    <section class="cta" id="cta">
      <span class="eyebrow" data-reveal>Work with us</span>
      <h2 class="cta__title" data-split-lines>
        <span class="split" data-split>let&rsquo;s work</span>
        <span class="split" data-split data-thin>together</span>
      </h2>
      <div class="cta__row" data-reveal>
        <a class="cta__mail" href="mailto:info@arcreatedesign.co.za">info@arcreatedesign.co.za</a>
        ${arrowLink('contact.html', 'Start a project')}
      </div>
    </section>`;

  const footer = `
    <footer class="footer">
      <div class="footer__grid">
        <a href="index.html" class="footer__brand">${LOGO}<span>Arcreate</span></a>
        <div>
          <h5>PLK.</h5>
          <p class="footer__addr">12 Example Street<br><a href="tel:+27000000000">+27 00 000 0000</a></p>
          <h5>JHB.</h5>
          <p class="footer__addr">34 Sample Avenue, Sandton<br><a href="tel:+27000000001">+27 00 000 0001</a></p>
        </div>
        <div>
          <h5>Ready to talk?</h5>
          <div style="margin-top:1.6rem">${arrowLink('contact.html', 'Get in touch')}</div>
          <div class="socials">${SOCIAL}</div>
        </div>
      </div>
      <div class="footer__bar"><span>&copy; ${new Date().getFullYear()} Arcreate Design. All rights reserved.</span><button id="toTop" type="button">Back to top &uarr;</button></div>
    </footer>`;

  document.body.insertAdjacentHTML('afterbegin', header);
  if (document.body.dataset.cta !== 'false') document.body.insertAdjacentHTML('beforeend', cta);
  document.body.insertAdjacentHTML('beforeend', footer);
  $$('[data-arrow]').forEach((el) => { el.outerHTML = arrowLink(el.dataset.href, el.dataset.arrow, el.dataset.cls || ''); });

  /* ============ Text splitting ============ */
  const splitChars = (el) => {
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    el.textContent = '';
    let i = 0;
    [...text].forEach((ch) => {
      const s = document.createElement('span');
      if (ch === ' ') { s.className = 'sp'; } else { s.className = 'char'; s.style.setProperty('--i', i++); s.textContent = ch; s.setAttribute('aria-hidden', 'true'); }
      el.appendChild(s);
    });
  };
  // apply thin weight before splitting
  $$('[data-split]').forEach((el) => { if (el.hasAttribute('data-thin')) el.classList.add('thin'); splitChars(el); });

  /* ============ Menu ============ */
  const menuBtn = $('#menuBtn'), menu = $('#menu');
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', String(!open));
  };
  menuBtn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  window.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));
  $$('.menu a').forEach((a) => a.addEventListener('click', () => {
    const href = a.getAttribute('href');
    if (href && href.startsWith(location.pathname.split('/').pop() || 'index.html')) setMenu(false);
  }));

  /* ============ Loader ============ */
  const loader = $('#loader');
  const startReveal = () => {
    document.documentElement.classList.add('is-ready');
    document.body.classList.remove('is-locked');
    observe();
  };
  const runLoader = () => {
    if (!loader || reduce) { loader && loader.classList.add('is-gone'); startReveal(); return; }
    const visited = sessionStorage.getItem('arc-visited') === '1';
    sessionStorage.setItem('arc-visited', '1');
    document.body.classList.add('is-locked');
    const num = $('#loaderNum'), bar = $('#loaderBar');
    const from = visited ? 70 : 0, dur = visited ? 700 : 2400;
    const t0 = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const tick = (t) => {
      const p = clamp((t - t0) / dur, 0, 1), v = from + (100 - from) * ease(p);
      num.textContent = Math.round(v);
      bar.style.width = v + '%';
      if (p < 1) requestAnimationFrame(tick);
      else {
        loader.classList.add('is-done');
        setTimeout(startReveal, 450);
        setTimeout(() => loader.classList.add('is-gone'), 1300);
      }
    };
    requestAnimationFrame(tick);
  };

  /* ============ Cursor ============ */
  if (finePointer) {
    document.documentElement.classList.add('has-cursor');
    const cur = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    window.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px)`; });
    const loop = () => { rx += (mx - rx) * .16; ry += (my - ry) * .16; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(loop); };
    loop();
    document.addEventListener('mouseover', (e) => {
      const view = e.target.closest('[data-cursor="view"]');
      const hover = e.target.closest('a, button, summary, input, select, textarea, [data-cursor]');
      cur.classList.toggle('is-view', !!view);
      cur.classList.toggle('is-hover', !!hover && !view);
    });
    document.addEventListener('mouseleave', () => (cur.style.opacity = 0));
    document.addEventListener('mouseenter', () => (cur.style.opacity = 1));
  }

  /* ============ Observers ============ */
  let io;
  function observe() {
    io = io || new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in-view'); io.unobserve(en.target); } });
    }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });
    $$('[data-split-lines], [data-reveal], .panel, .svc, .section-title, .pcard, .stat, .step, .row').forEach((el) => {
      if (!el.classList.contains('in-view')) io.observe(el);
    });
  }
  // stagger siblings
  $$('[data-reveal]').forEach((el) => {
    const sibs = $$('[data-reveal]', el.parentElement);
    el.style.setProperty('--d', Math.min(sibs.indexOf(el), 6) * 0.1 + 's');
  });
  $$('[data-split-lines]').forEach((el) => $$('.split', el).forEach((s, i) => s.style.setProperty('--d', i * 160 + 'ms')));
  $$('.section-title').forEach((el) => $$('.split', el).forEach((s, i) => s.style.setProperty('--d', i * 120 + 'ms')));

  /* ============ Word scrub ============ */
  const scrubs = $$('.scrub').map((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map((w) => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
    return { el, words: $$('.w', el) };
  });

  /* ============ Parallax + scroll loop ============ */
  const paras = $$('[data-parallax]');
  let ticking = false;
  const onScroll = () => {
    const vh = innerHeight;
    paras.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const speed = parseFloat(el.dataset.parallax) || .1;
      const center = r.top + r.height / 2 - vh / 2;
      el.style.transform = `translate3d(0, ${(-center * speed).toFixed(1)}px, 0)`;
    });
    scrubs.forEach(({ el, words }) => {
      const r = el.getBoundingClientRect();
      const p = clamp((vh * .85 - r.top) / (r.height + vh * .25), 0, 1);
      const n = Math.round(p * words.length * 1.08);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
    });
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ============ Counters ============ */
  const cio = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target, end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now();
    const tick = (t) => { const p = clamp((t - t0) / 1800, 0, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + (p === 1 ? suf : ''); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick); cio.unobserve(el);
  }), { threshold: .6 });
  $$('[data-count]').forEach((el) => cio.observe(el));

  /* ============ Back to top ============ */
  $('#toTop').addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  /* ============ Work page ============ */
  const grid = $('#workGrid');
  if (grid) {
    grid.innerHTML = PROJECTS.map((p, i) => `
      <a class="pcard" href="project.html?p=${p.slug}" data-cat="${p.cat}" data-cursor="view">
        <div class="pcard__img"><img src="assets/img/${p.img}" alt="${p.name}" loading="lazy"></div>
        <div class="pcard__meta"><div><h3>${p.name}</h3><p>${p.service.split(' | ').slice(0, 2).join(' | ')}</p></div><span>0${i + 1}</span></div>
      </a>`).join('');
    $$('.chip').forEach((chip) => chip.addEventListener('click', () => {
      $$('.chip').forEach((c) => c.classList.toggle('is-active', c === chip));
      const f = chip.dataset.filter;
      $$('.pcard', grid).forEach((c) => c.classList.toggle('is-hidden', f !== 'all' && c.dataset.cat !== f));
    }));
  }

  /* ============ Project page ============ */
  const proj = $('#project');
  if (proj) {
    const slug = new URLSearchParams(location.search).get('p');
    let idx = PROJECTS.findIndex((p) => p.slug === slug); if (idx < 0) idx = 0;
    const p = PROJECTS[idx], next = PROJECTS[(idx + 1) % PROJECTS.length];
    document.title = `${p.name} | Arcreate Design`;
    proj.innerHTML = `
      <section class="proj-hero"><img src="assets/img/${p.img}" alt="${p.name}" data-parallax="0.12"><h1 data-split-lines><span class="split" data-split-js>${p.name}</span></h1></section>
      <section class="meta">
        <div><h6>Client</h6><p>${p.name}</p></div>
        <div><h6>Service</h6><p>${p.service.replace(/ \| /g, '<br>')}</p></div>
        <div><h6>Period</h6><p>${p.period}</p></div>
        <div class="desc-wrap"><h6>The brief</h6><p class="desc">${p.desc}</p></div>
      </section>
      <section class="gallery">
        <figure data-reveal><img src="assets/img/${p.img}" alt="${p.name} exterior" style="object-position:30% 50%"></figure>
        <figure data-reveal><img src="assets/img/${p.img}" alt="${p.name} detail" style="object-position:85% 50%"></figure>
      </section>
      <a class="next" href="project.html?p=${next.slug}" data-cursor="view"><small>Next project</small><h2>${next.name}</h2></a>`;
    $$('[data-split-js]', proj).forEach(splitChars);
    $$('[data-split-lines] .split', proj).forEach((s) => s.parentElement.classList.add('in-view-pending'));
    // proj-hero title reveals with the page
    const t = $('.proj-hero h1', proj); const r = () => t.classList.add('in-view');
    document.documentElement.classList.contains('is-ready') ? r() : new MutationObserver((m, o) => { if (document.documentElement.classList.contains('is-ready')) { r(); o.disconnect(); } }).observe(document.documentElement, { attributes: true });
    $$('.proj-hero img', proj).forEach((el) => paras.push(el));
    observe();
  }

  /* ============ Contact form ============ */
  const form = $('#contactForm');
  if (form) {
    const note = $('#formNote');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      ['name', 'email', 'msg'].map((id) => $('#' + id)).forEach((f) => {
        const bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
        f.classList.toggle('is-invalid', bad); if (bad) ok = false;
      });
      if (!ok) { note.textContent = 'Please complete the highlighted fields.'; return; }
      const d = new FormData(form);
      location.href = `mailto:info@arcreatedesign.co.za?subject=${encodeURIComponent('Project enquiry: ' + d.get('type'))}&body=${encodeURIComponent(`Name: ${d.get('name')}\nEmail: ${d.get('email')}\n\n${d.get('msg')}`)}`;
      note.textContent = 'Thank you. Your email app should open with your enquiry.'; form.reset();
    });
    $$('input, textarea', form).forEach((f) => f.addEventListener('input', () => f.classList.remove('is-invalid')));
  }

  runLoader();
})();

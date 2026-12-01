/* T-Sols — interactions. Content is fully visible without JS. */
(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = '41764285101', MAIL = 'info@t-sols.ch';

  /* header state + active nav */
  const top = $('.top'), dock = $('.dock');
  const onScroll = () => {
    const y = scrollY;
    top.classList.toggle('is-scrolled', y > 8);
    if (dock) dock.classList.toggle('is-on', y > innerHeight * 0.6 && !nearForm());
  };
  const form = $('#devis');
  const nearForm = () => { const r = form.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const navLinks = $$('.nav a');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['prestations', 'techniques', 'realisations', 'avis', 'contact'].forEach(id => { const el = document.getElementById(id); el && io.observe(el); });

  /* mobile menu */
  const burger = $('.burger'), menu = $('#menu');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    menu.hidden = !open; document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  /* services: sticky photo follows the row in focus */
  const stage = $$('.svc-stage img');
  const rows = $$('.svc');
  const show = key => {
    stage.forEach(i => i.classList.toggle('is-on', i.dataset.key === key));
    rows.forEach(r => r.classList.toggle('is-on', r.dataset.img === key));
  };
  rows.forEach(r => r.addEventListener('mouseenter', () => show(r.dataset.img)));
  const rio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && show(e.target.dataset.img)), { rootMargin: '-40% 0px -55% 0px' });
  rows.forEach(r => rio.observe(r));

  /* service links preselect the quote type */
  $$('[data-type]').forEach(a => a.addEventListener('click', () => {
    const r = $(`.qform input[name=type][value="${a.dataset.type}"]`); if (r) r.checked = true;
    if (a.dataset.type === 'Terrasse') $('.qform select[name=sol]').value = 'Terrasse';
  }));

  /* before / after */
  $$('.compare').forEach(c => {
    const input = $('input', c);
    const set = v => c.style.setProperty('--pos', v + '%');
    input.addEventListener('input', () => set(input.value));
    // drag anywhere on the image (touch-friendly), without blocking vertical scroll
    let drag = false;
    const fromX = x => { const r = c.getBoundingClientRect(); const v = Math.max(0, Math.min(100, (x - r.left) / r.width * 100)); input.value = v; set(v); };
    c.addEventListener('pointerdown', e => { drag = true; fromX(e.clientX); });
    addEventListener('pointermove', e => drag && fromX(e.clientX));
    addEventListener('pointerup', () => drag = false);
  });

  /* lightbox */
  const shots = $$('.shot'), lb = $('.lightbox');
  let idx = 0;
  const open = i => {
    idx = (i + shots.length) % shots.length;
    const s = shots[idx], img = $('img', lb);
    img.src = `assets/img/${s.dataset.full}.webp`; img.alt = $('img', s).alt;
    $('.lb-cap', lb).textContent = $('span', s).textContent;
    if (!lb.open) lb.showModal();
  };
  shots.forEach((s, i) => s.addEventListener('click', () => open(i)));
  $('.lb-close', lb).addEventListener('click', () => lb.close());
  $('.lb-prev', lb).addEventListener('click', () => open(idx - 1));
  $('.lb-next', lb).addEventListener('click', () => open(idx + 1));
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') open(idx - 1); if (e.key === 'ArrowRight') open(idx + 1); });

  /* quote form → WhatsApp or e-mail, pre-filled */
  const qf = $('#qform');
  let via = 'wa';
  $$('button[data-via]', qf).forEach(b => b.addEventListener('click', () => via = b.dataset.via));
  qf.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(qf), g = k => (d.get(k) || '').toString().trim();
    const bad = ['nom', 'tel'].filter(k => !g(k));
    $$('.field', qf).forEach(f => f.classList.toggle('is-bad', bad.includes($('input,select,textarea', f)?.name)));
    $('.q-err', qf).hidden = !bad.length;
    if (bad.length) { $(`[name=${bad[0]}]`, qf).focus(); return; }
    const lines = [
      'Bonjour T-Sols, je souhaite un devis.',
      '',
      `Travaux : ${g('type')}`,
      `Revêtement : ${g('sol')}`,
      g('surface') ? `Surface : environ ${g('surface')} m²` : null,
      g('lieu') ? `Lieu : ${g('lieu')}` : null,
      g('msg') ? `Projet : ${g('msg')}` : null,
      '',
      `${g('nom')} · ${g('tel')}`
    ].filter(l => l !== null);
    const text = lines.join('\n').replace(/\n{3,}/g, '\n\n');
    if (via === 'mail') {
      location.href = `mailto:${MAIL}?subject=${encodeURIComponent('Demande de devis · ' + g('type') + (g('lieu') ? ' · ' + g('lieu') : ''))}&body=${encodeURIComponent(text)}`;
    } else {
      window.open(`https://wa.me/${WA}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    }
  });

  /* ---------- motion (GSAP) ---------- */
  const done = () => root.classList.remove('pre-intro');
  if (!window.gsap || reduce) { done(); return; }
  gsap.registerPlugin(ScrollTrigger);
  const late = performance.now() > 2300; // failsafe already revealed the hero

  // hero intro
  const intro = $$('[data-intro]');
  const heroImg = $('.hero-frame img');
  if (!late) {
    gsap.set(intro, { opacity: 0, y: 18 });
    gsap.set(heroImg, { scale: 1.06 });
    done();
    gsap.to(intro, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .08, delay: .1 });
    gsap.to(heroImg, { scale: 1, duration: 1.8, ease: 'power2.out' });
  } else done();
  // gentle parallax on the hero photo
  gsap.to(heroImg, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // section reveals (below the fold only)
  $$('.reveal').forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    gsap.from(el, { opacity: 0, y: 26, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });

  // laying patterns draw themselves as the section scrolls in
  $$('.tech').forEach((t, n) => {
    const paths = $$('.pattern path', t);
    if (t.getBoundingClientRect().top < innerHeight) return;
    gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.to(paths, {
      strokeDashoffset: 0, ease: 'none', stagger: { each: 1 / paths.length, from: 'start' }, duration: .6,
      scrollTrigger: { trigger: t, start: 'top 85%', end: 'top 35%', scrub: .6 }
    });
    gsap.from($$('h3,p', t), { opacity: 0, y: 14, duration: .8, ease: 'power3.out', stagger: .08, scrollTrigger: { trigger: t, start: 'top 70%', once: true } });
  });

  // work grid: photos rise in sequence
  ScrollTrigger.batch('.shot', {
    start: 'top 92%', once: true,
    onEnter: b => gsap.from(b, { opacity: 0, y: 30, duration: .9, ease: 'power3.out', stagger: .07 })
  });

  // about photo slow drift
  gsap.fromTo('.about-media img', { yPercent: -5, scale: 1.1 }, { yPercent: 5, scale: 1.1, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });

  // before/after: handle sweeps once to show it is interactive
  $$('.compare').forEach(c => {
    const input = $('input', c), o = { v: 50 };
    ScrollTrigger.create({ trigger: c, start: 'top 75%', once: true, onEnter: () => {
      gsap.timeline().to(o, { v: 22, duration: .7, ease: 'power2.inOut' }).to(o, { v: 50, duration: .9, ease: 'power2.inOut' })
        .eventCallback('onUpdate', () => { c.style.setProperty('--pos', o.v + '%'); input.value = o.v; });
    }});
  });

  addEventListener('load', () => ScrollTrigger.refresh());
})();

/* =========================================================
   VITOLYA BIJOUTERIE — interactions
   Quiet by design: every motion is slow, short and optional.
   ========================================================= */
(() => {
  'use strict';

  const STORE = {
    lat: 31.5945976,
    lng: -8.032302,
    mapsUrl: 'https://maps.app.goo.gl/UX8Y95KHHbAufbwf9',
    whatsapp: '212663053980',
  };

  // Collections shown in the viewer: [image slug, description]
  const COLLECTIONS = {
    colliers: { title: 'Colliers & parures', items: [
      ['parure-buste', 'Parure filigrane sur buste'], ['collier-filigrane', 'Collier filigrane'],
      ['collier-pendentif', 'Collier à pendentif'], ['collier-goutte', 'Pendentif goutte'],
    ] },
    boucles: { title: "Boucles d'oreilles", items: [
      ['boucles-filigrane', 'Gouttes filigranées'], ['boucles-bague-buste', 'Boucles et bague assorties'],
    ] },
    joncs: { title: 'Joncs & bagues', items: [
      ['jonc-ecrin', 'Jonc en écrin'], ['bague-ecrin', 'Bague en écrin'], ['jonc-detail', 'Jonc ciselé'],
      ['jonc-cisele', 'Jonc ciselé, détail'], ['jonc-lumiere', 'Jonc à la lumière'], ['jonc-profil', 'Jonc de profil'],
    ] },
    ecrins: { title: 'Écrins', items: [
      ['ecrins-vitrine', 'Bracelet et bague en écrins'], ['ecrins-duo', 'Duo en écrins'], ['ecrins-ensemble', 'Ensemble en écrins'],
      ['ecrins-presentation', 'Présentation en vitrine'], ['ecrins-set', 'Bracelet et bague assortis'],
      ['ecrins-vitrine-verre', 'Sur la vitrine en verre'], ['ecrins-reflet', 'Reflets'], ['ecrin-bracelet', 'Bracelet en écrin'],
    ] },
  };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = matchMedia('(hover: none) and (pointer: coarse)').matches;
  const img = (slug, w) => `assets/img/${slug}-${w}.webp`;
  const waLink = (text) => `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`;

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (!reduceMotion && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    lenis.stop();
  }
  const lock = (on) => { if (lenis) on ? lenis.stop() : lenis.start(); else document.body.style.overflow = on ? 'hidden' : ''; };
  const scrollToTarget = (el) => {
    const top = el.id === 'top' ? 0 : el;
    if (lenis) lenis.scrollTo(top, { duration: 1.6 });
    else window.scrollTo({ top: el.id === 'top' ? 0 : el.getBoundingClientRect().top + scrollY, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  /* ---------- Intro veil ---------- */
  const veil = $('.veil');
  const heroImg = $('.hero__frame img');
  const started = performance.now();
  const imgReady = new Promise((r) => (heroImg.complete ? r() : (heroImg.onload = heroImg.onerror = r)));
  Promise.race([Promise.all([imgReady, document.fonts ? document.fonts.ready : null]), new Promise((r) => setTimeout(r, 2500))])
    .then(() => setTimeout(() => {
      veil.classList.add('is-done');
      document.body.classList.remove('is-loading');
      lenis && lenis.start();
      setTimeout(() => root.classList.add('is-ready'), 250);
      setTimeout(() => veil.remove(), 1200);
      if (location.hash.length > 1) { const t = $(location.hash); t && setTimeout(() => scrollToTarget(t), 600); }
    }, Math.max(0, (reduceMotion ? 0 : 1100) - (performance.now() - started))));

  /* ---------- Navigation ---------- */
  const nav = $('[data-nav]');
  const wa = $('.wa');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('is-scrolled', y > 24);
    if (y > 400 && y > lastY + 4) nav.classList.add('is-hidden');
    else if (y < lastY - 4 || y < 400) nav.classList.remove('is-hidden');
    wa.classList.toggle('is-visible', y > innerHeight * 0.7);
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const navLinks = $$('.nav__links a[href^="#"]');
  const sectionObs = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle('is-current', a.hash === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main > section[id]').forEach((s) => sectionObs.observe(s));

  const menu = $('[data-menu]');
  const menuBtn = $('[data-menu-open]');
  const openMenu = () => { menu.classList.add('is-open'); menu.setAttribute('aria-hidden', 'false'); menuBtn.setAttribute('aria-expanded', 'true'); lock(true); $('[data-menu-close]').focus(); };
  const closeMenu = () => {
    if (!menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true'); menuBtn.setAttribute('aria-expanded', 'false'); lock(false);
  };
  menuBtn.addEventListener('click', openMenu);
  $('[data-menu-close]').addEventListener('click', closeMenu);

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.hash.length < 2) return;
    const target = $(a.hash);
    if (!target) return;
    e.preventDefault();
    closeMenu();
    nav.classList.remove('is-hidden');
    scrollToTarget(target);
    history.replaceState(null, '', a.hash === '#top' ? location.pathname : a.hash);
  });

  /* ---------- Reveals ---------- */
  const reveals = $$('.rv, .rv-img');
  const counts = new Map();
  reveals.forEach((el) => {
    const p = el.parentElement.closest('ul, dl, header, div, section') || el.parentElement;
    const i = counts.get(p) || 0;
    el.style.setProperty('--d', `${Math.min(i * 0.1, 0.4)}s`);
    counts.set(p, i + 1);
  });
  const revealObs = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('is-in');
    revealObs.unobserve(en.target);
  }), { rootMargin: '0px 0px -10% 0px' });
  reveals.forEach((el) => revealObs.observe(el));

  /* ---------- Gentle parallax ---------- */
  const px = $$('[data-parallax]');
  const inView = new Set();
  const pxObs = new IntersectionObserver((entries) => entries.forEach((en) => (en.isIntersecting ? inView.add(en.target) : inView.delete(en.target))), { rootMargin: '15% 0px' });
  if (!reduceMotion) px.forEach((el) => pxObs.observe(el));
  let ticking = false;
  const parallax = () => {
    const vh = innerHeight;
    inView.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      const max = (el.offsetHeight - r.height) / 2;
      const y = Math.max(-max, Math.min(max, -(r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.parallax)));
      el.style.translate = `0 ${y.toFixed(1)}px`;
    });
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true });
  addEventListener('resize', parallax);

  /* ---------- Viewer (collections & pieces) ---------- */
  const viewer = $('[data-viewer]');
  const vImg = $('[data-viewer-img]');
  const vTitle = $('[data-viewer-title]');
  const vCount = $('[data-viewer-count]');
  const vAsk = $('[data-viewer-ask]');
  let items = [], index = 0, title = '', opener = null;

  const show = (i) => {
    index = (i + items.length) % items.length;
    const [slug, alt] = items[index];
    vImg.style.opacity = 0;
    const next = new Image();
    next.src = img(slug, 1600);
    const swap = () => { vImg.src = next.src; vImg.alt = alt; requestAnimationFrame(() => { vImg.style.opacity = 1; }); };
    next.decode ? next.decode().then(swap, swap) : (next.onload = swap);
    vCount.textContent = `${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
    const multiple = items.length > 1;
    $$('.viewer__nav', viewer).forEach((b) => { b.hidden = !multiple; });
  };
  const openViewer = (list, name, from) => {
    items = list; title = name; opener = from;
    vTitle.textContent = name;
    vAsk.href = waLink(`Bonjour Vitolya, je souhaite des informations sur : ${name}.`);
    viewer.hidden = false;
    requestAnimationFrame(() => viewer.classList.add('is-open'));
    show(0);
    lock(true);
    $('[data-viewer-close]').focus();
  };
  const closeViewer = () => {
    viewer.classList.remove('is-open');
    setTimeout(() => { viewer.hidden = true; vImg.removeAttribute('src'); }, 600);
    lock(false);
    opener && opener.focus({ preventScroll: true });
  };

  $$('[data-view]').forEach((b) => b.addEventListener('click', () => {
    const c = COLLECTIONS[b.dataset.view];
    openViewer(c.items, c.title, b);
  }));
  $$('[data-view-images]').forEach((b) => b.addEventListener('click', () => {
    const name = b.dataset.viewTitle;
    openViewer(b.dataset.viewImages.split(',').map((s) => [s, name]), name, b);
  }));
  $('[data-viewer-close]').addEventListener('click', closeViewer);
  $('[data-viewer-prev]').addEventListener('click', () => show(index - 1));
  $('[data-viewer-next]').addEventListener('click', () => show(index + 1));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!viewer.hidden) closeViewer(); else closeMenu(); }
    if (viewer.hidden) return;
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
  let touchX = null;
  viewer.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  viewer.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50 && items.length > 1) show(index + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- Map ---------- */
  const mapEl = $('[data-map]');
  const hint = $('[data-map-hint]');
  let map = null;
  if (isTouch) hint.textContent = 'Touchez la carte pour l’explorer';

  const initMap = () => {
    if (map || !window.L) return;
    const L = window.L;
    map = L.map(mapEl, {
      center: [STORE.lat, STORE.lng], zoom: 16, zoomControl: false, scrollWheelZoom: false,
      zoomSnap: 0.25, dragging: !isTouch, // phones: one finger keeps scrolling the page until the map is tapped
    });
    // OpenStreetMap tiles (no API key), softened to warm greys in CSS.
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    L.control.zoom({ position: 'bottomright', zoomInTitle: 'Zoomer', zoomOutTitle: 'Dézoomer' }).addTo(map);
    const icon = L.divIcon({ className: '', iconSize: [40, 40], iconAnchor: [20, 20], html: '<div class="pin"><span class="pin__dot"></span><span class="pin__label">Vitolya</span></div>' });
    L.marker([STORE.lat, STORE.lng], { icon, title: 'Vitolya Bijouterie', keyboard: true })
      .addTo(map).on('click', () => window.open(STORE.mapsUrl, '_blank', 'noopener'));

    // The map only captures scrolling after the visitor engages with it.
    const activate = () => { map.scrollWheelZoom.enable(); if (isTouch) { map.dragging.enable(); hint.textContent = 'Carte active'; } };
    const deactivate = () => {
      map.scrollWheelZoom.disable();
      if (isTouch) { map.dragging.disable(); hint.textContent = 'Touchez la carte pour l’explorer'; }
    };
    map.on('click focus', activate);
    mapEl.addEventListener('mouseleave', () => { if (!isTouch) deactivate(); });
    new IntersectionObserver((en) => { if (!en[0].isIntersecting) deactivate(); }).observe(mapEl);

    // Ignore height-only resizes (mobile address bar) so the map never jumps while scrolling.
    let lastW = innerWidth;
    addEventListener('resize', () => {
      if (innerWidth === lastW) return;
      lastW = innerWidth;
      map.invalidateSize({ pan: false });
    });
  };
  new IntersectionObserver((en, obs) => { if (en[0].isIntersecting) { initMap(); obs.disconnect(); } }, { rootMargin: '30% 0px' }).observe(mapEl);

  /* ---------- Misc ---------- */
  const y = $('[data-year]'); if (y) y.textContent = new Date().getFullYear();
})();

/* =========================================================
   VITOLYA BIJOUTERIE — interactions
   ========================================================= */
(() => {
  'use strict';

  const STORE = {
    lat: 31.5945976,
    lng: -8.032302,
    mapsUrl: 'https://maps.app.goo.gl/UX8Y95KHHbAufbwf9',
    whatsapp: '212663053980',
  };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  /* ---------- Smooth scroll (Lenis) ---------- */
  let lenis = null;
  if (!reduceMotion && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.25, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
    const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    lenis.stop();
  }
  const scrollToTarget = (target) => {
    const offset = 0; // sections carry their own top padding; the header hides while scrolling down
    if (lenis) lenis.scrollTo(target, { offset, duration: 1.6 });
    else window.scrollTo({ top: target.getBoundingClientRect().top + scrollY + offset, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  /* ---------- Loader ---------- */
  const loader = $('.loader');
  const bar = $('.loader__line span');
  const start = performance.now();
  const MIN = reduceMotion ? 0 : 1500;
  const heroImg = $('.arch--hero img');
  let progress = 0;
  const setProgress = (p) => { progress = Math.max(progress, p); if (bar) bar.style.transform = `scaleX(${progress})`; };
  setProgress(.15);

  const waitImg = (img) => new Promise((res) => {
    if (!img || (img.complete && img.naturalWidth)) return res();
    img.addEventListener('load', res, { once: true });
    img.addEventListener('error', res, { once: true });
  });
  const ready = Promise.race([
    Promise.all([
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setProgress(.5)),
      waitImg(heroImg).then(() => setProgress(.8)),
    ]),
    new Promise((r) => setTimeout(r, 3000)),
  ]);

  ready.then(() => {
    setProgress(1);
    const wait = Math.max(0, MIN - (performance.now() - start));
    setTimeout(() => {
      loader.classList.add('is-done');
      document.body.classList.remove('is-loading');
      lenis && lenis.start();
      setTimeout(() => root.classList.add('is-ready'), 350);
      setTimeout(() => loader.remove(), 1400);
      // honour deep links (#contact…) after load
      if (location.hash.length > 1) { const t = $(location.hash); t && setTimeout(() => scrollToTarget(t), 500); }
    }, wait);
  });

  /* ---------- Anchor navigation ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = $(id);
    if (!target) return;
    e.preventDefault();
    closeMenu();
    scrollToTarget(target);
    history.replaceState(null, '', id);
  });

  /* ---------- Header behaviour ---------- */
  const header = $('[data-header]');
  const waFloat = $('.wa-float');
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    const menuOpen = $('[data-menu]').classList.contains('is-open');
    header.classList.toggle('is-hidden', !menuOpen && y > 500 && y > lastY + 2);
    if (y < lastY - 2) header.classList.remove('is-hidden');
    waFloat.classList.toggle('is-visible', y > window.innerHeight * .6);
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Current section highlight */
  const navLinks = $$('[data-nav]');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((l) => l.classList.toggle('is-current', l.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main > section[id]').forEach((s) => sectionObserver.observe(s));

  /* ---------- Mobile menu ---------- */
  const menu = $('[data-menu]');
  const burger = $('[data-burger]');
  function openMenu() {
    menu.classList.add('is-open'); menu.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true'); burger.setAttribute('aria-label', 'Fermer le menu');
    header.classList.remove('is-hidden');
    lenis ? lenis.stop() : (document.body.style.overflow = 'hidden');
  }
  function closeMenu() {
    if (!menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Ouvrir le menu');
    lenis ? lenis.start() : (document.body.style.overflow = '');
  }
  burger.addEventListener('click', () => (menu.classList.contains('is-open') ? closeMenu() : openMenu()));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- Scroll reveals (auto-staggered) ---------- */
  const revealEls = $$('.reveal, .reveal-img');
  const parents = new Map();
  revealEls.forEach((el) => {
    const p = el.parentElement;
    const i = parents.get(p) || 0;
    if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', `${Math.min(i * 0.09, 0.45)}s`);
    parents.set(p, i + 1);
  });
  // Clip-path-hidden elements don't report intersections themselves, so watch their parent instead.
  const proxies = new Map();
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      (proxies.get(en.target) || [en.target]).forEach((el) => el.classList.add('is-in'));
      revealObserver.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
  revealEls.forEach((el) => {
    if (!el.classList.contains('reveal-img')) return revealObserver.observe(el);
    const p = el.parentElement;
    if (!proxies.has(p)) { proxies.set(p, []); revealObserver.observe(p); }
    proxies.get(p).push(el);
  });

  /* ---------- Parallax ---------- */
  const parallaxEls = $$('[data-parallax]');
  const visible = new Set();
  const pxObserver = new IntersectionObserver((entries) => {
    entries.forEach((en) => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
  }, { rootMargin: '20% 0px' });
  if (!reduceMotion) parallaxEls.forEach((el) => pxObserver.observe(el));
  let ticking = false;
  const updateParallax = () => {
    const vh = window.innerHeight;
    visible.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      const delta = (r.top + r.height / 2 - vh / 2);
      // never move further than the image's extra bleed, so no gap ever shows
      const max = (el.offsetHeight - r.height) / 2;
      const y = Math.max(-max, Math.min(max, -delta * parseFloat(el.dataset.parallax)));
      el.style.translate = `0 ${y.toFixed(1)}px`;
    });
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(updateParallax); } }, { passive: true });
  addEventListener('resize', updateParallax);
  updateParallax();

  /* ---------- Collection filters ---------- */
  const filterBtns = $$('[data-filter]');
  const ink = $('.filters__ink');
  const items = $$('.gallery__item');
  const moveInk = (btn) => {
    if (!ink || !btn) return;
    ink.style.width = btn.offsetWidth + 'px';
    ink.style.transform = `translateX(${btn.offsetLeft}px)`;
  };
  filterBtns.forEach((btn) => btn.addEventListener('click', () => {
    if (btn.classList.contains('is-active')) return;
    filterBtns.forEach((b) => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-selected', b === btn); });
    moveInk(btn);
    const f = btn.dataset.filter;
    items.forEach((it) => { if (!it.classList.contains('is-hidden')) it.classList.add('is-hiding'); });
    setTimeout(() => {
      items.forEach((it, i) => {
        const show = f === 'all' || it.dataset.cat === f;
        it.classList.remove('is-hiding');
        it.classList.toggle('is-hidden', !show);
        if (show) {
          it.classList.add('is-entering');
          setTimeout(() => it.classList.remove('is-entering'), 40 + i * 45);
        }
      });
      lenis && lenis.resize();
    }, 420);
  }));
  addEventListener('load', () => moveInk($('.filters__btn.is-active')));
  addEventListener('resize', () => moveInk($('.filters__btn.is-active')));
  document.fonts && document.fonts.ready.then(() => moveInk($('.filters__btn.is-active')));

  /* ---------- Lightbox ---------- */
  const lb = $('[data-lb]');
  const lbImg = $('[data-lb-img]');
  const lbCap = $('[data-lb-cap]');
  let lbList = [], lbIndex = 0, lbReturn = null;
  const showLb = (i) => {
    lbIndex = (i + lbList.length) % lbList.length;
    const card = lbList[lbIndex];
    const thumb = $('img', card);
    lbImg.style.opacity = 0;
    lbImg.onload = () => { lbImg.style.transition = 'opacity .4s'; lbImg.style.opacity = 1; };
    lbImg.src = card.dataset.full;
    lbImg.alt = thumb.alt;
    lbCap.textContent = $('.gallery__cap', card).lastChild.textContent.trim();
  };
  const openLb = (card) => {
    lbList = $$('.gallery__item:not(.is-hidden) [data-lightbox]');
    lbReturn = card;
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add('is-open'));
    showLb(lbList.indexOf(card));
    lenis && lenis.stop();
    $('[data-lb-close]').focus();
  };
  const closeLb = () => {
    lb.classList.remove('is-open');
    setTimeout(() => { lb.hidden = true; }, 450);
    lenis && lenis.start();
    lbReturn && lbReturn.focus({ preventScroll: true });
  };
  $$('[data-lightbox]').forEach((c) => c.addEventListener('click', () => openLb(c)));
  $('[data-lb-close]').addEventListener('click', closeLb);
  $('[data-lb-prev]').addEventListener('click', () => showLb(lbIndex - 1));
  $('[data-lb-next]').addEventListener('click', () => showLb(lbIndex + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') showLb(lbIndex - 1);
    if (e.key === 'ArrowRight') showLb(lbIndex + 1);
    if (e.key === 'Tab') { // simple focus trap
      const f = $$('button', lb); const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let touchX = null;
  lb.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) showLb(lbIndex + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- Experience (sticky cinematic stage) ---------- */
  const expSteps = $$('[data-exp-step]');
  const expImgs = $$('.experience__frame img');
  const expBar = $('[data-exp-bar]');
  const expCount = $('[data-exp-count]');
  let expCurrent = 0;
  const setExp = (i) => {
    if (i === expCurrent) return;
    expImgs.forEach((img, k) => {
      img.classList.remove('is-leaving');
      if (k === expCurrent) img.classList.add('is-leaving');
      img.classList.toggle('is-active', k === i);
    });
    expSteps.forEach((s, k) => s.classList.toggle('is-active', k === i));
    expCurrent = i;
    expBar.style.transform = `scaleX(${(i + 1) / expSteps.length})`;
    expCount.textContent = String(i + 1).padStart(2, '0');
  };
  const expObserver = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) setExp(Number(en.target.dataset.expStep)); });
  }, { rootMargin: '-48% 0px -48% 0px' });
  expSteps.forEach((s) => expObserver.observe(s));
  // Pre-load stage images once the section approaches
  const expSection = $('#experience');
  new IntersectionObserver((en, obs) => {
    if (en[0].isIntersecting) { expImgs.forEach((img) => { img.loading = 'eager'; }); obs.disconnect(); }
  }, { rootMargin: '100% 0px' }).observe(expSection);

  /* ---------- Map (Leaflet, lazy) ---------- */
  const mapEl = $('[data-map]');
  const mapSection = $('#boutique');
  const isTouch = matchMedia('(hover: none) and (pointer: coarse)').matches;
  let map = null;
  const markerHtml = `
    <div class="pin">
      <span class="pin__pulse"></span><span class="pin__pulse"></span>
      <div class="pin__head"><img src="assets/brand/emblem.png" alt=""></div>
      <span class="pin__label">Vitolya</span>
    </div>`;

  const storeCenter = (zoom) => {
    // On wide screens keep the marker clear of the info card (shift it to the right third)
    const w = mapEl.clientWidth;
    if (w < 1000 || !map) return [STORE.lat, STORE.lng];
    const pt = map.project([STORE.lat, STORE.lng], zoom).subtract([w * 0.2, 0]);
    return map.unproject(pt, zoom);
  };

  const initMap = () => {
    if (map || !window.L) return;
    const L = window.L;
    map = L.map(mapEl, {
      center: [STORE.lat, STORE.lng], zoom: 13, zoomControl: false, scrollWheelZoom: false,
      attributionControl: true, zoomSnap: 0.25,
      dragging: !isTouch, // on phones, one finger scrolls the page until the map is tapped
    });
    if (isTouch) $('.location__hint').textContent = 'Touchez la carte pour l’explorer.';
    // OpenStreetMap tiles (no API key), re-coloured to royal blue & gold in CSS (.location__map .leaflet-tile-pane).
    // For high traffic, swap this URL for a keyed provider (MapTiler, Stadia…) — see README.
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    L.control.zoom({ position: 'bottomright', zoomInTitle: 'Zoomer', zoomOutTitle: 'Dézoomer' }).addTo(map);

    const icon = L.divIcon({ html: markerHtml, className: '', iconSize: [70, 70], iconAnchor: [35, 35] });
    const marker = L.marker([STORE.lat, STORE.lng], { icon, title: 'Vitolya Bijouterie', keyboard: true, riseOnHover: true }).addTo(map);
    marker.on('click', () => window.open(STORE.mapsUrl, '_blank', 'noopener'));

    // The map never captures page scrolling until the visitor engages with it:
    // - mouse: wheel-zoom after a click, released when the pointer leaves the map
    // - touch: one-finger panning after a tap, released when the map scrolls out of view
    const activate = () => {
      map.scrollWheelZoom.enable();
      if (isTouch) { map.dragging.enable(); mapSection.classList.add('is-map-active'); }
    };
    const deactivate = () => {
      map.scrollWheelZoom.disable();
      if (isTouch) { map.dragging.disable(); mapSection.classList.remove('is-map-active'); }
    };
    map.on('click focus', activate);
    mapEl.addEventListener('mouseleave', () => { if (!isTouch) deactivate(); });
    new IntersectionObserver((en) => { if (!en[0].isIntersecting) deactivate(); }).observe(mapEl);

    map.setView(storeCenter(13), 13, { animate: false });
    setTimeout(() => map.flyTo(storeCenter(16.25), 16.25, { duration: reduceMotion ? 0 : 2.6, easeLinearity: 0.2 }), 300);

    // Phones fire "resize" whenever the address bar shows/hides while scrolling:
    // only react to real width changes, and never move a map the visitor is exploring.
    let lastW = innerWidth;
    addEventListener('resize', () => {
      if (innerWidth === lastW) return;
      lastW = innerWidth;
      map.invalidateSize({ pan: false });
      if (!mapSection.classList.contains('is-map-active')) map.setView(storeCenter(map.getZoom()), map.getZoom(), { animate: false });
    });
  };
  new IntersectionObserver((en, obs) => {
    if (en[0].isIntersecting) { initMap(); obs.disconnect(); }
  }, { rootMargin: '0px 0px -25% 0px' }).observe(mapEl);
  $('[data-map-recenter]').addEventListener('click', () => {
    if (!map) return initMap();
    map.flyTo(storeCenter(16.25), 16.25, { duration: 1.4 });
  });

  /* ---------- WhatsApp contact form ---------- */
  const form = $('[data-wa-form]');
  const err = $('[data-form-error]');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const msg = form.message.value.trim();
    if (!name || !msg) { err.hidden = false; (name ? form.message : form.name).focus(); return; }
    err.hidden = true;
    const subject = form.subject.value;
    const text = `Bonjour Vitolya Bijouterie,\n\nJe m'appelle ${name}.\nObjet : ${subject}\n\n${msg}`;
    window.open(`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });

  /* ---------- Misc ---------- */
  const y = $('[data-year]'); if (y) y.textContent = new Date().getFullYear();
})();

/* =========================================================
   Haveli & Co. Realty — main.js
   Vanilla JavaScript, no dependencies.
   Needs js/data.js loaded first (AREAS, PROPERTY_TYPES,
   PRICE_RANGES, SQFT_PER_UNIT, LISTINGS).

   Sections
   1. Helpers (DOM, formatting, images)
   2. Favorites (localStorage)
   3. Site-wide UI (header, mobile nav, smooth scroll, reveal)
   4. Listing card + shared filter/sort logic
   5. Page: Home
   6. Page: Properties
   7. Page: Property details
   8. Forms (validation + success state)
   9. Boot
   ========================================================= */
(function () {
  'use strict';

  /* =======================================================
     1. HELPERS
     ======================================================= */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /** Escape text before putting it into an HTML string. */
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  /** 4.50 -> "4.5", 4.00 -> "4" */
  function trimNumber(n, maxDecimals) {
    return String(parseFloat(n.toFixed(maxDecimals)));
  }

  /**
   * Price formatting.
   *  Sale: "PKR 4.5 Crore" (1 Crore = 10,000,000), "PKR 85 Lakh" below 1 Crore
   *  Rent: "PKR 85,000/month"
   */
  function formatPrice(l) {
    const p = l.price;
    if (l.status === 'rent') return 'PKR ' + p.toLocaleString('en-US') + '/month';
    if (p >= 10000000) return 'PKR ' + trimNumber(p / 10000000, 2) + ' Crore';
    if (p >= 100000) return 'PKR ' + trimNumber(p / 100000, 2) + ' Lakh';
    return 'PKR ' + p.toLocaleString('en-US');
  }

  /** Area split into number + unit, e.g. { value: '10', unit: 'Marla' } */
  function areaParts(l) {
    const unit = { marla: 'Marla', kanal: 'Kanal', sqft: 'sq ft' }[l.areaUnit] || l.areaUnit;
    return { value: l.areaValue.toLocaleString('en-US'), unit };
  }

  /** "10 Marla" or, with sq ft equivalent, "10 Marla (2,250 sq ft)" */
  function formatArea(l, withSqft) {
    const a = areaParts(l);
    let text = a.value + ' ' + a.unit;
    if (withSqft && l.areaUnit !== 'sqft') {
      const sqft = Math.round(l.areaValue * SQFT_PER_UNIT[l.areaUnit]);
      text += ' (' + sqft.toLocaleString('en-US') + ' sq ft)';
    }
    return text;
  }

  function typeLabel(l) {
    const t = PROPERTY_TYPES.find((x) => x.value === l.type);
    return t ? t.label : l.type;
  }

  /** Unsplash URLs get size/quality params added; other URLs are used as-is. */
  function imgSrc(url, width) {
    if (url.indexOf('images.unsplash.com') === -1 || url.indexOf('?') !== -1) return url;
    return url + '?auto=format&fit=crop&w=' + width + '&q=70';
  }

  /** Alt text: custom (imageAlts) or generated from the listing. */
  function imageAlt(l, i) {
    if (l.imageAlts && l.imageAlts[i]) return l.imageAlts[i];
    const deal = l.status === 'rent' ? 'rent' : 'sale';
    const which = i === 0 ? 'main photo' : 'photo ' + (i + 1);
    return l.title + ' — ' + typeLabel(l).toLowerCase() + ' for ' + deal + ' in ' + l.location + ', Lahore (' + which + ')';
  }

  /** Build a lazy-loaded, responsive <img>. width/height reserve space (no layout shift). */
  function imgTag(url, alt, opts) {
    opts = opts || {};
    const unsplash = url.indexOf('images.unsplash.com') !== -1 && url.indexOf('?') === -1;
    const srcset = unsplash
      ? [480, 800, 1200].map((w) => imgSrc(url, w) + ' ' + w + 'w').join(', ')
      : '';
    return '<img src="' + escapeHtml(imgSrc(url, opts.src || 800)) + '"' +
      (srcset ? ' srcset="' + escapeHtml(srcset) + '" sizes="' + escapeHtml(opts.sizes || '100vw') + '"' : '') +
      ' alt="' + escapeHtml(alt) + '" width="' + (opts.width || 800) + '" height="' + (opts.height || 600) + '"' +
      (opts.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }

  /** If an image fails to load (offline, URL changed) swap in a neutral placeholder. */
  const FALLBACK_IMG = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#ECE8DF"/>' +
    '<path d="M300 330l100-80 100 80v80H300z" fill="none" stroke="#B08D57" stroke-width="8" stroke-linejoin="round"/></svg>'
  );
  function initImageFallback() {
    // 'error' doesn't bubble, so listen in the capture phase.
    document.addEventListener('error', (e) => {
      const img = e.target;
      if (!img || img.tagName !== 'IMG' || img.dataset.fallback) return;
      img.dataset.fallback = '1';
      img.removeAttribute('srcset');
      img.src = FALLBACK_IMG;
    }, true);
  }

  /** Set a <select> only if the option exists (used when restoring from the URL). */
  function setSelectValue(select, value) {
    if (value && Array.from(select.options).some((o) => o.value === value)) select.value = value;
  }

  function setMetaTag(selector, content) {
    const el = $(selector);
    if (el) el.setAttribute('content', content);
  }

  /* =======================================================
     2. FAVORITES (saved in localStorage as a list of ids)
     ======================================================= */
  const FAV_KEY = 'haveli:favorites';
  let memoryFavs = []; // used only if localStorage is blocked (private mode etc.)

  function getFavorites() {
    try {
      const raw = localStorage.getItem(FAV_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return memoryFavs;
    }
  }
  function saveFavorites(ids) {
    memoryFavs = ids;
    try { localStorage.setItem(FAV_KEY, JSON.stringify(ids)); } catch (e) { /* ignore */ }
  }
  function isFavorite(id) { return getFavorites().indexOf(id) !== -1; }
  function toggleFavorite(id) {
    const favs = getFavorites().slice();
    const i = favs.indexOf(id);
    if (i === -1) favs.push(id); else favs.splice(i, 1);
    saveFavorites(favs);
    return i === -1; // true when it is now saved
  }

  const HEART_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">' +
    '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';

  function favButtonHtml(l, withLabel) {
    const saved = isFavorite(l.id);
    return '<button type="button" class="fav-btn' + (withLabel ? ' fav-btn--label' : '') + '" data-fav="' + escapeHtml(l.id) + '"' +
      ' aria-pressed="' + saved + '" aria-label="Save to favorites: ' + escapeHtml(l.title) + '">' + HEART_SVG +
      (withLabel ? '<span class="fav-btn__label">' + (saved ? 'Saved' : 'Save') + '</span>' : '') + '</button>';
  }

  /** Header heart badge */
  function updateFavCount() {
    const n = getFavorites().length;
    $$('[data-fav-count]').forEach((el) => { el.textContent = n; el.hidden = n === 0; });
    $$('[data-saved-link]').forEach((a) => a.setAttribute('aria-label', 'Saved properties (' + n + ')'));
  }

  function initFavorites() {
    updateFavCount();
    // One delegated listener handles every heart button, including ones rendered later.
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-fav]');
      if (!btn) return;
      e.preventDefault();
      const id = btn.dataset.fav;
      const nowSaved = toggleFavorite(id);
      $$('[data-fav]').forEach((b) => {
        if (b.dataset.fav !== id) return;
        b.setAttribute('aria-pressed', String(nowSaved));
        const label = $('.fav-btn__label', b);
        if (label) label.textContent = nowSaved ? 'Saved' : 'Save';
      });
      updateFavCount();
      document.dispatchEvent(new CustomEvent('favorites:changed'));
    });
  }

  /* =======================================================
     3. SITE-WIDE UI
     ======================================================= */

  /** Sticky header gets a soft shadow once the page scrolls. */
  function initHeader() {
    const header = $('.site-header');
    if (!header) return;
    const update = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /** Hamburger menu (below 900px). */
  function initNav() {
    const toggle = $('.nav-toggle');
    const nav = $('#site-nav');
    if (!toggle || !nav) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-open', open);
    }
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
    });
    if (window.matchMedia) {
      const mq = window.matchMedia('(min-width: 900px)');
      const onChange = (ev) => { if (ev.matches) setOpen(false); };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
    }
  }

  /** Smooth scrolling is done in CSS; this moves keyboard focus to the target as well. */
  function initSmoothAnchors() {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute('href') === '#') return;
      const target = document.getElementById(a.getAttribute('href').slice(1));
      if (!target) return;
      e.preventDefault();
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  }

  /** Subtle fade-in when elements with .reveal enter the viewport. */
  let revealObserver = null;
  function observeReveals(root) {
    const els = $$('.reveal:not(.is-visible)', root || document);
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    }
    els.forEach((el) => revealObserver.observe(el));
  }

  /** "Open now / Closed now" badge based on Lahore time (Mon–Sat 9:00–18:00). */
  function initOpenStatus() {
    const els = $$('[data-open-status]');
    if (!els.length) return;
    let open = false;
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Karachi', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
      }).formatToParts(new Date());
      const get = (type) => (parts.find((p) => p.type === type) || {}).value;
      const minutes = Number(get('hour')) * 60 + Number(get('minute'));
      open = get('weekday') !== 'Sun' && minutes >= 9 * 60 && minutes < 18 * 60;
    } catch (e) { return; }
    els.forEach((el) => {
      el.textContent = open ? 'Open now' : 'Closed now';
      el.classList.toggle('is-open', open);
    });
  }

  /* =======================================================
     4. LISTING CARD + SHARED FILTER / SORT LOGIC
     ======================================================= */

  /** One listing card. `reveal` adds the fade-in class. */
  function cardHtml(l, reveal) {
    const href = 'property.html?id=' + encodeURIComponent(l.id);
    const a = areaParts(l);
    const meta = [];
    if (l.beds !== null) meta.push('<li><strong>' + l.beds + '</strong> ' + (l.beds === 1 ? 'Bed' : 'Beds') + '</li>');
    if (l.baths !== null) meta.push('<li><strong>' + l.baths + '</strong> ' + (l.baths === 1 ? 'Bath' : 'Baths') + '</li>');
    meta.push('<li><strong>' + escapeHtml(a.value) + '</strong> ' + escapeHtml(a.unit) + '</li>');

    return '<article class="card' + (reveal ? ' reveal' : '') + '">' +
      '<div class="card__media">' +
        imgTag(l.images[0], imageAlt(l, 0), {
          width: 800, height: 600, src: 800,
          sizes: '(min-width: 980px) 380px, (min-width: 640px) 50vw, 100vw'
        }) +
        '<div class="card__badges">' +
          '<span class="badge">' + (l.status === 'rent' ? 'For rent' : 'For sale') + '</span>' +
          (l.luxury ? '<span class="badge badge--luxury">Luxury</span>' : '') +
        '</div>' +
        favButtonHtml(l, false) +
      '</div>' +
      '<div class="card__body">' +
        '<p class="card__price">' + escapeHtml(formatPrice(l)) + '</p>' +
        '<h3 class="card__title">' + escapeHtml(l.title) + '</h3>' +
        '<p class="card__location">' + escapeHtml(l.address) + '</p>' +
        '<ul class="card__meta">' + meta.join('') + '</ul>' +
        '<a class="card__link" href="' + href + '" aria-label="View details: ' + escapeHtml(l.title) + '">View details</a>' +
      '</div>' +
    '</article>';
  }

  /* ----- Select builders shared by the Home search bar and the Properties filters ----- */
  function populateLocationSelect(select) {
    select.innerHTML = '<option value="">All areas</option>' +
      AREAS.map((a) => '<option value="' + escapeHtml(a) + '">' + escapeHtml(a) + '</option>').join('');
  }
  function populateTypeSelect(select) {
    select.innerHTML = '<option value="">All types</option>' +
      PROPERTY_TYPES.map((t) => '<option value="' + escapeHtml(t.value) + '">' + escapeHtml(t.label) + 's</option>').join('');
  }

  /**
   * Price option values look like "sale:30000000-60000000" or "rent:200000-"
   * (empty max = no limit). The prefix says which kind of listing the range applies to.
   */
  function priceValue(status, range) {
    return status + ':' + range.min + '-' + (range.max === null ? '' : range.max);
  }
  function parsePriceValue(value) {
    const m = /^(sale|rent):(\d+)-(\d*)$/.exec(value || '');
    if (!m) return null;
    return { status: m[1], min: Number(m[2]), max: m[3] === '' ? null : Number(m[3]) };
  }
  /** Show Buy ranges, Rent ranges, or both depending on the Buy/Rent selection. */
  function populatePriceSelect(select, status) {
    const previous = select.value;
    const group = (key, label) =>
      '<optgroup label="' + label + '">' +
      PRICE_RANGES[key].map((r) => '<option value="' + priceValue(key, r) + '">' + escapeHtml(r.label) + '</option>').join('') +
      '</optgroup>';
    select.innerHTML = '<option value="">Any price</option>' +
      (status !== 'rent' ? group('sale', 'Buy') : '') +
      (status !== 'sale' ? group('rent', 'Rent') : '');
    select.value = previous;                      // keep selection if still available…
    if (select.value !== previous) select.value = ''; // …otherwise fall back to "Any price"
  }

  /** Does a listing pass all active filters? */
  function matchesFilters(l, f) {
    if (f.status && l.status !== f.status) return false;
    if (f.location && l.location !== f.location) return false;
    if (f.type && l.type !== f.type) return false;
    if (f.price) {
      if (l.status !== f.price.status) return false;          // a rent range never matches a sale listing
      if (l.price < f.price.min) return false;                // min inclusive
      if (f.price.max !== null && l.price >= f.price.max) return false; // max exclusive
    }
    if (f.beds && (l.beds === null || l.beds < f.beds)) return false;   // plots have no beds
    if (f.luxury && !l.luxury) return false;
    if (f.saved && f.favorites.indexOf(l.id) === -1) return false;
    return true;
  }

  /**
   * Sorting. "newest" = most recent listedDate first.
   * Price sorts keep Buy listings before Rent listings, because a monthly rent
   * and a sale price can't be compared meaningfully.
   */
  function sortListings(list, key) {
    const out = list.slice();
    const newest = (a, b) => b.listedDate.localeCompare(a.listedDate) || a.id.localeCompare(b.id);
    if (key === 'price-asc' || key === 'price-desc') {
      const dir = key === 'price-asc' ? 1 : -1;
      out.sort((a, b) => {
        if (a.status !== b.status) return a.status === 'sale' ? -1 : 1;
        return (a.price - b.price) * dir || newest(a, b);
      });
    } else {
      out.sort(newest);
    }
    return out;
  }

  /* =======================================================
     5. PAGE: HOME
     ======================================================= */
  function initHome() {
    // Featured listings (first 6 with featured: true)
    const featured = $('#featured-grid');
    if (featured) {
      featured.innerHTML = LISTINGS.filter((l) => l.featured).slice(0, 6).map((l) => cardHtml(l, true)).join('');
    }

    // Hero search bar -> properties.html?status=…&location=…&type=…&price=…
    const form = $('#search-form');
    if (!form) return;
    const status = $('#search-status', form);
    const location = $('#search-location', form);
    const type = $('#search-type', form);
    const price = $('#search-price', form);

    populateLocationSelect(location);
    populateTypeSelect(type);
    populatePriceSelect(price, status.value);
    status.addEventListener('change', () => populatePriceSelect(price, status.value));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = new URLSearchParams();
      [['status', status], ['location', location], ['type', type], ['price', price]].forEach(([key, el]) => {
        if (el.value) q.set(key, el.value);
      });
      const qs = q.toString();
      window.location.href = 'properties.html' + (qs ? '?' + qs : '');
    });
  }

  /* =======================================================
     6. PAGE: PROPERTIES (filters, sorting, live count)
     ======================================================= */
  function initProperties() {
    const grid = $('#results-grid');
    if (!grid) return;

    const els = {
      status: $('#f-status'), location: $('#f-location'), type: $('#f-type'),
      price: $('#f-price'), beds: $('#f-beds'), sort: $('#f-sort'),
      luxury: $('#f-luxury'), saved: $('#f-saved')
    };
    const countEl = $('#results-count');
    const hintEl = $('#results-hint');
    const emptyEl = $('#empty-state');
    const badgeEl = $('#filters-badge');
    const panel = $('#filters-panel');
    const toggle = $('#filters-toggle');

    populateLocationSelect(els.location);
    populateTypeSelect(els.type);

    // Restore the state from the URL (so links from Home / header work and filters are shareable)
    const params = new URLSearchParams(window.location.search);
    setSelectValue(els.status, params.get('status'));
    populatePriceSelect(els.price, els.status.value);
    setSelectValue(els.location, params.get('location'));
    setSelectValue(els.type, params.get('type'));
    setSelectValue(els.price, params.get('price'));
    setSelectValue(els.beds, params.get('beds'));
    setSelectValue(els.sort, params.get('sort'));
    els.luxury.checked = params.get('luxury') === '1';
    els.saved.checked = params.get('saved') === '1';

    function readFilters() {
      return {
        status: els.status.value,
        location: els.location.value,
        type: els.type.value,
        price: parsePriceValue(els.price.value),
        beds: Number(els.beds.value) || 0,
        luxury: els.luxury.checked,
        saved: els.saved.checked,
        favorites: getFavorites()
      };
    }

    function activeFilterCount() {
      return [els.status.value, els.location.value, els.type.value, els.price.value, els.beds.value]
        .filter(Boolean).length + (els.luxury.checked ? 1 : 0) + (els.saved.checked ? 1 : 0);
    }

    function syncUrl() {
      const q = new URLSearchParams();
      if (els.status.value) q.set('status', els.status.value);
      if (els.location.value) q.set('location', els.location.value);
      if (els.type.value) q.set('type', els.type.value);
      if (els.price.value) q.set('price', els.price.value);
      if (els.beds.value) q.set('beds', els.beds.value);
      if (els.sort.value && els.sort.value !== 'newest') q.set('sort', els.sort.value);
      if (els.luxury.checked) q.set('luxury', '1');
      if (els.saved.checked) q.set('saved', '1');
      const qs = q.toString();
      try {
        window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
      } catch (e) { /* some browsers restrict this on file:// — safe to ignore */ }
    }

    function render(animate) {
      const f = readFilters();
      const results = sortListings(LISTINGS.filter((l) => matchesFilters(l, f)), els.sort.value);
      const total = LISTINGS.length;

      // Live results count (announced politely to screen readers)
      countEl.textContent = results.length === total
        ? 'Showing all ' + total + ' properties'
        : 'Showing ' + results.length + ' of ' + total + ' ' + (total === 1 ? 'property' : 'properties');

      grid.innerHTML = results.map((l) => cardHtml(l, animate)).join('');
      grid.hidden = results.length === 0;
      emptyEl.hidden = results.length !== 0;

      // Explain price sorting when Buy and Rent are mixed
      const mixed = results.some((l) => l.status === 'sale') && results.some((l) => l.status === 'rent');
      hintEl.hidden = !(mixed && els.sort.value.indexOf('price') === 0);

      const n = activeFilterCount();
      badgeEl.textContent = n;
      badgeEl.hidden = n === 0;

      syncUrl();
      observeReveals(grid);
    }

    function reset() {
      els.status.value = '';
      populatePriceSelect(els.price, '');
      els.location.value = '';
      els.type.value = '';
      els.price.value = '';
      els.beds.value = '';
      els.sort.value = 'newest';
      els.luxury.checked = false;
      els.saved.checked = false;
      render(false);
    }

    // Changing Buy/Rent changes which price ranges are offered
    els.status.addEventListener('change', () => populatePriceSelect(els.price, els.status.value));
    $('#filters').addEventListener('change', () => render(false));
    $('#filters').addEventListener('submit', (e) => e.preventDefault());
    $('#reset-filters').addEventListener('click', reset);
    $('#empty-reset').addEventListener('click', reset);
    document.addEventListener('favorites:changed', () => { if (els.saved.checked) render(false); });

    // Mobile: collapsible filter panel
    toggle.addEventListener('click', () => {
      const open = panel.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    render(true);
  }

  /* =======================================================
     7. PAGE: PROPERTY DETAILS
     Loads one listing from LISTINGS using ?id=<listing id>.
     ======================================================= */

  /** Inquiry form markup for the sidebar (same pattern as the Contact page form). */
  function inquiryFormHtml(l) {
    const field = (id, label, control, error) =>
      '<div class="field"><label class="field__label" for="' + id + '">' + label + '</label>' + control +
      '<p class="field-error" id="' + id + '-error" hidden></p></div>';

    return '<div class="form-wrap">' +
      '<form class="form" data-form novalidate data-endpoint="">' +
        // data-endpoint: put your Formspree (or other) URL here — see README
        '<input type="hidden" name="property" value="' + escapeHtml(l.ref + ' — ' + l.title) + '">' +
        field('inq-name', 'Full name',
          '<input id="inq-name" name="name" type="text" autocomplete="name" required data-label="name" aria-describedby="inq-name-error">') +
        field('inq-email', 'Email',
          '<input id="inq-email" name="email" type="email" autocomplete="email" required data-label="email address" aria-describedby="inq-email-error">') +
        field('inq-phone', 'Phone <span class="optional">(optional)</span>',
          '<input id="inq-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" data-type="phone" placeholder="0300 1234567" aria-describedby="inq-phone-error">') +
        field('inq-message', 'Message',
          '<textarea id="inq-message" name="message" rows="4" required minlength="10" data-label="message" aria-describedby="inq-message-error">' +
          'Hello, I’m interested in “' + escapeHtml(l.title) + '” (' + escapeHtml(l.ref) + '). Please contact me with more details and available viewing times.</textarea>') +
        '<div class="hp" aria-hidden="true"><label>Leave this field empty<input type="text" name="_gotcha" tabindex="-1" autocomplete="off"></label></div>' +
        '<p class="form-alert" role="alert" hidden></p>' +
        '<button class="btn btn--primary btn--block" type="submit">Send enquiry</button>' +
      '</form>' +
      '<div class="form-success" role="status" tabindex="-1" hidden>' +
        '<h3>Thank you — enquiry received</h3>' +
        '<p>A member of our team will contact you within one working day (Mon–Sat, 9:00 AM–6:00 PM).</p>' +
        '<button type="button" class="btn btn--ghost" data-form-reset>Send another message</button>' +
      '</div>' +
    '</div>';
  }

  function detailHtml(l) {
    const deal = l.status === 'rent' ? 'For rent' : 'For sale';
    const total = l.images.length;

    // Key facts (skip the ones that don't apply, e.g. beds for plots)
    const facts = [['Type', typeLabel(l)], ['Status', deal]];
    if (l.beds !== null) facts.push(['Bedrooms', l.beds]);
    if (l.baths !== null) facts.push(['Bathrooms', l.baths]);
    facts.push(['Area', formatArea(l, true)]);
    if (l.yearBuilt) facts.push(['Year built', l.yearBuilt]);
    if (l.parking) facts.push(['Parking', l.parking + (l.parking === 1 ? ' car' : ' cars')]);
    facts.push(['Reference', l.ref]);

    const thumbs = total > 1
      ? '<ul class="gallery__thumbs">' + l.images.map((url, i) =>
          '<li><button type="button" class="gallery__thumb' + (i === 0 ? ' is-active' : '') + '" data-index="' + i + '"' +
          ' aria-label="Show photo ' + (i + 1) + ' of ' + total + '" aria-current="' + (i === 0) + '">' +
          imgTag(url, '', { src: 480, width: 240, height: 180, sizes: '120px' }) + // decorative: the button has its own label
          '</button></li>').join('') + '</ul>'
      : '';

    const nav = total > 1
      ? '<button type="button" class="gallery__nav gallery__nav--prev" aria-label="Previous photo"><span aria-hidden="true">‹</span></button>' +
        '<button type="button" class="gallery__nav gallery__nav--next" aria-label="Next photo"><span aria-hidden="true">›</span></button>' +
        '<p class="gallery__count" id="gallery-count" aria-live="polite">1 / ' + total + '</p>'
      : '';

    return '' +
      '<nav class="breadcrumb" aria-label="Breadcrumb"><ol>' +
        '<li><a href="index.html">Home</a></li>' +
        '<li><a href="properties.html">Properties</a></li>' +
        '<li aria-current="page">' + escapeHtml(l.title) + '</li>' +
      '</ol></nav>' +
      '<div class="detail">' +
        '<div class="detail__main">' +
          '<div class="gallery" aria-label="Photo gallery">' +
            '<div class="gallery__stage" id="gallery-stage">' +
              '<img id="gallery-main" src="' + escapeHtml(imgSrc(l.images[0], 1200)) + '" alt="' + escapeHtml(imageAlt(l, 0)) + '" width="1200" height="800" fetchpriority="high">' +
              nav +
            '</div>' + thumbs +
          '</div>' +
          '<header class="detail__head">' +
            '<div class="card__badges card__badges--static">' +
              '<span class="badge">' + deal + '</span>' + (l.luxury ? '<span class="badge badge--luxury">Luxury</span>' : '') +
            '</div>' +
            '<h1>' + escapeHtml(l.title) + '</h1>' +
            '<p class="detail__address">' + escapeHtml(l.address) + '</p>' +
            '<div class="detail__row"><p class="detail__price">' + escapeHtml(formatPrice(l)) + '</p>' + favButtonHtml(l, true) + '</div>' +
          '</header>' +
          '<section aria-labelledby="facts-title">' +
            '<h2 id="facts-title">Key facts</h2>' +
            '<dl class="facts">' + facts.map((f) => '<div><dt>' + escapeHtml(f[0]) + '</dt><dd>' + escapeHtml(f[1]) + '</dd></div>').join('') + '</dl>' +
          '</section>' +
          '<section aria-labelledby="about-title" class="prose">' +
            '<h2 id="about-title">About this property</h2>' +
            l.description.map((p) => '<p>' + escapeHtml(p) + '</p>').join('') +
          '</section>' +
          '<section aria-labelledby="amen-title">' +
            '<h2 id="amen-title">Amenities</h2>' +
            '<ul class="amenities">' + l.amenities.map((a) => '<li>' + escapeHtml(a) + '</li>').join('') + '</ul>' +
          '</section>' +
          '<section aria-labelledby="map-title">' +
            '<h2 id="map-title">Location</h2>' +
            '<div class="map-embed"><iframe title="Map showing ' + escapeHtml(l.address) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" ' +
              'src="' + escapeHtml('https://www.google.com/maps?q=' + encodeURIComponent(l.mapQuery) + '&output=embed') + '"></iframe></div>' +
            '<p class="note">Map shows the approximate area. The exact address is shared when you book a viewing.</p>' +
          '</section>' +
        '</div>' +
        '<aside class="detail__aside" aria-labelledby="inq-title">' +
          '<div class="inquiry">' +
            '<h2 id="inq-title">Enquire about this property</h2>' +
            '<p>Ask a question or request a viewing. Prefer to talk? Call <a href="tel:+923001234567">+92 300 1234567</a>.</p>' +
            inquiryFormHtml(l) +
          '</div>' +
        '</aside>' +
      '</div>' +
      '<section class="similar" aria-labelledby="similar-title">' +
        '<h2 id="similar-title">You may also like</h2>' +
        '<div class="cards" id="similar-grid"></div>' +
      '</section>';
  }

  function initGallery(l) {
    const main = $('#gallery-main');
    const stage = $('#gallery-stage');
    if (!main || l.images.length < 2) return;
    const count = $('#gallery-count');
    const thumbs = $$('.gallery__thumb');
    let index = 0;

    function show(i) {
      index = (i + l.images.length) % l.images.length;
      delete main.dataset.fallback;          // allow the new image to try loading normally
      main.removeAttribute('srcset');
      main.src = imgSrc(l.images[index], 1200);
      main.alt = imageAlt(l, index);
      count.textContent = (index + 1) + ' / ' + l.images.length;
      thumbs.forEach((t, n) => {
        t.classList.toggle('is-active', n === index);
        t.setAttribute('aria-current', String(n === index));
      });
    }

    $('.gallery__nav--prev').addEventListener('click', () => show(index - 1));
    $('.gallery__nav--next').addEventListener('click', () => show(index + 1));
    thumbs.forEach((t) => t.addEventListener('click', () => show(Number(t.dataset.index))));
    $('.gallery').addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });

    // Swipe on touch screens
    let startX = null;
    stage.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  /** Up to 3 other listings, closest matches first (same area, same type, same Buy/Rent). */
  function similarListings(l) {
    return LISTINGS
      .filter((x) => x.id !== l.id)
      .map((x) => ({ x, score: (x.location === l.location ? 2 : 0) + (x.type === l.type ? 1 : 0) + (x.status === l.status ? 1 : 0) }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score || b.x.listedDate.localeCompare(a.x.listedDate))
      .slice(0, 3)
      .map((r) => r.x);
  }

  function initProperty() {
    const root = $('#property-root');
    if (!root) return;

    const id = new URLSearchParams(window.location.search).get('id');
    const l = id ? LISTINGS.find((x) => x.id === id) : null;

    // Unknown or missing id -> friendly message
    if (!l) {
      document.title = 'Property not found | Haveli & Co. Realty';
      setMetaTag('meta[name="description"]', 'This property could not be found. Browse all current listings from Haveli & Co. Realty.');
      root.innerHTML = '<div class="empty-state"><h1>We couldn’t find that property</h1>' +
        '<p>It may have been sold or let, or the link may be incorrect.</p>' +
        '<a class="btn btn--primary" href="properties.html">Browse all properties</a></div>';
      return;
    }

    // Per-listing title + meta tags (helps sharing; search engines that run JS also read them)
    const deal = l.status === 'rent' ? 'for rent' : 'for sale';
    const title = l.title + ' — ' + typeLabel(l) + ' ' + deal + ' in ' + l.location + ', Lahore | Haveli & Co. Realty';
    const desc = typeLabel(l) + ' ' + deal + ' in ' + l.address + '. ' + formatPrice(l) + ', ' + formatArea(l, true) +
      (l.beds !== null ? ', ' + l.beds + ' bedrooms, ' + l.baths + ' bathrooms' : '') + '. Enquire with Haveli & Co. Realty.';
    document.title = title;
    setMetaTag('meta[name="description"]', desc);
    setMetaTag('meta[property="og:title"]', title);
    setMetaTag('meta[property="og:description"]', desc);
    setMetaTag('meta[property="og:image"]', imgSrc(l.images[0], 1200));
    setMetaTag('meta[property="og:url"]', window.location.href);

    root.innerHTML = detailHtml(l);
    initGallery(l);

    const similar = similarListings(l);
    const similarSection = $('.similar', root);
    if (similar.length) $('#similar-grid', root).innerHTML = similar.map((x) => cardHtml(x, true)).join('');
    else similarSection.hidden = true;
  }

  /* =======================================================
     8. FORMS — inline validation + success state
     -------------------------------------------------------
     Forms are front-end only. To receive submissions, add the
     endpoint of a form service to the <form> tag, e.g. Formspree:

         <form data-form novalidate data-endpoint="https://formspree.io/f/YOUR_FORM_ID">

     When data-endpoint is set, the form data is POSTed there with fetch().
     When it is empty, a successful submit is only simulated.
     To use your own backend, point data-endpoint at your API URL
     (it receives multipart form data: name, email, phone, message, …).
     ======================================================= */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /** Returns an error message, or '' when the field is valid. */
  function validateField(field) {
    const value = field.value.trim();
    const label = field.dataset.label || field.name;

    if (field.required && !value) {
      return field.dataset.requiredMsg || 'Please enter your ' + label + '.';
    }
    if (!value) return ''; // optional and empty -> fine

    if (field.type === 'email' && !EMAIL_RE.test(value)) {
      return 'Please enter a valid email address, for example name@example.com.';
    }
    if (field.dataset.type === 'phone') {
      const digits = value.replace(/[\s\-().]/g, '');
      if (!/^(\+|00)?\d{10,14}$/.test(digits)) {
        return 'Please enter a valid phone number, for example 0300 1234567 or +92 300 1234567.';
      }
    }
    const min = Number(field.getAttribute('minlength')) || 0;
    if (min && value.length < min) {
      return 'Please write at least ' + min + ' characters (' + value.length + ' so far).';
    }
    return '';
  }

  function setError(field, message) {
    const err = document.getElementById(field.id + '-error');
    if (err) { err.textContent = message; err.hidden = !message; }
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    const wrap = field.closest('.field');
    if (wrap) wrap.classList.toggle('has-error', Boolean(message));
  }

  function initForms() {
    $$('form[data-form]').forEach((form) => {
      if (form.dataset.ready) return; // already wired
      form.dataset.ready = 'true';

      const wrap = form.closest('.form-wrap') || form.parentElement;
      const success = $('.form-success', wrap);
      const alertEl = $('.form-alert', form);
      const submitBtn = $('[type="submit"]', form);
      const controls = () => $$('input:not([type="hidden"]):not([name="_gotcha"]), select, textarea', form);

      // Validate a field when the user leaves it (only if it has content, or after a first submit attempt)
      form.addEventListener('focusout', (e) => {
        const f = e.target;
        if (!controls().includes(f)) return;
        if (f.value.trim() || form.dataset.attempted) setError(f, validateField(f));
      });
      // Clear the message as soon as the user fixes the problem
      form.addEventListener('input', (e) => {
        const f = e.target;
        if (controls().includes(f) && f.getAttribute('aria-invalid') === 'true') setError(f, validateField(f));
      });

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        form.dataset.attempted = 'true';
        if (alertEl) alertEl.hidden = true;

        let firstInvalid = null;
        controls().forEach((f) => {
          const message = validateField(f);
          setError(f, message);
          if (message && !firstInvalid) firstInvalid = f;
        });
        if (firstInvalid) { firstInvalid.focus(); return; }

        // Spam trap: real people never fill the hidden field. Pretend success, send nothing.
        const trap = $('[name="_gotcha"]', form);
        if (trap && trap.value) { showSuccess(); return; }

        const label = submitBtn ? submitBtn.textContent : '';
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending…'; }
        form.setAttribute('aria-busy', 'true');

        try {
          const endpoint = form.dataset.endpoint;
          if (endpoint) {
            const res = await fetch(endpoint, {
              method: 'POST',
              body: new FormData(form),
              headers: { Accept: 'application/json' }
            });
            if (!res.ok) throw new Error('Request failed with status ' + res.status);
          } else {
            await new Promise((resolve) => setTimeout(resolve, 500)); // demo only — nothing is sent
          }
          showSuccess();
        } catch (err) {
          if (alertEl) {
            alertEl.textContent = 'Sorry, we couldn’t send your message just now. Please try again, or call us on +92 300 1234567.';
            alertEl.hidden = false;
          }
        } finally {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = label; }
          form.removeAttribute('aria-busy');
        }
      });

      function showSuccess() {
        form.reset();
        controls().forEach((f) => setError(f, ''));
        delete form.dataset.attempted;
        if (!success) return;
        form.hidden = true;
        success.hidden = false;
        success.focus();
      }

      const again = success && $('[data-form-reset]', success);
      if (again) {
        again.addEventListener('click', () => {
          success.hidden = true;
          form.hidden = false;
          const first = controls()[0];
          if (first) first.focus();
        });
      }
    });
  }

  /* =======================================================
     9. BOOT
     ======================================================= */
  function boot() {
    initImageFallback();
    initFavorites();
    initHeader();
    initNav();
    initSmoothAnchors();
    initOpenStatus();
    initHome();
    initProperties();
    initProperty();   // must run before initForms (it renders the inquiry form)
    initForms();
    $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
    observeReveals();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

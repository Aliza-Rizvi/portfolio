/* SOOMI — Product detail page */
(function () {
  'use strict';
  const S = window.SOOMI;
  const $ = (sel) => document.querySelector(sel);

  const id = new URLSearchParams(location.search).get('id');
  const p = S.byId(id) || S.products[0];
  S.currentProduct = p; // read by product3d.js
  if (!S.byId(id)) history.replaceState(null, '', `product.html?id=${p.id}`);

  const state = { shade: p.shades ? p.shades[0] : null, size: p.sizes ? p.sizes[0] : null, qty: 1 };

  /* 3D viewer hooks — product3d.js replaces these once Three.js has loaded.
     If the module fails (offline, blocked CDN) the photo is shown instead. */
  S.viewer = S.viewer || { setColor() {} };
  S.viewerFallback = () => {
    const tabs = $('.viewer__tabs'); if (tabs) tabs.hidden = true;
    const hint = $('[data-viewer-hint]'); if (hint) hint.hidden = true;
    $('[data-viewer-photo]').classList.add('is-active');
    $('[data-viewer-3d]').classList.remove('is-active');
  };
  setTimeout(() => { if (!$('[data-viewer-3d] canvas') && $('[data-viewer-3d]').classList.contains('is-active')) S.viewerFallback(); }, 8000);
  const price = () => (state.size ? state.size.price : p.price);

  /* ---- Meta ---- */
  document.title = `${p.name} — ${S.config.brand}`;
  $('meta[name="description"]').setAttribute('content', `${p.name}: ${p.short} ${p.desc}`.slice(0, 160));
  $('meta[property="og:title"]').setAttribute('content', `${p.name} — ${S.config.brand}`);

  /* ---- Fill content ---- */
  $('[data-crumb-cat]').innerHTML = `<a href="shop.html?cat=${p.category}">${S.cap(p.category)}</a>`;
  $('[data-crumb-name]').textContent = p.name;
  $('[data-pd-cat]').textContent = S.cap(p.category);
  $('[data-pd-name]').textContent = p.name;
  $('[data-pd-stars]').textContent = S.stars(p.rating);
  $('[data-pd-rating]').textContent = p.rating;
  $('[data-pd-reviews]').textContent = `${p.reviews} reviews`;
  $('[data-pd-price]').textContent = S.fmt(price());
  $('[data-pd-desc]').textContent = p.desc;
  $('[data-pd-ingredients]').textContent = p.ingredients;
  $('[data-pd-howto]').textContent = p.howTo;
  $('[data-pd-ship]').textContent = `Free shipping over ${S.fmt(S.config.freeShippingOver)}`;
  const img = $('[data-pd-img]');
  img.src = p.img;
  img.alt = `${p.name} — ${p.short}`;
  $('[data-pd-rating-big]').textContent = p.rating.toFixed(1);
  $('[data-pd-stars-big]').textContent = S.stars(p.rating);
  $('[data-pd-reviews-count]').textContent = `Based on ${p.reviews} verified reviews`;

  /* ---- Shades ---- */
  if (p.shades) {
    const wrap = $('[data-shades]');
    wrap.hidden = false;
    $('[data-shade-name]').textContent = state.shade.name;
    $('[data-swatches]').innerHTML = p.shades.map((s, i) =>
      `<button type="button" class="swatch${i === 0 ? ' is-active' : ''}" style="background:${s.hex}" data-shade-idx="${i}" aria-label="${S.esc(s.name)}" aria-pressed="${i === 0}"></button>`).join('');
    wrap.addEventListener('click', (e) => {
      const b = e.target.closest('[data-shade-idx]');
      if (!b) return;
      state.shade = p.shades[+b.dataset.shadeIdx];
      wrap.querySelectorAll('.swatch').forEach((x) => { x.classList.remove('is-active'); x.setAttribute('aria-pressed', 'false'); });
      b.classList.add('is-active'); b.setAttribute('aria-pressed', 'true');
      $('[data-shade-name]').textContent = state.shade.name;
      S.viewer.setColor(state.shade.hex); // recolour the 3D model
    });
  } else {
    $('[data-viewer-hint]').textContent = 'Drag to rotate';
  }

  /* ---- Sizes ---- */
  if (p.sizes) {
    const wrap = $('[data-sizes]');
    wrap.hidden = false;
    $('[data-size-list]').innerHTML = p.sizes.map((s, i) =>
      `<button type="button" class="size${i === 0 ? ' is-active' : ''}" data-size-idx="${i}" aria-pressed="${i === 0}">${S.esc(s.name)}</button>`).join('');
    wrap.addEventListener('click', (e) => {
      const b = e.target.closest('[data-size-idx]');
      if (!b) return;
      state.size = p.sizes[+b.dataset.sizeIdx];
      wrap.querySelectorAll('.size').forEach((x) => { x.classList.remove('is-active'); x.setAttribute('aria-pressed', 'false'); });
      b.classList.add('is-active'); b.setAttribute('aria-pressed', 'true');
      $('[data-pd-price]').textContent = S.fmt(price());
    });
  }

  /* ---- Quantity ---- */
  const qtyInput = $('[data-pd-qty-input]');
  const setQty = (n) => { state.qty = Math.min(10, Math.max(1, n || 1)); qtyInput.value = state.qty; };
  document.querySelectorAll('[data-pd-qty]').forEach((b) => b.addEventListener('click', () => setQty(state.qty + +b.dataset.pdQty)));
  qtyInput.addEventListener('change', () => setQty(parseInt(qtyInput.value, 10)));

  /* ---- Add to bag / wishlist ---- */
  $('[data-pd-add]').addEventListener('click', () => {
    S.addToCart(p.id, { shade: state.shade && state.shade.name, size: state.size && state.size.name, qty: state.qty });
    S.openCart();
  });
  const wishBtn = $('[data-pd-wish]');
  const syncWish = () => { const on = S.wishlist.includes(p.id); wishBtn.classList.toggle('is-active', on); wishBtn.setAttribute('aria-pressed', String(on)); };
  wishBtn.addEventListener('click', () => { S.toggleWish(p.id); syncWish(); });
  syncWish();

  /* ---- Viewer tabs (3D / photo) ---- */
  document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('[data-view]').forEach((x) => { x.classList.remove('is-active'); x.setAttribute('aria-pressed', 'false'); });
    b.classList.add('is-active'); b.setAttribute('aria-pressed', 'true');
    const is3d = b.dataset.view === '3d';
    $('[data-viewer-3d]').classList.toggle('is-active', is3d);
    $('[data-viewer-photo]').classList.toggle('is-active', !is3d);
    $('[data-viewer-hint]').hidden = !is3d;
  }));

  /* ---- Reviews ---- */
  $('[data-reviews]').innerHTML = S.sampleReviews.map((r) => `
    <article class="review" data-reveal>
      <div class="review__head"><strong>${S.esc(r.name)}</strong><span>${S.esc(r.date)}</span></div>
      <div class="stars" aria-label="${r.rating} out of 5 stars">${S.stars(r.rating)}</div>
      <p>${S.esc(r.text)}</p>
    </article>`).join('');

  /* ---- Related: same category first, then bestsellers ---- */
  const related = S.products.filter((x) => x.id !== p.id).sort((a, b) => (b.category === p.category) - (a.category === p.category) || b.rating - a.rating).slice(0, 4);
  $('[data-related]').innerHTML = related.map(S.card).join('');

  S.reveal();
})();

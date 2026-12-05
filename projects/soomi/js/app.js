/* =====================================================================
   SOOMI — Shared application logic (loaded on every page)
   ---------------------------------------------------------------------
   - Header / footer / mobile nav injection
   - Cart (localStorage), wishlist (localStorage), toasts
   - Cart drawer, quick-view modal
   - Product card renderer
   - Scroll reveals (GSAP), page transitions, accordions
   - Form helpers (validation + success states)
   ===================================================================== */

(function () {
  'use strict';

  const S = window.SOOMI;
  const cfg = S.config;
  const page = document.body.dataset.page || '';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) document.documentElement.classList.add('reduced-motion');
  document.documentElement.classList.remove('no-js');

  /* ---------- Utilities ---------- */
  S.fmt = (n) => cfg.currencyPrefix + Math.round(n).toLocaleString(cfg.locale);
  S.byId = (id) => S.products.find((p) => p.id === id);
  S.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  S.stars = (r) => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));
  S.cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  S.reduced = reduced;

  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };

  /* ---------- Icons (inline SVG strings) ---------- */
  const icon = {
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l1 13H5L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>'
  };
  S.icon = icon;

  /* ---------- Header & footer ---------- */
  const links = [
    { href: 'index.html', label: 'Home', key: 'home' },
    { href: 'shop.html', label: 'Shop', key: 'shop' },
    { href: 'about.html', label: 'Story', key: 'about' },
    { href: 'contact.html', label: 'Contact', key: 'contact' }
  ];
  const navHtml = (cls) => links.map((l) => `<a href="${l.href}" class="${cls}${page === l.key ? ' is-active' : ''}"${page === l.key ? ' aria-current="page"' : ''}>${l.label}</a>`).join('');

  const header = document.createElement('header');
  header.className = 'header';
  header.innerHTML = `
    <div class="container">
      <button class="icon-btn burger" aria-label="Open menu" aria-expanded="false" aria-controls="mobileNav"><span></span><span></span><span></span></button>
      <a href="index.html" class="logo" aria-label="${S.esc(cfg.brand)} home">${S.esc(cfg.brand)}<span>.</span></a>
      <nav class="nav" aria-label="Primary">${navHtml('')}</nav>
      <div class="header-actions">
        <a href="shop.html?wishlist=1" class="icon-btn" aria-label="Wishlist">${icon.heart}<span class="badge" data-wish-count>0</span></a>
        <button class="icon-btn" aria-label="Open cart" data-cart-open>${icon.bag}<span class="badge" data-cart-count>0</span></button>
      </div>
    </div>`;
  const mobileNav = document.createElement('nav');
  mobileNav.className = 'mobile-nav';
  mobileNav.id = 'mobileNav';
  mobileNav.setAttribute('aria-label', 'Mobile');
  mobileNav.innerHTML = navHtml('') + `<a href="shop.html?wishlist=1">Wishlist</a><p class="mobile-meta">${S.esc(cfg.tagline)}<br>${S.esc(cfg.instagram)}</p>`;
  document.body.prepend(mobileNav);
  document.body.prepend(header);

  const footer = document.createElement('footer');
  footer.className = 'footer';
  footer.innerHTML = `
    <div class="container">
      <div class="footer__grid">
        <div>
          <a href="index.html" class="logo">${S.esc(cfg.brand)}<span>.</span></a>
          <p>${S.esc(cfg.tagline)} 100% vegan, cruelty-free Korean beauty formulated in Seoul and made for every skin.</p>
        </div>
        <div><h4>Shop</h4><ul>
          <li><a href="shop.html?cat=makeup">Makeup</a></li>
          <li><a href="shop.html?cat=skincare">Skincare</a></li>
          <li><a href="shop.html?cat=fragrance">Fragrance</a></li>
          <li><a href="shop.html?cat=body">Body</a></li></ul></div>
        <div><h4>House</h4><ul>
          <li><a href="about.html">Our story</a></li>
          <li><a href="about.html#ingredients">Ingredients</a></li>
          <li><a href="about.html#sustainability">Sustainability</a></li>
          <li><a href="contact.html#faq">FAQ</a></li></ul></div>
        <div><h4>Contact</h4><ul>
          <li><a href="mailto:${S.esc(cfg.email)}">${S.esc(cfg.email)}</a></li>
          <li><a href="tel:${cfg.phone.replace(/\s/g, '')}">${S.esc(cfg.phone)}</a></li>
          <li>${S.esc(cfg.address)}</li>
          <li><a href="contact.html">Write to us</a></li></ul></div>
      </div>
      <div class="footer__bottom">
        <span>© ${new Date().getFullYear()} ${S.esc(cfg.brand)}. All rights reserved.</span>
        <span>Vegan · Cruelty-free · Dermatologist tested</span>
      </div>
    </div>`;
  document.body.append(footer);

  /* Sticky header shrink */
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  const burger = header.querySelector('.burger');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileNav.classList.toggle('is-open', open);
    document.body.classList.toggle('no-scroll', open);
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  mobileNav.addEventListener('click', (e) => { if (e.target.tagName === 'A') setMenu(false); });

  /* ---------- Cart & wishlist state ---------- */
  S.cart = store.get('soomi_cart', []);
  S.wishlist = store.get('soomi_wishlist', []);
  const listeners = [];
  S.onCartChange = (fn) => listeners.push(fn);
  const emit = () => { store.set('soomi_cart', S.cart); store.set('soomi_wishlist', S.wishlist); updateBadges(); listeners.forEach((fn) => fn()); };

  S.cartCount = () => S.cart.reduce((n, i) => n + i.qty, 0);
  S.cartSubtotal = () => S.cart.reduce((n, i) => n + i.price * i.qty, 0);
  S.cartShipping = () => (S.cart.length === 0 || S.cartSubtotal() >= cfg.freeShippingOver ? 0 : cfg.shippingFee);

  S.addToCart = (id, opts = {}) => {
    const p = S.byId(id);
    if (!p) return;
    const shade = opts.shade || (p.shades ? p.shades[0].name : '');
    const size = opts.size || (p.sizes ? p.sizes[0].name : '');
    const price = p.sizes ? (p.sizes.find((s) => s.name === size) || p.sizes[0]).price : p.price;
    const qty = Math.max(1, parseInt(opts.qty, 10) || 1);
    const key = `${id}|${shade}|${size}`;
    const existing = S.cart.find((i) => i.key === key);
    if (existing) existing.qty += qty;
    else S.cart.push({ key, id, shade, size, price, qty });
    emit();
    S.toast(`${p.name} added to bag`);
  };
  S.updateQty = (key, qty) => {
    const item = S.cart.find((i) => i.key === key);
    if (!item) return;
    item.qty = Math.max(0, qty);
    if (item.qty === 0) S.cart = S.cart.filter((i) => i.key !== key);
    emit();
  };
  S.removeFromCart = (key) => { S.cart = S.cart.filter((i) => i.key !== key); emit(); };
  S.clearCart = () => { S.cart = []; emit(); };
  S.toggleWish = (id) => {
    const p = S.byId(id);
    const has = S.wishlist.includes(id);
    S.wishlist = has ? S.wishlist.filter((x) => x !== id) : [...S.wishlist, id];
    emit();
    S.toast(has ? 'Removed from wishlist' : `${p ? p.name : 'Item'} saved to wishlist`);
    document.querySelectorAll(`[data-wish="${id}"]`).forEach((b) => {
      b.classList.toggle('is-active', !has);
      b.setAttribute('aria-pressed', String(!has));
    });
  };

  function updateBadges() {
    const c = S.cartCount();
    document.querySelectorAll('[data-cart-count]').forEach((b) => { b.textContent = c; b.classList.toggle('is-visible', c > 0); });
    const w = S.wishlist.length;
    document.querySelectorAll('[data-wish-count]').forEach((b) => { b.textContent = w; b.classList.toggle('is-visible', w > 0); });
  }

  /* ---------- Toasts ---------- */
  const toasts = document.createElement('div');
  toasts.className = 'toasts';
  toasts.setAttribute('aria-live', 'polite');
  document.body.append(toasts);
  S.toast = (msg) => {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    toasts.append(t);
    requestAnimationFrame(() => t.classList.add('is-visible'));
    setTimeout(() => { t.classList.remove('is-visible'); setTimeout(() => t.remove(), 400); }, 2400);
  };

  /* ---------- Product card ---------- */
  S.card = (p) => {
    const wished = S.wishlist.includes(p.id);
    return `
      <article class="card" data-reveal>
        <div class="card__media">
          ${p.badge ? `<span class="card__badge">${S.esc(p.badge)}</span>` : ''}
          <button class="card__wish${wished ? ' is-active' : ''}" data-wish="${p.id}" aria-label="Save ${S.esc(p.name)} to wishlist" aria-pressed="${wished}">${icon.heart}</button>
          <a href="product.html?id=${p.id}" aria-label="View ${S.esc(p.name)}"><img src="${p.img}" alt="${S.esc(p.name)} — ${S.esc(p.short)}" loading="lazy" width="800" height="1000"></a>
          <div class="card__actions">
            <button class="btn btn--light btn--sm" data-quick="${p.id}">Quick view</button>
            <button class="btn btn--sm" data-add="${p.id}">Add to bag</button>
          </div>
        </div>
        <div class="card__body">
          <div class="card__cat">${S.cap(p.category)}</div>
          <h3 class="card__title"><a href="product.html?id=${p.id}">${S.esc(p.name)}</a></h3>
          <div class="card__meta">
            <span class="price">${S.fmt(p.price)}</span>
            <span class="card__rating"><span>★</span> ${p.rating} (${p.reviews})</span>
          </div>
        </div>
      </article>`;
  };

  /* ---------- Cart drawer ---------- */
  const backdrop = document.createElement('div');
  backdrop.className = 'drawer-backdrop';
  const drawer = document.createElement('aside');
  drawer.className = 'drawer';
  drawer.setAttribute('aria-label', 'Shopping bag');
  drawer.setAttribute('aria-hidden', 'true');
  drawer.innerHTML = `
    <div class="drawer__head"><h3>Your bag</h3><button class="icon-btn" aria-label="Close bag" data-cart-close>${icon.close}</button></div>
    <div class="drawer__body" data-cart-items></div>
    <div class="drawer__foot" data-cart-foot></div>`;
  document.body.append(backdrop, drawer);

  const renderDrawer = () => {
    const body = drawer.querySelector('[data-cart-items]');
    const foot = drawer.querySelector('[data-cart-foot]');
    if (S.cart.length === 0) {
      body.innerHTML = `<div class="cart-empty"><p>Your bag is empty.</p><a href="shop.html" class="btn btn--ghost btn--sm">Discover the collection</a></div>`;
      foot.innerHTML = '';
      return;
    }
    body.innerHTML = S.cart.map((i) => {
      const p = S.byId(i.id);
      const variant = [i.shade, i.size].filter(Boolean).join(' · ');
      return `
        <div class="cart-item">
          <img src="${p.img}" alt="${S.esc(p.name)}" width="72" height="90">
          <div>
            <div class="name">${S.esc(p.name)}</div>
            <div class="variant">${S.esc(variant) || S.cap(p.category)}</div>
            <div class="row">
              <div class="qty qty--sm">
                <button data-qty="${i.key}" data-delta="-1" aria-label="Decrease quantity">−</button>
                <input type="number" value="${i.qty}" min="1" data-qty-input="${i.key}" aria-label="Quantity">
                <button data-qty="${i.key}" data-delta="1" aria-label="Increase quantity">+</button>
              </div>
              <span class="price">${S.fmt(i.price * i.qty)}</span>
            </div>
            <button class="remove" data-remove="${i.key}">Remove</button>
          </div>
        </div>`;
    }).join('');
    const sub = S.cartSubtotal();
    const remaining = cfg.freeShippingOver - sub;
    foot.innerHTML = `
      <p class="hint">${remaining > 0 ? `Add ${S.fmt(remaining)} more for complimentary shipping.` : 'You’ve unlocked complimentary shipping.'}</p>
      <div class="row"><span>Subtotal</span><span>${S.fmt(sub)}</span></div>
      <div class="row total"><span>Total</span><span>${S.fmt(sub + S.cartShipping())}</span></div>
      <a href="contact.html#checkout" class="btn btn--block">Checkout</a>`;
  };
  S.openCart = () => { renderDrawer(); drawer.classList.add('is-open'); backdrop.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); document.body.classList.add('no-scroll'); };
  S.closeCart = () => { drawer.classList.remove('is-open'); backdrop.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); document.body.classList.remove('no-scroll'); };
  backdrop.addEventListener('click', S.closeCart);
  S.onCartChange(() => { if (drawer.classList.contains('is-open')) renderDrawer(); });

  /* ---------- Quick-view modal ---------- */
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Quick view');
  modal.innerHTML = `<div class="modal__backdrop" data-modal-close></div><div class="modal__panel"></div>`;
  document.body.append(modal);
  let lastFocus = null;
  S.quickView = (id) => {
    const p = S.byId(id);
    if (!p) return;
    const panel = modal.querySelector('.modal__panel');
    panel.innerHTML = `
      <button class="modal__close" aria-label="Close quick view" data-modal-close>${icon.close}</button>
      <div class="modal__img"><img src="${p.img}" alt="${S.esc(p.name)}" width="800" height="1000"></div>
      <div class="modal__body">
        <span class="pd__cat">${S.cap(p.category)}</span>
        <h3>${S.esc(p.name)}</h3>
        <div class="pd__rating"><span class="stars">${S.stars(p.rating)}</span> ${p.rating} · ${p.reviews} reviews</div>
        <div class="pd__price">${S.fmt(p.price)}</div>
        <p class="pd__desc">${S.esc(p.desc)}</p>
        ${p.shades ? `<div class="option-group"><div class="option-group__label">Shade <span data-shade-name>${S.esc(p.shades[0].name)}</span></div>
          <div class="swatches">${p.shades.map((s, i) => `<button class="swatch${i === 0 ? ' is-active' : ''}" style="background:${s.hex}" data-shade="${S.esc(s.name)}" aria-label="${S.esc(s.name)}" aria-pressed="${i === 0}"></button>`).join('')}</div></div>` : ''}
        ${p.sizes ? `<div class="option-group"><div class="option-group__label">Size</div>
          <div class="sizes">${p.sizes.map((s, i) => `<button class="size${i === 0 ? ' is-active' : ''}" data-size="${S.esc(s.name)}" aria-pressed="${i === 0}">${S.esc(s.name)}</button>`).join('')}</div></div>` : ''}
        <div class="actions">
          <button class="btn" data-modal-add>Add to bag</button>
          <a href="product.html?id=${p.id}" class="btn btn--ghost">Full details</a>
        </div>
      </div>`;
    lastFocus = document.activeElement;
    modal.classList.add('is-open');
    document.body.classList.add('no-scroll');
    panel.querySelector('.modal__close').focus();

    panel.addEventListener('click', (e) => {
      const sw = e.target.closest('[data-shade]');
      if (sw) {
        panel.querySelectorAll('.swatch').forEach((b) => { b.classList.remove('is-active'); b.setAttribute('aria-pressed', 'false'); });
        sw.classList.add('is-active'); sw.setAttribute('aria-pressed', 'true');
        panel.querySelector('[data-shade-name]').textContent = sw.dataset.shade;
      }
      const sz = e.target.closest('[data-size]');
      if (sz) {
        panel.querySelectorAll('.size').forEach((b) => { b.classList.remove('is-active'); b.setAttribute('aria-pressed', 'false'); });
        sz.classList.add('is-active'); sz.setAttribute('aria-pressed', 'true');
        const size = p.sizes.find((s) => s.name === sz.dataset.size);
        panel.querySelector('.pd__price').textContent = S.fmt(size.price);
      }
      if (e.target.closest('[data-modal-add]')) {
        const shade = panel.querySelector('.swatch.is-active');
        const size = panel.querySelector('.size.is-active');
        S.addToCart(p.id, { shade: shade && shade.dataset.shade, size: size && size.dataset.size });
        S.closeModal();
        S.openCart();
      }
    });
  };
  S.closeModal = () => { modal.classList.remove('is-open'); document.body.classList.remove('no-scroll'); if (lastFocus) lastFocus.focus(); };
  modal.addEventListener('click', (e) => { if (e.target.closest('[data-modal-close]')) S.closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { S.closeModal(); S.closeCart(); setMenu(false); } });

  /* ---------- Global click delegation ---------- */
  document.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    if (add) { S.addToCart(add.dataset.add, { shade: add.dataset.shade, size: add.dataset.size, qty: add.dataset.qty }); return; }
    const wish = e.target.closest('[data-wish]');
    if (wish) { S.toggleWish(wish.dataset.wish); return; }
    const quick = e.target.closest('[data-quick]');
    if (quick) { S.quickView(quick.dataset.quick); return; }
    if (e.target.closest('[data-cart-open]')) { S.openCart(); return; }
    if (e.target.closest('[data-cart-close]')) { S.closeCart(); return; }
    const qty = e.target.closest('[data-qty]');
    if (qty) {
      const item = S.cart.find((i) => i.key === qty.dataset.qty);
      if (item) S.updateQty(item.key, item.qty + parseInt(qty.dataset.delta, 10));
      return;
    }
    const rm = e.target.closest('[data-remove]');
    if (rm) { S.removeFromCart(rm.dataset.remove); S.toast('Removed from bag'); return; }
    const acc = e.target.closest('.accordion__btn');
    if (acc) {
      const open = acc.getAttribute('aria-expanded') === 'true';
      acc.setAttribute('aria-expanded', String(!open));
      const panel = document.getElementById(acc.getAttribute('aria-controls'));
      if (panel) panel.classList.toggle('is-open', !open);
    }
  });
  document.addEventListener('change', (e) => {
    const inp = e.target.closest('[data-qty-input]');
    if (inp) S.updateQty(inp.dataset.qtyInput, parseInt(inp.value, 10) || 1);
  });

  /* ---------- Form validation helpers ---------- */
  S.validators = {
    required: (v) => v.trim() !== '' || 'This field is required.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email address.',
    phone: (v) => /^[+\d][\d\s-]{7,}$/.test(v.trim()) || 'Please enter a valid phone number.',
    min: (n) => (v) => v.trim().length >= n || `Please enter at least ${n} characters.`,
    card: (v) => {
      const d = v.replace(/\s|-/g, '');
      if (!/^\d{13,19}$/.test(d)) return 'Enter a valid card number.';
      let sum = 0, dbl = false;
      for (let i = d.length - 1; i >= 0; i--) {
        let n = +d[i];
        if (dbl) { n *= 2; if (n > 9) n -= 9; }
        sum += n; dbl = !dbl;
      }
      return sum % 10 === 0 || 'Enter a valid card number.';
    },
    expiry: (v) => {
      const m = v.trim().match(/^(0[1-9]|1[0-2])\s*\/\s*(\d{2})$/);
      if (!m) return 'Use MM/YY format.';
      const exp = new Date(2000 + +m[2], +m[1], 0);
      return exp >= new Date() || 'This card has expired.';
    },
    cvv: (v) => /^\d{3,4}$/.test(v.trim()) || 'Enter the 3 or 4 digit code.'
  };

  /* Validate one input: rules live in data-rules="required|email|min:3". Returns true if valid. */
  S.validateField = (input) => {
    const field = input.closest('.field');
    const err = field ? field.querySelector('.field__error') : null;
    let msg = '';
    for (const r of input.dataset.rules.split('|')) {
      const [name, arg] = r.split(':');
      let fn = S.validators[name];
      if (!fn) continue;
      if (arg !== undefined) fn = fn(+arg);
      if (!input.value.trim() && name !== 'required') continue; // optional empty fields pass
      const res = fn(input.value);
      if (res !== true) { msg = res; break; }
    }
    if (field) field.classList.toggle('is-invalid', !!msg);
    input.setAttribute('aria-invalid', String(!!msg));
    if (err) err.textContent = msg;
    return !msg;
  };
  /* Validate a whole form; focuses the first invalid field. */
  S.validateForm = (form) => {
    let ok = true;
    form.querySelectorAll('[data-rules]').forEach((input) => { if (!S.validateField(input)) ok = false; });
    if (!ok) { const first = form.querySelector('.is-invalid input, .is-invalid textarea, .is-invalid select'); if (first) first.focus(); }
    return ok;
  };
  /* Validate on blur, clear the error as the user types. */
  S.liveValidate = (form) => {
    form.querySelectorAll('[data-rules]').forEach((input) => {
      input.addEventListener('blur', () => { if (input.value.trim() || input.closest('.field').classList.contains('is-invalid')) S.validateField(input); });
      input.addEventListener('input', () => {
        const field = input.closest('.field');
        if (field.classList.contains('is-invalid')) { field.classList.remove('is-invalid'); field.querySelector('.field__error').textContent = ''; }
      });
    });
  };

  /* ---------- Newsletter (present on home + footer-less pages via data-newsletter) ---------- */
  document.querySelectorAll('[data-newsletter]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      const msg = form.querySelector('.form-msg');
      const res = S.validators.email(input.value);
      msg.className = 'form-msg';
      if (res !== true) { msg.textContent = res; msg.classList.add('is-error'); input.focus(); return; }
      msg.textContent = 'Welcome to the house. Your 10% code is on its way.';
      msg.classList.add('is-success');
      form.reset();
      S.toast('Subscribed — thank you');
    });
  });

  /* ---------- Scroll reveals ---------- */
  S.reveal = (root = document) => {
    if (reduced || !window.gsap) { root.querySelectorAll('[data-reveal]').forEach((el) => { el.style.opacity = 1; el.style.transform = 'none'; }); return; }
    gsap.registerPlugin(ScrollTrigger);
    root.querySelectorAll('[data-reveal]:not([data-revealed])').forEach((el, i) => {
      el.setAttribute('data-revealed', '');
      gsap.fromTo(el, { opacity: 0, y: 28 }, {
        opacity: 1, y: 0, duration: 1, ease: 'power3.out', delay: (i % 4) * 0.08,
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      });
    });
  };

  /* ---------- Page transitions ---------- */
  const veil = document.createElement('div');
  veil.className = 'page-transition';
  document.body.append(veil);
  if (window.gsap && !reduced) {
    /* Intro reveal runs as a compositor animation so a busy main thread (e.g. WebGL warming up) can't stall it */
    veil.style.transformOrigin = 'top';
    const intro = veil.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], { duration: 800, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' });
    intro.onfinish = () => { gsap.set(veil, { scaleY: 0 }); intro.cancel(); };
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('data-no-transition') || e.metaKey || e.ctrlKey) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || /^https?:/.test(href)) return;
      const [path] = href.split('#');
      if (path && path === location.pathname.split('/').pop() && href.includes('#')) return; // same-page anchor
      e.preventDefault();
      gsap.fromTo(veil, { scaleY: 0, transformOrigin: 'bottom' }, { scaleY: 1, duration: 0.55, ease: 'power3.inOut', onComplete: () => { location.href = href; } });
    });
    window.addEventListener('pageshow', (e) => { if (e.persisted) gsap.set(veil, { scaleY: 0 }); });
  } else {
    veil.style.display = 'none';
  }

  /* ---------- Init ---------- */
  updateBadges();
  S.reveal();
})();

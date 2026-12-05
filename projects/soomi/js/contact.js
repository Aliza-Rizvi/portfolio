/* SOOMI — Contact form, checkout + order summary */
(function () {
  'use strict';
  const S = window.SOOMI;
  const cfg = S.config;
  const $ = (sel) => document.querySelector(sel);

  /* Config-driven contact details */
  const em = $('[data-cfg-email]'); if (em) { em.textContent = cfg.email; em.href = `mailto:${cfg.email}`; }
  const ph = $('[data-cfg-phone]'); if (ph) { ph.textContent = cfg.phone; ph.href = `tel:${cfg.phone.replace(/\s/g, '')}`; }
  const ad = $('[data-cfg-address]'); if (ad) ad.textContent = cfg.address;

  /* ---------- Contact form ---------- */
  const contact = $('[data-contact-form]');
  S.liveValidate(contact);
  contact.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = contact.querySelector('.form-msg');
    msg.className = 'form-msg';
    if (!S.validateForm(contact)) { msg.textContent = 'Please check the highlighted fields.'; msg.classList.add('is-error'); return; }
    const name = contact.querySelector('#c-name').value.trim().split(' ')[0];
    contact.innerHTML = `
      <div class="form-success">
        <div class="form-success__icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg></div>
        <h3>Thank you, ${S.esc(name)}.</h3>
        <p>Your message is with the studio. Expect a reply within one working day.</p>
      </div>`;
    S.toast('Message sent');
  });

  /* ---------- Order summary ---------- */
  const summary = $('[data-summary]');
  const checkout = $('[data-checkout-form]');
  const placeBtn = $('[data-place-order]');

  function renderSummary() {
    if (!S.cart.length) {
      summary.innerHTML = `<div class="summary__empty"><p>Your bag is empty.</p><a href="shop.html" class="btn btn--ghost btn--sm">Start shopping</a></div>`;
      placeBtn.disabled = true;
      return;
    }
    placeBtn.disabled = false;
    const sub = S.cartSubtotal(), ship = S.cartShipping();
    summary.innerHTML = `
      <div class="summary__items">
        ${S.cart.map((i) => {
          const p = S.byId(i.id);
          const variant = [i.shade, i.size].filter(Boolean).join(' · ');
          return `<div class="summary__item">
            <img src="${p.img}" alt="${S.esc(p.name)}" width="64" height="80">
            <div>
              <div class="name">${S.esc(p.name)}</div>
              <div class="variant">${S.esc(variant) || S.cap(p.category)}</div>
              <div class="qty qty--sm" style="margin-top:6px">
                <button type="button" data-qty="${i.key}" data-delta="-1" aria-label="Decrease quantity">−</button>
                <input type="number" value="${i.qty}" min="1" data-qty-input="${i.key}" aria-label="Quantity">
                <button type="button" data-qty="${i.key}" data-delta="1" aria-label="Increase quantity">+</button>
              </div>
              <button type="button" class="remove" data-remove="${i.key}">Remove</button>
            </div>
            <span class="price">${S.fmt(i.price * i.qty)}</span>
          </div>`;
        }).join('')}
      </div>
      <div class="summary__totals">
        <div><span>Subtotal</span><span>${S.fmt(sub)}</span></div>
        <div><span>Shipping</span><span>${ship === 0 ? 'Complimentary' : S.fmt(ship)}</span></div>
        <div class="total"><span>Total</span><span>${S.fmt(sub + ship)}</span></div>
      </div>`;
  }
  renderSummary();
  S.onCartChange(renderSummary);

  /* ---------- Checkout form ---------- */
  S.liveValidate(checkout);
  const card = $('#k-card');
  card.addEventListener('input', () => { card.value = card.value.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 '); });
  const exp = $('#k-exp');
  exp.addEventListener('input', () => { const d = exp.value.replace(/\D/g, '').slice(0, 4); exp.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; });

  checkout.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = checkout.querySelector('.form-msg');
    msg.className = 'form-msg';
    if (!S.cart.length) { msg.textContent = 'Your bag is empty — add something first.'; msg.classList.add('is-error'); return; }
    if (!S.validateForm(checkout)) { msg.textContent = 'Please check the highlighted fields.'; msg.classList.add('is-error'); return; }
    placeBtn.disabled = true;
    placeBtn.textContent = 'Processing…';
    const first = $('#k-first').value.trim();
    const total = S.cartSubtotal() + S.cartShipping();
    const order = 'SM-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    setTimeout(() => {
      S.clearCart();
      checkout.innerHTML = `
        <div class="form-success">
          <div class="form-success__icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg></div>
          <h3>Thank you, ${S.esc(first)}.</h3>
          <p>Order <strong>${order}</strong> is confirmed — ${S.fmt(total)} charged. A confirmation is on its way to your inbox and your ritual ships within 24 hours.</p>
          <a href="shop.html" class="btn btn--ghost mt-24">Continue shopping</a>
        </div>`;
      summary.innerHTML = `<div class="summary__empty"><p>Order ${order} placed.</p></div>`;
      S.toast('Order placed — thank you');
      window.scrollTo({ top: checkout.getBoundingClientRect().top + window.scrollY - 120, behavior: S.reduced ? 'auto' : 'smooth' });
    }, 900);
  });
})();

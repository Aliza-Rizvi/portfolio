/* SOOMI — Home page: featured, bestsellers, testimonials */
(function () {
  'use strict';
  const S = window.SOOMI;

  const featured = S.products.filter((p) => p.featured).slice(0, 4);
  const best = S.products.filter((p) => p.bestseller).slice(0, 4);

  document.querySelector('[data-featured]').innerHTML = featured.map(S.card).join('');
  document.querySelector('[data-bestsellers]').innerHTML = best.map(S.card).join('');
  document.querySelector('[data-testimonials]').innerHTML = S.testimonials.map((t) => `
    <figure class="testimonial" data-reveal>
      <div class="stars" aria-label="5 out of 5 stars">★★★★★</div>
      <blockquote>${S.esc(t.quote)}</blockquote>
      <figcaption>${S.esc(t.name)} — ${S.esc(t.city)}</figcaption>
    </figure>`).join('');

  /* Hero 3D safety net: if Three.js hasn't produced a canvas in 8s (offline, blocked CDN), show the still image. */
  S.heroFallback = () => { const st = document.querySelector('.hero__stage'); if (st) st.classList.add('is-fallback'); };
  setTimeout(() => { if (!document.querySelector('.hero__canvas canvas')) S.heroFallback(); }, 8000);

  S.reveal();
})();

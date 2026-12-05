/* SOOMI — Shop page: category filters, live search, sorting, wishlist view */
(function () {
  'use strict';
  const S = window.SOOMI;
  const grid = document.querySelector('[data-grid]');
  const count = document.querySelector('[data-count]');
  const title = document.querySelector('[data-shop-title]');
  const search = document.getElementById('shop-search');
  const sort = document.getElementById('shop-sort');
  const chips = document.querySelectorAll('.chip');

  const params = new URLSearchParams(location.search);
  const state = {
    cat: params.get('wishlist') ? 'wishlist' : (params.get('cat') || 'all'),
    q: params.get('q') || '',
    sort: params.get('sort') || 'featured'
  };
  const titles = { all: 'All products', makeup: 'Makeup', skincare: 'Skincare', fragrance: 'Fragrance', body: 'Body', wishlist: 'Your wishlist' };

  function syncUI() {
    chips.forEach((c) => { const on = c.dataset.cat === state.cat; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', String(on)); });
    search.value = state.q;
    sort.value = state.sort;
    title.textContent = titles[state.cat] || titles.all;
    const p = new URLSearchParams();
    if (state.cat === 'wishlist') p.set('wishlist', '1'); else if (state.cat !== 'all') p.set('cat', state.cat);
    if (state.q) p.set('q', state.q);
    if (state.sort !== 'featured') p.set('sort', state.sort);
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
  }

  function filtered() {
    let list = S.products.slice();
    if (state.cat === 'wishlist') list = list.filter((p) => S.wishlist.includes(p.id));
    else if (state.cat !== 'all') list = list.filter((p) => p.category === state.cat);
    if (state.q) {
      const q = state.q.toLowerCase();
      list = list.filter((p) => [p.name, p.short, p.desc, p.category, (p.shades || []).map((s) => s.name).join(' ')].join(' ').toLowerCase().includes(q));
    }
    const sorters = {
      featured: (a, b) => (b.featured === true) - (a.featured === true) || (b.bestseller === true) - (a.bestseller === true),
      rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      name: (a, b) => a.name.localeCompare(b.name)
    };
    return list.sort(sorters[state.sort] || sorters.featured);
  }

  function render() {
    syncUI();
    const list = filtered();
    count.textContent = `${list.length} ${list.length === 1 ? 'product' : 'products'}${state.q ? ` for “${state.q}”` : ''}`;
    if (!list.length) {
      grid.innerHTML = `<div class="empty-state"><h3>${state.cat === 'wishlist' ? 'Your wishlist is empty' : 'Nothing found'}</h3><p>${state.cat === 'wishlist' ? 'Tap the heart on any product to save it here.' : 'Try another word, or browse the full collection.'}</p><button class="btn btn--ghost btn--sm mt-24" data-reset>Show everything</button></div>`;
      return;
    }
    grid.innerHTML = list.map(S.card).join('');
    if (S.reduced || !window.gsap) { grid.querySelectorAll('[data-reveal]').forEach((el) => { el.style.opacity = 1; el.style.transform = 'none'; }); return; }
    gsap.fromTo(grid.children, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.05, ease: 'power3.out', overwrite: true });
  }

  chips.forEach((c) => c.addEventListener('click', () => { state.cat = c.dataset.cat; render(); }));
  let t;
  search.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { state.q = search.value.trim(); render(); }, 160); });
  sort.addEventListener('change', () => { state.sort = sort.value; render(); });
  grid.addEventListener('click', (e) => { if (e.target.closest('[data-reset]')) { state.cat = 'all'; state.q = ''; render(); } });
  S.onCartChange(() => { if (state.cat === 'wishlist') render(); });

  render();
})();

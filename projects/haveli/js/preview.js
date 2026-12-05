/* =========================================================
   Haveli & Co. Realty — preview.js
   PREVIEW BUILD ONLY. This file is not part of the deployable site.

   The hosted artifact viewer blocks remote photos (Unsplash) and Google Maps
   iframes. Loaded between data.js and main.js, this script:
     1. swaps every photo for a generated illustration (same aspect ratios),
     2. replaces map iframes with an "Open in Google Maps" card,
     3. adds a "preview only" note to the forms (nothing is delivered from here).
   On your own hosting, leave this file out and the real photos and maps load.
   ========================================================= */
(function () {
  'use strict';

  var INK = '#1F1F1F', GOLD = '#B08D57';

  /* ---------- tiny helpers ---------- */
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) { // small deterministic random generator: same listing, same picture
    var s = seed >>> 0;
    return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  }
  function n1(n) { return Math.round(n * 10) / 10; }
  function R(x, y, w, h, fill, extra) {
    return '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" fill="' + fill + '"' + (extra || '') + '/>';
  }
  function C(cx, cy, r, fill) { return '<circle cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(r) + '" fill="' + fill + '"/>'; }
  function P(points, fill) { return '<polygon points="' + points + '" fill="' + fill + '"/>'; }
  function svgDoc(w, h, body) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">' + body + '</svg>';
  }
  function toUri(svg) { return 'data:image/svg+xml,' + encodeURIComponent(svg); }

  /* ---------- scenes: flat colors only, taken from the site palette ---------- */
  var SCENES = [
    { sky: '#ECE8DF', ground: '#D3C9B4', wall: '#FAF9F6', wall2: '#E2DBCB', roof: INK,       glass: '#3A3631', glow: '#E6CFA3', tree: '#BDB39E', trunk: '#8A826F', sun: '#E6CFA3' },
    { sky: '#E4DDCE', ground: '#C9BFA9', wall: '#D9D2C3', wall2: '#C4BAA4', roof: '#2A2724', glass: '#2F2B27', glow: '#EBD9B0', tree: '#B3A88F', trunk: '#7C7463', sun: '#F3E6C4' },
    { sky: '#F1EADD', ground: '#D9CFB8', wall: '#FFFFFF', wall2: '#E9E2D2', roof: GOLD,       glass: '#3A3631', glow: '#F3E6C4', tree: '#C7BDA7', trunk: '#8F8774', sun: '#E6CFA3' },
    { sky: '#3A3631', ground: '#26231F', wall: '#4A453F', wall2: '#322E29', roof: '#14120F', glass: '#1F1C19', glow: '#F1DDB0', tree: '#4F493F', trunk: '#2A2622', sun: '#D8C79F' } // dusk
  ];

  function tree(x, base, h, S) {
    return R(x - 4, base - h * 0.45, 8, h * 0.45, S.trunk) + C(x, base - h * 0.62, h * 0.38, S.tree);
  }

  /* ---------- house, exterior ---------- */
  function houseScene(r, S, flip) {
    var W = 800, H = 600, gy = 462, b = '';
    b += R(0, 0, W, H, S.sky) + C(90 + r() * 620, 95 + r() * 40, 24 + r() * 14, S.sun) + R(0, gy, W, H - gy, S.ground);
    var mx = 150 + r() * 40, mw = 330 + r() * 50, mh = 118, my = gy - mh;           // ground-floor volume
    var uw = 200 + r() * 50, uh = 104, ux = mx + (flip ? mw - uw - 18 : 18), uy = my - 8 - uh; // upper volume
    var gx = mx + mw, gw = 120 + r() * 40, gh = 84;                                  // garage wing
    b += tree(72 + r() * 30, gy + 6, 150, S);
    b += R(mx, my, mw, mh, S.wall) + R(gx, gy - gh, gw, gh, S.wall2);
    b += R(mx - 10, my - 8, mw + 20, 8, S.roof) + R(gx - 6, gy - gh - 8, gw + 12, 8, S.roof);
    b += R(ux, uy, uw, uh, S.wall2) + R(ux - 8, uy - 8, uw + 16, 8, S.roof);
    // ground-floor glazing
    var panes = 3, glassW = mw * 0.58, pw = (glassW - (panes - 1) * 5) / panes, gx0 = mx + 22, i;
    for (i = 0; i < panes; i++) b += R(gx0 + i * (pw + 5), my + 20, pw, mh - 40, r() > 0.45 ? S.glow : S.glass);
    // front door
    b += R(mx + mw - 74, my + 28, 46, mh - 28, S.roof) + R(mx + mw - 62, my + 70, 4, 18, GOLD);
    // upper ribbon window
    var rw = (uw - 32 - 3 * 4) / 4;
    for (i = 0; i < 4; i++) b += R(ux + 16 + i * (rw + 4), uy + 30, rw, 44, r() > 0.5 ? S.glow : S.glass);
    // garage door with slats
    b += R(gx + 14, gy - gh + 22, gw - 28, gh - 22, S.glass);
    for (i = 1; i <= 3; i++) b += R(gx + 14, gy - gh + 22 + i * ((gh - 22) / 4), gw - 28, 2, S.wall2);
    // path, shadow, second tree
    b += P((mx + mw - 82) + ',' + gy + ' ' + (mx + mw - 20) + ',' + gy + ' ' + (mx + mw + 24) + ',' + (gy + 72) + ' ' + (mx + mw - 140) + ',' + (gy + 72), S.wall2);
    b += R(mx - 10, gy, mw + gw + 20, 6, S.trunk, ' fill-opacity="0.35"');
    b += tree(Math.min(gx + gw + 46, 770), gy + 4, 110, S);
    return b;
  }

  /* ---------- apartment tower, exterior ---------- */
  function towerScene(r, S, flip) {
    var W = 800, H = 600, gy = 486, b = '', i, j;
    b += R(0, 0, W, H, S.sky) + C(90 + r() * 620, 90 + r() * 40, 24 + r() * 12, S.sun) + R(0, gy, W, H - gy, S.ground);
    var tw = 220 + r() * 40, th = 330 + r() * 50, tx = 190 + r() * 60, ty = gy - th;
    var lh = flip ? 150 : 230, rh = flip ? 230 : 150;
    function block(x, w, h) {
      var s = R(x, gy - h, w, h, S.wall2) + R(x - 4, gy - h - 6, w + 8, 6, S.roof), cols = 3, rows = Math.floor((h - 30) / 40);
      var cw = (w - 28 - (cols - 1) * 8) / cols;
      for (var a = 0; a < rows; a++) for (var c = 0; c < cols; c++) s += R(x + 14 + c * (cw + 8), gy - h + 18 + a * 40, cw, 22, r() < 0.2 ? S.glow : S.glass);
      return s;
    }
    b += block(tx - 150, 132, lh) + block(tx + tw + 18, 124, rh);
    // main tower
    b += R(tx, ty, tw, th, S.wall) + R(tx - 6, ty - 10, tw + 12, 10, S.roof) + R(tx + tw / 2 - 40, ty - 26, 80, 16, GOLD);
    var cols = 4, rows = Math.floor((th - 24 - 70) / 44), ww = (tw - 40 - (cols - 1) * 10) / cols;
    for (i = 0; i < rows; i++) {
      for (j = 0; j < cols; j++) b += R(tx + 20 + j * (ww + 10), ty + 24 + i * 44, ww, 26, r() < 0.28 ? S.glow : S.glass);
      if (i % 2 === 1) b += R(tx - 6, ty + 24 + i * 44 + 32, tw + 12, 4, S.roof);
    }
    // lobby and canopy
    b += R(tx + tw / 2 - 36, gy - 54, 72, 54, S.glow) + R(tx + tw / 2 - 52, gy - 62, 104, 8, S.roof);
    b += tree(60, gy + 4, 120, S) + tree(742, gy + 4, 110, S);
    b += R(0, gy, W, 5, S.trunk, ' fill-opacity="0.3"');
    return b;
  }

  /* ---------- residential plot ---------- */
  function plotScene(r, S) {
    var W = 800, H = 600, gy = 380, b = '', k;
    b += R(0, 0, W, H, S.sky) + C(90 + r() * 620, 90 + r() * 50, 26 + r() * 12, S.sun);
    for (k = 0; k < 7; k++) { var hh = 26 + r() * 30; b += R(10 + k * 115 + r() * 20, gy - hh, 60 + r() * 30, hh, S.tree); } // distant roofline
    b += R(0, gy, W, H - gy, S.ground);
    var pts = '130,540 670,540 585,420 215,420';
    b += P(pts, S.wall2) + '<polygon points="' + pts + '" fill="none" stroke="' + GOLD + '" stroke-width="4" stroke-dasharray="14 10"/>';
    var corners = [[130, 540], [670, 540], [585, 420], [215, 420]];
    for (k = 0; k < 4; k++) b += R(corners[k][0] - 7, corners[k][1] - 7, 14, 14, GOLD);
    // "for sale" board
    b += R(690, 410, 6, 112, S.trunk) + R(648, 392, 96, 58, S.wall) + R(660, 406, 72, 8, GOLD) + R(660, 424, 48, 6, S.trunk) + R(660, 436, 36, 6, S.trunk);
    b += tree(86, gy + 34, 128, S) + tree(752, gy + 16, 100, S);
    return b;
  }

  /* ---------- interior (gallery photo 3 for houses and apartments) ---------- */
  function roomScene(r, S) {
    var W = 800, H = 600, b = '';
    b += R(0, 0, W, 410, S.wall2) + R(0, 410, W, 190, S.ground) + R(0, 404, W, 6, S.wall);
    b += '<ellipse cx="330" cy="505" rx="250" ry="42" fill="' + S.wall + '"/>';
    // window with curtains
    b += R(260, 70, 280, 250, S.roof) + R(270, 80, 260, 230, S.sky) + R(396, 80, 8, 230, S.roof) + R(270, 190, 260, 8, S.roof);
    b += R(226, 60, 46, 290, S.wall) + R(528, 60, 46, 290, S.wall);
    // sofa
    b += R(150, 296, 340, 60, S.glass, ' rx="10"') + R(150, 336, 340, 80, S.roof, ' rx="10"') + R(168, 410, 10, 18, S.trunk) + R(462, 410, 10, 18, S.trunk);
    b += R(176, 316, 64, 58, GOLD, ' rx="8"') + R(398, 322, 64, 52, S.wall, ' rx="8"');
    // lamp and framed picture
    b += R(640, 190, 6, 224, S.trunk) + P('610,190 676,190 662,140 624,140', S.glow) + R(618, 410, 50, 8, S.trunk);
    b += '<rect x="64" y="130" width="92" height="124" fill="none" stroke="' + GOLD + '" stroke-width="6"/>' + R(80, 146, 60, 92, S.wall) + R(92, 190, 36, 36, S.tree);
    return b;
  }

  /* ---------- listing photo ---------- */
  function listingArt(l, i) {
    var r = rng(hash(l.id + ':' + i));
    var S = i === 3 ? SCENES[3] : SCENES[(hash(l.id) + i) % 3];
    var body;
    if (i === 2 && l.type !== 'plot') body = roomScene(r, S);
    else if (l.type === 'plot') body = plotScene(r, S);
    else if (l.type === 'apartment') body = towerScene(r, S, i % 2 === 1);
    else body = houseScene(r, S, i % 2 === 1);
    return toUri(svgDoc(800, 600, body));
  }

  /* ---------- static images: hero, story, team ---------- */
  function heroArt() {
    var b = '', i, lit = [1, 1, 0, 1, 1, 0, 1], lit2 = [1, 0, 1, 1, 0, 1];
    var glow = '#F1DDB0', dark = '#1F1C19', slab = '#1A1816';
    b += R(0, 0, 1600, 900, '#8C8578') + C(1240, 170, 46, '#E9DDBF') + R(0, 660, 1600, 240, '#2B2825');
    b += R(500, 560, 8, 100, '#3F3A33') + C(504, 520, 96, '#4A453F') + R(1520, 570, 8, 90, '#3F3A33') + C(1524, 540, 76, '#4A453F');
    b += R(700, 520, 760, 140, '#3A3631') + R(688, 510, 784, 10, slab);
    b += R(880, 400, 420, 110, '#4A453F') + R(868, 390, 444, 10, slab);
    for (i = 0; i < lit.length; i++) b += R(730 + i * 62, 548, 56, 100, lit[i] ? glow : dark);
    for (i = 0; i < lit2.length; i++) b += R(902 + i * 63, 430, 57, 52, lit2[i] ? glow : dark);
    b += R(1340, 556, 60, 104, slab) + R(1384, 600, 5, 22, GOLD);
    b += R(560, 700, 1000, 76, '#9B9486') + R(860, 712, 300, 6, glow, ' fill-opacity="0.6"') + R(920, 732, 180, 5, glow, ' fill-opacity="0.45"');
    return toUri(svgDoc(1600, 900, b));
  }
  function storyArt() {
    var b = '';
    b += R(0, 0, 800, 1000, '#D9D2C3') + R(0, 850, 800, 150, '#C4BAA4');
    b += R(236, 168, 328, 22, '#1F1F1F') + R(250, 190, 300, 650, '#1F1F1F') + R(280, 220, 240, 260, '#2A2724') + R(280, 510, 240, 290, '#2A2724');
    b += C(512, 540, 14, GOLD) + R(300, 330, 200, 4, GOLD, ' fill-opacity="0.6"');
    b += R(212, 840, 376, 26, GOLD, ' fill-opacity="0.85"');
    b += R(92, 764, 76, 86, '#8A826F') + C(130, 720, 58, '#BDB39E') + C(160, 690, 34, '#CFC6B3');
    return toUri(svgDoc(800, 1000, b));
  }
  function portraitArt(name, k) {
    var bgs = ['#E2DBCB', '#D9D2C3', '#ECE8DF', '#CFC6B3'];
    var initials = name.split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase();
    var b = R(0, 0, 600, 750, bgs[k % 4]) +
      '<circle cx="300" cy="375" r="190" fill="none" stroke="' + GOLD + '" stroke-width="3"/>' +
      '<text x="300" y="428" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="150" font-weight="300" fill="' + INK + '">' + initials + '</text>';
    return toUri(svgDoc(600, 750, b));
  }

  /* 1) Listing photos: rewrite the data before main.js reads it */
  if (typeof LISTINGS !== 'undefined') {
    LISTINGS.forEach(function (l) { l.images = l.images.map(function (_, i) { return listingArt(l, i); }); });
  }

  /* 2) Static photos in the page markup (the DOM is parsed because the scripts are deferred) */
  var members = Array.prototype.slice.call(document.querySelectorAll('.member'));
  Array.prototype.forEach.call(document.querySelectorAll('img'), function (img) {
    if (!img.hasAttribute('data-photo') && (img.getAttribute('src') || '').indexOf('images.unsplash.com') === -1) return;
    var member = img.closest('.member');
    if (img.closest('.hero__media')) {
      img.src = heroArt(); img.alt = 'Illustration of a modern home at dusk (stands in for the hero photograph)';
    } else if (member) {
      var name = (member.querySelector('h3') || {}).textContent || '';
      img.src = portraitArt(name, members.indexOf(member)); img.alt = 'Placeholder portrait for ' + name;
    } else if (img.closest('.split__media')) {
      img.src = storyArt(); img.alt = 'Illustration of a front door with a welcome mat (stands in for a photograph)';
    } else { return; }
    img.removeAttribute('srcset'); img.removeAttribute('sizes');
  });

  /* 3) After main.js has rendered: map cards and form notes */
  var MAP_BG = '<svg class="map-card__bg" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
    '<rect width="800" height="450" fill="#F1EADD"/>' +
    '<g fill="none" stroke="#E2DBCB" stroke-width="2"><path d="M0 152H800M0 278H800M230 0V450M445 0V450M640 0V450"/></g>' +
    '<g fill="none" stroke="#FFFFFF" stroke-linecap="round"><path d="M0 90H800M0 215H800M0 340H800M130 0V450M330 0V450M560 0V450M720 0V450" stroke-width="10"/><path d="M0 400L800 60" stroke-width="20"/></g>' +
    '<circle cx="560" cy="135" r="24" fill="#B08D57" fill-opacity="0.25"/><circle cx="560" cy="135" r="12" fill="#B08D57"/><circle cx="560" cy="135" r="4" fill="#1F1F1F"/></svg>';

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function afterBoot() {
    Array.prototype.forEach.call(document.querySelectorAll('iframe[src*="google.com/maps"]'), function (frame) {
      var q = '';
      try { q = new URL(frame.src).searchParams.get('q') || ''; } catch (e) { /* ignore */ }
      var box = frame.parentNode;
      box.classList.add('map-embed--card');
      box.innerHTML = MAP_BG +
        '<div class="map-card"><div class="map-card__panel">' +
        '<p class="map-card__label">Approximate location</p><p class="map-card__addr">' + esc(q) + '</p>' +
        '<a class="btn btn--primary" href="https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(q) + '" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>' +
        '</div></div>';
    });

    Array.prototype.forEach.call(document.querySelectorAll('form[data-form]'), function (form) {
      var btn = form.querySelector('[type="submit"]');
      if (!btn) return;
      var note = document.createElement('p');
      note.className = 'note';
      note.textContent = 'Preview only: messages are not delivered from this page.';
      btn.insertAdjacentElement('afterend', note);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.form-success'), function (box) {
      var note = document.createElement('p');
      note.className = 'note';
      note.textContent = 'Preview only: nothing was actually sent.';
      box.insertBefore(note, box.querySelector('[data-form-reset]'));
    });
  }
  // main.js renders the detail page when it runs (or on DOMContentLoaded, depending on the browser's
  // readiness state), so wait one task after DOMContentLoaded to be sure its markup exists.
  document.addEventListener('DOMContentLoaded', function () { setTimeout(afterBoot, 0); });
})();

/* ============================================================
   כלים משותפים: איורי כלבים וכפות, כותרת, אנימציות גלילה
   ============================================================ */
(function () {
  const C = window.GILI_CONFIG;

  /** איור כלב רץ (SVG מוטבע כדי שהאנימציות יעבדו בכל דפדפן) */
  function dogSVG({ fur = '#C98B4E', dark = '#A56B34', ear = '#7B4A22', snout = '#F3D6B0', collar = '#E8503F', tongue = true } = {}) {
    return `
<svg class="dog" viewBox="0 0 230 150" aria-hidden="true">
  <g class="dog-bob">
    <path class="dog-tail" d="M44 66 Q14 50 22 20" fill="none" stroke="${fur}" stroke-width="11" stroke-linecap="round"/>
    <g class="leg leg-b2"><rect x="58" y="86" width="15" height="42" rx="7.5" fill="${dark}"/><ellipse cx="66" cy="129" rx="11" ry="6" fill="${dark}"/></g>
    <g class="leg leg-f2"><rect x="128" y="86" width="15" height="42" rx="7.5" fill="${dark}"/><ellipse cx="136" cy="129" rx="11" ry="6" fill="${dark}"/></g>
    <rect x="40" y="50" width="116" height="48" rx="24" fill="${fur}"/>
    <g class="leg leg-b1"><rect x="76" y="86" width="15" height="42" rx="7.5" fill="${fur}"/><ellipse cx="84" cy="129" rx="11" ry="6" fill="${fur}"/></g>
    <g class="leg leg-f1"><rect x="146" y="86" width="15" height="42" rx="7.5" fill="${fur}"/><ellipse cx="154" cy="129" rx="11" ry="6" fill="${fur}"/></g>
    <g class="dog-head">
      <path d="M142 62 Q152 70 162 62 L164 72 Q152 80 142 72 Z" fill="${collar}"/>
      <circle cx="162" cy="46" r="26" fill="${fur}"/>
      <ellipse cx="184" cy="56" rx="17" ry="12" fill="${snout}"/>
      <ellipse cx="197" cy="52" rx="6" ry="4.5" fill="#2B2420"/>
      ${tongue ? `<path class="dog-tongue" d="M184 66 q2 16 11 3 q-2 -4 -3 -8z" fill="#F07C8C"/>` : ''}
      <circle cx="170" cy="40" r="3.6" fill="#2B2420"/><circle cx="171.2" cy="38.8" r="1.2" fill="#fff"/>
      <path class="dog-ear" d="M146 28 Q124 34 130 64 Q150 62 156 40 Z" fill="${ear}"/>
    </g>
  </g>
</svg>`;
  }

  /** כף כלב */
  function pawSVG(color = 'currentColor') {
    return `<svg class="paw" viewBox="0 0 64 64" aria-hidden="true" fill="${color}">
      <ellipse cx="32" cy="42" rx="15" ry="12.5"/><ellipse cx="13" cy="28" rx="6.5" ry="8.5" transform="rotate(-18 13 28)"/>
      <ellipse cx="25" cy="17" rx="6.5" ry="9"/><ellipse cx="39" cy="17" rx="6.5" ry="9"/>
      <ellipse cx="51" cy="28" rx="6.5" ry="8.5" transform="rotate(18 51 28)"/></svg>`;
  }

  const ICONS = {
    play: '<path d="M8 5v14l11-7z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
    scissors: '<path d="M6 3a3 3 0 100 6 3 3 0 000-6zm0 12a3 3 0 100 6 3 3 0 000-6zM8.1 8.1L20 20M8.1 15.9L20 4" />',
    bath: '<path d="M4 12h16v3a5 5 0 01-5 5H9a5 5 0 01-5-5v-3zM6 12V6a2 2 0 014 0M7 20l-1 2M17 20l1 2"/>',
    comb: '<path d="M3 8h18v4H3zM5 12v6M8 12v6M11 12v6M14 12v6M17 12v6M20 12v6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    dog: '<path d="M5 9l-1 5 3 1M19 9l1 5-3 1"/><path d="M7 6h10l2 3v4a7 7 0 01-14 0V9z"/><path d="M10 12h.01M14 12h.01M11 16h2"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
    chev: '<path d="M15 6l-6 6 6 6"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>',
    msg: '<path d="M4 5h16v11H8l-4 4z"/>',
    cat: '<path d="M4 4l4 3h8l4-3v9a8 8 0 01-16 0V4zM9 12h.01M15 12h.01M10 16c1 1 3 1 4 0"/>',
    pin: '<path d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>',
    heart: '<path d="M12 21s-8-5.3-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.7-8 11-8 11z"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    whatsapp: '<path d="M3 21l1.6-4.7A8.5 8.5 0 1112 20.5a8.4 8.4 0 01-4.2-1.1z"/><path d="M9 8.5c.5 3 2.5 5 5.5 6l1.3-1.3-2-1-1 .7a4 4 0 01-1.9-1.9l.7-1-1-2z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    arrow: '<path d="M19 12H5M11 6l-6 6 6 6"/>'
  };
  const icon = (name, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  /** שדה כפות צפות ברקע */
  function pawField(el, count = 14) {
    if (!el) return;
    let html = '';
    for (let i = 0; i < count; i++) {
      const left = Math.random() * 100, size = 22 + Math.random() * 34, delay = -Math.random() * 22, dur = 16 + Math.random() * 16, rot = Math.round(Math.random() * 80 - 40);
      html += `<span class="float-paw" style="left:${left}%;width:${size}px;animation-delay:${delay}s;animation-duration:${dur}s;--rot:${rot}deg">${pawSVG()}</span>`;
    }
    el.innerHTML = html;
  }

  function initHeader() {
    const header = document.querySelector('.site-header');
    const toggle = document.querySelector('.nav-toggle');
    const nav = document.querySelector('.site-nav');
    const home = document.body.classList.contains('home');
    const sticky = document.querySelector('.sticky-cta');
    let ticking = false, lastS = null, lastK = null;
    const onScroll = () => {
      ticking = false;
      const y = window.scrollY, s = y > 40, k = y > 320;
      if (header && home && s !== lastS) { header.classList.toggle('scrolled', s); lastS = s; }
      if (sticky && k !== lastK) { sticky.classList.toggle('show', k); lastK = k; }
    };
    onScroll();
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    if (toggle && nav) {
      toggle.addEventListener('click', () => { const o = nav.classList.toggle('open'); toggle.setAttribute('aria-expanded', o); });
      nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', false); }));
    }
  }

  function initReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
    els.forEach((e) => io.observe(e));
  }

  /** ממלא תבניות נתונים: data-fill="phone" וכו' */
  function fillBusiness() {
    const b = C.business;
    document.querySelectorAll('[data-tel]').forEach((a) => { a.href = 'tel:' + b.phone; });
    document.querySelectorAll('[data-wa]').forEach((a) => { a.href = 'https://wa.me/' + b.whatsapp + '?text=' + encodeURIComponent('שלום גילי, אשמח לתאם תור 🐾'); a.target = '_blank'; a.rel = 'noopener'; });
    document.querySelectorAll('[data-fb]').forEach((a) => { a.href = b.facebook; a.target = '_blank'; a.rel = 'noopener'; });
    document.querySelectorAll('[data-ig]').forEach((a) => { a.href = b.instagram; a.target = '_blank'; a.rel = 'noopener'; });
    document.querySelectorAll('[data-waze]').forEach((a) => { a.href = 'https://waze.com/ul?q=' + encodeURIComponent('עמק החולה 32 מודיעין') + '&navigate=yes'; a.target = '_blank'; a.rel = 'noopener'; });
    document.querySelectorAll('[data-map]').forEach((a) => { a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('עמק החולה 32 מודיעין מכבים רעות'); a.target = '_blank'; a.rel = 'noopener'; });
    document.querySelectorAll('[data-greviews]').forEach((a) => { a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('המספריים של גילי עמק החולה 32 מודיעין'); a.target = '_blank'; a.rel = 'noopener'; });
    document.querySelectorAll('[data-year]').forEach((e) => { e.textContent = new Date().getFullYear(); });
    document.querySelectorAll('[data-icon]').forEach((e) => { e.innerHTML = icon(e.dataset.icon) + e.innerHTML; });
  }

  /** srcset של גרסאות WebP קלות (נוצרות ע"י tools/images.py) */
  const srcset = (path) => {
    const m = /^assets\/img\/([\w-]+)\.jpg$/.exec(path || '');
    return m ? [480, 800, 1200].map((w) => `assets/img/w/${m[1]}-${w}.webp ${w}w`).join(', ') : '';
  };

  /** עוצר אנימציות אינסופיות באזורים שלא נראים במסך — חוסך סוללה ומונע תקיעות */
  function pauseOffscreen() {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('off', !e.isIntersecting)), { rootMargin: '100px 0px' });
    document.querySelectorAll('.hero, .gallery, .reels, .process, .book-band, .final-cta, .bk-side, .bk-main, .detail, .login-card').forEach((el) => io.observe(el));
  }

  document.addEventListener('DOMContentLoaded', () => {
    fillBusiness(); initHeader(); initReveal(); pauseOffscreen();
    document.querySelectorAll('[data-dog]').forEach((el) => {
      const presets = [
        { fur: '#D9A066', dark: '#B87E44', ear: '#8A5527', snout: '#F6DDB8' },
        { fur: '#F2EBDD', dark: '#D4C9B3', ear: '#B9A98A', snout: '#FFF6E6', collar: '#2F8F83' },
        { fur: '#5B4636', dark: '#43332A', ear: '#2E221B', snout: '#C9A98A', collar: '#E8B04B' },
        { fur: '#9AA4AE', dark: '#7A838C', ear: '#5E666E', snout: '#E2E6EA', collar: '#E8503F' }
      ];
      el.innerHTML = dogSVG(presets[(+el.dataset.dog || 0) % presets.length]);
    });
    document.querySelectorAll('[data-pawfield]').forEach((el) => pawField(el, +el.dataset.pawfield || 14));
    document.querySelectorAll('[data-paw]').forEach((el) => { el.innerHTML = pawSVG(); });
  });

  window.Gili = Object.assign(window.Gili || {}, { dogSVG, pawSVG, icon, pawField, srcset });
})();

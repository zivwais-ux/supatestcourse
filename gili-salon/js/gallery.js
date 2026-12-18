/* ============================================================
   גלריית עבודות — גריד, לפני/אחרי, תצוגת הגדלה.

   איך מחליפים באיורים של ההמחשה תמונות אמיתיות:
   מעתיקים את הקבצים לתיקייה assets/gallery/ ומוסיפים לפריט
   את השדות  img: 'assets/gallery/poodle-after.jpg'
   ו-  before: 'assets/gallery/poodle-before.jpg'  (לא חובה).
   ============================================================ */
(function () {
  const ITEMS = [
    { id: 'g1', kind: 'dog', title: 'פודל לבן', service: 'תספורת וטיפוח מלא', art: { type: 'poodle', fur: '#FBF7F0', shade: '#E4DAC9', bg: '#CFE3DC', bow: '#E8503F' }, big: true },
    { id: 'g2', kind: 'dog', title: 'קוקר ספניאל', service: 'תספורת וטיפוח מלא', art: { type: 'floppy', fur: '#C58A52', shade: '#9C6636', ear: '#7B4A22', bg: '#F6D9C8' } },
    { id: 'g3', kind: 'cat', title: 'חתול פרסי', service: 'טיפוח וגזירה לחתולים', art: { type: 'cat', fur: '#F1ECE4', shade: '#CFC6B8', bg: '#E5DDF0', eye: '#E0A63A' } },
    { id: 'g4', kind: 'dog', title: 'שנאוצר מיניאטורי', service: 'עיצוב זקן וגבות', art: { type: 'schnauzer', fur: '#9AA4AE', shade: '#6F7983', bg: '#F4E7C1' } },
    { id: 'g5', kind: 'dog', title: 'גולדן רטריבר', service: 'דילול והפחתת נשירה', art: { type: 'floppy', fur: '#E2B56E', shade: '#BC8B43', ear: '#C99A4F', bg: '#CFE3DC' } },
    { id: 'g6', kind: 'dog', title: 'מלטז', service: 'תספורת עונתית', art: { type: 'poodle', fur: '#FFFFFF', shade: '#E7E1D6', bg: '#F6D9C8', bow: '#2F8F83', small: true } },
    { id: 'g7', kind: 'dog', title: 'פודל חום', service: 'הכנה לתערוכה', art: { type: 'poodle', fur: '#8A5A3C', shade: '#6B4129', bg: '#F4E7C1', bow: '#E8B04B' }, wide: true },
    { id: 'g8', kind: 'cat', title: 'חתול אפור', service: 'טיפוח וגזירה לחתולים', art: { type: 'cat', fur: '#9AA0A8', shade: '#767C84', bg: '#CFE3DC', eye: '#6DBB8A' } }
  ];

  function rng(seed) { let s = [...seed].reduce((a, c) => a + c.charCodeAt(0), 7); return () => (s = (s * 9301 + 49297) % 233280) / 233280; }

  /** נוצות פרווה פזורות סביב עיגול — מייצגות "לפני" */
  function tufts(cx, cy, r, n, color, rand, len = 18) {
    let out = '';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand() * 0.4;
      const rr = r + rand() * 8 - 2;
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      out += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(5 + rand() * 6).toFixed(1)}" ry="${(len * (0.6 + rand() * 0.7)).toFixed(1)}" fill="${color}" transform="rotate(${(a * 180 / Math.PI + 90 + rand() * 30 - 15).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    }
    return out;
  }

  /** איור דיוקן — state: 'before' | 'after' */
  function portrait(item, state) {
    const a = item.art, before = state === 'before', rand = rng(item.id + state);
    const fur = before ? a.shade : a.fur;
    const eye = '#2B2420', nose = '#2B2420';
    const bgId = `bg-${item.id}-${state}`;
    let body = '';
    const eyes = (y = 150, gap = 28, r = 7) => `<circle cx="${150 - gap}" cy="${y}" r="${r}" fill="${eye}"/><circle cx="${150 + gap}" cy="${y}" r="${r}" fill="${eye}"/><circle cx="${150 - gap + 2}" cy="${y - 2}" r="2.2" fill="#fff"/><circle cx="${150 + gap + 2}" cy="${y - 2}" r="2.2" fill="#fff"/>`;
    const mouth = (y = 190) => `<path d="M150 ${y} v8 M150 ${y + 8} q-12 12 -22 2 M150 ${y + 8} q12 12 22 2" fill="none" stroke="${nose}" stroke-width="3" stroke-linecap="round"/>`;
    const noseEl = (y = 178) => `<ellipse cx="150" cy="${y}" rx="12" ry="8.5" fill="${nose}"/><ellipse cx="146" cy="${y - 3}" rx="3.5" ry="2" fill="#fff" opacity=".55"/>`;
    const sc = a.small ? 0.86 : 1;

    if (a.type === 'poodle') {
      const messy = before ? tufts(150, 150, 76, 16, fur, rand, 22) + tufts(150, 80, 40, 9, fur, rand, 18) + tufts(80, 175, 36, 8, fur, rand, 18) + tufts(220, 175, 36, 8, fur, rand, 18) : '';
      body = `
        <ellipse cx="150" cy="292" rx="96" ry="64" fill="${fur}"/>
        ${messy}
        <circle cx="82" cy="178" r="${before ? 36 : 40}" fill="${fur}"/><circle cx="218" cy="178" r="${before ? 36 : 40}" fill="${fur}"/>
        <circle cx="150" cy="155" r="${74 * sc}" fill="${fur}"/>
        <circle cx="150" cy="82" r="${before ? 36 : 42}" fill="${fur}"/>
        <ellipse cx="150" cy="190" rx="${34 * sc}" ry="${26 * sc}" fill="${a.fur === '#FFFFFF' || a.fur === '#FBF7F0' ? '#F6EFE4' : a.shade}" opacity=".9"/>
        ${eyes(150, 30, 7.5)}${noseEl(178)}${mouth(188)}
        ${before ? '' : `<path d="M150 82 l-30 -16 q-8 16 0 30 z M150 82 l30 -16 q8 16 0 30 z" fill="${a.bow}"/><circle cx="150" cy="82" r="8" fill="${a.bow}"/>`}`;
    } else if (a.type === 'floppy') {
      const messy = before ? tufts(150, 150, 66, 18, fur, rand, 20) + `<path d="M70 150 q-10 70 8 110 M230 150 q10 70 -8 110" stroke="${a.ear}" stroke-width="10" stroke-linecap="round" fill="none" stroke-dasharray="3 12"/>` : '';
      body = `
        <ellipse cx="150" cy="298" rx="92" ry="62" fill="${fur}"/>
        ${messy}
        <ellipse cx="82" cy="170" rx="${before ? 30 : 28}" ry="${before ? 70 : 64}" fill="${a.ear}" transform="rotate(8 82 170)"/>
        <ellipse cx="218" cy="170" rx="${before ? 30 : 28}" ry="${before ? 70 : 64}" fill="${a.ear}" transform="rotate(-8 218 170)"/>
        <circle cx="150" cy="148" r="66" fill="${fur}"/>
        <ellipse cx="150" cy="188" rx="40" ry="32" fill="${before ? '#E4CDAE' : '#F6E4C9'}"/>
        ${eyes(144, 28, 8)}${noseEl(176)}${mouth(186)}
        ${before ? '' : `<path d="M112 238 q38 22 76 0 l-8 28 h-60z" fill="#E8503F"/>`}`;
    } else if (a.type === 'schnauzer') {
      const messy = before ? tufts(150, 170, 74, 18, fur, rand, 20) : '';
      body = `
        <ellipse cx="150" cy="300" rx="90" ry="60" fill="${fur}"/>
        ${messy}
        <path d="M78 96 l-6 -42 l44 26z M222 96 l6 -42 l-44 26z" fill="${a.shade}"/>
        <rect x="82" y="84" width="136" height="120" rx="46" fill="${fur}"/>
        <path d="M96 128 h50 v16 h-50z M154 128 h50 v16 h-50z" fill="${a.shade}" transform="rotate(${before ? -6 : 0} 150 134)"/>
        <path d="M96 186 Q150 276 204 186 Q150 168 96 186z" fill="${before ? a.shade : '#F2F2F2'}"/>
        ${before ? tufts(150, 232, 42, 10, a.shade, rand, 14) : ''}
        ${eyes(160, 30, 7.5)}${noseEl(188)}
        ${before ? '' : `<circle cx="150" cy="268" r="0"/>`}`;
    } else { // cat
      const messy = before ? tufts(150, 160, 84, 22, fur, rand, 20) : '';
      body = `
        <ellipse cx="150" cy="300" rx="92" ry="64" fill="${fur}"/>
        ${messy}
        <path d="M70 120 L72 40 L132 82z M230 120 L228 40 L168 82z" fill="${fur}"/>
        <path d="M82 104 L84 62 L116 86z M218 104 L216 62 L184 86z" fill="#F4B6BE"/>
        <ellipse cx="150" cy="156" rx="82" ry="70" fill="${fur}"/>
        <ellipse cx="150" cy="190" rx="34" ry="24" fill="${before ? '#E4DCCD' : '#FFF9F0'}"/>
        <ellipse cx="116" cy="146" rx="13" ry="15" fill="${a.eye}"/><ellipse cx="184" cy="146" rx="13" ry="15" fill="${a.eye}"/>
        <ellipse cx="116" cy="146" rx="4.5" ry="12" fill="#2B2420"/><ellipse cx="184" cy="146" rx="4.5" ry="12" fill="#2B2420"/>
        <path d="M144 172 h12 l-6 8z" fill="#E88A98"/>
        <path d="M150 180 q-10 12 -20 4 M150 180 q10 12 20 4" fill="none" stroke="#2B2420" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M60 170 l42 6 M60 186 l42 -2 M240 170 l-42 6 M240 186 l-42 -2" stroke="#2B2420" stroke-width="2" opacity=".5" stroke-linecap="round"/>
        ${before ? '' : `<path d="M114 252 q36 18 72 0 l-6 22 h-60z" fill="#2F8F83"/>`}`;
    }
    const sparkle = before ? '' : `<g fill="#fff" opacity=".95"><path d="M250 56l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/><path d="M52 232l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g>`;
    return `<svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${item.title}">
      <defs><radialGradient id="${bgId}" cx="50%" cy="38%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="${a.bg}"/></radialGradient></defs>
      <rect width="300" height="300" fill="${a.bg}"/><rect width="300" height="300" fill="url(#${bgId})"/>
      ${body}${sparkle}
      ${before ? '<rect width="300" height="300" fill="#6b625a" opacity=".10"/>' : ''}</svg>`;
  }

  const layer = (item, state) => {
    const src = state === 'before' ? item.before : item.img;
    if (src) return `<img src="${src}" alt="${item.title} — ${state === 'before' ? 'לפני' : 'אחרי'}" loading="lazy">`;
    return portrait(item, state);
  };

  /* ---------- בניית הגריד ---------- */
  function build() {
    const grid = document.querySelector('#gallery-grid');
    if (!grid) return;
    grid.innerHTML = ITEMS.map((it, i) => `
      <button class="g-card${it.big ? ' g-big' : ''}${it.wide ? ' g-wide' : ''} reveal" data-kind="${it.kind}" data-i="${i}" style="transition-delay:${(i % 4) * 70}ms" aria-label="${it.title} — ${it.service}">
        <span class="g-art">${layer(it, 'after')}</span>
        <span class="g-badge">${it.kind === 'cat' ? '🐱' : '🐶'} לפני / אחרי</span>
        <span class="g-cap"><strong>${it.title}</strong><small>${it.service}</small></span>
      </button>`).join('');

    document.querySelectorAll('.g-filter').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('.g-filter').forEach((x) => x.classList.toggle('active', x === b));
      const f = b.dataset.filter;
      grid.querySelectorAll('.g-card').forEach((c) => c.classList.toggle('hide', f !== 'all' && c.dataset.kind !== f));
    }));
    grid.addEventListener('click', (e) => { const c = e.target.closest('.g-card'); if (c) openBox(+c.dataset.i); });
    grid.querySelectorAll('.reveal').forEach((el) => { if ('IntersectionObserver' in window) return; el.classList.add('in'); });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.1 });
      grid.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    }
  }

  /* ---------- תצוגת הגדלה עם סליידר לפני/אחרי ---------- */
  let box, cur = 0;
  function visible() { return [...document.querySelectorAll('#gallery-grid .g-card:not(.hide)')].map((c) => +c.dataset.i); }
  function openBox(i) {
    cur = i;
    if (!box) {
      box = document.createElement('div');
      box.className = 'lightbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
      document.body.appendChild(box);
      box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('[data-close]')) closeBox(); if (e.target.closest('[data-next]')) step(1); if (e.target.closest('[data-prev]')) step(-1); });
      document.addEventListener('keydown', (e) => { if (!box.classList.contains('open')) return; if (e.key === 'Escape') closeBox(); if (e.key === 'ArrowLeft') step(1); if (e.key === 'ArrowRight') step(-1); });
    }
    const it = ITEMS[i];
    box.innerHTML = `
      <div class="lb-panel">
        <button class="lb-x" data-close aria-label="סגירה">✕</button>
        <div class="ba" style="--pos:50%">
          <div class="ba-layer ba-after">${layer(it, 'after')}</div>
          <div class="ba-layer ba-before">${layer(it, 'before')}</div>
          <span class="ba-tag ba-tag-b">לפני</span><span class="ba-tag ba-tag-a">אחרי</span>
          <div class="ba-handle"><span>⇆</span></div>
          <input type="range" min="0" max="100" value="50" aria-label="השוואת לפני ואחרי">
        </div>
        <div class="lb-info">
          <div><h3>${it.title}</h3><p>${it.service}${it.img ? '' : ' · <em>איור להמחשה — כאן יופיעו תמונות העבודות של גילי</em>'}</p></div>
          <a class="btn btn-primary" href="booking.html">קבעו תור לטיפול כזה</a>
        </div>
        <button class="lb-nav lb-prev" data-prev aria-label="הקודם">›</button><button class="lb-nav lb-next" data-next aria-label="הבא">‹</button>
      </div>`;
    const ba = box.querySelector('.ba'), range = ba.querySelector('input');
    range.addEventListener('input', () => ba.style.setProperty('--pos', range.value + '%'));
    box.classList.add('open'); document.body.classList.add('no-scroll');
    range.focus({ preventScroll: true });
  }
  function step(d) { const v = visible(); const idx = v.indexOf(cur); openBox(v[(idx + d + v.length) % v.length]); }
  function closeBox() { box.classList.remove('open'); document.body.classList.remove('no-scroll'); }

  document.addEventListener('DOMContentLoaded', build);
  window.Gili = Object.assign(window.Gili || {}, { gallery: { ITEMS, portrait } });
})();

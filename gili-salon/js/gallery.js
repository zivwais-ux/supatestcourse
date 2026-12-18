/* ============================================================
   גלריית עבודות — תמונות אמיתיות מהמספרה, פריסת בנטו,
   תצוגת הגדלה עם סליידר לפני/אחרי.

   להוספת תמונה: מניחים קובץ ב-assets/img/ ומוסיפים פריט ל-ITEMS.
   פריט לפני/אחרי מקבל גם  before: '...'.
   ============================================================ */
(function () {
  const ITEMS = [
    { id: 'a', area: 'a', kind: 'dog', title: 'פודל טוי אדמוני', service: 'תספורת טדי בר', img: 'assets/img/red-poodle.jpg' },
    { id: 'b', area: 'b', kind: 'dog', title: 'רועה אוסטרלי', service: 'רחצה, דילול והברשה', img: 'assets/img/aussie.jpg', pos: '50% 30%' },
    { id: 'c', area: 'c', kind: 'dog', title: 'פודל טוי', service: 'לפני ואחרי · תספורת מלאה', img: 'assets/img/red-after.jpg', before: 'assets/img/red-before.jpg', pos: '100% 50%' },
    { id: 'd', area: 'd', kind: 'dog', title: 'ביישון ופודל', service: 'לפני ואחרי · זוג מתוקים', img: 'assets/img/duo-after.jpg', before: 'assets/img/duo-before.jpg', pos: '50% 22%', flip: true },
    { id: 'e', area: 'e', kind: 'dog', title: 'שיבה אינו', service: 'רחצה, ייבוש והברשה', img: 'assets/img/shiba.jpg', pos: '55% 60%' },
    { id: 'f', area: 'f', kind: 'cat', title: 'בריטי כחול', service: 'טיפוח וגזירה לחתולים', img: 'assets/img/cat-gray.jpg', pos: '50% 35%' },
    { id: 'g', area: 'g', kind: 'dog', title: 'מלטיפו', service: 'תספורת טדי בר', img: 'assets/img/maltipoo.jpg', pos: '50% 35%' },
    { id: 'h', area: 'h', kind: 'dog', title: 'יצא מאושר', service: 'רחצה וטיפוח', img: 'assets/img/black-dog-sit.jpg', pos: '50% 25%' },
    { id: 'i', area: 'i', kind: 'cat', title: 'סקוטיש פולד', service: 'טיפוח וגזירה לחתולים', img: 'assets/img/cat-fold.jpg', pos: '50% 38%' },
    { id: 'j', area: 'j', kind: 'dog', title: 'פודל משמש', service: 'לפני ואחרי · עיצוב פנים וגוף', img: 'assets/img/apricot-after.jpg', before: 'assets/img/apricot-before.jpg', pos: '50% 40%', flip: true },
    { id: 'k', area: 'k', kind: 'dog', title: 'זנב מכשכש', service: 'אחרי הביקור אצל גילי', img: 'assets/img/black-dog-stand.jpg', pos: '50% 28%' }
  ];

  const esc = (s) => String(s).replace(/"/g, '&quot;');

  let loopN = 0;
  const tilesHTML = () => (loopN = 0, ITEMS.map((it, i) => `
      <button class="tile reveal${it.before ? ' tile-loop' : ''}" style="grid-area:${it.area};transition-delay:${(i % 3) * 80}ms" data-i="${i}" aria-label="${esc(it.title)} — ${esc(it.service)}">
        <img src="${it.img}" srcset="${Gili.srcset(it.img)}" sizes="${it.area === 'b' || it.area === 'k' ? '(max-width: 1080px) 100vw, 50vw' : '(max-width: 1080px) 50vw, 25vw'}" alt="${esc(it.title)}, ${esc(it.service)} — המספריים של גילי, מודיעין" loading="lazy" decoding="async" style="object-position:${it.pos || '50% 50%'}">
        ${it.before ? `<img class="loop-before" src="${it.before}" srcset="${Gili.srcset(it.before)}" sizes="(max-width: 1080px) 50vw, 25vw" alt="${esc(it.title)} לפני הטיפול" loading="lazy" decoding="async" style="object-position:${it.pos || '50% 50%'};animation-delay:${-(loopN++) * 2}s">
        <span class="loop-tag" aria-hidden="true" style="--d:${-(loopN - 1) * 2}s"><b class="t-before">לפני</b><b class="t-after">אחרי</b></span>` : ''}
        <span class="tile-cap"><strong>${it.title}</strong><small>${it.service}</small></span>
        <span class="tile-zoom" aria-hidden="true">+</span>
      </button>`).join('')) + `
      <a class="tile tile-cta reveal" style="grid-area:x" href="booking.html">
        <img src="assets/brand/logo-white-nophone.webp" alt="" aria-hidden="true" loading="lazy" width="520" height="244">
        <span><strong>הכלב שלכם הבא בגלריה?</strong><small>קבעו תור אונליין ←</small></span>
      </a>`;

  function build() {
    const grid = document.querySelector('#gallery-grid');
    if (!grid) return;
    if (!grid.querySelector('.tile')) grid.innerHTML = tilesHTML(); // תוכן שהוטמע מראש לא נבנה מחדש
    grid.addEventListener('click', (e) => { const t = e.target.closest('button.tile'); if (t) open(+t.dataset.i); });
  }

  /* ---------- לייטבוקס ---------- */
  let box, cur = 0;
  function open(i) {
    cur = (i + ITEMS.length) % ITEMS.length;
    if (!box) {
      box = document.createElement('div');
      box.className = 'lightbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'תצוגת תמונה');
      document.body.appendChild(box);
      box.addEventListener('click', (e) => {
        if (e.target === box || e.target.closest('[data-close]')) close();
        else if (e.target.closest('[data-next]')) open(cur + 1);
        else if (e.target.closest('[data-prev]')) open(cur - 1);
      });
      document.addEventListener('keydown', (e) => {
        if (!box.classList.contains('open')) return;
        if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') open(cur + 1); if (e.key === 'ArrowRight') open(cur - 1);
      });
    }
    const it = ITEMS[cur];
    const media = it.before
      ? `<div class="ba ba-lb${it.flip ? ' flip' : ''}" style="--pos:50%">
          <div class="ba-layer ba-after"><img src="${it.img}" srcset="${Gili.srcset(it.img)}" sizes="(max-width: 860px) 100vw, 800px" alt="${esc(it.title)} — אחרי"></div>
          <div class="ba-layer ba-before"><img src="${it.before}" srcset="${Gili.srcset(it.before)}" sizes="(max-width: 860px) 100vw, 800px" alt="${esc(it.title)} — לפני"></div>
          <div class="ba-handle"><span>⇆</span></div>
          <input type="range" min="0" max="100" value="50" aria-label="השוואת לפני ואחרי"></div>`
      : `<div class="lb-img"><img src="${it.img}" srcset="${Gili.srcset(it.img)}" sizes="(max-width: 860px) 100vw, 800px" alt="${esc(it.title)}"></div>`;
    box.innerHTML = `
      <div class="lb-panel">
        <button class="lb-x" data-close aria-label="סגירה">✕</button>
        ${media}
        <div class="lb-info">
          <div><h3>${it.title}</h3><p>${it.service}</p></div>
          <a class="btn btn-primary" href="booking.html">קבעו תור</a>
        </div>
        <button class="lb-nav lb-prev" data-prev aria-label="הקודם">›</button>
        <button class="lb-nav lb-next" data-next aria-label="הבא">‹</button>
        <span class="lb-count">${cur + 1} / ${ITEMS.length}</span>
      </div>`;
    const ba = box.querySelector('.ba');
    if (ba) bindBA(ba);
    box.classList.add('open'); document.body.classList.add('no-scroll');
  }
  function close() { box.classList.remove('open'); document.body.classList.remove('no-scroll'); }

  /** סליידר לפני/אחרי: גרירה, מקלדת, ואנימציית "רמז" קצרה כשנכנס למסך */
  function bindBA(ba, hint) {
    const r = ba.querySelector('input');
    const set = (v) => { ba.style.setProperty('--pos', v + '%'); r.value = v; };
    r.addEventListener('input', () => { ba.classList.add('touched'); ba.classList.remove('anim'); set(r.value); });
    if (hint && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => {
        if (!es[0].isIntersecting || ba.classList.contains('touched')) return;
        io.disconnect();
        const seq = [24, 76, 50]; let k = 0;
        ba.classList.add('anim');
        const t = setInterval(() => {
          if (ba.classList.contains('touched') || k >= seq.length) { clearInterval(t); setTimeout(() => ba.classList.remove('anim'), 800); return; }
          set(seq[k++]);
        }, 800);
      }, { threshold: 0.6 });
      io.observe(ba);
    }
  }

  document.addEventListener('DOMContentLoaded', build);
  window.Gili = Object.assign(window.Gili || {}, { gallery: { ITEMS, tilesHTML }, bindBA });
})();

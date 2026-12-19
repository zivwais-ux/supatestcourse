/* ============================================================
   מצגת בסגנון סטורי: פריימים מהסרטונים של גילי, מעבר רך וזום עדין,
   פסי התקדמות למעלה וכיתוב. בלי וידאו — עובד בכל מכשיר.
   Gili.story(container, slides, { caption: 'overlay' | element })
   ============================================================ */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function story(el, slides, opts = {}) {
    if (!el || !slides || !slides.length) return;
    const DUR = opts.duration || 3800;
    const overlay = opts.caption === 'overlay';
    el.classList.add('story');
    el.style.setProperty('--dur', DUR + 'ms');
    el.innerHTML = `
      <div class="st-bars">${slides.map(() => '<i><b></b></i>').join('')}</div>
      ${slides.map((s, i) => `<img class="st-img" src="${s.img}" alt="${esc(s.title)}" ${i < 2 ? '' : 'loading="lazy"'} decoding="async" style="object-position:${s.pos || '50% 40%'}">`).join('')}
      ${overlay ? '<div class="st-cap"><b></b><small></small></div>' : ''}
      <button type="button" class="st-tap st-prev" aria-label="הקודם"></button>
      <button type="button" class="st-tap st-next" aria-label="הבא"></button>`;
    const imgs = [...el.querySelectorAll('.st-img')], bars = [...el.querySelectorAll('.st-bars i')];
    const capEl = overlay ? el.querySelector('.st-cap') : opts.caption;
    let i = -1, timer = null, paused = false, visible = true;

    function show(n) {
      i = (n + slides.length) % slides.length;
      imgs.forEach((im, k) => im.classList.toggle('on', k === i));
      bars.forEach((b, k) => { b.className = k < i ? 'done' : k === i ? 'run' : ''; });
      // לאתחל את האנימציה של הפס הנוכחי
      const cur = bars[i]; cur.classList.remove('run'); void cur.offsetWidth; cur.classList.add('run');
      if (capEl) {
        const s = slides[i];
        capEl.classList.remove('in'); void capEl.offsetWidth;
        capEl.querySelector('b').textContent = s.title;
        capEl.querySelector('small').textContent = s.text || '';
        capEl.classList.add('in');
        const count = capEl.querySelector('.st-count'); if (count) count.textContent = `${i + 1} מתוך ${slides.length}`;
      }
      schedule();
    }
    function schedule() { clearTimeout(timer); if (!paused && visible && !reduce) timer = setTimeout(() => show(i + 1), DUR); }
    const setPaused = (p) => { paused = p; el.classList.toggle('paused', p); if (p) clearTimeout(timer); else schedule(); };

    el.querySelector('.st-next').addEventListener('click', () => show(i + 1));
    el.querySelector('.st-prev').addEventListener('click', () => show(i - 1));
    el.addEventListener('mouseenter', () => setPaused(true));
    el.addEventListener('mouseleave', () => setPaused(false));
    let x0 = null;
    el.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; setPaused(true); }, { passive: true });
    el.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - (x0 ?? 0); setPaused(false);
      if (Math.abs(dx) > 40) show(i + (dx < 0 ? -1 : 1)); // RTL: החלקה ימינה = הבא
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; el.classList.toggle('paused', !visible || paused); if (visible) schedule(); else clearTimeout(timer); }, { threshold: 0.25 }).observe(el);
    }
    // טעינה מוקדמת של כל הפריימים אחרי שהעמוד נטען
    window.addEventListener('load', () => imgs.forEach((im) => { im.loading = 'eager'; }), { once: true });
    show(0);
  }

  window.Gili = Object.assign(window.Gili || {}, { story });
})();

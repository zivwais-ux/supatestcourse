/* ============================================================
   מצגת "גילי בפעולה" על כל רוחב האזור, ו"ביקורות מתחלפות" בבאנר.
   רק תמונות ו-CSS — בלי וידאו, כך שזה עובד בכל מכשיר ובכל חיבור.
   ============================================================ */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /** מצגת: רקע מטושטש על כל האזור + תמונה חדה + כיתוב + פסי התקדמות */
  function show(root, slides, opts = {}) {
    if (!root || !slides || !slides.length) return;
    const DUR = opts.duration || 4200;
    const bg = root.querySelector('.show-bg'), media = root.querySelector('.show-media'), cap = root.querySelector('.show-cap'), barsEl = root.querySelector('.show-bars');
    root.style.setProperty('--dur', DUR + 'ms');
    bg.innerHTML = slides.map((s) => `<img src="${s.blur}" alt="" aria-hidden="true" decoding="async">`).join('');
    media.innerHTML = slides.map((s, i) => `<img src="${s.img}" alt="${esc(s.title)}" decoding="async" ${i < 2 ? '' : 'loading="lazy"'} style="object-position:${s.pos || '50% 40%'}">`).join('');
    barsEl.innerHTML = slides.map((_, i) => `<button type="button" aria-label="תמונה ${i + 1}"><b></b></button>`).join('');
    const bgs = [...bg.children], imgs = [...media.children], bars = [...barsEl.children];
    let i = -1, timer = null, paused = false, visible = true;

    function go(n) {
      i = (n + slides.length) % slides.length;
      [bgs, imgs].forEach((set) => set.forEach((el, k) => el.classList.toggle('on', k === i)));
      bars.forEach((b, k) => { b.className = k < i ? 'done' : ''; });
      void bars[i].offsetWidth; bars[i].className = 'run';
      const s = slides[i];
      cap.classList.remove('in'); void cap.offsetWidth;
      cap.querySelector('.show-count').textContent = `${i + 1} מתוך ${slides.length}`;
      cap.querySelector('b').textContent = s.title;
      cap.querySelector('small').textContent = s.text || '';
      cap.classList.add('in');
      // טוענים מראש את התמונה הבאה
      const nx = imgs[(i + 1) % imgs.length]; if (nx.loading === 'lazy') nx.loading = 'eager';
      tick();
    }
    function tick() { clearTimeout(timer); if (!paused && visible && !reduce) timer = setTimeout(() => go(i + 1), DUR); }
    const pause = (p) => { paused = p; root.classList.toggle('paused', p || !visible); tick(); };

    barsEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) go(bars.indexOf(b)); });
    root.querySelector('.show-next').addEventListener('click', () => go(i + 1));
    root.querySelector('.show-prev').addEventListener('click', () => go(i - 1));
    media.addEventListener('mouseenter', () => pause(true));
    media.addEventListener('mouseleave', () => pause(false));
    let x0 = null;
    media.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    media.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - (x0 ?? 0); if (Math.abs(dx) > 40) go(i + (dx > 0 ? 1 : -1)); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; root.classList.toggle('paused', paused || !visible); tick(); }, { threshold: 0.2 }).observe(root);
    }
    document.addEventListener('visibilitychange', () => { visible = !document.hidden; tick(); });
    go(0);
  }

  /** כרטיס ביקורות מתחלפות (בבאנר) */
  function quotes(el, list, every = 5200) {
    if (!el || !list || !list.length) return;
    const q = el.querySelector('blockquote'), who = el.querySelector('.hr-who');
    let i = 0;
    const set = () => {
      const r = list[i % list.length];
      el.classList.remove('in'); void el.offsetWidth;
      q.textContent = r.text; who.textContent = `${r.name} · ביקורת בגוגל`;
      el.classList.add('in'); i++;
    };
    set();
    if (!reduce && list.length > 1) setInterval(() => { if (!document.hidden) set(); }, every);
  }

  window.Gili = Object.assign(window.Gili || {}, { show, quotes });
})();

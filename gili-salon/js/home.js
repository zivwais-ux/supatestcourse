/* דף הבית: באנר (סליידשו / סרטון), סרטוני פייסבוק, שירותים, לפני/אחרי */
(function () {
  const C = window.GILI_CONFIG;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dur = (m) => ({ 60: 'כשעה', 90: 'כשעה וחצי', 120: 'כשעתיים', 150: 'כשעתיים וחצי' }[m] || `כ-${m} דק׳`);
  const fbSrc = (href, w = 267, h = 476) =>
    `https://www.facebook.com/plugins/video.php?height=${h}&href=${encodeURIComponent(href)}&show_text=false&width=${w}&t=0&autoplay=true&mute=1&loop=1`;
  const fbFrame = (href, eager) =>
    `<iframe src="${fbSrc(href)}" title="סרטון מהמספריים של גילי" ${eager ? '' : 'loading="lazy"'} scrolling="no" frameborder="0" allowfullscreen allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"></iframe>`;

  /* ----- באנר: Ken Burns בין תמונות אמיתיות ----- */
  function heroSlides() {
    const imgs = [...document.querySelectorAll('.kb img')], hero = document.querySelector('.hero');
    if (imgs.length < 2 || reduce) return;
    let i = 0;
    // תמונה הבאה נטענת רק כשמגיע תורה
    const warm = (n) => { const im = imgs[n]; if (im.dataset.src) { im.srcset = im.dataset.srcset || ''; im.src = im.dataset.src; delete im.dataset.src; } };
    warm(1);
    setInterval(() => {
      if (document.hidden || (hero && hero.classList.contains('off'))) return; // לא מחליפים כשלא רואים
      imgs[i].classList.remove('on');
      i = (i + 1) % imgs.length;
      warm(i); warm((i + 1) % imgs.length);
      imgs[i].classList.add('on');
    }, 5200);
  }

  /* ----- אם יועלה assets/video/hero.mp4 הוא יחליף את הסליידשו ----- */
  function heroVideo() {
    const v = document.querySelector('.hero-video');
    if (!v || !C.heroVideo) return;
    v.innerHTML = `<source src="${C.heroVideo}" type="video/mp4">`; v.preload = 'metadata';
    v.addEventListener('loadeddata', () => { v.hidden = false; document.querySelector('.hero').classList.add('has-video'); if (!reduce) v.play().catch(() => {}); });
    v.querySelector('source').addEventListener('error', () => { v.hidden = true; });
    v.load();
  }

  /* ----- סרטוני פייסבוק במסגרות טלפון ----- */
  function reels() {
    const list = C.reels || [];
    const vid = (src, poster, preload) => `<video class="reel-video" muted loop playsinline autoplay preload="${preload}" poster="${poster}" aria-label="סרטון מהמספרה של גילי"><source src="${src}" type="video/mp4"></video>`;
    const play = (v) => { v.muted = true; const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    // מנגן כשהסרטון במסך (מתחיל לטעון מעט לפני), עוצר כשהוא יוצא; ממשיך לבד אם הדפדפן עצר אותו
    const watch = (videos) => {
      videos.forEach((v) => {
        v.addEventListener('pause', () => { if (v.dataset.vis === '1' && !document.hidden) setTimeout(() => play(v), 400); });
        v.addEventListener('stalled', () => { if (v.dataset.vis === '1') { v.load(); play(v); } });
        v.addEventListener('click', () => (v.paused ? play(v) : null)); // אם מצב חיסכון בסוללה חסם ניגון — נגיעה בסרטון מפעילה
      });
      if (!('IntersectionObserver' in window)) { videos.forEach((v) => { v.dataset.vis = '1'; v.preload = 'auto'; play(v); }); return; }
      const near = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && e.target.preload === 'none') { e.target.preload = 'auto'; e.target.load(); } }), { rootMargin: '900px 900px' });
      const vis = new IntersectionObserver((es) => es.forEach((e) => {
        const v = e.target;
        v.dataset.vis = e.isIntersecting ? '1' : '0';
        if (e.isIntersecting) { if (v.preload === 'none') { v.preload = 'auto'; v.load(); } play(v); } else v.pause();
      }), { threshold: 0.2 });
      videos.forEach((v) => { near.observe(v); vis.observe(v); });
    };
    document.addEventListener('visibilitychange', () => { if (!document.hidden) document.querySelectorAll('video.reel-video').forEach((v) => { if (v.dataset.vis === '1') play(v); }); });

    const hero = document.querySelector('[data-reel]');
    if (hero && list[0] && getComputedStyle(hero.parentElement).display !== 'none') {
      hero.querySelector('.phone-screen').innerHTML = vid(C.heroReel || list[0].src, list[0].poster, 'auto');
      const v = hero.querySelector('video'); play(v); watch([v]);
    }
    const row = document.getElementById('reel-row');
    if (!row) return;
    row.innerHTML = list.map((r, i) => `
      <div class="phone reel reveal" style="transition-delay:${i * 90}ms">
        <div class="phone-notch"></div>
        <div class="phone-screen">${vid(r.src, r.poster, 'none')}</div>
      </div>`).join('');
    watch([...row.querySelectorAll('video')]);
  }

  /* ----- כרטיסי שירותים ----- */
  function services() {
    const wrap = document.getElementById('service-cards');
    if (!wrap) return;
    if (!wrap.querySelector('.menu-item')) wrap.innerHTML = servicesHTML();
  }
  function servicesHTML() {
    return C.services.map((s, i) => `
      <li class="reveal" style="transition-delay:${i * 60}ms"><a class="menu-item" href="booking.html?service=${s.id}">
        <span class="m-ico">${Gili.icon(s.icon)}</span>
        <span class="m-body"><b>${s.name}</b><small>${s.desc}</small></span>
        <span class="m-meta">${s.pet === 'cat' ? 'חתולים' : 'כלבים'}<br>${dur(s.duration)}</span>
        <span class="m-go"><span>לקביעת תור</span>${Gili.icon('arrow')}</span>
      </a></li>`).join('');
  }

  /* ----- ביקורות (מוצגות רק ביקורות אמיתיות מתוך config.reviews) ----- */
  function reviews() {
    const box = document.getElementById('rv-list'), list = C.reviews || [];
    const sec = document.querySelector('.reviews');
    if (!box) return;
    if (!list.length) { sec.classList.add('rv-empty'); return; }
    if (!box.querySelector('.rv')) box.innerHTML = reviewsHTML(list);
    const more = document.getElementById('rv-more');
    if (more && list.length > 6) { more.hidden = false; more.onclick = () => { sec.classList.add('rv-all'); box.querySelectorAll('.rv-extra').forEach((el) => el.classList.add('in')); more.hidden = true; }; }
  }
  function reviewsHTML(list) {
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    return list.map((r, i) => `
      <figure class="rv reveal ${i >= 6 ? 'rv-extra' : ''}" style="transition-delay:${(i % 3) * 80}ms">
        <span class="rv-stars" aria-label="${r.stars || 5} מתוך 5">${'★'.repeat(r.stars || 5)}</span>
        <blockquote>${esc(r.text)}</blockquote>
        <figcaption><span class="avatar">${esc((r.name || '?').trim()[0])}</span><span><b>${esc(r.name)}</b><small>${esc(r.when || '')} · ביקורת בגוגל</small></span></figcaption>
      </figure>`).join('');
  }

  /* ----- סליידר לפני/אחרי מרכזי + החלפת דוגמה ----- */
  const PAIRS = {
    red: { a: 'assets/img/red-after.jpg', b: 'assets/img/red-before.jpg', t: 'פודל טוי' },
    duo: { a: 'assets/img/duo-after.jpg', b: 'assets/img/duo-before.jpg', t: 'ביישון ופודל', flip: true }
  };
  function transform() {
    const ba = document.getElementById('ba-hero');
    if (!ba) return;
    Gili.bindBA(ba, true);
    document.querySelectorAll('[data-pair]').forEach((btn) => btn.addEventListener('click', () => {
      const p = PAIRS[btn.dataset.pair];
      document.querySelectorAll('[data-pair]').forEach((x) => { x.classList.toggle('active', x === btn); x.setAttribute('aria-pressed', x === btn); });
      ba.classList.add('swap');
      setTimeout(() => {
        ba.querySelector('.ba-after img').srcset = Gili.srcset(p.a); ba.querySelector('.ba-after img').src = p.a; ba.querySelector('.ba-after img').alt = p.t + ' אחרי';
        ba.querySelector('.ba-before img').srcset = Gili.srcset(p.b); ba.querySelector('.ba-before img').src = p.b; ba.querySelector('.ba-before img').alt = p.t + ' לפני';
        ba.classList.toggle('flip', !!p.flip); ba.style.setProperty('--pos', '50%'); ba.querySelector('input').value = 50;
        ba.classList.remove('swap');
      }, 250);
    }));
  }

  /* ----- תצוגה מתחלפת לכותרת אחרי הגלילה + פרלקסה עדינה ----- */
  function parallax() {
    // רק במחשב עם עכבר — בנייד ובטאבלט זה מיותר וגורם לקפיצות בגלילה
    if (reduce || !window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1081px)').matches) return;
    const media = document.querySelector('.hero-media'); if (!media) return;
    let ticking = false;
    const run = () => { ticking = false; const y = window.scrollY; if (y < window.innerHeight) media.style.transform = `translate3d(0, ${y * 0.25}px, 0)`; };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
  }

  /* ----- התור הפנוי הקרוב (מחושב מהיומן האמיתי) ----- */
  async function nextFree() {
    const el = document.getElementById('next-free'); if (!el || !window.Gili.db) return;
    const U = Gili.util, svc = C.services[0], today = new Date(); today.setHours(0, 0, 0, 0);
    try {
      await Gili.db.blocked();
      for (let i = 0; i < C.booking.daysAhead; i++) {
        const d = new Date(today); d.setDate(today.getDate() + i);
        if (!C.booking.openDays.includes(d.getDay())) continue;
        const key = U.dateKey(d), slot = U.slotsFor(d, svc.id, await Gili.db.bookedRanges(key)).find((x) => x.free);
        if (!slot) continue;
        const day = i === 0 ? 'היום' : i === 1 ? 'מחר' : `יום ${U.DAYS[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}`;
        document.getElementById('nf-text').textContent = `${day} בשעה ${slot.time}`;
        el.href = `booking.html?service=${svc.id}&date=${key}&time=${slot.time}`;
        el.hidden = false;
        return;
      }
    } catch (e) { /* בלי נתונים — פשוט לא מציגים */ }
  }

  /* ----- כפתור קביעת תור צף (מחשב) ----- */
  function floatBook() {
    const fb = document.getElementById('float-book'), fin = document.querySelector('.final-cta, .site-footer');
    if (!fb) return;
    let finalInView = false;
    if (fin && 'IntersectionObserver' in window) new IntersectionObserver((es) => { finalInView = es.some((e) => e.isIntersecting); upd(); }).observe(fin);
    const upd = () => fb.classList.toggle('show', window.scrollY > window.innerHeight * 0.75 && !finalInView);
    window.addEventListener('scroll', upd, { passive: true }); upd();
  }

  window.Gili = Object.assign(window.Gili || {}, { home: { servicesHTML, reviewsHTML } });

  document.addEventListener('DOMContentLoaded', () => {
    services(); reels(); reviews(); transform(); nextFree(); floatBook(); heroSlides(); heroVideo(); parallax();
    requestAnimationFrame(() => document.body.classList.add('loaded'));
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
    document.querySelectorAll('.reveal:not(.in)').forEach((el) => io.observe(el));
  });
})();

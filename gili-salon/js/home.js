/* דף הבית: באנר (סליידשו / סרטון), סרטוני פייסבוק, שירותים, לפני/אחרי */
(function () {
  const C = window.GILI_CONFIG;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dur = (m) => ({ 60: 'כשעה', 90: 'כשעה וחצי', 120: 'כשעתיים', 150: 'כשעתיים וחצי' }[m] || `כ-${m} דק׳`);
  const fbSrc = (href, w = 267, h = 476) =>
    `https://www.facebook.com/plugins/video.php?height=${h}&href=${encodeURIComponent(href)}&show_text=false&width=${w}&t=0&autoplay=true&mute=1`;
  const fbFrame = (href, eager) =>
    `<iframe src="${fbSrc(href)}" title="סרטון מהמספריים של גילי" ${eager ? '' : 'loading="lazy"'} scrolling="no" frameborder="0" allowfullscreen allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"></iframe>`;

  /* ----- באנר: Ken Burns בין תמונות אמיתיות ----- */
  function heroSlides() {
    const imgs = [...document.querySelectorAll('.kb img')];
    if (imgs.length < 2 || reduce) return;
    let i = 0;
    setInterval(() => {
      imgs[i].classList.remove('on');
      i = (i + 1) % imgs.length;
      imgs[i].classList.add('on');
    }, 5200);
  }

  /* ----- אם יועלה assets/video/hero.mp4 הוא יחליף את הסליידשו ----- */
  function heroVideo() {
    const v = document.querySelector('.hero-video');
    if (!v) return;
    v.addEventListener('loadeddata', () => { v.hidden = false; document.querySelector('.hero').classList.add('has-video'); if (!reduce) v.play().catch(() => {}); });
    v.querySelector('source').addEventListener('error', () => { v.hidden = true; });
    v.load();
  }

  /* ----- סרטוני פייסבוק במסגרות טלפון ----- */
  function reels() {
    const list = C.reels || [];
    document.querySelectorAll('[data-reel]').forEach((ph) => {
      const href = list[+ph.dataset.reel]; if (!href) return;
      ph.querySelector('.phone-screen').innerHTML = fbFrame(href, true);
    });
    const row = document.getElementById('reel-row');
    if (!row) return;
    row.innerHTML = list.map((href, i) => `
      <div class="phone reel reveal" style="transition-delay:${i * 90}ms">
        <div class="phone-notch"></div>
        <div class="phone-screen">${fbFrame(href)}</div>
      </div>`).join('');
  }

  /* ----- כרטיסי שירותים ----- */
  function services() {
    const wrap = document.getElementById('service-cards');
    if (!wrap) return;
    wrap.innerHTML = C.services.map((s, i) => `
      <a class="card reveal" href="booking.html?service=${s.id}" style="transition-delay:${(i % 3) * 80}ms">
        <span class="card-num">0${i + 1}</span>
        <span class="card-ico">${Gili.icon(s.icon)}</span>
        <h3>${s.name}</h3>
        <p>${s.desc}</p>
        <span class="card-foot">
          <span class="card-meta">${s.pet === 'cat' ? '🐱 חתולים' : '🐶 כלבים'} · ${dur(s.duration)}</span>
          <span class="card-go">לקביעת תור ${Gili.icon('arrow')}</span>
        </span>
      </a>`).join('');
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
      document.querySelectorAll('[data-pair]').forEach((x) => x.classList.toggle('active', x === btn));
      ba.classList.add('swap');
      setTimeout(() => {
        ba.querySelector('.ba-after img').src = p.a; ba.querySelector('.ba-after img').alt = p.t + ' אחרי';
        ba.querySelector('.ba-before img').src = p.b; ba.querySelector('.ba-before img').alt = p.t + ' לפני';
        ba.classList.toggle('flip', !!p.flip); ba.style.setProperty('--pos', '50%'); ba.querySelector('input').value = 50;
        ba.classList.remove('swap');
      }, 250);
    }));
  }

  /* ----- תצוגה מתחלפת לכותרת אחרי הגלילה + פרלקסה עדינה ----- */
  function parallax() {
    if (reduce) return;
    const media = document.querySelector('.hero-media');
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (media && y < window.innerHeight) media.style.transform = `translateY(${y * 0.25}px)`;
    }, { passive: true });
  }

  document.addEventListener('DOMContentLoaded', () => {
    services(); reels(); transform(); heroSlides(); heroVideo(); parallax();
    requestAnimationFrame(() => document.body.classList.add('loaded'));
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
    document.querySelectorAll('.reveal:not(.in)').forEach((el) => io.observe(el));
  });
})();

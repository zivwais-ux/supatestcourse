/* דף הבית: כרטיסי שירותים וסרטון הבאנר (אם קיים) */
(function () {
  const C = window.GILI_CONFIG;
  const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)}${m % 60 ? ':' + String(m % 60).padStart(2, '0') : ''} שעות`.replace('1 שעות', 'שעה') : `${m} דקות`);

  document.addEventListener('DOMContentLoaded', () => {
    const wrap = document.getElementById('service-cards');
    if (wrap) {
      wrap.innerHTML = C.services.map((s, i) => `
        <a class="card reveal" href="booking.html?service=${s.id}" style="transition-delay:${i * 60}ms">
          <span class="card-ico">${Gili.icon(s.icon)}</span>
          <span class="card-tag">${s.pet === 'cat' ? '🐱 חתולים' : '🐶 כלבים'}</span>
          <h3>${s.name}</h3>
          <p>${s.desc}</p>
          <span class="card-foot"><span>כ-${dur(s.duration)}</span><span class="card-go">קבעו תור ${Gili.icon('arrow')}</span></span>
        </a>`).join('');
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.1 });
      wrap.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    }

    /* אם הועלה קובץ assets/video/hero.mp4 — הוא מחליף את סצנת האנימציה בבאנר */
    const v = document.querySelector('.hero-video');
    const hero = document.querySelector('.hero');
    if (v && hero) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      v.addEventListener('loadeddata', () => {
        v.hidden = false; hero.classList.add('has-video');
        if (!reduce) v.play().catch(() => {});
      });
      v.addEventListener('error', () => { v.hidden = true; });
      v.querySelector('source').addEventListener('error', () => { v.hidden = true; });
      v.load();
    }
  });
})();

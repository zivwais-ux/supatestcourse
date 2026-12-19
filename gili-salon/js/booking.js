/* ============================================================
   אשף קביעת תור: טיפול → מועד → פרטים → אישור
   ============================================================ */
(function () {
  const C = window.GILI_CONFIG, { db, util: U } = window.Gili;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const state = { step: 1, pet: 'dog', service: null, date: null, time: null };
  const ICON = (n) => Gili.icon(n);

  const durText = (m) => ({ 60: 'כשעה', 90: 'כשעה וחצי', 120: 'כשעתיים', 150: 'כשעתיים וחצי' }[m] || `כ-${m} דק׳`);
  const fmtDate = (d) => `יום ${U.DAYS[d.getDay()]}, ${d.getDate()}.${d.getMonth() + 1}`;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ----- שלב 1: טיפול ----- */
  function renderServices() {
    const list = C.services.filter((s) => s.pet === state.pet);
    $('#svc-list').innerHTML = list.map((s, i) => `
      <button type="button" class="svc ${state.service === s.id ? 'active' : ''}" style="--i:${i}" data-id="${s.id}" role="radio" aria-checked="${state.service === s.id}">
        <span class="svc-ico">${ICON(s.icon)}</span>
        <span class="svc-body"><strong>${s.name}</strong><small>${s.desc}</small></span>
        <span class="svc-dur">${durText(s.duration)}</span>
        <span class="svc-check">${ICON('check')}</span>
      </button>`).join('');
  }
  $('#svc-list').addEventListener('click', (e) => {
    const b = e.target.closest('.svc'); if (!b) return;
    state.service = b.dataset.id; state.time = null;
    $$('.svc').forEach((x) => { const on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-checked', on); });
    updateSummary(); clearWarn();
  });
  $$('.seg-btn').forEach((b) => b.addEventListener('click', () => {
    if (state.pet === b.dataset.pet) return;
    state.pet = b.dataset.pet;
    $$('.seg-btn').forEach((x) => { x.classList.toggle('active', x === b); x.setAttribute('aria-checked', x === b); });
    if (state.service && U.svc(state.service).pet !== state.pet) { state.service = null; state.time = null; }
    renderServices(); updateSummary();
  }));

  /* ----- שלב 2: יום ושעה ----- */
  function renderDays() {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    let html = '', k = 0;
    for (let i = 0; i < C.booking.daysAhead; i++) {
      const d = new Date(today); d.setDate(today.getDate() + i);
      const key = U.dateKey(d), blk = U.blockedOf(key);
      const open = C.booking.openDays.includes(d.getDay()) && !blk;
      if (!C.booking.openDays.includes(d.getDay()) && i > 6) continue;
      html += `<button type="button" class="day ${open ? '' : 'closed'} ${state.date === key ? 'active' : ''}" style="--i:${k++}" data-k="${key}" ${open ? '' : 'disabled'} role="option" aria-selected="${state.date === key}" ${blk ? `title="${esc(blk.note || 'סגור')}"` : ''}>
        <small>${i === 0 ? 'היום' : i === 1 ? 'מחר' : U.DAYS[d.getDay()]}</small><b>${d.getDate()}</b><small>${open ? d.toLocaleDateString('he-IL', { month: 'short' }) : `<em>${blk ? 'חופשה' : 'סגור'}</em>`}</small></button>`;
    }
    $('#days').innerHTML = html;
  }
  $('#days').addEventListener('click', (e) => {
    const b = e.target.closest('.day'); if (!b || b.disabled) return;
    state.date = b.dataset.k; state.time = null;
    $$('.day').forEach((x) => { const on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-selected', on); });
    loadSlots(); updateSummary(); clearWarn();
  });

  async function loadSlots() {
    const box = $('#slots'), msg = $('#slots-msg');
    if (!state.date) return;
    msg.hidden = true;
    box.className = 'skeleton'; box.innerHTML = '<i></i>'.repeat(12);
    try {
      const [booked] = await Promise.all([db.bookedRanges(state.date), new Promise((r) => setTimeout(r, 350))]);
      const slots = U.slotsFor(U.parseKey(state.date), state.service, booked);
      const free = slots.filter((s) => s.free);
      box.className = 'slot-groups';
      if (!free.length) { box.innerHTML = ''; msg.hidden = false; msg.textContent = 'אין שעות פנויות ביום הזה. נסו יום אחר, או התקשרו: 052-6717724'; return; }
      const parts = [['בוקר', (t) => t < 720], ['צהריים', (t) => t >= 720 && t < 900], ['אחר הצהריים', (t) => t >= 900]];
      let k = 0;
      box.innerHTML = parts.map(([label, inPart]) => {
        const list = slots.filter((s) => inPart(U.toMin(s.time)));
        if (!list.length) return '';
        const n = list.filter((s) => s.free).length;
        return `<div class="slot-group"><p class="sg-label">${label}<span>${n ? n + ' פנויות' : 'מלא'}</span></p><div class="slots">${list.map((s) => `<button type="button" class="slot ${state.time === s.time ? 'active' : ''}" style="--i:${k++}" data-t="${s.time}" ${s.free ? '' : 'disabled'} role="option" aria-selected="${state.time === s.time}" ${s.free ? '' : 'aria-label="' + s.time + ' תפוס"'}>${s.time}</button>`).join('')}</div></div>`;
      }).join('');
    } catch (err) {
      box.className = 'slots'; box.innerHTML = ''; msg.hidden = false; msg.textContent = 'לא הצלחנו לטעון שעות. נסו שוב או התקשרו אלינו.';
    }
  }
  $('#slots').addEventListener('click', (e) => {
    const b = e.target.closest('.slot'); if (!b || b.disabled) return;
    state.time = b.dataset.t;
    $$('.slot').forEach((x) => { x.classList.toggle('active', x === b); x.setAttribute('aria-selected', x === b); });
    updateSummary(); clearWarn();
  });

  /* ----- מעבר בין שלבים ----- */
  function go(n) {
    const back = n < state.step;
    state.step = n;
    $$('.bstep').forEach((s) => {
      const on = +s.dataset.step === n;
      s.hidden = !on;
      if (on) { s.classList.toggle('back', back); s.style.animation = 'none'; s.offsetHeight; s.style.animation = ''; }
    });
    $$('#stepper li').forEach((li) => { const s = +li.dataset.s; li.classList.toggle('active', s === n); li.classList.toggle('done', s < n); });
    $('#step-label').textContent = `שלב ${n} מתוך 3`;
    $('#step-name').textContent = ['בחירת טיפול', 'בחירת מועד', 'פרטים ואישור'][n - 1];
    $('#stepper').style.setProperty('--p', `${(n / 3) * 100}%`);
    const top = innerWidth < 1080 ? $('#stepper').getBoundingClientRect().top + scrollY - 80 : 0;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    if (n === 2) { renderDays(); if (state.date) loadSlots(); findQuick(); }
    if (n === 3) renderMini();
    if (n === 3) setTimeout(() => $('#f-owner').focus({ preventScroll: true }), 400);
  }
  function warn(text) {
    const step = $(`.bstep[data-step="${state.step}"]`);
    let n = step.querySelector('.step-warn');
    if (!n) { n = document.createElement('p'); n.className = 'step-warn'; n.setAttribute('role', 'alert'); step.querySelector('.nav-row').before(n); }
    n.textContent = text; n.style.animation = 'none'; n.offsetHeight; n.style.animation = '';
  }
  function clearWarn() { $$('.step-warn').forEach((n) => n.remove()); }
  $$('[data-next]').forEach((b) => b.addEventListener('click', () => {
    if (state.step === 1 && !state.service) return warn('בחרו טיפול כדי להמשיך');
    if (state.step === 2 && !state.date) return warn('בחרו יום כדי להמשיך');
    if (state.step === 2 && !state.time) return warn('בחרו שעה כדי להמשיך');
    clearWarn(); go(state.step + 1);
  }));
  $$('[data-back]').forEach((b) => b.addEventListener('click', () => { clearWarn(); go(state.step - 1); }));

  /* ----- התור הפנוי הקרוב ----- */
  async function nextFree(serviceId) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    for (let i = 0; i < C.booking.daysAhead; i++) {
      const d = new Date(today); d.setDate(today.getDate() + i);
      if (!C.booking.openDays.includes(d.getDay())) continue;
      const key = U.dateKey(d), slot = U.slotsFor(d, serviceId, await db.bookedRanges(key)).find((x) => x.free);
      if (slot) return { date: key, time: slot.time, d };
    }
    return null;
  }
  async function findQuick() {
    const q = $('#quick'); q.hidden = true;
    if (!state.service) return;
    const f = await nextFree(state.service); if (!f) return;
    const today = U.dateKey(new Date()), tmr = new Date(); tmr.setDate(tmr.getDate() + 1);
    const day = f.date === today ? 'היום' : f.date === U.dateKey(tmr) ? 'מחר' : fmtDate(f.d);
    $('#quick-text').textContent = `${day} בשעה ${f.time}`;
    q.hidden = false;
    q.onclick = async () => {
      state.date = f.date; state.time = f.time; renderDays(); await loadSlots(); updateSummary(); clearWarn();
      const a = $('.day.active'); if (a) a.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
      const sl = $('.slot.active'); if (sl) setTimeout(() => sl.scrollIntoView({ block: 'center', behavior: 'smooth' }), 350);
    };
  }
  function renderMini() {
    const s = U.svc(state.service); if (!s) return;
    $('#mini-sum').innerHTML = `<span class="ms-ico">${ICON(s.icon)}</span><div><b>${s.name}</b><small>${fmtDate(U.parseKey(state.date))} · ${state.time} · ${durText(s.duration)}</small></div><button type="button" class="link" data-edit>שינוי</button>`;
    $('#mini-sum [data-edit]').onclick = () => go(2);
  }

  function setSum(id, text) {
    const el = $(id); if (el.textContent === text) return;
    el.textContent = text; el.classList.remove('flash'); el.offsetHeight; el.classList.add('flash');
  }
  function updateSummary() {
    const s = state.service && U.svc(state.service);
    setSum('#sum-service', s ? s.name : 'טרם נבחר');
    setSum('#sum-dur', s ? durText(s.duration) : '—');
    setSum('#sum-when', state.date ? `${fmtDate(U.parseKey(state.date))}${state.time ? ' · ' + state.time : ''}` : 'טרם נבחר');
    const bits = [s && s.name, state.date && state.time && `${fmtDate(U.parseKey(state.date)).replace('יום ', '')} · ${state.time}`].filter(Boolean);
    $$('[data-sum]').forEach((el) => { el.textContent = bits.join(' · '); });
  }

  /* ----- שלב 3: אימות חי ושליחה ----- */
  const rules = {
    owner: (v) => (v.trim().length >= 2 ? '' : 'נשמח לשם מלא'),
    phone: (v) => (U.validPhone(v) ? '' : 'מספר נייד ישראלי, למשל 050-1234567'),
    pet: (v) => (v.trim() ? '' : 'איך קוראים לו או לה?')
  };
  function check(input, show = true) {
    const msg = rules[input.name](input.value);
    if (show) { input.closest('.field').querySelector('.err').textContent = msg; input.classList.toggle('bad', !!msg); }
    return !msg;
  }
  ['owner', 'phone', 'pet'].forEach((n) => {
    const el = $(`#book-form [name="${n}"]`);
    el.addEventListener('blur', () => { if (el.value) check(el); });
    el.addEventListener('input', () => { if (el.classList.contains('bad')) check(el); });
  });
  $('#f-phone').addEventListener('input', (e) => {
    const d = e.target.value.replace(/\D/g, '').slice(0, 10);
    e.target.value = d.length > 3 ? d.slice(0, 3) + '-' + d.slice(3) : d;
  });

  $('#book-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const f = ev.target;
    const ok = ['owner', 'phone', 'pet'].map((n) => check(f.elements[n])).every(Boolean);
    $('[data-err-consent]').textContent = f.consent.checked ? '' : 'כדי לקבל אישור ותזכורת יש לאשר הודעות SMS';
    if (!ok || !f.consent.checked) { const bad = f.querySelector('.bad'); if (bad) bad.focus(); return; }

    const btn = $('#submit-btn'), errBox = $('#form-error');
    btn.disabled = true; btn.innerHTML = '<span class="spin"></span> קובעים את התור…'; errBox.hidden = true;
    try {
      const v = (n) => f.elements[n].value.trim();
      const [appt] = await Promise.all([
        db.create({ service: state.service, date: state.date, time: state.time,
          owner: { name: v('owner'), phone: v('phone') }, pet: { name: v('pet'), type: state.pet, breed: v('breed') }, notes: v('notes') }),
        new Promise((r) => setTimeout(r, 700))
      ]);
      showSuccess(appt);
    } catch (err) {
      errBox.textContent = err.message || 'משהו השתבש. נסו שוב או התקשרו: 052-6717724'; errBox.hidden = false;
      btn.disabled = false; btn.textContent = 'אישור וקביעת התור';
      if (/נתפסה/.test(err.message)) { state.time = null; updateSummary(); go(2); }
    }
  });

  function showSuccess(a) {
    const s = U.svc(a.service), d = U.parseKey(a.date);
    $('#book-form').hidden = true; $('#success').hidden = false;
    $$('#stepper li').forEach((li) => { li.classList.remove('active'); li.classList.add('done'); });
    $('#ok-lead').textContent = `נתראה ב${fmtDate(d)} בשעה ${a.time}. ${a.pet.name} ייצא מצוין.`;
    $('#ticket').innerHTML = [['טיפול', s.name], ['מועד', `${fmtDate(d)} · ${a.time}`], ['על שם', `${a.owner.name} · ${a.pet.name}`], ['כתובת', 'עמק החולה 32, מרכז שרבט']]
      .map(([k, v]) => `<div><small>${k}</small><b>${esc(v)}</b></div>`).join('');
    const box = $('#sms-preview');
    box.innerHTML = `<small>${db.mode === 'demo' ? 'כך תיראה הודעת ה-SMS (במצב הדגמה היא לא נשלחת בפועל)' : `נשלח SMS אל ${esc(a.owner.phone)}`}</small>
      <div class="sms-bubble typing"><i></i><i></i><i></i></div>`;
    setTimeout(() => {
      box.querySelector('.sms-bubble').outerHTML = `<div class="sms-bubble">${esc(U.smsText('confirmation', a)).replace(/052-6717724/g, '052\u20116717724')}</div><small>ויום לפני התור תגיע תזכורת.</small>`;
    }, 1500);
    $('#ics-btn').onclick = () => downloadIcs(a, s);
    $('#gcal-btn').href = gcalUrl(a, s);
    const conf = $('.confetti');
    conf.innerHTML = Array.from({ length: 22 }, (_, i) => {
      const ang = (i / 22) * Math.PI * 2, r = 120 + Math.random() * 120;
      return `<i style="--x:${Math.round(Math.cos(ang) * r)}px;--y:${Math.round(Math.sin(ang) * r - 40)}px;--r:${Math.round(Math.random() * 360)}deg;--s:${(0.6 + Math.random() * 0.7).toFixed(2)};animation-delay:${(Math.random() * 0.15).toFixed(2)}s">${Gili.pawSVG()}</i>`;
    }).join('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function gcalUrl(a, s) {
    const d = U.parseKey(a.date), [h, m] = a.time.split(':').map(Number), p = U.pad;
    const st = new Date(d); st.setHours(h, m); const en = new Date(st.getTime() + s.duration * 60000);
    const f = (x) => `${x.getFullYear()}${p(x.getMonth() + 1)}${p(x.getDate())}T${p(x.getHours())}${p(x.getMinutes())}00`;
    const q = new URLSearchParams({ action: 'TEMPLATE', text: `${s.name} — ${a.pet.name} (המספריים של גילי)`, dates: `${f(st)}/${f(en)}`, ctz: 'Asia/Jerusalem', location: C.business.address, details: 'לשינוי או ביטול: 052-6717724' });
    return 'https://calendar.google.com/calendar/render?' + q.toString();
  }

  function downloadIcs(a, s) {
    const p = U.pad, d = U.parseKey(a.date), [h, m] = a.time.split(':').map(Number);
    const st = new Date(d); st.setHours(h, m); const en = new Date(st.getTime() + s.duration * 60000);
    const f = (x) => `${x.getFullYear()}${p(x.getMonth() + 1)}${p(x.getDate())}T${p(x.getHours())}${p(x.getMinutes())}00`;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Gili Scissors//HE', 'BEGIN:VEVENT', `UID:${a.id}@gili`, `DTSTAMP:${f(new Date())}`,
      `DTSTART:${f(st)}`, `DTEND:${f(en)}`, `SUMMARY:${s.name} — ${a.pet.name} (המספריים של גילי)`, `LOCATION:${C.business.address}`,
      'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:תור במספריים של גילי', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    const l = document.createElement('a'); l.href = url; l.download = 'gili-appointment.ics'; l.click(); URL.revokeObjectURL(url);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    await db.blocked().catch(() => {});
    const q = new URLSearchParams(location.search).get('service');
    const pre = q && U.svc(q);
    if (pre) { state.pet = pre.pet; state.service = pre.id; $$('.seg-btn').forEach((x) => { const on = x.dataset.pet === pre.pet; x.classList.toggle('active', on); x.setAttribute('aria-checked', on); }); }
    renderServices(); updateSummary();
    if (db.mode === 'demo') { const n = $('#mode-note'); n.hidden = false; n.textContent = 'מצב הדגמה: התורים נשמרים בדפדפן בלבד וה-SMS מדומה.'; }
    const qs = new URLSearchParams(location.search), qd = qs.get('date'), qt = qs.get('time');
    if (pre && qd && /^\d{4}-\d{2}-\d{2}$/.test(qd)) { state.date = qd; if (qt && /^\d{2}:\d{2}$/.test(qt)) state.time = qt; updateSummary(); }
    if (pre) go(2);
  });
})();

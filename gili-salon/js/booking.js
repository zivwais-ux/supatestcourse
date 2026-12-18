/* ============================================================
   אשף קביעת תור: שירות → מועד → פרטים → אישור
   ============================================================ */
(function () {
  const C = window.GILI_CONFIG, { db, util: U } = window.Gili;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const state = { step: 1, pet: 'dog', service: null, date: null, time: null };

  const durText = (m) => (m < 60 ? `${m} דקות` : m === 60 ? 'שעה' : `${Math.floor(m / 60)}${m % 60 ? ' וחצי' : ''} שעות`.replace('2 שעות', 'שעתיים'));
  const fmtDate = (d) => `יום ${U.DAYS[d.getDay()]}, ${d.getDate()}.${d.getMonth() + 1}`;

  /* ----- שלב 1 ----- */
  function renderServices() {
    const list = C.services.filter((s) => s.pet === state.pet);
    $('#svc-list').innerHTML = list.map((s) => `
      <button type="button" class="svc ${state.service === s.id ? 'active' : ''}" data-id="${s.id}" role="radio" aria-checked="${state.service === s.id}">
        <span class="svc-ico">${Gili.icon(s.icon)}</span>
        <span class="svc-body"><strong>${s.name}</strong><small>${s.desc}</small></span>
        <span class="svc-dur">${durText(s.duration)}</span>
      </button>`).join('');
  }
  $('#svc-list').addEventListener('click', (e) => {
    const b = e.target.closest('.svc'); if (!b) return;
    state.service = b.dataset.id; state.time = null; renderServices(); updateSummary();
    if (state.date) loadSlots();
  });
  $$('.seg-btn').forEach((b) => b.addEventListener('click', () => {
    state.pet = b.dataset.pet; $$('.seg-btn').forEach((x) => { x.classList.toggle('active', x === b); x.setAttribute('aria-checked', x === b); });
    if (state.service && U.svc(state.service).pet !== state.pet) { state.service = null; state.time = null; }
    renderServices(); updateSummary();
  }));

  /* ----- שלב 2 ----- */
  function renderDays() {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    let html = '';
    for (let i = 0; i < C.booking.daysAhead; i++) {
      const d = new Date(today); d.setDate(today.getDate() + i);
      const open = C.booking.openDays.includes(d.getDay());
      if (!open && i > 6) continue;
      const k = U.dateKey(d);
      html += `<button type="button" class="day ${open ? '' : 'closed'} ${state.date === k ? 'active' : ''}" data-k="${k}" ${open ? '' : 'disabled'} role="option" aria-selected="${state.date === k}">
        <small>${U.DAYS[d.getDay()]}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString('he-IL', { month: 'short' })}</small>${open ? '' : '<em>סגור</em>'}</button>`;
    }
    $('#days').innerHTML = html;
  }
  $('#days').addEventListener('click', (e) => {
    const b = e.target.closest('.day'); if (!b || b.disabled) return;
    state.date = b.dataset.k; state.time = null; renderDays(); loadSlots(); updateSummary();
  });

  async function loadSlots() {
    const box = $('#slots'), msg = $('#slots-msg');
    if (!state.date) return;
    msg.hidden = false; msg.textContent = 'טוען שעות פנויות…'; box.innerHTML = '';
    try {
      const booked = await db.bookedRanges(state.date);
      const slots = U.slotsFor(U.parseKey(state.date), state.service, booked);
      const free = slots.filter((s) => s.free);
      msg.hidden = free.length > 0;
      if (!free.length) msg.textContent = 'אין שעות פנויות ביום הזה — נסו יום אחר או התקשרו: 052-6717724';
      box.innerHTML = slots.map((s) => `<button type="button" class="slot ${state.time === s.time ? 'active' : ''}" data-t="${s.time}" ${s.free ? '' : 'disabled'} role="option" aria-selected="${state.time === s.time}">${s.time}</button>`).join('');
    } catch (err) { msg.textContent = 'לא הצלחנו לטעון שעות. נסו שוב או התקשרו אלינו.'; }
  }
  $('#slots').addEventListener('click', (e) => {
    const b = e.target.closest('.slot'); if (!b || b.disabled) return;
    state.time = b.dataset.t; $$('.slot').forEach((x) => { x.classList.toggle('active', x === b); x.setAttribute('aria-selected', x === b); }); updateSummary();
  });

  /* ----- ניווט בין שלבים ----- */
  function go(n) {
    state.step = n;
    $$('.bstep').forEach((s) => { s.hidden = +s.dataset.step !== n; });
    $$('#stepper li').forEach((li) => { const s = +li.dataset.s; li.classList.toggle('active', s === n); li.classList.toggle('done', s < n); });
    window.scrollTo({ top: $('#stepper').offsetTop - 90, behavior: 'smooth' });
    if (n === 2) { renderDays(); if (state.date) loadSlots(); }
  }
  function flash(el, text) { const h = el.closest('.bstep'); let n = h.querySelector('.step-warn'); if (!n) { n = document.createElement('p'); n.className = 'step-warn'; h.querySelector('.nav-row').before(n); } n.textContent = text; }
  $$('[data-next]').forEach((b) => b.addEventListener('click', () => {
    if (state.step === 1 && !state.service) return flash(b, 'בחרו טיפול כדי להמשיך 🐾');
    if (state.step === 2 && (!state.date || !state.time)) return flash(b, 'בחרו יום ושעה כדי להמשיך 🐾');
    $$('.step-warn').forEach((n) => n.remove()); go(state.step + 1);
  }));
  $$('[data-back]').forEach((b) => b.addEventListener('click', () => go(state.step - 1)));

  function updateSummary() {
    const s = state.service && U.svc(state.service);
    $('#sum-service').textContent = s ? s.name : '—';
    $('#sum-dur').textContent = s ? durText(s.duration) : '—';
    $('#sum-when').textContent = state.date ? `${fmtDate(U.parseKey(state.date))}${state.time ? ' · ' + state.time : ''}` : '—';
  }

  /* ----- שלב 3: אימות ושליחה ----- */
  function setErr(input, msg) { const e = input.closest('.field').querySelector('.err'); e.textContent = msg || ''; input.classList.toggle('bad', !!msg); }
  $('#book-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const f = ev.target, v = (n) => f.elements[n].value.trim();
    let ok = true;
    if (v('owner').length < 2) { setErr(f.owner, 'נשמח לשם מלא'); ok = false; } else setErr(f.owner);
    if (!U.validPhone(v('phone'))) { setErr(f.phone, 'מספר נייד ישראלי תקין, למשל 050-1234567'); ok = false; } else setErr(f.phone);
    if (!v('pet')) { setErr(f.pet, 'איך קוראים לו/לה?'); ok = false; } else setErr(f.pet);
    $('[data-err-consent]').textContent = f.consent.checked ? '' : 'כדי לקבל אישור ותזכורת יש לאשר הודעות SMS';
    if (!f.consent.checked) ok = false;
    if (!ok) return;

    const btn = $('#submit-btn'), errBox = $('#form-error');
    btn.disabled = true; btn.textContent = 'קובעים תור…'; errBox.hidden = true;
    try {
      const appt = await db.create({ service: state.service, date: state.date, time: state.time,
        owner: { name: v('owner'), phone: v('phone') }, pet: { name: v('pet'), type: state.pet, breed: v('breed') }, notes: v('notes') });
      showSuccess(appt);
    } catch (err) {
      errBox.textContent = err.message || 'משהו השתבש. נסו שוב או התקשרו: 052-6717724'; errBox.hidden = false;
      btn.disabled = false; btn.textContent = 'אישור וקביעת התור';
      if (/נתפסה/.test(err.message)) { go(2); loadSlots(); }
    }
  });

  function showSuccess(a) {
    const s = U.svc(a.service), d = U.parseKey(a.date);
    $('.book-grid').hidden = true; $('#stepper').hidden = true; $('#success').hidden = false;
    $('#ok-lead').textContent = `נתראה ב${fmtDate(d)} בשעה ${a.time}, ${a.pet.name} ייצא מצוין!`;
    $('#ticket').innerHTML = `<div><small>טיפול</small><b>${s.name}</b></div><div><small>מועד</small><b>${fmtDate(d)} · ${a.time}</b></div><div><small>על שם</small><b>${a.owner.name} · ${a.pet.name}</b></div><div><small>כתובת</small><b>${C.business.address}</b></div>`;
    $('#sms-preview').innerHTML = `<small>${db.mode === 'demo' ? 'דוגמה להודעת SMS שתישלח (מצב הדגמה — לא נשלחה בפועל)' : 'שלחנו לך SMS אישור'}</small><p>${U.smsText('confirmation', a)}</p><small>ויום לפני התור תגיע גם תזכורת.</small>`;
    $('#ics-btn').onclick = () => downloadIcs(a, s);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function downloadIcs(a, s) {
    const p = U.pad, d = U.parseKey(a.date), [h, m] = a.time.split(':').map(Number);
    const st = new Date(d); st.setHours(h, m); const en = new Date(st.getTime() + s.duration * 60000);
    const f = (x) => `${x.getFullYear()}${p(x.getMonth() + 1)}${p(x.getDate())}T${p(x.getHours())}${p(x.getMinutes())}00`;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Gili Scissors//HE', 'BEGIN:VEVENT', `UID:${a.id}@gili`, `DTSTAMP:${f(new Date())}`,
      `DTSTART:${f(st)}`, `DTEND:${f(en)}`, `SUMMARY:${s.name} — ${a.pet.name} (המספריים של גילי)`, `LOCATION:${C.business.address}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    const l = document.createElement('a'); l.href = url; l.download = 'gili-appointment.ics'; l.click(); URL.revokeObjectURL(url);
  }

  /* ----- אתחול ----- */
  document.addEventListener('DOMContentLoaded', () => {
    const q = new URLSearchParams(location.search).get('service');
    const pre = q && U.svc(q);
    if (pre) { state.pet = pre.pet; state.service = pre.id; $$('.seg-btn').forEach((x) => { const on = x.dataset.pet === pre.pet; x.classList.toggle('active', on); x.setAttribute('aria-checked', on); }); }
    renderServices(); updateSummary();
    if (db.mode === 'demo') { const n = $('#mode-note'); n.hidden = false; n.textContent = 'מצב הדגמה: התורים נשמרים בדפדפן בלבד ו-SMS מדומה. החיבור ל-Supabase ול-SMS מוכן להפעלה.'; }
    if (pre) go(2);
  });
})();

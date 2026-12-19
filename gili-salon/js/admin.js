/* ============================================================
   מסך ניהול: יומן שבועי + ציר זמן יומי, פרטי תור, תור חדש,
   לקוחות, יומן SMS. כל פעולה עם הודעה ואפשרות ביטול.
   ============================================================ */
(function () {
  const C = window.GILI_CONFIG, { db, util: U } = window.Gili;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const I = (n) => Gili.icon(n);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tel = (p) => String(p || '').replace(/^0(\d{2})(\d{7})$/, '0$1-$2');
  const STATUS = { confirmed: ['מאושר', 'ok'], done: ['הושלם', 'done'], cancelled: ['בוטל', 'bad'], noshow: ['לא הגיע', 'warn'] };
  const pill = (s) => { const [l, c] = STATUS[s] || [s, '']; return `<span class="st st-${c}">${l}</span>`; };
  const DAY0 = 7 * 60, DAY1 = 18 * 60, SPAN = DAY1 - DAY0;
  const authed = () => (db.mode === 'supabase' ? db.hasSession() : sessionStorage.getItem('gili.admin') === '1');

  const firstOpen = () => { const d = new Date(); while (!C.booking.openDays.includes(d.getDay())) d.setDate(d.getDate() + 1); return d; };
  let appts = [], selDate = U.dateKey(firstOpen()), selId = null, weekStart = startOfWeek(firstOpen());

  function startOfWeek(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - x.getDay()); return x; }
  const fmtLong = (k) => { const d = U.parseKey(k); return `יום ${U.DAYS[d.getDay()]}, ${d.getDate()} ב${d.toLocaleDateString('he-IL', { month: 'long' })}`; };
  const live = (a) => a.status !== 'cancelled';

  /* ---------- הודעה עם ביטול ---------- */
  let toastT;
  function toast(text, undo) {
    const t = $('#toast');
    t.innerHTML = `<span>${esc(text)}</span>${undo ? `<button type="button">${I('undo')} ביטול</button>` : ''}`;
    if (undo) t.querySelector('button').onclick = async () => { t.classList.remove('show'); await undo(); };
    t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 5000);
  }

  /* ---------- כניסה ---------- */
  function showLogin() {
    $('#login').hidden = false; $('#dash').hidden = true; $('#logout').hidden = true;
    const sb = db.mode === 'supabase';
    $('#email-field').hidden = !sb; $('#pw-label').textContent = sb ? 'סיסמה' : 'קוד כניסה';
    $('#login-hint').textContent = sb ? '' : `מצב הדגמה. קוד הכניסה: ${C.demoAdminPin}. בהפעלה אמיתית הכניסה היא עם Supabase Auth.`;
    setTimeout(() => $('#l-pw').focus(), 200);
  }
  $('#login-form').addEventListener('submit', async (e) => {
    e.preventDefault(); const err = $('#login-err'); err.hidden = true;
    try {
      if (db.mode === 'supabase') await db.signIn($('#l-email').value.trim(), $('#l-pw').value);
      else if ($('#l-pw').value === C.demoAdminPin) sessionStorage.setItem('gili.admin', '1');
      else throw new Error('הקוד לא נכון, נסי שוב');
      start();
    } catch (x) { err.textContent = x.message || 'שגיאת התחברות'; err.hidden = false; $('#l-pw').select(); }
  });
  $('#logout').addEventListener('click', () => { sessionStorage.removeItem('gili.admin'); db.signOut && db.signOut(); showLogin(); });

  /* ---------- כותרת ומדדים ---------- */
  function top() {
    const h = new Date().getHours();
    $('#greet').textContent = `${h < 12 ? 'בוקר טוב' : h < 17 ? 'צהריים טובים' : 'ערב טוב'}, גילי`;
    $('#today-line').textContent = fmtLong(U.dateKey(new Date()));
    const t = U.dateKey(new Date()), nowMin = new Date().getHours() * 60 + new Date().getMinutes();
    const upcoming = appts.filter((a) => a.status === 'confirmed' && (a.date > t || (a.date === t && U.toMin(a.end) > nowMin)));
    const wEnd = new Date(); wEnd.setDate(wEnd.getDate() + 7);
    const next = upcoming[0];
    const box = (n, l, cls = '') => `<div class="kpi ${cls}"><strong>${n}</strong><span>${l}</span></div>`;
    $('#kpis').innerHTML =
      box(next ? `${esc(next.pet.name)} · ${next.date === t ? 'היום' : U.DAYS[U.parseKey(next.date).getDay()]} ${next.time}` : 'אין תורים קרובים', 'התור הבא', 'next') +
      box(appts.filter((a) => a.date === t && live(a)).length, 'תורים היום') +
      box(upcoming.filter((a) => U.parseKey(a.date) <= wEnd).length, 'ב-7 הימים הקרובים') +
      box(new Set(appts.map((a) => a.owner.phone)).size, 'לקוחות');
  }

  /* ---------- שבוע ---------- */
  function renderWeek() {
    const t = U.dateKey(new Date());
    let html = '';
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart); d.setDate(d.getDate() + i);
      const k = U.dateKey(d), open = C.booking.openDays.includes(d.getDay()) && !U.blockedOf(k);
      const n = appts.filter((a) => a.date === k && live(a)).length;
      html += `<button class="wd ${k === selDate ? 'active' : ''} ${k === t ? 'today' : ''} ${open ? '' : 'closed'}" data-k="${k}" aria-pressed="${k === selDate}">
        <small>${U.DAYS[d.getDay()]}</small><b>${d.getDate()}</b><span class="dots">${'<i></i>'.repeat(Math.min(n, 4))}</span></button>`;
    }
    $('#week-days').innerHTML = html;
  }
  $('#week-days').addEventListener('click', (e) => { const b = e.target.closest('.wd'); if (!b) return; selDate = b.dataset.k; selId = null; renderWeek(); renderDay(); });
  $('#wk-prev').addEventListener('click', () => { weekStart.setDate(weekStart.getDate() - 7); renderWeek(); });
  $('#wk-next').addEventListener('click', () => { weekStart.setDate(weekStart.getDate() + 7); renderWeek(); });

  /* ---------- ציר זמן יומי ---------- */
  const pct = (min) => ((min - DAY0) / SPAN) * 100;
  function renderDay() {
    const d = U.parseKey(selDate), blk = U.blockedOf(selDate), open = C.booking.openDays.includes(d.getDay()) && !blk;
    const list = appts.filter((a) => a.date === selDate && live(a));
    const head = `<div class="tl-head"><b>${fmtLong(selDate)}</b><span>${list.length ? `${list.length} תורים` : 'אין תורים'}</span></div>`;
    if (!open) { $('#timeline').innerHTML = head + `<p class="tl-closed">${blk ? 'היום הזה סגור' + (blk.note ? ': ' + esc(blk.note) : '') + '.' : 'המספרה סגורה ביום הזה.'}</p>${list.length ? '<p class="tl-closed">יש תורים שנקבעו לפני הסגירה — כדאי לתאם איתם מועד אחר.</p>' : ''}`; renderDetail(); return; }
    let hours = '';
    for (let h = 7; h < 18; h++) hours += `<div class="tl-hour"><span>${U.pad(h)}:00</span></div>`;
    const busy = list.map((a) => ({ start: a.time, end: a.end }));
    let free = '';
    for (let m = U.toMin(C.booking.open); m + C.booking.stepMinutes <= U.toMin(C.booking.close); m += C.booking.stepMinutes) {
      if (!U.isFree(m, m + C.booking.stepMinutes, busy)) continue;
      free += `<button class="tl-free" data-t="${U.fromMin(m)}" style="top:${pct(m)}%;height:${(C.booking.stepMinutes / SPAN) * 100}%" aria-label="תור חדש ב-${U.fromMin(m)}"></button>`;
    }
    const blocks = list.map((a, i) => {
      const s = U.toMin(a.time), e = U.toMin(a.end);
      return `<button class="appt s-${a.status} ${a.id === selId ? 'sel' : ''}" data-id="${a.id}" style="top:${pct(s)}%;height:calc(${((e - s) / SPAN) * 100}% - 4px);animation-delay:${i * 60}ms">
        <b>${esc(a.pet.name)} · ${esc(a.owner.name)}</b><small dir="ltr">${a.time}–${a.end}</small><small>${esc(U.svc(a.service)?.name || '')}</small></button>`;
    }).join('');
    let now = '';
    if (selDate === U.dateKey(new Date())) { const n = new Date().getHours() * 60 + new Date().getMinutes(); if (n > DAY0 && n < DAY1) now = `<div class="tl-now" style="top:${pct(n)}%"></div>`; }
    $('#timeline').innerHTML = head + `<div class="tl-grid">${hours}<div style="position:absolute;inset:0">${free}${blocks}${now}</div></div>`;
    renderDetail();
  }
  $('#timeline').addEventListener('click', (e) => {
    const a = e.target.closest('.appt'); if (a) { selId = a.dataset.id; $$('.appt').forEach((x) => x.classList.toggle('sel', x === a)); renderDetail(); if (innerWidth < 1080) $('#detail').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const f = e.target.closest('.tl-free'); if (f) openNew({ date: selDate, time: f.dataset.t });
  });

  /* ---------- פרטי תור ---------- */
  function renderDetail() {
    const a = appts.find((x) => x.id === selId && x.date === selDate);
    const el = $('#detail');
    if (!a) {
      el.innerHTML = `<div class="empty">${Gili.groomSVG('groom')}<p>בחרי תור ביומן כדי לראות פרטים,<br>או לחצי על שעה פנויה כדי לקבוע תור.</p></div>`;
      return;
    }
    const s = U.svc(a.service), phone = U.normalizePhone(a.owner.phone);
    const wa = `https://wa.me/972${phone.slice(1)}?text=${encodeURIComponent(U.smsText('reminder', a))}`;
    el.innerHTML = `<div>
      <div class="d-time"><span dir="ltr">${a.time}–${a.end}</span>${pill(a.status)}</div>
      <h2 class="d-title">${esc(a.pet.name)}</h2>
      <p class="d-sub">${a.pet.type === 'cat' ? 'חתול' : 'כלב'}${a.pet.breed ? ' · ' + esc(a.pet.breed) : ''}</p>
      <dl class="d-rows">
        <div><dt>טיפול</dt><dd>${esc(s?.name || a.service)}</dd></div>
        <div><dt>לקוח</dt><dd>${esc(a.owner.name)}</dd></div>
        <div><dt>טלפון</dt><dd dir="ltr">${tel(phone)}</dd></div>
        ${a.notes ? `<div><dt>הערות</dt><dd>${esc(a.notes)}</dd></div>` : ''}
      </dl>
      <div class="d-actions">
        ${a.status === 'confirmed'
          ? `<button class="primary" data-act="done">${I('check')} הושלם</button><button data-act="noshow">לא הגיע</button><button data-act="cancelled">ביטול תור</button>`
          : `<button class="primary" data-act="confirmed">${I('undo')} החזרה לתור פעיל</button>`}
      </div>
      <div class="d-contact">
        <a href="tel:${phone}">${I('phone')} חיוג</a>
        <a href="${wa}" target="_blank" rel="noopener">${I('whatsapp')} וואטסאפ</a>
        <button type="button" data-cust="${phone}">${I('user')} כרטיס לקוח</button>
      </div></div>`;
  }
  $('#detail').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]');
    if (b) {
      const a = appts.find((x) => x.id === selId); if (!a) return;
      const prev = a.status, next = b.dataset.act;
      await db.update(a.id, { status: next }); await load();
      const msg = { done: `התור של ${a.pet.name} סומן כהושלם`, noshow: `${a.pet.name} סומן כלא הגיע`, cancelled: `התור של ${a.pet.name} בוטל`, confirmed: 'התור הוחזר' }[next];
      if (next === 'cancelled') selId = null;
      renderDay();
      toast(msg, async () => { await db.update(a.id, { status: prev }); selId = a.id; await load(); renderDay(); });
      return;
    }
    const c = e.target.closest('[data-cust]'); if (c) openCustomer(c.dataset.cust);
  });

  /* ---------- מגירה ---------- */
  function openDrawer(html) {
    const d = $('#drawer'); d.innerHTML = html; d.classList.add('open'); $('#scrim').classList.add('open'); document.body.classList.add('no-scroll');
    setTimeout(() => { const f = d.querySelector('input,select,textarea,button:not(.icon-btn)'); f && f.focus(); }, 350);
  }
  function closeDrawer() { $('#drawer').classList.remove('open'); $('#scrim').classList.remove('open'); document.body.classList.remove('no-scroll'); }
  $('#scrim').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });
  const drawerHead = (t) => `<div class="drawer-head"><h2 id="drawer-title">${t}</h2><button class="icon-btn" type="button" data-close aria-label="סגירה" style="background:var(--sky)">${I('x')}</button></div>`;
  $('#drawer').addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeDrawer(); });

  /* ---------- תור חדש (טלפוני / מהיומן) ---------- */
  async function openNew(pre = {}) {
    const custs = await db.customers();
    const today = U.dateKey(new Date());
    openDrawer(drawerHead('תור חדש') + `
      <form id="nf" novalidate>
        <div class="fields">
          <label class="field"><span>טלפון</span><input id="n-phone" name="phone" type="tel" dir="ltr" list="n-phones" placeholder="050-0000000" value="${esc(pre.phone || '')}" required><small class="err"></small></label>
          <datalist id="n-phones">${custs.map((c) => `<option value="${esc(c.phone)}">${esc(c.name)}</option>`).join('')}</datalist>
          <label class="field"><span>שם הלקוח</span><input id="n-owner" name="owner" value="${esc(pre.owner || '')}" required><small class="err"></small></label>
          <label class="field"><span>שם החיה</span><input id="n-pet" name="pet" list="n-pets" value="${esc(pre.pet || '')}" required><small class="err"></small></label>
          <datalist id="n-pets"></datalist>
          <div class="seg" role="radiogroup" aria-label="סוג חיה"><button type="button" class="seg-btn active" data-pet="dog">${I('dog')} כלב</button><button type="button" class="seg-btn" data-pet="cat">${I('cat')} חתול</button></div>
          <label class="field"><span>טיפול</span><select id="n-service" name="service"></select></label>
          <label class="field"><span>תאריך</span><input id="n-date" name="date" type="date" min="${today}" value="${pre.date || selDate}"></label>
        </div>
        <h3>שעה</h3>
        <div class="slots" id="n-slots"></div>
        <p class="err" id="n-time-err"></p>
        <div class="fields" style="margin-top:14px"><label class="field"><span>הערות (לא חובה)</span><textarea id="n-notes" name="notes" rows="2"></textarea></label></div>
        <p class="form-error" id="n-err" hidden></p>
        <button class="btn btn-dark btn-lg" type="submit" style="width:100%;margin-top:18px">קביעת התור</button>
      </form>`);
    const f = $('#nf'); let pet = 'dog', time = pre.time || null;
    const fillServices = () => { $('#n-service').innerHTML = C.services.filter((s) => s.pet === pet).map((s) => `<option value="${s.id}">${s.name} (${s.duration} דק׳)</option>`).join(''); };
    const setPet = (p) => { pet = p; $$('#nf .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.pet === p)); fillServices(); slots(); };
    async function slots() {
      const date = $('#n-date').value; const box = $('#n-slots');
      if (!date) { box.innerHTML = ''; return; }
      const d = U.parseKey(date);
      if (!C.booking.openDays.includes(d.getDay())) { box.innerHTML = '<p class="muted">המספרה סגורה ביום הזה.</p>'; time = null; return; }
      const booked = await db.bookedRanges(date);
      const s = U.svc($('#n-service').value), out = [];
      for (let m = U.toMin(C.booking.open); m + s.duration <= U.toMin(C.booking.close); m += C.booking.stepMinutes) out.push({ time: U.fromMin(m), free: U.isFree(m, m + s.duration, booked) });
      if (time && !out.find((o) => o.time === time && o.free)) time = null;
      box.innerHTML = out.map((o, i) => `<button type="button" class="slot ${o.time === time ? 'active' : ''}" style="--i:${i}" data-t="${o.time}" ${o.free ? '' : 'disabled'}>${o.time}</button>`).join('');
    }
    $$('#nf .seg-btn').forEach((b) => b.addEventListener('click', () => setPet(b.dataset.pet)));
    $('#n-service').addEventListener('change', slots); $('#n-date').addEventListener('change', slots);
    $('#n-slots').addEventListener('click', (e) => { const b = e.target.closest('.slot'); if (!b || b.disabled) return; time = b.dataset.t; $$('#n-slots .slot').forEach((x) => x.classList.toggle('active', x === b)); $('#n-time-err').textContent = ''; });
    // השלמה אוטומטית ללקוח קיים
    $('#n-phone').addEventListener('input', () => {
      const c = custs.find((x) => x.phone === U.normalizePhone($('#n-phone').value));
      $('#n-pets').innerHTML = c ? c.pets.map((p) => `<option value="${esc(p.name)}">`).join('') : '';
      if (c) { if (!$('#n-owner').value) $('#n-owner').value = c.name; if (!$('#n-pet').value && c.pets[0]) { $('#n-pet').value = c.pets[0].name; setPet(c.pets[0].type || 'dog'); } }
    });
    fillServices();
    if (pre.pet && pre.petType) setPet(pre.petType); else slots();

    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const set = (id, m) => { const el = $(id); el.classList.toggle('bad', !!m); el.closest('.field').querySelector('.err').textContent = m || ''; return !m; };
      const ok = [set('#n-phone', U.validPhone($('#n-phone').value) ? '' : 'מספר נייד לא תקין'), set('#n-owner', $('#n-owner').value.trim().length > 1 ? '' : 'חסר שם'), set('#n-pet', $('#n-pet').value.trim() ? '' : 'חסר שם החיה')].every(Boolean);
      if (!time) $('#n-time-err').textContent = 'בחרי שעה';
      if (!ok || !time) return;
      try {
        const a = await db.create({ force: true, service: $('#n-service').value, date: $('#n-date').value, time, owner: { name: $('#n-owner').value.trim(), phone: $('#n-phone').value }, pet: { name: $('#n-pet').value.trim(), type: pet, breed: '' }, notes: $('#n-notes').value.trim() });
        closeDrawer(); selDate = a.date; selId = a.id; weekStart = startOfWeek(U.parseKey(a.date)); await load(); renderWeek(); renderDay();
        toast(`התור של ${a.pet.name} נקבע · נשלח SMS אישור`, async () => { await db.update(a.id, { status: 'cancelled' }); selId = null; await load(); renderDay(); });
      } catch (x) { const n = $('#n-err'); n.textContent = x.message; n.hidden = false; }
    });
  }
  $('#new-appt').addEventListener('click', () => openNew({ date: selDate }));

  /* ---------- לקוחות ---------- */
  async function renderCustomers() {
    const q = $('#q-cust').value.trim().toLowerCase();
    const all = await db.customers();
    const list = all.filter((c) => !q || [c.name, c.phone, ...c.pets.map((p) => p.name)].join(' ').toLowerCase().includes(q));
    $('#cust-list').innerHTML = list.length ? list.map((c, i) => {
      const last = [...c.visits].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))[0];
      return `<button class="cust" data-phone="${esc(c.phone)}" style="animation-delay:${i * 40}ms">
        <span class="avatar">${esc(c.name.trim()[0] || '?')}</span>
        <span><b>${esc(c.name)}</b><small>${c.pets.map((p) => esc(p.name)).join(', ')} · <span dir="ltr">${tel(c.phone)}</span></small>${last ? `<small>ביקור אחרון ${last.date.split('-').reverse().slice(0, 2).join('.')}</small>` : ''}</span>
        <span class="badge">${c.visits.length} תורים</span></button>`;
    }).join('') : `<div class="empty-state">${q ? 'לא נמצאו לקוחות שמתאימים לחיפוש.' : 'עדיין אין לקוחות. הם יופיעו כאן אחרי התור הראשון.'}</div>`;
  }
  $('#q-cust').addEventListener('input', renderCustomers);
  $('#cust-list').addEventListener('click', (e) => { const c = e.target.closest('.cust'); if (c) openCustomer(c.dataset.phone); });

  async function openCustomer(phone) {
    const c = (await db.customers()).find((x) => x.phone === U.normalizePhone(phone)); if (!c) return;
    const visits = [...c.visits].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
    openDrawer(drawerHead(esc(c.name)) + `
      <p class="muted" dir="ltr" style="text-align:right">${tel(c.phone)}</p>
      <div class="pets">${c.pets.map((p) => `<span class="pet">${p.type === 'cat' ? 'חתול' : 'כלב'} · ${esc(p.name)}${p.breed ? ' · ' + esc(p.breed) : ''}</span>`).join('')}</div>
      <div class="d-contact" style="margin:18px 0">
        <a href="tel:${c.phone}">${I('phone')} חיוג</a>
        <a href="https://wa.me/972${c.phone.slice(1)}" target="_blank" rel="noopener">${I('whatsapp')} וואטסאפ</a>
        <button type="button" id="c-book">${I('plus')} תור חדש</button>
      </div>
      <h3>היסטוריית תורים</h3>
      <ul class="visits">${visits.map((v) => `<li><span>${v.date.split('-').reverse().join('.')} · ${esc(U.svc(v.service)?.name || '')}</span>${pill(v.status)}</li>`).join('')}</ul>
      <label class="field"><span>הערות על הלקוח והחיה</span><textarea id="c-note" rows="4" placeholder="למשל: רגיש באוזניים, אוהב חטיפים">${esc(c.notes)}</textarea></label>
      <button class="btn btn-dark" id="c-save" type="button" style="margin-top:12px;width:100%">שמירת הערות</button>`);
    $('#c-save').onclick = async () => { await db.saveCustomerNote(c.phone, $('#c-note').value); toast('ההערות נשמרו'); };
    $('#c-book').onclick = () => { const p = c.pets[0] || {}; openNew({ phone: c.phone, owner: c.name, pet: p.name, petType: p.type, date: selDate }); };
  }

  /* ---------- SMS ---------- */
  async function renderSms() {
    const log = await db.smsLog();
    $('#sms-note').textContent = db.mode === 'demo'
      ? 'במצב הדגמה ההודעות כאן מדומות. אחרי חיבור Supabase יישלחו SMS אמיתיים: אישור מיד עם קביעת התור, ותזכורת ביום שלפני.'
      : 'הודעות שנשלחו ללקוחות.';
    $('#sms-log').innerHTML = log.length ? log.map((m, i) => `<article class="sms-row" style="animation-delay:${i * 40}ms">
      <header><span class="st st-${m.kind === 'reminder' ? 'done' : 'ok'}">${m.kind === 'reminder' ? 'תזכורת' : 'אישור'}</span><b dir="ltr">${tel(m.to)}</b></header>
      <time>${new Date(m.at).toLocaleString('he-IL', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })}</time>
      <p>${esc(m.body).replace(/052-6717724/g, '052\u20116717724')}</p></article>`).join('') : '<div class="empty-state">עדיין לא נשלחו הודעות.</div>';
  }

  /* ---------- טעינה ---------- */
  async function load() { appts = await db.list(); await db.blocked().catch(() => {}); top(); renderWeek(); }

  /* ---------- היום / הדפסה ---------- */
  $('#go-today').addEventListener('click', () => { const f = firstOpen(); selDate = U.dateKey(f); weekStart = startOfWeek(f); selId = null; renderWeek(); renderDay(); });
  $('#print-day').addEventListener('click', () => {
    const list = appts.filter((a) => a.date === selDate && live(a)).sort((a, b) => a.time.localeCompare(b.time));
    const w = window.open('', '_blank'); if (!w) return toast('הדפדפן חסם חלון חדש');
    w.document.write(`<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>תורים — ${fmtLong(selDate)}</title>
      <style>body{font:15px/1.5 Arial,sans-serif;margin:28px;color:#0A1A2F}h1{font-size:22px;margin:0 0 4px}p{margin:0 0 18px;color:#555}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #ccc;padding:9px 6px;text-align:right;vertical-align:top}th{font-size:12px;color:#555}small{color:#555}</style></head><body>
      <h1>המספריים של גילי · ${fmtLong(selDate)}</h1><p>${list.length} תורים</p>
      <table><thead><tr><th>שעה</th><th>חיה</th><th>טיפול</th><th>לקוח</th><th>טלפון</th><th>הערות</th></tr></thead><tbody>
      ${list.map((a) => `<tr><td dir="ltr">${a.time}–${a.end}</td><td><b>${esc(a.pet.name)}</b><br><small>${esc(a.pet.breed || '')}</small></td><td>${esc(U.svc(a.service)?.name || '')}</td><td>${esc(a.owner.name)}</td><td dir="ltr">${tel(a.owner.phone)}</td><td>${esc(a.notes || '')}</td></tr>`).join('') || '<tr><td colspan="6">אין תורים</td></tr>'}
      </tbody></table><script>print()<\/script></body></html>`);
    w.document.close();
  });

  /* ---------- ייצוא לאקסל (CSV עם BOM כדי שעברית תיפתח נכון) ---------- */
  function downloadCsv(name, rows) {
    const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = '\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const l = document.createElement('a'); l.href = url; l.download = name; l.click(); URL.revokeObjectURL(url);
  }
  $('#export-cust').addEventListener('click', async () => {
    const list = await db.customers();
    downloadCsv('gili-customers.csv', [['שם', 'טלפון', 'חיות', 'מספר תורים', 'ביקור אחרון', 'הערות'],
      ...list.map((c) => [c.name, tel(c.phone), c.pets.map((p) => p.name + (p.breed ? ` (${p.breed})` : '')).join(', '), c.visits.length, [...c.visits].map((v) => v.date).sort().pop() || '', c.notes || ''])]);
    toast('קובץ הלקוחות ירד למחשב');
  });
  $('#export-appts').addEventListener('click', () => {
    downloadCsv('gili-appointments.csv', [['תאריך', 'שעה', 'סיום', 'לקוח', 'טלפון', 'חיה', 'גזע', 'טיפול', 'סטטוס', 'הערות'],
      ...[...appts].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).map((a) => [a.date, a.time, a.end, a.owner.name, tel(a.owner.phone), a.pet.name, a.pet.breed || '', U.svc(a.service)?.name || a.service, (STATUS[a.status] || [a.status])[0], a.notes || ''])]);
    toast('קובץ התורים ירד למחשב');
  });

  /* ---------- ימי חופש ---------- */
  async function renderBlocked() {
    const list = await db.blocked();
    const today = U.dateKey(new Date());
    const upcoming = list.filter((b) => b.date >= today);
    $('#blocked-list').innerHTML = upcoming.length ? upcoming.map((b) => {
      const n = appts.filter((a) => a.date === b.date && live(a)).length;
      return `<li><div><b>${fmtLong(b.date)}</b>${b.note ? `<small>${esc(b.note)}</small>` : ''}${n ? `<small class="warn-txt">${n} תורים קיימים ביום הזה</small>` : ''}</div><button type="button" class="btn btn-outline btn-sm" data-unblock="${b.date}">פתיחה מחדש</button></li>`;
    }).join('') : '<li class="muted">אין ימים סגורים קרובים.</li>';
  }
  $('#b-from').min = U.dateKey(new Date());
  $('#block-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const from = $('#b-from').value, to = $('#b-to').value || from, note = $('#b-note').value.trim();
    if (!from || to < from) { $('#b-err').textContent = 'בדקי את התאריכים'; return; }
    $('#b-err').textContent = '';
    const days = []; for (let d = U.parseKey(from); U.dateKey(d) <= to && days.length < 60; d.setDate(d.getDate() + 1)) days.push(U.dateKey(d));
    for (const k of days) await db.addBlocked(k, note);
    e.target.reset(); await renderBlocked(); renderWeek(); renderDay();
    toast(days.length > 1 ? `${days.length} ימים נסגרו` : 'היום נסגר', async () => { for (const k of days) await db.removeBlocked(k); await renderBlocked(); renderWeek(); renderDay(); });
  });
  $('#blocked-list').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-unblock]'); if (!b) return;
    await db.removeBlocked(b.dataset.unblock); await renderBlocked(); renderWeek(); renderDay(); toast('היום נפתח מחדש לקביעת תורים');
  });
  async function start() {
    $('#login').hidden = true; $('#dash').hidden = false; $('#logout').hidden = false;
    try { await load(); renderDay(); } catch (e) { toast(e.message); showLogin(); }
  }
  $$('.tab').forEach((t) => t.addEventListener('click', () => {
    $$('.tab').forEach((x) => { x.classList.toggle('active', x === t); x.setAttribute('aria-selected', x === t); });
    $$('.panel').forEach((p) => (p.hidden = p.dataset.panel !== t.dataset.tab));
    if (t.dataset.tab === 'customers') renderCustomers(); if (t.dataset.tab === 'sms') renderSms(); if (t.dataset.tab === 'cal') renderDay(); if (t.dataset.tab === 'settings') renderBlocked();
  }));

  document.addEventListener('DOMContentLoaded', () => {
    $('#mode-pill').textContent = db.mode === 'demo' ? 'מצב הדגמה' : 'מחובר ל-Supabase';
    $('#mode-pill').className = 'mode-pill ' + db.mode;
    if (db.mode === 'demo') {
      $('#admin-foot').innerHTML = 'נתוני ההדגמה נשמרים בדפדפן בלבד. <button class="link" id="reset" type="button">איפוס נתוני הדגמה</button>';
      $('#reset').addEventListener('click', async () => { if (confirm('לאפס את כל נתוני ההדגמה?')) { await db.resetDemo(); selId = null; await load(); renderDay(); toast('נתוני ההדגמה אופסו'); } });
    }
    authed() ? start() : showLogin();
    setInterval(() => { if (!$('#dash').hidden && selDate === U.dateKey(new Date())) renderDay(); }, 60000);
  });
})();

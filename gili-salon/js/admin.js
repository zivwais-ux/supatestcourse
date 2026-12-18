/* מסך ניהול: תורים, לקוחות, יומן SMS */
(function () {
  const C = window.GILI_CONFIG, { db, util: U } = window.Gili;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const STATUS = { confirmed: ['מאושר', 'ok'], done: ['הושלם', 'done'], cancelled: ['בוטל', 'bad'], noshow: ['לא הגיע', 'warn'] };
  const todayKey = () => U.dateKey(new Date());
  let appts = [], filter = 'upcoming';
  const authed = () => (db.mode === 'supabase' ? db.hasSession() : sessionStorage.getItem('gili.admin') === '1');

  const fmt = (a) => { const d = U.parseKey(a.date); return `<b>${U.DAYS[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}</b><small dir="ltr">${a.time}–${a.end}</small>`; };
  const tel = (p) => (p || '').replace(/^0(\d)(\d{7})$/, '0$1-$2');

  /* ---------- כניסה ---------- */
  function showLogin() {
    $('#login').hidden = false; $('#dash').hidden = true; $('#logout').hidden = true;
    const sb = db.mode === 'supabase';
    $('#email-field').hidden = !sb; $('#pw-label').textContent = sb ? 'סיסמה' : 'קוד כניסה';
    $('#login-hint').textContent = sb ? '' : `מצב הדגמה — קוד הכניסה: ${C.demoAdminPin}. בייצור הכניסה היא דרך Supabase Auth.`;
  }
  $('#login-form').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target, err = $('#login-err'); err.hidden = true;
    try {
      if (db.mode === 'supabase') await db.signIn(f.email.value.trim(), f.pw.value);
      else if (f.pw.value === C.demoAdminPin) sessionStorage.setItem('gili.admin', '1');
      else throw new Error('קוד שגוי');
      start();
    } catch (x) { err.textContent = x.message || 'שגיאת התחברות'; err.hidden = false; }
  });
  $('#logout').addEventListener('click', () => { sessionStorage.removeItem('gili.admin'); db.signOut && db.signOut(); showLogin(); });

  /* ---------- תורים ---------- */
  function inFilter(a) {
    const t = todayKey();
    if (filter === 'today') return a.date === t;
    if (filter === 'upcoming') return a.date >= t && a.status !== 'cancelled';
    if (filter === 'past') return a.date < t;
    return true;
  }
  function renderAppts() {
    const q = $('#q-appts').value.trim().toLowerCase();
    const rows = appts.filter(inFilter).filter((a) => !q || [a.owner.name, a.pet.name, a.owner.phone].join(' ').toLowerCase().includes(q));
    $('#appts-empty').hidden = rows.length > 0;
    $('#appts-body').innerHTML = rows.map((a) => {
      const [label, cls] = STATUS[a.status] || [a.status, ''];
      return `<tr data-id="${a.id}">
        <td class="when">${fmt(a)}</td>
        <td><b>${esc(a.owner.name)}</b><small><a href="tel:${esc(a.owner.phone)}" dir="ltr">${tel(a.owner.phone)}</a></small></td>
        <td>${a.pet.type === 'cat' ? '🐱' : '🐶'} <b>${esc(a.pet.name)}</b><small>${esc(a.pet.breed || '')}</small></td>
        <td>${esc(U.svc(a.service)?.name || a.service)}${a.notes ? `<small>📝 ${esc(a.notes)}</small>` : ''}</td>
        <td><span class="st st-${cls}">${label}</span></td>
        <td class="acts">
          ${a.status === 'confirmed' ? `<button data-act="done">הושלם</button><button data-act="noshow">לא הגיע</button><button class="danger" data-act="cancelled">ביטול</button>` : `<button data-act="confirmed">שחזור</button>`}
        </td></tr>`;
    }).join('');
  }
  $('#appts-body').addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-act]'); if (!b) return;
    const id = b.closest('tr').dataset.id;
    if (b.dataset.act === 'cancelled' && !confirm('לבטל את התור?')) return;
    await db.update(id, { status: b.dataset.act }); await load();
  });
  $$('[data-f]').forEach((b) => b.addEventListener('click', () => { filter = b.dataset.f; $$('[data-f]').forEach((x) => x.classList.toggle('active', x === b)); renderAppts(); }));
  $('#q-appts').addEventListener('input', renderAppts);

  /* ---------- לקוחות ---------- */
  async function renderCustomers() {
    const q = $('#q-cust').value.trim().toLowerCase();
    const list = (await db.customers()).filter((c) => !q || [c.name, c.phone, ...c.pets.map((p) => p.name)].join(' ').toLowerCase().includes(q));
    $('#cust-list').innerHTML = list.length ? list.map((c) => `
      <article class="cust" data-phone="${esc(c.phone)}">
        <header><div><h3>${esc(c.name)}</h3><a href="tel:${esc(c.phone)}" dir="ltr">${tel(c.phone)}</a></div><span class="badge">${c.visits.length} תורים</span></header>
        <p class="pets">${c.pets.map((p) => `<span class="pet">${p.type === 'cat' ? '🐱' : '🐶'} ${esc(p.name)}${p.breed ? ' · ' + esc(p.breed) : ''}</span>`).join('')}</p>
        <ul class="hist">${[...c.visits].reverse().slice(0, 4).map((v) => `<li>${v.date.split('-').reverse().join('.')} · ${esc(U.svc(v.service)?.name || '')}</li>`).join('')}</ul>
        <label class="field"><span>הערות על הלקוח / החיה</span><textarea rows="2" data-note>${esc(c.notes)}</textarea></label>
        <button class="btn btn-ghost-dark btn-sm" data-save>שמירת הערה</button>
      </article>`).join('') : '<p class="muted center">אין לקוחות להצגה.</p>';
  }
  $('#cust-list').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-save]'); if (!b) return;
    const card = b.closest('.cust'); await db.saveCustomerNote(card.dataset.phone, $('[data-note]', card).value);
    b.textContent = 'נשמר ✓'; setTimeout(() => (b.textContent = 'שמירת הערה'), 1400);
  });
  $('#q-cust').addEventListener('input', renderCustomers);

  /* ---------- SMS ---------- */
  async function renderSms() {
    const log = await db.smsLog();
    $('#sms-note').textContent = db.mode === 'demo'
      ? 'מצב הדגמה: ההודעות כאן מדומות. לאחר חיבור Supabase, פונקציית ה-Edge תשלח SMS אמיתי (אישור מיידי + תזכורת יום לפני) והיומן יתמלא אוטומטית.'
      : 'יומן ההודעות שנשלחו ללקוחות (אישור ותזכורת).';
    $('#sms-log').innerHTML = log.length ? log.map((m) => `<div class="sms-row"><span class="st st-${m.kind === 'reminder' ? 'warn' : 'ok'}">${m.kind === 'reminder' ? 'תזכורת' : 'אישור'}</span><div><b dir="ltr">${tel(m.to)}</b><p>${esc(m.body)}</p></div><time>${new Date(m.at).toLocaleString('he-IL')}</time></div>`).join('') : '<p class="muted center">עדיין לא נשלחו הודעות.</p>';
  }

  /* ---------- KPI ---------- */
  function kpis() {
    const t = todayKey(), up = appts.filter((a) => a.date >= t && a.status === 'confirmed');
    const week = new Date(); week.setDate(week.getDate() + 7);
    const box = (n, l) => `<div class="kpi"><strong>${n}</strong><span>${l}</span></div>`;
    $('#kpis').innerHTML = box(appts.filter((a) => a.date === t && a.status !== 'cancelled').length, 'תורים היום') + box(up.filter((a) => U.parseKey(a.date) <= week).length, 'ב-7 הימים הקרובים') + box(up.length, 'תורים עתידיים') + box(new Set(appts.map((a) => a.owner.phone)).size, 'לקוחות');
  }

  async function load() { appts = await db.list(); kpis(); renderAppts(); }
  async function start() {
    $('#login').hidden = true; $('#dash').hidden = false; $('#logout').hidden = false;
    try { await load(); await renderCustomers(); await renderSms(); } catch (e) { alert(e.message); showLogin(); }
  }
  $$('.tab').forEach((t) => t.addEventListener('click', () => {
    $$('.tab').forEach((x) => x.classList.toggle('active', x === t));
    $$('.panel').forEach((p) => (p.hidden = p.dataset.panel !== t.dataset.tab));
    if (t.dataset.tab === 'customers') renderCustomers(); if (t.dataset.tab === 'sms') renderSms();
  }));

  document.addEventListener('DOMContentLoaded', () => {
    $('#mode-pill').textContent = db.mode === 'demo' ? 'מצב הדגמה' : 'מחובר ל-Supabase';
    $('#mode-pill').className = 'mode-pill ' + db.mode;
    if (db.mode === 'demo') {
      $('#admin-foot').innerHTML = 'נתוני ההדגמה נשמרים בדפדפן בלבד. <button class="link" id="reset">איפוס נתוני הדגמה</button>';
      document.addEventListener('click', async (e) => { if (e.target.id === 'reset' && confirm('לאפס את כל נתוני ההדגמה?')) { await db.resetDemo(); load(); renderCustomers(); renderSms(); } });
    }
    authed() ? start() : showLogin();
  });
})();

/* ============================================================
   שכבת נתונים — מצב הדגמה (localStorage) או Supabase (REST/RPC).
   המעבר בין המצבים אוטומטי לפי GILI_CONFIG.supabase.
   ============================================================ */
(function () {
  const C = window.GILI_CONFIG;
  const pad = (n) => String(n).padStart(2, '0');
  const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const fromMin = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
  const dateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  const parseKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const svc = (id) => C.services.find((s) => s.id === id);

  function normalizePhone(p) {
    let d = String(p || '').replace(/\D/g, '');
    if (d.startsWith('972')) d = '0' + d.slice(3);
    return d;
  }
  const validPhone = (p) => /^05\d{8}$/.test(normalizePhone(p));

  /** האם טווח [start,end) פנוי, בהינתן תורים קיימים */
  function isFree(start, end, booked) {
    const clash = booked.filter((b) => start < toMin(b.end) && end > toMin(b.start)).length;
    return clash < C.booking.simultaneous;
  }

  function smsText(kind, a) {
    const d = parseKey(a.date);
    return C.sms[kind]
      .replace('{owner}', a.owner.name.split(' ')[0])
      .replace('{pet}', a.pet.name)
      .replace('{day}', 'יום ' + DAYS[d.getDay()])
      .replace('{date}', `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`)
      .replace('{time}', a.time);
  }

  /* ימים חסומים (חופשה/חג) — נטענים פעם אחת ומשמשים את כל החישובים */
  let BLOCKED = [];
  const setBlocked = (list) => { BLOCKED = list || []; };
  const blockedOf = (key) => BLOCKED.find((b) => b.date === key) || null;

  /** כל השעות האפשריות לשירות ביום נתון, עם סימון תפוס/עבר */
  function slotsFor(date, serviceId, booked) {
    const s = svc(serviceId);
    if (!s || !C.booking.openDays.includes(date.getDay()) || blockedOf(dateKey(date))) return [];
    const open = toMin(C.booking.open), close = toMin(C.booking.close);
    const now = new Date();
    const earliest = now.getTime() + C.booking.minNoticeHours * 3600 * 1000;
    const out = [];
    for (let t = open; t + s.duration <= close; t += C.booking.stepMinutes) {
      const at = new Date(date); at.setHours(Math.floor(t / 60), t % 60, 0, 0);
      const free = at.getTime() >= earliest && isFree(t, t + s.duration, booked);
      out.push({ time: fromMin(t), free });
    }
    return out;
  }

  /* -------------------- מצב הדגמה: localStorage -------------------- */
  const LS = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem('gili.' + k)) ?? d; } catch { return d; } },
    set: (k, v) => localStorage.setItem('gili.' + k, JSON.stringify(v))
  };

  function seedDemo() {
    if (LS.get('seeded2', false)) return;
    const today = new Date();
    const mk = (offset, time, serviceId, owner, phone, pet, type, breed, status) => {
      const d = new Date(today); d.setDate(d.getDate() + offset);
      while (!C.booking.openDays.includes(d.getDay())) d.setDate(d.getDate() + 1);
      return { id: 'demo-' + Math.random().toString(36).slice(2, 8), date: dateKey(d), time, end: fromMin(toMin(time) + svc(serviceId).duration),
        service: serviceId, status, owner: { name: owner, phone }, pet: { name: pet, type, breed }, notes: '', demo: true, createdAt: new Date().toISOString() };
    };
    LS.set('appointments', [
      mk(0, '09:00', 'dog-full', 'מיכל כהן', '0501234567', 'בובי', 'dog', 'פודל מיניאטורי', 'confirmed'),
      mk(1, '10:30', 'dog-deshed', 'דני לוי', '0527654321', 'לונה', 'dog', 'האסקי סיבירי', 'confirmed'),
      mk(1, '13:00', 'cat-groom', 'נועה ברק', '0541112233', 'מיצי', 'cat', 'פרסי', 'confirmed'),
      mk(2, '08:00', 'dog-bath', 'רונית אביב', '0589988776', 'צ׳רלי', 'dog', 'קוקר ספניאל', 'confirmed'),
      mk(0, '12:00', 'dog-bath', 'יעל שחר', '0523344556', 'שוקו', 'dog', 'לברדור', 'confirmed'),
      mk(3, '09:30', 'dog-show', 'עומר גל', '0546677889', 'סטאר', 'dog', 'שיצו', 'confirmed'),
      mk(-3, '10:00', 'dog-full', 'מיכל כהן', '0501234567', 'בובי', 'dog', 'פודל מיניאטורי', 'done'),
      mk(-2, '14:00', 'cat-groom', 'נועה ברק', '0541112233', 'מיצי', 'cat', 'פרסי', 'done')
    ]);
    LS.set('seeded2', true);
  }

  const local = {
    mode: 'demo',
    async bookedRanges(key) {
      seedDemo();
      return LS.get('appointments', []).filter((a) => a.date === key && a.status !== 'cancelled').map((a) => ({ start: a.time, end: a.end }));
    },
    async create(input) {
      seedDemo();
      const all = LS.get('appointments', []);
      const s = svc(input.service);
      const start = toMin(input.time), end = start + s.duration;
      const booked = all.filter((a) => a.date === input.date && a.status !== 'cancelled').map((a) => ({ start: a.time, end: a.end }));
      if (!isFree(start, end, booked)) throw new Error('השעה שבחרת נתפסה זה עתה — אפשר לבחור שעה אחרת.');
      if (!input.force && LS.get('blocked', []).some((b) => b.date === input.date)) throw new Error('המספרה סגורה ביום הזה. אפשר לבחור יום אחר.');
      const appt = { id: 'a-' + Date.now().toString(36), date: input.date, time: input.time, end: fromMin(end), service: input.service,
        status: 'confirmed', owner: { name: input.owner.name, phone: normalizePhone(input.owner.phone) }, pet: input.pet, notes: input.notes || '', createdAt: new Date().toISOString() };
      all.push(appt); LS.set('appointments', all);
      const log = LS.get('sms', []);
      log.unshift({ id: 'sms-' + Date.now(), kind: 'confirmation', to: appt.owner.phone, body: smsText('confirmation', appt), at: new Date().toISOString(), simulated: true });
      LS.set('sms', log);
      return appt;
    },
    async list() { seedDemo(); return LS.get('appointments', []).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)); },
    async update(id, patch) {
      const all = LS.get('appointments', []);
      const i = all.findIndex((a) => a.id === id);
      if (i >= 0) { all[i] = { ...all[i], ...patch }; LS.set('appointments', all); }
    },
    async customers() {
      const appts = await this.list();
      const notes = LS.get('customerNotes', {});
      const map = new Map();
      appts.forEach((a) => {
        const k = normalizePhone(a.owner.phone);
        if (!map.has(k)) map.set(k, { phone: k, name: a.owner.name, pets: new Map(), visits: [], notes: notes[k] || '' });
        const c = map.get(k);
        c.pets.set(a.pet.name, a.pet);
        c.visits.push(a);
      });
      return [...map.values()].map((c) => ({ ...c, pets: [...c.pets.values()] }));
    },
    async saveCustomerNote(phone, text) { const n = LS.get('customerNotes', {}); n[phone] = text; LS.set('customerNotes', n); },
    async smsLog() { return LS.get('sms', []); },
    async blocked() { const l = LS.get('blocked', []); setBlocked(l); return l; },
    async addBlocked(date, note) { const l = LS.get('blocked', []).filter((b) => b.date !== date); l.push({ date, note: note || '' }); l.sort((a, b) => a.date.localeCompare(b.date)); LS.set('blocked', l); setBlocked(l); },
    async removeBlocked(date) { const l = LS.get('blocked', []).filter((b) => b.date !== date); LS.set('blocked', l); setBlocked(l); },
    async resetDemo() { ['appointments', 'sms', 'customerNotes', 'seeded', 'seeded2', 'blocked'].forEach((k) => localStorage.removeItem('gili.' + k)); }
  };

  /* -------------------- Supabase (REST + RPC) -------------------- */
  const SB = C.supabase;
  const sbOn = !!(SB.url && SB.anonKey);
  const sbHeaders = (token) => ({ apikey: SB.anonKey, Authorization: 'Bearer ' + (token || SB.anonKey), 'Content-Type': 'application/json' });
  const session = () => LS.get('session', null);

  async function rest(path, { method = 'GET', body, token, headers } = {}) {
    const res = await fetch(SB.url + path, { method, headers: { ...sbHeaders(token), ...headers }, body: body ? JSON.stringify(body) : undefined });
    if (!res.ok) { let m = res.statusText; try { m = (await res.json()).message || m; } catch {} throw new Error(m); }
    return res.status === 204 ? null : res.json();
  }

  const mapRow = (r) => ({ id: r.id, date: r.appt_date, time: r.start_time.slice(0, 5), end: r.end_time.slice(0, 5), service: r.service_id, status: r.status,
    owner: { name: r.customers?.full_name, phone: r.customers?.phone }, pet: { name: r.pets?.name, type: r.pets?.species, breed: r.pets?.breed }, notes: r.notes || '', createdAt: r.created_at });

  const remote = {
    mode: 'supabase',
    async bookedRanges(key) {
      const rows = await rest('/rest/v1/rpc/get_booked_ranges', { method: 'POST', body: { p_date: key } });
      return rows.map((r) => ({ start: r.start_time.slice(0, 5), end: r.end_time.slice(0, 5) }));
    },
    async create(input) {
      const row = await rest('/rest/v1/rpc/create_appointment', { method: 'POST', body: {
        p_service: input.service, p_date: input.date, p_time: input.time, p_owner_name: input.owner.name, p_phone: normalizePhone(input.owner.phone),
        p_pet_name: input.pet.name, p_species: input.pet.type, p_breed: input.pet.breed || null, p_notes: input.notes || null } });
      const s = svc(input.service);
      return { id: row.id || row, date: input.date, time: input.time, end: fromMin(toMin(input.time) + s.duration), service: input.service, status: 'confirmed',
        owner: { name: input.owner.name, phone: normalizePhone(input.owner.phone) }, pet: input.pet, notes: input.notes || '' };
    },
    async signIn(email, password) {
      const r = await rest('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } });
      LS.set('session', { token: r.access_token, email });
    },
    signOut() { localStorage.removeItem('gili.session'); },
    async list() {
      const s = session(); if (!s) throw new Error('נדרשת התחברות');
      const rows = await rest('/rest/v1/appointments?select=*,customers(full_name,phone),pets(name,species,breed)&order=appt_date.asc,start_time.asc', { token: s.token });
      return rows.map(mapRow);
    },
    async update(id, patch) {
      const s = session();
      const body = {}; if (patch.status) body.status = patch.status; if ('notes' in patch) body.notes = patch.notes;
      await rest('/rest/v1/appointments?id=eq.' + id, { method: 'PATCH', body, token: s.token, headers: { Prefer: 'return=minimal' } });
    },
    async customers() {
      const s = session();
      const rows = await rest('/rest/v1/customers?select=*,pets(*)&order=full_name.asc', { token: s.token });
      const appts = await this.list();
      return rows.map((c) => ({ phone: c.phone, name: c.full_name, notes: c.notes || '', id: c.id,
        pets: (c.pets || []).map((p) => ({ name: p.name, type: p.species, breed: p.breed })), visits: appts.filter((a) => a.owner.phone === c.phone) }));
    },
    async saveCustomerNote(phone, text) { const s = session(); await rest('/rest/v1/customers?phone=eq.' + phone, { method: 'PATCH', body: { notes: text }, token: s.token, headers: { Prefer: 'return=minimal' } }); },
    async smsLog() {
      const s = session();
      const rows = await rest('/rest/v1/sms_log?select=*&order=created_at.desc&limit=100', { token: s.token });
      return rows.map((r) => ({ id: r.id, kind: r.kind, to: r.to_phone, body: r.body, at: r.created_at, status: r.status }));
    },
    hasSession: () => !!session(),
    async blocked() {
      const rows = await rest('/rest/v1/blocked_days?select=day,note&day=gte.' + dateKey(new Date()) + '&order=day.asc');
      const l = rows.map((r) => ({ date: r.day, note: r.note || '' })); setBlocked(l); return l;
    },
    async addBlocked(date, note) { const s = session(); await rest('/rest/v1/blocked_days', { method: 'POST', body: { day: date, note: note || null }, token: s.token, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' } }); await this.blocked(); },
    async removeBlocked(date) { const s = session(); await rest('/rest/v1/blocked_days?day=eq.' + date, { method: 'DELETE', token: s.token, headers: { Prefer: 'return=minimal' } }); await this.blocked(); },
    async resetDemo() {}
  };

  window.Gili = Object.assign(window.Gili || {}, {
    db: sbOn ? remote : local,
    util: { pad, toMin, fromMin, dateKey, parseKey, DAYS, svc, normalizePhone, validPhone, slotsFor, smsText, isFree, blockedOf }
  });
})();

// Edge Function: send-sms — שולחת SMS אישור (או תזכורת) ללקוח ורושמת ב-sms_log.
// נקראת מ-Database Webhook/טריגר על INSERT ב-appointments (kind: 'confirmation')
// ומ-send-reminders (kind: 'reminder').
//
// Secrets (supabase secrets set ...):
//   SMS_PROVIDER = twilio | http      SMS_FROM = שם/מספר שולח
//   TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN          (עבור twilio)
//   SMS_HTTP_URL, SMS_HTTP_TOKEN                   (עבור ספק ישראלי עם API של HTTP, למשל 019 / SMS4Free / InforU)
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
const TEMPLATES = {
  confirmation: 'שלום {owner}! התור של {pet} במספריים של גילי נקבע בהצלחה ל{day} {date} בשעה {time}. כתובת: עמק החולה 32, מרכז שרבט, מודיעין. לשינוי או ביטול: 052-6717724',
  reminder: 'תזכורת: מחר, {day} {date} בשעה {time}, התור של {pet} במספריים של גילי (עמק החולה 32, מודיעין). נתראה! לשינוי: 052-6717724',
} as const;

const toE164 = (p: string) => '+972' + p.replace(/^0/, '');

async function deliver(to: string, body: string) {
  const provider = Deno.env.get('SMS_PROVIDER') ?? 'twilio';
  const from = Deno.env.get('SMS_FROM') ?? 'GiliScissors';
  if (provider === 'twilio') {
    const sid = Deno.env.get('TWILIO_ACCOUNT_SID')!, token = Deno.env.get('TWILIO_AUTH_TOKEN')!;
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: { Authorization: 'Basic ' + btoa(`${sid}:${token}`), 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ To: toE164(to), From: from, Body: body }),
    });
    const j = await res.json();
    if (!res.ok) throw new Error(j.message ?? 'twilio error');
    return j.sid as string;
  }
  // ספק HTTP גנרי — התאימו את גוף הבקשה לתיעוד הספק שתבחרו
  const res = await fetch(Deno.env.get('SMS_HTTP_URL')!, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + Deno.env.get('SMS_HTTP_TOKEN') },
    body: JSON.stringify({ to, from, message: body }),
  });
  if (!res.ok) throw new Error(`sms provider ${res.status}`);
  return (await res.json().catch(() => ({})))?.id ?? '';
}

Deno.serve(async (req) => {
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const payload = await req.json();
  const kind: 'confirmation' | 'reminder' = payload.kind ?? 'confirmation';
  const id: string = payload.appointment_id ?? payload.record?.id;
  if (!id) return new Response('missing appointment_id', { status: 400 });

  const { data: a, error } = await sb.from('appointments')
    .select('id, appt_date, start_time, confirmation_sent_at, reminder_sent_at, customers(full_name, phone, sms_consent), pets(name)')
    .eq('id', id).single();
  if (error || !a) return new Response('not found', { status: 404 });
  if (!a.customers.sms_consent) return new Response('no consent', { status: 200 });
  if (kind === 'confirmation' ? a.confirmation_sent_at : a.reminder_sent_at) return new Response('already sent', { status: 200 });

  const d = new Date(a.appt_date + 'T00:00:00');
  const body = TEMPLATES[kind]
    .replace('{owner}', a.customers.full_name.split(' ')[0]).replace('{pet}', a.pets.name)
    .replace('{day}', 'יום ' + DAYS[d.getDay()]).replace('{date}', `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`)
    .replace('{time}', a.start_time.slice(0, 5));

  const log = { appointment_id: a.id, kind, to_phone: a.customers.phone, body };
  try {
    const providerId = await deliver(a.customers.phone, body);
    await sb.from('sms_log').insert({ ...log, status: 'sent', provider_id: providerId });
    await sb.from('appointments').update({ [kind === 'confirmation' ? 'confirmation_sent_at' : 'reminder_sent_at']: new Date().toISOString() }).eq('id', a.id);
    return new Response('sent');
  } catch (e) {
    await sb.from('sms_log').insert({ ...log, status: 'failed', error: String(e) });
    return new Response('failed: ' + e, { status: 502 });
  }
});

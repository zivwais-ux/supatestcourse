// Edge Function: send-reminders — רצה פעם ביום (pg_cron) ושולחת תזכורת לכל התורים של מחר.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async () => {
  const url = Deno.env.get('SUPABASE_URL')!, key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const sb = createClient(url, key);
  // "מחר" לפי שעון ישראל
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jerusalem' }));
  now.setDate(now.getDate() + 1);
  const tomorrow = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const { data, error } = await sb.from('appointments').select('id').eq('appt_date', tomorrow).eq('status', 'confirmed').is('reminder_sent_at', null);
  if (error) return new Response(error.message, { status: 500 });

  let sent = 0;
  for (const a of data ?? []) {
    const r = await fetch(`${url}/functions/v1/send-sms`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify({ kind: 'reminder', appointment_id: a.id }) });
    if (r.ok) sent++;
  }
  return new Response(JSON.stringify({ tomorrow, total: data?.length ?? 0, sent }), { headers: { 'Content-Type': 'application/json' } });
});

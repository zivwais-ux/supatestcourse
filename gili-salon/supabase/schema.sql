-- ============================================================
-- המספריים של גילי — סכמת Supabase (מוכנה, עדיין לא הורצה)
-- להרצה: Supabase Dashboard → SQL Editor, או `supabase db push`
-- ============================================================
create extension if not exists pgcrypto;
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- ---------- טבלאות ----------
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null unique check (phone ~ '^05[0-9]{8}$'),
  sms_consent boolean not null default true,
  notes text,
  created_at timestamptz not null default now()
);

create table public.pets (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  name text not null,
  species text not null check (species in ('dog','cat')),
  breed text,
  notes text,
  created_at timestamptz not null default now(),
  unique (customer_id, name)
);

create table public.services (
  id text primary key,
  name text not null,
  species text not null check (species in ('dog','cat')),
  duration_min int not null check (duration_min > 0),
  active boolean not null default true
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id),
  pet_id uuid not null references public.pets(id),
  service_id text not null references public.services(id),
  appt_date date not null,
  start_time time not null,
  end_time time not null,
  status text not null default 'confirmed' check (status in ('confirmed','done','cancelled','noshow')),
  notes text,
  confirmation_sent_at timestamptz,
  reminder_sent_at timestamptz,
  created_at timestamptz not null default now(),
  check (end_time > start_time)
);
create index on public.appointments (appt_date, start_time);

-- ימים סגורים (חופשה/חג) — מנוהלים ממסך הניהול
create table public.blocked_days (
  day date primary key,
  note text,
  created_at timestamptz not null default now()
);

create table public.sms_log (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid references public.appointments(id) on delete set null,
  kind text not null check (kind in ('confirmation','reminder')),
  to_phone text not null,
  body text not null,
  status text not null default 'queued',   -- queued | sent | failed
  provider_id text,
  error text,
  created_at timestamptz not null default now()
);

insert into public.services (id, name, species, duration_min) values
 ('dog-full',  'תספורת וטיפוח מלא לכלב', 'dog', 90),
 ('dog-bath',  'רחצה, ייבוש והברשה',     'dog', 60),
 ('dog-deshed','דילול והפחתת נשירה',     'dog', 90),
 ('dog-season','תספורת עונתית',          'dog', 90),
 ('dog-show',  'הכנה לתערוכה',           'dog', 150),
 ('cat-groom', 'טיפוח וגזירה לחתולים',   'cat', 60)
on conflict (id) do nothing;

-- ---------- הרשאות (RLS) ----------
-- הציבור (anon) לא קורא ולא כותב ישירות לטבלאות; הוא עובד רק דרך שתי פונקציות ה-RPC למטה.
-- צוות (גילי) מתחבר דרך Supabase Auth ומקבל גישה מלאה: נוסיף אותה ב-staff.
create table public.staff (user_id uuid primary key references auth.users(id) on delete cascade);

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.staff where user_id = auth.uid()) $$;

alter table public.customers    enable row level security;
alter table public.pets         enable row level security;
alter table public.services     enable row level security;
alter table public.appointments enable row level security;
alter table public.sms_log      enable row level security;
alter table public.staff        enable row level security;
alter table public.blocked_days enable row level security;

create policy staff_all_customers    on public.customers    for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy staff_all_pets         on public.pets         for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy staff_all_appointments on public.appointments for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy staff_read_sms         on public.sms_log      for select to authenticated using (public.is_staff());
create policy staff_all_services     on public.services     for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy public_read_services   on public.services     for select to anon, authenticated using (active);
create policy public_read_blocked    on public.blocked_days for select to anon, authenticated using (true);
create policy staff_all_blocked      on public.blocked_days for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- ---------- RPC ציבורי: שעות תפוסות (בלי פרטי לקוחות) ----------
create or replace function public.get_booked_ranges(p_date date)
returns table (start_time time, end_time time)
language sql stable security definer set search_path = public as
$$ select a.start_time, a.end_time from public.appointments a where a.appt_date = p_date and a.status <> 'cancelled' $$;

-- ---------- RPC ציבורי: קביעת תור (אטומי + בדיקות בצד שרת) ----------
create or replace function public.create_appointment(
  p_service text, p_date date, p_time time, p_owner_name text, p_phone text,
  p_pet_name text, p_species text, p_breed text default null, p_notes text default null)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_dur int; v_end time; v_cust uuid; v_pet uuid; v_id uuid; v_dow int;
  v_open time := '07:30'; v_close time := '18:00'; v_capacity int := 1;
begin
  select duration_min into v_dur from services where id = p_service and active and species = p_species;
  if v_dur is null then raise exception 'שירות לא תקין'; end if;
  if p_phone !~ '^05[0-9]{8}$' then raise exception 'מספר טלפון לא תקין'; end if;
  if length(trim(p_owner_name)) < 2 or length(trim(p_pet_name)) < 1 then raise exception 'פרטים חסרים'; end if;

  v_dow := extract(dow from p_date);                       -- 0 = ראשון
  if v_dow in (5, 6) then raise exception 'העסק סגור ביום זה'; end if;
  if exists (select 1 from blocked_days where day = p_date) and not public.is_staff() then raise exception 'המספרה סגורה ביום זה'; end if;
  if (p_date + p_time) < (now() at time zone 'Asia/Jerusalem') + interval '2 hours' then raise exception 'לא ניתן לקבוע תור בעבר'; end if;
  if p_date > current_date + 60 then raise exception 'התאריך רחוק מדי'; end if;
  v_end := p_time + make_interval(mins => v_dur);
  if p_time < v_open or v_end > v_close then raise exception 'מחוץ לשעות הפעילות'; end if;

  perform pg_advisory_xact_lock(hashtext(p_date::text));   -- מונע שני תורים באותה שעה במקביל
  if (select count(*) from appointments where appt_date = p_date and status <> 'cancelled'
        and p_time < end_time and v_end > start_time) >= v_capacity then
    raise exception 'השעה שבחרת נתפסה זה עתה';
  end if;

  insert into customers (full_name, phone) values (trim(p_owner_name), p_phone)
    on conflict (phone) do update set full_name = excluded.full_name returning id into v_cust;
  insert into pets (customer_id, name, species, breed) values (v_cust, trim(p_pet_name), p_species, nullif(trim(p_breed), ''))
    on conflict (customer_id, name) do update set breed = coalesce(excluded.breed, pets.breed) returning id into v_pet;
  insert into appointments (customer_id, pet_id, service_id, appt_date, start_time, end_time, notes)
    values (v_cust, v_pet, p_service, p_date, p_time, v_end, nullif(trim(p_notes), '')) returning id into v_id;
  return v_id;
end $$;

revoke all on function public.create_appointment from public;
grant execute on function public.create_appointment, public.get_booked_ranges to anon, authenticated;

-- ---------- SMS: אישור מיידי (Database Webhook → Edge Function) ----------
-- בלוח הבקרה: Database → Webhooks → Create: טבלה appointments, אירוע INSERT,
-- יעד: Supabase Edge Function "send-sms". (או לחילופין הטריגר שלמטה.)
-- החלף <PROJECT_REF> ו-<SERVICE_ROLE_KEY> (נשמרים ב-Vault, לא בקוד).
-- create or replace function public.notify_new_appointment() returns trigger language plpgsql security definer as $f$
-- begin
--   perform net.http_post(
--     url := 'https://<PROJECT_REF>.supabase.co/functions/v1/send-sms',
--     headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'service_role_key')),
--     body := jsonb_build_object('kind','confirmation','appointment_id', new.id));
--   return new;
-- end $f$;
-- create trigger trg_notify_new_appointment after insert on public.appointments for each row execute function public.notify_new_appointment();

-- ---------- SMS: תזכורת יום לפני — כל יום ב-17:00 שעון ישראל (14:00 UTC בחורף / 14:00 UTC משוער) ----------
-- select cron.schedule('gili-daily-reminders', '0 14 * * *', $$
--   select net.http_post(
--     url := 'https://<PROJECT_REF>.supabase.co/functions/v1/send-reminders',
--     headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'service_role_key')),
--     body := '{}'::jsonb);
-- $$);

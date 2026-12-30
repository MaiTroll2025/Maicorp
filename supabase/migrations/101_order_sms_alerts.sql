create table if not exists public.order_sms_alerts (
  order_id uuid primary key references public.orders(id) on delete cascade,
  status text not null check (status in ('SENDING', 'SENT', 'FAILED')),
  attempt_count integer not null default 1 check (attempt_count > 0),
  twilio_message_sid text,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.order_sms_alerts enable row level security;
revoke all on table public.order_sms_alerts from anon, authenticated;
grant all on table public.order_sms_alerts to service_role;

-- Affiliate portal production setup. Apply after schema.sql in the Supabase SQL editor.
create type affiliate_status as enum ('pending', 'active', 'suspended');
create type referral_status as enum ('clicked', 'signed_up', 'converted', 'churned');
create type payout_status as enum ('pending', 'processing', 'paid');
create type payout_method as enum ('paypal', 'ach');
create type affiliate_channel as enum ('insurance_agent', 'content_creator', 'repair_shop', 'dealership', 'other');

create table affiliates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  channel affiliate_channel not null default 'other',
  company text,
  code text not null unique,
  status affiliate_status not null default 'pending',
  commission_rate numeric(4,3) not null default 0.300,
  commission_months smallint not null default 12,
  payout_email text not null,
  payout_method payout_method not null default 'paypal',
  joined_at timestamptz not null default now()
);

create table referrals (
  id uuid primary key default gen_random_uuid(),
  affiliate_id uuid not null references affiliates(id) on delete cascade,
  label text not null default 'Referral',
  status referral_status not null default 'signed_up',
  plan_id smallint references plans(id),
  months_paid smallint not null default 0 check (months_paid >= 0),
  earned numeric(8,2) not null default 0 check (earned >= 0),
  created_at timestamptz not null default now(),
  converted_at timestamptz
);
create index referrals_affiliate_idx on referrals (affiliate_id);

create table affiliate_payouts (
  id uuid primary key default gen_random_uuid(),
  affiliate_id uuid not null references affiliates(id) on delete cascade,
  amount numeric(8,2) not null check (amount > 0),
  period text not null,
  status payout_status not null default 'pending',
  method payout_method not null default 'paypal',
  requested_at timestamptz not null default now(),
  paid_at timestamptz
);
create index affiliate_payouts_affiliate_idx on affiliate_payouts (affiliate_id);

-- Create a pending partner record at signup; the browser cannot forge its status or code.
create or replace function public.create_affiliate_for_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  metadata jsonb := new.raw_user_meta_data;
  referral_code text;
begin
  if coalesce(metadata ->> 'account_type', '') <> 'affiliate' then
    return new;
  end if;

  referral_code := 'DUK-' || upper(substr(encode(gen_random_bytes(5), 'hex'), 1, 8));
  insert into public.affiliates (
    user_id, name, email, channel, company, code, payout_email, payout_method
  ) values (
    new.id,
    trim(metadata ->> 'full_name'),
    lower(new.email),
    (metadata ->> 'channel')::public.affiliate_channel,
    nullif(trim(metadata ->> 'company'), ''),
    referral_code,
    lower(metadata ->> 'payout_email'),
    (metadata ->> 'payout_method')::public.payout_method
  );
  return new;
end;
$$;

create trigger on_auth_user_created_affiliate
  after insert on auth.users
  for each row execute function public.create_affiliate_for_auth_user();

alter table affiliates enable row level security;
alter table referrals enable row level security;
alter table affiliate_payouts enable row level security;

create policy "affiliate_read_own_account" on affiliates
  for select to authenticated using (user_id = auth.uid());
create policy "affiliate_update_own_payout_details" on affiliates
  for update to authenticated using (user_id = auth.uid())
  with check (user_id = auth.uid());
create policy "staff_manage_affiliates" on affiliates
  for all to authenticated using (is_staff()) with check (is_staff());

create or replace function public.guard_affiliate_status_update()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.status is distinct from old.status and not is_staff() then
    raise exception 'Only staff can change affiliate status';
  end if;
  return new;
end;
$$;

create trigger guard_affiliate_status_update
  before update on affiliates
  for each row execute function public.guard_affiliate_status_update();

create policy "affiliate_read_own_referrals" on referrals
  for select to authenticated using (
    exists (select 1 from affiliates a where a.id = affiliate_id and a.user_id = auth.uid())
  );
create policy "staff_manage_referrals" on referrals
  for all to authenticated using (is_staff()) with check (is_staff());

create policy "affiliate_read_own_payouts" on affiliate_payouts
  for select to authenticated using (
    exists (select 1 from affiliates a where a.id = affiliate_id and a.user_id = auth.uid())
  );
create policy "staff_manage_payouts" on affiliate_payouts
  for all to authenticated using (is_staff()) with check (is_staff());

revoke insert, update, delete on affiliates from anon, authenticated;
grant select on affiliates to authenticated;
grant update (payout_email, payout_method) on affiliates to authenticated;
grant update (status) on affiliates to authenticated;
grant select, insert, update, delete on referrals, affiliate_payouts to authenticated;

-- Staff records verified commissions in referrals.earned; affiliates can request only their
-- available balance. Stripe-based verification and click tracking are intentionally separate.
create or replace function public.request_affiliate_payout()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  partner public.affiliates%rowtype;
  available numeric(8,2);
  payout public.affiliate_payouts%rowtype;
begin
  select * into partner
  from public.affiliates
  where user_id = auth.uid()
  for update;

  if not found or partner.status <> 'active' then
    raise exception 'Only approved partners can request payouts';
  end if;

  select coalesce((select sum(r.earned) from public.referrals r
                   where r.affiliate_id = partner.id), 0)
       - coalesce((select sum(p.amount) from public.affiliate_payouts p
                   where p.affiliate_id = partner.id), 0)
    into available;

  if available < 25 then
    raise exception 'The minimum payout balance is $25';
  end if;

  insert into public.affiliate_payouts (affiliate_id, amount, period, method)
  values (
    partner.id,
    round(available, 2),
    to_char(current_date, 'Mon YYYY'),
    partner.payout_method
  )
  returning * into payout;

  return to_jsonb(payout);
end;
$$;

revoke all on function public.request_affiliate_payout() from public, anon;
grant execute on function public.request_affiliate_payout() to authenticated;

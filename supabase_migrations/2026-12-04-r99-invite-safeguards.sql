-- Round 99: invite rewards that can't be farmed with fake shops.
-- A claim is only recorded at sign-up. The 2 free months unlock after the new shop really uses Nifti:
-- 7+ days since joining, activity on 4+ different days, 10+ records, 3+ different customers.
-- Blocked outright: unverified email, throwaway email domains, the same person (same email inbox,
-- same phone/GCash number, same device). Held for the founder: same network as the inviter,
-- more than 3 claims in a day or 10 in 30 days. Unused claims lapse after 45 days.

alter table public.referral_claims add column if not exists status text not null default 'pending';
alter table public.referral_claims add column if not exists why text;
alter table public.referral_claims add column if not exists decided_at timestamptz;
alter table public.referral_claims add column if not exists flags jsonb not null default '{}'::jsonb;
alter table public.referral_claims drop constraint if exists referral_claims_status_chk;
alter table public.referral_claims add constraint referral_claims_status_chk check (status in ('pending', 'granted', 'held', 'rejected'));
create index if not exists referral_claims_ref on public.referral_claims(referrer_business, status);

create table if not exists public.device_marks(
  business_id uuid not null, device_hash text not null, ip_hash text,
  first_seen timestamptz not null default now(), last_seen timestamptz not null default now(),
  primary key (business_id, device_hash));
create index if not exists device_marks_dev on public.device_marks(device_hash);
create index if not exists device_marks_ip on public.device_marks(ip_hash, last_seen);
alter table public.device_marks enable row level security; -- no policies: only the functions below read or write it

-- network fingerprint: same /24 (IPv4) or /64 (IPv6) = same network. Only a salted hash is kept.
create or replace function public.nf_ip_hash() returns text
language plpgsql stable security definer set search_path = public, extensions as $$
declare h json; ip text;
begin
  begin h := current_setting('request.headers', true)::json; exception when others then h := null; end;
  if h is null then return null; end if;
  ip := btrim(split_part(coalesce(h->>'cf-connecting-ip', h->>'x-real-ip', h->>'x-forwarded-for', ''), ',', 1));
  if ip = '' then return null; end if;
  if ip ~ '^\d+\.\d+\.\d+\.\d+$' then ip := regexp_replace(ip, '\.\d+$', '.0');
  elsif position(':' in ip) > 0 then ip := array_to_string((string_to_array(ip, ':'))[1:4], ':'); end if;
  return encode(extensions.digest('nifti-net:' || ip, 'sha256'), 'hex');
end $$;

create or replace function public.nf_dev_hash(p_device text) returns text
language sql immutable set search_path = public, extensions as $$
  select case when length(coalesce(p_device, '')) >= 16 then encode(extensions.digest('nifti-dev:' || left(p_device, 128), 'sha256'), 'hex') end
$$;

-- one inbox = one person: gmail ignores dots and +tags, everyone ignores +tags
create or replace function public.nf_norm_email(p text) returns text
language sql immutable as $$
  with e as (select lower(btrim(coalesce(p, ''))) v)
  select case when position('@' in v) = 0 then v else
    (case when split_part(v, '@', 2) in ('gmail.com', 'googlemail.com') then replace(split_part(split_part(v, '@', 1), '+', 1), '.', '') else split_part(split_part(v, '@', 1), '+', 1) end)
    || '@' || (case when split_part(v, '@', 2) = 'googlemail.com' then 'gmail.com' else split_part(v, '@', 2) end) end from e
$$;

create or replace function public.nf_disposable(p text) returns boolean
language sql immutable as $$
  select split_part(lower(coalesce(p, '')), '@', 2) = any (array['mailinator.com','guerrillamail.com','guerrillamail.info','guerrillamail.net','guerrillamail.org','sharklasers.com','grr.la','10minutemail.com','10minutemail.net','temp-mail.org','temp-mail.io','tempmail.com','tempmail.net','tempmail.dev','tempmailo.com','tempmail.plus','tempr.email','yopmail.com','yopmail.net','trashmail.com','trashmail.de','getnada.com','nada.email','dispostable.com','maildrop.cc','mintemail.com','throwawaymail.com','fakeinbox.com','emailondeck.com','moakt.com','mohmal.com','discard.email','mailnesia.com','spamgourmet.com','burnermail.io','33mail.com','mailcatch.com','inboxkitten.com','emailfake.com','minuteinbox.com','mail.tm','mail.gw','tmpmail.org','tmpmail.net','fakemail.net','spam4.me','luxusmail.org','mailpoof.com','owlymail.com','cyclic.email','emltmp.com','tmail.ws','dropmail.me','10mail.org','zeroe.ml','byom.de','mytemp.email','tempinbox.com','instantemailaddress.com','anonaddy.me','duck.com'])
    or split_part(lower(coalesce(p, '')), '@', 2) ~ '(temp|trash|throwaway|disposable|fake|burner|10min|minute)[-.]?(e?mail|inbox|box)'
$$;

create or replace function public.nifti_mark_device(p_device text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare me uuid := public.nifti_my_business(); d text := public.nf_dev_hash(p_device);
begin
  if me is null or d is null then return; end if;
  insert into device_marks(business_id, device_hash, ip_hash) values (me, d, public.nf_ip_hash())
  on conflict (business_id, device_hash) do update set last_seen = now(), ip_hash = coalesce(excluded.ip_hash, device_marks.ip_hash);
end $$;

-- how much a shop really used Nifti (first 45 days after it joined)
create or replace function public.nf_shop_use(p_biz uuid, p_since timestamptz) returns jsonb
language sql stable security definer set search_path = public as $$
  with ev as (
    select (created_at at time zone 'Asia/Manila')::date d, nullif(lower(btrim(coalesce(customer_name, ''))), '') c from downstream_sales where business_id = p_biz and voided_at is null and created_at >= p_since - interval '2 days'
    union all select (created_at at time zone 'Asia/Manila')::date, case when supplier_business_id = p_biz then buyer_business_id::text end from purchase_orders where (supplier_business_id = p_biz or buyer_business_id = p_biz) and coalesce(status, '') not in ('draft', 'cancelled') and created_at >= p_since - interval '2 days'
    union all select (created_at at time zone 'Asia/Manila')::date, null from expenses where business_id = p_biz and deleted_at is null and created_at >= p_since - interval '2 days'
    union all select (closed_at at time zone 'Asia/Manila')::date, null from cash_counts where business_id = p_biz and closed_at >= p_since - interval '2 days')
  select jsonb_build_object('records', count(*), 'days', count(distinct d), 'customers', count(distinct c)) from ev
$$;

-- phone / GCash numbers a shop shows (10+ digits), to catch one owner running both shops
create or replace function public.nf_shop_numbers(p_biz uuid) returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(distinct right(m[1], 10)), '{}') from businesses b,
    regexp_matches(regexp_replace(coalesce(b.payment_methods::text, '') || ' ' || coalesce(b.public_profile::text, '') || ' ' || coalesce(b.shared_contact::text, '') || ' ' || coalesce(b.store::text, ''), '[\s\-()]', '', 'g'), '(\d{10,13})', 'g') m
  where b.id = p_biz
$$;

create or replace function public.nf_referral_grant(p_ref uuid, p_new uuid) returns void
language plpgsql security definer set search_path = public as $$
declare given int;
begin
  update referral_claims set status = 'granted', why = null, decided_at = now() where referred_business = p_new and status in ('pending', 'held');
  insert into plan_credits(business_id, months, reason, other_business) values (p_new, 2, 'joined_by_invite', p_ref) on conflict do nothing;
  select coalesce(sum(months), 0) into given from plan_credits where business_id = p_ref and reason = 'invited_a_shop';
  if given < 12 then insert into plan_credits(business_id, months, reason, other_business) values (p_ref, 2, 'invited_a_shop', p_new) on conflict do nothing; end if;
  perform public.nifti_notify(p_ref, '🎉 You earned 2 free months of Pro', (select name from businesses where id = p_new) || ' is using Nifti. Your months are saved for after beta.', './#invite', 'orders');
  perform public.nifti_notify(p_new, '🎉 2 free months of Pro are yours', 'Saved for after beta, for using Nifti this week.', './#invite', 'orders');
end $$;

-- check waiting claims for one shop (as inviter or as the new shop). Cheap; runs when either side opens the invite screen.
create or replace function public.nf_referral_settle(p_biz uuid) returns void
language plpgsql security definer set search_path = public as $$
declare r record; u jsonb; shared boolean;
begin
  for r in select * from referral_claims where status = 'pending' and (referrer_business = p_biz or referred_business = p_biz) loop
    if exists (select 1 from businesses where id = r.referred_business and banned_at is not null) then
      update referral_claims set status = 'rejected', why = 'banned', decided_at = now() where referred_business = r.referred_business; continue; end if;
    shared := exists (select 1 from unnest(public.nf_shop_numbers(r.referred_business)) n where n = any (public.nf_shop_numbers(r.referrer_business)));
    if shared then update referral_claims set status = 'rejected', why = 'same_owner', decided_at = now() where referred_business = r.referred_business; continue; end if;
    if exists (select 1 from device_marks a join device_marks b on a.device_hash = b.device_hash where a.business_id = r.referred_business and b.business_id = r.referrer_business) then
      update referral_claims set status = 'rejected', why = 'same_device', decided_at = now() where referred_business = r.referred_business; continue; end if;
    u := public.nf_shop_use(r.referred_business, r.created_at);
    if now() >= r.created_at + interval '7 days' and (u->>'days')::int >= 4 and (u->>'records')::int >= 10 and (u->>'customers')::int >= 3 then
      perform public.nf_referral_grant(r.referrer_business, r.referred_business);
    elsif now() > r.created_at + interval '45 days' then
      update referral_claims set status = 'rejected', why = 'inactive', decided_at = now() where referred_business = r.referred_business;
    end if;
  end loop;
end $$;

drop function if exists public.claim_referral(text, text);
create or replace function public.claim_referral(p_code text, p_device text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me uuid := public.nifti_my_business(); ref uuid; em text; ver timestamptz; dh text := public.nf_dev_hash(p_device); ih text := public.nf_ip_hash();
  st text := 'pending'; why text := null;
begin
  if me is null then raise exception 'Sign in first.'; end if;
  select business_id into ref from referrals where code = upper(btrim(coalesce(p_code, '')));
  if ref is null then return jsonb_build_object('ok', false, 'why', 'unknown'); end if;
  if ref = me then return jsonb_build_object('ok', false, 'why', 'self'); end if;
  if exists (select 1 from referral_claims where referred_business = me) then return jsonb_build_object('ok', false, 'why', 'already'); end if;
  if (select created_at from businesses where id = me) < now() - interval '30 days' then return jsonb_build_object('ok', false, 'why', 'old'); end if;
  select email, email_confirmed_at into em, ver from auth.users where id = auth.uid();
  if ver is null then return jsonb_build_object('ok', false, 'why', 'verify'); end if;
  if dh is not null then perform public.nifti_mark_device(p_device); end if;
  if public.nf_disposable(em) then st := 'rejected'; why := 'email';
  elsif exists (select 1 from team_members t where t.business_id = ref and public.nf_norm_email(t.email) = public.nf_norm_email(em)) then st := 'rejected'; why := 'self';
  elsif exists (select 1 from device_marks a join device_marks b on a.device_hash = b.device_hash where a.business_id = me and b.business_id = ref) then st := 'rejected'; why := 'same_device';
  elsif ih is not null and exists (select 1 from device_marks where business_id = ref and ip_hash = ih and last_seen > now() - interval '30 days') then st := 'held'; why := 'same_network';
  elsif (select count(*) from referral_claims where referrer_business = ref and created_at > now() - interval '1 day') >= 3
     or (select count(*) from referral_claims where referrer_business = ref and created_at > now() - interval '30 days') >= 10 then st := 'held'; why := 'too_many';
  end if;
  insert into referral_claims(referred_business, referrer_business, code, status, why, flags, decided_at)
    values (me, ref, upper(btrim(p_code)), st, why, jsonb_build_object('device', dh is not null, 'net', ih is not null), case when st = 'rejected' then now() end);
  if st = 'rejected' then return jsonb_build_object('ok', false, 'why', 'blocked'); end if;
  perform public.nifti_notify(ref, 'A shop joined with your invite link', (select name from businesses where id = me) || ' joined. Your 2 free months unlock once they use Nifti for a week.', './#invite', 'orders');
  return jsonb_build_object('ok', true, 'status', st, 'by', (select name from businesses where id = ref));
end $$;

-- old app versions still call the one-argument form
create or replace function public.claim_referral(p_code text) returns jsonb
language sql security definer set search_path = public as $$ select public.claim_referral(p_code, null::text) $$;

create or replace function public.my_referral() returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me uuid := public.nifti_my_business(); c text; tries int := 0;
begin
  if me is null then raise exception 'Sign in first.'; end if;
  perform public.nf_referral_settle(me);
  insert into referrals(business_id) select me where not exists (select 1 from referrals where business_id = me);
  select code into c from referrals where business_id = me;
  while c is null and tries < 8 loop
    c := upper(substr(translate(encode(extensions.gen_random_bytes(8), 'base64'), '+/=0O1IL', ''), 1, 6));
    if length(c) < 6 or exists (select 1 from referrals where code = c) then c := null; tries := tries + 1; continue; end if;
    update referrals set code = c where business_id = me;
  end loop;
  return jsonb_build_object('code', c,
    'joined', (select count(*) from referral_claims where referrer_business = me and status = 'granted'),
    'waiting', (select count(*) from referral_claims where referrer_business = me and status in ('pending', 'held')),
    'months', coalesce((select sum(months) from plan_credits where business_id = me and used_at is null), 0),
    'shops', coalesce((select jsonb_agg(jsonb_build_object('name', b.name, 'status', r.status, 'since', r.created_at,
        'use', case when r.status = 'pending' then public.nf_shop_use(r.referred_business, r.created_at) end) order by r.created_at desc)
      from (select * from referral_claims where referrer_business = me order by created_at desc limit 12) r join businesses b on b.id = r.referred_business), '[]'::jsonb),
    'invited_by', (select b.name from referral_claims r join businesses b on b.id = r.referrer_business where r.referred_business = me and r.status <> 'rejected'),
    'my_status', (select status from referral_claims where referred_business = me));
end $$;

-- founder review of held claims
create or replace function public.admin_referrals() returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_platform_admin() then raise exception 'Not allowed'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('new', r.referred_business, 'new_name', n.name, 'by', r.referrer_business, 'by_name', b.name, 'status', r.status, 'why', r.why,
      'at', r.created_at, 'use', public.nf_shop_use(r.referred_business, r.created_at)) order by (r.status = 'held') desc, r.created_at desc)
    from referral_claims r join businesses n on n.id = r.referred_business join businesses b on b.id = r.referrer_business), '[]'::jsonb);
end $$;
create or replace function public.admin_referral_decide(p_business uuid, p_approve boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_platform_admin() then raise exception 'Not allowed'; end if;
  -- approving only clears the suspicion: the shop still has to use Nifti for a week before months are given
  update referral_claims set status = case when p_approve then 'pending' else 'rejected' end, why = case when p_approve then null else 'founder' end,
    decided_at = case when p_approve then null else now() end where referred_business = p_business and status in ('pending', 'held');
  if p_approve then perform public.nf_referral_settle(p_business); end if;
end $$;

revoke all on function public.nf_ip_hash(), public.nf_dev_hash(text), public.nf_shop_use(uuid, timestamptz), public.nf_shop_numbers(uuid), public.nf_referral_grant(uuid, uuid), public.nf_referral_settle(uuid) from public, anon, authenticated;
revoke all on function public.nifti_mark_device(text), public.claim_referral(text, text), public.claim_referral(text), public.my_referral(), public.admin_referrals(), public.admin_referral_decide(uuid, boolean) from public, anon;
grant execute on function public.nifti_mark_device(text), public.claim_referral(text, text), public.claim_referral(text), public.my_referral(), public.admin_referrals(), public.admin_referral_decide(uuid, boolean) to authenticated;

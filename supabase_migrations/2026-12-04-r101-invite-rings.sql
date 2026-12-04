-- Round 101: closes the remaining ways to farm invite months.
-- 1. Rings: two invited shops on the same phone/device  -> rejected; on the same network within 30 days -> held for the founder.
-- 2. The inviter can't be the new shop's "customers": orders with the inviter don't count, and if most of the
--    new shop's customers are also the inviter's customers, it is held for the founder.
-- 3. Real selling: at least P500 of sales recorded (not counting the inviter).
-- 4. Monthly cap: more than 5 rewards in a calendar month -> the rest wait for the founder.
-- 5. Take-back: if an invited shop is banned within 60 days of the reward, unused months from that invite are revoked.

alter table public.plan_credits add column if not exists revoked_at timestamptz;
alter table public.plan_credits add column if not exists revoked_why text;

-- usage that ignores everything done with the inviter
create or replace function public.nf_shop_use_ex(p_biz uuid, p_since timestamptz, p_ex uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  with ev as (
    select (created_at at time zone 'Asia/Manila')::date d, nullif(lower(btrim(coalesce(customer_name, ''))), '') c, coalesce(total, 0) amt
      from downstream_sales where business_id = p_biz and voided_at is null and created_at >= p_since - interval '2 days'
    union all select (created_at at time zone 'Asia/Manila')::date, case when supplier_business_id = p_biz then buyer_business_id::text end, 0
      from purchase_orders where (supplier_business_id = p_biz or buyer_business_id = p_biz)
        and coalesce(buyer_business_id, '00000000-0000-0000-0000-000000000000'::uuid) <> p_ex and coalesce(supplier_business_id, '00000000-0000-0000-0000-000000000000'::uuid) <> p_ex
        and coalesce(status, '') not in ('draft', 'cancelled') and created_at >= p_since - interval '2 days'
    union all select (created_at at time zone 'Asia/Manila')::date, null, 0 from expenses where business_id = p_biz and deleted_at is null and created_at >= p_since - interval '2 days'
    union all select (closed_at at time zone 'Asia/Manila')::date, null, 0 from cash_counts where business_id = p_biz and closed_at >= p_since - interval '2 days')
  select jsonb_build_object('records', count(*), 'days', count(distinct d), 'customers', count(distinct c), 'sales', coalesce(sum(amt), 0)) from ev
$$;

-- share of the new shop's customer names that the inviter also sells to
create or replace function public.nf_cust_overlap(p_new uuid, p_ref uuid) returns numeric
language sql stable security definer set search_path = public as $$
  with a as (select distinct lower(btrim(customer_name)) n from downstream_sales where business_id = p_new and voided_at is null and nullif(btrim(coalesce(customer_name, '')), '') is not null),
       b as (select distinct lower(btrim(customer_name)) n from downstream_sales where business_id = p_ref and voided_at is null and nullif(btrim(coalesce(customer_name, '')), '') is not null)
  select case when (select count(*) from a) < 3 then 0 else round((select count(*) from a join b using (n))::numeric / (select count(*) from a), 2) end
$$;

create or replace function public.nf_referral_grant(p_ref uuid, p_new uuid) returns void
language plpgsql security definer set search_path = public as $$
declare given int;
begin
  update referral_claims set status = 'granted', why = null, decided_at = now() where referred_business = p_new and status in ('pending', 'held');
  insert into plan_credits(business_id, months, reason, other_business) values (p_new, 2, 'joined_by_invite', p_ref) on conflict do nothing;
  select coalesce(sum(months), 0) into given from plan_credits where business_id = p_ref and reason = 'invited_a_shop' and revoked_at is null;
  if given < 12 then insert into plan_credits(business_id, months, reason, other_business) values (p_ref, 2, 'invited_a_shop', p_new) on conflict do nothing; end if;
  perform public.nifti_notify(p_ref, 'You earned 2 free months of Pro', (select name from businesses where id = p_new) || ' is using Nifti. Your months are saved for after beta.', './#invite', 'orders');
  perform public.nifti_notify(p_new, '2 free months of Pro are yours', 'Saved for after beta, for using Nifti this week.', './#invite', 'orders');
end $$;

create or replace function public.nf_referral_settle(p_biz uuid) returns void
language plpgsql security definer set search_path = public as $$
declare r record; u jsonb; shared boolean; ov numeric; month_n int;
begin
  -- take-back: banned within 60 days of the reward
  for r in select * from referral_claims where status = 'granted' and (referrer_business = p_biz or referred_business = p_biz) and decided_at > now() - interval '60 days' loop
    if exists (select 1 from businesses where id = r.referred_business and banned_at is not null) then
      update plan_credits set revoked_at = now(), revoked_why = 'invited_shop_banned'
        where used_at is null and revoked_at is null and ((business_id = r.referrer_business and other_business = r.referred_business and reason = 'invited_a_shop') or (business_id = r.referred_business and reason = 'joined_by_invite'));
      update referral_claims set status = 'rejected', why = 'banned_after', decided_at = now() where referred_business = r.referred_business;
    end if;
  end loop;
  for r in select * from referral_claims where status = 'pending' and (referrer_business = p_biz or referred_business = p_biz) loop
    if exists (select 1 from businesses where id = r.referred_business and banned_at is not null) then
      update referral_claims set status = 'rejected', why = 'banned', decided_at = now() where referred_business = r.referred_business; continue; end if;
    shared := exists (select 1 from unnest(public.nf_shop_numbers(r.referred_business)) n where n = any (public.nf_shop_numbers(r.referrer_business)));
    if shared then update referral_claims set status = 'rejected', why = 'same_owner', decided_at = now() where referred_business = r.referred_business; continue; end if;
    if exists (select 1 from device_marks a join device_marks b on a.device_hash = b.device_hash where a.business_id = r.referred_business and b.business_id = r.referrer_business) then
      update referral_claims set status = 'rejected', why = 'same_device', decided_at = now() where referred_business = r.referred_business; continue; end if;
    -- ring: another shop invited by the same person on the same phone
    if exists (select 1 from referral_claims o join device_marks a on a.business_id = r.referred_business join device_marks b on b.business_id = o.referred_business and b.device_hash = a.device_hash
               where o.referrer_business = r.referrer_business and o.referred_business <> r.referred_business) then
      update referral_claims set status = 'rejected', why = 'same_device_ring', decided_at = now() where referred_business = r.referred_business; continue; end if;
    -- ring: another shop invited by the same person on the same network this month
    if exists (select 1 from referral_claims o join device_marks a on a.business_id = r.referred_business join device_marks b on b.business_id = o.referred_business and b.ip_hash = a.ip_hash
               where a.ip_hash is not null and o.referrer_business = r.referrer_business and o.referred_business <> r.referred_business and b.last_seen > now() - interval '30 days') then
      update referral_claims set status = 'held', why = 'network_ring' where referred_business = r.referred_business; continue; end if;
    ov := public.nf_cust_overlap(r.referred_business, r.referrer_business);
    if ov >= 0.6 then update referral_claims set status = 'held', why = 'shared_customers', flags = flags || jsonb_build_object('overlap', ov) where referred_business = r.referred_business; continue; end if;
    u := public.nf_shop_use_ex(r.referred_business, r.created_at, r.referrer_business);
    if now() >= r.created_at + interval '7 days' and (u->>'days')::int >= 4 and (u->>'records')::int >= 10 and (u->>'customers')::int >= 3 and (u->>'sales')::numeric >= 500 then
      select count(*) into month_n from referral_claims where referrer_business = r.referrer_business and status = 'granted' and decided_at >= date_trunc('month', now());
      if month_n >= 5 then update referral_claims set status = 'held', why = 'monthly_cap' where referred_business = r.referred_business; continue; end if;
      perform public.nf_referral_grant(r.referrer_business, r.referred_business);
    elsif now() > r.created_at + interval '45 days' then
      update referral_claims set status = 'rejected', why = 'inactive', decided_at = now() where referred_business = r.referred_business;
    end if;
  end loop;
end $$;

-- the invite screen: months exclude revoked ones; progress uses the same rules as the reward; reasons in plain words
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
    'total', (select count(*) from referral_claims where referrer_business = me),
    'months', coalesce((select sum(months) from plan_credits where business_id = me and used_at is null and revoked_at is null), 0),
    'cap_left', greatest(0, 12 - coalesce((select sum(months) from plan_credits where business_id = me and reason = 'invited_a_shop' and revoked_at is null), 0)),
    'shops', coalesce((select jsonb_agg(jsonb_build_object('name', b.name, 'status', r.status, 'why', r.why, 'since', r.created_at,
        'use', case when r.status = 'pending' then public.nf_shop_use_ex(r.referred_business, r.created_at, me) end) order by r.created_at desc)
      from (select * from referral_claims where referrer_business = me order by created_at desc limit 60) r join businesses b on b.id = r.referred_business), '[]'::jsonb),
    'invited_by', (select b.name from referral_claims r join businesses b on b.id = r.referrer_business where r.referred_business = me and r.status <> 'rejected'),
    'my_status', (select status from referral_claims where referred_business = me));
end $$;

revoke all on function public.nf_shop_use_ex(uuid, timestamptz, uuid), public.nf_cust_overlap(uuid, uuid), public.nf_referral_grant(uuid, uuid), public.nf_referral_settle(uuid) from public, anon, authenticated;
revoke all on function public.my_referral() from public, anon;
grant execute on function public.my_referral() to authenticated;

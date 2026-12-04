-- Round 98: rolling storage (nothing is ever deleted), Viber file import, pushes, invites, trade lists, payment signals.

-- ============ A. Rolling storage ============
-- Each plan keeps its newest files open up to a cap. Older files are kept forever but "archived":
-- they stop counting and can't be opened until brought back. Bringing one back moves the next
-- oldest out. Upgrading reopens everything that fits. No file is ever deleted by this.
create table if not exists public.storage_caps(plan text primary key, cap_bytes bigint not null check (cap_bytes > 0), updated_at timestamptz not null default now());
insert into public.storage_caps(plan, cap_bytes) values ('free', 1073741824), ('pro', 10737418240), ('business', 10737418240) on conflict (plan) do nothing;
alter table public.storage_caps enable row level security;
drop policy if exists storage_caps_read on public.storage_caps;
create policy storage_caps_read on public.storage_caps for select to anon, authenticated using (true);

create table if not exists public.file_vault(
  bucket text not null, path text not null, business_id uuid not null,
  bytes bigint not null default 0, name text, mime text, kind text,
  pinned boolean not null default false,
  party text, party_name text, source text,
  file_date timestamptz, created_at timestamptz not null default now(),
  archived_at timestamptz, restored_at timestamptz,
  primary key (bucket, path));
create index if not exists file_vault_biz on public.file_vault(business_id, archived_at);
create index if not exists file_vault_party on public.file_vault(business_id, party);
alter table public.file_vault enable row level security;
drop policy if exists file_vault_read on public.file_vault;
create policy file_vault_read on public.file_vault for select to authenticated using (business_id in (select public.my_business_ids()));

-- private bucket for files brought in from Viber (and anything else imported by hand)
insert into storage.buckets(id, name, public, file_size_limit) values ('vault', 'vault', false, 26214400) on conflict (id) do nothing;
drop policy if exists vault_insert on storage.objects;
create policy vault_insert on storage.objects for insert to authenticated with check (bucket_id = 'vault' and (storage.foldername(name))[1] in (select b::text from public.my_business_ids() b));
drop policy if exists vault_read on storage.objects;
create policy vault_read on storage.objects for select to authenticated using (bucket_id = 'vault' and (storage.foldername(name))[1] in (select b::text from public.my_business_ids() b));
drop policy if exists vault_update on storage.objects;
create policy vault_update on storage.objects for update to authenticated using (bucket_id = 'vault' and (storage.foldername(name))[1] in (select b::text from public.my_business_ids() b));

create or replace function public.nf_file_business(p_bucket text, p_name text, p_owner uuid) returns uuid
language plpgsql stable security definer set search_path = public as $$
declare f text := split_part(p_name, '/', 1); u uuid; c conversations; bb uuid; sb uuid;
begin
  if p_bucket in ('avatars','receipts','tax-forms','viber-media','store-photos','vault') then
    begin u := f::uuid; exception when others then return null; end;
    return (select id from businesses where id = u);
  elsif p_bucket = 'chat-files' then
    select * into c from conversations where id::text = f; if c.id is null then return null; end if;
    if p_owner is not null and exists (select 1 from team_members t where t.auth_user_id = p_owner and t.business_id = c.buyer_business_id) then return c.buyer_business_id; end if;
    if p_owner is not null and exists (select 1 from team_members t where t.auth_user_id = p_owner and t.business_id = c.supplier_business_id) then return c.supplier_business_id; end if;
    return coalesce(c.supplier_business_id, c.buyer_business_id);
  elsif p_bucket = 'order-photos' then
    select business_id into u from order_photos where path = p_name limit 1; if u is not null then return u; end if;
    select buyer_business_id, supplier_business_id into bb, sb from purchase_orders where id::text = f;
    if p_owner is not null and exists (select 1 from team_members t where t.auth_user_id = p_owner and t.business_id = bb) then return bb; end if;
    return coalesce(sb, bb);
  elsif p_bucket = 'pay-proofs' then
    select business_id into u from utang_links where token = f; if u is not null then return u; end if;
    select supplier_business_id into u from statement_links where token = f; return u;
  end if;
  return null;
end $$;

create or replace function public.nf_file_kind(p_bucket text) returns text language sql immutable as $$
  select case p_bucket when 'chat-files' then 'chat' when 'viber-media' then 'viber' when 'vault' then 'import' when 'receipts' then 'receipt'
    when 'tax-forms' then 'tax' when 'order-photos' then 'order' when 'pay-proofs' then 'proof' when 'store-photos' then 'store' when 'avatars' then 'logo' else 'other' end
$$;

create or replace function public.nf_storage_cap(p_business uuid) returns bigint
language sql stable security definer set search_path = public as $$
  select coalesce((select cap_bytes from storage_caps where plan = case when public.nifti_pilot_free() then 'business' else public.business_plan(p_business) end), 1073741824)
$$;

-- keep the newest files open up to the cap; store photos and logos always stay open and count first
create or replace function public.nf_storage_rebalance(p_business uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare cap bigint := public.nf_storage_cap(p_business); a int := 0; r int := 0;
begin
  with ranked as (
    select bucket, path, sum(bytes) over (order by pinned desc, coalesce(restored_at, file_date, created_at) desc, path rows between unbounded preceding and current row) as run
    from file_vault where business_id = p_business),
  ua as (update file_vault v set archived_at = now() from ranked k where v.bucket = k.bucket and v.path = k.path and k.run > cap and v.archived_at is null and not v.pinned returning 1),
  ub as (update file_vault v set archived_at = null from ranked k where v.bucket = k.bucket and v.path = k.path and (k.run <= cap or v.pinned) and v.archived_at is not null returning 1)
  select (select count(*) from ua), (select count(*) from ub) into a, r;
  return jsonb_build_object('archived', a, 'reopened', r, 'cap', cap);
end $$;

create or replace function public.nf_storage_rebalance_all() returns int
language plpgsql security definer set search_path = public as $$
declare b uuid; n int := 0;
begin
  for b in select distinct business_id from file_vault loop perform public.nf_storage_rebalance(b); n := n + 1; end loop;
  return n;
end $$;

-- every upload lands in the file list; an upload is never blocked by this
create or replace function public.nf_vault_track() returns trigger
language plpgsql security definer set search_path = public as $$
declare b uuid; sz bigint;
begin
  begin
    if tg_op = 'DELETE' then
      select business_id into b from file_vault where bucket = old.bucket_id and path = old.name;
      if b is not null then
        delete from file_vault where bucket = old.bucket_id and path = old.name;
        perform public.nf_storage_rebalance(b);
      end if;
      return old;
    end if;
    if new.bucket_id = 'backups' or new.name like '%.emptyFolderPlaceholder' then return new; end if;
    sz := coalesce((new.metadata->>'size')::bigint, 0);
    if tg_op = 'UPDATE' then
      update file_vault set bytes = sz, mime = coalesce(new.metadata->>'mimetype', mime) where bucket = new.bucket_id and path = new.name returning business_id into b;
      if b is not null then
        if sz <> coalesce((old.metadata->>'size')::bigint, 0) then perform public.nf_storage_rebalance(b); end if;
        return new;
      end if;
    end if;
    b := public.nf_file_business(new.bucket_id, new.name, new.owner);
    if b is null then return new; end if;
    insert into file_vault(bucket, path, business_id, bytes, name, mime, kind, pinned, created_at)
      values (new.bucket_id, new.name, b, sz, left(regexp_replace(new.name, '^.*/', ''), 200), new.metadata->>'mimetype', public.nf_file_kind(new.bucket_id),
              new.bucket_id in ('avatars','store-photos'), coalesce(new.created_at, now()))
      on conflict (bucket, path) do update set bytes = excluded.bytes, mime = excluded.mime, archived_at = null, restored_at = now();
    perform public.nf_storage_rebalance(b);
  exception when others then
    null;
  end;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;

drop trigger if exists nf_vault_track_t on storage.objects;
create trigger nf_vault_track_t after insert or update of metadata or delete on storage.objects for each row execute function public.nf_vault_track();

-- archived files can't be opened by the shop that owns them (the server's admin access still can)
create or replace function public.nf_vault_hidden(p_bucket text, p_path text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from file_vault v where v.bucket = p_bucket and v.path = p_path and v.archived_at is not null and v.business_id in (select public.my_business_ids()))
$$;
drop policy if exists nf_vault_archived_hidden on storage.objects;
create policy nf_vault_archived_hidden on storage.objects as restrictive for select to anon, authenticated using (not public.nf_vault_hidden(bucket_id, name));

create or replace function public.nf_storage_usage() returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := public.nifti_my_business(); r jsonb;
begin
  if me is null then raise exception 'Sign in first.'; end if;
  perform public.nf_storage_rebalance(me);
  select jsonb_build_object(
    'plan', case when public.nifti_pilot_free() then 'business' else public.business_plan(me) end,
    'pilot', public.nifti_pilot_free(), 'cap', public.nf_storage_cap(me),
    'free_cap', (select cap_bytes from storage_caps where plan = 'free'), 'paid_cap', (select cap_bytes from storage_caps where plan = 'pro'),
    'used', coalesce(sum(bytes) filter (where archived_at is null), 0),
    'files', count(*) filter (where archived_at is null),
    'archived_bytes', coalesce(sum(bytes) filter (where archived_at is not null), 0),
    'archived', count(*) filter (where archived_at is not null),
    'oldest_open', min(coalesce(restored_at, file_date, created_at)) filter (where archived_at is null and not pinned),
    'kinds', coalesce((select jsonb_object_agg(kind, b) from (select kind, sum(bytes) b from file_vault where business_id = me and archived_at is null group by kind) k), '{}'::jsonb))
  into r from file_vault where business_id = me;
  return r;
end $$;

create or replace function public.nf_storage_archived(p_q text default null, p_limit int default 50, p_offset int default 0) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x), '[]'::jsonb) from (
    select bucket, path, name, kind, bytes, party_name, coalesce(file_date, created_at) as file_date, archived_at
    from file_vault where business_id = public.nifti_my_business() and archived_at is not null
      and (coalesce(p_q, '') = '' or name ilike '%' || p_q || '%' or coalesce(party_name, '') ilike '%' || p_q || '%')
    order by coalesce(file_date, created_at) desc, path limit least(greatest(coalesce(p_limit, 50), 1), 200) offset greatest(coalesce(p_offset, 0), 0)) x
$$;

create or replace function public.nf_storage_restore(p_bucket text, p_path text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v file_vault;
begin
  select * into v from file_vault where bucket = p_bucket and path = p_path and business_id in (select public.my_business_ids());
  if v.path is null then raise exception 'That file isn''t in your archive.'; end if;
  if v.archived_at is null then return jsonb_build_object('ok', true, 'moved', '[]'::jsonb); end if;
  if v.bytes > public.nf_storage_cap(v.business_id) then raise exception 'This file is bigger than your whole storage space.'; end if;
  update file_vault set archived_at = null, restored_at = now() where bucket = p_bucket and path = p_path;
  perform public.nf_storage_rebalance(v.business_id);
  return jsonb_build_object('ok', true, 'moved', coalesce((select jsonb_agg(jsonb_build_object('name', name, 'bytes', bytes) order by coalesce(file_date, created_at))
    from file_vault where business_id = v.business_id and archived_at = now()), '[]'::jsonb));
end $$;

-- before an import: what happens if these files come in (each {bytes, date})
create or replace function public.nf_storage_check(p_files jsonb) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare me uuid := public.nifti_my_business(); cap bigint; r jsonb;
begin
  if me is null then raise exception 'Sign in first.'; end if;
  cap := public.nf_storage_cap(me);
  with inc as (
    select coalesce((e->>'bytes')::bigint, 0) bytes, coalesce(nullif(e->>'date', '')::timestamptz, now()) d, true isnew, false pinned, null::timestamptz arch, 'n' || lpad(o::text, 8, '0') k
    from jsonb_array_elements(coalesce(p_files, '[]'::jsonb)) with ordinality t(e, o)),
  ex as (select bytes, coalesce(restored_at, file_date, created_at) d, false isnew, pinned, archived_at arch, 'e' || path k from file_vault where business_id = me),
  allf as (select * from inc union all select * from ex),
  rk as (select *, sum(bytes) over (order by pinned desc, d desc, isnew desc, k rows between unbounded preceding and current row) run from allf)
  select jsonb_build_object('cap', cap,
    'used_now', coalesce(sum(bytes) filter (where not isnew and arch is null), 0),
    'incoming', coalesce(sum(bytes) filter (where isnew), 0),
    'used_after', coalesce(sum(bytes) filter (where run <= cap or pinned), 0),
    'move_out', count(*) filter (where not isnew and arch is null and not pinned and run > cap),
    'move_out_bytes', coalesce(sum(bytes) filter (where not isnew and arch is null and not pinned and run > cap), 0),
    'move_out_newest', max(d) filter (where not isnew and arch is null and not pinned and run > cap),
    'new_archived', count(*) filter (where isnew and run > cap),
    'new_archived_bytes', coalesce(sum(bytes) filter (where isnew and run > cap), 0))
  into r from rk;
  return r;
end $$;

create or replace function public.nf_vault_note(p_bucket text, p_path text, p_party text, p_party_name text, p_file_date timestamptz, p_source text) returns void
language sql security definer set search_path = public as $$
  update file_vault set party = left(nullif(btrim(coalesce(p_party, '')), ''), 120), party_name = left(nullif(btrim(coalesce(p_party_name, '')), ''), 120),
    file_date = case when p_file_date between timestamptz '2005-01-01' and now() + interval '1 day' then p_file_date end,
    source = left(nullif(btrim(coalesce(p_source, '')), ''), 30)
  where bucket = p_bucket and path = p_path and business_id in (select public.my_business_ids())
$$;

create or replace function public.nf_vault_finish() returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := public.nifti_my_business();
begin
  if me is null then raise exception 'Sign in first.'; end if;
  perform public.nf_storage_rebalance(me);
  return public.nf_storage_usage();
end $$;

create or replace function public.nf_vault_files(p_party text default null, p_limit int default 200) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x), '[]'::jsonb) from (
    select bucket, path, name, kind, bytes, mime, party, party_name, source, coalesce(file_date, created_at) as file_date, archived_at is not null as archived
    from file_vault where business_id = public.nifti_my_business() and source is not null
      and (p_party is null or party = p_party)
    order by coalesce(file_date, created_at) desc limit least(greatest(coalesce(p_limit, 200), 1), 500)) x
$$;

revoke all on function public.nf_storage_rebalance(uuid), public.nf_storage_rebalance_all(), public.nf_file_business(text, text, uuid), public.nf_vault_track() from public, anon, authenticated;
revoke all on function public.nf_storage_usage(), public.nf_storage_archived(text, int, int), public.nf_storage_restore(text, text), public.nf_storage_check(jsonb),
  public.nf_vault_note(text, text, text, text, timestamptz, text), public.nf_vault_finish(), public.nf_vault_files(text, int) from public, anon;
grant execute on function public.nf_storage_usage(), public.nf_storage_archived(text, int, int), public.nf_storage_restore(text, text), public.nf_storage_check(jsonb),
  public.nf_vault_note(text, text, text, text, timestamptz, text), public.nf_vault_finish(), public.nf_vault_files(text, int) to authenticated;
grant execute on function public.nf_vault_hidden(text, text) to anon, authenticated;

-- files already stored before today
do $$ declare o record; b uuid;
begin
  for o in select bucket_id, name, owner, metadata, created_at from storage.objects where bucket_id <> 'backups' loop
    b := public.nf_file_business(o.bucket_id, o.name, o.owner);
    if b is null then continue; end if;
    insert into public.file_vault(bucket, path, business_id, bytes, name, mime, kind, pinned, created_at)
      values (o.bucket_id, o.name, b, coalesce((o.metadata->>'size')::bigint, 0), left(regexp_replace(o.name, '^.*/', ''), 200), o.metadata->>'mimetype', public.nf_file_kind(o.bucket_id), o.bucket_id in ('avatars','store-photos'), coalesce(o.created_at, now()))
      on conflict (bucket, path) do nothing;
  end loop;
  perform public.nf_storage_rebalance_all();
end $$;

select cron.schedule('nifti-storage-rebalance', '47 18 * * *', 'select public.nf_storage_rebalance_all()');

-- ============ B. Pushes ============
-- "Confirm ₱X from Y": the push opens straight onto that payment's confirm card
do $$ declare d text; n text;
begin
  d := pg_get_functiondef('public.report_utang_payment'::regproc);
  n := replace(d, $q$'💸 ' || l.customer_name || ' says they paid ' || public.nifti_peso(amt)$q$, $q$'Confirm ' || public.nifti_peso(amt) || ' from ' || l.customer_name$q$);
  n := replace(n, $q$'. Check your account, then confirm it in Getting paid.', './#collections'$q$, $q$'. Tap to check your account and confirm.', './#confirm=claim:' || cid$q$);
  if n = d then raise exception 'report_utang_payment text not found'; end if;
  execute n;
  d := pg_get_functiondef('public.report_payment_by_link'::regproc);
  n := replace(d, $q$'💸 ' || b.name || ' says they paid ' || public.nifti_peso(total)$q$, $q$'Confirm ' || public.nifti_peso(total) || ' from ' || b.name$q$);
  n := replace(n, $q$'. Check your account, then confirm it on the order.', './#collections'$q$, $q$'. Tap to check your account and confirm.', './#confirm=link:' || b.id$q$);
  if n = d then raise exception 'report_payment_by_link text not found'; end if;
  execute n;
  -- 7 AM: "Your 3 things today", only the top 3 in the body
  d := pg_get_functiondef('public.send_daily_summaries'::regproc);
  n := replace(d, $q$left('☀️ Today: ' || coalesce(array_to_string(parts[1:3], ' · '), 'a few things need you'), 120), left(array_to_string(lines, E'\n'), 1000)$q$,
    $q$left('☀️ Your 3 things today', 120), left(array_to_string(lines[1:3], E'\n') || case when array_length(lines, 1) > 3 then E'\n+ ' || (array_length(lines, 1) - 3) || ' more in Nifti' else '' end, 1000)$q$);
  if n = d then raise exception 'send_daily_summaries text not found'; end if;
  execute n;
end $$;

-- 8 PM: "Close the day in 3 taps" (skipped once the cash for today is counted)
alter table public.notification_settings add column if not exists close_day boolean default true;
create table if not exists public.close_day_log(business_id uuid not null, day date not null, primary key (business_id, day));
alter table public.close_day_log enable row level security;
create or replace function public.send_close_day_nudges() returns int
language plpgsql security definer set search_path = public as $$
declare b record; sent int := 0; today date := (now() at time zone 'Asia/Manila')::date; ins int;
begin
  for b in
    select biz.id from businesses biz left join notification_settings ns on ns.business_id = biz.id
    where not biz.is_outside and biz.paused_at is null and coalesce(ns.close_day, true)
      and exists (select 1 from team_members t where t.business_id = biz.id and t.auth_user_id is not null and t.status = 'active')
  loop
    if exists (select 1 from cash_counts c where c.business_id = b.id and c.count_day = today and c.closed_at is not null) then continue; end if;
    insert into close_day_log(business_id, day) values (b.id, today) on conflict do nothing;
    get diagnostics ins = row_count; if ins = 0 then continue; end if;
    insert into notification_outbox(business_id, title, body, url, category)
      values (b.id, '🌙 Close the day in 3 taps', 'Count the cash, check who didn''t pay today, and see tomorrow''s deliveries.', './#close', 'summary');
    sent := sent + 1;
  end loop;
  if sent > 0 then perform public.nifti_kick_dispatch(); end if;
  return sent;
end $$;
revoke all on function public.send_close_day_nudges() from public, anon, authenticated;
select cron.schedule('nifti-close-day', '3 12 * * *', 'select public.send_close_day_nudges()');

-- ============ C. Invite a shop: both get 2 free months of Pro after beta ============
create table if not exists public.plan_credits(id uuid primary key default gen_random_uuid(), business_id uuid not null, months int not null check (months between 1 and 24),
  reason text not null, other_business uuid, created_at timestamptz not null default now(), used_at timestamptz, unique (business_id, reason, other_business));
alter table public.plan_credits enable row level security;
drop policy if exists plan_credits_read on public.plan_credits;
create policy plan_credits_read on public.plan_credits for select to authenticated using (business_id in (select public.my_business_ids()));
create table if not exists public.referral_claims(referred_business uuid primary key, referrer_business uuid not null, code text, created_at timestamptz not null default now());
alter table public.referral_claims enable row level security;

create or replace function public.my_referral() returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me uuid := public.nifti_my_business(); c text; tries int := 0;
begin
  if me is null then raise exception 'Sign in first.'; end if;
  insert into referrals(business_id) select me where not exists (select 1 from referrals where business_id = me);
  select code into c from referrals where business_id = me;
  while c is null and tries < 8 loop
    c := upper(substr(translate(encode(extensions.gen_random_bytes(8), 'base64'), '+/=0O1IL', ''), 1, 6));
    if length(c) < 6 or exists (select 1 from referrals where code = c) then c := null; tries := tries + 1; continue; end if;
    update referrals set code = c where business_id = me;
  end loop;
  return jsonb_build_object('code', c,
    'joined', (select count(*) from referral_claims where referrer_business = me),
    'months', coalesce((select sum(months) from plan_credits where business_id = me and used_at is null), 0),
    'invited_by', (select b.name from referral_claims r join businesses b on b.id = r.referrer_business where r.referred_business = me));
end $$;

create or replace function public.claim_referral(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := public.nifti_my_business(); ref uuid; given int;
begin
  if me is null then raise exception 'Sign in first.'; end if;
  select business_id into ref from referrals where code = upper(btrim(coalesce(p_code, '')));
  if ref is null then return jsonb_build_object('ok', false, 'why', 'unknown'); end if;
  if ref = me then return jsonb_build_object('ok', false, 'why', 'self'); end if;
  if exists (select 1 from referral_claims where referred_business = me) then return jsonb_build_object('ok', false, 'why', 'already'); end if;
  if (select created_at from businesses where id = me) < now() - interval '30 days' then return jsonb_build_object('ok', false, 'why', 'old'); end if;
  insert into referral_claims(referred_business, referrer_business, code) values (me, ref, upper(btrim(p_code)));
  insert into plan_credits(business_id, months, reason, other_business) values (me, 2, 'joined_by_invite', ref) on conflict do nothing;
  select coalesce(sum(months), 0) into given from plan_credits where business_id = ref and reason = 'invited_a_shop';
  if given < 12 then insert into plan_credits(business_id, months, reason, other_business) values (ref, 2, 'invited_a_shop', me) on conflict do nothing; end if;
  perform public.nifti_notify(ref, '🎉 A shop you invited joined Nifti', 'You both get 2 free months of Pro after beta.', './#settings', 'orders');
  return jsonb_build_object('ok', true, 'by', (select name from businesses where id = ref));
end $$;
revoke all on function public.my_referral(), public.claim_referral(text) from public, anon;
grant execute on function public.my_referral(), public.claim_referral(text) to authenticated;

-- ============ D. Ready item lists by trade, built from what shops of that trade carry ============
-- Only names that at least 2 different shops carry; never prices or amounts.
create or replace function public.trade_items(p_kind text) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('name', n, 'unit', u, 'shops', s) order by s desc, n), '[]'::jsonb) from (
    select min(btrim(i.name)) n, mode() within group (order by nullif(i.unit, '')) u, count(distinct i.business_id) s
    from inventory_items i join businesses b on b.id = i.business_id
    where coalesce(b.public_profile->>'kind', '') = coalesce(p_kind, '') and length(btrim(coalesce(i.name, ''))) between 2 and 80 and b.banned_at is null
    group by lower(btrim(i.name)) having count(distinct i.business_id) >= 2
    order by count(distinct i.business_id) desc limit 80) t
$$;
grant execute on function public.trade_items(text) to anon, authenticated;

-- ============ E. Money-in alerts from GCash, Maya and bank apps (read on the shop's Android phone) ============
create table if not exists public.payment_signals(id uuid primary key default gen_random_uuid(), business_id uuid not null, device_id uuid,
  app text not null, amount numeric not null check (amount > 0), payer text, reference text, raw text, received_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new','matched','dismissed')), matched_to text, decided_at timestamptz, created_at timestamptz not null default now());
create unique index if not exists payment_signals_ref on public.payment_signals(business_id, app, reference) where reference is not null;
create index if not exists payment_signals_open on public.payment_signals(business_id, status, received_at desc);
alter table public.payment_signals enable row level security;
drop policy if exists payment_signals_read on public.payment_signals;
create policy payment_signals_read on public.payment_signals for select to authenticated using (business_id in (select public.my_business_ids()));

create or replace function public.viber_dev_payment(p_device uuid, p_secret text, p_items jsonb) returns int
language plpgsql security definer set search_path = public, extensions as $$
declare d viber_devices; e jsonb; n int := 0; k int;
begin
  d := public.viber_dev_auth(p_device, p_secret);
  for e in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) limit 50 loop
    if coalesce((e->>'amount')::numeric, 0) <= 0 then continue; end if;
    insert into payment_signals(business_id, device_id, app, amount, payer, reference, raw, received_at)
      values (d.business_id, d.id, left(coalesce(e->>'app', 'bank'), 20), round((e->>'amount')::numeric, 2), left(nullif(btrim(e->>'payer'), ''), 80),
              left(nullif(btrim(e->>'reference'), ''), 40), left(e->>'raw', 300), coalesce(nullif(e->>'at', '')::timestamptz, now()))
      on conflict do nothing;
    get diagnostics k = row_count; n := n + k;
  end loop;
  if n > 0 then perform public.nifti_notify(d.business_id, '💸 Money came in', n || ' payment' || case when n > 1 then 's' else '' end || ' from your phone''s GCash, Maya or bank alerts. Tap to match ' || case when n > 1 then 'them' else 'it' end || '.', './#confirm=signals', 'orders'); end if;
  return n;
end $$;
create or replace function public.payment_signal_set(p_id uuid, p_status text, p_matched text default null) returns void
language sql security definer set search_path = public as $$
  update payment_signals set status = case when p_status in ('new','matched','dismissed') then p_status else status end, matched_to = left(p_matched, 120), decided_at = now()
  where id = p_id and business_id in (select public.my_business_ids())
$$;
revoke all on function public.payment_signal_set(uuid, text, text) from public, anon;
grant execute on function public.payment_signal_set(uuid, text, text) to authenticated;
grant execute on function public.viber_dev_payment(uuid, text, jsonb) to anon, authenticated;

-- undo a "Bring back": the file goes back to its own date, so the files it pushed out return
create or replace function public.nf_storage_unrestore(p_bucket text, p_path text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v file_vault;
begin
  select * into v from file_vault where bucket = p_bucket and path = p_path and business_id in (select public.my_business_ids());
  if v.path is null then raise exception 'That file isn''t yours.'; end if;
  update file_vault set restored_at = null where bucket = p_bucket and path = p_path;
  return public.nf_storage_rebalance(v.business_id);
end $$;
revoke all on function public.nf_storage_unrestore(text, text) from public, anon;
grant execute on function public.nf_storage_unrestore(text, text) to authenticated;

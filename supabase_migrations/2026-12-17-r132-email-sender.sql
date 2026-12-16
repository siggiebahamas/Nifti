-- R132: the founder saves Nifti's email sender once (Gmail address + app password) from the in-app founder panel,
-- and owners can choose where their reports go (defaults to their login email).
create or replace function public.admin_set_secret(p_name text, p_value text)
returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_platform_admin() then raise exception 'Only the Nifti owner can do this.'; end if;
  if p_name not in ('telegram_bot_token', 'telegram_bot_username', 'anthropic_api_key', 'support_viber', 'support_hours', 'smtp_user', 'smtp_pass', 'email_from') then raise exception 'Unknown setting.'; end if;
  if p_name = 'smtp_user' and coalesce(btrim(p_value), '') <> '' and btrim(p_value) !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'That is not an email address.'; end if;
  if p_name = 'smtp_pass' then p_value := replace(coalesce(p_value, ''), ' ', ''); end if; -- Google shows app passwords in groups of four
  if coalesce(btrim(p_value), '') = '' then delete from app_secrets where name = p_name;
  else insert into app_secrets (name, value) values (p_name, btrim(p_value)) on conflict (name) do update set value = excluded.value; end if;
  if p_name = 'telegram_bot_token' and coalesce(btrim(p_value), '') <> '' then
    insert into app_secrets (name, value) values ('telegram_webhook_secret', translate(encode(extensions.gen_random_bytes(24), 'base64'), '/+=', '_-'))
      on conflict (name) do update set value = excluded.value;
  end if;
  insert into admin_actions (admin_email, action, target, detail) values (auth.jwt()->>'email', 'set_secret', p_name,
    jsonb_build_object('result', case when coalesce(p_value,'') = '' then 'removed' else 'saved' end));
end $$;

create or replace function public.admin_service_status()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.is_platform_admin() then raise exception 'Only the Nifti owner can see this.'; end if;
  return jsonb_build_object(
    'telegram', exists (select 1 from app_secrets where name = 'telegram_bot_token' and coalesce(value,'') <> ''),
    'telegram_bot', (select value from app_secrets where name = 'telegram_bot_username'),
    'telegram_links', (select count(*) from telegram_links),
    'reader', exists (select 1 from app_secrets where name = 'anthropic_api_key' and coalesce(value,'') <> ''),
    'reader_pages_month', (select count(*) from nb_reads where ok and created_at >= date_trunc('month', now())),
    'email', exists (select 1 from app_secrets where name = 'smtp_user' and coalesce(value,'') <> '') and exists (select 1 from app_secrets where name = 'smtp_pass' and coalesce(value,'') <> ''),
    'email_user', (select value from app_secrets where name = 'smtp_user'),
    'emails_week', (select count(*) from coach_email_log where sent_at > now() - interval '7 days'));
end $$;

-- Where this owner's reports go: the address they chose, else their login email.
create or replace function public.coach_email_target2(p_to text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid := public.nifti_my_business(); em text; want text := lower(btrim(coalesce(p_to, '')));
begin
  if me is null or not public.is_business_admin(me) then return jsonb_build_object('ok', false, 'error', 'Only an Owner or General Manager can email the report.'); end if;
  if not public.has_feature(me, 'profit_checkup') then return jsonb_build_object('ok', false, 'error', 'Reports come with Pro.'); end if;
  if want <> '' then
    if want !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then return jsonb_build_object('ok', false, 'error', 'That email address does not look right.'); end if;
    update businesses set books_settings = coalesce(books_settings, '{}'::jsonb) || jsonb_build_object('report_email', want) where id = me;
    em := want;
  else
    select nullif(btrim(books_settings->>'report_email'), '') into em from businesses where id = me;
    if em is null then select email into em from auth.users where id = auth.uid(); end if;
  end if;
  if em is null then return jsonb_build_object('ok', false, 'error', 'Add the email address for your reports.', 'need_email', true); end if;
  return jsonb_build_object('ok', true, 'business_id', me, 'email', lower(em), 'shop', (select name from businesses where id = me),
    'sender', exists (select 1 from app_secrets where name = 'smtp_pass' and coalesce(value,'') <> ''));
end $$;
revoke all on function public.coach_email_target2(text) from public, anon;
grant execute on function public.coach_email_target2(text) to authenticated;

-- Save the report address without sending anything (Getting started step and Settings).
create or replace function public.set_report_email(p_email text)
returns text language plpgsql security definer set search_path to 'public' as $$
declare me uuid := public.nifti_my_business(); e text := lower(btrim(coalesce(p_email, '')));
begin
  if me is null or not public.is_business_admin(me) then raise exception 'Only the owner or general manager can change this.'; end if;
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'That email address does not look right.'; end if;
  update businesses set books_settings = coalesce(books_settings, '{}'::jsonb) || jsonb_build_object('report_email', e) where id = me;
  return e;
end $$;
revoke all on function public.set_report_email(text) from public, anon;
grant execute on function public.set_report_email(text) to authenticated;

-- Scheduled reports also reach the chosen report address.
create or replace function public.nifti_daily_mail_targets()
returns table(business_id uuid, shop text, emails text[]) language sql stable security definer set search_path to 'public' as $$
  select b.id, b.name, array(select distinct x from unnest(array_agg(lower(trim(m.email))) || array[lower(nullif(btrim(b.books_settings->>'report_email'), ''))]) x where x is not null)
  from businesses b join team_members m on m.business_id = b.id
  where not b.is_outside and b.paused_at is null and b.banned_at is null and coalesce((b.books_settings->>'email_daily')::boolean, false)
    and 'Owner' = any(m.roles) and m.status = 'active' and m.auth_user_id is not null and coalesce(trim(m.email), '') <> '' and public.has_feature(b.id, 'weekly_owner')
  group by b.id, b.name, b.books_settings $$;

-- Paying SSS, PhilHealth and Pag-IBIG clears what payroll withheld (account 2300) instead of counting as a second expense.
create or replace function public.ledger_acct_category(c text)
 returns text language sql immutable set search_path to 'public' as $function$
  select case c
    when 'Electricity' then '6010' when 'Water' then '6020' when 'Internet & phone' then '6030' when 'Gas (LPG)' then '6040'
    when 'Rent' then '6100' when 'Salaries' then '6200' when 'Staff advance (vale)' then '1150' when 'Stock bought in cash' then '5000'
    when 'Fuel & transport' then '6300' when 'Delivery & shipping' then '6310' when 'Supplies' then '6400' when 'Repairs' then '6500'
    when 'Food & meals' then '6600' when 'Taxes & permits' then '6700' when 'Bank & GCash fees' then '6800' when 'Marketing' then '6900'
    when 'Owner took money' then '3100' when 'Cash to bank' then '1020' when 'Owner put in cash' then '1000'
    when 'SSS, PhilHealth, Pag-IBIG paid' then '2300'
    else '6990' end
$function$;

-- R133: every scheduled email gets a second run later the same morning. Each (shop, kind, day, address) is sent at most
-- once (coach_email_log), so the retry only sends what failed or was held back by the daily cap.
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname in ('nifti-mail-daily-retry', 'nifti-mail-weekly-retry', 'nifti-mail-monthly-retry');
    perform cron.schedule('nifti-mail-daily-retry', '35 0 * * *', 'select public.nifti_kick_daily_mail()');          -- 8:35 AM Manila
    perform cron.schedule('nifti-mail-weekly-retry', '43 3 * * 1', 'select public.nifti_kick_mail(''weekly'')');      -- Monday 11:43 AM Manila
    perform cron.schedule('nifti-mail-monthly-retry', '41 4 1 * *', 'select public.nifti_kick_mail(''monthly'')');   -- 1st, 12:41 PM Manila
  end if;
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
    'emails_week', (select count(*) from coach_email_log where sent_at > now() - interval '7 days'),
    'email_last_ok', (select value from app_secrets where name = 'email_last_ok'),
    'email_last_error', (select value from app_secrets where name = 'email_last_error'),
    'email_shops', (select count(distinct b.id) from businesses b where not b.is_outside and b.paused_at is null and b.banned_at is null));
end $$;

-- R134: email times the founder asked for (Manila time). The books sync moves to 5:40 AM so the 6 AM brief has yesterday's cash.
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname in ('nifti-mail-daily','nifti-mail-daily-retry','nifti-mail-weekly','nifti-mail-weekly-retry','nifti-mail-monthly','nifti-mail-monthly-retry','nifti-ledger-sync');
    perform cron.schedule('nifti-ledger-sync', '40 21 * * *', 'select public.ledger_sync_all()');                         -- 5:40 AM
    perform cron.schedule('nifti-mail-daily', '0 22 * * *', 'select public.nifti_kick_daily_mail()');                    -- daily 6:00 AM
    perform cron.schedule('nifti-mail-daily-retry', '0 0 * * *', 'select public.nifti_kick_daily_mail()');               -- retry 8:00 AM
    perform cron.schedule('nifti-mail-weekly', '0 22 * * 0', 'select public.nifti_kick_mail(''weekly'')');               -- Monday 6:00 AM
    perform cron.schedule('nifti-mail-weekly-retry', '0 0 * * 1', 'select public.nifti_kick_mail(''weekly'')');          -- Monday 8:00 AM
    perform cron.schedule('nifti-mail-monthly', '0 2 1 * *', 'select public.nifti_kick_mail(''monthly'')');              -- 1st, 10:00 AM
    perform cron.schedule('nifti-mail-monthly-retry', '0 4 1 * *', 'select public.nifti_kick_mail(''monthly'')');        -- 1st, 12:00 noon
  end if;
end $$;

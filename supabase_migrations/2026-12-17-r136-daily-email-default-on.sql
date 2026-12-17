-- R136: the daily report email is on unless the owner turns it off, and goes only to shops that have started
-- (a sale or an order in the last 30 days), so an empty shop never gets a page of zeros.
CREATE OR REPLACE FUNCTION public.nifti_daily_mail_targets()
 RETURNS TABLE(business_id uuid, shop text, emails text[])
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select b.id, b.name, array(select distinct x from unnest(array_agg(lower(trim(m.email))) || array[lower(nullif(btrim(b.books_settings->>'report_email'), ''))]) x where x is not null)
  from businesses b join team_members m on m.business_id = b.id
  where not coalesce(b.is_outside, false) and b.paused_at is null and b.banned_at is null and coalesce((b.books_settings->>'email_daily')::boolean, true)
    and 'Owner' = any(m.roles) and m.status = 'active' and m.auth_user_id is not null and coalesce(trim(m.email), '') <> '' and public.has_feature(b.id, 'weekly_owner')
    and (exists (select 1 from downstream_sales s where s.business_id = b.id and s.sale_date >= current_date - 30)
      or exists (select 1 from purchase_orders o where (o.supplier_business_id = b.id or o.buyer_business_id = b.id) and o.created_date >= current_date - 30))
  group by b.id, b.name, b.books_settings $function$;

-- Round 130: Summit reports (daily, weekly, monthly emails). Safe to run more than once. Adds new functions only; changes no existing table or function.

-- Everything the daily and weekly reports need, in one read. Server only.
create or replace function public.nifti_report_facts(p_business uuid, p_day date default null)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare
  d date := coalesce(p_day, (now() at time zone 'Asia/Manila')::date);
  f date; e date; has_cash boolean; cash jsonb; out jsonb;
  acct text[] := array['1000','1010','1020'];
begin
  f := d - (extract(isodow from d)::int - 1) - 7; e := f + 6;   -- last full week, Monday to Sunday

  select exists (select 1 from journal_lines where business_id = p_business and account_code = any(acct)) into has_cash;
  if has_cash then
    with c as (
      select j.entry_date dt, l.debit - l.credit amt,
             case when j.source_type in ('sale','sale_pay','po_pay') then 'in'
                  when j.source_type = 'po_bill_pay' then 'sup'
                  when j.source_type = 'payroll' then 'bill'
                  when j.source_type = 'expense' and not exists (select 1 from journal_lines o where o.entry_id = j.id and o.account_code in ('3000','3100','1020') and o.id <> l.id) then 'bill'
                  else 'other' end k
      from journal_lines l join journal_entries j on j.id = l.entry_id
      where l.business_id = p_business and l.account_code = any(acct) and j.entry_date <= d)
    select jsonb_build_object('now', coalesce(sum(amt), 0), 'start', coalesce(sum(amt) filter (where dt < f), 0), 'end', coalesce(sum(amt) filter (where dt <= e), 0),
      'in', coalesce(sum(amt) filter (where k = 'in' and dt between f and e), 0), 'suppliers', coalesce(-sum(amt) filter (where k = 'sup' and dt between f and e), 0),
      'bills', coalesce(-sum(amt) filter (where k = 'bill' and dt between f and e), 0)) into cash from c;
  end if;

  with
  -- every sale line: the counter and delivery orders together
  so as (select po.* from purchase_orders po where po.supplier_business_id = p_business and po.status not in ('draft','cancelled','quote') and coalesce(po.invoice->>'opening','') <> 'true'),
  tot as (select sale_date dt, coalesce(total, 0) v from downstream_sales where business_id = p_business and voided_at is null and sale_date between least(f - 7, d - 14) and d
          union all select created_date, public.nifti_po_total(so) from so where created_date between least(f - 7, d - 14) and d),
  li as (select s.sale_date dt, x from downstream_sales s, jsonb_array_elements(coalesce(s.line_items,'[]'::jsonb)) x where s.business_id = p_business and s.voided_at is null and s.sale_date between least(f, d - 14) and d
         union all select so.created_date, x from so, jsonb_array_elements(coalesce(so.line_items,'[]'::jsonb)) x where so.created_date between least(f, d - 14) and d),
  ln as (select dt, trim(coalesce(x->>'product', x->>'name', '')) nm, coalesce(nullif(x->>'qty','')::numeric, 0) q, coalesce(nullif(x->>'unitPrice','')::numeric, nullif(x->>'price','')::numeric, 0) pr from li where coalesce(x->>'totalOnly','') <> 'true'),
  items as (select min(nm) nm, sum(q) q, sum(q * pr) rev from ln where nm <> '' and dt between f and e group by lower(nm) order by sum(q * pr) desc limit 12),
  s14 as (select lower(nm) k, sum(q) q from ln where dt between d - 14 and d - 1 group by 1),
  inv as (select min(i.name) nm, sum(i.on_hand) oh, max(i.lead_time) lead, max(i.unit_cost) cost, bool_or(i.rop_enabled) ro, max(i.unit) unit, lower(trim(i.name)) k from inventory_items i where i.business_id = p_business group by lower(trim(i.name))),
  stock as (select inv.*, coalesce(s14.q, 0) sold from inv left join s14 using (k) where inv.oh > 0 or coalesce(s14.q, 0) > 0
            order by case when coalesce(s14.q, 0) > 0 then greatest(inv.oh, 0) / s14.q else 9999 end, inv.oh * coalesce(inv.cost, 0) desc),
  st2 as ((select * from stock where sold > 0 limit 40) union (select * from stock where sold = 0 order by oh * coalesce(cost, 0) desc limit 5)),
  -- who owes: shop credit and delivery orders. Late = past the due date, or over 30 days old when no due date was set
  ut as (select coalesce(nullif(trim(s.customer_name), ''), 'Walk-in') nm, s.sale_date dt, nullif(to_jsonb(s)->>'due_date', '')::date due,
                coalesce(s.total, 0) - coalesce((select sum((p->>'amount')::numeric) from jsonb_array_elements(coalesce(s.payments,'[]'::jsonb)) p), 0) bal
         from downstream_sales s where s.business_id = p_business and s.voided_at is null
         union all
         select coalesce(b.name, 'Customer'), po.created_date, public.nifti_iso_date(po.invoice->>'dueDate'), public.nifti_invoice_balance(po.invoice)
         from purchase_orders po left join businesses b on b.id = po.buyer_business_id
         where po.supplier_business_id = p_business and po.invoice is not null and po.status not in ('draft','cancelled','quote','paid') and coalesce(po.invoice->>'status','') <> 'paid'),
  late as (select min(nm) nm, sum(bal) bal, max(case when due is not null then d - due else d - dt end) days, bool_or(due is not null) due from ut
           where bal >= 1 and case when due is not null then due < d else dt < d - 30 end group by lower(nm)),
  bl as (select coalesce(b.name, 'your supplier') nm, public.nifti_invoice_balance(po.invoice) amt, public.nifti_iso_date(po.invoice->>'dueDate') due
         from purchase_orders po left join businesses b on b.id = po.supplier_business_id
         where po.buyer_business_id = p_business and po.invoice is not null and po.status not in ('draft','cancelled','quote','paid') and coalesce(po.invoice->>'status','') <> 'paid'),
  arr as (select coalesce(b.name, 'your supplier') nm, po.requested_delivery_date dt from purchase_orders po left join businesses b on b.id = po.supplier_business_id
          where po.buyer_business_id = p_business and po.status in ('confirmed','preparing','shipped','in_customs') and po.requested_delivery_date between d and d + 6)
  select jsonb_build_object('day', d, 'from', f, 'to', e,
    'days', (select jsonb_agg(coalesce((select sum(v) from tot where dt = f + g), 0) order by g) from generate_series(0, 6) g),
    'prev', (select coalesce(sum(v), 0) from tot where dt between f - 7 and f - 1),
    'last7', (select coalesce(sum(v), 0) from tot where dt between d - 7 and d - 1), 'prev7', (select coalesce(sum(v), 0) from tot where dt between d - 14 and d - 8),
    'credit', (select coalesce(sum(greatest(bal, 0)), 0) from ut where dt between f and e),
    'cash', cash,
    'items', (select coalesce(jsonb_agg(jsonb_build_object('name', nm, 'qty', q, 'rev', round(rev)) order by rev desc), '[]'::jsonb) from items),
    'stock', (select coalesce(jsonb_agg(jsonb_build_object('name', nm, 'on_hand', oh, 'sold14', sold, 'lead', lead, 'cost', cost, 'reorder', ro, 'unit', unit)), '[]'::jsonb) from st2),
    'stock_count', (select count(*) from stock),
    'owes', jsonb_build_object('count', (select count(*) from late), 'total', (select coalesce(sum(bal), 0) from late),
      'list', (select coalesce(jsonb_agg(jsonb_build_object('name', nm, 'bal', bal, 'days', days, 'due', due) order by bal desc), '[]'::jsonb) from (select * from late order by bal desc limit 6) z)),
    'bills', (select coalesce(jsonb_agg(jsonb_build_object('name', nm, 'amount', amt, 'due', due) order by due), '[]'::jsonb) from (select * from bl where amt >= 1 and due between d - 30 and d + 7 order by due limit 6) z),
    'arriving', (select coalesce(jsonb_agg(jsonb_build_object('name', nm, 'date', dt) order by dt), '[]'::jsonb) from arr)) into out;
  return out;
end $$;

-- Who gets the daily email: owners who turned it on, on a plan that includes the owner summaries.
create or replace function public.nifti_daily_mail_targets()
returns table(business_id uuid, shop text, emails text[]) language sql stable security definer set search_path to 'public' as $$
  select b.id, b.name, array_agg(distinct lower(trim(m.email)))
  from businesses b join team_members m on m.business_id = b.id
  where not b.is_outside and b.paused_at is null and b.banned_at is null and coalesce((b.books_settings->>'email_daily')::boolean, false)
    and 'Owner' = any(m.roles) and m.status = 'active' and m.auth_user_id is not null and coalesce(trim(m.email), '') <> '' and public.has_feature(b.id, 'weekly_owner')
  group by b.id, b.name $$;

-- The on/off switch in Profit coach > Alerts & emails.
create or replace function public.set_daily_email(p_on boolean)
returns void language plpgsql security definer set search_path to 'public' as $$
declare me uuid := public.nifti_my_business();
begin
  if me is null or not public.nifti_has_role(me, array['Owner','General Manager']) then raise exception 'Only the owner or general manager can change this.'; end if;
  update businesses set books_settings = coalesce(books_settings, '{}'::jsonb) || jsonb_build_object('email_daily', coalesce(p_on, false)) where id = me;
end $$;

-- Morning send.
create or replace function public.nifti_kick_daily_mail()
returns void language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare secret text;
begin
  if not exists (select 1 from public.nifti_daily_mail_targets()) then return; end if;
  select value into secret from app_secrets where name = 'dispatch_secret';
  perform net.http_post(url := 'https://ctryvcloavfpecbrbzxy.supabase.co/functions/v1/coach-mail',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-dispatch-secret', secret), body := '{"kind":"daily"}'::jsonb, timeout_milliseconds := 120000);
end $$;

revoke all on function public.nifti_report_facts(uuid, date), public.nifti_daily_mail_targets(), public.nifti_kick_daily_mail() from public, anon, authenticated;
grant execute on function public.nifti_report_facts(uuid, date), public.nifti_daily_mail_targets() to service_role;
revoke all on function public.set_daily_email(boolean) from public, anon;
grant execute on function public.set_daily_email(boolean) to authenticated, service_role;

-- 6:55 AM Manila (22:55 UTC), just after the nightly ledger sync at 22:40 UTC, so the cash number is fresh.
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'nifti-mail-daily';
    perform cron.schedule('nifti-mail-daily', '55 22 * * *', 'select public.nifti_kick_daily_mail()');
  end if;
end $$;

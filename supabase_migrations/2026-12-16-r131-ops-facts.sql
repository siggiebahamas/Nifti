-- Round 131: operations and manpower facts for the profit coach. Read-only. Safe to run more than once.
-- Payroll is prorated to the period by day overlap. Labour days come from payroll lines (days worked).
create or replace function public.nifti_ops_facts(p_business uuid, p_days int default 30)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare
  t date := (now() at time zone 'Asia/Manila')::date;
  n int := greatest(7, least(coalesce(p_days, 30), 180));
  f date := t - n + 1; pf date := f - n; pt date := f - 1; out jsonb;
begin
  with
  runs as (select r.id, r.period_from rf, r.period_to rt2 from payroll_runs r
           where r.business_id = p_business and r.voided_at is null and coalesce(r.status, '') <> 'voided' and r.period_to >= pf and r.period_from <= t),
  pl as (select l.*,
           greatest(0, least(ru.rt2, t) - greatest(ru.rf, f) + 1)::numeric / greatest(1, ru.rt2 - ru.rf + 1) fac,
           greatest(0, least(ru.rt2, pt) - greatest(ru.rf, pf) + 1)::numeric / greatest(1, ru.rt2 - ru.rf + 1) facp
         from payroll_lines l join runs ru on ru.id = l.run_id),
  staff as (select coalesce(nullif(trim(staff_name), ''), 'Staff') nm, min(member_id::text) mid,
              sum(coalesce(days, 0) * fac) days, sum((coalesce(gross, 0) + coalesce(contrib_employer, 0)) * fac) cost, sum(coalesce(extra, 0) * fac) extra,
              sum((coalesce(gross, 0) + coalesce(contrib_employer, 0)) * facp) cost_prev, sum(coalesce(days, 0) * facp) days_prev
            from pl group by lower(coalesce(nullif(trim(staff_name), ''), 'Staff')), coalesce(nullif(trim(staff_name), ''), 'Staff')),
  roles as (select m.id::text mid, lower(trim(m.name)) k, m.roles from team_members m where m.business_id = p_business and coalesce(m.status, 'active') = 'active'),
  sales as (select sale_date dt, coalesce(total, 0) v, lower(trim(coalesce(created_by_name, ''))) who from downstream_sales
            where business_id = p_business and voided_at is null and sale_date between pf and t),
  dord as (select created_date dt, public.nifti_po_total(po) v from purchase_orders po
           where po.supplier_business_id = p_business and po.status not in ('draft','cancelled','quote') and coalesce(po.invoice->>'opening','') <> 'true' and po.created_date between pf and t),
  allv as (select dt, v from sales union all select dt, v from dord),
  wk as (select extract(isodow from g)::int dow, count(*) nd from generate_series(f, t, interval '1 day') g group by 1),
  bydow as (select w.dow, w.nd, coalesce((select sum(v) from allv where dt between f and t and extract(isodow from dt)::int = w.dow), 0) sales,
              coalesce((select count(*) from sales where dt between f and t and extract(isodow from dt)::int = w.dow), 0) tickets from wk w),
  who as (select who, count(*) n, sum(v) v, count(distinct dt) d from sales where dt between f and t and who <> '' group by who),
  rt as (select r.id, r.route_date, coalesce(nullif(trim(r.driver_name), ''), 'Driver') drv from routes r where r.business_id = p_business and r.route_date between f and t and coalesce(r.status, '') <> 'cancelled'),
  rs as (select rt.drv, count(distinct rt.id) runs, count(s.id) stops, count(s.id) filter (where s.status in ('done','delivered','completed')) done
         from rt left join route_stops s on s.route_id = rt.id group by rt.drv),
  ex as (select category c, sum(amount) filter (where spent_on between f and t) now, sum(amount) filter (where spent_on between pf and pt) prev
         from expenses where business_id = p_business and deleted_at is null and coalesce(status, 'approved') = 'approved' and spent_on between pf and t
           and category not in ('Owner took money','Owner put in cash','Cash to bank','Stock bought in cash','Staff advance (vale)') group by category)
  select jsonb_build_object(
    'days', n, 'from', f, 'to', t, 'type', (select type from businesses where id = p_business),
    'sales', (select coalesce(sum(v), 0) from allv where dt between f and t), 'sales_prev', (select coalesce(sum(v), 0) from allv where dt between pf and pt),
    'tickets', (select count(*) from sales where dt between f and t), 'orders', (select count(*) from dord where dt between f and t),
    'open_days', (select count(distinct dt) from allv where dt between f and t),
    'labor', (select coalesce(sum(cost), 0) from staff), 'labor_prev', (select coalesce(sum(cost_prev), 0) from staff),
    'labor_days', (select coalesce(sum(days), 0) from staff), 'labor_days_prev', (select coalesce(sum(days_prev), 0) from staff),
    'labor_extra', (select coalesce(sum(extra), 0) from staff),
    'labor_from_expenses', (select coalesce(sum(now), 0) from ex where c in ('Salaries','Wages')),
    'staff', (select coalesce(jsonb_agg(jsonb_build_object('name', s.nm, 'days', round(s.days, 1), 'cost', round(s.cost), 'extra', round(s.extra),
               'roles', coalesce((select r.roles from roles r where r.mid = s.mid or r.k = lower(s.nm) limit 1), '{}'::text[]),
               'tickets', coalesce((select w.n from who w where w.who = lower(s.nm) or split_part(w.who, ' ', 1) = split_part(lower(s.nm), ' ', 1) limit 1), 0)) order by s.cost desc), '[]'::jsonb) from staff s where s.days > 0 or s.cost > 0),
    'headcount', (select count(*) from roles where not ('Owner' = any(roles))),
    'weekday', (select coalesce(jsonb_agg(jsonb_build_object('dow', dow, 'days', nd, 'sales', round(sales), 'tickets', tickets) order by dow), '[]'::jsonb) from bydow),
    'drivers', (select coalesce(jsonb_agg(jsonb_build_object('name', drv, 'runs', runs, 'stops', stops, 'done', done) order by stops desc), '[]'::jsonb) from rs),
    'expenses', (select coalesce(jsonb_agg(jsonb_build_object('category', c, 'now', round(coalesce(now, 0)), 'prev', round(coalesce(prev, 0))) order by now desc nulls last), '[]'::jsonb) from ex)
  ) into out;
  return out;
end $$;

-- The owner or general manager reads their own shop's facts.
create or replace function public.my_ops_checkup(p_days int default 30)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare me uuid := public.nifti_my_business();
begin
  if me is null or not public.nifti_has_role(me, array['Owner','General Manager']) then raise exception 'Only the owner or general manager can see this.'; end if;
  return public.nifti_ops_facts(me, p_days);
end $$;

revoke all on function public.nifti_ops_facts(uuid, int) from public, anon, authenticated;
grant execute on function public.nifti_ops_facts(uuid, int) to service_role;
revoke all on function public.my_ops_checkup(int) from public, anon;
grant execute on function public.my_ops_checkup(int) to authenticated, service_role;

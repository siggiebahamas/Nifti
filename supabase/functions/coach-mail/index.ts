import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";
import { nf126Build } from "./engine.js";
import * as T from "./tpl.js";

// Nifti's newsletter-style emails: the monthly profit coach, the Monday summary, cash and margin alerts, and the Pro month.
// Built from the same engine as the app (engine.js is generated from dev/src/r126.js), sent from Nifti's own Gmail sender.
const URL_ = Deno.env.get("SUPABASE_URL")!;
const admin = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
async function secret(n: string) { const { data } = await admin.from("app_secrets").select("value").eq("name", n).maybeSingle(); return data?.value ?? null; }
const img = (k: string) => `${T.APP}email/${k}.png`;
const manila = (d = new Date()) => new Date(d.getTime() + 8 * 3600e3);
const iso = (d: Date) => d.toISOString().slice(0, 10);
const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const issue = (d = manila()) => `${MON[d.getUTCMonth()]} ${d.getUTCDate()} ${d.getUTCFullYear()}`;
const strip = (html: string) => html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<br\s*\/?>/g, "\n").replace(/<\/(p|div|tr|h\d)>/g, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\n{3,}/g, "\n\n").trim();

let smtp: SMTPClient | null = null, from = "";
async function mailer() {
  if (smtp) return smtp;
  const user = await secret("smtp_user"), pass = await secret("smtp_pass");
  if (!user || !pass) return null;
  from = (await secret("email_from")) || `Nifti <${user}>`;
  smtp = new SMTPClient({ connection: { hostname: (await secret("smtp_host")) || "smtp.gmail.com", port: 465, tls: true, auth: { username: user, password: pass } } });
  return smtp;
}
async function send(to: string, m: { subject: string; html: string }) {
  const c = await mailer(); if (!c) throw new Error("Email isn't set up yet. Add Nifti's email sender in Settings.");
  await c.send({ from, to, subject: m.subject, content: strip(m.html), html: m.html });
}
async function once(biz: string, kind: string, ref: string, to: string) {
  const { error } = await admin.from("coach_email_log").insert({ business_id: biz, kind, ref, sent_to: to });
  return !error; // the primary key makes each (shop, kind, ref, …) send at most once
}
// claim the slot, send, and give the slot back if the send fails so the next run retries
async function sendOnce(biz: string, kind: string, ref: string, to: string, m: { subject: string; html: string }) {
  if (!(await once(biz, kind, ref, to))) return false;
  try { await send(to, m); return true; }
  catch (e) { await admin.from("coach_email_log").delete().eq("business_id", biz).eq("kind", kind).eq("ref", ref); throw e; }
}

// the coach for one shop, exactly as the app computes it
async function coach(biz: string, days = 30) {
  const { data: m, error } = await admin.rpc("nifti_coach_core", { p_business: biz, p_days: days });
  if (error || !m) throw new Error(error?.message || "no data");
  const { data: b } = await admin.from("businesses").select("books_settings").eq("id", biz).maybeSingle();
  const S = b?.books_settings || {};
  m.settings = { cash_alert: S.cash_alert ?? 100, margin_target: S.margin_target ?? 15, margin_alerts: S.margin_alerts !== false, weekly_owner: S.weekly_owner !== false };
  const per = iso(manila()).slice(0, 7);
  const { data: prev } = await admin.from("coach_snapshots").select("period,metrics").eq("business_id", biz).lt("period", per).order("period", { ascending: false }).limit(1).maybeSingle();
  if (prev) m.previous = { ...prev.metrics, period: prev.period };
  return nf126Build(m);
}
function lastMonth() { const d = manila(); d.setUTCDate(0); return MONTH[d.getUTCMonth()]; }

async function monthlyFor(biz: string, shop: string) {
  const C = await coach(biz, 30);
  return T.monthly({ C, shop, month: lastMonth(), issue: issue(), img });
}
async function weeklyFor(biz: string, shop: string) {
  const now = manila(), dow = (now.getUTCDay() + 6) % 7, mon = new Date(now.getTime() - (dow + 7) * 864e5), sun = new Date(mon.getTime() + 6 * 864e5), pmon = new Date(mon.getTime() - 7 * 864e5), psun = new Date(mon.getTime() - 864e5);
  const [{ data: r }, { data: rp }, { data: items }] = await Promise.all([
    admin.rpc("weekly_recap_for", { p_business: biz, p_from: iso(mon), p_to: iso(sun) }), admin.rpc("weekly_recap_for", { p_business: biz, p_from: iso(pmon), p_to: iso(psun) }),
    admin.rpc("nifti_week_items", { p_business: biz, p_from: iso(mon), p_to: iso(sun) })]);
  const sales = (r?.sell?.orders_value || 0) + (r?.books?.counter_sales || 0), prevSales = (rp?.sell?.orders_value || 0) + (rp?.books?.counter_sales || 0);
  const list = (items || []) as any[], gp = list.reduce((a, x) => a + (Number(x.gp) || 0), 0), revC = list.filter(x => x.gp != null).reduce((a, x) => a + Number(x.rev), 0);
  let todo: string[] = [];
  try { const C = await coach(biz, 30); todo = C.top.map((x: any) => x.title); } catch (_) { /* keep defaults */ }
  if (!todo.length) todo = ["Count the drawer every day this week", "Chase the oldest money owed to you", "Add the cost of any item that is missing one"];
  const W = { sales, prev: prevSales, gp: revC > 0 ? gp : null, margin: revC > 0 ? gp / revC : null, exp: r?.books?.expenses || 0, collected: r?.sell?.collected || 0, owed: r?.sell?.owed_now || 0, short: r?.books?.cash_short || 0,
    best: list.filter(x => x.gp != null)[0] || null, todo };
  const fmt = (d: Date) => `${MON[d.getUTCMonth()].charAt(0)}${MON[d.getUTCMonth()].slice(1).toLowerCase()} ${d.getUTCDate()}`;
  return T.weekly({ W, shop, range: `${fmt(mon)} – ${fmt(sun)}`, issue: issue(), img });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let body: any = {}; try { body = await req.json(); } catch (_) { /* empty */ }

  // ---- an owner asks for this month's email now ----
  if (!req.headers.get("x-dispatch-secret")) {
    const me = createClient(URL_, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") || "" } } });
    const { data: t, error } = await me.rpc("coach_email_target");
    if (error || !t || !t.ok) return json({ error: (t && t.error) || "Not allowed." }, 403);
    const day = iso(manila());
    const { count } = await admin.from("coach_email_log").select("ref", { count: "exact", head: true }).eq("business_id", t.business_id).eq("kind", "self").like("ref", day + "%");
    if ((count ?? 0) >= 3) return json({ error: "You've emailed this 3 times today. Try again tomorrow." }, 429);
    try { const m = await monthlyFor(t.business_id, t.shop || "your shop"); await send(t.email, m); await once(t.business_id, "self", day + ":" + crypto.randomUUID().slice(0, 8), t.email); return json({ ok: true, to: t.email }); }
    catch (e) { console.error("self mail", e); return json({ error: String((e as Error).message || e).includes("set up") ? "Email isn't set up yet. The Nifti team is adding the sender." : "Couldn't send right now. Try again in a few minutes." }, 502); }
    finally { try { await smtp?.close(); } catch (_) { /* ignore */ } }
  }

  // ---- scheduled sends ----
  if (req.headers.get("x-dispatch-secret") !== (await secret("dispatch_secret"))) return json({ error: "no" }, 403);
  const kind = String(body.kind || "");
  if (!(await mailer())) return json({ skipped: "no email sender yet" });
  const { data: targets } = await admin.rpc("nifti_mail_targets", { p_kind: kind });
  let sent = 0, failed = 0;
  for (const t of (targets || []) as any[]) {
    try {
      if (kind === "monthly") {
        const ref = iso(manila()).slice(0, 7); const m = await monthlyFor(t.business_id, t.shop);
        for (const to of t.emails) if (await sendOnce(t.business_id, "monthly", ref + ":" + to, to, m)) sent++;
      } else if (kind === "weekly") {
        const ref = iso(manila()); const m = await weeklyFor(t.business_id, t.shop);
        for (const to of t.emails) if (await sendOnce(t.business_id, "weekly", ref + ":" + to, to, m)) sent++;
      } else if (kind === "alerts") {
        const { data: al } = await admin.from("nifti_alerts").select("*").eq("business_id", t.business_id).is("emailed_at", null).gt("created_at", new Date(Date.now() - 2 * 864e5).toISOString()).order("created_at").limit(5);
        for (const a of (al || []) as any[]) {
          const d = a.data || {};
          const m = a.kind === "margin" ? T.marginAlert({ item: d.item, was: d.was, now: d.now, sell: d.sell, mOld: d.mOld, mNew: d.mNew, sug: d.sug, shop: t.shop, issue: issue(), img })
            : T.cashAlert({ total: d.total, title: `${d.n} times in 2 weeks on ${d.who}'s closes`, detail: d.detail || "", shop: t.shop, issue: issue(), img });
          for (const to of t.emails) if (await sendOnce(t.business_id, "alert", a.id + ":" + to, to, m)) sent++;
          await admin.from("nifti_alerts").update({ emailed_at: new Date().toISOString() }).eq("id", a.id);
        }
      } else if (kind === "trial") {
        const { data: tn } = await admin.from("trial_notices").select("stage,sent_at").eq("business_id", t.business_id).gt("sent_at", new Date(Date.now() - 2 * 864e5).toISOString()).order("sent_at", { ascending: false }).limit(1).maybeSingle();
        const { data: b } = await admin.from("businesses").select("pro_trial_until").eq("id", t.business_id).maybeSingle();
        if (!tn || !b) continue;
        const until = new Date(b.pro_trial_until + "T00:00:00Z"), days = Math.max(0, Math.round((until.getTime() - Date.parse(iso(manila()) + "T00:00:00Z")) / 864e5));
        let found = 0, done = 0, alerts = 0, chased = 0;
        try { const C = await coach(t.business_id, 30); found = C.top.reduce((a: number, x: any) => a + x.worth, 0); } catch (_) { /* no data yet */ }
        const since = new Date(until.getTime() - 31 * 864e5).toISOString();
        ({ count: done } = await admin.from("coach_actions").select("fix_key", { count: "exact", head: true }).eq("business_id", t.business_id).eq("status", "done").gt("updated_at", since) as any);
        ({ count: alerts } = await admin.from("nifti_alerts").select("id", { count: "exact", head: true }).eq("business_id", t.business_id).gt("created_at", since) as any);
        ({ count: chased } = await admin.from("utang_reminder_log").select("customer_name", { count: "exact", head: true }).eq("business_id", t.business_id).gt("sent_at", since) as any);
        const m = T.trial({ stage: tn.stage, days, endDate: `${MON[until.getUTCMonth()].charAt(0)}${MON[until.getUTCMonth()].slice(1).toLowerCase()} ${until.getUTCDate()}`, found, done: done || 0, alerts: alerts || 0, chased: chased || 0, shop: t.shop, issue: issue(), img });
        for (const to of t.emails) if (await sendOnce(t.business_id, "trial", tn.stage + ":" + to, to, m)) sent++;
      }
    } catch (e) { failed++; console.error("mail", kind, t.business_id, e); }
  }
  try { await smtp?.close(); } catch (_) { /* ignore */ }
  return json({ ok: true, kind, sent, failed });
});

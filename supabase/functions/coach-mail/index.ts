import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";
import { nf126Build } from "./engine.js";
import * as T from "./tpl.js";
import * as S from "./summit.js";
import { art } from "./art.js";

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
// the founder panel shows when the sender last worked and the last error, so a broken password never goes unnoticed
async function note(name: string, value: string) { try { await admin.from("app_secrets").upsert({ name, value: value.slice(0, 300) }, { onConflict: "name" }); } catch (_) { /* never block a send on this */ } }
async function send(to: string, m: { subject: string; html: string }) {
  const c = await mailer(); if (!c) throw new Error("Email isn't set up yet. Add Nifti's email sender in Settings.");
  try { await c.send({ from, to, subject: m.subject, content: strip(m.html), html: m.html }); await note("email_last_ok", new Date().toISOString()); }
  catch (e) { await note("email_last_error", new Date().toISOString() + " " + String((e as Error).message || e)); smtp = null; throw e; }
}
// consumer Gmail allows about 500 recipients a day; stay under it and pick up the rest on the retry run
const DAILY_CAP = 450;
async function sentToday() { const { count } = await admin.from("coach_email_log").select("ref", { count: "exact", head: true }).gt("sent_at", new Date(Date.now() - 864e5).toISOString()); return count ?? 0; }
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
  const { data: ops } = await admin.rpc("nifti_ops_facts", { p_business: biz, p_days: days });
  if (ops) m.ops = { ...ops, kind: S?.nf_onb?.type || null };
  const per = iso(manila()).slice(0, 7);
  const { data: prev } = await admin.from("coach_snapshots").select("period,metrics").eq("business_id", biz).lt("period", per).order("period", { ascending: false }).limit(1).maybeSingle();
  if (prev) m.previous = { ...prev.metrics, period: prev.period };
  return nf126Build(m);
}
function lastMonth() { const d = manila(); d.setUTCDate(0); return `${MONTH[d.getUTCMonth()]} ${d.getUTCFullYear()}`; }

// the three Summit reports (summit.js): the same code renders the email and the in-app view
async function facts(biz: string) {
  const { data, error } = await admin.rpc("nifti_report_facts", { p_business: biz });
  if (error || !data) throw new Error(error?.message || "no data");
  return data;
}
async function reportFor(kind: string, biz: string, shop: string, live = false, mail = true) {
  if (kind === "daily") return S.daily(S.dailyData(await facts(biz), shop, mail));
  if (kind === "weekly") return S.weekly(S.weeklyData(await facts(biz), shop, mail));
  return S.monthly(S.monthlyData(await coach(biz, 30), shop, live ? "Last 30 days" : lastMonth(), mail));
}
const KINDS = ["daily", "weekly", "monthly"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method === "GET") { // the two pictures that follow a shop's numbers (art.js); the address holds shapes only, no amounts
    const pic = await art(new URL(req.url)).catch(() => null);
    return pic ? new Response(pic, { headers: { ...CORS, "Content-Type": "image/png", "Cache-Control": "public, max-age=31536000, immutable" } }) : json({ error: "not found" }, 404);
  }
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let body: any = {}; try { body = await req.json(); } catch (_) { /* empty */ }

  // ---- an owner asks for this month's email now ----
  if (!req.headers.get("x-dispatch-secret")) {
    const me = createClient(URL_, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") || "" } } });
    if (body.test === true) { // the founder checks the email sender from the founder panel
      const { data: adm } = await me.rpc("is_platform_admin");
      if (adm !== true) return json({ error: "Not allowed." }, 403);
      const { data: u } = await me.auth.getUser(); const to = u?.user?.email; if (!to) return json({ error: "Your login has no email." }, 400);
      smtp = null;
      try { await send(to, { subject: "Nifti email sender works", html: `<p style="font-family:Arial,sans-serif;font-size:16px">This is a test from Nifti. Reports, reminders and alerts can now be emailed.</p>` }); return json({ ok: true, to }); }
      catch (e) { const m = String((e as Error).message || e); return json({ error: /set up/.test(m) ? "No sender saved yet." : /auth|535|534|Username|password/i.test(m) ? "Gmail refused the login. Check the address and make a new app password." : "Couldn't send: " + m.slice(0, 160) }, 502); }
      finally { try { await smtp?.close(); } catch (_) { /* ignore */ } smtp = null; }
    }
    const { data: t, error } = await me.rpc("coach_email_target2", { p_to: typeof body.to === "string" && body.to.trim() ? body.to.trim() : null });
    if (error || !t || !t.ok) return json({ error: (t && t.error) || "Not allowed.", need_email: !!(t && t.need_email) }, t && t.need_email ? 400 : 403);
    const ask = KINDS.includes(body.report) ? String(body.report) : "monthly";
    if (body.preview === true) { // just show it in the app; nothing is sent
      try { const m = await reportFor(ask, t.business_id, t.shop || "your shop", true, false); return json({ ok: true, html: m.html, subject: m.subject }); }
      catch (e) { console.error("preview", ask, e); return json({ error: "Couldn't build this report right now. Try again in a minute." }, 500); }
    }
    const day = iso(manila());
    const { count } = await admin.from("coach_email_log").select("ref", { count: "exact", head: true }).eq("business_id", t.business_id).eq("kind", "self").like("ref", day + "%");
    if ((count ?? 0) >= 3) return json({ error: "You've emailed this 3 times today. Try again tomorrow." }, 429);
    if (!t.sender) return json({ error: "Email sending is being switched on by the Nifti team. You can save this report as a PDF for now.", no_sender: true, to: t.email }, 503);
    try { const m = await reportFor(ask, t.business_id, t.shop || "your shop", true); await send(t.email, m); await once(t.business_id, "self", day + ":" + crypto.randomUUID().slice(0, 8), t.email); return json({ ok: true, to: t.email }); }
    catch (e) { console.error("self mail", e); return json({ error: String((e as Error).message || e).includes("set up") ? "Email isn't set up yet. The Nifti team is adding the sender." : "Couldn't send right now. Try again in a few minutes." }, 502); }
    finally { try { await smtp?.close(); } catch (_) { /* ignore */ } }
  }

  // ---- scheduled sends ----
  if (req.headers.get("x-dispatch-secret") !== (await secret("dispatch_secret"))) return json({ error: "no" }, 403);
  const kind = String(body.kind || "");
  if (!(await mailer())) return json({ skipped: "no email sender yet" });
  const { data: targets } = kind === "daily" ? await admin.rpc("nifti_daily_mail_targets") : await admin.rpc("nifti_mail_targets", { p_kind: kind });
  let sent = 0, failed = 0, room = DAILY_CAP - (await sentToday());
  for (const t of (targets || []) as any[]) {
    if (room - sent <= 0) { await note("email_last_error", new Date().toISOString() + " Daily sending limit reached; the rest go out on the next run."); break; }
    try {
      if (kind === "daily") {
        const ref = iso(manila()); const m = await reportFor("daily", t.business_id, t.shop);
        for (const to of t.emails) if (await sendOnce(t.business_id, "daily", ref + ":" + to, to, m)) sent++;
      } else if (kind === "monthly") {
        const ref = iso(manila()).slice(0, 7); const m = await reportFor("monthly", t.business_id, t.shop);
        for (const to of t.emails) if (await sendOnce(t.business_id, "monthly", ref + ":" + to, to, m)) sent++;
      } else if (kind === "weekly") {
        const ref = iso(manila()); const m = await reportFor("weekly", t.business_id, t.shop);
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

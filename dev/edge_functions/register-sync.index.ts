import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// Cash register auto-sync. Called every 15 minutes by pg_cron (register_kick_sync) and by the
// "Sync now" button (register_sync_now), always with the shared dispatch secret.
// Google Sheet links: reads the sheet's CSV (shared "anyone with the link"), maps the columns the
// owner confirmed, and adds sales that are not in Nifti yet. Loyverse links: reads new receipts
// from the Loyverse API with the owner's access token. Every sale is saved once: the note
// "Register <receipt> · <date>" is the key, so running twice never doubles anything.
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });

type Line = { product: string; qty: number; unitPrice: number; unitCost: number };
type Sale = { date: string; receipt: string; pay: string; lines: Line[] };

const manila = (ts: string | number | Date) => new Date(ts).toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });
// forgiving numbers (same as the app, r117): "2 pcs", "P150", "₱150.00 each", "1,250", "(50)" all read
const num = (v: unknown) => { const s = String(v ?? "").replace(/,/g, "").trim(); if (!s) return 0; const neg = /^\(.*\)$/.test(s) || /^-/.test(s.replace(/^[₱P\s]+/i, "")); const m = s.match(/\d+(\.\d+)?/); if (!m) return 0; const n = parseFloat(m[0]); return neg ? -n : n; };
const norm = (s: string) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
const payKey = (p: string) => { p = String(p || "").toLowerCase(); return /gcash/.test(p) ? "gcash" : /maya|paymaya/.test(p) ? "maya" : /card|visa|master|debit|credit/.test(p) ? "card" : /bank|transfer|instapay|pesonet/.test(p) ? "bank" : "cash"; };

function csv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], cur = "", q = false;
  const first = text.split("\n")[0] || ""; const sep = (first.match(/\t/g) || []).length > (first.match(/,/g) || []).length ? "\t" : ",";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; continue; }
    if (ch === '"') q = true; else if (ch === sep) { row.push(cur); cur = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cur); cur = ""; if (row.some((x) => x.trim())) rows.push(row); row = []; }
    else cur += ch;
  }
  row.push(cur); if (row.some((x) => x.trim())) rows.push(row); return rows;
}
// same rulebook as the app (r116.js): a column with any 13/05-style date is read day first
function hashKey(t: string): string { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
function dayFirstCol(vals: string[]): boolean { return vals.some((v) => { const m = String(v || "").trim().match(/^(\d{1,2})[-/.](\d{1,2})[-/.]\d{2,4}/); return !!m && +m[1] > 12 && +m[2] <= 12; }); }
function dateOf(v: string, dayFirst = false): string {
  const s = String(v || "").trim(); if (!s) return "";
  if (dayFirst) { const d = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/); if (d) { const y = d[3].length === 2 ? "20" + d[3] : d[3]; return `${y}-${d[2].padStart(2, "0")}-${d[1].padStart(2, "0")}`; } }
  if (/^\d{5}(\.\d+)?$/.test(s)) return new Date(Math.round((Number(s) - 25569) * 86400000)).toISOString().slice(0, 10);
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/); if (m) return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/);
  if (m) { const y = m[3].length === 2 ? "20" + m[3] : m[3], a = +m[1], b = +m[2], mm = a > 12 ? b : a, dd = a > 12 ? a : b; return `${y}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`; }
  const d = new Date(s); return isNaN(+d) ? "" : manila(d);
}
const KEYS: Record<string, RegExp> = { date: /date|time|day|petsa/i, receipt: /receipt|transaction|trans\b|order|ticket|invoice|or\s*no|^#|resibo/i, item: /item|product|name|description|particular|sku|produkto|paninda/i, qty: /qty|quantity|count|pcs|pieces|units?\b|dami|ilan/i, price: /unit\s*price|price|presyo|srp|selling|each/i, amount: /total|amount|net sales|gross|halaga|subtotal|sales/i, pay: /payment|paid|tender|method|bayad|mode/i };
function guess(head: string[]) {
  const map: Record<string, number | null> = {};
  for (const k of Object.keys(KEYS)) { const i = head.findIndex((h, j) => KEYS[k].test(h) && !Object.values(map).includes(j) && !(k === "amount" && /unit/i.test(h)) && !(k === "price" && /total/i.test(h))); map[k] = i >= 0 ? i : null; }
  return map;
}

async function sheetSales(link: any): Promise<{ sales: Sale[]; skipped: number }> {
  const m = String(link.sheet_url || "").match(/\/spreadsheets\/d\/([\w-]{20,})/); if (!m) throw new Error("The sheet link is not a Google Sheets link.");
  const gid = (String(link.sheet_url).match(/[#&?]gid=(\d+)/) || [])[1];
  const load = async (g: string | undefined) => {
    const res = await fetch(`https://docs.google.com/spreadsheets/d/${m[1]}/gviz/tq?tqx=out:csv${g ? "&gid=" + g : ""}`);
    if (!res.ok) throw new Error("Google Sheets said " + res.status + ". Check the sheet is shared with anyone with the link.");
    const text = await res.text(); if (/<html/i.test(text.slice(0, 300))) throw new Error("The sheet is private. Share it with anyone with the link.");
    const rows = csv(text);
    const hi = rows.slice(0, 6).findIndex((r) => r.filter((x) => /[a-z]/i.test(x)).length >= 3), h = hi >= 0 ? hi : 0;
    const head = (rows[h] || []).map((x) => x.trim()); const saved = link.col_map && link.col_map.map;
    const map = saved && link.col_map.head === head.join("|") ? saved : guess(head);
    return { rows, h, map, ok: map.item != null && (map.amount != null || map.price != null) };
  };
  // a link copied while another tab (like "How to use") was open: fall back to the first tab
  let got = await load(gid); if (!got.ok && gid) got = await load(undefined);
  const { rows, h, map } = got; if (rows.length < 2) return { sales: [], skipped: 0 };
  if (!got.ok) throw new Error("Nifti can't tell which column is the item or the price. Open the setup and check the columns.");
  const get = (r: string[], k: string) => (map[k] != null ? r[map[k]] : "");
  const out: Record<string, Sale> = {};
  // Stock list: blank prices come from it, and item names match it whatever the capitals or spacing
  const { data: inv } = await admin.from("inventory_items").select("name,sell_price").eq("business_id", link.business_id).limit(5000);
  const ix: Record<string, { name: string; sell_price: number }> = {}; (inv || []).forEach((i: any) => { const k = norm(i.name); if (k) ix[k] = i; });
  let skipped = 0; const tomorrow = manila(Date.now() + 864e5), seen: Record<string, number> = {};
  const body = rows.slice(h + 1), dayFirst = map.date != null && dayFirstCol(body.map((r) => get(r, "date")));
  body.forEach((r) => {
    let item = String(get(r, "item") || "").trim(); if (!item || /^(total|subtotal|grand total)/i.test(item)) return;
    const st = ix[norm(item)]; if (st) item = st.name;
    const qRaw = String(get(r, "qty") || "").trim();
    const date = dateOf(get(r, "date"), dayFirst) || manila(Date.now()), qty = qRaw === "" ? 1 : num(qRaw), amt = num(get(r, "amount")), price0 = num(get(r, "price")) || (amt && qty ? Math.abs(amt / qty) : 0), price = price0 > 0 ? price0 : (st && Number(st.sell_price) > 0 ? Number(st.sell_price) : 0);
    // still being typed (no price yet), Qty 0, or a date in the future: leave it out and say so
    // returns (minus Qty) are left out too: they belong in Returns, not sales
    if (qty < 0 || !(price > 0) || qty === 0 || date > tomorrow) { skipped++; return; }
    // no receipt no.: key = date + item + its count that day, so inserting rows or fixing a price/Qty never adds it twice
    let rc = String(get(r, "receipt") || "").trim();
    if (!rc) { const base = "L" + hashKey([date, norm(item)].join("|")); seen[base] = (seen[base] || 0) + 1; rc = base + "-" + seen[base]; }
    const key = date + "|" + rc;
    const s = out[key] = out[key] || { date, receipt: rc, pay: String(get(r, "pay") || "Cash").trim(), lines: [] };
    s.lines.push({ product: item, qty, unitPrice: Math.round(price * 100) / 100, unitCost: 0 });
  });
  return { sales: Object.values(out), skipped };
}

async function loyverseSales(link: any): Promise<{ sales: Sale[]; cursor: string | null }> {
  const { data: tok } = await admin.from("register_tokens").select("token").eq("link_id", link.id).maybeSingle();
  if (!tok?.token) throw new Error("No Loyverse access token saved yet.");
  const since = link.cursor_at ? new Date(new Date(link.cursor_at).getTime() - 60_000).toISOString() : new Date(Date.now() - 7 * 864e5).toISOString();
  const sales: Sale[] = []; let cursor: string | undefined, maxAt: string | null = link.cursor_at || null, pages = 0;
  do {
    const u = new URL("https://api.loyverse.com/v1.0/receipts"); u.searchParams.set("created_at_min", since); u.searchParams.set("limit", "250"); if (cursor) u.searchParams.set("cursor", cursor);
    const res = await fetch(u, { headers: { Authorization: "Bearer " + tok.token } });
    if (res.status === 401) throw new Error("Loyverse did not accept the access token. Make a new one and paste it again.");
    if (!res.ok) throw new Error("Loyverse said " + res.status + ". Nifti will try again in 15 minutes.");
    const body = await res.json(); cursor = body.cursor || undefined; pages++;
    for (const r of body.receipts || []) {
      if (r.cancelled_at || String(r.receipt_type || "SALE").toUpperCase() !== "SALE") continue;
      const at = r.receipt_date || r.created_at; if (r.created_at && (!maxAt || r.created_at > maxAt)) maxAt = r.created_at;
      const lines: Line[] = (r.line_items || []).map((l: any) => {
        const qty = Number(l.quantity) || 1, price = Number(l.price) || (Number(l.total_money) || 0) / qty;
        return { product: [l.item_name, l.variant_name].filter(Boolean).join(" ") || "Item", qty, unitPrice: Math.round(price * 100) / 100, unitCost: Number(l.cost) || 0 };
      }).filter((l: Line) => l.qty > 0);
      if (!lines.length) continue;
      const p = (r.payments || [])[0] || {}; sales.push({ date: manila(at), receipt: String(r.receipt_number || r.id), pay: String(p.name || p.type || "Cash"), lines });
    }
  } while (cursor && pages < 8);
  return { sales, cursor: maxAt };
}

async function syncOne(link: any) {
  const now = new Date().toISOString();
  try {
    let sales: Sale[] = [], cursor: string | null = null, skipped = 0, held = 0; const pend: Record<string, string> = {};
    if (link.kind === "gsheet") { const r = await sheetSales(link); sales = r.sales; skipped = r.skipped; }
    else { const r = await loyverseSales(link); sales = r.sales; cursor = r.cursor; }
    let added = 0;
    if (sales.length) {
      const dates = [...new Set(sales.map((s) => s.date))].sort();
      const { data: have } = await admin.from("downstream_sales").select("note").eq("business_id", link.business_id).gte("sale_date", dates[0]).lte("sale_date", dates[dates.length - 1]).like("note", "Register %");
      const seen = new Set((have || []).map((x: any) => x.note));
      // Google Sheet: a sale from today is added only once it looks the same as 15 minutes ago,
      // so a receipt someone is still typing is never added half-done
      const today = manila(Date.now()), prev = (link.sync_state && link.sync_state.pending) || {};
      const ready = sales.filter((s) => !seen.has(`Register ${s.receipt} · ${s.date}`)).filter((s) => {
        if (link.kind !== "gsheet" || s.date < today) return true;
        const k = s.date + "|" + s.receipt, hsh = JSON.stringify(s.lines.map((l) => [l.product, l.qty, l.unitPrice]).sort());
        if (prev[k] === hsh) return true; pend[k] = hsh; held++; return false; });
      const rows = ready.map((s) => {
        const total = Math.round(s.lines.reduce((a, l) => a + l.qty * l.unitPrice, 0) * 100) / 100, m = payKey(s.pay);
        return { business_id: link.business_id, sale_date: s.date, customer_name: "Walk-in", line_items: s.lines, payments: [{ method: m, amount: total, date: s.date }], total, paid_with: m, note: `Register ${s.receipt} · ${s.date}`, created_by_name: "Cash register (auto)" };
      });
      for (let i = 0; i < rows.length; i += 200) { const { error } = await admin.from("downstream_sales").insert(rows.slice(i, i + 200)); if (error) throw new Error(error.message); added += Math.min(200, rows.length - i); }
    }
    await admin.from("register_links").update({ last_sync_at: now, last_status: "ok", last_new: added, last_error: null, sync_state: { pending: pend, held, skipped, at: now }, ...(cursor ? { cursor_at: cursor } : {}) }).eq("id", link.id);
    return { id: link.id, added, held, skipped };
  } catch (e) {
    await admin.from("register_links").update({ last_sync_at: now, last_status: "error", last_error: String((e as Error).message || e).slice(0, 300) }).eq("id", link.id);
    return { id: link.id, error: String((e as Error).message || e) };
  }
}

Deno.serve(async (req) => {
  const { data: sec } = await admin.from("app_secrets").select("value").eq("name", "dispatch_secret").maybeSingle();
  if (!sec?.value || req.headers.get("x-dispatch-secret") !== sec.value) return json({ error: "forbidden" }, 403);
  let body: any = {}; try { body = await req.json(); } catch (_) { /* empty */ }
  let q = admin.from("register_links").select("*").eq("enabled", true);
  if (body.link_id) q = q.eq("id", body.link_id);
  const { data: links, error } = await q.limit(300);
  if (error) return json({ error: error.message }, 500);
  const out = [];
  for (const l of links || []) out.push(await syncOne(l));
  return json({ ok: true, links: out.length, results: out });
});

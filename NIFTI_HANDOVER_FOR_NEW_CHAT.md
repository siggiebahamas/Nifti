# NIFTI — FULL HANDOVER FOR A NEW CLAUDE CHAT
_Last updated 24 Nov 2026 (read section 10 first, then 9 and 8, for the latest state). Paste this whole document into the new chat. Everything built so far lives in the GitHub repo and the live Supabase project listed below; this document tells you where each piece is and how it fits together._

---

## 0. Instructions to the new Claude (read first)

1. **You are continuing an existing, working product.** Don't rebuild or redesign anything. Read the repo before changing code.
2. **The code is too big to paste here** (main app file ≈ 3.3 MB). It is all in GitHub:
   - Repo: `siggiebahamas/Nifti` (the git remote still works as `https://github.com/siggiebahamas/SadieCutie`; pushing via the new "Nifti" URL returned 403, so keep the old remote URL).
   - **Working branch: `claude/supabase-mcp-connection-j8plcc`. Never create another branch.** GitHub Pages deploys this branch automatically to **https://siggiebahamas.github.io/Nifti/**.
3. **Backend:** Supabase project id **`ctryvcloavfpecbrbzxy`**. All migrations below are already applied to the live database.
4. If you are in Claude Code with the repo: read `dev/README.md`, then `dev/src/*`. If you are in claude.ai chat: ask the founder to connect GitHub, or to upload the specific files you need.
5. **Commit trailer** used on every commit (no model names anywhere else):
   ```
   Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
   ```
6. The founder has authorized: all Supabase deployments and migrations, and "allow all" permission prompts. Still never drop tables or wipe real data.

---

**Standing rule (founder, Round 43):** any page that shows both selling to customers and buying from suppliers keeps them in two separate columns (customers left, suppliers right; stacked on phones). Never merge them into one list.

## 1. Who the founder is and how to talk to them

- **Sigmund Ty** (ty.sigmund@gmail.com), solo founder in the Philippines.
- Background: 5 years strategy at Foodpanda PH (CEO's office, B2B consumer goods end to end), and Shopee Xpress strategy/special projects.
- **Not a developer.**
- Communication rules:
  - Direct, no fluff.
  - Conversational, no jargon.
  - Push back when an idea is wrong.
  - No "Great question!".
  - Under ~300 words unless asked.
  - Don't hedge with "it depends".
  - Bullets over paragraphs.
  - Don't suggest hiring.
  - Don't recommend tools they didn't ask about.
- Product rules the founder set:
  - **No lawyer/legal mentions** in the product.
  - **No Sentry.**
  - **No SMS credits.**
  - **No referral money rewards.**
  - Keep costs minimal.
  - Users are simple Filipino shop and business owners who get intimidated easily, so keep the UI very simple.
  - **Plain-words sections stay in English** even in Filipino mode.

---

## 2. What Nifti is

A Philippine B2B "run your business" app for stores, hardware shops, restaurants, distributors and wholesalers.

**Main features:**
- **Ordering:**
  - orders between businesses, with no-account order links over Viber
  - chat
  - customer POs turned into orders
- **Getting paid:**
  - who owes you, with reminders
  - scan-to-pay (GCash/Maya QR)
  - cheques
- **Stock and delivery:**
  - stock with a full history trail
  - delivery routes
  - returns and credits
- **Selling:**
  - online store
  - price list
  - leads and follow-ups
- **Control and tax:**
  - BIR 2307 tracker and VAT books
  - owner's watchdog
  - team roles
- **Bookkeeping:** sales, expenses, cash count, ledger, reports, payroll, month-end close.

**One-business model.** There is no buyer vs supplier split. Every business can buy and sell.

- `businesses.type = 'both'` for every business.
- In code, `ME_BUYER = ME_SUPPLIER = myBusiness.id`.
- `currentAppRole` is only a "lens" for pages that have two sides (customers vs suppliers). Lens tabs appear on Orders, Customers & suppliers, Who owes you, Price list, Returns and Tax books.

**Language:** an English/Filipino switch for the whole dashboard (EN | FIL, top bar; phone: More sheet).

---

## 3. Architecture

| Piece | Where |
|---|---|
| Whole app (marketing site + app) | `Nifti_Sept17.html`: single-file vanilla JS/CSS, about 3.3 MB |
| Public store page | `store.js` |
| Service worker | `sw.js` |
| PWA icons | `manifest.json` |
| Deploy workflow | `.github/workflows/deploy-pages.yml` (cancel-in-progress true) |
| Keep-alive ping for the free Supabase tier | `.github/workflows/keep-alive.yml` |
| Supabase project | `ctryvcloavfpecbrbzxy`, accessed with supabase-js v2 from the client |
| Demo mode | no login; all data is client-side sample data for "Dela Cruz Hardware" |
| Real accounts | Supabase auth (email/password and Google sign-in, Google switchable) |

**How `Nifti_Sept17.html` is built.** It is generated from a patch system. Sources are saved in **`dev/src/`**:

1. **Start from the old version.** `apply.py` begins with `base.html`. That file is not in `dev/` because of its size. Recreate it with:
   ```
   git show 3bb6f02:Nifti_Sept17.html > dev/src/base.html
   ```
2. **Apply the patches in order:**
   ```
   python3 apply.py u1_data u2_shell u3_demo_stock u4_books u5_polish u6_i18n u7_more u8_plans u9_books2 u10_site u11_pricelock u12_stockrun u13_mhome u14_polish u15_round6 u16_round7 u17_round8 u18_round9 u19_round10 u20_round11 u21_round12 u22_round13 u23_round14 u24_round15 u25_round16 u26_round17 u27_round18 u28_round19 u29_round20 u30_round21 u31_round22 u32_round23 u33_round24 u34_round25 u35_round26 u36_round27 u37_round29 u38_round31 u39_round32 u40_round33 u42_round35 u43_round36 u44_round37 u45_round38 u46_round39 u47_round40 u48_round41 u49_round42 u50_round43 u51_round44 u52_round45 u53_round46 u54_round47 u55_round48 u56_round49 u57_round50 u58_round51 u59_round52 u60_round53 u61_round54 u62_cro u97_black_text u98_demo_dates u99_dates u99z_scale
   ```
   `apply.py` writes its output to `/home/user/SadieCutie/Nifti_Sept17.html`. Change that path if the repo lives somewhere else.
3. **How patches work.** `patchlib.P(old, new, count=1)` does exact string replacement and asserts the expected count. JS modules are inserted before `function renderSidebarForViewAsRole(){`. CSS is inserted before the last `  .settings-card:empty{display:none;}`.
4. **Simpler option for small fixes:** edit `Nifti_Sept17.html` directly. The patch system only matters if you want to rebuild from base.
5. **Check after every build:**
   - `python3 dev/tools/check.py big.js` (counts script/div tags and finds duplicate functions)
   - `node --check big.js`

**Patch modules and what they do:**

| File | What it does |
|---|---|
| u1_data.py | Loads both sides of real data (connections, conversations, team, tax profile) for one business |
| u2_shell.py | New sidebar and nav groups, phone bottom bar and More sheet, top-bar EN/FIL switch, "+ Create" menu, one Home, role permissions |
| u3_demo_stock.py | Demo is one business (Dela Cruz Hardware); stock labels on deliveries |
| u4_books.py | Money pages (Money overview, Expenses, Cash count, Profit & prices); includes one.js, books_core.js, books_pages.js, books_more.js |
| u5_polish.py | Wording; sales tracking always on; supplier-delay insight for own deliveries; unified labels; "See who owes you" link |
| u6_i18n.py | Includes i18n.js and the i18n_fil.js dictionary |
| u7_more.py | Audit log labels |
| u8_plans.py | One Pro plan (pricing page and in-app), sign-up asks business kind |
| u9_books2.py | Bookkeeping nav group and pages (To check, Books & reports, Bank & deposits, Payroll, Month-end close); includes books_ledger.js, books_ops.js, ledger.css |
| u10_site.py | Website home tells one story (no "which one are you?" picker) |
| u11_pricelock.py | Price lock, discounts per cashier, receipt after every sale; includes pricelock.js, pricelock.css |
| u12_stockrun.py | "What runs out": real sales rate, reorder line = delivery time + critical days (default 5), inline reorder panel that drafts the PO, peso view; stockrun.js, stockrun.css |
| u13_mhome.py | The approved Mist Home on real data: tiles, What to do, order board, What runs out, cash drawer by person (calendar, tally, who counts, optional protections); mhome.js, mhome.css, mhome_port.css |
| u14_polish.py | Readability pass, one line-icon set replacing emoji icons, Month-end close and Follow-ups layout (polish.js, polish.css).  Embeds the typography engine (themes/type/ink.css, base.css) and the Current theme (t00-current.css): the Home type style on every page, one size up, with `<html data-ty="current">` |
| u15_round6.py | One standard red / yellow / green palette (status.css, generated by dev/tools/gen_status.py; run it after a build, then build again). Summary tiles on every page coloured good / bad / iffy / plain (r6.js), numbers shrink to fit, no black fills (selected = green tint), Orders and Messages redesign (r6_orders.css, r6_messages.css), friendly promised dates, −₱ for negatives, phone fixes |
| u16_round7.py | Curated demo (r7_demo.js): 7 customer orders, 7 supplier orders, 7 chats, 6 suppliers, 7 stock items, one sample per situation; nothing empty (payroll, who has the cash, deposits, team tasks/chat/activity, a route, credits, a bad order, price changes, checks in every state); seeds can no longer pile up on refresh (new demo storage keys). More tools in plain words (r7_tools.js): Check payments and Reports rebuilt (health check removed), 3 numbered steps on every tool, tabs under titles. Pictures (r7_avatar.js): upload a photo or pick an icon (kept on the device), team faces, customers blue / suppliers purple. r7.css |
| u17_round8.py | Both sides on one page (r8.js): Orders, Customers & suppliers, Money owed, Check payments, Returns, Tax books, BIR 2307s and Price list show selling and buying together (tapping a half sets the app's side). One-screen order sheet: stage tracker, the next step with its form already open, everything else under More options; short dropdowns become tap buttons. Take a photo on the spot with an 'Upload this photo?' step on every photo upload. Sample photos (r8_photos.js) + initials bubbles. Statuses name the party, no symbols. Tables centered. Removed: Month-end close from the menu, bank statement matcher, Red flags and 'How sure' cards, Price check/Rules/Reminder rules/Scan, the profile pop-up; accountant tabs behind a switch. Online store rebuilt as one page (r8b.js). r8.css |
| u18_round9.py | Order proof photos in Supabase (r9_photos.js): private bucket order-photos + table order_photos (both parties of the order and their teams can read; insert only; no update/delete), via can_see_po(); profile pictures in public bucket avatars + table profile_photos (business/member photos visible to signed-in users; contact photos private to the owner). Demo keeps photos on the device. Phone-first layer (r9_mobile.js/.css, active under 760px via html.nf-phone): grouped scrollable More sheet with every feature, full-screen chat that follows the keyboard, Home board as stage tabs + cards, What to do as three tabs, tables as cards, full-screen order sheet above the bottom bar with a one-line progress, no zoom (16px fields), 44px tap targets |
| u19_round10.py | Remove a proof photo (r10.js): RPC remove_order_photo marks order_photos.deleted_at/deleted_by_name (only the uploader's business), file deleted from storage, both sides see 'photo removed by …'. Phone: smaller type scale under 760px; cash drawer rebuilt for phones (nfDrawerPhone: who counts, per-person net, 7-column calendar with amounts, two buttons); every Home sheet (day tally, who counts, protections) scrolls as one, sticky header, swipeable day strip, 2-up tiles; What runs out compact key and rows; Stock item cards; 3-value rows; swipeable tabs; one camera + one upload button (r10b.js); r10.css, r10b.css |
| u20_round11.py | Round 11 (r11.js, r11.css): every table header and cell centered (desktop and phone cards). Cash count takes one typed total (no bill-by-bill), change fund and short alert are one line on the page; branches and drawers moved to Settings > Your business. To check colours by kind (red money at risk, yellow paperwork missing, blue double-check, gray not done yet) with a legend. Check payments grouped by what happens next, one button per check. Returns & credits: tiles, give-credit form, credits table, bad orders table (no chart), credits split by side. Delivery routes: one status circle per stop, collection chips, no Stops dropdown, planner in 3 steps, My run with every stop open plus earlier runs, past runs in full. Tax books tile type scale. BIR 2307: summary, progress, 3-step explainer, one table with one action per row. Reports folded into Home ('How the business is doing': sales columns, average line, profit/loss bars, demo loss month from a ₱42,000 truck repair; BK_DEMO_KEY v4, LG_DEMO_KEY v3); Reports menu item removed, go('analytics') opens Home. Find customers (filters by type and area, matched items, send price list, save as lead, real buyers via request_connection) + suppliers view with price lists open. Sidebar: Find customers & suppliers under Sell more; More tools never folds. Home lists and order board show every item. |
| u21_round12.py | Round 12 (r12.js, r12.css): Order # and Promised columns visually centred (sort arrows no longer offset headers; late clock hangs left of the number); initials avatars always round (chat list and thread head); stock: '+N inbound' removed from the bar cell, a low item with an order on the way shows a blue 'N on the way' pill with the arrival date in Status and 'See the order' as its action (nfInboundInfo); Money overview profit card in accounting format (red cost and expenses, grouped expense lines with a guide line, single rule for gross profit, double rule and green profit); cash outlook lists the next 5 money in/out only. Design lab: design-lab/order-flow/ shows 5 order popup concepts (Focus, Journey, Chat, Checklist, Deck) for all 6 stages, selling and buying, desktop and phone, side-by-side compare. |
| u22_round13.py | Round 13 (r13.js, r13.css): the order popup is now the Focus sheet (nffRender/nffSpec): one next step per order for both sides, 6 steps, tiles/chips, a locked button that names what is missing (nffMissing/nffNeedText), take OR attach a photo, a calm "their turn" hand-off card instead of a spinner. Every action fills and submits the app's own legacy forms (nffEngine: shipForm_, supplierDcForm_, deliveryConfirmForm_, markPaidForm_), so saving is unchanged; sub-forms open inline (nffInline); More shows photos + the legacy detail. Calmer pictures: no rings, no coloured chat bars, no purple (nfIniColor palette). Price lock & receipts box removed from Sales and no receipt pops up after each sale (staff still can't go under the owner's price list). Design lab: design-lab/r13/ (waiting x5, chats x5, new-order x3, partners x3, money x3 looks x22 pages). |
| u23_round14.py | Round 14 (r14_read.js, r14.js, r14.css): a careful order reader (nfwParse/nfwMatch: Taglish, commas, x100, number words, printed PO lines; sizes must match exactly; unsure lines are asked, never guessed; tests in scratchpad r14/readtest.js). The new-order popup is a 4-step wizard (nfwOpen; replaces openCustomerPoImport and openPasteOrderModal): Who, How, Their/Your order, Check. Methods kept: paste, type it in (with their photo for reference), Excel/CSV/text-PDF file, your order form (sell), the usual. Photo OCR and voice removed from the flow. Selling saves via record_customer_order (live) like before; buying via createDraftPOObject. Waiting on a supplier: To confirm = read receipts (Seen is logged in history when the supplier opens a sent order), Preparing = usual time with day strip. Messages list: Customers / Suppliers groups, unread first, order chip per chat (nfwConvOrder). Design lab: design-lab/r14/ (orders x3, horizon x5 palettes). |
| u24_round15.py | Round 15 (r15.js, r15.css): Customers & suppliers header as a grid so the invite button sits on the title line (phone shows "+ Invite"); Home chart (nfTrendSvg) gets "Sales" and "Profit / Loss" labels on the left (above each chart on phone). Design lab r15/: Orders theme 2 with date timeline, Money overview in 5 quiet backgrounds. |
| u25_round16.py | Round 16 (r16.js, r16.css): Orders page rebuilt as "by customer & supplier with dates" (#nfOrd, nfoRow/nfoRender; bands Needs you now / Coming up / Waiting on them (light blue) / All good; date tile per order in the picture column; plain white initials; people with no open orders + invites at the bottom; old tables behind "See every order in a table"); Customers & suppliers page removed (nav hidden, navigate('suppliers') and jumpToParty open Orders); Home board legend words removed and step counts as "To confirm – 6"; What runs out key trimmed to 4 names and "Days left" blue labels on the scale; Claude-like colours (sidebar #FAFAFA, white pages, #E5E5E5 lines). |
| u26_round17.py | Round 17 (r17.js, r17.css): shorter lists everywhere. Home Act Today shows 3, This Week 5, Fine 3 (mhLane cap; lanes no longer forced open), duplicate "Overdue money" flag skipped when a late-payment item exists; What runs out shows 4; Money "Next money in and out" 4 rows. Generic DOM cap (NF_CAPS + MutationObserver, nfCapRun) on Stock table, Profit & prices, Cash count history, Expenses (keeps day headers), To check cards (4 each) and Find customers (3), with a "Show all N …" / "Show fewer" button. Orders bands show 4 partners each (nfoCapGroups, "Show N more"; all shown when a band is picked or searching); stat boxes put count and peso total on one line (.ln; phone = one row per colour). Blue date tiles darker (#0B2A6B). Home board: no step numbers (desktop .sn removed, phone em hidden), bigger counts. Money overview profit statement restyled to match Money in and out (white, 22px title). Design lab r17: messages.html (3 ways to message with the order in view), review.html (15 parts × 3 options with copy-back). |
| u27_round18.py | Round 18 (r18.js, r18.css): smaller demo at the source (NF_DEMO_KEEP: 8 orders, 3 suppliers, 6 chats, 5 products; nf18DemoTrim/Books/Money/Tools wrap the Round 7 demo steps; demo-only caps off). Five main pages (NF18_HUBS: Home, Orders, Messages, Stock, Money) with a tab row on each page (nf18PaintHub) and sub rows for Getting paid and Books (NF18_SUB); old pages redirect (NF18_REDIRECT). Merges by moving DOM: Counter = Sales + #bkCashBody + cash drawer calendar (#mhDrawer inside .nf18-mh), Prices = Profit & prices + #pricesContent, To check + #watchdogContent, Money + #nfHomeReport; every #mhHome CSS rule also matches .nf18-mh (u27 widens style blocks). Home: 4 tiles (nf18Tiles), demo lanes 3/4/2 (nf18Lanes), no drawer/report. Board counts baseline + #2563EB; solid Customer/Supplier tags with arrows. Stock 4 tiles + warehouse select, Settings search, helper steps fold after first visit, PRO badges only in Settings, Team chat inside Messages (nf18OpenTeam). Messages: nf18MsgFor(poId) opens the chat with "why you're here", 3 ready messages EN/FIL per order situation (nf18Tpl) with Send, the order panel on the right (#nf18Op; phone card #nf18Card), done state with Back to Orders + next. Lab r18/both.html: 3 one-page customers+suppliers designs. |
| u28_round19.py | Round 19 (r19.js, r19.css + fixes in r18.js/r18.css): tab rows no longer redraw forever (nf18PaintHub compares a stored key, not innerHTML; same for the message panels and Stock tiles) so every tab click lands. Left menu = 10 lines (NF19_SIDE: Home, Orders, Messages, Stock, then a Money heading with Money overview, Counter, Expenses, Getting paid, Prices, Books); other pages light up their parent line (NF19_PARENT). Landing page on a fresh visit: the Round 7 boot hook only opens the app when sessionStorage "nifti-in-app" is set (set by any app navigate, cleared by marketing pages and logOut); nf19AfterBoot runs after bootNifti; #page links still open that page. Customers | suppliers side by side at 1100px+ on pages whose content holds two .nf-half blocks (tables inside become row cards). Restored: Follow-ups as an Orders tab, Books "What changed" tab, all Team spending tabs, Team Activity, every check state, a Stock info line; demo keeps 5 products (bkSeedDemo re-trim). Lab r19: tabs.html (3 top-tab styles), orders2.html (Orders in two columns), tools.html (own tab vs inside each order). |
| u29_round20.py | Round 20 (r20.js, r20.css): sign-in error in plain words (nf20SignInError); owner's left menu shows all 21 pages in foldable groups (nf20Menu replaces nf19Menu, Money has all 8); Who sees what panel (nf20OpenWho: per-role page switches saved to localStorage key nifti-role-pages-<biz>, custom roles in custom_roles, preview banner nf20Banner); phone Menu button in the bottom bar; tab rows drawn as a coloured band (nf20HubHtml replaces nf18HubHtml, role-filtered, colour vars --nf20-band-*); Orders in two columns (nf20OrdersRender/nf20OrdersPaint replace nfoRender/nfoPaint; keeps R17 .ln stat tiles and nfoCapGroups); both-sides pages get tinted sides and clean label/value cards (#view-app#view-app#view-app beats the id-heavy centering rules); Orders badge = Needs you now; landing page rebuilt at runtime (nf20Landing: How it works + one 'See it in action' showcase, no Free/Pro badges, #mkPick and #mkFree removed). |
| u30_round21.py | Round 21 (r21.js, r21.css): tab band is slate (--nf20-band-* vars); Orders bands list only their own orders (nf21Col replaces nf20Col) and the table view is hidden; Returns & credits rewritten (nf21ReturnsPage): credits come off the next bill automatically (issueInvoice wrapper -> nf21AutoTake), one-tap 'Take X off INV' on open bills (nf21Use/nf21Take post a credit_note payment so bills, statements and both ledgers update), 'Add a credit a supplier gave you' with photo of the slip (_manual memos; real accounts keep them in localStorage nifti-supplier-credits-<biz>, prototype); big centered 'Try the demo shop' button on login; Alerts on your phone panel (nf21OpenAlerts: Telegram 4-step guide, team folders, 10 alert switches saved in nifti-alerts-on, practice chats, Viber tab; prototype until the bot exists); build-time American spelling pass (canceled, color, center, check in visible text only). |
| u31_round22.py | Round 22 (r22.js, r22_store.js, r22_nb.js, r22.css): selling side lighter blue and buying side emerald (--nf20-c*/--nf20-s* vars, --side-ink/--side-soft); menu foot #nf22Foot pins Alerts + Who sees what; Alerts card on Home, bell row, Settings card, setup step; books and ledger load at boot so every page shows one profit (demo fix: duplicate Aug salaries removed, rent 12,000, months before Aug from NF22_PAST via nf22Month); "What's this page?" (NF22_HELP); welcome back after 4+ days; calm pass (no strikethrough, gray zeros, 6d to 6 days, long notes folded, calendar blanks, slate Today key); Online store rebuilt into 6 tabs (Post today, Make a post, My week, Get more buyers, Reply fast, My store) with canvas post pictures; notebook reader (nf22NbOpen) in Books, Stock, Team and the account menu; demo button text shorter. |
| u32_round23.py | Round 23 (r23.js, r23_store.js, r23.css): Returns & credits as two money boxes per side (big total, waiting credits, add button centered at the bottom, forms hidden until tapped, Used credits / Problems reported folds below; keeps cmBuyer/cmAmt/cmReason and sc21* ids); Telegram-only alerts (Viber alerts tab and mentions removed in r21.js/r22.js, menu label 'Telegram alerts on your phone'); Books: Profit & loss and Cash flow tabs only for accountant mode (Money overview owns monthly profit and money in/out), tabs What changed / What you own and owe / Every peso (ledger), repeat tiles removed, statements styled like Money overview (nf23-st, nf23-neg/pos), new ledger table nf23-gl (left What, right money, green in, red out, phone rows); Books mini sub-tabs hidden (Tax books, BIR 2307s have menu lines); tax book totals labeled; 'What's this page?' wrapped with its title in .nf23-th (centered); AI tools menu group (data-g=ai) under the main pages with Notebook reader, and first on the phone menu; store: 5 tabs (Post today merges Make a post via kind chips + color dots, My week = next 7 days + good days that open in place with the picture, Get more buyers = 6 accordion steps with done state, Reply fast = item + question + answer), My store link slug and Viber/Messenger buttons fixed. Note: r11 already uses nf23-big/nf23-how/nf23-hero class names, avoid them. |
| u33_round24.py | Round 24 (r24.js, r24.css): 'All good' = deep forest band (#166534, white text, check) on Orders bands, tile dot and key (key text 'All good'), Done tag outlined; 'What's this page?' soft green chip; tax books rebuilt from the bk-table into table.nf24-tb (data-nf-card=1): Date | Invoice and party | Before VAT | VAT 12% | Amount | Withheld (+ VAT-exempt when any, TIN on tap), labeled totals, phone rows; notebook reader: photo step takes many photos (camera one by one or gallery multiple, up to 12), 'Check page 1 now' or 'Save all, check later' into localStorage nifti-nb-inbox (prototype, per phone), start screen shows waiting pages, menu badge count, after Add offers the next page and opens the right page (NB24_GO). Wraps nf22NbOpen/nf22NbPaint/nf22NbDo. |
| u34_round25.py | Round 25 (r25.js, r25_nb.js, r25_ui.js, r25_fil.js, r25.css, r25_fix.css, r25_ui.css, r25_privacy.html, r25_terms.html): REAL features: Telegram alerts sheet (telegram_status/link_code/set_alerts/test/unlink RPCs; link by t.me code or QR; switches orders/money/stock/messages/team/summary + quiet at night; team list) — bot = edge function telegram-bot (webhook secret header, /start code, /stop, /today, admin setup), sending = push-dispatch v9 (Telegram with Open in Nifti button); low stock alert trigger notify_low_stock; admin Site tab card to paste the BotFather token and the Anthropic key (admin_set_secret, admin_service_status); notebook reading for signed-in businesses = edge function nb-read (Claude, json_schema output, server-side fallbacks) + nb_pages/nb_words/nb_reads, monthly quota nb_quota (free 10, pro 300, business 1500, pilot 300), lines go to downstream_sales / record_opening_balances / expenses / inventory_items; Excel export of my_data_export (now with expenses, cash counts, payroll, journal, stock moves, price list, team notes, notebook pages). UI: every bk-row list (sales day, utang, discounts, expenses waiting/vale/all, payroll, bills, cheques, cash outlook list) converted to table.nf25-t (labels per column; container query turns rows into labeled cards when narrow); Getting paid = one row per customer with status chips, tiles hidden for a single customer; Orders party balance not repeated; cash outlook per stretch; ledger gl gets a Who or where column; min 14px text pass. Words: Counter -> Sales, Counter sales -> Shop sales, 'for the BIR' -> summaries for your bookkeeper; new privacy notice and terms; All good lighter #2F855A with green check on white, PO bubbles #EFF9F3, Done pill #DCF5E5. Tagalog: NF25_FIL (~480 entries). Database: dev/sql/r25.sql (security lock-down + all of the above). Lab: design-lab/r25/ (nightday, buying, plan). |
| u35_round26.py (+ u35_site.py) | Round 26 (r26.js, r26_menu.js, r26_price.js, r26_start.js, r26_back.js, r26_pages.js + css, r26_site.css, r26_nightday.html): plain-words pass on screen text (nf26Words: Order 0855, Bill, Count all stock, Storage places, VAT you collected, Profit before expenses…), status cells in two lines (nf26Status), first table column left, buying side cool gray, Filipino switch hidden (NF26_FIL_OFF), landing night-to-day section (white time pills, rose before) and Free/Pro/Business cards on landing + Pricing; menu = labeled groups that open with counts, flat for roles with 7 pages or fewer, Bank & deposits line, Find a page search with shop words (NF26_FIND), Plans & pricing and Need help? buttons; weekly tip on Home (nf26Tip); empty-page guides (NF26_EMPTY); Plans sheet + subscribe flow (nf26OpenPlans, request_upgrade with receipt photo), locked-page cards (NF26_PRO_PAGES); Bring your shop in (nf26OpenStart: snap notebook, starter items for 4 shop kinds, send a file / done-for-you, invites) + Home card; help chat (help_send/help_thread, admin Help inbox, optional Viber number); role pages, supplier credit slips and post plan saved in the database; phone: Selling/Buying switch, 3 rows then See all, Edit/Remove after tapping a line; opening screen. SQL: dev/sql/r26.sql. Edge: telegram-bot v2 (/help in Taglish, /utang, /benta, /stock). |
| u36_round27.py | Round 27 (r27.js, r27.css): Telegram switched off (UI hidden, telegram-bot edge function is a stub; old source kept in dev/edge_functions), Settings shows 7 everyday cards then More settings, order cards = status strip with dot + order + wide button, cash drawer month + Short/Over/Matched boxes, pay step shows pay-qr.png (UnionBank InstaPay), install card on phones, Pro 15 people / Business 75, payment reminders in Free. |
| u37_round29.py | Round 29 (r29.js, r29.css): chat files are real. Photos are resized to at most 1920 px and stored with the file in private bucket chat-files ({conversation id}/{message id}/{name}); PDFs and other files keep their names; tap to open or save. The standalone founder page is founder.html (own sign-in, no demo; ?preview=1&layout=tabs|side|one for layout previews); the in-app #admin route sends the founder there. SQL: r29_chat_files migration (bucket, can_see_conversation, admin_growth). Round 30 (r30.js/css in the same module): Count the cash = 4 two-line pills (days not counted gray, days matched added), month calendar, tapped day under it (over yellow, short red, matched green with check, cash paid out itemized), today's count form inside the day. Setup service: setup_jobs table, setup_request (Pro/Business or launch period), founder.html Setups tab (download file, load items via admin_setup_items, customers via admin_setup_customers, admin_setup_done tells the shop); founder page defaults to the left menu, Shops renamed Subscriptions with plan tallies. |
| u38_round31.py | Round 31 (r31.js/css, r31_ai.js/css): summary boxes all colored (green good, yellow waiting, red problem, gray nothing yet, blue plain totals, teal money moved like owner took); Money overview "Coming up" list replaces the 90-day outlook, every line opens a popup (order lines, files, last bill photos, payroll); Owed to you green, You owe red; Messages: red unread counts, Team/Customers/Suppliers colored headers; menu: AI tools under Money (no New tag), Bank & deposits plain row, Plans & pricing + Help as plain rows with red Help count. Chat smarts: text rules spot quotation / invoice / order confirmed / price up-down / delivered / on the way / delay, link the message to the order, compare prices with the last order; files are read by edge function chat-read (same AI page allowance as the notebook reader) and kept in table chat_insights (RLS per business). SQL: dev/sql/r31.sql. Design lab: design-lab/r31 (messages list x3, team command center x3, help x3). |
| u39_round32.py | Round 32 (r32.js/css): Help is its own page (#help, page-help built at load; nf32Show switches to it directly because an older #help handler reopens the popup): chat with the Nifti team + searchable short guides. Menu group names bold/black with dividers; AI tools moved to the very bottom. Tones changed in r31.js: plain totals gray, nothing yet white, utang and spent red. founder.html has an "AI & settings" tab to paste the Anthropic key (admin_set_secret). |
| u40_round33.py | Round 33: r33_msg (Messages: Team/Customers/Suppliers tabs fixed on top, WhatsApp-style rows with photo + last message, search by name or message text, chat fills the screen on a computer and phone; replaces renderConversationList), r33_team (Team mission board To do/Doing/Done with drag, uses team_tasks.started_at; replaces renderTaskList/renderTeamPeopleStrip at runtime), r33_help (Help page = common questions with answers + Messenger-style live chat, polls help_thread every 15s), r33_remind (reminders on each customer's app: Viber/WhatsApp/Messenger/SMS/email/Nifti chat, prefs in contact_prefs, one-by-one "Send them now" queue). Edge functions: nb-read now Sonnet 5.5, chat-read Haiku 5.5, both retry with Opus 5.5 on a 400. SQL: dev/sql/r33.sql. |
| u42_round35.py + u97_black_text.py | Round 35 (r35.js/css): Sale form = best-seller chips, +/- qty, "they gave" cash chips, recent customers, Save & new sale; Expense form = "same as before" chips, most-used kinds first + More, Save & add another; Bank & deposits nav no longer marks Getting paid (data-page bank-deposits) and Checks/Selling groups start folded (one-time v35 reset); left-menu counts are soft red pills; Promised box = the promises on the customer rows (nf35Promised); AI reading off for launch (notebook reader hidden, NF31_FILES_ON=false, "notebook pages" lines removed from plans); phone Getting paid rows wrap. u97_black_text runs last and turns every gray text color (hex list + gray CSS vars) into #0B0F14, keeping placeholder hints. Messages: tabs keep their colors (Team orange, Customers blue, Suppliers green), red count = chats with unread. Lab: design-lab/r35 (menu counts x5, find customers x3). |
| u43_round36.py | Round 36 (r36.js/css, r36_viber.js/css). Menu: all sections open (one-time v36 reset); section heading counts = to-dos inside (nf36GroupTodo), shown only while folded; soft red pills everywhere incl. page tabs. Messages: no rewording of the chat list after paint (nf33 classes in NF26_SKIP/NF_NO/I18N_SKIP) + diff paint, so rows never jump. Follow-ups tiles 'Waiting for Customer's OK' / 'Said Yes', wide tiles put details on the right (nf36Wide). Find customers = clean lead cards (nf36FindHtml) with Message (Nifti/Viber/WhatsApp/copy) and Google Maps search. Team: soft delete with Undo + Job history (team_tasks.deleted_at/deleted_by_name, team_task_events written by trigger team_task_log). VIBER (r36_viber.js): Viber threads from viber_threads/viber_messages merge into the matching customer/supplier chat (party_id = conversation id) or show as Viber-only chats (virtual convs id 'vb_<thread>'); new chats stay private to the phone owner until linked (nf36vPick/nf36vLink) or hidden (edge fn viber-media op=ignore deletes rows+files); composer has Nifti/Viber switch; Viber replies queue for the phone (viber_send) or, with no live phone (iPhone), copy + open viber://chat (option A); '+ Add a Viber message' pastes one in by hand (viber_web_add); red warnings for missing photos/files and unsent replies (bubble + list banner + toast); Connect Viber sheet (nf36vSetup) by platform: Android app steps with brand battery block (Xiaomi/OPPO/vivo/Infinix/Huawei/Samsung), Android browser = APK download, iPhone/computer = option A + phones list. Demo has sample Viber chats. Daily-routine sweep fixes: menu folds really start open (saved under nifti-menu-fold-26; nf20Folded default all open), calendar refreshes right after a cash count (ccSave wrapper), default count schedule = the two people who count most often (mhSched), toasts sit above the Sale saved/Receipt bar, phone tap targets 40px (order card links, More options, + Add item), expense Note field labelled. |
| u44_round37.py | Round 37 (r37.js/css, r37_viber.js/css). Counts: small solid red (theme 2); nf37Sweep (every 700 ms) hides any count that is empty, 0, display:none, or already seen; "seen" = the count when you last opened that page (localStorage nifti-seen-37:<biz>, pages in NF37_SEEN_PAGES; Messages/Help keep unread semantics); each page shows "N things need you · Show me" (nf37Why/nf37ShowMe); Stock count = items at or under 1.5× reorder point (nf37LowNames), same on page and menu. Menu headings: title case, bigger, line above (theme 4). Order lists: band headings, counts, calendar dates black; no tick on All good. Lighter yellow on summary boxes (Stock, Sales, Getting paid, To check, Follow-ups, Cash count, Checks). To check: no "New" tag, bigger corner tag. Expenses "higher than usual" notes yellow. Getting paid rows rebuilt by nf37Owed: Late / They say they paid (capped at owed) / Promised (capped at what's left) / Not promised yet, and the Owes cell shows "= says paid + promised". Money overview: lgForecastHtml = nf37NextHtml (time span select, in/out/left-over totals, real columns with headers, Show N more). VIBER: SQL viber_auto_match (same normalized name or phone, unique) links new threads in viber_dev_ingest; outbox waits 40 min before failing; web nf37vSort sorts new chats (match → auto-link, personal → hidden with a link, business/unknown → a "New on Viber" row with guess + one tap, openable to reply); photos never shown as errors (calm "coming in from the phone… or add it here"); demo has no error examples; iPhone/no-phone bar: Paste what they sent (clipboard), Add their photo; replies open viber://chat?number=&draft=. Android app 1.1: contacts lookup sends the saved number, MediaStore watcher fills photos the moment Viber saves them (keeps looking 6 h photos / 24 h files, silent), "Save to gallery" hint once, replies retry for 30 min whenever that chat shows a notification or opens, daily "keep Nifti running" reminder on Xiaomi/OPPO/vivo/etc (Xiaomi autostart read via AppOps 10008), one-tap permissions (perms), setup sheet is a 5-step stepper that moves on by itself. Play bundle: android/release/nifti-1.1-play.aab. Phone browsers: Android gets "Get the Nifti app" on Home (NF37_PLAY_URL once listed, APK until then); iPhone's existing home-screen card gets "Show me how". Lab: design-lab/r37. |
| u45_round38.py | Round 38 (r38.js/css, r38_app.js). Counts no longer clear on visit (nf37MarkSeen is a no-op; only 0 hides) — they drop only when the thing is dealt with. Money overview: "N things to look at" 17px, select chevron moved in (padding-right 44px), coming-up table roomier and centered (WHO widest), IN/OUT 16px, and the entry popup (nf31Open) gets nf38AttachBlock: order photos (nfOpList/nfOpAdd) or "Add the new bill" for monthly expenses. New contact on phone: Customer / Supplier / Personal in one equal 3-column row. Team: tabs 48px/17px (3-col grid on phone), people row nf38People (width-based max 1/3/4/5 + "+N more" searchable sheet nf38AllPeople, late/busiest first). Phone app setup: nf37vSteps wrapper makes the open-chat reader required and step 2; nf38Disclose shows Google's prominent disclosure (what, why, what not, where) before notif/screen/perms, agreed keys in localStorage nifti-disclosed. Privacy notice has an Android section (#android); privacy.html is a static copy published by the deploy. Lab: design-lab/r38 (chat folders x5, team board x5). |
| u46_round39.py | Round 39 (r39.js/css). Messages: the three tabs are replaced by folders All chats / New on Viber / Customers / Suppliers / Team, and Personal last (gray count, no red). Computer ≥1200px: email-style folder column (232px, sidebar 620px); 901–1199px and phones: icon rail (84px / 82px) with All on top; phone list uses full width. nf33Paint is now nf39Paint + nf36vPaintExtras; nf33Tab/nf33SetTab accept the 6 folders (localStorage nifti-msg-folder, default all); opening a chat keeps you in All (or New for a new contact). Personal folder = auto-personal "new" threads + ignored threads of this user (nf36vLoad no longer filters out ignored, messages of ignored threads still never load); rows offer "It's a customer / It's a supplier" and, for auto ones, "Keep personal". The old "N personal chats kept out" link is gone (nf36vNewHtml returns ""). Photo button in the composer is icon-only at 901–1599px. Team board: soft lanes (blue #EAF1FF to do, yellow #FFF5C2 doing, green #E3F5EA done), bold black headings and subheadings, 48px white count circle with black number; job cards (nf33TCard → nf39-card) are three lines: job + delete, when (late red / due today / due date / done by), who + one button. |
| u47_round40.py | Round 40 (r40.js/css). Team people row: nf38People rewritten to update the highlight in place (no rebuild), and renderTeamPeopleStrip now only draws the small chips (the old path drew big chips then swapped them, causing the shrink-and-grow); chip transitions limited to colors. Deleting a job asks first (nf40AskDelete sheet: Keep it / Move to Trash) and calls nf36DeleteTask; the bar above the board shows "Trash · N" (nf40Trash: deleted jobs with who/when, Bring back) and "Job history". nf37Why is a no-op: no red "N things need you" banner on any page. Summary pills (bk-tile, cq-tile, sl-tile with 3 parts): on computers number and words flow as one line ("2 items running out"); last line 16.5px (15px phone), black. Orders strip unit 16px. Exception Log renamed "Problems with orders" with 16px rows. Lab design-lab/r40: all 10 pill pages minimal strip vs colored tiles with the current one marked, the recommended bigger strip with action wording, team people x3 for 25+, problem log x3. |
| u48_round41.py | Round 41 (r41.js/css). Team: task titles carry class nf26-raw so the plain-words pass never rewrites them (demo task now says "bill"); every team-card text is 14px+ so the min-font pass never resizes it; renderTaskList draws into a hidden twin and swaps only when the HTML changed (repeat clicks = no redraw). Trash rows show "Was in To do/Doing/Done" with the lane color. People: computer = .nf41-col list beside the board (search, Everyone + people sorted late first, open/late counts, done-today bar; #teamPeopleStrip hidden); phone = "Showing: X · N people" button + late-job chips, sheet nf41Sheet (also replaces nf38AllPeople). Problems with orders = nf41RenderProblems table (both sides, filters Still open/Sorted out + Returns/Damaged/Short or wrong, Open order -> openOrderDetailModal; phone = cards). Excel items: nf41ImportOpen replaces openImportInventoryModal everywhere (no plan gate): template .xlsx, any column names (Item/Product/SKU name + Price/SRP/Presyo, optional Unit/Cost/Stock/Code), preview new/update/skipped, saves via syncInventoryToSupabase; buttons "Add many items from Excel" on Stock and Prices. Chat: typed price lists (2+ lines with ₱/P or /unit) get a "New prices/Quotation" card comparing each line with the last price paid (nf41PriceLines wraps nf31Ins). Lab design-lab/r41. Notebook/photo reading needs the anthropic_api_key row in app_secrets (not set as of Nov 17). |
| u49_round42.py | Round 42 (r42.js/css). Excel import rebuilt as a wide popup (steps pick/guide/check/done, nf41ImpPaint override, nf42Sheet visual, drag-drop) reading the locked template at templates/nifti-items-template.xlsx (sheet "Items"; headers locked, number validation; deploy copies templates/). Team activity = grouped by day with black day headings, Who/Kind filter chips (NF42A, nf42ActSet), kind icon + word labels. What runs out (days mode): 'Days of stock left' once under the scale + On hand column (.sr-oh). Notebook reader step 3 replaced by 'Check every line' (nf22NbPaint wrapper): photo left (zoom), editable rows (customer/item/qty/price with datalists), amount vs written check, tones sure/chk/bad/ok/skip, Next disabled until every line is ticked or skipped (NB.lines[i].checked). Laptop widths 901-1199px: sidebar 228px, Home pipeline columns flexible, Stock table scrolls inside its box, team cards min-width 0. Review lab: design-lab/r42 (header pills title+number+colored icon, Add expense redesign, 16 recommendations awaiting approval, handwriting 100). |
| u50_round43.py (+ r43_paint.js early script, u99z_scale.py last) | Round 43. PAINT ONCE: r43_paint.js is injected as the first <script>; short timers (<=800ms) started by a click/change/redraw/observer/animation frame are run in microtasks before paint (NF43P), so pages never show half-finished text. Writes that change nothing are skipped (classList add/remove/toggle, setAttribute, className, textContent) - this ended endless pass loops (~10/s) that caused the word/size jitter. After navigate the page is nudged twice inside the same paint so passes that needed a second run get it. Fixed loops: r11 To check legend, r27/r30 Sales drawer tug-of-war and duplicate cash form. Header pills (nf43Pills, NF43_PAGES): title + number + colored icon, equal widths per tab, columns measured so no pill is alone on a row, phone = one-column rows, ₱0 hidden unless good news, Tax books empty line; old boxes hidden inline. Popup frame (slModal wrapper nf43Frame): title+X, scrolling body, pinned footer (Cancel left, main right), long chip rows become 3 + Other (nf43Seg). New Add expense (nf43ExRender). u99z_scale snaps every font size to 14/16/18/24/28/36 at build time (badges/charts skipped). Names: Prices & profit, Monthly summary, Bank & deposits title; subtitles <= 8 words. Home: pills, What to do, What runs out, Where every order is. Orders ⋯ menu, Expenses order + approval card, Getting paid 'Payments to confirm' (confirmPaymentReceived) + one-line reminders, Checks compact rows, Online store trimmed, Find customers star, phone + button. Notebook reader back on with disclaimer + 'I checked these lines' before Add. Lab: design-lab/r43 (To check x3). |
| u51_round44.py | Round 44 (r44.js/css). Menu: the active page's group opens and the item is highlighted (green + inset bar). Stock status reads "Q arriving DATE" on one line. Team: Trash/Job history bar moved under the lanes so lanes line up with the people column. What runs out: one short line per item. Messages page never scrolls (only inner lists). Gray placeholder icons hidden (people keep photos/initials). Row actions (Edit/Remove) always visible, Remove asks first. To check = table you can open (renderIssuesPage override, NF44I state, issue_decisions upsert); status is read-only and works itself out (New / Someone is on it / Fixed / OK'd as fine). New sale = one screen (qsRender override: item search + Sold most often + lines, or just a total; Cash received + Change (sukli)/Still short readout). Bank & deposits: every payment row opens a popup with confirm / bounced / deposit / match / open order. Payroll: summary strip + Your people table, Edit/Delete on drafts, Payslips/Correct it on paid runs, money-comes-from choice. Notebook reader keeps the left menu; Columns + Check merged into one Check and fix step with full-width name boxes. Follow-ups: money-first boxes (Possible sales from leads, Said yes last 30 days) and each lead shows its possible value. Clock times are shown in Asia/Manila time. Lab: design-lab/r44 (Follow-ups x3, Deliveries one screen x3, other tabbed pages). |
| u52_round45.py | Round 45 (r45.js/css). Notebook reader never traps you: leaving through the menu saves a draft and asks Save / Don't save (nf45NbLeft wraps navigate); drafts list at the top of the reader (localStorage nifti-nb-drafts); Take a photo opens an in-app camera with a page frame (nf45Cam). Every header box (nf43 pills, payroll strip, bank/sales tiles, follow-up tiles) opens 'What this is / How Nifti works it out / Where the number comes from' with the real records (NF45_INFO builders, nf45InfoOpen); section headings get an ⓘ (NF45_HELP). Bank & deposits: Match my bank statement popup (upload CSV/Excel or paste, sample, I see it in my bank app = manual match). To check rows open on click. New sale: Browse all items by group with forgiving search (Tagalog words, sizes), customer finder with owes/last bought, recent customers first. Follow-ups = one money list (nf45FuRender) with chips, optional undoable outcomes in the lead popup. Deliveries = four color lanes (nf45RouteLanes) + stop popup; tabs replaced by Plan a run / Past runs. Team header: Who sees what + Add or manage people, Trash + Job history under them (nf36TeamBar override). Monthly summary: month buttons + month at a glance. Bring in old records hub (nf45Old): animated guide, Excel/CSV with column matching, typing grid; all go to Check and fix; Home hint + AI tools menu entry. Demo fixes: future payment date, hardware bad stock, one Bayview name, stock value counts items without a supplier bill. DB: nb_quota Pro 100 / Business 400 / Free 10 + 300 in first 30 days. |
| u53_round46.py | Round 46 (r46.js/css). Notebook: delete saved photos (list under the waiting box, Delete on the check screen, Remove on unsaved photos; real accounts delete from nb_pages or mark skipped). Every input[list] uses a Nifti-styled suggestion list (#nf46Sug) instead of the browser's; all selects themed. Follow-ups rows: fixed grid, equal main buttons, Edit/Open/Later as their own button, no ⋯ menu; bigger box text. Deliveries = day view (today, tomorrow, past folded; nf46RouteDay) with stop popups. Team: + Add a task under each lane (nf46TaskAdd). Bring in or save your list opens a popup (nf46ListPop); hidden pages get a Back button (nf46BackBar). Ledger balance rows left-aligned. Orders New order buttons solid. Prices & profit food card hidden. Lab: design-lab/r46. |
| u54_round47.py | Round 47 (r47.js/css). Names: Orders is "Delivery orders", Sales is "Walk-in sales" (NF43_NAV/TITLE/SUB, PAGE_DISPLAY_NAMES, NF26_FIND, r20 Orders header). Orders boxes: split count | money (nf47Split in r43.js, renderer supports q.m/q.ml). Prices & profit: columns found by heading and marked (nf47-cost/sell/mgc/sold/pl), Profit each column, colored Margin chip, Qty sold, green/red Profit / loss, green Edit prices, no input boxes until Edit. Monthly summary: month table + 'what you kept' line (nf47MonthViews, called from r45 nf45LedgerMonths); What changed is now 'Worth a look' (sales line dropped, short rows), tab 'At a glance'. Stock: one + Add items popup (photo reader first, type one, Excel, ready list, save list CSV); old buttons get .nf47-gone. Store: one-screen hero (link + share buttons + week stats + week strip) via nf22Top override, tabs hidden, Plan my week / Store settings swap the body in place with a back button. Deliveries: Edit stops / Plan a run edit in place (nf47RunEditor replaces the run card; editRoute = nf47EditRun). Way back: any page reached from inside another page (or a hidden page) shows a sticky 'Back to X' bar that restores scroll (NF47J, nested navigations keep the first page). Notebook reader opens as a panel over the current page with 'Back to X'. Pages you use (Settings): books_settings.menu {mode grow|all, on, off}; grow = new accounts (created_at >= 2026-11-19) start with Home, Delivery orders, Messages, Stock; steps (NF47_STEPS) unlock pages (NF47_PAGES), opening a page unlocks it, Getting started block in the menu + guide popup; demo can preview it from Settings. Hiding Walk-in sales asks how the business sells first; a usage hint shows on the page after 30 days with no walk-in sales. Team people list lines up with the lanes. Getting paid 'You paid' status on two lines. Demo chat says 'order 0852'. |
| u55_round48.py | Round 48 (r48.js/css). Store tools row (nf22Top wrapper): Say it (voice to post: SpeechRecognition fil-PH/en-PH, nf48Parse → kind/item/price/unit/extra, optional 'also change the selling price in Stock'), Monday price list picture (1080x1350 canvas, 12 rows a page, ▲/▼/NEW vs last week's snapshot 'pl-last', QR to the store, Taglish/English; Home card Mon/Tue until sent), Photo cleanup (auto-levels + white background flood fill + yellow price tag; 720px copies in localStorage 'item-photos'), Replies to 'how much?' (templates tl/en, test box, Messenger instant reply steps; auto-reply only when NIFTI_FB.appId is set), Payments & delivery fees (store.checkout: COD/GCash/Maya/bank, QR, fee per barangay, free over, other areas ask/flat). Post to Facebook: connected Page + NIFTI_FB.ready → edge function fb-page action post; else phone share sheet / desktop download + 3-step guide; 'Did it post?' counts the post. Send to Viber group (share sheet or download + viber://forward). Poster role: ROLE_PERMISSIONS.Poster = dashboard, store, messages; body.nf48-poster hides money on Home and shows 'Your job: post for…'. Orders from the store: nf48OrderBox in the order popup reads '[Pay: X · ref N] [Delivery: Area ₱fee]' from notes (v1) — add the fee line, record the GCash/Maya payment; issueInvoice adds the Delivery fee line. store.js: barangay picker + payment choice + reference + totals; uses get_store_checkout / submit_store_order_v2 when the migration is applied (supabase_migrations/2026-11-18-store-checkout-and-facebook.sql), else note prefix. Server files not deployed yet: supabase_functions/fb-page, fb-webhook (secrets FB_APP_ID, FB_APP_SECRET, FB_VERIFY_TOKEN, STORE_BASE); founder.html card lists the Meta steps. No page jumps: a page opened from inside another page shows as a side panel over it (NF48K; .nf48-under / .nf48-peek; bar 'Back to X' · Open full page · ✕; Esc and the dim close; scroll restored). Cash drawer Edit history = popup (nf48EditHistory: cash count edits + audit log in plain words) instead of a jump to Settings. copyText falls back to a 'Copy this' popup when the clipboard is blocked. Questions: window.prompt/confirm/alert are replaced by Nifti popups (NF48D): the first call opens the popup and stops the action (prompt throws a marked error that is swallowed, confirm returns false), the answer is stored and the same button is clicked again so the caller gets it synchronously; chained questions work; 'Type one: a, b, c' prompts show choice chips; '(₱)' prompts get a number keyboard; destructive confirms get a red 'Yes, do it'. Falls back to the browser box with no button behind the question, for typing in a field, and under automation (navigator.webdriver) unless window.NF48D_FORCE = true (tests: ask48.js). Side panel keeps itself when its page re-navigates to itself (chat opening). Messages with the order pane or in a side panel: folders become the icon rail, reply cards swipe, order chips and the Nifti/Viber bar no longer squeezed; opening a chat lands on the newest message. Phone: Follow-ups main button gets its own row. Layers: side panel z 1140 (dim 1130) so every popup (share-modal-backdrop 1200, nfw 1150, notebook 4100, nf20/nf22 overlays) opens above it; old id-styled modals (*Modal, order popup incl. html.nf-phone rule, #mhSheet) lift to 1160 while body.nf48-peeking; toasts (#appToastStack) at 1250. Tests: pz48.js (popups over panels), ask48.js (question popups). |
| u56_round49.py | Round 49 (r49.js/css). Online store = one home (NF49S.view 'home'): hero (status, link, Copy, share, QR, stats) + 'What do you want to do?' cards (Post something today with 'Or just say it', This week's price list, Product photos, Answer buyers automatically) + 'Get your store ready' checklist + This week strip. nf49Open(v): post/week/buyers/details/make switch NF22S.tab and show a bar '‹ Your store' + title; list/photo/fb/pay open the tool INSIDE the page (nf45Pop redirect while NF49S.next, slClose of an inline tool goes home). Post view has numbered steps (nf49PostSteps). Facebook without a Meta app: nf48PostFacebook → nf49FbPost (phone: share sheet, first-time tip; computer: picture on clipboard via ClipboardItem or download, popup nf49FbDesk with Page/profile choice and Copy the words); nf49FbSetup = guided Business Suite automations (Shop now button, comment keywords + message, Instant reply + 4 FAQs) with Done ticks in localStorage 'fb-setup'. Store photos: nf48PhotoUse also uploads the clean photo to Storage 'store-photos/<biz id>/<slug>.jpg' + rpc set_store_photo (Owner/GM/Poster); nf48LoadPhotos pulls the team's photos; buyer store.js shows them (get_store.photos). nf48SaveStoreKey reports false if the server drops the key. Header pills: 18/31px (Delivery orders split 19/31), titles wrap to 2 lines; nf43Fit rewritten to count two-line titles. Payroll/Follow-ups/Monthly/Deliveries/Credits/2307 tiles enlarged; phone Payroll tiles one per row; Deliveries stop status under the name on phones; Checks tables fit their column. Did-it-post bar is #nf48Posted. DB (applied 2026-11-19, files in supabase_migrations/2026-11-19-*): set_store keeps checkout/replies/hours (cleaned by nifti_clean_checkout/nifti_clean_replies), get_store returns checkout (nifti_public_checkout), hours, photos; get_store_checkout; submit_store_order_v2 (server fee, free-over, only enabled pay methods, fee line on the order); store-photos bucket + policies + set_store_photo + keep_store_photos trigger; FK indexes, duplicate team_tasks policies and conversations unique removed, initplan policies, viber_* search_path. Meta app path removed (supabase_functions/fb-* deleted). Tests: st49.js, fb49.js, r48t updated. |
| u57_round50.py | Round 50 (r50.js/css, r50_site.html/css/js). No (i) icon on any header pill or tile (r45 ::after icons set to none; tapping a pill still explains it). Store back fix: nf22Paint re-renders the store home when the body no longer holds .nf49-hm (dataset.k49 cache was skipping it after an inline tool). Notebook reader, Excel or typing and Plans & pricing are real app pages: #page-notebook / #page-oldrecords / #page-plans (NF50P). nf50Show switches pages without the base navigate (like nf32Show for Help), nf50Dock moves the old overlay (#nf22Nb, #nf26Plans) into the page with class nf50-docked; nf45Pop('nf45Old') draws into #page-oldrecords as .nf50-tool. Closing (Save and close, Close, Done) calls nf50Leave → back to NF50.from[page]. navigate('notebook'|'oldrecords'|'plans') → nf50Go; menu buttons rewired by nf50Wire (NF45_AFTER). Sticky bottom buttons; on phones .main uses overflow-x:clip while these pages are open. Landing (#view-index) and pricing (#view-pricing) replaced by r50_site.html (.nf50lp): dark hero with animated phone, works-with marquee, before/after, 9-tab feature tour (auto-rotates, stops on tap), AI section, no-app-for-customers, numbers band, a day with Nifti, trust, prices rendered from NF26_PLANS (monthly/yearly), FAQ, final CTA. nf50Start(plan) → signup tab + localStorage nifti-want-plan. No testimonials or user counts on purpose. Headline periods use <i class=lp-pd> to pull the font's wide period in. Tests: pg50.js, lp50.js, backall50.js, crawl50.js, sweep50.js. |
| u58_round51.py | Round 51. The founder chose the ORIGINAL landing and pricing pages (as of Round 49): keep their fonts, colours, sizes, spacing, layout and the dark-navy before/after day section. Rounds 50-51 tried a dark redesign and three light versions (archived at design-lab/r51); all rejected. This module only edits the product pictures and the lines beside them so they match the demo shop: Dela Cruz Hardware is the visitor's own shop; customers Riverside Builders, Bayview Construction, Corazon Welding, Cavite Steel Works, JV Hardware; suppliers Metro Steel, Cebu Aggregates; team Ana Reyes, Mark Santos; demo items and prices (cement ₱228, rebar 12mm ₱65, wire 12ga ₱850). Deliveries phone = today's run (Mark Santos, L300, Done / Can't); store phone = Dela Cruz Hardware store with GCash/Maya/COD and fee by barangay; reminders by Viber, SMS, Messenger, WhatsApp or email. Routes, staff overpay and supplier report card badges say BUSINESS. Pricing page compare table now matches the plan cards (routes, staff spending, report card, price checks, credit limits = Business; payment reminders in Free). Every replace is checked (build stops if a string is missing). |
| u59_round52.py | Round 52. Landing WOW pieces added to the ORIGINAL landing, in its own look (all selectors .mk- or #view-index): (1) "Try it right now" (#mkTry, r52_try.html): visitor types an order in Taglish/English, mk52Parse matches the demo items (MK52_ITEMS, same prices as the demo) and shows an order card with a counting total and "Sent to Bayview for their OK"; beside it the real app plays on a phone (loop52_*.jpg, five demo screens, embedded base64, crossfade every 2.8s). (2) Notebook before/after slider (#mkNotebook, r52_nb.html): each layer has two halves (paper: notebook rows + messy notes; app: summary + checked rows), range input drives clip-path, moves itself once on first view. (3) Time-back calculator (#mkCalc, r52_calc.html), assumptions printed under it. (4) Phone Start free / Try the demo bar (#mkSticky) shown after the hero until the last CTA. (5) Hero and final CTAs get class mk-big (18.5px, 56px tall); Start free opens Create account (mk52Start). Hero notifications pop in and float. FONT FIX: u99z_scale's six-size snap had shrunk the marketing pages (hero headline 50→36px); u99z now skips marketing selectors (MKT regex) and restores the Round 42 type variables for .marketing-view and #view-login. Checked with diff51.js: 0 differences vs the Nov 17 landing, pricing, login, privacy and terms at 1440 and 390. Tests: wow52.js, nb390.js, diff51.js. |
| u60_round53.py | Round 53 (r53_guide.js/css). 1-min tour button beside "What's this page?" (.nf22-help) on 12 pages; where that chip is hidden it sits in the Viber line (Messages) or a right-aligned row. Fresh = solid green with a 3x ring; after viewing = white "Replay tour". Tour modal: fixed card/stage/text heights so Back/Next never move; manual steps only; "Hide guide buttons" (localStorage nifti-guides-off), Settings has "Show guides". Messages: one-line Android-only Viber notice. Order reader (r14_read.js): Taglish filler words ignored (NFW_FILL), tsaka/pati split, food synonyms (bigas=rice). Review screen (r14.js): "Change item" on matched lines (why=chg, nearby choices + search). Landing #mkTry is now a still picture (no typing box). |
| u61_round54.py | Round 54 (r55_coach.js, r55.css). Header buttons: .page-head buttons grouped right (first child margin-right:auto); on computers nf55Heads moves them (incl. .bk-head-act) onto the toolbar row below (.nf55-bar/.nf55-acts) when that row has room, re-pinned to the top if the page reorders panels. Tour button falls back to the visible page heading (Delivery orders). Setup coach: 10 steps (items, customer, supplier, first order, who owes you, walk-in sale, expense, staff, store, alerts) with minutes, why, "Show me how" (goes to the page, opens the tool, spotlights the exact button found by its text, one-line tip), "I did it", "Later", auto-detect from inventoryData/buyersData/suppliersData, celebration per step, dock beside the sidebar (phone: above the bottom bar), minimize, hide (Settings "Show coach"), hides itself while any popup is open. Old #getStartedCard hidden while the coach is on. State in localStorage nifti-coach:<business>. |
| u98_demo_dates.py | The demo's hand-typed dates go through nfDD()/nfDS() so the demo's today is the real today; demo storage resets each new day. |
| u99_dates.py | Replaces every `.toISOString().slice(0,10)` with `.niftiDay()` (local-time day). Fixes off-by-one dates in UTC+8. |

**JS modules:**

| File | Prefix | What it does |
|---|---|---|
| `one.js` | — | One-business lens infrastructure, merged messages, one Home (`renderOneHome`) |
| `books_core.js` | — | Categories, state `BK`, demo seed, loaders, stock helpers (`stockLabel`, `stockOut`, `stockIn`), cash-count expected math, P&L, flags |
| `books_pages.js` | `qs*` / `ex*` / `cc*` | Sales (quick sale), Expenses, Cash count, Profit & prices, Money overview, stock check sheets |
| `books_more.js` | — | Offline queue (`bkQueue*`, `bkFlushQueue`), receipts, menu items with recipes, cash in/out, vale summary |
| `books_ledger.js` | `lg*` | Ledger engine and Books & reports page: demo posting rules mirror the server's; reports, drill-through, manual journal, exports, cash forecast |
| `books_ops.js` | — | Branches, expense approvals, To check (`issueRules`), Month-end close (`cls*`), Payroll (`pr*`), ledger-backed `bkPnl` override, bank money-out matching |
| `i18n.js` | — | DOM translator plus MutationObserver. The dictionary `I18N_FIL` is in `i18n_fil.js` (≈2,600 entries). Translation batches are in `dev/i18n/b01..b16.json`. |

**Tests** (Playwright scripts, in `dev/tests/`; they need `npm install` for `@supabase/supabase-js` and `qrcode-generator`, and use the system Chromium):

| Script | Covers |
|---|---|
| smoke.js | Every page, no errors |
| day1test.js | 102 checks |
| more.js | Books extras |
| ledger.js | Reports, issues, payroll, close, branches, bank |
| filcheck.js | Filipino coverage |
| crawl.js | Clicks every button |
| pricing.js | Pricing page and sign-up |

---

## 4. Database (Supabase) — everything that exists

Full live dumps are committed in **`dev/sql/live/`**:
- `functions.sql`: all 257 functions, full source
- `tables.txt`: every table and column
- `policies.txt`: row-level security
- `triggers.txt`
- `cron.txt`

Migration files are in **`supabase_migrations/`**:
- `2026-10-29-one-business-and-books.sql`
- `2026-10-29-owner-alerts-books-summary-menu.sql`
- `2026-10-29-ledger-close-payroll.sql`
- `2026-11-03-price-lock-discounts-receipts.sql` (price lock, approvals, discounts on the morning message; applied live 3 Nov 2026, test: `dev/sql/test_pricelock.sql`)

The original schema is in `supabase_schema.sql` and `supabase_schema_part2.sql`.

**Key tables:**

- **Core:**
  - `businesses`: `type='both'`; `books_settings` jsonb holds cash_alert, change_fund, approve_over, dual_approval, branches[], receipt_over, ledger_synced_at
  - `team_members`: roles text[] including Owner, General Manager, Finance, Purchasing Agent, Warehouse Manager, Cashier, Driver
  - `purchase_orders`: one row per order, shared by buyer and seller; invoice jsonb with payments[]; deposit_payments; cod_payment
  - `conversations`, `inventory_items` (unit_cost, sell_price, meta.last_move), `notification_outbox`, `push_subscriptions`, `audit_log`, `bank_matches`, `cash_deposits`
- **Books:**
  - `downstream_sales`: counter sales; branch; voided_at
  - `expenses`: status submitted/approved/needs_correction; branch; receipts in the storage bucket `receipts/{business_id}/...`
  - `cash_counts`: blind for staff
  - `stock_moves`: written only by the inventory trigger
  - `menu_items`: recipes
- **Ledger:**
  - `ledger_accounts`: chart of accounts; template from `ledger_template()`
  - `journal_entries`, `journal_lines`: immutable; changes are reversals
  - `accounting_periods`: closed months
  - `issue_decisions`, `payroll_runs`, `payroll_lines`, `books_summary_log`

**Who can see what.** "Books viewers" are Owner, General Manager and Finance (`nifti_books_viewer(biz)`).
- Only viewers see the ledger, payroll, cash-count differences, issue decisions and money notifications.
- Staff record sales, expenses and counts but never see totals.

**Key server functions:**

| Function | What it does |
|---|---|
| `ledger_expected(biz)` | All posting rules: sales, utang payments, expenses, invoices, COGS, payments, supplier bills, stock losses, cash counts, deposits, payroll |
| `ledger_sync_business(biz)` | Idempotent sync: posts new entries, reverses and reposts changed ones, reverses removed ones. Changes to a closed month post to the next open month. |
| `ledger_sync()` | Version callable by viewers |
| `ledger_sync_all()` | Nightly cron |
| `post_manual_journal`, `reverse_journal` | Typed-in entries and their reversal |
| `lock_period`, `reopen_period` | Month close; reopening is Owner/GM only, with a reason |
| `nifti_guard_open_month` trigger | Blocks changes in closed months |
| `review_expense(id, ok, note)` | Approve or send back |
| `expenses_stamp` trigger | Approval threshold and audit |
| `save_cash_count`, `reopen_cash_count`, `review_cash_count`, `my_cash_count_days` | Cash count |
| `nifti_notify(...)` | Writes `notification_outbox`; push-dispatch edge function delivers it. Supports only_member and exclude_member. |
| `nifti_notify_books` | Sends to Owner/GM/Finance only |
| `send_books_summaries()` | 7:05am owner message about yesterday |
| `send_daily_summaries`, `send_weekly_recaps` | Weekly recap goes to viewers only |
| `my_weekly_recap` | Strips books data for staff |
| Plans: `plan_features`, `my_plan`, `request_upgrade`, `admin_set_plan` | Plan ids: free, pro (legacy supplier_pro/buyer_pro map to pro), business |

**Edge functions** (source in `dev/edge_functions/*.index.ts`):

| Function | Notes |
|---|---|
| `push-dispatch` | verify_jwt off; secured by a dispatch secret. Sends web push and email (Resend or Gmail SMTP from app_secrets). Strict only_member. One email per alert. |
| `push-subscribe` | — |
| `auth-email` | — |
| `backup-export` | — |
| `growth-api` | — |
| `po-read` | Old; source could not be extracted; not used |

**Cron (UTC):**

| Job | When |
|---|---|
| nifti-ledger-sync | 22:40 |
| nifti-books-summary | 23:05 |
| nifti-daily-summary | 23:00 |
| cheque reminders | 22:40 |
| payment reminders | 01:00 |
| quote nudges | 01:05 |
| reorder nudges | 01:30 |
| growth nudges | 02:00 |
| price changes | 16:05 |
| price reminders | 23:10 |
| push retry | every 2 minutes |
| weekly backup | Saturday 18:00 |
| weekly recap | Monday 00:12 |

**Secrets** live in the `app_secrets` table (vapid keys, dispatch_secret, resend/smtp, app_url, billing_instructions). Never print them.

**Live data:** as of 29 Oct there were no real customer orders in the database (pre-launch).

---

## 5. What was built in this thread (chronological, all deployed)

1. **Earlier work:**
   - marketing site rebuild; Free/Pro/Business pricing with extras
   - admin console and growth desk
   - cheques, routes, price changes
   - customer PO import, leads and follow-ups, collections
   - online store, BIR 2307
   - data download and account delete
   - deploy fix (a stuck deploy was blocking all others)
2. **Day one:**
   - opening balances (what customers already owe)
   - guided first order
   - scan to pay (GCash/Maya QR)
   - weekly "what Nifti did for you" recap
   - Google sign-in
3. **One dashboard:** buyer/supplier merged into one business. Unified sidebar, one Home, one message list, one Pro plan; sign-up asks business kind.
4. **Bookkeeping v1:**
   - owner home with 5 red flags (cash, stock, prices below cost, unusual expenses, overdue money)
   - counter sales (cash/GCash/utang, change/sukli) that take stock out
   - expenses with receipt photo and OCR amount reading
   - blind daily cash count with owner-only alerts
   - stock trail (who and why)
   - profit and prices
   - receipts (print / send by Viber)
   - menu items with recipes (ingredients come out of stock)
   - cash in/out (Owner put in cash, Owner took money, Cash to bank)
   - staff vale totals
   - offline saving of sales and expenses
5. **English/Filipino switch** for the whole dashboard.
6. **Security:** money alerts, weekly recap and the morning books message go only to Owner/GM/Finance. Staff can't read money notifications.
7. **Handover document** (the founder's .docx "Bookkeeping, Financial Controls & Business Intelligence") implemented as Phases 1–3. The detailed status is in `BOOKKEEPING_HANDOVER.md` in the repo.
   - **Real double-entry ledger** posted from existing records. Reports: Summary ("what changed" insight cards plus a data-confidence panel), P&L, Balance sheet, Cash flow, Trial balance, Ledger with drill-through, Journal, Accounts. CSV exports. 7/30/60/90-day cash outlook.
   - **To check:** explainable issue cards (what / why / evidence / next step) with Assign, Waiting, Fixed and "It's fine", plus history.
   - **Controls:** expense approvals (default ₱2,000, optional two-person approval); month-end close checklist and server-enforced lock.
   - **Payroll:** per day or month, vale and contributions deducted, payslips.
   - **Branches:** own drawer and stock location each; "This phone is at…" picker.
   - **Offline cash count.**
   - **Bank statements:** matching now covers money out too.
   - **Website home:** one story.
   - **Date bug:** dates were a day early in Philippine time; fixed app-wide.

**Deferred on purpose:**
- live bank/GCash connections
- BIR filing
- AI automation
- FIFO/weighted-average costing and landed cost
- budgets vs actual
- full three-way matching
- PDF exports (print only)

---

## 6. Open questions and next steps

1. **Pricing.** The founder's document says Free / ₱999 / ₱1,999 / ₱2,999. The app shows Free / Pro ₱990 / Business ₱2,990.
   - Claude recommended Starter ₱299 / Pro ₱999 / Plus ₱1,999 / Advanced ₱2,999.
   - **Not changed yet. Ask the founder.**
2. **Other revenue ideas given** (founder hasn't decided):
   - per-branch add-on (~₱490/month)
   - payroll add-on (~₱50/employee/month)
   - accountant partner plan (pay per client)
   - done-for-you setup and catch-up (setup at ₱3,500 already exists)
   - later: lender referral fees and payment-gateway fees
3. **Anti-theft (last question asked).** Current protection is detection after the fact, not prevention:
   - discounts and below-cost sales are flagged by cashier name
   - blind cash count with owner-only alerts
   - stock counts expose sales that were never recorded
   - only the owner can void a sale
   - expense approvals
   - stock changes record who and why

   **Built 3 Nov 2026** (`u11_pricelock.py`, `pricelock.js`, migration `2026-11-03-price-lock-discounts-receipts.sql`):
   1. Price lock (default on, staff may give up to 5% off; owner changes it on Sales → Price lock & receipts). Below that, staff tap "Ask the owner"; the owner gets a push and a popup (polls `price_approvals` every 20s while the app is open) to OK or say no. Enforced on the server in `downstream_sales_stamp`; one OK covers one sale, 12 hours. No list price → can't go under cost. "Just the total" is hidden for staff while the lock is on. Staff can't change the lock settings or lower prices (`guard_price_lock_settings`, `guard_price_lock_items`).
   2. Discounts per cashier on the 7:05am message (`books_discounts_for`, top 3) and on the Sales page for owners. Each sale line now stores `listPrice`.
   3. Receipt opens after every sale (setting `receipt_auto`), showing the regular price and the discount given.
4. **Untested:** the real-account (logged-in) browser path for the new books pages. It is tested at the database level only, because the test environment couldn't reach Supabase. Do one real sale, expense, cash count and payroll on a real account.

---

## 7. How to verify things quickly

- **Live site:** https://siggiebahamas.github.io/Nifti/ → "Try a Demo" for sample data.
- **Click test:** see the "10-minute test" at the bottom of `BOOKKEEPING_HANDOVER.md`.
- **Database tests (rollback-only):** `dev/sql/test_part4.sql`, `test_part3.sql`, `test_books.sql`. Run them with the Supabase SQL editor or the MCP `execute_sql`. Each ends by raising `ROLLBACK` with a log, so nothing is kept.

## Viber bridge (Round 36)
- **Android app**: `android/` (Java, no libraries, minSdk 26, target 36). ViberListener reads Viber notifications; ScreenReader (accessibility, Viber only) catches messages in the chat that's open; Relay keeps a file queue (no signal = nothing lost), finds photos in Viber's folder (MediaFinder, never camera photos), uploads via edge fn `viber-media` (op=upload), polls the outbox every 20 s and replies through Viber's own notification reply button (or types into the open chat), and raises phone warnings (Notify) for anything missing or unsent. ShareActivity: Viber > Share > Nifti fills a missing photo/file. SendNowActivity: "Send now" on a failed-reply warning.
- **Auth**: the phone never holds the login. The web page (inside the app, `window.NiftiAndroid`) calls `viber_device_register` and hands the app a random device key; only its sha256 is stored (viber_devices.secret_hash, not selectable). The app calls only `viber_dev_*` RPCs with the publishable key + device key. Disconnect = `viber_device_revoke`.
- **DB**: dev/sql/r36_viber.sql (migration r36_viber_bridge): viber_devices, viber_threads, viber_messages (RLS: business only; 'new' threads only for their owner), bucket viber-media (viber-media/<business>/<thread>/...), functions viber_* (web) and viber_dev_* (phone). No direct writes from clients.
- **Build the APK**: `cd android && ANDROID_HOME=/opt/android-sdk NIFTI_KEYSTORE=<path to nifti-release.jks> NIFTI_KEYSTORE_PASS=<password> gradle assembleRelease`, then copy `app/build/outputs/apk/release/app-release.apk` to `app/nifti.apk` and bump `app/version.json` + versionCode in android/app/build.gradle. The signing key is NOT in the repo in plain form: `android/signing/nifti-release.jks.enc` (AES-256, openssl pbkdf2 200k iterations) and the founder keeps the unlock phrase and keystore password. Same key every time or phones can't update. Cert SHA-256: 55842c236e545a80bc29a5dffe0746b23d4bbb8163e87ac32d9e94ada2455e88.
- **Play Store later**: the accessibility part (open chats) may be refused by Play review; ship it in the direct download, and remove ScreenReader from the Play build if asked.



## Android app 1.2 and Play Store (Round 38)
- versionCode 3 / 1.2. Open chats: ScreenReader catches up the last 40 visible rows whenever a chat opens or is scrolled (catchup=true, stable keys from Viber's own date line + bubble time via Parse.when); server viber_dev_ingest dedupes catch-up rows (same dir + same text within 12 h, media within 15 min) and doesn't raise unread for them.
- Native alerts without Firebase: Relay.alerts() polls app_dev_alerts (notification_outbox for that device's business/member, respects only_member/exclude_member) every 20 s while the listener runs; first run starts from now. Channel "Orders, payments and messages"; tap opens that Nifti page.
- WebView: offline page (assets/offline.html, retries when back online), window.print → PrintManager, navigator.share → Android share, blob/data downloads → Bridge.saveFile into Downloads, http downloads via DownloadManager, camera offered in file pickers (MediaStore insert, no CAMERA permission), intent:/viber: links, Supabase storage files open outside. Splash on Android 12+. isAccessibilityTool=false.
- Files: app/nifti.apk (direct download), app/index.html (install page with QR, Android/iPhone/computer), android/release/nifti-1.2-play.aab, android/store/ (listing.md, data-safety.md, permissions-declarations.md, release-notes.md, PLAY_LAUNCH_GUIDE.md, icon, feature graphic, 6 screenshots).
- When Play approves: set NF37_PLAY_URL in dev/src/r37_viber.js to the Play link and rebuild.


---

## 8. LATEST STATE (Rounds 51–55, 17–24 Nov 2026) — read this first

### 8.1 Founder rules added in these rounds
- Marketing pages stay LIGHT (no dark hero). The original landing (as of Round 49) is the approved one: keep its fonts, colors, sizes, spacing, and the dark-navy before/after day section. Rounds 50–51 redesigns were rejected (archived in design-lab/r51).
- No fake testimonials, user counts or customer logos. A real "Trusted by" strip only once pilot shops agree.
- Don't put the founder's real name on public pages (demo uses "Rico").
- Never ask for or accept an API key in chat. Never print app_secrets values.
- Never touch the other Supabase project "Permit Pal" (zeaiwvgktakbwnqpchbo).
- Viber: talk about the ANDROID app only. Do not mention iPhone/computer Viber sync (not built; don't overpromise).
- Order reader = a careful helper, not magic AI. User always checks; editing must be easy.
- Buttons must never sit alone in an "island" or leave white gaps; group them.

### 8.2 What changed (all deployed to https://siggiebahamas.github.io/Nifti/)
- u58_round51: original landing + pricing restored; product pictures match the demo shop.
- u99z_scale fix: the six-size font snap no longer touches marketing pages (MKT skip + restored type variables). Verified 0 style diffs vs the Nov 17 landing at 1440 and 390.
- u59_round52: landing extras — bigger CTAs (18.5px, 56px tall), hero alerts pop in, notebook before/after slider (#mkNotebook), time-back calculator (#mkCalc), phone sticky Start free/Try the demo bar, real-app phone loop (loop52_*.jpg). The "Try it" section (#mkTry) is now a STILL picture (Viber message → order → "You check it, then tap Send"), no typing box.
- See it in action panels zoomed 1.24x on computer; store picture chips cleaned ("Barangay fee", "GCash · Maya · COD").
- How it works step tags: dark green on light green (no more brown on yellow).
- u60_round53 (r53_guide.js/css): "1-min tour" button beside "What's this page?" on 12 pages (falls back to the page title, or the Viber line on Messages). Fresh = solid green + 3 pulses; after viewing = white "Replay tour". Tour modal: fixed size so Back/Next never move, manual steps only, "Hide guide buttons" (Settings → "Show guides" brings back). Messages: one-line Android-only Viber notice.
- Order reader (r14_read.js / r14.js): ignores Taglish filler (NFW_FILL: gusto, ko, niyo, yung, variant…), splits on tsaka/pati/at+number, food synonyms (bigas=rice etc.). Review screen: "Change item" on matched lines → 4 nearby choices + search; −/+ quantity 48px wide; type qty/price; remove line.
- u61_round54 (r55_coach.js, r55.css):
  - Header buttons grouped right; on computers they move onto the toolbar row below (month picker/date chips) when it has room (.nf55-bar/.nf55-acts), re-pinned to top if a page reorders panels. Fixed Stock, Prices & profit, Walk-in sales, Expenses.
  - SETUP COACH: 10 steps (items, first customer, first supplier, first order, who owes you, walk-in sale, expense, staff*, online store*, phone alerts*; *optional). Each: minutes, one-line why, "Show me how" (opens page/tool, dims screen, pulsing ring on the exact button found by its text, one-line tip), "I did it", "Later". Auto-done from inventoryData/buyersData/suppliersData. Celebration per step. Hides while any popup is open. Minimize / hide (Settings → "Show coach"). Old "Get set up" card hidden while coach is on. State: localStorage nifti-coach:<business>.
  - Round 55: coach is a SOLID GREEN card at the BOTTOM RIGHT (phone: above the bottom bar, bottom 140px), yellow progress ring, glow pulses 3x.
- Build: `cd dev/src && python3 apply.py <module list>` (list in section 3, now ending: … u58_round51 u59_round52 u60_round53 u61_round54 u62_cro u63_growth u65_ops u67_workflow u68_product_ui u69_dashboard_ux u70_product u71_product u72_site u73_app u97_black_text u98_demo_dates u99_dates u99z_scale — the exact list is in .github/workflows/deploy-pages.yml). Output = Nifti_Sept17.html, which GitHub Pages serves.
- Tests used (Playwright, in the old session scratchpad, not in repo): t26, err, smoke, flow, r48t, pg50, r47t, flick, diff51. Known expected results: flow ends "STUCK at paid on Print the receipt" (normal); smoke logs one 404 console line (pre-existing); flick 390 sometimes flags one page (timing).

### 8.3 Answers the founder asked for at the end (not yet acted on)
**Beta plan tier (founder wants: everyone free on the max Business plan):**
- Already effectively true: app_secrets flag `pilot_all_free` is ON (`select public.nifti_pilot_free()` returns true). While on, `has_feature()` gives every business every feature, whatever its plan. Only 1 business exists so far (plan 'free').
- Optional next step: also set new and existing businesses to plan 'business' with a note 'Beta' (change subscriptions.plan_id default to 'business', update existing rows) so the plan label matches.

**How the founder gives someone a tier themselves:**
- In the app, signed in as the platform admin (app_secrets `platform_admin_email`): the Admin page (`#page-admin`, function `admin_overview`) lists businesses, plans and usage, and can set a plan.
- Backend way: Supabase dashboard → SQL editor: `select admin_set_plan('<business uuid>', 'business', '2027-03-31', 'Beta');` (plans: free, pro, supplier_pro, buyer_pro, business). Must be run as the admin user, or directly: `update subscriptions set plan_id='business', paid_until='2027-03-31', plan_note='Beta' where business_id='<uuid>';`
- Pilot switch: `admin_set_pilot(true/false)`.

**Admin monitoring:** Admin page in the app (businesses, plans, paid-until, usage such as notebook reads, upgrade_requests). Also Supabase dashboard → Table editor: businesses, subscriptions, upgrade_requests, plus Authentication → Users for sign-ups.

**"Database timed out":** the Claude ↔ Supabase connector failed to connect for one session (a connection hiccup on the tool side). The database itself was fine; it reconnected next session. Nothing to fix.

**AI notebook reader:** edge function `nb-read` (dev/edge_functions/nb-read.index.ts) reads the AI key from table app_secrets, row name `anthropic_api_key`. That row does NOT exist yet, so the reader can't run for real accounts. The FOUNDER must add it (never paste the key into chat): Supabase dashboard → SQL editor:
`insert into app_secrets(name, value) values ('anthropic_api_key', 'PASTE-KEY-HERE');`
Key from console.anthropic.com → API keys. Then test with one notebook photo in a real (non-demo) account.

**Beta readiness (honest):** OK for a small closed beta (5–10 people) on https://siggiebahamas.github.io/Nifti/ (share the website, NOT the GitHub link). Before inviting:
1. Founder signs up with a second email and runs one full order (items → customer → order → open link on another phone → Confirm).
2. Sign-up emails: Supabase's default email sender allows only a few emails per hour. Set custom SMTP (Gmail/Resend) in Supabase → Authentication → Emails, or turn off email confirmation for the beta. (An `auth-email` edge function exists; check whether it is wired as the Send Email hook.)
3. Nifti does not auto-send Viber/SMS; links and reminders open the user's own apps.
4. Payments/subscribe flow is demo only — keep everyone on pilot free.
5. Viber Android app untested on a real phone — leave out of beta.
6. Supabase free plan pauses after ~7 idle days and has no backups — upgrade (~$25/mo) before real business data.

### 8.4 Open ideas the founder liked / may ask for
- AI fallback for the order reader: send only unsure lines + the shop's item list to an AI model.
- Viber on computer (Viber Desktop keeps messages in a local file; a signed Windows/Mac helper could read it). Needs a session with the founder's computer attached + a code-signing certificate. Founder said: Android only for now.
- Buyer "Got it" confirmation exists server-side (confirm_receipt_by_link).
- Separate e-invoicing product for Shopee/Lazada/TikTok sellers: recommended as a separate brand on Nifti's engine, validate manually with 5 sellers first.

---

## 9. ROUND 72 (24 Nov 2026): the "Nifti Revisions" brief — read this first

### 9.1 What happened before this round
Between the handover above and Round 72, ten rounds were made outside Claude (u62_cro … u71_product, r62–r71 files, beta-pauses.js changes). Most of them rewrote the landing page and Home **at runtime** with stacked DOM overrides that fought each other. Problems found and fixed in Round 72:
- The 3 Home status cards (r67 `decorateHome`) never appeared: the function ran once before Home existed, and r70 called it by a name it couldn't see.
- u65 cut Home apart (moved "What to do" above the summary boxes and renamed it).
- "See it in action": tabs were removed at runtime, so tab N opened panel N+1 (e.g. "Who owes you" showed "Orders from chat").
- r71 "SKU-first" edited the ORIGINAL quick-sale code, but Round 44 replaces `qsRender` at runtime, so the live popup still allowed a typed total with no items.
- r69 forced staff to see only their own sales whatever the owner chose; r69/r70 compared the login id (`currentUserId`) with `created_by`, which is a **team_members.id** → in real accounts staff would see zero sales/expenses.
- A full-document MutationObserver in r64 re-ran the landing rewrite on every DOM change.

### 9.2 What Round 72 changed (modules `u72_site`, `u73_app`; files r72_site.js/css, r72_journey.html, r72.js/css)
- **Removed from the build:** u64_conversion, u66_design (+ r64/r66 js/css). Marketing parts deleted from r62/r63/r67/r70 (their app parts kept). u65 now only adds the shared-link progress bar. beta-pauses.js no longer rewrites public pricing.
- **Landing (u72_site, build time):** hero = "Run your business. Not the daily chaos." + "Orders. Stock. Cash. Under control." in the same heading font (31px deck); 3 benefits in one grouped card; the real app on a phone (4 demo screens; Viber screen left out) with the alerts around it. How it works kept (voice-note claims removed). "See it in action" = 6 tabs in a 3×2 grid set in `NF20_SHOW` (Who owes you, Driver routes, Buying, What runs out, Your own store, Books), no auto-advance. New **"Follow one order"** section (#mkJourney): 6 clickable steps with a live ledger (status, stock, owed, cash, profit), plays once on view. "What changes for you" = 4 static cards, title beside icon, 17px black text, bigger green footers. Removed: One Connected Business, See the Difference, Picture your next Monday, the calculator (#mkCalc), #mkTry and #mkNotebook. Prices: regular price crossed out + Beta tag, then ₱0; beta box instead of "How paying works". FAQ: icon per question, 17px dark answers. Final CTA centered: "Know where your business stands. Every day." Reminder copy corrected (automatic reminders go by email/Nifti chat, not Viber — see `send_payment_reminders`).
- **Home (r72.js `nf72Home`, hooked on `booksAfterHome`):** 3 status cards on top (Needs attention red / Coming up amber / On track green, counts and first items read from the What-to-do lanes; tap scrolls to the lane). Original section order restored. Each summary box shown once. **Owner view** (Owner/GM/Finance only): costs & expenses, operating profit, margin vs last month, "Worth reviewing" = top expense categories, items sold with no cost, margin change. Sales is not repeated.
- **AI tools hidden** (CSS in r72.css + tip/copy patches in u73): menu group, phone menu row, notebook buttons, photo options in Add items / Bring in old records. Code untouched.
- **Deliveries:** `nf46StopRow` override: fixed columns (status 190px | action 120px), larger status pills, "Delivered · not collected" amber.
- **Find customers:** title follows the tab, one helper line, the misplaced r63/r67 guide box removed, separate loading / nobody-listed / no-match states, demo messages signed "Dela Cruz Hardware". **Leads:** `nf18Leads` override with a roomy status + follow-up column.
- **Sales visibility:** Settings card "Who can see sales" (Owner only, beside Who sees what, kept out of "More settings"), saved in `books_settings.sales_visibility` ('business' default | 'own'). Search entries "Who can see sales" and "Team permissions" (`@salesvis`, `@who`). Owner/GM/Finance always see everything. Staff identity = `myTeamMember.id`.
- **New sale (SKU first):** final `qsRender` in r72.js: scan box (USB/Bluetooth scanners: code + Enter), search by name/SKU, repeat scan adds 1, prices from the item list (read-only; Owner/GM/Finance can "Change" a line → saved as a discount vs list price), no total-only path (also blocked in `qsSave` via u73), an item with no price blocks the sale, unknown items must be added in Stock first. Sales list rows have **Details** (`nf72SaleDetail`): items, price, list price, discount, cost (Owner/GM/Finance), customer, payment, balance, who entered it.
- **Cash reconciliation** (r70 `lineDetails`, rewritten): summary (sales, payment split, cost, discounts) → every item sold → stock that left because of sales vs other stock changes (damage, count differences, returns, received) → "Worth a second look" in neutral words.

### 9.3 Tests run (scratchpad scripts, Playwright, demo mode)
Landing: 6 tabs open their own panels; journey; no leftover old sections; footer inside the page. Find customers: search, filters, no-match + clear, Message, ☆ save lead, Google Maps, add lead, suppliers tab, connection request, category chips. Checkout: scan, rescan, search, unknown item refused, change, save (lines with list price + cost), stock down, details, total-only blocked, no-price blocked, cashier can't change prices. Visibility: card owner-only, own mode, search finds it. All 28 pages at 1440 and 390: 0 errors, no sideways scroll. 7 roles previewed (Owner, GM, Finance, Cashier, Purchasing Agent, Warehouse Manager, Driver). Navigation ≈90–95 ms average (live ChatGPT build ≈115–150 ms). **Not done:** signed-in tests with real accounts (needs test logins; no auth/RLS changes made).

### 9.4 Security findings for the founder (NOT changed — need approval)
- `downstream_sales` RLS (`ds_select`, `ds_update`) lets ANY team member read and update every sale of the business through the API. "Each person sees only their own sales" is therefore a screen setting, not a lock. Recommended: select policy `nifti_books_viewer(business_id) OR created_by = nifti_me_member(business_id) OR books_settings.sales_visibility <> 'own'`, and limit `ds_update` to books viewers (staff only insert).
- Expenses are already locked correctly (staff see only their own).

---

## 10. ROUND 73 (24 Nov 2026): second revision pass — read this first

### 10.1 Page lag (root cause, fixed)
Three endless repaint loops kept the browser busy all the time (2–6 s of blocked work per page click):
- r62 rewrote the Home start card's HTML on every repaint pass, which triggered the next pass (~150 rewrites/s, on every page once Home had drawn). The override was removed (r62_cro.js).
- nf43Expenses (r43) and nf55Heads (r55) swapped the Expenses toolbar back and forth (pre-existing). nf43Expenses now treats `.nf55-bar` as the toolbar (u73 patch).
- nf41ImportButtons re-added the Excel button to the Prices/Stock header whenever nf55Heads moved it (pre-existing). It now looks page-wide (u73 patch).
Result: 0 idle DOM mutations on all 22 checked pages; background busy ≈3 ms per click (was ≈2,800 ms; pre-ChatGPT ≈146 ms); click→paint ≈76 ms. Test scripts: prof.js (timing + CPU profile), muts.js (idle mutation counter).

### 10.2 Landing
Hero alerts stay inside the right column and the phone is straight. "How it works" and "Follow one order" are one section right after the hero (#mkJourney, r72_journey.html): 3 phases × 2 steps, a light app window (mini sidebar that highlights the page in use, the scene, live tiles colored by meaning). The old 3-step block is no longer drawn (nf20Landing patch in u72). "What changes for you" moved to r72_changes.html. Final CTA: "Know where your business stands." / "Every day." on its own line, 4 quick tiles (What came in / Who owes you / What's running low / What you really made), larger checkmarks.

### 10.3 Dashboard
- Home: the 3 status cards are off (founder: redundant with What to do). Owner view rebuilt: colored KPI cards (profit green/red, margin gauge green ≥10% / amber 0–10% / red <0, change vs last month), "Where the money went" stacked bar, "Worth a look" rows. No profit delta (month-to-date vs a full month would mislead).
- Staff Home (non-owner): "Your jobs today" big tiles built from their allowed actions; Get set up, start card, notebook hint and the duplicate count reminder are hidden for staff.
- Bring in old records (no AI): hub rebuilt (Upload Excel/CSV · Paste from Google Sheets (new, tab/CSV parsing) · Type them in), left-menu row "Bring in old records" next to Plans & pricing, search entry (@records), phone menu row renamed "Your records". It was broken before: beta-pauses.js had replaced the reader opener, so Excel/typing hit the "AI paused" popup; beta-pauses now keeps `nf22NbOpenForImport` for imports. `NIFTI_AI_ON = false` blocks the only two AI calls (nb-read, chat-read) right where they're made. Imported sales need an item name and save cost + list price.
- Weekly price list: ▲/▼ compare with the last list sent, else prices before the last 5 weeks of price changes (price_changes), demo gets a sample last week; the side panel lists what went up/down/new.
- Where every order is: clear yellow pending (r68/r69/r70 brown-beige palette replaced everywhere).
- Delivery orders boxes: Stock-style layout (icon centered, peso big, "2 orders · to handle").
- Sales visibility: per-role override in the Settings card (books_settings.sales_visibility_roles), owner only.
- One profit everywhere: pages drawn before the ledger loaded now redraw once it has (lgLoad wrapper). Home "Owed to you" now includes shop utang (matches Money overview).
- Both-sides pages: side subtitles per page; Getting paid sides show their totals. Payroll "Value to collect" → "Cash advances to collect". Walk-in sales reconciliation folds (summary stays visible). AI notebook button on Monthly summary hidden. Demo: one price per item (catalog = stock price), today's stock moves match today's sales.

### 10.4 Tests this round
landtest (6 tabs, journey incl. click-before-autoplay), saletest (19 checks), rectest (menu link, hub, paste → match → check, AI blocked), findtest/sw.js, full.js (28 pages × 2 widths, 0 errors; 7 roles), muts.js (0 loops), prof.js (speed). Still not done: signed-in tests with real accounts.


## 11. ROUND 74 (24 Nov 2026): third revision pass — read this first
New module: `u74_app` (build patches) + `r74.js` / `r74.css` (runtime), placed after u73_app in the workflow and mods list.

### 11.1 Decisions from the founder
- "Value to collect" → **"Cash advances to collect"** (Payroll).
- Keep the month comparison, but make it fair: **this month so far vs the same days last month** (Nov 1–24 vs Oct 1–24). One helper (`nf74SameRange`, `nf74PnlRange`) feeds Money overview (`nf74ProfitChip`), the Monthly summary tiles/table (lgPrevRange override + r45/r47 patches) and the Home owner view. A finished month still compares with the whole month before.
- **Sales visibility is enforced in the database** (migration `supabase_migrations/2026-11-24-sales-visibility-enforced.sql`, applied live as `r73_sales_visibility_enforced`): `nifti_sales_see_all(business)`, `ds_select`/`ds_update` policies, `guard_sales_visibility_settings` trigger. Tested rollback-only: business mode cashier 2/2, own mode 1/2, cashier can't flip the setting or edit others' sales, per-role override works, owner unaffected.

### 11.2 Home
- Order: 4 pills → What to do → the price-list and notebook cards (moved under What to do by `nf74HomeOrder`; r43's order keeper patched to allow them, otherwise the two fought in a loop). Closing a card shows where it lives: price list button on Prices & profit and Online store, "Bring in old utang/records" on Getting paid and Stock, plus the menu row.
- Board stage counts: calm count chip (same 22–24px size, no blue display numeral, no dash).
- Owner view rebuilt (`nf74OwnerHtml` replaces nf72OwnerHtml): 3 clickable tiles (Profit so far + vs same days, You keep ₱X of every ₱100 + pts change, Biggest costs top-3 ranked list) and at most one "worth a look" row. Stacked bar removed.
- One profit everywhere (demo): the sample ledger is rebuilt once the demo stock moves are synced (Home showed ₱10,874 while Money overview showed ₱12,674). Demo history now has a sale after the 24th each month so the same-days comparison means something.

### 11.3 Pages
- Walk-in sales: two tabs (Sales | Count the cash, `NF74T`, CSS on `#page-sales[data-nf74t]`); pills stay on both; go('cashcount') and "Count the cash ›" links open the cash tab. Row buttons (Details/Receipt/Remove/Paid/Edit) one height, centered. Sale details rebuilt (`nf74SaleDetail`): aligned table + receipt-style totals. Cash day summary rebuilt in owner-view style (How they paid list, Kept before expenses, Discounts by person); no repeats of the pills.
- Cash drawer: owner/GM/Finance can **Fix the count** (existing edit flow) or **Settle the difference** with a note (`review_cash_count` RPC; demo sets reviewedAt). A settled day shows green "✓ Settled −₱800"; the shortage stays in the books.
- Number popups: big figure alone, its note on its own line; totals same size as the lines; payment names capitalised.
- Money overview: coming-up WHAT second line normal weight; supplier popup column "Paid, awaiting OK".
- Monthly summary: losing months red; "Balance at the start/end" starts at the left; table note explains the same-days comparison.
- Expenses: All expenses has a Date column first, centred headers, 16px text; "Where the money went" is a ring + ranked list (tap to filter, +% vs usual tags).
- Team: every card has Edit (title, person, due date, lane, delete inside); header buttons in one row; full first names in card footers; no "+ Add a task" in Done.
- Plans & pricing: demo/beta shows the regular price crossed out, ₱0, "You save …", an offer banner and "Get Pro/Business free"; the stray "}" under the table was a template bug (fixed). Real non-beta accounts still see normal prices and the pay flow.
- Prices & profit: Edit prices no longer on the table border. Checks: "Get a new check". Delivery orders: card buttons padded off the border.
- Every table: headers follow their column's alignment (`nf74AlignHeads`, runs on repaint and 0.7/1.6 s after navigation).

### 11.4 Proposals (not built)
Artifact "Nifti Page Proposals": honest take on side-by-side pages + 10 alternatives, 5 Deliveries revamps, 3 options each for Prices & profit (incl. announce to top/picked buyers + backend outline), To check, Monthly summary, Follow-ups, BIR 2307 (download + filled form). Founder picks numbers; build next round.

### 11.5 Tests this round
landtest, saletest, rectest, full.js (28 pages × 2 widths, 7 roles, 0 errors), muts.js on 14 pages (0 idle loops after the Home fix), prof.js (avg click→paint 82 ms), audit.js (alignment / tiny text / truncation / buttons on borders on every page, 1440 and 390), popsweep.js (dialogs), test74.js (19 checks for this round). Still not done: signed-in tests with real accounts; checks/sales stay non-editable by design (audit trail).

## 12. ROUND 75 (25 Nov 2026): fourth revision pass — read this first
New module: `u75_app` (build patches) + `r75.js` / `r75.css` (runtime), after u74_app in the workflow and mods list. Two additive migrations were applied live (files in `supabase_migrations/`).

### 12.1 Database (applied, additive only)
- `r75_price_announce_audience`: `price_changes.audience`, `price_changes.sent_buyer_ids`, and a 4-argument `announce_price_changes(p_changes, p_effective, p_note, p_buyers uuid[])`. `p_buyers` null = all buyers; otherwise only those buyers (still limited to business_relationships) get the message. The 3-argument version is unchanged.
- `r75_form2307_proof_files`: private bucket `tax-forms` (PDF/JPG/PNG/WebP, 10 MB, per-business folder policies) and table `form2307_files` (business_id, counterparty_id text, quarter, side collect|give, file_path, file_name, mime, uploaded_by_name) with RLS by my_business_ids().

### 12.2 Bug fixed (was live in Round 74)
Approving an expense (or any save that calls bkRefreshViews) and then opening Monthly summary froze the page: the Round 73 lgLoad "redraw once loaded" wrapper and bkRefreshViews (which invalidates the ledger) called each other forever. The wrapper now redraws only once per session (`window._nf73LgOnce`).

### 12.3 Landing
How it works: 3 big steps (64px icons, one short line each, no times), and one clean benefit scene per step (chat → confirmed order; delivery photo → stock 120→100; GCash paid → ₱880 profit) with a big "1 tap / 0 typing / Books done" line. No app window.

### 12.4 Dashboard
- Home: board count chip sits right of the stage name (small, dark on light grey). Owner view: Profit so far with two same-days bars (this month vs last month); You keep = "4.9% profit margin" + ring, no points; Biggest costs list.
- Walk-in sales: one page again (tabs removed). Order: pills → Today → day summary (How they paid / Kept / Discounts) → Utang + Discounts side by side (Customer/Owes/Paid; Staff member/What happened/Amount) → Count the cash (calendar with Short/Over/Not counted/Matched chips in its header, "Tonight: X counts" box saying anyone with Walk-in access can count, saved under their name) → change-fund line.
- Expenses: Expense type header, N/A for no payee, Approve/Send back right on a "needs your OK" row, approval rule (one amount) in the All expenses header with Change, the second-approval option removed, Where the money went as tiles.
- Team: titles 18px, done not struck, roomier card footer, no add in Done. Demo owner is "Ramon Dela Cruz" (short name Ramon). Demo keys are cleared once (`nifti-demo-clean = r75`) and leftover pending invites / non-seed tasks dropped once.
- Plans: an icon per feature, short lines, "Worth ₱33 a day · yours free in beta" hooks.
- Getting paid: customers with a balance show just TOTAL.
- Deliveries: standing rider (`books_settings.route_rider`: member, period week|month|always, until); "N orders ready to go out → Send all to <rider> today"; "+ Add a delivery" (from an order, or anything else: name, address, items, cash to collect in the note); board To go (yellow) / Done (green) / Couldn't do (red) with times; tap a card for the existing stop sheet. Demo has one confirmed order (po_r75) ready to deliver; demo rider list merges both rosters.
- Prices & profit: composer rebuilt (`nf75Composer`): short copy, Starts presets + date picker with one selected state (bug fixed), Who hears it (Top 3 / All / Pick, each buyer with this year's purchases), message preview, Send to N buyers. Supplier changes: big rows, Was → New, ▲/▼ %. 
- To check: cards with one fix button per kind, "It's fine, close it" with quick reasons, Give to someone; Recount opens a one-item popup (expected vs counted, last 5 changes of that item only).
- Monthly summary: three large tabs with icons and a line each; What you own and owe has ‹ › day steps and Today / Yesterday / 2 days / 1 week / 2 weeks / End of last month.
- Follow-ups: concern shown as its own speech line; Reply / Send a price / Remind / Say hello open one composer (prefilled message, a price worked out from "200 bags cement", follow-up in 2 days) and "Send on Viber" opens that person's Viber chat with the message typed (viber://chat?number=…&draft=…, copy as fallback). Viber still needs the user's final tap on Send; no free API sends for them.
- BIR 2307: From customers / To suppliers switch (one side at a time, full width), big quarter tabs + All quarters, Proof column (attach PDF/photo, open, remove), Download this list (CSV), link to bir.gov.ph for the blank form. Filled official PDF was NOT built (liability); the existing worksheet is the "Fill-in helper" and now flags missing TIN and address in red with a check-before-signing note. Every action pins currentAppRole to its side.

### 12.5 Proposals
"Nifti Page Proposals" artifact now starts with 10 colour options for Buying from suppliers (pick: Violet #6D3FC4). Not applied yet.

### 12.6 Tests this round
landtest, saletest, rectest, full.js (28 pages × 2 widths, 7 roles, 0 errors), muts.js (12 pages, 0 idle loops), prof.js (avg click→paint 83 ms), audit.js 1440 + 390 (clean), test75.js (12 checks), rt75.js (rider, send ready, free-form delivery, stop sheet), hang.js (the freeze above). Not done: signed-in tests with real accounts (proof upload and buyer-picked announcements were tested in the demo path only; the server functions were applied and compile).

## 13. ROUND 76 (25 Nov 2026): fifth revision pass — read this first
New module `dev/src/u76_app.py` with `r76.css` / `r76.js` (runs after u75, before u97–u99z). Landing changes live in `r72_journey.html`, `r72_site.js`, `r72_site.css`.

### 13.1 Bugs fixed
- Printing: every printable sheet (customer statements, 2307 helper) printed BLANK. An old base print rule (`body > *:not(#docPreviewModal){display:none}`) hid `#statementView`. Fixed in r76.css for `body.statement-open`.
- Monthly summary "Pick a date" did nothing on most clicks: a capture click handler now calls `input.showPicker()` on any `.nf75-dpick` (also fixes the Prices composer date).
- Monthly tabs flickered: the books_ledger tab line is patched to draw the big styled tabs (`nf76LgTabsHtml`) at render time, so no late restyle.

### 13.2 No brown anywhere
u76 rewrites the built HTML at build time: a fixed list of brown hexes plus any dark orange-brown hex (hue 10–48°, lightness < 42%) becomes black (#0B0F14) for text, yellow (#EAB308) for borders/fills. Kept on purpose: #CA8A04 (dark yellow). Avatars and the warn toast icon are yellow with black text. A scan of every page in both roles finds no brown.

### 13.3 Landing
How it works: active step pill has a thick border + "You are here", done steps get a check, a 3-part track under the visual fills per step (5.6 s each), all text black, step 2 is a route map with a moving truck + delivery photo stamp, stock 100 → 120. See it in action: bigger, shorter copy with 3 ticks per tab.

### 13.4 Dashboard
- Home: more space under the date; blue count chip (#E3EDFF / #2459C9); owner view margin is green (good) or red (bad) with "₱X costs / ₱Y kept out of every ₱100", no ring; bigger Biggest costs text.
- Walk-in sales: discounts purple; day summary = two sum boxes (How they paid / Discounts) with totals under a line, no %; breakdown table columns Item, Qty, Original price, Price now, Cost per unit, Total cost, Total, Customer · paid by (colour chip); Other stock changes on purple; Worth a second look in plain words.
- Expenses: tinted chip under each Expense type; Where the money went = one breakdown card (total once, vs last month, donut + legend, bars).
- Getting paid: subtotal boxes under each section instead of header totals.
- Deliveries: no rider banner; light-blue "ready to go" box with the rider dropdown inline; the free-form parcel option is gone (orders only); bigger board text, yellow lane with black text.
- Prices: Who hears it = tidy 3 options + buyer checklist; "New" placeholder; supplier rows Was/New on the right with a light date chip last.
- To check: What to do as check bullets, bigger headers, "Assign task" button with a clear assigned state; recount shows before → after; tapping a day opens a short popup (sales that day, counts).
- Follow-ups: customer messages are green chat bubbles, order details stay grey. Send on Viber copies the message, opens Viber by a link tap (chat with number, message typed on phones), then the popup says what to do and shows the number + Copy again if Viber didn't open.
- BIR 2307: Proof column centred; spaced action buttons (Undo is a pill). Fill-in helper rebuilt (`nf76Worksheet`): one-line header + quarter chip, "not the BIR form" note, every field editable (empty ones dashed yellow), your own TIN/address saves to your business details (tax_profiles upsert for real accounts), "Ask them for it" sends a chat message (or copies it), Part III table, signature boxes (payor + Conforme payee with title and date), how-to-finish steps. Print hides buttons and placeholders.

### 13.5 Tests this round
landtest, saletest, rectest, test76.js (12 checks, replaces test75 expectations), rt76.js (rider, send ready, parcel option gone), full.js (28 pages × 2 widths, 7 roles, 0 errors), muts.js (0 idle loops), prof.js (avg click→paint ~100 ms), audit.js 1440 + 390 (clean), hang.js, brown scan (none), worksheet printed to PDF (renders). Not done: signed-in tests with real accounts (tax_profiles save and chat ask were tested in demo only).

## 14. ROUND 77 (25 Nov 2026): sixth revision pass — read this first
New module `dev/src/u77_app.py` with `r77.css` / `r77.js` (runs after u76, before u97–u99z). Landing changes in `r72_site.js/.css` and `u72_site.py` (tab order).

### 14.1 Build-time sweeps
- No gray text: u77 turns every neutral gray text colour (hex or rgba, lightness 14–62%) and the text-only gray variables (--body, --faint, --muted, --nf68-muted, --r72-text, --lowstock, --ty-ink2, --st-ink) into #0B0F14. Placeholder hints keep their gray. A scan of every page in both roles finds 0 gray text.
- The Round 76 brown sweep still applies.

### 14.2 Landing
See it in action: What runs out is the first tab; the stat line under each tab is a big green number with a 20px black caption on one line (NF77_STAT); the pictures use app words (Getting paid, Monthly summary, Confirm, To check) and bigger text.

### 14.3 Dashboard
- Home owner view: the three tile titles are 16px black; greens = #14532D (the "What's this page?" green).
- Getting paid, selling side, rebuilt (`nf77CollHtml`, painted after the dual render; older passes nf43Collections / nf33RStrip skip it): blue "Payments to confirm" box with the total in its header; customer cards with the amount + "owes you" (no TOTAL label); status rows (says paid / late / promised / not due) and buttons that match (says paid → Check and confirm; late → Remind + They promised; not due → Friendly reminder); one reminders line; the four tiles are gone. Remind remembers each customer's app (contact_prefs) and opens straight to "Send on <app>" with "Use another app". Totals under each side (`nf76PaidTotals` replaced): big header total, rows with icons, each row opens to its lines (also on Bank & deposits). Supplier bills status shortened to "You paid ₱X, unconfirmed".
- Delivery orders: bigger side titles/icons; selling total says "to collect, incl. not billed" (it includes delivered orders not billed yet).
- Pay this bill: big calendar + amount, due date pill on the right, dark text on the "waiting for them to confirm" note.
- Money overview: Money in and out card and the Owed/Owe tiles removed; "Cash left over" is a line in the profit table; labels "Walk-in sales (shop)" / "Delivery order sales" (they are sales, paid or not); right column = "Out of every ₱100 you sold" bar + "Compared with Oct 1–25" (same-days, nf74SameRange). Coming up rebuilt (`nf77NextHtml`): Coming in and Going out lists, each with its own total that matches the top boxes; shop utang counts as coming in; popups show title left / amount + date right, and an order's lines add up (Items + VAT 12% or other charges = Order total). Shop utang rows open their own popup.
- Online store: no "example numbers" note. Bank & deposits: duplicate bank notice hidden.
- BIR 2307 helper: Print is locked until "I checked every detail. I am responsible for what goes on the official form." is ticked; the note says Nifti fills from records and is not responsible for mistakes; Copy button per field; what you type for the other business is remembered per counterparty (localStorage `nifti-2307-parties:<biz>`). Terms §6 has a sentence on forms Nifti fills in.
- Tax books: the buying side no longer says "No supplier bills" when it has one (all boxes are checked now); "Sales (gross)" shows as "Sales, VAT included"; purchase boxes get pills.
- Printing fix (statements and 2307 printed blank) from Round 76 stays; the Close/Print bar is never under the top banner.
- Phone: Messages Viber note wraps, Follow-up cards use the full width, Monthly tabs stack, BIR 2307 no longer pushes the page sideways (.nf-half min-width:0), the side switch hides 0 counts.

### 14.4 Tests this round
landtest, saletest, rectest, test77.js (15 checks incl. Getting paid, Money overview sums, store note), rt76.js, full.js (28 pages × 2 widths, 7 roles, 0 errors), muts.js (0 idle loops), hang.js, prof.js (avg click→paint ~110 ms; Walk-in sales ~290 ms), audit.js 1440 + 390, gray scan 0, brown scan 0, phone overflow scan 0. Not done: signed-in tests with real accounts (contact_prefs, tax_profiles were exercised in the demo path only).

## 15. ROUND 78 (25 Nov 2026): seventh revision pass — read this first
New module `dev/src/u78_app.py` with `r78.css` / `r78.js` (after u77, before u97–u99z). Landing in `r72_site.js/.css`; demo payments in `r7_demo.js`.

### 15.1 Easy confirmations ("finish later")
- Paying a bill (buyer) or recording a payment (seller) needs only the method (and amount if partial). Reference number and photo are optional; if left out the payment gets `missing: ['ref'|'proof']` and a toast says it's marked "add proof later". Base `submitRecordPayment` no longer blocks on reference or the ₱20,000 proof rule.
- "It arrived" (seller delivery confirm): receiver name and signature/photo optional; without proof `po.deliveryConfirmation.missing = ['proof']`. Freight "delivered" milestone no longer requires a photo (same tag).
- `nf78Incomplete()` lists all of these. They show: on Home "What to do" (This Week lane, "Finish later: …", Add now), on Getting paid (yellow "Finish later" box on each side), and inside the order sheet. `nf78Fix()` adds the number/photo later and clears the tag.

### 15.2 Dashboard
- Home owner view: margin % at 28px (same as profit), "Oct 1–25: 9.7%" pill (same days last month), no gray bar; Biggest costs header shows "TOTAL ₱…" on the right above the amounts.
- Getting paid: `nf77CollHtml` replaced — compact payment rows (method badge Check/Bank/GCash, ref, date, amount, two small buttons; one line when wide); customer cards "Name … Owes ₱X"; "They promised to pay" button removed. Totals (`nf76PaidTotals` replaced): no dropdowns; each total lists its lines right under it with amounts in one column and a red "N days late" or "Due …" chip; a single item is one tidy line with "Open ›". Demo payments: one check ₱6,000, one bank ₱1,000, one GCash ₱504 (adds up to the ₱7,504 owed).
- Money overview (`nf77MoneyAfter` replaced): side panel, cash line and the vs-last-month chip removed; profit table is full width in two columns (sales/cost left, expenses right); under Profit: "− Owner took out" (red) and "Left in the business"; "I took money out" button. The same button (`nf78TookMoney`, opens the expense form on "Owner took money") is in +Create, Expenses (next to + Add expense) and Walk-in sales (Count the cash header).
- BIR 2307 (`nf78TaxForms`, re-wrapped with nfRewrap): header box icons differ from the switch; columns "The form" (upload), "Ask for it" (Remind them) and "Got the form?" (customers) / "Gave the form?" (suppliers); Undo is a light-red pill; the fill-in helper and its signature section are gone (open2307Worksheet shows a hint). Remind them opens the Getting paid reminder sheet with a 2307 message and remembers the app.

### 15.3 Landing
See it in action: the stat under each feature is a green-tinted result card with an icon, "WHAT YOU GET", big number and one line.

### 15.4 Tests this round
test78.js (Owner view, Getting paid rows/lines, Money overview, BIR, store), landtest, saletest, rectest, rt76, full.js (0 errors), muts.js, hang.js, audit.js 1440 + 390, phone overflow 0, gray 0, brown 0, pay-without-proof + finish-later flow, owner draw entry points.

## 16. ROUND 79 (26 Nov 2026): eighth revision pass — read this first
New module `dev/src/u79_app.py` with `r79.css` / `r79.js` (after u78). Migration `r79_sale_photo` (downstream_sales.photo_path, nullable) applied; SQL in `supabase_migrations/2026-11-26-sale-photo.sql`. Options page for the owner: https://claude.ai/artifact/QkL69MVDG2R49AdHSkXgio (Money overview side panel ×5, You keep filler ×5, Biggest costs total ×3) — nothing from it is built yet except Biggest costs option 1.

### 16.1 Settle everything in place (no popups, no redirects)
- Getting paid → Payments to confirm: white box, plain gray method icon (check / bank / phone / cash), "Check #… · bank" on one line and date · order under it, amounts in a fixed right column, buttons under. "Bounced" / "Not in yet" opens reason chips in the row (`nf79Reject`, same effect as base submitRejectPayment).
- Customer cards: "+ Record a payment" opens an inline form (amount, Cash/GCash/Bank/Check, optional reference) → `nf79RpSave` applies it oldest bill first as a supplier-recorded payment (check = pending until it clears; no reference on non-cash → finish-later tag).
- Owed to you lines: each line has a quiet chevron; tapping opens the same form under it (invoice: `po:<id>`; shop utang: `ut:<saleId>` → `nf79UtSave`, same as bkPaySaleSave). "Open the order/sale" link stays inside.
- Walk-in sales: any utang "Paid" button opens the form under its row instead of the bkPay popup (bkPaySale wrapped; falls back to the popup if no row is found).
- Walk-in sale with Utang: optional photo (person, ID, signed note) → `sale.photo`; real accounts upload to receipts bucket `sale-<id>.jpg` and set photo_path; utang lines show a small "Photo" link.

### 16.2 Other changes
- Landing result cards: white icon tile with green icon and green number.
- Home: same-days margin is a plain dashed-line row; Biggest costs total is a TOTAL row under the list (the header pill is gone).
- Money overview: profit statement back to one column, centred (max 760px); Left in the business is a gray highlighted row with a black amount.
- BIR 2307: marking "I gave it" no longer asks how it was sent (the note went nowhere); amounts show centavos (₱772.80) with "1% of ₱77,280.00" under each; header total exact; a "A guide only. You don't have to use this page." box; recording withheld tax refuses an "amount before VAT" above the bill's pre-VAT total. Demo Riverside tax corrected to ₱772.80. Tax rules checked: 1% goods (WC158/WI158), 2% services (WC160/WI160), on the amount before VAT.

### 16.3 Tests
test79.js, landtest, saletest, rectest, rt76, full.js (0 errors), muts, hang, audit 1440/390, phone overflow 0, gray 0, brown 0, settle flows (utang inline, ₱2,000 phone payment, bounce reasons), Walk-in inline utang.

## 17. ROUND 80 (26 Nov 2026): ninth revision pass — read this first
New modules: `dev/src/u80_app.py` (+ `r80.css` / `r80.js`) and `dev/src/u96_no_gray.py` (the no-gray pass, now run after every round's styles: any new gray text colour becomes black automatically). Migration `r80_sale_payment_log`: downstream_sales.payment_log jsonb default '[]' + trigger `downstream_sales_payment_guard` (removing a payment = owner only, written to audit_log as sale_payment_undone). SQL in `supabase_migrations/2026-11-26-sale-payment-log.sql`.

### 17.1 Utang
- Ways in: + Create → "Record utang (pay later)"; Walk-in sales "+ Utang (pay later)" beside "+ New sale"; Getting paid shop-utang group "+ New utang"; all open New sale with Utang preselected (`nf80NewUtang`).
- Walk-in sales "Utang (pay later)" tracker (replaces the small utang table; `nf80UtPaint`): Still owed / Paid off (60 days) tabs; each utang shows customer, sale date, items, who, photo, Owes, a progress bar "Paid ₱x of ₱total", Record payment (inline form, `nf79UtSave`) and History (started, each payment with method and who, taken-back payments struck through). Undo on a payment (owner only) removes it from `payments` and appends {a:'undone', at, m, amt, by} to `payLog` / payment_log, so all totals keep working.
- Getting paid shop-utang group: "Paid off lately" with Undo, and "See all utang and history".

### 17.2 Other changes
- Money overview: "Costs vs Oct 1–26" panel beside the statement (`nf80CostJumps`: bkPnl byCat vs lgPnlFor same days); went up / went down, was → now bars, each row opens its expense lines; totals match the statement. Statement now shows "Less: extra cash found in counts −₱20" so the expense lines add up to the total (older ₱20 mismatch).
- Home: tile label "Profit margin", bigger same-days row, "Pulled it down: Electricity +₱3,040 −1.2 pts" strip; Biggest costs has an "Others" row above TOTAL.
- Getting paid: inputs inside boxes no longer draw a second box or square focus ring (also Walk-in scan box, date pills, peso fields, Messages box); payment rows: name + method on top, amount right, buttons with date · order beside them; card buttons: main action full width, Remind (app icon only) + Record payment side by side; "Settle" bigger. Buttons renamed "+ Someone owes me" and "Bring in old records".
- + Create menu: Money / Orders / People are real section headers (green, uppercase, tinted band).
- Bug fixed: header buttons moved onto the toolbar (r55) vanished after a page redrew (e.g. "+ New sale" missing on a second visit to Walk-in sales).
- Landing: result cards back to the Round 78 look; only the icon tile is white with a dark green border and icon.

### 17.3 Tests
test80.js, landtest, saletest, rectest, rt76, full.js (0 errors), muts, hang, audit 1440/390, phone overflow 0, gray (strict, incl. dark slates) 0 on pages and popups, brown 0, utang pay/undo/new flows, header buttons on repeat visits.

## 18. ROUND 81 (26 Nov 2026): tenth revision pass — read this first
New module: `dev/src/u81_app.py` (+ `r81.css` / `r81.js`), runs before `u96_no_gray`. No database changes.

### 18.1 Changes
- New sale popup: search results now sit right under the scan box as one bordered list (the old `.nf44-res` `top:calc(100%+4px)` pushed them down over the item lines); hint text hides while results show; popup 700px wide; Qty / Price each / Amount headers and values centred, 18px column gap.
- Paid with: when Utang is picked, the "Other" chip reads "Utang ▾" with "(pay later)" under it (`nf81TwoLine`, run after every `slModal`), never "Utang (pay l…".
- Money overview: the cost panel beside the statement is now one plain table (`nf80JumpsHtml` replaced): a one-line summary ("Costs are up ₱5,973 (18%)… Biggest jump: Electricity"), columns Cost | Oct 1–26 | Nov 1–26 | Change, all costs incl. unchanged ones, "no bill yet" for monthly bills not in yet, "Less: extra cash found" row, Total row; columns add up to the totals. Rows open their expenses and stay open after redraws (`NF81.mopen`). Phones: name on its own line, three numbers under it. Options page (artifact) shows this plus two other ways (paired bars, scorecard).
- Home owner view: Profit margin label/number now identical to Profit so far (16px label, 30px number, same top); "Pulled it down" removed; margin tile shows same days last month and "By sale type (before expenses)": Walk-in ₱ profit + margin %, Delivery ₱ + % (`nf81Channels`: walk-in cost from sale lines qty × unitCost, delivery = total cost − walk-in; both add up to Profit before expenses). Profit so far tile: each bar under its own label row, chip at the bottom (fills the tile). Biggest costs no longer leaves Home: it opens "Where your money went" under the tiles (`nf81Costs`, `NF81.costs`): every cost with amount, bar and share, extra-cash row, Total = tile total; tap a row for its expenses; Close.
- Getting paid → Payments to confirm: amount 24px, name 18px, method line 16px, date · order 15.5px, buttons 16px, bigger icon tile.

### 18.2 Tests
test81.js (27 checks incl. table sums, header alignment, results position, Utang label, inline costs sums), full.js 1440/390 0 errors, muts, audit, overflow 0, gray 0 (pages, popups and the new areas with every row opened), brown 0, CI build matches local.

## 19. ROUND 82 (26 Nov 2026): get paid faster, onboarding, offline — read this first
New files: `dev/src/u82_app.py` (+ `r82.css/js` polish & plans, `r82p.css/js` get paid faster, `r82o.css/js` onboarding, `r82x.js` operations, `r82f.js` offline), `dev/src/u99y_assets.py` (logo image kept once: −412 KB, gzip download 2.19 MB → 1.87 MB), new `sw.js` (offline caching + push). Migrations (applied via MCP): `r82_get_paid` (downstream_sales.due_date; tables utang_links, utang_claims (+guard trigger), utang_reminder_log; RPCs create_utang_link, get_utang_statement, report_utang_payment, report_payment_by_link_v2; private bucket pay-proofs with link-token policies) and `r82_plans` (plan_features/seat limits/prices, subscriptions.extra_seats/extra_branches, nifti_extra_seats, guard_team_seats, my_plan, admin_set_extras). SQL in `supabase_migrations/2026-11-26-r82-*.sql`.

### 19.1 Get paid faster (Free)
- Collect today (Home under the owner view, and top of Getting paid): everyone due or late, ranked by amount × days late; Remind opens the existing reminder sheet (Viber/WhatsApp/Messenger/SMS/email, remembered per customer in contact_prefs as `ut:<name>`) with a Taglish message + pay link; shop-utang reminders log to utang_reminder_log (stage = schedule offset), delivery-order reminders keep colLogManual. Record payment inline (shop utang: oldest first across bills, `uc:<id>`).
- Days to get paid (this month vs same days last month), How old the money owed is (0–30 / 31–60 / 60+, tap to list).
- Pay link for shop customers `#ut/<token>` (same statement page as delivery orders), "I've paid" on both kinds now takes a screenshot (shrunk to ≤1600px, stored in pay-proofs/<token>/). Shop reports show in Payments to confirm ("Shop utang · from their statement link", See screenshot, It came in / Not in yet with reasons).
- Due dates on utang: New sale (Utang) "Pay by" chips (next payday 15th/month end, 1 week, 15, 30, pick); default terms in settings (books_settings.utang_terms); change in place on each utang in the tracker. Utang limits (default + per customer, books_settings.utang_limit_default / utang_limits) warn in New sale; never block.
- Receipt offer after every payment (record, confirm, utang report): "Send receipt" opens the same sheet with a thank-you + remaining balance.
- Demo: 6 extra shop-utang sales dated outside Oct 1–26 and November (profit numbers unchanged) + one utang report from Aling Nena.

### 19.2 Onboarding & ease of use
- Welcome setup (`nf82OnbOpen`): kind of business → what to help with first → which pages show (writes the existing Pages you use state `books_settings.menu` with mode 'all' + off list; nothing deleted). Opens by itself once for a new real shop. Hidden pages show a banner with "Show it in my menu".
- Start here on Home (7 steps with Show me → opens the screen and spotlights the button); the older "Bring your shop in" card hides while it shows. 1-minute spotlight tour (`nf82TourStart`). Settings card "Your shop and menu"; user menu: Start here guide, Pages you use, Send feedback.
- Help desk card at the bottom of Home: Send feedback (+ capture this screen via html2canvas 1.4.1 from cdnjs, or upload; goes to support_messages 'feedback' with the picture in receipts/<biz>/), Weekly check-in (faces 1–5, support_messages 'checkin', books_settings.nf_ops.checkin), Bring in your records (items Excel template + upload; utang CSV template + upload → prefilled "Someone owes me" form).

### 19.3 Works without internet
- sw.js keeps the app, icons, supabase-js and fonts; pages network-first (6 s) then the saved copy. Supabase data is never cached by the worker.
- Signed-in shops reopen offline: business context saved in localStorage `nifti-off-ctx`; books snapshot in IndexedDB `nifti-offline/kv` key `bk:<biz>` after every load; while offline `sb.from/rpc/storage.from` answer "offline" instantly (they used to wait up to 30 s on token refresh). Offline banner shows what still works and how many entries wait to upload.

### 19.4 Other
- Money overview: legend colours, Left in the business centred + green; cost table header "Last month / This month" with the this-month column tinted. Home margin tile: share of sales walk-in vs delivery (adds to 100%). Expenses: Where the money went = one bar + table with last month; waiting-for-OK rows tinted with a solid Approve button (no extra tag); type and note stacked.
- Plans: Free 3 people (+ statements, credit limits, who pays late, purchase history), Pro ₱990 10 people (+ spending caps, watchdog), Business ₱2,490 / ₱24,900 30 people, 2 branches; extra people ₱99/month on paid plans. Landing: Taglish promise under the headline.
- Options artifact: Expenses 3 ways + interface preview (5-item phone bar, one main button per card) — NOT built yet, waiting for the owner's pick.

### 19.5 Tests
test82.js (36 checks), full.js 1440/390 0 errors, muts, audit, overflow 0, gray 0 (incl. every new popup and the pay page), brown 0, offline reload (demo) and offline reopen of a signed-in shop (simulated session), CI build = local.

## 20. ROUND 83 (26 Nov 2026): simpler setup, Who owes you, phone bar — read this first
New: `dev/src/u83_app.py` (injects `r83.css/js`); large edits in `r82o.js/css` (onboarding), `r82x.js` (bring-in sheet), `r82p.js` (Who owes you), `r82.js` (expense palette, Business copy). No migrations. `sw.js` cache → nifti-app-v83.
- Rules from the owner: never gray text (always #0B0F14); white text/icons on every dark button (r83 `nf83FixContrast` adds `.nf83-lt` automatically); only one popup at a time (`nf83CloseOverlays`).
- Taglish landing line removed.
- Welcome setup = 2 steps (type of business, what you want; ticks aligned right) + done screen; no page-toggle wall. Start here: per-step skip ×, card close ×, pay step has an inline GCash form; spotlight blocks clicks behind it.
- Bring in items/utang (`nf83BringOpen('items'|'owed')`): type rows, or paste from notes; spreadsheet/photo/ready list are optional "other ways". Old Excel template entry redirects here.
- Who owes you (`nf83WhoHtml`) replaces Collect today, aging, owed-to-you and customer cards: header total (shop utang vs delivery split), 3 tiles (late / due this week / later), aligned rows that expand to bills + Record payment / Send pay link / Show QR. Home uses the compact version. Getting paid = Payments to confirm + Who owes you + settings.
- Pay link for non-Nifti customers: link goes inside the Viber/SMS reminder and receipt; QR sheet to scan at the counter; copy link.
- Money cost table: wider centred columns, last-month column dashed border, black totals.
- Expenses: calmer palette, one font size in the table, dashed last-month column, "Recent changes" panel in All expenses (Undo edits, Bring back removed items, 30 days, stored per business in localStorage `nifti-exp-undo:<biz>`), "(vale)" hidden from labels (data key unchanged).
- Business plan copy: branches side by side, delivery runs with cash per driver, who-did-what log, roles with peso limits, morning owner summary, done-with-you setup, 30 people.
- Phone (≤980px): bottom bar Home · Sell · Get paid · Stock · Menu (Menu badge = orders + messages). Page headers on phones lay buttons out as an even 2-column grid; tour button is a light chip; BIR 2307 shows one side switch; Orders shows one title.
- Tests: test83.js, t83e.js (expenses undo/bring back + phone bar), full.js 0 errors, muts/ovf/contrast/gray/brown clean, CI build = local.

## 21. ROUND 84 (26 Nov 2026): calmer orders, pay link in the order, fix-it popups, nothing black
New: `dev/src/u84_app.py` (injects `r84.css/js`). Migration `r84_reclassify_contact` (RPC `reclassify_contact`, outside contacts only). `sw.js` → nifti-app-v84.
- Delivery orders: `nfoGroupHtml`/`nfoTile` replaced. Dates take their band colour (red/yellow/blue/green); today = ring + "TODAY", never black. One-order customers are one compact row. "₱0 owes nothing" removed; a purple pill "Still owes you ₱X from N earlier orders" shows only when there is an unpaid balance outside the orders shown (red when late). ⋯ menu: Pay link & QR, Message, New order.
- Pay link in the flow: "Pay link" chip on any open customer bill row; "Send pay link or QR" card inside the order popup (`nffHtml` wrapper). Order popup folds 3+ secondary choices under "Change something first".
- Messages: chat header shows a Customer/Supplier chip → picker → `reclassify_contact` (demo: local move with Undo).
- Nothing black: `nf84NoBlack` (MutationObserver) gives any black-filled chip/tab/selected button the light-green style (`.nf84-nb`); order step bar green; in-app notice white.
- Bank & deposits list: straight separators, normal second row, "Bank" capitalised, status words = row text size, amount = name size.
- Home Act today: Cash short → `nf84CashOpen()` (days, who counted, expected vs counted, one-tap reason; "paid an expense from the drawer" opens a prefilled expense). Missing & bad stock → `nf84StockOpen()` (item + SKU + date + who + qty + value; Recount, then reason). Reasons in localStorage `nifti-why:<biz>`.
- What to do: finished tasks move to "Done today" with See it (`nf84WtdSync`, localStorage `nifti-wtd-*`). `nf84Undo(text, fn, secs, label)` = top toast with Undo/See it.
- Popup main buttons: page font, weight 800. Demo month now has 6 kinds of expense (profit stays positive).
- Business plan: real features + purple "Soon" lines (7am briefing, branch stock moves, price lists per customer group, suki scores) — not built yet.
- Tests: t84a.js, t84b.js, test83/full/muts/ovf/contrast/gray/brown clean, CI build = local.

## 22. ROUND 85 (27 Nov 2026): one utang place, price changes you can edit, morning briefing
New: `dev/src/u85_app.py` (injects `r85.css/js`). Migrations `r85_price_change_edit_end`, `r85_announce_with_end` (see supabase_migrations/2026-11-27-r85-*.sql). `sw.js` → nifti-app-v85.
- Who owes you (`nf83WhoHtml` replaced): bullet header (total / shop utang / delivery orders), no days-to-pay banner, no "Paid off & history" link, each person is a bordered card with a coloured edge (late red / soon yellow / later green), main action + Details. Suki score (`nf85Suki`) on every card: 0–100 from on-time history + current lateness; safe utang limit (≈ monthly buying × 1.5/1/0.5/0) with "Set this limit" (`nf82SaveLimit`).
- Walk-in sales: the old utang section is hidden; a summary card points to Who owes you (one utang place).
- Expenses "Where the money went" (`nf85Where`): rows = this month + last month's kinds so columns add up; "You spent ₱X more/less than…"; red = more, green = less.
- Inputs: no inner focus box anywhere; number spinners hidden. TODAY date word smaller. Bank list amounts left-aligned with status; Open/Pay same size.
- Prices: composer rebuilt in 3 steps (new prices → when: start chips + "stays / limited time" with end chips and a timeline → who hears) + "What happens" summary. Sent list: Edit / Cancel (upcoming), Set or change end date / End now (live); buyers are messaged on every change (`edit_price_change`, `end_price_change`, `announce_price_changes2`). Demo mirrors it locally.
- Deliveries: "To go" → "Pending"; Done/Couldn't do → "Back to Pending" in one tap; "Change day or rider" popup (`nf85StopMove`, re-saves the run and adds to the new day/rider; "Remove from deliveries").
- Popups: all centred on every screen (share-modal, rt-sheet, stk-sheet, #mhSheet).
- Messages: chat height fits the window (`nf85MsgFit`); Customer/Supplier tag at the right of the header (blue/purple outline, pencil); quick actions above the box (Send pay link, New order, quick replies).
- Monthly summary & money: any "see the lines" opens the ledger lines in a centred popup (`nf85LedgerPop`) with "Open the full ledger".
- Money overview: "Needs your attention" list = the sidebar badge count, each with Fix it.
- Demo: lists show 3 rows + "See all N" on desktop too.
- Morning briefing (`nf85Brief`/`nf85BriefCard`) on Home: yesterday vs usual, margin vs last month, late utang; one Focus for today chosen by rules (collect / margin / stock-out of a top seller / slow day / cost spike / grow), with why + 3 steps + button; Today's list (tickable, per day in localStorage); tip library by situation. Viber 7am delivery = "Soon".
- Business plan copy: briefing live; branch stock moves removed (basic feature, not a Business selling point); customer group price lists + Viber briefing = Soon.

## 23. ROUND 86 (27 Nov 2026): compact Home, task popups, one Getting paid page, max 3 examples
New: `dev/src/u86_app.py` (injects `r86.css/js`). No migrations. `sw.js` → nifti-app-v86.
- Landing: no visual change found vs Rounds 82–85 (pixel diff); sitewide R83–R85 helpers are now fenced to the app (`#view-app`/popups) so they can never touch the marketing page.
- Home Who owes you (`nf86HomeWho`): 3 tiles in a row + one person per tier (Late / Due in 7 days / Not due yet) side by side with Remind, Pay link, QR, Details. Getting paid keeps cards; demo shows one per tier + "See all".
- Walk-in sales: utang section removed (one place: Getting paid).
- "Order soon" pill = light yellow like "Order by".
- Briefing v2: no 3 number pills; round checkboxes + progress bar; each task opens a curated popup (`nf86Task(kind)`: orders, due, late, deliveries, reorder, bills, prices, count, cash) with a guide line, inline actions, "Mark as done" and "Open the full page". Side-panel peek disabled (`NF48K.off`).
- Popups sitewide: light frosted backdrop (no dark gray), soft red ✕, "Close" buttons removed when ✕ exists, single action goes full width (`nf86PopTidy`).
- Messages: "Sends to" switch (Nifti + Viber default when the contact is on both; Viber only for outside contacts); one Send delivers to both (`send86`); composer field and icons restyled.
- Getting paid + Bank & deposits = one page: cash/bank section appended (`nf86BankMerge` → `colRenderCash`), tabs hidden, Bank menu item hidden (this also fixes Getting paid opening Bank).
- To check → Home: non-duplicate items join What to do (Act today / This week) with fix + "It's fine"; Missing receipts opens a curated popup; `navigate('issues')` → Home. Follow-ups → Messages folder + popup (`nf86FuOpen`); `navigate('followups')` → Messages.
- Menu: Payroll under Money next to Expenses; group renamed "Checks, forms & team".
- Payroll form rebuilt (period quick picks, one card per person with Pay/Deductions, live take-home, paid-from buttons; `nf86PrPay` feeds prSave).
- Prices step 2 rebuilt: visible date fields + quick picks + sale switch + one sentence.
- Monthly: margin notices removed; ledger popup tidy. Returns: details open. Expenses bar labels on white tags. Money month picker tinted.
- Demo examples: generic limiter (`nf86Cap`, throttled) keeps 3 diverse items per list + "See all"; demo red alerts capped at 3; Orders demo shows one group per status (≤3 per side).

## 24. Round 87 (dev/src/r87.js, r87.css, u87_app.py)
- Demo strictly shows max 3 examples: See-all buttons hidden by CSS (removing them caused an infinite loop with the R86 limiter, freezing Delivery orders). Briefing shows "x of 3".
- Popup X: floating white circle, red ✕, soft shadow (.sl-x).
- Chat: always sends to Nifti + Viber (nf36vRoute forced to 'both'); no selector.
- Home: Who owes you tiles/headers/See everyone open nf87WhoPop (Remind opens the chat with pay link; They paid records). Compact cards nf87MiniCard. Orders popup has Message buttons. Count cash popup tidied. Days-left = coloured text only.
- Checks: + Add a check (both sides), rows open nf87ChqOpen (steps, photo, fix with history, undo last step), Cleared is green + undo toast.
- Returns: demo open credit + open problem on both sides; rows/cards open details; Use credit = bill picker with lines, old/new total; undo via RPC unuse_credit_memo.
- Cash & bank: 3 stacked steps, deposit recorded by team then "Check it" by someone else (cash_deposits.checked_by/checked_at/edits/slip_path), fix with history + undo, Not matched opens its lines.
- Payroll: "Amount deducted" + gov't contributions only; correction shows Before values; corrections record only increases (difference lines).
- Walk-in: deleted sales show undo toast + "Removed sales" Bring back.
- Monthly: demo Sep/Oct get sample order sales in the ledger (lgBuildDemo wrapper) so month changes are realistic; tab border hover fix; month select sized to content.

## 25. Round 88 (dev/src/r88.js, r88.css, u88_app.py)
- Chat: header row "New order" + "Send pay link" (sends a real message with balance + link); quick-reply chips and "+ Add a Viber message" removed; one bubble per message sent to Nifti + Viber (nf36vMerged dedupe); full-width composer, centred icons, closed bottom border, roomier thread.
- New order builder nf88Ord (replaces nfwOpen except leads/tentative quotes): tap items (+/−), "They usually order" first, "Same as last order", "Read their last message" (nfwParse), search, needed-by chips, Save / Save & send summary to chat. Inline inside the chat (chat stays visible/copyable); centred popup elsewhere. Saves through nfwCreate (nfwRender muted).
- "Make order from this" button on customer messages with numbers.
- Home: plain-language "Do this first today" copy; true-circle ticks; order-soon days in orange #EA580C; unpaid bill details popup (nf88BillsTable); missing receipts popup with aligned Add photo column (uploads straight to expenses.receipt_path); cash short = optional typed note + Mark as resolved.
- Home links/notifications open popups (nf88HomeWire, handleNotificationClick override, nf88MoneyPop, nf88ChatPop, nf88ChequePop, nf88ExpensePop).
- Every popup: stray footer moved back inside and to the bottom (slModal wrapper nf88PopFix).
- Returns: Cancel bottom-right; Used credits + Problems merged into "What happened before" cards with amount and plain result; demo data fixed (no ₱0).
- Payroll: "SSS, PhilHealth, Pag-IBIG" first, "Other deductions" (other_deduct) second.
- Menu: Team under Stock; group renamed "Checks & forms".
- Watch-out: anything re-rendered from NF45_AFTER must be idempotent (signature check) or it loops.

## 26. Round 89 (dev/src/r89.js, r89.css, u89_app.py; store.js)
- Messages: "All files & attachments" table (name/date/type/size/from) merges Nifti attachments + Viber media (nf89Files) — fixes Aling Nena's missing PDF; every chat opens and stays at the newest message (renderThread wrapper + image-load pin, stops when the user scrolls up); team chat closes when any other chat/folder is picked (selectConversation wrapper + capture click); "View full PO" opens the order popup; Follow-ups "Send" goes through Nifti + Viber (nf89FuSend), leads get a chat thread (demo: status 'linked' — status 'new' threads froze the page).
- Quick fixes: amber days-left; APP_TODAY rolls over at midnight / on tab focus; lists that must show everything (Stock table, ledger, plans, past runs, store grid, files) are exempt from the 3-example cap via data-nf86all (NF89_ALL); Home "What runs out" shows SKU, unit and "N arriving <date>" from open supplier orders; price changes say "Price up/down X%" (red/blue); Edit prices in the table title row; ledger tab cards no longer lift (overflow clip bug); balance sheet bigger; deliveries past runs always visible with filter + hide; returns chips yellow; plans: richer Pro, no "Soon" in Business, Free list steady; settings gear under Help opens a page on/off popup (nf89Pages → nf82OnbSave hidden); "Bring in old records" renamed "Import from Excel or a list".
- Order popup: up to 920px wide, no sideways scroll; "↩ Go back a step" (undoLastAction) whenever a snapshot exists; no pay link while a return is open or the bill is paid; "More" view has a sticky jump bar; "Resolved, no money" form has photo/file/confirm on one line.
- Popups: opening a popup from another adds "‹ Back" (slModal/slClose wrappers keep the previous element).
- Online store: new top "studio" (open/closed toggle, link + share, stats, product manager with show/hide, ★ best seller, sale price + end date, live phone preview) saving through set_store (hidden/featured/promos); store.js hides store.hidden items.
- Find customers vs suppliers: leads split by NFX.mode (lead.kind === 'supplier' for supplier leads); demo has 2 supplier leads.
- Known: on the 1st of a month the demo's "this month" pages are thin (dates shift day-for-day); test83's expenses check fails on those days for that reason.

## 27. Round 90 (dev/src/r90.js, r90.css, u90_app.py; founder.html; migration r90_admin_lending)
- Home "What runs out": same colour rule as Stock (nf90StockRisk: ≤ reorder level red, ≤ 1.5× yellow, else green); max 3 rows; no SKU; ETA beside name, rate/supplier/delivery days below; expanded panel = facts + editable "Reorder when down to" (nf90SetRop → inventory_items.rop) + notice with "Create purchase order" / "Edit stock count". Owner view and feedback box removed from Home; notebook hint moved to the bottom; "We'll set it up for you" promo card (nf90SetupPromo, hideable).
- Settings: gear opens the Settings page; "Pages in your menu" card lives inside it (nf90SetPages). Sidebar: "Others" header over import, straight dividers. Payroll/checks/books/2307/find customers OFF by default once per business (NF90_OFF, localStorage nf90-def-<bizId>); "More tools · N off" sidebar button turns them on.
- Prices & profit: selling up = green, down = red; buying up = red, down = green; Before/After labels; "New prices" = one row per item with an inline new-price box and live change chip.
- Deliveries: card status stack on the right (status, PIC avatar, result). Cash calendar avatars colour-coded per person. One-day ranges show "Dec 1" not "Dec 1–1".
- Messages: demo trimmed to 2 customer chats (Bayview, Riverside) + suppliers; messages sent in an order tab carry poRef; other messages auto-matched by order number or unique product words (nf90TagPo); order card shows paid / total / still owed + payment chips; gap under the card; team chat has bigger text + photo/file (receipts bucket, "[photo|file:...]" marker); sending a follow-up opens that chat.
- Order popup: every action takes a snapshot first (nffAct/nffRun wrappers) and the button says ↩ Undo "<step>".
- Online store: one page (nf90StoreHtml): big OPEN/CLOSED switch bar, link + share, KPIs, product table (price, sale, stock, sold, ★, showing), delivery & payment form, "Get orders today" helpers. No phone preview. Old studio hidden (#storeContent.nf90-on).
- Plans: choosing Pro/Business opens nf90PayOpen (GCash / Bank / Card tabs, proof upload, "Start free now" keeps the beta flow). Fill in GCash/bank details in NF90_PAY at the top of the plans block in r90.js. Card tab says "opens soon" until a card partner is chosen.
- Money overview: Monthly summary merged in as "Your books" tiles (own/owe, account history, net worth popups); 'ledger' removed from the menu group.
- Founder console (founder.html): fixed syntax errors that broke the live page; Setups tab has "Let Claude do the typing" (copy instructions → paste Claude's CSV → table fills); new Lending tab calls admin_lending() (platform admins only): score 0–100, why, suggested limit, lender summary (share only with owner consent).
- Tests: t89m/t89s checks for Aling Nena and the old store studio are obsolete after this round.

## 28. Round 91 (dev/src/r91.js, r91i.js, r91.css, u91_app.py; founder.html; migration r91_admin_lending_v2)
- Home scroll/jump bug: three older modules fought over Home's order (nf82DeskPaint vs nf90HomeTidy, nf43Home vs nf74HomeOrder vs nf82HomePaint, nf45HomeHint re-adding the notebook card) and redrew Home ~70×/s. Now one ordering rule (nf43Home override; nf74HomeOrder calls it), the feedback box and notebook hint are off Home. Watch-out: never move/remove a node another interval re-creates; hide with CSS instead.
- Stock colours (Home + Stock page + "Reorder today"): days left = on hand ÷ daily sales. Red ≤7, yellow 8–21, green >21 (settings stock_levels {red, yellow}; srLevels override). item.status is synced from srRows (nf91SyncStatus, updateInvStatusFromStock override). Status pills say Order today / Order soon / Covered + "N days left". "Pesos on the shelf" view removed. Demo keeps 3 items (cement red, rebar yellow, I-beams green).
- Import data (r91i.js, page #oldrecords via nf45Pop docking): 5 big tabs (Utang, Sales, What I owe suppliers, Expenses, Stock count), example row, mm/dd/yyyy only, red cell errors, Save stays on the page, masterlist with Edit (loads the row back) and Remove (undo). Saves: utang → record_opening_balances (ref IMP-yyyymmdd-…; remove via remove_opening_balance), sales → downstream_sales note 'Imported', bills → expenses category 'Supplier bill' paid_from credit note 'Imported · Pay by …', expenses → expenses note 'Imported', stock → inventory_items (meta.imported {before, created}). Template download/load (CSV) fills the same table. Notebook AI reader removed (nf22NbOpen/nf47Read → Import data; menu entries hidden). Sidebar "Import data" with a Setup chip until "I'm done setting up" (localStorage nf91-setup-done-<biz>); then it lives in Settings.
- Who owes you: bigger column heads, count on the right; Suki score hidden everywhere (.suki, card .sk).
- Info popups: nf45T tables with >4 columns render as stacked cards (no sideways scroll).
- Messages: "Send pay link" removed from chat header.
- Online store: "Pin to top ★" column explained; weekly price list rebuilt (nf48DrawList canvas sized to items, units/changes never overlap; popup = check items → language → send).
- Prices: both sides use one card (fixed Before/After boxes, change chip in the footer, nf91PriceCards); new-price rows align "Now" and keep the box inside the card.
- Sidebar: one straight 1.5px divider per group, same 16.5px text everywhere.
- Settings: old "Pages you use" and "Your shop and menu" cards hidden, one "Pages in your menu" list at the top, plain wording (NF91_SET_TXT), "Sales your staff can see" always visible, page exempt from the 3-example cap. "vale" removed from page descriptions.
- Books popups: no account numbers, no repeated "Balance", money in/out headers tinted, row hover, footnote spaced. Money overview "Coming in/Going out" lists have column headers.
- Order popup (option 3): left = next step; right = "Order journey" timeline (6 steps, dates, tap to expand who/what/when, payments with status, undo). Popup 1160px; stacks on phones. Payment cards put buttons beside the text; footer in one row.
- Lending (admin_lending v2): money actually received (cash sales + customer payments), 5 × 20 points (sells steadily, customers pay, pays its suppliers, keeps money, stable), needs 2+ months, 15 selling days in 60 and money in, else "Not enough data". Limit = 25% of a month's money in × score, only for 50+.
- Founder Setups: fixed 8-step checklist (Mark as done locked until all ticked), utang total check against the notebook, standard handoff message to copy.

## 29. Round 92 (dev/src/r92.js, r92.css, u92_app.py; edits in r18/r89/r90/r91/r91i; founder.html; migration r92_admin_lending_v3)
- Stock bars (Home + Stock page): bar = on hand ÷ the item's full level (maxLevel, editable in the Home panel "Full level (bar = 100%)"); colour = status; black tick = reorder level; label "240 pcs". Reorder level now also turns an item red (nf91Risk override), so editing it always does something. Yellow is #FFEF00 (bars, dots, days-left pills with black text). Demo full levels = on hand ÷ 0.8 (rebar 240 → 300).
- Stock page: "Count all stock" hidden; Add items keeps Type one item / Upload Excel or CSV / Save my list (photo reader, ready list and "Bring in old records" hidden by CSS).
- Popups everywhere: backdrop blur removed (main cause of lag), plain light veil. Background timers made lighter (books tidy only runs on books popups and skips unchanged ones).
- Order journey uses milestones: Ordered, Confirmed, Sent out, Delivered, Billed, Paid. Done = green, the next one = bright orange "In progress" (#F97316/#EA580C). Top progress bar matches. "More" view: photos fold into an optional "Photos and proof"; jump bar removed.
- Chat opened from an order: no right-side order panel; suggestions are full-width rows (Edit puts the text in the box, Send sends); typing box has its own full-width line.
- Payroll: header boxes no longer cut by the 3-example limit. "Pay your staff" = entries: one entry holds rate/days/extra/contributions/other deductions + the names it applies to; cash advances stay per person; people not in an entry are listed as "not paid this time". Corrections still use the per-person form. Pay area is light blue.
- Getting paid: who-owes amounts same size in one column; every-payment rows = name + amount, then details + coloured status (data-k by chip text).
- Delivery orders cards: bigger text, date / details / amount grid, actions under.
- Online store: the repaint loop is fixed (data-sig compared escaped vs unescaped → repainted forever → shaking + star unclickable).
- Import data list: shows everything on file per kind with a "From" column (Imported / Walk-in sales / Expenses / Delivery orders / Stock); only imported lines can be edited or removed there; 25 rows then "Show more".
- Links: NIFTI_PUBLIC_URL in r92.js (empty = current domain). Set it to the official address at launch; reminders, pay links and store links follow. Also change the hard-coded siggiebahamas links: canonical/og meta tags, NF36V_APK, the "Order managed with Nifti" footers.
- Lending v3: needs ₱10,000+ money in over 90 days; fewer than 5 bills lean toward 10/20; no money in for 14+ days caps the score at 40; limit capped at ₱500,000; future-dated rows ignored.

## 30. Round 93 (dev/src/r93.js, r93.css, u93_app.py; edits in r18/r85/r91/r92/r92.css; sw.js v93)
- Updates: sw.js fetches the app page with cache:'no-cache' (CACHE nifti-app-v93). When a new version takes over, a green bar says "Nifti was updated. Refresh now"; the app checks for updates every 10 minutes. Cause of "changes not live" = old tabs/browser cache.
- Stock: R92 look reverted (no yellow #FFEF00, no tick, no notes). Bars = on hand ÷ full level, the same % on Home and the Stock page. Status is days-only again (reorder level only used when there are no sales). Reorder input removed from the Home panel; only "Full level" stays. Demo: Portland cement 4 days, I-beams 75 days (NF92_DEMO_DAYS). Status filters sit right of the table, light red / yellow / green, no gray box.
- Order popup: current step navy #12285A (dot, label, top bar). "Cancel order" (light red) beside Message until it is billed/delivered/paid; inline confirm with reason. Message opens the chat inside the same popup (nf93ChatHtml/nf93Send, tagged to the order). Old "legacy" panes render only when More opens (faster open).
- Messages: quick messages are tappable chips that drop into the typing box.
- Payroll: a new payroll starts with one entry. Groups: "+ Pay" (rate, days, extra) in green outline, "− Takes off" (Gov't contributions, other deductions) in red outline. Pay period as a pill switch.
- "Getting paid" renamed "Payments" (sidebar, bottom bar, search, header) because the page covers customers and suppliers.
- Theme 1 (bar + 3 tiles + biggest list, pastel hues NF93C3, pills same hues): Payments both halves (#nf93ThC customers, #nf93ThS suppliers) and Returns (#nf93ThR, reasons beside who returns most, tip under reasons).
- Demo who-owes: late and due-in-7-days capped at 3 each (nf82Open wrapper moves extra rows' dates).
- Cash, bank & deposits (nf93BankRender replaces nf87BankRender): flow strip 1 Cash with team → 2 Deposited, not checked → 3 Not in bank statement (opens nf87Unmatched). Under it one table at a time (tabs: Cash with the team / Deposits / Payments 30 days), search box, 10 rows then "Show 25 more". Container query stacks it in narrow columns.
- Deliveries: stop cards rebuilt (nf75StopCard override) — same height, status pill (yellow/green/red), Items / Money / Address box, always filled ("Nothing to collect", "Payment pickup only"). Driver and "why not done" moved to the stop popup (nf45StopOpen override: status, reason box, Driver, Money, Where + Maps/Call, To deliver table, actions incl. Change day or rider).

## 31. Round 94 (Dec 2026)

Files: `dev/src/r94.js/.css` (stock rule + order builder), `r94b.js/.css` (payroll popup), `r94c.js/.css` (Payments rows, Deliveries, Online store owner page), `u94_app.py` loads all six. `u99zz_pet.py` runs last and renames the demo to a pet food store (exact string swaps over the final HTML). `store.js` (the buyer page at /s/<slug>/) has the store features. sw.js cache: `nifti-app-v94`.

- **What runs out:** colour = quantity left as % of the full level. Red below 20%, yellow below 50%, green above. A restock number set on the Stock page (saved in `bkSettings().stock_restock`) replaces the 20% red line for that item. A black line marks the restock level on every bar. Real accounts: an item with no full level takes its current stock as full.
- **One order screen:** `nf88Paint` override. Walk-in sale / Delivery order switch on the sell side; line subtotals; "When do they need it?" box; walk-in shows payment + change. `openQuickSale` opens it in walk-in mode.
- **Lag fix:** several page-wide MutationObservers were rewriting the same value forever (r22 nf22Words, r83 orders header, r43 pills). Rule: always compare before writing innerHTML/textContent/nodeValue/dataset.
- **Delivery orders:** the 3-example cut no longer hides orders (`nf94OrdersAll`).
- **Payroll popup:** `NF94P = {g: rates, p: people}`. Days to pay come from the date range minus Saturdays/Sundays (toggles) and holidays. Rates are set once (Rate A, B…); the roster (search, filters, tick to pay, own days, advance to take back) assigns them. `nf92PrSync` now calls `nf94PrSync`. Corrections of paid payroll still use the old per-person form.
- **Payments:** red is `#FEE2E2` (same as Home). Rows show amount with the status chip under it (container query for narrow columns).
- **Deliveries:** bigger name/status/button; card details are label-left, value-right; popup uses line items (`dl.li`).
- **Online store (DB migration `r94_store_options`):** `set_store` now keeps `hidden`, `sold_out`, `cats`, `cutoff`, `pickup`, `pickup_where`, `delivery_fee`, `confirm_msg`. `get_store` returns them plus `category` and `sold_out` per item (sold out = manual list OR total stock ≤ 0 in inventory_items, via `nifti_store_soldout`). `submit_store_order_v2` refuses sold-out items, handles `p_area='Pickup'` (free, needs pickup on) and `p_area='Delivery'` (flat fee), tags after-cut-off orders, and returns `confirm_msg`, `pickup_where`, `after_cutoff`.
- **Tests:** t92/t93 updated for pet names and the new payroll; contrast.js popup step uses the new order screen.

## 32. Round 95 (Dec 2026)

Files: `dev/src/r95.js` (order screen + prices), `r95b.js` (payroll), `r95c.js` (Payments), `r95d.js` (Deliveries), `r95e.js` (Online store), one stylesheet `r95.css`; `u95_app.py` loads them. `u99zz_pet.py` got more construction→pet text swaps and a one-time localStorage rename (flag `nifti-pet-v95`).

- **Order screen (walk-in + delivery, `nf88Paint` override):** "Who is ordering" is a typed field at the top (matches saved customers/suppliers, otherwise a new name saved with the order). Every row always shows − qty +. One sticky footer: total + item count on the left, one save button on the right. Paid-with is a full-width 6-button grid with cash received/change. Only the changed row repaints (`nf95Patch`).
- **Prices:** columns Item, Revenue (selling price), Cost, Profit per item; blank = long dash. r47 column detection accepts the new header.
- **Payroll:** popup keeps scroll on every tick (`nf95Keep`). Demo has one rate. Green = pay (rate, overtime), red = takes off. "Where this money goes" lists cash out, cost, gov't held, advances back. Paid payrolls open read-only in the same layout; Delete marks the run `voided` (DB migrations `r95_payroll_void`, `r95_payroll_void_status`; guard allows paid↔voided only, unlocked months). Books drop it (`ledger_expected` counts paid only) and "Bring it back" restores. Edit = new paid run that voids the old one. Expenses shows "Staff pay (from Payroll)".
- **Payments:** bars and Biggest-first use Home's strong red/yellow/green. Card borders red/yellow/green (orange gone). Cash/deposit/payment rows: left border by status, button under the status chip ("Record deposit", "Check slip", "Confirm payment"), redundant notes removed. 3 equal filter pills with two-line labels and coloured counts. Done by post-processing `nf87BankRender` output (compare before write).
- **Deliveries (`nf75Board` wrapper):** centred name + status dot, bigger text. Pending cards: Edit / Couldn't do it / Done right on the card. Done: Review details. Couldn't do: Retry delivery → popup with reason, day, rider; today = back to Pending (undo re-fails via `complete_route_stop`), other day = new stop, failed try kept (retried ids in localStorage `nf95-retried`). Red notice lists failed stops from the last 7 days not retried. Ready box = numbered table (customer, items with qty, total pcs, amount, map pin), rows open the order. Progress tiles: per-stop segments, money tile highlighted. Rider row opens a run popup (stops, change rider with undo, copy stop list). "Send list on Viber" removed. Addresses link to Google Maps.
- **Online store:** Sold out tag sits beside the unit. Sale popup: type any price; shows savings and profit; must be below normal price; undo. Cut-off: chips (none, 10, 12, 2, 4, 6, other) with a day bar. Pickup: dropdown of saved addresses + "Add a new address" (label, address, use my location) with a Google Maps preview. DB migration `r95_store_pickup_places` lets `set_store` keep `pickup_places` (max 8, cleaned).
- **Tests:** full/muts/ovf/contrast/gray82/brown/black84/hang86 clean; flow tests t95d–t95st in the scratchpad.

## 33. Round 96 (Dec 2026)

Files: `dev/src/r96.js` (order screen + utang), `r96b.js` (Payments, Prices, demo cap, Payroll list), `r96c.js` (in-page maps, Deliveries map, Online store), one stylesheet `r96.css`; `u96_app.py` loads them and patches `qsSave` so a part-paid sale keeps the paid part. sw.js cache: `nifti-app-v96`. `u99zz_pet.py` adds a second rename (flag `nifti-pet-v96`) that also cleans `nifti-app-state-v2` and store keys holding old construction demo data.

- **Order screen:** no "Utang" payment button. Pick how they paid (Cash, GCash, Maya, Bank, Card) and type the amount received. Empty = paid in full. Less than the total = the rest becomes utang tagged to the customer (name required), with a pay-by date (payday, 7/15/30 days). Utang shows a confirm card first (customer, total, paid now, utang, pay by), then the done screen says "Utang noted … shows in Who owes you on Home". Undo sale voids it right away (live: `downstream_sales.voided_at`, stock comes back). Amount column centred and aligned; per-piece price bigger; qty digits centred; light red minus.
- **Payments:** green count badges; supplier side has 3 tiles (next bill due, paid this month, sent not confirmed); both top cards are kept the same height (`nf96PayAlign`) so "Payments to confirm" and "Bills, oldest first" line up.
- **Prices:** an empty revenue or cost box shows a yellow "Missing" pill inside the box; the tag beside the item name is gone.
- **Demo cap:** never cuts Payroll lists; any list that grows past its first count stops being cut (that's why a new payroll draft looked like it wasn't saved).
- **Payroll list:** pay period without weekday, Status ("Paid Nov 23"), Paid with (Drawer, GCash / e-wallet, Bank).
- **Maps:** every Google Maps link opens a draggable map inside the page (popup, or under the link when a popup is open). ", Philippines" is added to queries, zoom 16. Deliveries run card has a Map button (all stops, tap one to move the map). Ready table: spaced columns, centred headers, mint colours.
- **Online store:** pickup map has "This is the spot"; a new address has "Save address". "Other time" cut-off opens an hour/minute/AM-PM picker. Bigger black cut-off title; bigger delivery fee box; sale End link under the date.

## 34. Round 97 (Dec 2026)

Files: `dev/src/r97.js` + `r97.css`, loaded by `u97_app.py` (no core patches). sw.js cache: `nifti-app-v97`. Small edit in `r96.js` (Utang noted box has "See it in Who owes you ›").

- **New utang always shows:** sales saved with utang are remembered for 3 days (localStorage `nf97-new-ut`, sale ids). `nf83Rows` puts them first inside their column with a "New" tag (`nf86MiniCard`, `nf85Card`), so Home's one-per-column view and the Payments demo cut show them. Before this, Home showed only the earliest-due person per column, so a new utang looked lost.
- **Order screen:** the name box is a combobox (`nf97WhoDd`, runs after every `nf88Paint`): type to filter, ▾ opens the full scrollable list, arrow keys and Enter work. The datalist is removed. The amount sat high because a page-wide `.sub{margin-bottom:30px}` (landing rule) hit `.nf95-ls .sub`; reset there and on the Home board `.ln .sub`.
- **Payments:** `nf93Big` lists everyone (10 rows, then "Show N more" `<details>`), count badge, Home colours via `nf95Hue`. `nf96PayAlign` measures natural height (`nf97NatH`) and writes min-height only when it changes, so both top cards stay equal even after content loads late.
- **Deliveries ready table:** `nf95ReadyTable` override, class `nf97-rt`. Columns: #, Customer (name only), Order (number + item count), Item / Qty (one line per item, all items, 16px), Amount, Where (address wraps). Phone: items in a mint box under the name.
- **Maps:** `nf96MapFrame` override. Our own card covers Google's info box (address, "drag to move", Open in Waze). Tested with a real address: the pin shows correctly.
- **Online store:** category column 150px (input max 140px), Sale column min 150px, "Put on sale" 16px. Category boxes use our own list (`#nf97CatDl`, fixed position): it opens on tap and filters while typing. Emptying the box closes it (no stuck datalist). `list=` is stripped from `nf90StoreHtml`.
- **Colour:** "12 days left" amber → #B54708. Note: the gray converter turns any low-saturation colour into black, so a gray icon colour can't be set.
- **Storage facts (for answers):** no auto-delete jobs. Per-file caps: chat-files and viber-media 25 MB, receipts 15 MB. DB is 34 MB. Supabase Pro: 100 GB files, then $0.021/GB-month; 8 GB DB, then $0.125/GB; 250 GB egress.

## 35. Round 98 (Dec 2026)

Files: `dev/src/r98.js` (units, delivery orders), `r98s.js` (files & storage, Viber import), `r98q.js` (quick wins + structural), `r98g.js` (growth + free beta), stylesheets `r98.css`, `r98s.css`, `r98q.css`, `r98g.css`; `u98_app.py` loads them and adds the Settings invite card, the Store kit bar and the landing changes. sw.js cache: `nifti-app-v98`. DB migration file: `supabase_migrations/2026-12-04-r98-storage-growth.sql` (sections A–E, already applied).

- **Units:** `nf98Unit(u, q)` plurals (1 bag, 30 bags, 2 boxes; kg/pcs/ml stay). Used in Deliveries ready table and order lists.
- **Storage (A):** nothing is ever deleted. `storage_caps` (free 1 GB, pro/business 10 GB; beta users get 10 GB). `file_vault` tracks every file; newest files stay open up to the cap, older ones are archived (don't count, can't open) until "Bring back" (with Undo), which archives the next oldest. Private bucket `vault` (25 MB/file) for Viber imports. Settings → Files & storage shows usage; Messages → Files shows imported files with that chat.
- **Viber import:** pick files (or Android Share → Nifti) → match to a customer/supplier → saved to `vault`.
- **Quick wins / structural (r98q):** money-in alerts from GCash/Maya/bank notifications (Android, table section E) feed one "Confirm money" popup; one ranked inbox (`#inbox`); Home "Do these 3 now" on top, rest under "More on today"; Close the day in 3 taps (`#close`); last-5-customer chips + "Same as last time" on New order; pages unopened for 14 days tuck away.
- **Free beta (r98g):** no pay screens anywhere. `nifti_pilot_free()` = true, `nf74Beta` = true, `nf26Choose`/`nf90PayOpen` only toast "Everything is free during beta". Plans page shows a beta banner and real after-beta prices from `NF26_PLANS` (Business ₱2,490). The founding-member paid pilot is gone.
- **Invite a shop (C):** `my_referral()`, `claim_referral(code)`. `?ref=CODE` is saved at sign-up and claimed once after login (throttled 60 s). Both shops get 2 months of Pro after beta (`plan_credits`), referrer capped at 12 months, new shop must be under 30 days old. Entry points: user menu, Settings card, `#invite`.
- **"Sent with Nifti" everywhere customers look:** statements, public order page, buyer tracking, delivery links, store (store.js `NS.foot`), receipts. Each has "Run a shop too? Start free" (hidden on claim pages) and `?src=` tracking. Customers who view 2+ shops get "Your shops on Nifti" (`#shops`, localStorage `nifti-my-shops`).
- **Chat:** "Send order link" button on customer chats fills the message box with store + balance links.
- **Kit (`#kit`, Store page bar):** QR, editable Viber message, printable poster.
- **Monday recap:** Home card under "Do these 3 now" on Mondays (demo: always): collected vs last week, still owed, best customer; "Share my month's report card" makes a 1080×1350 image (grade A–D, hide-pesos toggle).
- **First win:** after the first onboarding only, a 3-row "who owes you" popup saves utang and offers Remind on each.
- **Trade lists (D):** `trade_items(kind)` from `businesses.public_profile.kind` (needs ≥2 shops of that trade); start setup adds "Also carried by shops like yours".
- **Landing:** h1 "Stop chasing utang on Viber.", cost calculator (`#mkCost`).
- **Bug fix:** Settings had an endless DOM loop (r90 `nf90SetPages` rewrote innerHTML every pass; r82o removed a class every pass). Both now write only on change. Rule: every NF45_AFTER hook must compare before writing.
- **Android (not yet shipped):** `PayParse.java`, `PayRelay.java` (+ test) read GCash/Maya/bank notifications. The founder must rebuild the APK and bump versionCode 3 → 4 for this to reach phones.
- **Storage math:** Supabase Pro $25/mo fixed; a Pro user using the full 10 GB + 10 GB egress costs about ₱66/mo. Break-even ≈ 2 Pro users.

## 36. Round 99 (Dec 2026)

Files: `dev/src/r99.js` + `r99.css`, loaded by `u99a_app.py` (after u98_app). Small edits: `r82o.js` (Start here anchors under `#nf99Today`), `u98_app.py` + `r98g.js/css` (landing calculator removed), root `store.js` (`?n=` fills the buyer's name). DB migration `supabase_migrations/2026-12-04-r99-invite-safeguards.sql` (applied as `r99_invite_safeguards`). New workflow `.github/workflows/android-release.yml`.

- **Home = one Today list (`#nf99Today`, free for every plan).** Merges "Do these 3 now" (r98q `nf98Items`), the briefing (`nf85Brief`: focus advice, tip) and the owner's "What to do" lanes (bkFlags red/amber). Messages collapse into one line; "Count the cash and close the day" is always last (moves up after 4 PM). First item is "Do this first" with "How to do it". 4 more show; the rest sit under "N more when you have time" (inline, no scrolling). Ticks are per day (`nifti-today:<biz>:<date>`), with Undo; done ones fold into "Done today". "Going well" line + tip at the bottom. `#nf98Now`, `#nf98Week`, `#nf85Brief` and the chip filter are removed for owners; staff still see What to do. Hero line: "N things for today, M more when you can".
- **Your money header (`#nf99Money`)** sits above the 4 pills (must stay ABOVE the hidden `.mosaic` box and above `#nf26Start`: anything between `.mosaic` and `.nf43-pills` makes nf43 create pill rows forever (page hang), and `#nf26Start` insists on sitting right before `.mosaic` (phone repaint loop if you fight it)). Shows money in the last 7 days vs the 7 before (`nf98gIn`: delivery payments + shop sale payments), top payer, and the month report card button. Each pill gets one line (`.nf99-sub`): sales vs same days last month (over 200% shows "more than double"), who counts the cash, late utang, next supplier bill.
- **Popups:** `nf98Pop` no longer closes the previous popup itself, so the slModal wrapper (`_nf99`) gives every popup opened from another popup a "‹ Back" that restores it (kept across re-renders of the same popup). `nf99NoBack(id)` removes it where going back makes no sense.
- **Page changes fade in**: the `navigate` wrapper jumps to the top, then runs a 280 ms fade/slide with the Web Animations API (`el.animate`). Classes or inline styles don't work here: pages reset their own class and style while they draw. Pages are `#view-app .app-page.active` (not `.page`). **Taps that open/close things keep the button under your finger** (click handler compensates layout shifts unless the page scrolled on purpose).
- **Confirm payments:** every source is a same-size coloured square (G = GCash, M = Maya, bank, cheque, cash, other). Name left, amount right, buttons in one row under the text (two equal columns on phone). "Not in yet" on an order payment opens that order on top instead of leaving the page.
- **Invites (anti-fake-shop):** a claim is only recorded at sign-up (`claim_referral(code, device)`); the 2 months unlock after the new shop uses Nifti for real: 7+ days, activity on 4+ days, 10+ records, 3+ customers (`nf_shop_use`). Blocked: unverified email (retried later), throwaway email domains, same inbox (gmail dots/+tags), same device (`device_marks`, random id in localStorage `nifti-dev`, hashed), same phone/GCash number (`nf_shop_numbers`). Held for review: same network (/24) as the inviter, more than 3 claims a day or 10 in 30 days. Unused claims lapse after 45 days. Settled lazily in `my_referral()`. Founder: `admin_referrals()`, `admin_referral_decide(business, approve)` (approve only clears suspicion; activation still needed).
- **Order link (chat header "Order link"):** popup with two switches (order link with the customer's first name pre-filled via `?n=`, their balance link), editable message, Put it in the chat / Send on Viber / Copy. If the store is off it says so with a "Turn on my store" button.
- **First win:** Start here "Write down who owes you" opens it. 3 rows, live total, one "When should they pay?" choice, then a Remind list (marks Sent).
- **Grow your shop:** sidebar button (`.nf99-gnav`) and `#grow` open one popup: order link, QR poster + message, invite, report card, what customers see.
- **Removed:** landing "What chaos costs you" calculator; "items shops like yours carry" (functions are no-ops; `trade_items` RPC left in the DB, unused).
- **Android 1.3 (versionCode 4):** builds and passes tests here (unsigned). Signed build runs in GitHub Actions (`android-release.yml`) once the founder adds repo secrets `NIFTI_UNLOCK` and `NIFTI_KEYSTORE_PASS`; it checks the certificate matches, publishes `app/nifti.apk` + `version.json`, saves `android/release/nifti-1.3-play.aab`, and redeploys.
- **Old vs new landing tagline:** old "Run your business. Not the daily chaos." / "Orders. Stock. Cash. Under control." New (R98): "Stop chasing utang on Viber." / "Every order, every peso owed and every file in one place, with reminders sent for you."

## 37. Round 100 (Dec 2026)

Files: `dev/src/r100.js` + `r100.css` (app), `r100_land.html` + `r100_land.css` + `assets/hero-owner.webp` (landing), all loaded by `u99b_app.py` (after u99a_app). Edits: is-y colour rules deleted from r86/r87/r88/r89/r90/r97/r99 css; r99.css stock "squeeze" block deleted.

- **Days-left — ROOT CAUSE, DO NOT CHANGE.** Nine different rules across r86–r99 set the "N days left" colour and kept overriding each other. All were deleted (R101 also deleted r87.css lines that stripped chip padding with !important). The ONLY styling is the block marked `DAYS LEFT` at the top of `r100.css`: a solid chip in the bar's own colour (yellow #FACC15 with black text, red #DC2626 / green #16A34A with white text), for Home and the Stock page (`.nf91-dl`). Never add rules elsewhere.
- **Stock page reverted to the R97 look.** The R99 CSS that squeezed the table (word breaks like "Distribut ors") is gone. Only change kept: the "Adjust stock" column is hidden so the table fits without sideways scroll.
- **Today list:** ticking marks the row in place (green check, "Done ✓"); rows never move or regroup (that caused the snap/scroll jump). `nf100TickPatch` updates row, lead and "d of n done" bar without a repaint. Rows have 6px red/yellow/green/blue left borders.
- **Your money strip removed** (the 4 pills carry the sub-lines). On phone the pill label stays one line, sub-line drops below.
- **Month highlights card (`#nf100Hi`)** replaces the graded report card: orders served, customers, items sold (or ₱ sales if toggled), best sellers with medals, growth vs last month, order link + QR. Share popup: Facebook (phone: native share with image; computer: saves image + copies caption + opens Facebook), WhatsApp, Viber, Save picture, Copy caption. `nf98Report` = `nf100Share`.
- **Grow your shop:** bigger popup (860px), short copy, green tags; sidebar item is a normal nav row inside Selling & delivery (`.nf100-gnav`). Order link popup `nf100StoreShare` (FB/WA/Viber/email/copy/QR + send to one customer's chat). "Send order link" chip above every customer chat composer. Invite popup simplified (hero, 3 steps, share row, shops list). "What customers see" is an in-app phone preview (`nf100Preview`), no page jump.
- **Tucked away** moved below "Others" (`nf100TuckLast`).
- **Landing:** hero ("Run your business. Not the daily chaos.", 3 benefit rows, 6 tiles, photo), "What changes for you" (4 illustrated cards), "Quick answers" (5 icon cards), "Start today" (laptop mockup + 4 cards). Old sections stay in the HTML with class `nf100-old` and are hidden.

## 38. Round 101 (Dec 2026)

Files: `dev/src/r101.js` + `r101.css` (loaded by `u101_app.py`, after u99b_app). Landing: `r100_land.html` / `r100_land.css` rewritten for the three lower sections. Edits in place: `r100.js` (highlights card markup, poster rays removed, customer-preview popup deleted), `r100.css` (days-left chip block), `r86.js` (demo 3-item cap skips `#nf99Today`), `r87.css` (2 chip-stripping rules deleted), `r82p.js`/`r88.js`/`r98g.js`/`r99.js` (shorter prefilled messages). DB: `supabase_migrations/2026-12-04-r101-invite-rings.sql` (applied).

- **Landing:** one hidden SVG `<defs>` block (`.nfL-defs`) holds a 3D icon kit as `<symbol>`s (`#nfiOrders`, `#nfiOwed`, `#nfiStock`, `#nfiTeam`, `#nfiPhoneOk`, `#nfiShield`, `#nfiPhonePay`, `#nfiPeople`, `#nfiLater`, `#nfiCart`, `#nfiCoin`, `#nfiCube`, `#nfiChart`, spark `#nfiSpk`). Never `display:none` that svg (gradients stop working). Sparks: `.sp.lf` fan out to the left, `.sp.rt` is the mirror. Section titles are one line (`white-space:nowrap`, size in vw). Start today: tall phone mockup (`.vis .ph`) on the left with 2 floating chips. 5 layout mockups for "What changes": artifact https://claude.ai/artifact/3t48v1Ei8EzoTpHPvtvybA (founder to pick).
- **Today's list ticks only real completions.** Rows Nifti can check (payments, orders, cash, bills, messages, flags, close) have no manual tick: the dashed circle and the button both open the task. A row turns green when it disappears from `nf99Items()` (seen earlier today, stored in `nifti-seen:<biz>:<date>`), or when `nf101Proven` says the job is done (late/due: every person reminded or promised; reorder: today's PO covers every low item). Only `prices` and `focus` (advice) can be ticked by hand. Done rows show a static "Done" chip, not a button. No "Do this first"/"Done" label. Demo shows 5 rows max, in first-seen order.
- **No ray/"shining" icons in the app:** `NF99I/NF98QI/NF100I.spark` now draw a check-in-circle. Rays only on the landing page.
- **Highlights card:** white card, calm green edge, stats row (orders, customers, items, growth), top seller, Share button and ✕ "Hide until next month" (`nifti-hihide:<biz>`). Drawn only by `nf99MoneyPaint` in r100.js.
- **Stock:** no black restock line on any bar (Home or Stock page), legend line removed; Product heading and names share one left edge; restock cell is a small input plus a ring + % (`.nf101-ring`, title explains it).
- **Delivery orders:** both sides have the same full-width green "+ New customer order" / "+ New supplier order" bar.
- **Grow:** calm green `--nf101-g` (#367B56) with white icons; 4 cards (What customers see removed). Share row (`nf100OutRow`) = Facebook / WhatsApp / Viber brand buttons + Email / Copy message / Save QR, via `nf101Share`. Viber on a computer copies the message (viber:// does nothing there). Root fix: `window.open(url,'_blank','noopener')` opened a popup window; r101 wraps `window.open` so noopener-only calls open a normal tab.
- **Invite:** two-ticket hero, 3 equal step cards, link + share row, invited list with counts, search when >6, "See all", scroll box; "How we keep it fair" rules. Server (R101): inviter's own orders don't count; P500+ sales needed; same phone across two invited shops = rejected, same network = held; 60%+ shared customers with the inviter = held; max 5 rewards a month (rest held); max 12 months from invites; banned within 60 days = unused months revoked (`plan_credits.revoked_at`).

## 39. Round 102 (Dec 2026)

Files: `dev/src/r102.js` + `r102.css` (loaded by `u102_app.py`, after u101_app). Landing icon kit: `dev/src/r102_icons.py` builds one hidden `<svg>` of symbols at build time; `u99b_app.py` puts it where `{{ICONS}}` sits in `r100_land.html`. Edits: `r100.js` (poster QR + Save QR were broken: `qrDataUrl` is async and was not awaited).

- **Landing icon kit:** every icon = frosted tile `nkTile` (rose `nkTileR` for "before Nifti") + a lit 3D glyph `nkg-*`. Use `#nk-<name>` for tiled icons and `#nkg-<name>` where the icon already sits on a card (hero tiles). Names: orders, owed, cube, stock, log, noapp, shield, signal, lock, later, cart, coins, chart, report, route, chats, notebook, shelf, tag. Edit glyphs in r102_icons.py only.
- **Landing:** one type system (the hero's Inter: 900 headings, 800 titles) for every section incl. How it works, See it in action, Plans. Hero bolt replaced by the same line sparks (`#nfiSpk`). "What changes" = founder's pick, option 2 (Today → With Nifti rows). Old "Your day, before and after" section hidden. See it in action "What runs out" uses solid days-left chips like the app. Start today phone fits the panel.
- **Today's list:** the tick always works (marks done, Undo). Rows Nifti can verify still tick themselves. Done rows show "Done" + "Open" to revisit. Cash-short and missing-stock flags tick when every day/item is resolved. The briefing popups' "Mark as done" ticks the same row.
- **Cash short = one state:** resolved when the day is settled on the drawer (reviewedAt) or explained in the cash-short popup; doing either does both (`nf102CashResolve`). Cash drawer day = small popup `nf102Day` (numbers, status, "What happened?" chips + Resolve, Fix the count, sales folded).
- **Utang popups (late/due):** top strip (paid in full / reminded / still owing / collected), "Closed out today" list after each payment, paid-off rows leave the list, "Reminded today" chips.
- **Stock:** Days left is its own column; restock shows "N% of total" and updates as you type; fixed table layout (no sideways scroll).
- **Deliveries:** table # · Customer · Item (numbered) · Qty · Order No. · Amount · Where, left aligned. The two tiles + driver strip are one run card (stops x of y top right, segments, money collected, Count cash / Map / Every stop).
- **Grow:** every share row starts with "Send QR + message" (`nf102ShareBoth`: phone share sheet with QR file + text; computer copies QR image + text together). Order link popup shows the editable message + QR. QR poster: same button. Back button in popups is a full-size pill.

## 40. Round 103 (Dec 2026)

Files: `dev/src/r103.js` + `r103.css` (loaded by `u103_app.py`, after u102_app). Edits: `r100_land.html` (hero restored to the R101 version; only the bolt changed), `r100_land.css`, `r102_icons.py` (new icon style), `r90.js` (old pastel calendar painter retired).

- **Hero = R101 hero, do not restyle its icons.** Only change: the lightning bolt is drawn flat in the sparkles' yellow (#FACC15, rounded corners, no shadow). Benefit icons and the 6 tiles are the original ones.
- **Landing icons (What changes, Quick answers, Start today, phone):** thin duotone line icons on a 24px grid in a soft round badge (green for Nifti, rose for "before"). Edit in `r102_icons.py`.
- **Start today phone:** sized by its content (status bar, header, 2 cards, Today list, bottom tabs), never cut; chips sit outside the phone.
- **Today's list colours = urgency:** red = urgent, yellow = waiting on you, green only when done (`nf99Row` wrapper in r103).
- **Count the cash:** every way into a day opens the small `nf102Day` popup (calendar, "See every item sold", Walk-in sales day panel). The day panel ends with green buttons "Resolve this day" / "See every item sold". The old full sheet (`#mhSheet`) is capped to a centred 860px popup. Calendar: one strong colour per person (top edge + solid initials), white days, solid result chips, "Who counts" legend.
- **Stock:** column-hide minus drawn centred. **Team activity:** 4-column grid, What/Who left, Kind/Time centred. **Deliveries:** even columns, Order No./Where centred, "still to collect" pill white with black text, empty money bar white.

## 41. Round 104
- New: dev/src/r104.js + r104.css (loaded by u104_app.py, after u103_app). sw.js cache nifti-app-v104.
- Today list: nf101List wrapper puts red rows first; legend (Urgent / Waiting on you / Done) injected into nf99TodayHtml; bigger counter; done rows #E3F8EA.
- Count the cash calendar: nf104Cal rewrites #mhDrawer day cells into status cards (weekday, big date, PIC name, divider, icon + OK/Short/Over/Not counted) and adds .nf104-sum (4 cards: All good/Short/Over/Not counted, "on N days", % of month). nf103CalPaint now calls nf104Cal. Old .nf75-cs pill row hidden. .nf104-sum/.nf104-run added to NF86_CAP_SKIP.
- Order journey: root cause was nf91TlPaint bailing while the modal was hidden (r91.js). openOrderDetailModal wrapper paints it at once.
- Every popup close (.sl-x, .nff-x, .nf20-x, .sr-x, #mhSheet .x …) = white circle, red X.
- Stock: "Restock level" header; arriving pill on two lines (r44.js adds .nf104-eta); restock small text always "N% of total" (r94.js).
- Deliveries: nf95RunCard redesigned (stops list left, money box right with white-empty bar). Table Qty/Order No./Amount equal and left-aligned.
- Landing: hero tiles use kit glyphs (nkg-*) in mint tiles; new route glyph; What changes rows rewritten in parallel (icon, title, line, pill .r/.g, no dot), centred larger headers; See it in action restyled (single row of tabs, one clean card).

## 42. Round 105
- New: dev/src/r105.js + r105.css (u105_app.py, after u104_app). sw.js cache nifti-app-v105.
- Pay QR (nf83Qr → nf105PayQr): shows the OWNER'S OWN GCash/Maya/bank QR (payment_methods[].qr). Nifti never holds money. Builds a shareable picture (shop, "Scan to pay", QR, account, amount). Buttons: Copy QR picture (ClipboardItem image/png; falls back to saving), Send on Viber or other apps (Web Share with the image file), Save picture, Change my QR (upload, resized jpeg, saved via savePaymentAccounts). No QR yet = add-your-QR panel. Demo shows a SAMPLE-stamped QR. The bill link (#st/…) is optional under "Also need the bill link?". Inputs carry data-nf-cam="1" so r7_avatar doesn't add a camera button.
- QR audit: order-link / store / poster QRs open the shop's own order page (storeUrl → s/<slug>) — correct, they're for ordering, not paying. Plans page QR is Nifti's own (subscriptions). Store checkout + statement page already show the owner's own QR.
- Cash calendar: day cards show "Short −₱X" / "Over +₱X", bigger text. Summary cards in the founder's layout (icon | title + on N days | divider | % + of the month); over % = #FACC15; 2 per row under 1240px container width.
- Day view under the calendar (nf30DayHtml wrapper): header (date, chip, counted by), 3 pills (Total sales = should be in drawer, Collected, Short/Over/Matched), "Daily breakdown" card (Counted/Difference rows removed), buttons centred below.
- Expenses: demo rent now lands on the 1st of the current month (books_core rD) so "Where the money went" keeps several labelled segments; segments 5–14% show a % tag. Edit/Remove/Approve/Send back are same-size pills.
- Payments "Biggest first": fixed 96px amount column so bars start on one line. Prices: package size to the right of the price (nf105Units, unit from bkUnitOf / nf92Unit). Deliveries run card money box larger. Delivery orders New order buttons solid #1F6B45. Stock: arriving pill without truck icon, date same blue/size as qty; status pills 16px.

## 43. Round 106
- New: dev/src/r106.js + r106.css (u106_app.py). sw.js nifti-app-v106.
- Pay QR popup: "Send in Nifti chat to <name>" (matches the chat by name) or a chat picker. nf106QrToChat sends the QR picture as a chat attachment (pendingAttachment + sendMessage; r29 uploads it to chat-files in real accounts), then the text. renderThread wrapper turns image attachments sent from Nifti into pictures.
- Walk-in: calendar cards centred ("All OK"), Today badge on the top edge, Over in #FACC15 with a black outline (cards + summary %). Day view pills: bigger words, subtext on the right, tinted line icons. "See every item sold" → nf106Items(k): totals + item table (Item/Qty/Paid with/Amount) + paid from drawer. The resolve popup's empty "Sales that day" box is replaced by that button. Demo days that only kept totals show a sample split (+ "Other small items") so the list adds up.
- Expenses: no "about ₱X a day" line; bigger table, tighter columns; spend comparison as a red/green card with an arrow; approval rule shown as "Your setting … Edit"; "N entries shown" counts the rows actually shown; Waiting for your OK at 17.5px.
- Payments: duplicate bar removed (the 3 boxes carry it), bold box labels, equal 3-column supplier stats, bigger Biggest first. Money overview side cards + lists bigger.
- Find customers: demo leads are pet businesses; cards equal height with a match ring ("Buys 2 of your items"), Hot tag for big buyers.
- Prices: unit beside the price on both sides at 17px. Plans: shorter outcome-first lists (NF26_PLANS), "Without Pro/Business …" loss line, duplicate beta banner hidden, Pro card lifted.

## 44. Round 107
- New: dev/src/r107.js + r107.css (u107_app.py). sw.js nifti-app-v107. Options artifact (5 each: See it in action, Payments, Expenses, Money overview): https://claude.ai/artifact/LaL6pb3zx3jC4GBxcQp84x — waiting for the owner's picks.
- Menu (NF20_GROUPS): top Home/Messages/Team; Selling (Delivery orders, Walk-in sales, Deliveries, Online store, Returns, Find customers); Stock & prices (Stock, Prices & profit); Money (Money overview, Payments, Expenses, Payroll); Checks & forms.
- Track this order: renderBuyerTrackView adds a green status hero with a 5-step tracker + ETA; demo tokens (#o/demo…) render a sample order; order popup shows "Send <name> a tracking link" on customer orders (shareTrackingLink).
- Supplier price lists: Find suppliers (demo) = pet suppliers with price-vs-yours, Follow prices / Ask for a quote; Prices & profit buying side "Price lists you follow"; selling side "Share your price list". Follows kept in localStorage nf107-follow (demo-level; real follow needs a backend table).
- Payments: top 3 boxes are clickable ("See who ›") and filter/scroll to the list; the repeated tiles in Who owes you and the duplicate supplier total block are hidden; Cash/bank steps show the note on the right.
- Money overview: book cards tinted with icons; popups wait for the ledger, ledger popup wide; Worth a look lists real cost increases. Side cards: label left, number right.
- Expenses: cleaner table (heavier header, last-month column shaded with a divider, thin bar, no labels on the bar), 2-row setting with bigger Edit, Waiting for your OK at 18px with a green count pill.
- Walk-in: Over % plain black; "Not counted" → "Missed". Deliveries demo run collected ₱4,500; plural units. Prices unit 20px. Landing How it works: deep green hero-style band, yellow accents, bolt.

## 45. Round 108
- New: dev/src/r108.js + r108.css (u108_app.py). sw.js nifti-app-v108. Options artifact v2 (How it works visuals, See it in action storytelling with all 6 benefits, full mirrored Payments page, 3 Expenses comparison tables): https://claude.ai/artifact/LaL6pb3zx3jC4GBxcQp84x
- IMPORTANT CSS gotchas: (1) `html[data-ty] #view-app :is(small, …){font-size:max(14px,1em)!important}` has an id, so every <small> override needs `html[data-ty] #view-app …`. (2) u99z_scale snaps app font sizes to 14/16/18/24/28/36 — 20px becomes 18px. (3) On Payments the CUSTOMER column is `.nf-half-supplier` and the SUPPLIER column is `.nf-half-buyer`.
- Payments: Owed to you → side-outline boxes (Late/Due/Not due) → the people list right under (flex `order`, no DOM moves); duplicate Who-owes-you header/tiles and Biggest first hidden; supplier side mirrors (boxes → Bills right under) with a note "₱15,400 already paid, waiting to confirm → you owe ₱97,496" (that's the ledger vs Payments gap). nf86 demo trim runs right after a page draws (fewer jumps).
- Cash register import (Walk-in sales → "Using a cash register?"): pick register (Loyverse/UTAK/StoreHub/Square/others/sheet), drop CSV/XLSX/ODS (SheetJS 0.18.5 from cdnjs, lazy) or paste rows, auto column match (remembered per register), preview receipts, skips already-imported receipts (note "Register <no> · <date>"), writes downstream_sales grouped by receipt, Undo. Sample file button for demo.
- Walk-in: Pending (was Missed/Not counted); past pending days open with "Count it now" (CC.day=k, form shows there) or "No sales this day" (saves a count with note "No sales this day"; card reads "No sales"). Today card: solid green border + TODAY badge. Over text plain black.
- Shipping routes = old Deliveries (menu + page title). Prices: price lists you follow removed, unit 24px, no % on profit card. Money: side cards 18/28px, month picker centred. Expenses: bar labels back, palette without brown (NF82_COL). Landing How it works back to light; Play again hidden; progress lines green.

## 46. Round 109
- New: dev/src/r109.js + r109.css (u109_app.py). sw.js nifti-app-v109. Local tests: Playwright serves the repo through request interception (scratchpad srv.js), no local server needed.
- Payments: the "already paid, waiting for supplier" note is gone; tiles line up across both columns. Supplier bill rows with an unconfirmed payment get a yellow edge + "Not confirmed yet · N days" pill and a "They confirmed" button (popup: how they confirmed, optional proof photo stored as small JPEG on the payment, Copy message / Send on Viber to ask first). Marking sets confirmStatus confirmed + confirmedBy 'buyer' + confirmVia, logs order history, undo restores the invoice. Tiles filter in place (no scrolling): customer tiles keep scroll, supplier tiles hide bill rows by due bucket (pg.dataset.nf109bf).
- Cash, bank & deposits: only the 3 big steps (small tab row removed, numbers removed, text left). Green count circle on the right = items to act on (✓ when none). Step 3 shows the unmatched list in place with "Match my statement" (no popup). Bug fixed: the ↓ arrow between steps swallowed clicks (pointer-events none). Demo counts/amounts match the rows shown. "Payments, last 30 days" tab dropped (same data lives in Payments to confirm + order history).
- Expenses · Where the money went: Kind / This month / Share only (core change in r85.js nf85Where), comparison box removed.
- Money overview side cards: labels 24px centred vertically ("Total sales", "Total profit"), figures 28px; loss month = 2 rows (title + figure, then "Biggest cost: Repairs ₱42,000"). Side column min 400px on wide screens.
- Menu groups: Sell & deliver · Stock & pricing · Money in & out · Taxes & checks (r107.js).
- Landing See it in action header: hero type (900 weight, -0.035em, #0B0F14, green #15803D), subtitle 700, pill in sentence case. How it works untouched.
- Walk-in cash register: slim bar at the top of Walk-in sales (order:1 inside #bkSalesBody). Before setup "Connect my register"; after the first import "<Brand> connected · last brought in … · Up to date / Yesterday not in yet" with Bring in sales + Settings (disconnect with undo). Google Sheet link (gviz CSV, sheet must be shared "anyone with link") auto-syncs new receipts when Walk-in sales opens (every 10 min max, dedup by note "Register <rc> · <date>"); if the columns changed, the check-columns step opens. Drop a CSV/XLSX anywhere on Walk-in sales. Brand chips in an even grid, upload box centred. State in localStorage 'nf109-reg-<business id>'.

## 47. Round 110
- New: dev/src/r110.js + r110.css (u110_app.py); landing styles appended to r100_land.css. sw.js nifti-app-v110.
- Monthly Summary is a menu page again (Money In & Out → after Money overview, page id 'ledger'). Tabs: What you own and owe (default) · Every peso · Worth a look. "At a glance" removed (repeated Money overview); the 'summary' tab now shows only Worth a look. The 3 "Your books" cards on Money overview are gone (nf90Books is a no-op).
- What you own and owe = nf110BsHtml (replaces lgBsHtml; original kept as window._nf110BsOrig inside "Show the accountant's version"): You have − You owe = Yours, a plain sentence, grouped lines with one-line explanations (tap = ledger), then "How you got to ₱X" (started with + profit/loss − owner took = yours, with a ✓ check).
- Menu: group headers Sell & Deliver · Stocks & Pricing · Money In & Out · Taxes & Checks; every item title case; Stock → Stock Levels; discover → Find Partners (customers and suppliers). Labels are set at the source (NF20_GROUPS + NF43_NAV); r108/r100 renamers updated to the same text. DO NOT title-case nav text in the DOM: it ping-ponged with other renamers and caused a hot loop (thousands of mutations a second).
- Payments: supplier bills render as cards with the same classes as customer cards (nf85-pc): due date, "You paid ₱X", yellow "Not confirmed yet · N days", amount right; equal-width buttons: Pay + Order details, or Order details + They confirmed when waiting. Table hidden. Tiles filter the cards. "See every payment received in the last 30 days" under Payments to confirm opens a popup (demo shows 3 and its totals match).
- Expenses approval setting: 2 rows (label, then "Ask me first when staff spend ₱2,000+"), outlined Edit.
- Home: cash register strip under Today's list (Connect / Bring in yesterday's sales / up to date), not a list item.
- Cash register wizard (nf108Pop replaced): 1) pick register (big tiles, "No register" → New sale or paste) 2) plain numbered steps per brand + Choose the file + "Send the steps to whoever helps you" (copy/Viber) + phone tip (Share → Nifti) + Other ways (Google Sheet in 4 steps, paste) 3) check: totals, 3 receipts, columns hidden unless needed, Bring in. First import shows a Connected screen. Later: 1 tap + pick file. Share target: a CSV/XLSX shared to Nifti opens the register check when a register is connected (or the CSV header looks like sales); otherwise the Viber import as before.
- Landing See it in action: "Watch your shop run itself." with hero yellow underline; left stories rail (6 cards: icon, name, result) with yellow progress bar while auto-playing (7s); right big screen with pop-in result bubble and sliding notification; paragraphs and bullet lists hidden. Selectors use #mkShow.nf110-show to beat older 2-id rules.

## 48. Round 111
- New: dev/src/r111.js + r111.css (u111_app.py); landing additions in r100_land.css. sw.js nifti-app-v111.
- Have & Owe (menu Money In & Out → "Have & Owe", page id 'ledger', title "What You Have & Owe"): replaces the Monthly Summary tabs when not in accountant mode (renderLedgerPage wrapped; window._nfAcct=true shows the old books, link at the bottom, "Back to the simple view" link returns). Have = cash (1000+1010+1020) + customers owe (1100) + stock (1200). Owe = suppliers (2000) + unpaid bills (2050) + credit card (2060) + VAT to pay (2100 − 1400, never below 0) + contributions (2300+2310). Staff advances, input VAT and 2307 credits are not shown. Compare vs yesterday / last week / last month, 30-day have/owe chart, each line opens its source (top customers, top stock by value, supplier bills, VAT math).
- Payments: the whole page draws in one go (renderCollectionsPage wrapped to run nf93PayTheme and the card helpers before paint; the "Owed to you / You owe suppliers" boxes used to pop in 100 ms later and push everything down). Cards on both sides: name + one big status pill (16px), amount 28px, caption under the amount (customer: kind; supplier: "₱X paid" or "you owe"); supplier waiting = "Awaiting OK" pill + "✓ They confirmed" button. Details buttons are green.
- Money overview · Costs vs last month: only the difference, light red (#F87171).
- Sidebar: equal space above and below divider lines (nf20-g margin/padding 10px, header margin 0; Others block adjusted).
- Prices · Change your selling prices: bigger text everywhere; date input + quick buttons on one row (start and "back to usual price", presets shortened to 1 week / 2 weeks / Month end); sale toggle box light blue.
- Cash register setup: steps always visible (also after the first import) with icons; "Someone else handles the register?" shows the exact message before Copy / Send on Viber; "My sales are in a Google Sheet" has its own screen explaining how it works (staff/register adds rows → share link once → Nifti adds new sales each time Walk-in sales opens; never twice) and a 4-step setup; after linking a "what happens next" screen; the bar shows when the sheet was last checked. The sync runs in the user's browser when Walk-in sales is open; no Nifti staff work and no server job.
- Landing showcase: stage fixed at 660px for every feature; notification floats top-right and the result bubble bottom-left over the screen (no longer below it); phones zoomed to fit; rail icons are white round badges with a soft shadow like the "With Nifti" column; title 32–44px, result number 38px.

## 49. Round 112
- New: dev/src/r112.js + r112.css (u112_app.py); landing additions in r100_land.css; sw.js nifti-app-v112.
- CASH REGISTER AUTO-SYNC (server, works with the app closed): tables public.register_links (per business: kind 'gsheet' | 'loyverse', sheet_url, col_map, last_sync_at/status/new/error, cursor_at; RLS = my_business_ids()) and public.register_tokens (Loyverse access token; RLS on, no policies, revoked from anon/authenticated = server-only). RPCs register_save_token(link, token), register_sync_now(link) (members only), register_kick_sync(link?) (server only, posts to edge function with app_secrets.dispatch_secret). Cron 'nifti-register-sync' every 15 minutes. Edge function register-sync (verify_jwt false, checks x-dispatch-secret; source dev/edge_functions/register-sync.index.ts): gsheet = gviz CSV of the shared sheet + confirmed columns; loyverse = GET api.loyverse.com/v1.0/receipts since cursor (7 days on first run), skips cancelled/refunds. Dedup key = note "Register <receipt> · <date>"; created_by_name 'Cash register (auto)'. Tested: 403 without secret; cron/kick round trip returns ok. Not yet tested against a real Loyverse account or real sheet (no test business).
- Client: brands Loyverse (Auto), UTAK, StoreHub, Mosaic, Peddlr, Square, Shopify POS, iChef, Another register, No register; Loyverse "Connect once" screen (token pasted once, stored server-side, first sync runs immediately and reports result); Google Sheet link becomes a server link after the first check; browser-side sheet polling disabled for real accounts; Walk-in bar shows "automatic · last check · N new" or the error with Fix; disconnect disables the server link. Sample import no longer marks a register as connected. File-based registers: nudge is weekly ("one file covers the whole week").
- Popups (order detail and every sl-modal/share-modal) stay invisible until their content stops changing (90 ms quiet, max 400 ms), then fade in: no more content jumping in after opening.
- Have & Owe: no compare chips, no have/owe bars, no trend chart, no change bubbles on lines; hero cards show the change vs yesterday big on the right; several lines can be open at once; supplier breakdown subtracts money already sent (matches the total).
- Payments: supplier list aligned to the customer list (same top and width, measured), all card buttons 42px.
- Prices: picked dates written in words beside "New price starts on" / "Back to the usual price on" (blue).
- Landing showcase: no floating notifications; phone screens without the boxed frame, larger, result bubble to the right of the phone; rail subtext replaced by punchy benefit lines, bigger.
- Shipping options artifact (5 looks for "orders ready to go out"): https://claude.ai/artifact/SbxzayJNqCgc3D5B1QcGkY
- Fixed loops: Have & Owe title/subtitle (now set via NF43_TITLE/NF43_SUB/PAGE_DISPLAY_NAMES) and Home register strip (insert only when missing).

## 50. Round 113
- New: dev/src/r113.js + r113.css (u113_app.py); landing additions in r100_land.css; sw.js nifti-app-v113; new folder landing/ (real app screenshots, .webp, copied to _site by the workflow); templates/nifti-sales-sheet.xlsx.
- Home · Who owes you: the 3 total tiles are gone; the colour columns (Late / Due in 7 days / Not due yet) open inline under the column with Show more (no popup). Columns use auto-fit (min 300px) so nothing clips on 900–1200px screens. Card buttons wrap instead of spilling.
- Home · money pills: label on row 1, amount + subtext together on row 2 (grid areas).
- Grow Your Shop is its own page (page id 'shopgrow', section#page-shopgrow, appPages): hero, order link with Copy + share row, 3 cards (QR poster, Invite a shop, Month highlights). nf99Grow → go('shopgrow'). Paints once per visit (an older version re-rendered forever because nf100OutRow makes random ids).
- Cash register · Google Sheet: "No sheet yet? Use ours" card with a preview, Download the sales sheet (templates/nifti-sales-sheet.xlsx: Sales tab first, headers Date | Receipt no. | Item | Qty | Price each | Total (formula) | Paid with (dropdown), green header, frozen row, How to use tab) and the import steps; "Using your own sheet? It works if…" rules (header row, one row per item, other tab → open it before copying the link, fix mistakes in Nifti). Server and client column matching already accept these headers.
- Have & Owe: compare chips back (Yesterday / Last week / Last month / Pick a date) and the hero shows "Dec 8: ₱X" beside the change; numbers aligned on one right edge (tabular, fixed value column); bigger text. The accountant's full-books view is removed (window._nfAcct is forced false) because it showed different totals; replaced by a big "For your accountant" card: period chips + downloads (Profit & loss, Balance sheet, Cash flow, Every entry, Trial balance) via lgExport.
- Prices & profit: picked-date words are green.
- Landing · See it in action: active rail text white again; result bubble removed; visuals are real screenshots (landing/stock, owed, routes, buying, store, books .webp), centred against the rail; height stays 684px for every tab. To refresh them, capture from the demo at deviceScaleFactor 2.
- Phone fixes: supplier chat header (filter buttons were off-screen; #threadHeadInfo min-width), Have & Owe padding, template card button, storefront "Sale" tag without a date. Demo chat no longer mentions angle bars.
- Shipping label phone options (5): https://claude.ai/artifact/SbxzayJNqCgc3D5B1QcGkY (version 2).

## 51. Round 114
- New: dev/src/r114.js + r114.css (u114_app.py); landing/pricing additions in r100_land.css; sw.js nifti-app-v114. Edge function register-sync v2 (falls back to the first tab when the pasted link points at a tab with no sales columns).
- Landing See it in action: the stage had zoom 1.24 (blurred every screen); now zoom 1 and screens are captured at the size they show (desktop shots from a 1000px viewport, phone shots cropped to 390x560 and shown in a 330px frame). landing/*.webp refreshed.
- Pricing page (#view-pricing.p2-nx, built by nf114Pricing on navigate('pricing')): features-style hero (bolt, yellow underline, benefit card, Get Started / Try Demo, "Your Nifti bill ₱0" visual), plan cards restyled with icons, dark-green "Try it first" demo band after the plans, section tags/headings like the features page.
- Home Who owes you: Record payment (later bucket) was dead (nf83Open targeted an old layout) → nf114Pay opens the person's popup and the payment box; green. "Someone owes me" opens the utang form titled "Someone owes you money" (not the general importer). Every button tested by label.
- Header pills everywhere (.nf43-pill): 52px icon spanning the rows; title 18px; amount 28px; extra line 16px under the amount, aligned with the title (on phones beside the amount).
- Phone: the closed sidebar's shadow no longer shows on the left edge. Have & Owe lists stack below 1200px.
- Have & Owe: comparisons in words ("▼ ₱84 less than yesterday (₱844,558)"); Pick a date opens the calendar (showPicker); accountant tiles open on-screen reports (P&L, Balance sheet with VAT note, Cash flow, Every entry, Trial balance with balanced check) with period chips, report tabs and a separate Download for Excel button.
- Grow Your Shop: landing-style hero art and headline; share buttons white with brand-coloured icons, main actions solid #1F6B45; all three sub-popups checked.
- Google Sheet: template rebuilt (NO sample rows — the R113 file had 3 that would have been imported as sales): green header row protected by validation, yellow "type here" boxes, light-green Total formula, notes on every header, date/number/list validation, Excel sheet protection, How to use tab second. In-app: 5 illustrated steps (get the sheet, colours, do/don't, share dialog, paste). NF114_GSHEET_COPY in r114.js: put a public template sheet ID there to turn step 1 into "Open my ready-made Google Sheet" (Make a copy link).
- Shipping label options v4 (3 mini-label colours + 3 receipt versions, phone + desktop): https://claude.ai/artifact/SbxzayJNqCgc3D5B1QcGkY

## 52. Round 115
- New: dev/src/r115.js + r115.css (u115_app.py); landing/pricing in r100_land.css; sw.js nifti-app-v115; landing/home.webp. DB: register_links.sync_state (jsonb). Edge function register-sync v3.
- One red for text: u115_app.py rewrites every CSS `color:` red (B42318, B91C1C, D92D20, …) to #DC2626 at build time. Backgrounds/borders/fills/strokes (pills, badges, icons) keep their reds; orange/amber status colours are untouched.
- Landing See it in action: screens display at exactly their captured size (desktop 708px wide, phone 390px in a 408px frame), no transforms/animations on them (sub-pixel translate blurred them), real width/height attributes, ?v=115 cache-buster. Stage stays 684px tall on every tab.
- Pricing (nf115Pricing after nf114Pricing): centred hero with beta badge, "Pay ₱0 during beta" and a 3-plan price strip; plan cards get coloured header bands (Free light, Pro green, Business deep green) and a matching icon per feature (NF115_FI keyword map) instead of checkmarks; "Compare every feature" and "Quick answers" removed; "Try it first" moved to the bottom, light, with a sharp 1:1 phone screen (landing/home.webp).
- Grow Your Shop: centred page (max 1120px); hero shows a real QR poster for the shop (qrDataUrl of the store link) beside the real storefront screen; no cartoon art.
- Google Sheet safeguards: (client) wrong links caught before reading (Excel file in Drive/rtpof, Publish-to-web, Docs/Slides/Forms, non-Sheets); preview drops lines with no price, Qty 0 or a date after tomorrow and says how many; (server v3) same skips, plus today's new receipts are held one 15-minute cycle until unchanged (sync_state.pending hashes) so half-typed receipts are never imported; status bar shows "N from today added in 15 min" and "N lines left out". Guide step 3 explains this and "never delete or change a line Nifti already added".
- Have & Owe accountant reports: green / black / red per row (P&L income and profit green, costs red; balance sheet have green, owe red; cash flow in green, out red; journal and trial balance debits green, credits red, balanced check green) with a small legend.
- Shipping routes: orders ready to go out are yellow-tape labels (TO · #order, customer, total; items with units; map link) in the same auto-fill grid as the lanes below; each label has Send it (sends that order to the chosen rider/day via nf75AddStops) and Details (order popup); the bottom button becomes "Send all N" only when there are 2+.
- Backend checks this round: all 18 cron jobs 0 failures in 2 days; no orphaned sales/links; every public table has RLS; the 39 anon-callable functions are the intended public link/store/device endpoints; 3 functions given a fixed search_path.

## 53. Round 116 (r116.js / r116.css / u116_app.py, sw v116, register-sync v4)
- Landing nav: Features / Pricing are one pill group, 17px on every page; the current page is a white pill with a green dot.
- Pricing: hero shows a 3-step beta timeline (Today / While in beta / Before the beta ends) in place of the old price strip. "Worth it" replaced by a live calculator "What slips through every month?" (cash short per day x26, lost sales per week x4.3, unpaid utang per month; yearly x12). Phone layout uses full width.
- Grow: "Copy link + message" button (dashboard green) copies message + store link (no image download); the right side flips to "✓ Link and message copied" for 3.5 s.
- Google Sheet / register import: one rulebook in app (nf108Sales in r116) and server (register-sync v4): rows without a receipt no. are keyed by content ('L' + djb2(date|item|qty|price) + '-' + nth), so inserted/deleted rows never duplicate; a date column with any 13/05-style value is read day-first; minus Qty = return, left out and counted; blank price, Qty 0 and dates after tomorrow left out. Preview ("Check and bring in") shows these notes below the data (the R115 skip note was hooked to the wrong step and never showed; fixed). Receipts shown as "Sale" not the internal key.
- Header tiles (nf43-pill): no empty third grid row when there is no sub-line, so text sits in the vertical middle. Page-title "What's this page?" and "1-min tour" pills are both 38px.
- Accountant reports (Have & Owe): summary tiles on every report; P&L has a previous-period column. "This month"/"This year" compare like-for-like (Dec 1–10 vs Nov 1–10), never a partial month against a full one. Amounts right-aligned (a site-wide table rule was centring them), one number format ("− ₱1,234", "₱0" in black). Phone: each row is a card, label left, amount right. Checked: P&L adds up, balance sheet difference 0, trial balance debits = credits, cash-flow end = balance-sheet cash, Home/Money Overview figures match. Money Overview nets extra cash found against expenses; the P&L lists it as Other income (note explains).
- Shipping routes ready box: big count tile + chips (goods value, items, stops); rider and day are tap chips (initials, name, role) that drive the hidden #nf76Rider/#nf76When selects; a line says "Mark takes this order today."
- Order popup jitter root cause: the popup began fading in at ~64 ms while the timeline, avatar and "more" pane were still being added until ~250 ms. nf116Hold keeps #orderDetailModal at opacity 0 until no change for 90 ms (max 450 ms), then one 180 ms fade.
- Order popup steps: required inputs show a yellow "Needed" pill that turns into green "✓ Done"; dots above the green button ("1 more to fill" / "All set"). Tapping the locked button no longer draws a black ring or shakes: the step glows yellow and a yellow bubble says what to do, then fades.
- Backend: register-sync v4 deployed; 18 cron jobs, 0 failures in 48 h; insert/update policies on core tables all scoped to my_business_ids()/auth.uid(). Only 1 auth user and 1 business exist (the owner's): pilot users have not signed up yet.

## 54. Round 117 (r117.js / r117.css / u117_app.py, sw v117, register-sync v5)
- ROOT FIX for "screens shake / adjust after they appear" (all pages, tables, popups): ~80 page-tidy timers (setInterval 300-2000 ms) re-edited content after it was painted. u117_app.py records every such timer in window.NF_TIDY (a setInterval hook at the top of the main script); r117 runs them all in the SAME microtask pass as any DOM change (MutationObserver -> queueMicrotask), before paint. Phone card-tables (nfCardTables), avatars and lane tabs run in that pass too (they used to wait a frame). Loop-breaker: a tidy step that changes the page on 6 passes in a row is skipped in this pass (NF_TIDY_OFF) and reset on each page change. New decorators: make them idempotent; they will be picked up automatically.
- Order popup root cause: card opened 560px wide and a 500 ms polling timer (nf89PoDecor) widened it to 1160px; timeline/photo grid/avatars came from timers; R112 + R116 "hold until settled" layers added ~400 ms. Now: width fixed in CSS from frame 1, nf117OdSync runs all decorators synchronously after openOrderDetailModal / nffRender, holds removed, 140 ms fade. Text: regular text weight 500, min 16px (labels 15px), back link and item summary 17px (nf117OdType, same pass).
- Accountant reports: nf114Tbl builds data-labels + phone card class itself (no second pass), colgroup = even columns, 19px text; report open scrolls instantly (nf117Top); P&L last row "Net Profit/Loss". nf91BooksTidy (1.2 s text rewriter) was the oscillation source; it now runs in the same pass.
- Never jump to top after an action: capture-phase click guard restores scroll if the same page jumps >300px up within 1.2 s after a resolve/confirm/save/... button. renderCollectionsPage keeps scrollY.
- Payments: confirming a row keeps it in place as a green "✓ Check cleared · done" card (NF117D) until you leave the page. "See all payments received" opens an in-page All payments view (#nf117Ap): search, When/Status/Paid by chips, month groups with totals, 40 per page + Show more, Download for Excel. Old 30-day popup and its link removed (nf110AllPays/nf110AllPaysLink now point here).
- Shipping routes: stat cards (goods value / items / stops) with icons; who/when box tight (flex-wrap nowrap fixed a column-wrap height bug); confirmation is a solid green card "READY TO SEND · Mark takes this order today · Thursday, Dec 10" that pops on change.
- Grow: social buttons removed; right column QR card (shop name, 230px QR, link) with Share QR (Web Share with image), Copy QR (image to clipboard; falls back to link), Save image, Show to a customer (full-screen QR), Print poster (nf98Kit). Copy link + message text all white.
- Pricing: calculator replaced by "Your beta receipt" (receipt with PAID stamp, ₱2,990/month vs ₱35,880/year saved); Try it first uses a built-in HTML dashboard mock (no image); "Opens in seconds" removed; plan heads equal height (nf117PlanEven) with "Save ₱990/month in beta"; Free head soft green; "Without Pro/Business" amber callout; "Everything in Free/Pro, plus:" dark green ribbon; all green CTAs #1B6B40 (source gradient replaced).
- How it works: progress tracks visible from the start (outlined pills, status dots, black labels).
- Google Sheet (app + server v5): numbers read from any text ("2 pcs", "P150", "₱150.00 each"); blank price uses the Stock price; item names matched to Stock ignoring case/spaces/punctuation; more column names; line key without receipt = date + item + nth that day (fixing price/Qty never duplicates). Guide shows "Also fine" instead of "Not this" and "Made a typo? Fix it in the sheet".
- LAUNCH_CHECKLIST.md added (step-by-step pilot launch).

## 55. Round 118 — no jump to top anywhere; guided Getting started; user-error fixes
- **No jump to top (global, r118.js §1):** a capture click listener on every page records scrollY, page id and the first two visible h1/h2. For 1.6 s (longer while a popup is open) a rAF loop puts scroll back if it drops >200 px on the same page. It stops when: the page changes, the headings change (a sub-page opened, top is right), or an intentional move happens (`scrollIntoView`, `focus()` of an off-screen field, `nf117Top`, `nf117ApOpen/Close`, `nf82ScrollTo` all call `nf118Allow`). Nav-ish buttons (open/see/view/back/→) are exempt. Tester: scratchpad `jump.js` clicks every button lower than 700 px on 21 pages; it found Orders "Pay link & QR" and Store "Set" jumping before, 0 after.
- **Getting started (r118.js §2, r118.css):** replaces the old Start here look (same data: `nf82Steps`, plus a bonus `qr` step). Chapters: Set up your shop / Your first day / Bonus. Up-next card with a scenario line and **Show me how**, which runs `nf118Do(k)`: opens the right place and spotlights each real button in turn (4-panel dim so the target stays clickable; advances on the click or on Next). Guides: sale (desktop via + Create, phone straight to the counter), items, utang, pay, remind, team, qr. `guides.js` checks every target is found on desktop and phone.
- Level badge (Just opened → Open for business → Running smooth → Shop pro), progress ring and bar, confetti + "Nice! X is done · Keep going" popup on each newly done step (`nf118Check`, keys remembered in localStorage `nf118-cel:<biz>`; first visit only records, no confetti).
- Green **Getting started** button bottom-left on every page until the basics are done (hidden on Home while the card shows; × hides it; name menu → "Getting started guide" and Settings bring it back — the old toast promised a name-menu entry that did not exist).
- New shops: the card sits first on Home. `NF118_FIRST` is read by both `nf82StartPaint` (r82o.js) and `nf99TodayPaint` (r99.js) so they agree on the order and never move each other.
- Welcome popup step 3 now ends with "Show me my first step" (straight into the first guide).
- **User-error fixes:** walk-in sale with nothing picked shows "Tap an item above to add it…" (button was silently disabled); adding items with no selling price asks once ("tap Save again to add now and price later") instead of saving ₱0 items silently (r82x.js).

## 56. Round 119 — Messages upgrade, pricing polish, first week, bottom switch
- **Messages room (r119.css):** `.msg-thread` is a 10-row grid: head(1) · New order/Order link + order tabs share row 2 (tabs drop to row 3 on phone) · filter(4) · order summary(5) · pinned strip(6) · thread(7, 1fr) · sim(8) · route bar(9, slimmed) · composer(10). Header is one row (files/notes/search are icon buttons). The "Send order link" strip above the composer (r100 `.nf100-olc`) is gone; Order link stays in the header. The Viber Android note has an × (localStorage `nf119-vbx`). Thread height on a 900px laptop: 177px → ~380px.
- **Quick replies (⚡ in composer):** Taglish defaults for customers/suppliers, your own saved replies (`books_settings.nf_qr`, ≤30, delete with Undo), `{name}` `{gcash}` `{balance}` fill in, plus **Send a price** (search Stock, inserts "Item: ₱228 per pc").
- **⋯ on every message:** Reply (quotes it), Copy, Pin, Make an order from this (nf88Ord inline), It's a payment (opens the unpaid order popup via `nf88Owed` → `openOrderDetailModal`, or Who owes you), Remind me (3h / tomorrow 9am / 3 days).
- **Pinned · reminders · notes per chat:** `books_settings.nf_chat[convId] = {p, r, n}` (saved with the shop, follows every phone). Strip above the thread; popup with jump-to-message, Done, team-only notes. Due reminders: a red "Reminder" tag on the chat and one nudge per reminder (tracked per device in localStorage `nf119-told`, no server writes on a timer).
- **Chat list:** "Needs reply" tag when the last message is theirs (ignored after 14 days).
- **Pricing/landing (all plan cards, landing + pricing + app):** short hooks; the amber "Without Pro/Business" callouts replaced by one same-style win line per plan (Free green, Pro green, Business yellow); Free card icons tinted green; white icon on the "Everything in…" ribbon; **Your first week** timeline replaces the beta receipt; Features/Pricing switch + Get started repeated above the footer on both pages.
- **Getting started:** streak on the celebration card, "Keep going: <next step>", "I've got it from here" instead of "Stop guide", "Last step" badge.

## 57. Round 120 — no brown, landing polish, big Getting started button, Messages fixes
- **Never brown (u120_app.py build step):** every brown shade (#713F12 #78350F #92400E #854D0E #7C2D12 #A16207 #B45309 #9A3412) is rewritten to ink #0B0F14 in the final page, mustard #CA8A04 → #EAB308. R118/R119 badges (level, streak, notes, pinned strip, Day pills, Business win) are green now. Rule for all future builds: no brown text or fills.
- **Landing:** See it in action tabs: short lines (black text, `-webkit-text-fill-color` was forcing green), titles 19px. Features/Pricing switch: 19px both top and bottom; the bottom copy is the switch only (no "Keep exploring"/"Get started"), placed after Try it first on Pricing and above the footer on Features.
- **Pricing:** one-line hooks (Free "For one shop, day to day." · Pro "For owners who want control." · Business "For distributors and branches."), Business win "Every branch's cash, checked by 7am", Business list icons green like Pro. Your first week: landing-style icon tiles (light green, centred), green Day pills, header "Notebook to real numbers in 7 days."
- **Getting started:** the button is bottom-right, rectangular, bigger (56px ring, Open button, soft glow), full width above the tab bar on phones, hidden on Messages so it never covers the composer. Checklist popup 820px wide.
- **Home:** Today's list title/subtitle/legend centred and bigger; icons green (checklist icon instead of the sun, trophy instead of the star on Month highlights).
- **Messages:** ⚡ button same size as the others, yellow bolt with black outline. GCash and balance replies send a real pay link (`create_statement_link`, demo `#st/demo`) whose page shows your GCash/bank and QR; balance reply only shows when they owe. Viber/Nifti chips inside bubbles hidden (the "✓ Sent · Nifti + Viber" line stays). "Needs reply" = green reply badge on the avatar + green left bar + green time; due reminder = red clock badge + red bar.

## 58. Round 121 — speed root causes, Messenger-style chats + calls, landing/pricing polish, Shipping routes picker
- **Speed (page change ~340 ms → ~170 ms median):** style recalc was the cost. `u121_css.py` (runs LAST) rewrites page-level `:has()` rules to classes set by `nf121Has()` in r121.js (`.nf121-lt`, `.nf121-msg`, `.nf121-snack`, `.nf121-staff`, `.nf121-msgs`, `.nf121-half`) and expands simple `:is()` lists. `nf25MinFont` reads all sizes then writes (800 → ~100 recalcs per click). nf26/nf25 observers defer into NF43P's late pass (one round). Many NF45 hooks memoised by expando (`_n43 _n45 _n74 _n83 _n84 _n86`); coach/check hooks run after paint; coach glow animation removed. Never re-add `body:has(...)`/`.app-page:has(...)` rules — add a class in `nf121Has()` instead.
- **Contrast fixer (r83):** `nf83-lt` is now removed when a button's look changes (e.g. unselected) and skipped while it is animating — fixes white text on light pills.
- **Messages:** blue unread dot, mute icon, hover ⋯ row menu (Mark read/unread, Mute, Audio call, Video call, Archive, Delete with undo), "Archived chats" link; state in localStorage `nf121-chat:<biz>`. ⋯ on bubbles sits beside the bubble. Every sent bubble shows "✓ Sent · Nifti" or "Sent · Nifti + Viber". Quick replies = chip row above the composer with the user's own replies (`nf_qr2`), short presets and "Save my own". Phone chat header: name always readable (kind pill, files, search hidden on phones).
- **Calls (NF121C):** WebRTC with Google STUN, signalling over Supabase Realtime private broadcast `nfcall:<businessId>` (migration `nifti_private_call_channels`: own team listens, members can ring). Full-screen call UI, incoming card, 40 s no answer, 45 s missed. Demo calls simulate a connect. No TURN server yet: calls between strict NATs can fail ("couldn't connect" message shown).
- **Landing/pricing:** new 3× screenshots (`landing/*.webp?v=121`, made by scratchpad `landshots.js`, crops only at card edges; store shot uses a mocked `get_store`). Phone frames 332 px so nothing is cut. Nav and bottom Features/Pricing switches truly centred with equal pills. Hooks one line (auto-shrink): Pro "Catch missing cash the same day", Business "Every purchase, never forgotten". First week: bigger day pills/icons, black text, smaller gap before Optional extras.
- **Getting started:** coach is a white card with green border; hiding shows a white notice that stays until closed; green "Getting started" entry at the bottom of the left menu (`#nf121Gs`) and a green row in the name menu.
- **Home:** highlights label black; Today's list title/subtitle left and vertically centred, list icon (not a check), legend centred under it, bigger fonts.
- **Shipping routes:** stat icons 56 px, green (no yellow). Tap a selected rider or day again to unpick; "Other day" date picker adds a custom day; status turns light red and says what's missing; Send is blocked until both are picked. Choices survive re-renders (`NF121R`).

## 59. Round 122 — Viber call links, Archived folder, composer, pricing parity, extras, Home blue card, routes picker
- **Calls to Viber-only contacts:** when the chat is Viber-linked and the contact isn't on Nifti, the call button posts a one-tap link into the chat (goes to Viber through the Android relay): `call.html#<token>.<a|v>.<base64 shop name>`. `call.html` (repo root, deployed) is a tiny no-login answer page (supabase-js from CDN). Signalling: public Realtime broadcast `nfg:<token>` (128-bit random token): host `ring` every 2.5 s, guest `here`/`join`, host `offer`, guest `answer`, both `ice`, `decline`/`end`. 2-minute no-answer. Not linked + not on Nifti → "Copy call link". Demo simulates the whole flow.
- **Audio quality:** remote audio now plays once (video element muted; audio only through `<audio>`; this was a real double-playback/static cause). Opus munged to 64 kbps mono with in-band FEC, no DTX; sender maxBitrate 64 kbps + high priority; mic: echo cancel, noise suppression, auto gain, mono 48 kHz, contentHint speech. **Relay (TURN):** edge function `ice-servers` (verify_jwt off) returns TURN servers if secrets are set: `TURN_URLS` + `TURN_USERNAME` + `TURN_CREDENTIAL`, or `METERED_DOMAIN` + `METERED_API_KEY`. None set yet: calls use Google STUN only, so some strict mobile networks can still fail to connect (the app says so).
- **Archived folder:** real folder in the chat folders (NF39_F 'arch'), shown only when something is archived; archived chats leave every other list (allConversations filtered while list HTML builds); each archived row has an Unarchive button (undo); the old `row.hidden` approach failed because CSS forced `display:flex` on rows.
- **Composer:** voice-note and round paperclip buttons hidden; labelled "Add file" button; the header paperclip opens a menu (Add a photo or file / See all files). Files view has one big "Back to the chat". Phone back button is a green "‹ Chats" pill; on narrow phones the small avatar hides so the name fits. Chat header has one fixed height (no jump between chats). Order strip line runs full width in every chat (`nf122-solo`). Chats open at the newest message even after photos load. Quick replies: yours in blue, visible red ✕, confirm before delete (undo after).
- **Landing/pricing:** new "Your own store" visual (designed screen rendered at 3x from scratchpad `store_vis.html`), images `?v=122`. Pricing who-lines centred, all taglines black. **Features page plan cards = Pricing page cards**: runtime copy into `.nf122-pz` (gets #view-pricing's classes) + build step in `u122_app.py` mirrors every `#view-pricing` CSS rule under `#view-index #mkPlans#mkPlans .nf122-pz`.
- **Optional extras:** Verified badge removed (also from the Business feature list). Cards: "We set up your whole shop for you" ₱3,500 (8-point checklist) and "Monthly profit check-up" ₱990/month.
- **Home:** Getting started card is semi-dark blue; name-menu row reads "Getting started"; Today's list legend sits inline between title and done count; Month highlights no longer blink: `renderOneHome` is wrapped to repaint the card and Today's list in the same frame (the 8 s timer used to bring it back).
- **Shipping routes:** "Someone else" pill opens a picker of everyone on the team plus "Add someone new" (real: inserts an invited team_members row with role Driver, email required); "Other day" opens a big calendar popup with quick picks (2/3 days, next Monday, a week); both pills have long-dash borders.
- **Contrast fixer** (r83) unmarks buttons whose look changed and skips animating ones. **Viber file import** wording: share-to-Nifti marked Android only.

## 60. Round 123 — calls removed, per-shop order numbers, chat orders, order popup, green Getting started, routes picking, real store shot, profit check-ups
- **Calls removed everywhere:** r121/r122 call code and CSS gone, `call.html` deleted (and out of the workflow), realtime call policies dropped (migration `nifti_remove_call_channels`), edge function `ice-servers` is now a 410 stub.
- **Order numbers:** per shop, sequential (migration `nifti_per_shop_order_numbers`). `business_order_counters` (shop_code from 1001, last_no). `next_po_number(p_business)` → `PO-<shop_code>-0001…`; trigger `assign_po_number` fills blanks. The app shows the last 4 digits ("Order 0001"). Higher = newer; the count is that shop's total to date.
- **Messages (r123.js):** order tabs = All + one order + "N orders ▾" dropdown (search when >8). In-chat builder says "Send order", posts a "🧾 New order …" message that renders as an ORDER SENT card with Open order; compact summary with Done; builder closes when you switch chats. Photo button 44px, Archived under Follow-ups, order-link popup has no FB/WhatsApp/Viber row.
- **Order popup:** re-renders keep scroll and no fade (`#orderDetailModal.nf123-re`). Ship button reads "Delivery confirmed" (r13.js). "Back to what to do next" is yellow and highlights the missing field (or the main button).
- **Getting started:** semi-dark green card, white buttons, red X, centred ring number, no "Open for business" pill (card + popup). Guide dim is light, ring calm, guided inputs hide placeholder text, last step button says Done.
- **Shipping routes:** each label has a tick box; nothing is picked by default; "Send N picked orders" sends only those (nf75Ready is scoped while sending). Count/chips always follow the same list as labels. "Add a person" is yellow; Edit next to "Who takes them, and when" shows red minus to hide riders (saved in books settings `route_hidden_riders`, with Undo).
- **Landing:** store.webp is now a real 3x shot of the online store product list with cart bar (scratchpad `storeshot.js`, 320×459). Images `?v=123`. Optional extras: title beside icon, rest full width, shorter copy, ticket-style centred price, "Add it anytime." on its own line, check-up copy is email-based (no call).
- **Profit check-ups (founder only):** founder.html → "Profit check-ups" tab. Run → SQL `admin_profit_checkup(p_business, p_days)` (is_platform_admin gate) → rule-based coaching rundown (cash shorts by person, below-cost items, cost rises not passed on, thin margins, utang aging, slow stock, stock-outs, expense jumps, concentration, data gaps) + editable client report → "Save & email report" (`admin_checkup_save` + edge function `checkup-email`, Gmail SMTP from app_secrets, 5/day/shop cap). History in `checkup_reports`. No paid AI is used.

## 61. Round 124 — crisp landing cards, Features plans = Pricing plans, routes/rider fixes, order menu
- **Landing See it in action:** the six screenshots are replaced by hand-built HTML app cards (`NF124_MK` in r124.js, styles `.nf124-mk` in r124.css): stock, who owes you, driver route, supplier chat order, online store, books. Vector text, sharp at any zoom. The phone stage grid now shrinks to the screen (`#mkShow .nf110-sx` minmax(0,1fr)).
- **Features page plans:** `nf124PlanStyle()` copies the Pricing cards' computed styles onto the cloned cards, so both pages render identically (rerun on resize). Phone widths match exactly; desktop is within a few px.
- **Extras:** footnote bubbles centred; "We do it right the first time." on its own line.
- **Getting started:** Skipped line is large white with a white "Bring back" pill; checklist Done is a celebratory 🎉 pill.
- **Messages:** opening a chat in Archived keeps Archived open; quick-reply chips 16px; saved-reply X is plain red (no circle).
- **Orders:** + Create "Order from a supplier" opened nothing (menu click closed it) and used the old form. `createAs` now defers the open, and `openCreatePOModal()` without an id opens the new order builder everywhere.
- **Shipping routes:** the demo "max 3 examples" cap (r86 `nf86-cut`) was hiding the 4th+ ready labels; labels and the ready box are now in `NF86_CAP_SKIP` (r86.js). Removed riders really disappear (a `display:flex!important` rule was overriding `[hidden]`), the selected rider can be removed, and Edit mode shows "Bring back N removed riders". "Add a person" now matches "Other day" (white, green dashed border, centred).

## 62. Round 125 — subscription renewal, grace, read-only after a plan ends, Pro profit check-up, Messages leads, routes on phone
- **DB (migrations `nifti_subscription_renewal`, `nifti_upgrade_notice_text`, `nifti_self_checkup`):** `subscriptions.auto_renew / renew_cycle / renew_notice / renew_set_at`. `business_plan()` keeps paid features 7 days after `paid_until` (grace). `my_plan()` adds `in_grace, grace_until, days_left, was_plan, auto_renew, renew_cycle, renew_amount`. `set_auto_renew(p_on, p_cycle)` (owner/GM). Cron `nifti-renewal-reminders` (01:07 UTC = 9:07 AM Manila): renewal ON → bill notices 5/1/0 days before; OFF → heads-up 3/0 days before; grace start (-1) and last grace day (-7). Notices link `#renew` → payment step. `plan_price(business)` fixed to ₱2,990 / ₱29,900.
- **No auto-debit:** GCash/bank can't be charged automatically without a payment gateway. "Renew monthly" = Nifti sends the bill on time; owner pays and sends the receipt; founder approves in founder.html → Money (extends from the old paid-until date).
- **Settings → Your plan (`nf125PlanCardHtml`):** paid-until + days left, Renew monthly switch, Pay next month now, Stop renewing (confirm popup; plan runs to the end date), overdue and ended states. Top banner while overdue/ended (`#nf125Bn`, hide for today).
- **After a plan ends:** paid pages are no longer hidden. r26_price.css now dims them (grayscale, read-only) under the lock card with a "Read-only" tag and "Everything saved here stays". Unfinished delivery runs keep Shipping routes open until done. No data is deleted; extra teammates keep their access (seat limit only blocks new invites).
- **Pro profit check-up:** `nifti_checkup_core` (shared engine), `admin_profit_checkup` (founder), `my_profit_checkup` (owner/GM, Pro/Business or beta). In-app card on Money overview → popup with KPIs, top 3 fixes, gaps (`nf125CkOpen`, same analysis code as founder.html). Pro list adds it; the paid extra is renamed "Monthly profit coaching" (human-written).
- **Messages:** Follow-ups folder removed; new leads show at the top of "New on Viber" (tap → lead reply). Folder badges all 22px.
- **Order builder:** duplicate "needed" label removed; shorter placeholders; name box + Needed pill on one row on phones. Opens in ~40 ms, each tap ~25 ms.
- **Shipping routes, phone (`nf125RoutesPhone`, `.nf125-cmp`):** one-line order rows (tap to tick, › for details), stats in one row, riders in two columns, days in one row. Ready box ~2,180px → ~1,150px for 3 orders.
- **Plans:** "For one shop, day to day." lines centred (width overflow fixed) on Pricing and Features.

## 63. Round 126 — Profit coach (Pro), Pro alerts, chase ladder, weekly owner summary
- New page `coach` ("Profit coach", Money group, after Money overview). Files: dev/src/r126.js, r126.css, u126_app.py (also patches the pricing compare table).
- Server (ctryvcloavfpecbrbzxy): `nifti_coach_core(biz, days)` (volatile; counter sales + delivery orders, per-product this vs previous period, customers, weekday, delivery receivables, running costs without owner money/transfers); `my_profit_checkup(p_days)` now returns coach data + settings + monthly snapshot compare (`coach_snapshots`, only when p_days=30) + `actions`/`prev_actions` (`coach_actions`); `coach_set_action`, `set_coach_settings` (books_settings cash_alert/margin_target/margin_alerts/weekly_owner), `my_profit_teaser()` (Free: pesos found + count only), `coach_email_target()`.
- Engine (client `nf126Build`): KPIs (keep per ₱100, margin, running cost %, profit, days to get paid, cash tied up, break-even), profit bridge (volume / mix / price / supplier cost / new-stopped, revenue-weighted), product matrix (share of sales vs avg margin → Stars / Crowd pullers / Hidden earners / Slow and thin), moves ranked by ₱/month × confidence ÷ effort, max 2 of a kind in top 3.
- Moves + buttons: below cost (price popup), supplier rise not passed on (price popup + copy message, optional "tell buyers in 7 days" via announce_price_changes), crowd-puller price test (break-even volume drop), discount leak, collections (chase list + utang limits), costly customer (limit + offer script), star stock-out (set reorder level), dead stock (stop reordering + clearance prices), cash shorts, running-cost creep, hidden earner (counter line), concentration. Every change has an undo toast; prices save via bkSetItemNumber / myCatalog.
- Plans: plan_features — credit_limits + late_payers moved Free → Pro; new keys cash_alerts, margin_alerts, chase_ladder, weekly_owner (Pro + Business). Pro list rewritten in r26_price.js + u35_site.py.
- Alerts: trigger `nifti_margin_alert` (inventory_items unit_cost up and margin under target → owners), trigger `nifti_cash_pattern` (same closer short 3× in 14 days, once a week, audit_log 'cash_pattern_alert'). Cron `nifti-coach-ready` 1st of month 01:23 UTC. Weekly recap links Pro owners to `#week` (weekly summary popup `nf126Week`).
- Email: edge function `checkup-email` v2 accepts `{self:true,text}` from a Pro owner → sends only to their own login email, 3/day, logged in checkup_reports.
- Getting paid: "Who to chase today" ladder card (`.nf126-lc`); Money: coach card (Free shows teaser); Home: Monday/Tuesday "Your week" card.
- Demo cap (nf86CapOne) skips #page-coach and the ladder card.

## 64. Round 127 — Free records / Pro thinks, Pro month after beta, coach revamp, newsletter emails
- Files: dev/src/r127.js, r127.css, u127_app.py (injects r127 + rewrites the pricing beta note); r126.js page section rewritten (nf127-* UI); gen_coach_engine.py copies nf126Build into supabase/functions/coach-mail/engine.js (rerun it whenever nf126Build changes, then redeploy coach-mail). sw.js CACHE nifti-app-v127.
- Features page plans: r127 renders Pricing off-screen first (so nf117PlanEven + nf121Fit run), then clones; clone max-width = source width; nf121Fit skips clones; body.nf127-plwait hides old cards until ready. 0 px diffs at 1440/1024/820/390.
- Free vs Pro: taglines "Records everything, free forever" / "Thinks and chases for you". Free sees the coach's peso number by category (`my_profit_teaser` → found, fixes, cats[], sales, margin) but not the how. Credit limits, who-pays-late, chase ladder gated by `nf127ProGate`. Free gets a generic weekly "a supplier cost went up" notice; Pro gets the item + fix.
- Pro month: `businesses.pro_trial_until`; `business_plan` returns pro while active. Triggers: `nifti_trial_on_new` (new shops, only after beta) and `nifti_trial_on_beta_end` (app_secrets pilot_all_free true→false → every shop +30 days). `my_plan` adds trial_until / in_trial / trial_days_left / trial_ended. Reminders d7 / d2 / end (`trial_notices`, cron nifti-trial-reminders). Settings plan card + Home trial bar.
- Coach page: 4 tabs (Your moves / Products & prices / Customers & cash / Alerts & emails), 30/90-day toggle (90 days recalculates everything, shown per month), ₱100 bar always shows "you keep" (min segment widths, labels move under small ones), 2×2 product matrix (Stars green, Hidden earners teal, Crowd pullers blue, Slow and thin rose), item popup with verdict + price ruler. Entry banner on Home + Money (navy→teal, ring). "Monthly profit coaching" extra replaced by "A coach call", ₱1,500 per call.
- Email: edge function `coach-mail` (verify_jwt false; self mode with user JWT, cron mode with x-dispatch-secret). Kinds monthly / weekly / alerts / trial. Crons nifti-mail-monthly/weekly/alerts/trial → `nifti_kick_mail(kind)`. Dedupe in `coach_email_log`. Alerts come from `nifti_alerts` (margin + cash rows). Templates in tpl.js (cream newsletter, Georgia titles, PNGs at /email/*.png). Owner email prefs via `set_email_prefs`. **Sending needs the Gmail sender saved once in-app (Settings → Email sender).** Until then every send returns "no email sender yet".
- Sweep fixes: New order date buttons on phones (no "Tomor…"), name box full width; in-app Plans cards inside the screen on phones; cash schedule sheet inside the screen; Payments header "Import data" label (no shift).

## 65. Round 128 — coach polish, brown banned at build time, email looks
- **HARD RULE: never brown.** u99z_scale.py (runs last) now rewrites any brown hex in the finished page: text colour → #0B0F14, fills/borders → #EAB308. All source brown was purged (176 places, incl. coach-mail tpl.js and design-lab). Yellow is #FDE047/#FACC15/#EAB308 with black text.
- **Font scale:** u99z_scale.py snaps app font sizes to 14/16/18/24/28/36. Selectors containing `nf128-` or `nf127-tabs` are exempt (the coach hero needs 56px). Never go under 14px.
- Coach (r126.js + R128 block at the end of r127.css): 3 tabs (Customers & cash removed; `money` tab maps to `plan`). Hero `.nf128-hero` = R126 layout ("Out of every ₱100 you sold / you kept ₱2"), trend chip, one-line reason, moves ring; continuous ₱100 bar `.nf128-hun` with legend grid and break-even line. KPI tiles `.nf128-kpi`. Hidden earners are yellow.
- "Why your profit changed" (`nf126BridgeHtml`, `nf128BrRow`, `nf128Br`): each reason opens to the items behind it (from `B.items` built in nf126Build: vol, mix, price, cost, other), with Fix price / Open per item and "Fix all N prices at once" (`nf126PriceOpen('items', names joined by \u0001)`).
- Ranked list `.nf128-list` with column heads (Item, Share of your profit, Margin, Profit); margin chips only green or red.
- Price ruler `nf127Ruler` → `.nf128-ru`: cost is a tick under the track, Now (yellow) and New (green) are flags above, merged into one "Now → New" flag when close; `nf128Clamp` keeps flags inside the card.
- Switches `.nf125-sw` fixed sitewide (56×32, knob centred; a global min-height had stretched them).
- Home/Money coach banner: button text navy on white (it was white on white), sub-text pure white.
- Messages on computers has an 18px right gutter. Payments header button says "Import data" from the start (no shift); u80 patch line retired.
- Email looks artifact: https://claude.ai/artifact/66DxFXYSsnY6y5pEcXbGdJ (Ledger, Night shift, Scorecard, Editorial, Wallet blue). When the owner picks one, port it into supabase/functions/coach-mail/tpl.js and redeploy coach-mail (engine.js was regenerated this round but not redeployed; emails cannot send until the Gmail sender is set anyway).

## 66. Round 129 — report buttons open the exact screen
- Files: dev/src/r129.js, u129_app.py (runs after u127_app). sw.js CACHE nifti-app-v129. No database change.
- Links for the email reports: `#do-today` Home · `#do-week` weekly summary popup · `#do-coach` Profit coach · `#do-prices` coach + new-prices popup · `#do-chase` Getting paid + who to chase · `#do-slow` the slow-stock move, opened · `#do-order` new supplier order · `#do-emails` coach → Alerts & emails. They never save or send anything. Also used by the in-app report viewer (section 67).
- Signed out: the link is kept in sessionStorage (30 minutes, this tab) and continues after login. Plain page links (`#coach`, `#orders`) are unchanged; signed out, those still show the sample shop, so emails should use the `#do-` links.
- Coach page: browser scroll anchoring is off while it is open, because the page jumped by itself as it settled.

## 67. Round 130 — Summit reports: daily, weekly, monthly (email + in the app)
- The owner chose the **Round 4 Summit** design and wants it kept EXACTLY: same artwork, text, sizes, spacing, section order and backgrounds. Change only what he names. Never restyle, rebuild, add a frame or page background, or swap the mountains.
- His named changes, all in: dusk blue `#3B70A6` for buttons; the bottom band keeps the original `#10306B` with white text; a soft 2px `#C9D6E8` line and light shadow around the whole report on computers, with no outside background; blue `#459BEC` for the weekly bars; daily supplies: yellow `#FFD000` with "Reorder soon" (14 days or less left, or close to the delivery time) or "Reorder later" (up to 60 days), never "Fine for now"; weekly cash: suppliers red, bills yellow, "You ended with" the bottom band blue `#10306B`, larger, with "=" before the amount and a double line above it (ending balance); bills are yellow everywhere: bars and the bills part of the monthly mountain `#FFD000`, the big bills number beside the mountain is `#FFD000`; the smaller bills amounts are the darker yellow `#F2B200`, in the same size and weight as the numbers beside them, never black and never outlined (supplier part of the mountain stays blue); daily bill pill text dark blue `#10306B` and dark green `#064A2E`; monthly profit bars: suppliers red, bills yellow; "Learn one thing" = two bars drawn to scale (red supplier, green yours), no orange; monthly "You then keep ₱X" amount in the same green as "You gain" (`#087A46`); weekly job numbers 1 2 3 green `#0A9258`; green for "Do not reorder"; softer red `#E8434B` for the climb dots, which stay joined by the blue line; ice blue and mint for the bill; in the weekly best-day advice ONLY the call to action ("so fill your shelves by Thursday.") is bold, and that rule is for this one spot; "See who is late" in the daily and weekly forecast; profit numbers centred on their bars; Last month / This month columns; Before / After boxes with black text, never a strikethrough; phones show the computer layout itself scaled down (`PHONE` in summit.js), never a rearranged narrow version; "You gain +₱X every month" on one line.
- One template for everything: `supabase/functions/coach-mail/summit.js`. `sample.js` = the approved design's numbers (demo and tests). `art.js` draws the weekly ridge and the monthly mountain from a shop's own numbers as PNGs: `GET coach-mail?art=ridge&v=…` and `?art=peak&v=…` (shapes only, no amounts). Fixed pictures: `email/summit/*.png`, cut from the approved design. They must be live before emails go out.
- `tpl.js` still serves alerts and trial emails.
- `coach-mail`: `{preview:true, report}` returns the HTML for the app, `{self:true, report}` emails it to the owner (3 a day), cron `{kind:'daily'|'weekly'|'monthly'}`. Only emailed copies carry the small opt-out line at the bottom.
- SQL: `supabase_migrations/2026-12-16-r130-summit-reports.sql` (`nifti_report_facts`, `nifti_daily_mail_targets`, `set_daily_email`, `nifti_kick_daily_mail`, cron `nifti-mail-daily` 6:55 AM Manila). Daily is OFF until an owner turns it on (`books_settings.email_daily`).
- App: r130.js/css, u130_app.py. Profit coach > My reports (header) and Alerts & emails > See your reports + Daily report email switch. Buttons inside the viewer act in the app through r129 `#do-` links.
- Test: `node dev/tests/summit_reports.mjs`.

## 68. Round 131 — books close autopilot, team & running-cost engine, move popups
- `dev/src/r131.js` + `r131.css` (injected by `u131_app.py`, after u130_app in the workflow; `nf131-` is in the u99z SKIP list). sw cache `nifti-app-v131`.
- **Books close autopilot** (top of Month-end close, wraps `renderClosePage`): `nf131CloseRun(m)` runs 17 checks — debits = credits (`lgSums`), cash account 1000 never below zero by day, no customer with a minus 1100 balance, cash counted / expenses approved / deliveries billed / stock counted / payroll (from `clsChecks`), unconfirmed payments, sales lines without cost, voids, utang > 60 days, duplicate expenses (same amount/category/vendor ≤ 3 days), ₱1,000+ expenses without receipt, share in unknown types, overdue supplier bills, stock losses > ₱2,000. Levels block/warn/ok, score out of 100, tap a row for the exact entries, fix buttons. Accountant pack = `lgExport` pnl/bs/tb/journal for that month. "Ask for it" inserts `support_messages` category `books_close`.
- **Paid extra**: `NF123_EX.check` is now "Monthly books close", ₱1,500/month (replaces "A coach call").
- **Team & running costs**: SQL `nifti_ops_facts(p_business,p_days)` (service role) + `my_ops_checkup(p_days)` (Owner/GM). `nf126Ops` in r126.js: wage bands by shop type (`NF126_LABOR`), moves labor / shift (slowest weekday) / runs (stops per trip) / extra (overtime). Copied into coach-mail engine by `gen_coach_engine.py`; coach-mail redeployed. Panel "Your team and running costs" on Your moves.
- **Moves**: every `nf126Go` action now opens `nf131Do(key)` popup first (task bullets + data table + "Go to page"). Price/chase/limits/costs popups get "The task" box on top (`NF131.ctx`). Pills: cash freed (light blue) left of profit (green). Price line replaced by Before/After boxes (`nf127Ruler` override).
- Landing: Free plan card gets green "The Fundamentals" box (`nf131Fund`, DOM inject since landing cards are static). Online store header "Order rules & fulfilment"; Alt+Enter adds line breaks (`nf131AltEnter`).
- Safety net `nf131Unlock`: after clicks/Escape/page change, removes stale body scroll-lock classes when no full-screen layer is on top.

## 69. Round 132 — reports from real data, email that works, books close review, pickup map
- `dev/src/r132.js` + `r132.css` via `u132_app.py` (after u131_app). sw `nifti-app-v132`. Migrations: `2026-12-17-r132-email-sender.sql` (+ `nifti_r132_gov_contrib_category`).
- **Reports**: real accounts read coach-mail (server, same engine/tables as the dashboard). Demo now builds daily/weekly from the demo shop's own records (`nf132Facts`, same rules as SQL `nifti_report_facts`) and monthly from `nf126Build(nf126Demo(30))` = the coach page. The static `sample.js` is no longer used by the app. Hundred bar uses largest-remainder rounding (adds to ₱100) in both the coach and the email.
- Reports popup: Daily/Weekly/Monthly + "Email me this" at top and bottom (`nf132Bar`). Email panel: prefilled with saved report email or login email; any address can be typed (server validates, saves to `books_settings.report_email`, 3 sends/day). If no sender is set, says so and offers Save as PDF.
- **Email sender**: there was none. Founder panel (Admin) now has an "Email sender" card: Gmail + 16-letter app password → `admin_set_secret` (`smtp_user`, `smtp_pass`, `email_from`), "Send me a test" (`coach-mail` `{test:true}`, platform admin only), Switch off. `coach_email_target2(p_to)`, `set_report_email(p_email)`; daily targets include report_email.
- Getting started: new step "Add your email for reports" (`email`, after first sale; done when report_email saved).
- **Books close** (`nf131CloseRun` replaced): trial balance cumulative + month; cash 1000 never negative (warn); AR and AP per-party minus balances; stock 1200 not negative (block); cash counted (block); bank statement (warn); unconfirmed payments + uncleared checks; every delivery billed (block); no-cost lines incl. invoiced orders; voids without reason; utang >60d; future-dated entries; approvals; duplicates; receipts ≥₱1,000; "Other" >5%; overdue supplier bills; stock counted; losses without reason; payroll; SSS/PhilHealth/Pag-IBIG (2300) withheld but unpaid; VAT summary; flagged issues. "What this check can and can't do" note. Closing a month with Must-fix items asks first. New expense type "SSS, PhilHealth, Pag-IBIG paid" → 2300 (app + server `ledger_acct_category`).
- Coach: KPI headers 21px one line; Move/type/time chips right of the title; product-mix axis labels green (sells a lot / earns well) and amber (sells a little / earns little).
- Online store pickup: new picker (`nf95PickHtml` replaced): Google's place box cropped, green Nifti pin at the spot, dropdown moves the pin, Edit/Delete (with confirm + undo), no Waze, no "This is the spot". All other maps also lost the Waze card. Demo pickup = 1180 Aurora Blvd, Cubao.
- New order window (`#createPoModal`): Escape closes it, changing page closes it, red X button (was a span). Found by the 394-click sweep: it stayed open over other pages.

## 70. Round 133 — no page jumps, Money loop, speed, move numbers, fast reports, email safeguards
- `dev/src/r133.js` + `r133.css` via `u133_app.py`. sw `nifti-app-v133`. Migration `2026-12-17-r133-email-retries.sql`.
- **Jumps**: `history.scrollRestoration='manual'` + open at top (was restoring the old spot on every reload → "snaps to the bottom"). In-app `scroll-behavior` instant. Guard: `window.scrollTo/scroll/scrollBy`, `scrollIntoView`, `focus` only move the page within 1.5 s of a user action (or 0.8 s after `go()`, or a `#do-` link in the first 20 s); otherwise the page keeps its place (inner scrollers still move). Redraws keep `body` min-height for 0.7 s so content swaps can't pull the page.
- **Money loop**: R125 `nf125CkCard` was still in `NF45_AFTER`/`NF_TIDY` by reference → endless add/remove with R127 (17 freezes / 4 s). Removed from both lists.
- **Speed**: landing-only layout (`nf119Land`, `nf122Plans`, `nf124PlanStyle`, `nf122Extras`, `nf123Extras`) now skips while the app is shown (~290 ms saved per page switch; switches ~40% faster).
- Moves: numbered green circle under the icon (`.nf133-n`), "Move n" chip removed.
- Reports: all three built in parallel when the popup opens, prefetched 1.8 s after Profit coach opens, cached in sessionStorage for the day.
- Pickup: "+ Add address" left, Edit/Delete right; picking an address (even the same one) or the round button reloads the map so the pin is back on the spot.
- **Email**: sender address saved (`smtp_user`, `email_from` = Nifti <nifti.admin@gmail.com>); founder still pastes the Gmail app password in the founder panel card. coach-mail: records `email_last_ok` / `email_last_error` (shown on the card), daily cap 450 (Gmail ≈500/day), resets the SMTP client after a failure. Retry runs: daily 8:35 AM, weekly Mon 11:43 AM, monthly 1st 12:41 PM Manila (each send happens once; retries only fill gaps).
- Delivery stop sheet (`.rt-dim`): Escape closes it and it has a red X (it only closed by tapping outside).

## 71. Round 134 — regression gate, stock tiles, move numbers, email times

- **Regression gate (most important)**: `dev/tests/regression.cjs` runs in `deploy-pages.yml` against `_site` *before* upload. Any failure stops the deploy, so the live site stays on the last good version. Push runs do the full check; scheduled store rebuilds run `QUICK=1` (no button sweep) so they can't publish broken code either.
  - Checks, on a computer (1440) and a phone (390): landing opens at the top and reload stays at the top; demo opens; all 20 app pages open with no script errors, no sideways scroll, no brown, no white-on-yellow, no "undefined/NaN/[object]/vale" on screen, no text under 13px, nothing left locking or covering the page; every `onclick` points at a real function; Home/Orders/Money/Coach sit still for 5 s with no self-scroll and no busy loop (measured twice before failing); Stock tiles = 5, one line, not cut off, one row on a computer, tap opens the explanation and it closes cleanly; coach moves show number circles and no icons; daily/weekly/monthly reports draw and close on Escape; button sweep (10 pages × up to 40 buttons, computer) with Escape/red X after each.
  - **Rule from now on: every bug fixed gets a check added here.** Run locally with `node dev/tests/regression.cjs <site folder>` (`QUICK=1` to skip the sweep).
  - First full run also caught: Messages → "Message all customers" opened an old-style window that ignored Escape and tapping outside (left covering the page). r134 adds one safety net for all 14 old `*Modal` windows: Escape closes the top one through its own close function; tapping the dark area closes the read-only ones (not order/import forms, so no lost work). The announcement window got the red X and lost its emoji.
  - First run caught 2 live bugs: `nf62PreviewCustomer` and `deleteInvite` were called by buttons but no longer existed → defined in r134 (delete has Undo).
- Stock Levels tiles: one row of five on computers (3 per row ≤1180px, 2 per row on phones with Stock value full width, icons hidden on phones), labels one line: Reorder today / Missing stock / Bad stock / Set aside / Stock value. Old "Damaged or expired" is now "Bad stock"; the explanation popups still match through widened `NF45_INFO` regexes.
- Profit coach + online store moves: the icon is gone; the green number circle sits in its place, larger (52px, 46px small, 42px phone).
- Email times (Manila; cron in UTC): daily 6 AM + retry 8 AM; weekly Monday 6 AM + retry 8 AM; monthly 1st 10 AM + retry 12 noon; ledger sync moved to 5:40 AM so reports read fresh books. Migration `supabase_migrations/2026-12-17-r134-email-times.sql`.
- Gmail app password: founder pastes it in Admin → ⚙️ Site → "Email sender" card → "The 16-letter app password" → Switch on → Send me a test. Never in chat.

## 72. Round 135 — real shops never show sample data; the website never jumps into the app

**What the founder saw ("everything crashed, data gone")** was their own brand-new, signed-in shop (0 items, 0 orders), not a data loss. The only account was checked: nothing was deleted. Real bugs found and fixed:
- **Sample data leaked into real shops.** The website preview loads the sample shop's books/coach/payments/routes before sign-in finishes and marked them "loaded", so a real shop showed sample sales, utang ("JM Pet Shop"), cash counts ("Rico"), coach ₱412,020, a phantom delivery. `nf135Purge()` (first navigation once `myBusiness` is set, and the first real `bkLoad`) wipes: BK books + reloads real, NF126 coach cache, NF98Q payment alerts, NF130 report cache, sample-only lists (`demoRoutes`, `demoPriceChanges`, `demoCreditMemos`), and sample team/customer arrays still holding their original sample reference.
- **Website "logged into the demo by itself".** A signed-in visitor is now held on the website with a bottom-right bar: "You're signed in to <shop> · Open my shop · See the sample shop". Straight into the app only for the installed app (standalone), the Android app (`?app=android`), a `#page` link, or a reload inside the app. App pop-ups (welcome questions, setup checklist) wait until "Open my shop". The website's "Log in" opens the shop when already signed in.
- **"Try the demo" while signed in opened the owner's own empty shop.** Now opens `?demo=1`: the sample shop in that tab only (auth reads are blanked for that tab; the account stays signed in; banner says "Back to my shop").
- **Crashes:** Messages with zero chats (`getConversations()[0].id`, patched in u135_app.py), Online store stats with no data (`renderStoreStats`).
- Stock Levels always shows 5 tiles (Set aside shows 0 items). "All storage places" centred. Coach "Invalid Date" with no sales → "the last 30 days". Coach "Show me how" panel: light-green panel, solid green top line, white columns.
- Founder menu item is **"Founder dashboard"** (data-page="admin"); the pages-you-use filter hid it. It now always shows at the bottom of the menu for the founder account only. It opens **founder.html** (a separate page). The R132/R133 Email sender card had been built into the old in-app admin screen, which nobody can reach, so founder.html got its own **Email sender** tab (2nd tab, `founder.html#email`): status, Gmail address, 16-letter app password (spaces stripped, must be 16 letters), Switch on / Send me a test / Switch off, last sent / last problem. Uses admin_service_status, admin_set_secret (smtp_user, smtp_pass, email_from) and coach-mail {test:true}. The gate checks the menu item and this tab.
- **Regression gate:** new `dev/tests/fakeshop.cjs` answers every database request inside the test browser (nothing reaches the real DB; R134 tests had been writing ResizeObserver noise into `client_error_log`). New empty-shop run (computer + phone): website first + one button + no pop-ups; all 20 pages open, not blank, no sample names, no broken text; 5 stock tiles; "See the sample shop" opens the full sample.
- Gotcha: blocking `bkSeedDemo` before sign-in finished caused an infinite re-render loop (books never "loaded"); the preview is allowed to seed and the purge cleans up after sign-in.
- Deploys never reload a page by themselves (sw shows "Nifti was updated · Refresh now"); scheduled store rebuilds run the quick gate.

## 73. Round 136 — real shops start at zero, a new 1-minute tour, founder button, daily email on

**Real (empty) shop cleanup** (`dev/src/r136.js` §1–2, wrapped into `nf135Purge`):
- `nf136Reset()` also clears the payroll (PR) and books-ledger (LG) caches, every `window._demo*` / `_nf*Seeded` flag, and sample rows that were saved into the shop's own browser state (`teamActivityLog`, `notificationsData`, `teamTasks`, `teamChatMessages`, `supportMessages`, `teamHandoffs`, `downstreamSales/Customers`). Once per shop it removes stale `nifti-seen:` / `nifti-wtd-*:` keys (flag `nf136-clean:<bizid>`). Before this, a visitor who had looked at the sample shop and then signed in saw Money ₱164,878 sales, Payroll ₱15,650, Expenses ₱16,550 and sample to-dos in their empty shop.
- An empty real shop: Today list has no made-up jobs, the change fund defaults to ₱0 (was ₱1,000), and the coach says "Your first money moves come after your first sales" / "Nothing to check yet."
- `prLoad` before sign-in finishes returns empty for a signed-in visitor.

**Sidebar**: groups with no visible pages get `nf136-empty` (no more empty "Taxes & Checks" heading; Checks and BIR 2307 are off by default and switch on in Settings → Pages in your menu). The founder's **Founder dashboard** is one special light-green button (shield icon, "Only you" tag) right under **Others**, shown only when `body[data-owner="1"]` (is_platform_admin). It opens `founder.html` directly. The old `nav-item[data-page=admin]` is hidden.

**Returns & credits header**: the three tiles have an icon column (clock / check / swap) and the same tile style as other pages; the steps strip is labelled "How credits work".

**1-minute tour** (`dev/src/r136_tour.js`, CSS in r136.css): replaces the old slideshow. Dims the page, spotlights the real button/card, a pointer taps it, and a card quotes the element's own words and icon. Per-page scripts in `NF136T` (all 20 pages); steps whose element isn't on screen are skipped, a "Start here" step is added when the first-time card is showing. Auto-plays 7 s a step; Back/Next/pause, Esc and arrow keys; leaving the page closes it. Gotchas fixed: `NF133` is a `const` (not on window); browser **scroll anchoring** moved the page after each step on phones (`overflow-anchor:none` while the tour is on); a 55vh spacer lets the last items scroll into view; on phones the card moves to the top when the item sits under it.

**Daily email**: `nifti_daily_mail_targets()` now treats `email_daily` as on unless turned off, and only includes shops with a sale or order in the last 30 days (no page of zeros). The app's switch shows on by default (r130.js). Migration: `supabase_migrations/2026-12-17-r136-daily-email-default-on.sql`. Weekly/monthly already skip shops with no recent sales. Renders checked with empty and one-sale facts (no undefined/NaN).

**Regression gate** additions: `runReturning()` (sample shop then sign-in: no sample names or amounts in any page), `runTours()` (tour on all 20 pages, sample + empty, computer + phone: opens from the page button, card on screen, item on screen and not under the card, closes clean; menu has no empty headings). Founder check now looks for `#nf136Founder` under Others.

## 74. Round 137 — one tour button, every page in the menu, settings search, Messages that never lose text

Files: `dev/src/r137.js` + `r137.css`, loaded by `u137_app.py`. Source edits: r22.js (What's this page? removed), r47.js (menu mode defaults to 'all'), r82o.js (onboarding answers no longer hide pages), r90.js (auto "off" pages + "More tools" removed), r98q.js/.css + r99.js + r100.js ("Tucked away" removed completely), r107.css (hover lift/pointer only on Payments tiles), r136_tour.js (tour calls `nf118Allow()` so the keep-your-place helper doesn't pull the page back).

- **Tour button**: `nf53Paint` is replaced. One `.nf137-tb` button (40px tall, same look) right after each page's title (wrapped in `.nf137-hd`), on every page except admin/status/growth. Messages: in the folder column, just above "Personal". Seen state uses a NEW key `nifti-tour-seen-v2` (the old key was filled by the retired slideshow, which is why unseen pages said "Replay tour"). Colours are set inline with !important because old r82/r83 rules hid the words on Home.
- **New tour scripts**: discover (Find partners), books (Tax books), oldrecords (Import data), datacenter, invite, close, help.
- **"What's this page?"** removed (r22 `nf22HelpBtn` now only removes leftovers; CSS hides any).
- **Menu**: every page shows. Removed: the 14-day "Tucked away" group (sample shop pre-dated it so pages were tucked on first visit), the 'grow' default for new shops, and the 5 pages Nifti switched off by itself. Shops whose only hidden pages were those 5 get them back once (`nf137Migrate`, flag `nf137-menu:<biz>`). Hiding is now the owner's choice: an eye on hover over any menu page (Undo toast), and **Edit menu** under Others (switch any page on/off, Home and Settings locked). A one-time tip explains it.
- **Settings search**: dropdown of matches while typing (synonyms: GCash→How buyers pay you, password→Account & security, hide→Pages in your menu, cashier→What each job can open, VAT→More settings, …). Enter/click scrolls there, opens the section, flashes it.
- **Returns tiles**: icon 48px left, title + amount beside it (17px/30px), count pill on the right; no pointer/hover lift (they were never clickable — the r107 rule was global).
- **Plans**: Free/Pro/Business feature lists rewritten to match the build (Viber inbox, import, reports by email, profit coach, payroll, briefing, branches, approvals, audit trail).
- **Messages**: half-typed text is kept per chat (`nf137-drafts:<biz>`, survives reload); a Viber reply that can't be saved (offline) is kept in `nf137-outbox:<biz>` and resent when back online; "Try again" on such a reply now calls `viber_send` (it used to call `viber_retry` with a temporary id, which failed); opening a chat loads up to 600 of its own messages (the list only fetches the newest 800 across all chats).
- **Payments to the shop**: Settings → How buyers pay you (GCash/Maya/bank + QR) is stored in `businesses.payment_methods` and shown by `get_shared_order`, `get_store`, `statement_data`, `utang_statement_data`. Customers pay the shop directly; Nifti never holds money.
- **Android**: the downloadable `app/nifti.apk` is still 1.2 (Round 38). Android source changed in Round 98; a signed 1.3 needs the repo secrets `NIFTI_UNLOCK` + `NIFTI_KEYSTORE_PASS` (android-release.yml).
- **Gate**: `runR137()` (menu/migration/eye/Undo/Edit menu/search/drafts) and tours on 27 pages.

## 75. Round 138 — sample shop without Getting started, hide pages from the page, plan badge, pay step

Files: `dev/src/r138.js` + `r138.css` (via `u138_app.py`); edits in r137.js (eye removed, Edit menu above Settings, no counts on group names, centred green Done, tip under Settings), r82o.js (pay step), r118.js (pay wording).
- **Sample shop** (`html.nf138-demo` while `myBusiness` is empty): Getting started card `#nf82Start`, sidebar `#nf121Gs`, dock `#nf118Coach`, `#nf55Dock`, `#nf26StartOv`, `#nf82Onb` are hidden with CSS only. Nothing is removed; real shops are unchanged (gate checks both).
- **Hiding pages**: no button in the menu any more (accidental taps). Each page ends with "Don't use this page? Hide it from my menu" → confirm popup → `nf137Hide` (Undo toast). Edit menu (above Settings) still switches any page.
- **Plan badge** `.nf138-plan` beside the logo (Free/Pro/Business from `nf26PlanNow()`), opens Plans. "Free" tag removed from the Plans & pricing menu item.
- **Returns**: "Why they came back" is a plain list with counts (`.nf138-plain`).
- **Getting started pay step**: tabs GCash / Maya / Bank, optional QR picture (file picker made on tap), saves through `savePaymentAccounts`, stays open to add another, Done closes; once done the step shows "Add another". Settings link kept.
- **Android signing**: the secrets' values exist only with the founder (they were never saved in the repo or this environment); GitHub's secrets API is also blocked from this environment.

## 76. R139–R141 (signed-in safety, login URL)
- R139: demo never hides pages; Returns column headers; plan label plain text; pay step "Not now".
- R140: signed-in owners never see the marketing page (navigate('index') → dashboard); r135 hold off.
- R141 (r140.js / u140_app.py): every signed-in load (not ?demo=1) wipes sample-shop and old screen-state keys from localStorage before boot. Bookmarkable https://siggiebahamas.github.io/Nifti/login/ (login/index.html → ../?login=1): signed in → Home, else sign-in form. "Keep me signed in" checkbox (default on, key nf140-keep); off = signed out on next browser session (sessionStorage nf140-live).
- GitHub secrets NIFTI_UNLOCK and NIFTI_KEYSTORE_PASS are created by the owner. Android build NOT run yet — run android-release.yml only when the owner says so.
- R142: (a) a tiny script at the top of <head> hides the marketing page and shows "Opening your shop…" whenever a sign-in session exists, so the reload after Sign in never flashes the website while the 9.5MB app parses on a phone; r140.js removes it once Home is shown (or after 15s with no session). (b) cashExpected() in a real shop returns ₱0 when the day has no cash activity (the saved change fund alone is not cash to count).
- R143 (r140.js): reset/confirm links (#access_token) wait for the session, then reload clean (sessionStorage nf143-setpw re-opens "Set a new password", kept on top); Show/Hide eye on the new password; reset link shows "Sending…" then a "Reset link sent ✓" popup; friendlier wrong-password text; safety net reloads clean once if sample names ever appear in a real account. Signed-in guard waits max 8s.
- R144: ROOT CAUSE of "Finished today" sample to-dos in real shops: nf101List remembered to-dos computed from sample data during the first moments of loading (nifti-seen:<biz>:<day>) and later showed them as done. Real shops now only show live to-dos or ones the owner ticked; old memory wiped once (nf144-clean). Loading screen stays until Home has no sample names (4 clean checks). Gate check added in runEmpty.

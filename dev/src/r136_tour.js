/* ===== Round 136: the 1-minute guided tour, on the real page =====
   Replaces the old slideshow (made-up screens with emoji that no longer matched the pages).
   The tour dims the page and walks a pointer to each real button, card and tile, one at a time. The caption repeats the
   element's own label and icon, read from the page at that moment, so the words and symbols always match what the
   person sees. Steps whose element isn't on screen (an empty shop, a hidden section) are skipped, so it never breaks.
   It plays by itself (about 7 seconds a step), or the person taps Next / Back. Escape or the red X closes it. */

// [selector, text it must contain (optional)] — the first visible match is used. h = title, p = words ({label} = the element's own label).
const NF136T = {
  dashboard: {intro: 'Home shows what needs you today, so you never have to dig for it.', s: [
    {f: [['#nf82StartH'], ['.nf82-start h3']], h: 'Getting started', p: 'New here? This checklist sets you up one small step at a time. Each step takes about a minute.'},
    {f: [['#nf99TodayH'], ['#nf99Today']], h: 'Today\'s list', p: 'The most urgent jobs come first. Each one ticks itself when it\'s done, so the list is always up to date.'},
    {f: [['#page-dashboard .nf43-pills']], h: 'Your money at a glance', p: 'Sales this month, cash to count, who owes you and bills to pay. Tap any tile to see how the number was worked out.'},
    {f: [['#nf86WhoH']], h: 'Who owes you', p: 'Everyone who owes you, grouped by how late they are. Tap Remind to send a polite message in one tap.'},
    {f: [['#page-dashboard h4', /What runs out/]], h: 'What runs out', p: 'Items that are about to run out, so you can reorder before you lose a sale.'},
    {f: [['#page-dashboard h4', /Where every order is/]], h: 'Where every order is', p: 'Every order from "to confirm" to "paid", for customers and suppliers, in one board.'},
    {f: [['.topbar button', /Create/], ['button', /^\+ ?Create$/]], h: 'Record anything', p: 'Tap {label} any time to record a sale, an order, an expense or utang, from any page.'}]},
  orders: {intro: 'Every order, both ways: what customers order from you and what you order from suppliers.', s: [
    {f: [['#page-orders .nf43-pills']], h: 'What your orders need', p: 'These tiles count your orders by what they need from you: today, this week, waiting on others, and done.'},
    {f: [['#nfoQ']], h: 'Find any order', p: 'Type a name, an order number or an item to find it fast.'},
    {f: [['#page-orders button', /New customer order/]], h: 'A customer orders', p: 'Tap {label} when a customer orders from you. They get a link to confirm, no app needed.'},
    {f: [['#page-orders .nf84-row']], h: 'One card, one order', p: 'Each card is one order. The coloured edge shows how urgent it is: red needs you now, yellow soon.'},
    {f: [['#page-orders .nf84-row .btn-primary']], h: 'The next step is always green', p: 'The green button is the one thing to do next on that order, like {label}.'},
    {f: [['#page-orders button', /New supplier order/]], h: 'Order from a supplier', p: 'Tap {label} to order stock. When it arrives, you count it and it goes into Stock by itself.'}]},
  sales: {intro: 'Walk-in sales: customers who buy at the counter. Count the cash at closing.', s: [
    {f: [['#page-sales .btn-primary', /New sale/]], h: 'Record a sale', p: 'Tap {label} each time someone buys and pays. Pick the items, how they paid, done.'},
    {f: [['#page-sales button', /Utang/]], h: 'Pay later (utang)', p: 'Tap {label} when a customer will pay later. Nifti remembers who owes you and how much.'},
    {f: [['#page-sales button', /^Today$/]], h: 'Pick a day', p: 'Switch days here to see the sales of yesterday or any earlier day.'},
    {f: [['#page-sales .nf43-pills']], h: 'Today\'s totals', p: 'Sales today, the cash that should be in the drawer, and GCash or Maya payments to check.'},
    {f: [['#page-sales h4', /Count the cash/], ['#page-sales a', /Count the cash/]], h: 'Count the cash at closing', p: 'Each day someone counts the drawer. Nifti shows right away if it is short or over.'},
    {f: [['#page-sales .btn-primary', /Save the count/]], h: 'Save the count', p: 'Type what you counted, then tap {label}. That closes the day.'}]},
  routes: {intro: 'Shipping routes: today\'s delivery list for your rider, stop by stop.', s: [
    {f: [['#page-routes .btn-primary', /Add a delivery/]], h: 'Add a delivery', p: 'Tap {label} to put an order on a delivery run.'},
    {f: [['#page-routes h3', /Ready to go out/]], h: 'Ready to go out', p: 'Orders that are packed and waiting for a rider show here.'},
    {f: [['#page-routes button', /Pick this order|Pick all/]], h: 'Pick the orders', p: 'Tap {label} to choose which orders go out on this run.'},
    {f: [['#page-routes h4', /Who takes them/]], h: 'Who and when', p: 'Choose the rider and the day. The rider gets the list on their phone.'},
    {f: [['#page-routes .btn-primary', /Send picked orders/]], h: 'Send them out', p: 'Tap {label}. Each stop shows Done or Couldn\'t do it as the rider goes.'},
    {f: [['#page-routes button', /Every stop/]], h: 'Every stop', p: 'Tap {label} to see the whole run, with a map of the stops.'},
    {f: [['#page-routes h3', /Coming up/]], h: 'Coming up', p: 'Deliveries planned for the next days, so you can line them up early.'},
    {f: [['#page-routes h3', /Past runs/]], h: 'Past runs', p: 'Every run you sent, with what was delivered and what came back.'}]},
  store: {intro: 'Your online store: one link customers use to order from Facebook or Viber.', s: [
    {f: [['#nf74PlBtn']], h: 'This week\'s price list', p: 'Tap {label} to share your prices as a clean list.'},
    {f: [['#page-store .btn-primary', /poster/]], h: 'Share your store', p: 'Tap {label} for a ready poster and message to post on Facebook or send on Viber.'},
    {f: [['#page-store button', /^Copy link$/]], h: 'Your store link', p: 'Tap {label} and paste it anywhere. Customers order straight from it.'},
    {f: [['#page-store h3', /What's for sale/]], h: 'What\'s for sale', p: 'Your items as customers see them. Mark items sold out or put them on sale here.'},
    {f: [['#page-store h3', /Order rules/]], h: 'Order rules', p: 'Set a cut-off time, delivery fee and pickup address so orders come in the way you want.'},
    {f: [['#nf95PickSel']], h: 'Pickup address', p: 'Where customers pick up. The map pin shows them exactly where to go.'}]},
  returns: {intro: 'Returns & credits: money off for returned or bad items. It comes off their next bill by itself.', s: [
    {f: [['#page-returns .nf136-steps'], ['#page-returns > .nf-steps']], h: 'How credits work', p: 'Give the credit, it waits on their account, then it comes off their next bill. Nothing to remember.'},
    {f: [['#page-returns .nf93-t3']], h: 'Your credits at a glance', p: 'Credit still waiting, credit already used, and items swapped without money.'},
    {f: [['#page-returns button', /Give a credit/]], h: 'Give a credit', p: 'Tap {label} when a customer returns items or gets money off for a bad item.'},
    {f: [['#page-returns h3', /What happened before/]], h: 'What happened before', p: 'Every past credit, so you can see who returns the most and why.'}]},
  inventory: {intro: 'Stock levels: what you have, and what to order before it runs out.', s: [
    {f: [['#page-inventory .btn-primary', /Add items/]], h: 'Add your items', p: 'Tap {label} to add what you sell. You can also take a photo of your price list.'},
    {f: [['#nf74RecBtn']], h: 'Bring in a list', p: 'Tap {label} to bring in many items at once from Excel or a photo.'},
    {f: [['#page-inventory .nf43-pills']], h: 'Your stock at a glance', p: 'What to reorder today, missing or bad stock, items set aside for orders, and what your stock is worth.'},
    {f: [['#page-inventory button', /Count a few items/]], h: 'Count a few items', p: 'Tap {label} to count some shelves. Nifti shows what is missing.'},
    {f: [['#page-inventory button', /Record bad stock/]], h: 'Bad or expired', p: 'Tap {label} when items break, spoil or expire, so your stock stays true.'},
    {f: [['#page-inventory .chip', /Reorder now/]], h: 'Filter the list', p: 'Tap {label} to see only what needs ordering now.'}]},
  profit: {intro: 'Prices & profit: what each item costs you and what it earns.', s: [
    {f: [['#page-profit .nf43-pills']], h: 'This month in four numbers', p: 'Sales, what the goods cost you, items with no cost yet, and profit before expenses.'},
    {f: [['#page-profit h2', /Every item/]], h: 'Every item', p: 'Each item\'s cost, price and profit. Red means you sell it below what it costs.'},
    {f: [['#page-profit button', /Edit prices/]], h: 'Change a price', p: 'Tap {label} to update costs or selling prices.'},
    {f: [['#page-profit h2', /Price changes/]], h: 'Tell buyers about price changes', p: 'Pick the new price and the day it starts. Nifti tells the buyers you choose.'},
    {f: [['#nf74PlBtn']], h: 'Share your price list', p: 'Tap {label} for a clean list to send to customers.'}]},
  money: {intro: 'Money overview: your profit, and where the money went.', s: [
    {f: [['#page-money .nf127-cb']], h: 'Profit coach', p: 'The coach reads your sales and costs and shows the moves that keep more profit.'},
    {f: [['#page-money h2', /^Profit for/]], h: 'Your profit this month', p: 'Sales, minus what the goods cost, minus your expenses. That is what you kept.'},
    {f: [['#page-money button', /^Download$/]], h: 'Download or print', p: 'Tap {label} to save the statement for your accountant.'},
    {f: [['#page-money button', /I took money out/]], h: 'Money you took out', p: 'Tap {label} when you take cash for yourself, so it isn\'t counted as a cost.'},
    {f: [['#page-money h2', /Costs: this month/]], h: 'Costs, this month vs last', p: 'Which costs went up or down. Tap a line to see each payment.'},
    {f: [['#page-money h2', /Coming up/]], h: 'Coming up', p: 'Money coming in from customers and going out to bills and payroll, so nothing surprises you.'}]},
  coach: {intro: 'Profit coach: where your profit leaks, and the moves that fix it.', s: [
    {f: [['#page-coach button', /^Your moves$/]], h: 'Three views', p: 'Your moves, Products & prices, and Alerts & emails. Start with {label}.'},
    {f: [['#page-coach button', /^30 days$/]], h: '30 or 90 days', p: 'Look at the last 30 or 90 days.'},
    {f: [['#page-coach h2', /Your moves this month/]], h: 'Your moves this month', p: 'The coach lists the changes worth the most money first. With no sales yet, it waits for your first week.'},
    {f: [['#page-coach .nf127-mv']], h: 'One move, one fix', p: 'Each card is one change worth money, with how much it adds a month.'},
    {f: [['#page-coach .nf127-mv .nf127-btn.p']], h: 'Do it in one tap', p: 'The green button does the fix for you, like {label}.'},
    {f: [['#page-coach .nf127-btn', /Show me how|Hide details/]], h: 'Show me how', p: 'Tap {label} for what we found and a simple game plan.'},
    {f: [['#page-coach .nf127-btn.d']], h: 'Mark it done', p: 'Tap {label} when you have made the change. The coach checks the result next month.'},
    {f: [['#page-coach .nf130-btn'], ['#page-coach button', /My reports/]], h: 'Your reports', p: 'Tap {label} for the daily, weekly and monthly reports, the same ones we email you.'},
    {f: [['#page-coach h2', /Make next month sharper/]], h: 'Make next month sharper', p: 'The few habits that make the coach smarter: count the cash, add expenses, record sales.'}]},
  ledger: {intro: 'What you have and what you owe, on any day. Your accountant\'s reports are here too.', s: [
    {f: [['#page-ledger button', /^Yesterday$/], ['#page-ledger label.pk']], h: 'Pick a day', p: 'See your numbers on any day, not just today.'},
    {f: [['#page-ledger h3', /What you have/]], h: 'What you have', p: 'Cash, money customers owe you, and the stock on your shelves.'},
    {f: [['#page-ledger h3', /What you owe/]], h: 'What you owe', p: 'Supplier bills, taxes and contributions still to pay.'},
    {f: [['#page-ledger h3', /For your accountant/]], h: 'For your accountant', p: 'Profit & loss, balance sheet, cash flow and every entry, ready to download.'}]},
  collections: {intro: 'Payments: who owes you, who you owe, and every peso that came in.', s: [
    {f: [['#page-collections button', /Someone owes me/]], h: 'Someone owes you', p: 'Tap {label} to add utang or an unpaid order.'},
    {f: [['#page-collections .hd']], h: 'One card per person', p: 'Each card shows how much they owe and how late it is.'},
    {f: [['#page-collections .nf82-btn.p', /Remind/]], h: 'Remind them', p: 'Tap {label} to send a polite reminder with their balance and a pay link.'},
    {f: [['#page-collections .nf82-btn.p', /Record payment/]], h: 'They paid', p: 'Tap {label} when they pay. Their balance updates everywhere.'},
    {f: [['#page-collections h2', /Cash, bank/]], h: 'Cash, bank & deposits', p: 'Cash with your team, deposits not yet checked, and what is not in your bank statement yet.'},
    {f: [['#page-collections .nf82-btn.p', /Record deposit/]], h: 'Record a deposit', p: 'Tap {label} when cash goes to the bank, so it can be matched.'},
    {f: [['#page-collections button.hd', /Reminder days/]], h: 'Your rules', p: 'Set when reminders go out, utang terms and credit limits, once.'}]},
  expenses: {intro: 'Expenses: bills, rent and salaries, with receipts.', s: [
    {f: [['#page-expenses .btn-primary', /Add expense/]], h: 'Add an expense', p: 'Tap {label} for any bill or purchase. Snap the receipt if you have one.'},
    {f: [['#page-expenses button', /I took money out/]], h: 'Owner money', p: 'Tap {label} when you take money for yourself. It is kept apart from business costs.'},
    {f: [['#page-expenses .nf43-pills']], h: 'This month', p: 'What the business spent, and what the owner took out.'},
    {f: [['#page-expenses h2', /Waiting for your OK/]], h: 'Waiting for your OK', p: 'Expenses your team added that need your approval.'},
    {f: [['#page-expenses h2', /Where the money went/]], h: 'Where the money went', p: 'Your biggest costs first, so you see what to cut.'},
    {f: [['#page-expenses h2', /All expenses/]], h: 'All expenses', p: 'Every expense, newest first. Tap one to edit or remove it.'}]},
  payroll: {intro: 'Payroll: pay your staff, with payslips and deductions worked out for you.', s: [
    {f: [['#page-payroll .btn-primary', /New payroll|Start a payroll/]], h: 'Start a payroll', p: 'Tap {label}, pick the dates and who worked. Nifti works out the pay.'},
    {f: [['#page-payroll tr.nf25-click']], h: 'Past and draft payrolls', p: 'Each line is one pay period. Tap it to see payslips.'},
    {f: [['#page-payroll .nf45-qi', /Your people/], ['#page-payroll h2', /people/i]], h: 'Your people', p: 'Everyone on payroll, with their rate and deductions.'},
    {f: [['#page-payroll h2', /^Payroll$/]], h: 'Every pay period', p: 'Each payroll you run is kept here, with payslips you can send or print.'},
    {f: [['#page-payroll button', /Money overview/]], h: 'Part of your costs', p: 'Pay goes into your costs by itself. Tap {label} to see it next to your other costs.'}]},
  taxforms: {intro: 'BIR 2307s: the forms for tax withheld from your payments, so you can claim it back.', s: [
    {f: [['#page-taxforms .t-c']], h: 'Forms your customers owe you', p: 'When a customer pays you less because they withheld tax, they owe you a 2307. Track them here.'},
    {f: [['#page-taxforms .t-g']], h: 'Forms you owe suppliers', p: 'When you withhold tax from a supplier, you give them a 2307. Track those here.'},
    {f: [['#page-taxforms .nf84-nb']], h: 'Pick a quarter', p: 'Forms are grouped by quarter. Tap {label} or a quarter to see only those.'},
    {f: [['#page-taxforms .nf75-empty'], ['#page-taxforms table']], h: 'Your forms', p: 'Each line is one payment with tax withheld, and whether the form is in.'},
    {f: [['#page-taxforms button', /Download this list/]], h: 'Download for your accountant', p: 'Tap {label} to save the list at the end of the quarter.'}]},
  cheques: {intro: 'Checks: checks you get from customers and checks you pay with, and when each one clears.', s: [
    {f: [['#page-cheques .btn-primary', /Record a check/]], h: 'Record a check', p: 'Tap {label} when a customer pays you by check.'},
    {f: [['#page-cheques .nf82-btn.p', /Add a check/]], h: 'Checks you got', p: 'Each check with its date and bank, so you deposit it on the right day.'},
    {f: [['#page-cheques .nf-empty', /pay suppliers/]], h: 'Checks you wrote', p: 'Checks you pay suppliers with show here, so you know when money leaves the bank.'}]},
  settings: {intro: 'Settings: your menu, your team\'s access and your shop details, all in one place.', s: [
    {f: [['#page-settings h2', /Pages in your menu/]], h: 'Pages in your menu', p: 'Turn pages on or off. Your menu only shows what you use.'},
    {f: [['#page-settings h2', /What each job can open/]], h: 'What each job can open', p: 'Choose which pages your cashier, rider or manager can see.'},
    {f: [['#page-settings h2', /Sales your staff can see/]], h: 'Sales your staff can see', p: 'Decide if staff see all sales or only their own.'},
    {f: [['#page-settings h2', /Business profile/]], h: 'Business profile', p: 'Your shop name, photo and contact details, as customers see them.'},
    {f: [['#page-settings h2', /How buyers pay you/]], h: 'How buyers pay you', p: 'Your GCash, Maya and bank details, printed on every bill.'},
    {f: [['#page-settings h2', /Help & support/]], h: 'Help & support', p: 'Message a real person any time something is unclear.'}]},
  shopgrow: {intro: 'Grow your shop: simple ways to get more orders from people who already know you.', s: [
    {f: [['#page-shopgrow .nf82-btn.p', /store/i]], h: 'Your online store', p: 'Tap {label}. Customers order from one link, no app needed.'},
    {f: [['#page-shopgrow .nf82-btn.p', /poster/i]], h: 'A poster for your counter', p: 'Tap {label} for a poster with a QR code customers scan to order.'},
    {f: [['#page-shopgrow .nf82-btn.p', /my post$/i]], h: 'A post for Facebook', p: 'Tap {label} for a ready post with your prices and store link.'},
    {f: [['#page-shopgrow .nf82-btn.p', /Invite a shop/]], h: 'Invite a shop', p: 'Tap {label} to invite a shop owner you know to Nifti.'}]},
  messages: {intro: 'Messages: your Viber chats with customers, suppliers and your team, in one place.', s: [
    {f: [['#page-messages .nf39-fi', /All chats/]], h: 'Folders', p: 'Chats are sorted for you: all, new on Viber, customers, suppliers and team.'},
    {f: [['#nf33Q']], h: 'Find a chat', p: 'Search a name or anything said in a message.'},
    {f: [['#page-messages .nf33-row']], h: 'Open a chat', p: 'Tap a chat to read it. Orders linked to that person show under their name.'},
    {f: [['#page-messages button', /Order from them|Send order/]], h: 'Turn a chat into an order', p: 'Tap {label} to make an order without retyping anything.'},
    {f: [['#page-messages .nf119-qb'], ['#page-messages button', /Quick replies/]], h: 'Quick replies', p: 'Tap {label} for ready answers you use every day.'},
    {f: [['#page-messages .nf53-vb-a'], ['#page-messages a', /Android app/]], h: 'Bring in Viber', p: 'Viber chats come in through the Nifti Android app. Tap {label} to set it up.'}]},
  team: {intro: 'Team: your people, their jobs, and who did what.', s: [
    {f: [['#nf20TeamWho']], h: 'Who sees what', p: 'Tap {label} to choose which pages each person can open.'},
    {f: [['#page-team button', /Add or manage people/]], h: 'Add your people', p: 'Tap {label} to invite staff. They sign in on their own phone.'},
    {f: [['#page-team .team-tab', /Tasks/]], h: 'Tasks, chat, activity', p: 'Give jobs, chat with your team, and see what everyone did today.'},
    {f: [['#page-team .btn-primary', /Add task/], ['#page-team button', /Add a task/]], h: 'Give a job', p: 'Tap {label} and pick who does it and by when.'},
    {f: [['#page-team .nf41-pr']], h: 'Per person', p: 'Each person\'s open and late jobs at a glance.'}]}
};
const NF136T_DUR = 7000;
const NF136T_PAGE = {dashboard: 'Home', orders: 'Delivery orders', sales: 'Walk-in sales', routes: 'Shipping routes', store: 'Online store', returns: 'Returns & credits', inventory: 'Stock levels', profit: 'Prices & profit', money: 'Money overview', coach: 'Profit coach', ledger: 'Have & Owe', collections: 'Payments', expenses: 'Expenses', payroll: 'Payroll', messages: 'Messages', team: 'Team', settings: 'Settings', cheques: 'Checks', taxforms: 'BIR 2307s', shopgrow: 'Grow your shop'};
const NF136TS = {on: false, k: null, steps: [], i: 0, play: true, t0: 0, left: NF136T_DUR, raf: 0, el: null, px: null, py: null};

function nf136TVisible(e){ if(!e || !e.isConnected) return false; if(e.closest('.nf136t, .modal, [role=dialog], .sl-modal, #nf135Bar')) return false; const r = e.getBoundingClientRect(); if(r.width < 8 || r.height < 8) return false; const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.display !== 'none' && e.offsetParent !== null; }
function nf136TFind(f){
  for(const [sel, re] of f){ let list = []; try{ list = [...document.querySelectorAll(sel)]; }catch(e){ continue; }
    const hit = list.find(e => nf136TVisible(e) && (!re || re.test((e.innerText || e.textContent || e.getAttribute('aria-label') || e.placeholder || '').trim())));
    if(hit) return hit; }
  return null;
}
function nf136TLabel(e){
  if(!e) return '';
  // only things with their own name (buttons, links, fields, titles) get their words quoted; a card or a row of tiles doesn't
  if(!e.matches('button, a, input, select, h1, h2, h3, h4, label, [role=button], .chip, .btn, .nf82-btn, .nf127-btn, .nf39-fi, .team-tab')) return '';
  let t = (e.matches('input, select') ? (e.getAttribute('aria-label') || e.placeholder || (e.options && e.options[e.selectedIndex] ? e.options[e.selectedIndex].text : '')) : (e.innerText || e.textContent || '')).trim().split('\n')[0].replace(/\s+/g, ' ');
  if(t.length > 34) t = t.slice(0, 32).replace(/\s+\S*$/, '') + '…';
  return t;
}
function nf136TIcon(e){ try{ const s = e && (e.matches('svg') ? e : e.querySelector('svg')); if(!s) return ''; const c = s.cloneNode(true); c.removeAttribute('class'); c.setAttribute('width', '18'); c.setAttribute('height', '18'); return c.outerHTML; }catch(x){ return ''; } }
function nf136TEsc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])); }
function nf136TGeneric(pg){
  // any page without its own script: its header tiles, its main button and its first sections
  const s = [], k = pg.id.slice(5);
  s.push({f: [['#' + pg.id + ' .nf43-pills']], h: 'This page at a glance', p: 'These tiles sum up this page. Tap any tile to see how the number was worked out.'});
  s.push({f: [['#' + pg.id + ' .btn-primary'], ['#' + pg.id + ' .nf82-btn.p']], h: 'The main thing to do here', p: 'Tap {label} to start. Green buttons are always the next step.'});
  s.push({f: [['#' + pg.id + ' h2'], ['#' + pg.id + ' h3']], h: 'Sections', p: 'Each section has one job. Tap the ? next to a title to learn what it shows.'});
  s.push({f: [['#' + pg.id + ' .nf45-qi']], h: 'What is this?', p: 'Tap a ? any time for a plain explanation of what you see.'});
  return {intro: (pg.querySelector('.page-head p') || {}).textContent || 'A quick look at what this page does.', s};
}
function nf136TBuild(k){
  const pg = document.getElementById('page-' + k); if(!pg) return null;
  const def = NF136T[k] || nf136TGeneric(pg);
  const title = NF136T_PAGE[k] || ((pg.querySelector('h1') || {}).textContent || '').replace(/1-min tour|What's this page\?|\?/g, '').trim() || 'This page';
  const nav = document.querySelector(`#view-app .sidebar .nav-item[data-page="${k}"] svg`);
  const steps = [{intro: true, h: title, p: def.intro, ic: nav ? nf136TIcon(nav.parentElement) : ''}];
  const first = nf136TFind([['#page-' + k + ' .nf26-empty .btn-primary']]);
  if(first) steps.push({h: 'Start here', p: 'New shops begin with one button: {label}. It walks you through the first step.', el: first, f: [['#page-' + k + ' .nf26-empty .btn-primary']]});
  def.s.forEach(st => { const e = nf136TFind(st.f); if(e && !steps.some(x => x.el === e)) steps.push(Object.assign({}, st, {el: e})); });
  steps.push({outro: true, h: 'You\'re ready', p: 'That\'s this page. Replay this tour any time with the ▶ 1-min tour button at the top.'});
  return {title, steps};
}
function nf136TOpen(k){
  try{
    k = (typeof NF53_ALIAS !== 'undefined' && NF53_ALIAS[k]) || k;
    if(!document.getElementById('page-' + k)){ const a = document.querySelector('#view-app .app-page.active'); if(a) k = a.id.slice(5); }
    try{ document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true})); }catch(e){}
    const b = nf136TBuild(k); if(!b) return;
    nf136TClose(true);
    Object.assign(NF136TS, {on: true, k, title: b.title, steps: b.steps, i: 0, play: !window.matchMedia('(prefers-reduced-motion: reduce)').matches, t0: performance.now(), left: NF136T_DUR, px: null, py: null});
    const root = document.createElement('div'); root.className = 'nf136t'; root.id = 'nf136T';
    root.innerHTML = `<div class="nf136t-dim"></div><div class="nf136t-spot" aria-hidden="true"><i></i></div><div class="nf136t-hand" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30"><path d="M5 3l14 7-6 2 4 7-3 1.5-4-7-5 4.5z" fill="#fff" stroke="#14532D" stroke-width="1.6" stroke-linejoin="round"/></svg><b></b></div><div class="nf136t-card" role="dialog" aria-live="polite" aria-label="1-minute tour"></div>`;
    document.body.appendChild(root); document.documentElement.classList.add('nf136t-on');
    root.querySelector('.nf136t-dim').addEventListener('click', () => nf136TPlay(!NF136TS.play));
    const s = (typeof nf53S === 'function' && nf53S(NF53_SEEN)) || {}; s[k] = 1; try{ nf53S(NF53_SEEN, s); }catch(e){}
    nf136TShow(0);
    NF136TS.raf = requestAnimationFrame(nf136TTick);
  }catch(e){ console.warn('tour', e); nf136TClose(); }
}
function nf136TShow(i){
  const st = NF136TS.steps[i]; if(!st) return nf136TClose();
  NF136TS.i = i; NF136TS.t0 = performance.now(); NF136TS.left = NF136T_DUR;
  const root = document.getElementById('nf136T'); if(!root) return;
  // re-find the element if the page redrew it
  if(st.f && (!st.el || !st.el.isConnected)){ st.el = nf136TFind(st.f); }
  NF136TS.el = st.el || null;
  root.classList.toggle('nf136t-free', !NF136TS.el);
  if(NF136TS.el){ try{ if(typeof NF133 !== 'undefined') NF133.act = performance.now(); if(typeof window.nf118Allow === 'function') window.nf118Allow(); // the tour moves the page on purpose; the keep-your-place helper must not pull it back
      const phone = innerWidth < 760, r = NF136TS.el.getBoundingClientRect(), room = innerHeight - (phone ? 300 : 120);
      const want = (r.height > room - 100 || phone) ? 96 : Math.max(96, (innerHeight - r.height) / 2);
      if(r.top < 80 || r.bottom > room || (phone && r.top > room - 60)){
        const to = (y) => { try{ nfRealTo(y); }catch(e){ window.scrollTo(0, y); } };
        to(Math.max(0, scrollY + r.top - want));
        const r2 = NF136TS.el.getBoundingClientRect();
        if(r2.bottom < 0 || r2.top > innerHeight){ NF136TS.el.scrollIntoView({block: 'center', behavior: 'auto'}); }
      } }catch(e){} }
  // a step whose element can't be brought on screen is skipped, never pointed at empty space
  if(NF136TS.el && !st.intro && !st.outro){ const r3 = NF136TS.el.getBoundingClientRect(); if(r3.bottom < 4 || r3.top > innerHeight - 4){ NF136TS.steps.splice(i, 1); return nf136TShow(Math.min(i, NF136TS.steps.length - 1)); } }
  const n = NF136TS.steps.length, last = i === n - 1, lab = NF136TS.el ? nf136TLabel(NF136TS.el) : '', ic = st.ic || (NF136TS.el ? nf136TIcon(NF136TS.el) : '');
  const words = nf136TEsc(st.p).replace(/\{label\}/g, lab ? `<b class="nf136t-q">${nf136TEsc(lab)}</b>` : 'it');
  const chip = st.intro ? `<span class="nf136t-tag">${ic}<span>1-minute tour</span></span>` : st.outro ? '<span class="nf136t-tag ok"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg><span>All set</span></span>' : (lab && lab.toLowerCase().replace(/[^a-z0-9]/g, '') !== String(st.h).toLowerCase().replace(/[^a-z0-9]/g, '') ? `<span class="nf136t-chip">${ic}<span>${nf136TEsc(lab)}</span></span>` : '');
  const card = root.querySelector('.nf136t-card');
  card.innerHTML = `<button type="button" class="nf136t-x" aria-label="Close the tour" onclick="nf136TClose()"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <div class="nf136t-bars">${NF136TS.steps.map((x, j) => `<i class="${j < i ? 'done' : j === i ? 'now' : ''}"><u></u></i>`).join('')}</div>
    <div class="nf136t-top"><span>${nf136TEsc(NF136TS.title)} · ${i + 1} of ${n}</span></div>
    ${chip}
    <h3>${nf136TEsc(st.intro ? 'Welcome to ' + st.h : st.h)}</h3><p>${words}</p>
    <div class="nf136t-foot"><button type="button" class="nf136t-b s" onclick="nf136TGo(-1)"${i ? '' : ' disabled'}>Back</button>
      <button type="button" class="nf136t-pp" onclick="nf136TPlay(!NF136TS.play)" aria-label="${NF136TS.play ? 'Pause' : 'Play'}">${NF136TS.play ? '<svg viewBox="0 0 24 24" width="18" height="18"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>' : '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>'}</button>
      <button type="button" class="nf136t-b p" onclick="${last ? 'nf136TClose()' : 'nf136TGo(1)'}">${last ? 'Start using it' : i ? 'Next' : 'Show me'}</button></div>`;
  card.classList.remove('nf136t-in'); void card.offsetWidth; card.classList.add('nf136t-in');
  nf136TPlace(true);
}
function nf136TPlace(jump){
  const root = document.getElementById('nf136T'); if(!root) return;
  const spot = root.querySelector('.nf136t-spot'), card = root.querySelector('.nf136t-card'), hand = root.querySelector('.nf136t-hand');
  const phone = innerWidth < 760, el = NF136TS.el;
  if(el && el.isConnected){
    const r = el.getBoundingClientRect(), pad = 8;
    const x = Math.max(6, r.left - pad), y = Math.max(6, r.top - pad), w = Math.min(innerWidth - 12, r.width + pad * 2), h = Math.min(innerHeight - 12, r.height + pad * 2);
    Object.assign(spot.style, {left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', opacity: 1});
    // the pointer glides to the element and taps it
    const hx = Math.min(innerWidth - 40, r.left + Math.min(r.width * .6, 160)), hy = Math.min(innerHeight - 40, r.top + Math.min(r.height * .62, 60));
    if(jump || NF136TS.px == null || Math.abs(NF136TS.px - hx) > 2 || Math.abs(NF136TS.py - hy) > 2){ hand.style.transform = `translate(${hx}px, ${hy}px)`; hand.style.opacity = 1; if(jump){ hand.classList.remove('tap'); void hand.offsetWidth; hand.classList.add('tap'); } NF136TS.px = hx; NF136TS.py = hy; }
    if(phone){ Object.assign(card.style, {left: '', top: '', right: '', bottom: ''}); const ch = card.offsetHeight || 250, up = r.bottom > innerHeight - ch - 20 && r.top > ch + 40; if(card.classList.contains('nf136t-up') !== up) card.classList.toggle('nf136t-up', up); }
    else {
      const cw = card.offsetWidth || 380, ch = card.offsetHeight || 220, gap = 18;
      let top = r.bottom + gap; if(top + ch > innerHeight - 12) top = r.top - ch - gap; if(top < 12) top = Math.min(innerHeight - ch - 12, Math.max(12, r.top + r.height / 2 - ch / 2));
      let left = r.left + r.width / 2 - cw / 2; left = Math.max(16, Math.min(innerWidth - cw - 16, left));
      if(top < r.bottom && top + ch > r.top && left < r.right && left + cw > r.left){
        if(r.right + gap + cw < innerWidth - 12) left = r.right + gap; else if(r.left - gap - cw > 12) left = r.left - gap - cw;
        else { left = innerWidth - cw - 24; top = innerHeight - ch - 24; } }
      Object.assign(card.style, {left: left + 'px', top: top + 'px', right: 'auto', bottom: 'auto'});
    }
  } else {
    Object.assign(spot.style, {opacity: 0}); hand.style.opacity = 0;
    if(!phone){ const cw = card.offsetWidth || 420, ch = card.offsetHeight || 240; Object.assign(card.style, {left: (innerWidth - cw) / 2 + 'px', top: Math.max(24, (innerHeight - ch) / 2) + 'px', right: 'auto', bottom: 'auto'}); }
    else { Object.assign(card.style, {left: '', top: '', right: '', bottom: ''}); if(card.classList.contains('nf136t-up')) card.classList.remove('nf136t-up'); }
  }
}
function nf136TTick(now){
  if(!NF136TS.on) return;
  try{
    nf136TPlace(false);
    const bar = document.querySelector('#nf136T .nf136t-bars i.now u');
    if(NF136TS.play){ const used = now - NF136TS.t0, f = Math.min(1, used / NF136TS.left); if(bar) bar.style.width = (f * 100) + '%'; if(f >= 1){ if(NF136TS.i < NF136TS.steps.length - 1) nf136TShow(NF136TS.i + 1); else { nf136TPlay(false); if(bar) bar.style.width = '100%'; } } }
  }catch(e){ console.warn('tour', e); nf136TClose(); return; }
  NF136TS.raf = requestAnimationFrame(nf136TTick);
}
function nf136TGo(d){ const i = Math.max(0, Math.min(NF136TS.steps.length - 1, NF136TS.i + d)); nf136TShow(i); }
function nf136TPlay(on){ if(!NF136TS.on) return; const bar = document.querySelector('#nf136T .nf136t-bars i.now u'), w = bar ? parseFloat(bar.style.width) || 0 : 0;
  if(on){ NF136TS.left = Math.max(1200, NF136T_DUR * (1 - w / 100)); NF136TS.t0 = performance.now(); if(NF136TS.i === NF136TS.steps.length - 1 && w >= 99){ nf136TShow(0); NF136TS.play = true; return; } }
  NF136TS.play = !!on; const pp = document.querySelector('#nf136T .nf136t-pp'); if(pp){ pp.setAttribute('aria-label', on ? 'Pause' : 'Play'); pp.innerHTML = on ? '<svg viewBox="0 0 24 24" width="18" height="18"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>' : '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>'; } }
function nf136TClose(quiet){
  NF136TS.on = false; try{ cancelAnimationFrame(NF136TS.raf); }catch(e){}
  const r = document.getElementById('nf136T'); if(r) r.remove();
  if(document.documentElement.classList.contains('nf136t-on')) document.documentElement.classList.remove('nf136t-on');
  if(!quiet){ try{ if(typeof nf53Paint === 'function') nf53Paint(); }catch(e){} }
}
document.addEventListener('keydown', e => { if(!NF136TS.on) return; if(e.key === 'Escape'){ e.stopPropagation(); nf136TClose(); } else if(e.key === 'ArrowRight') nf136TGo(1); else if(e.key === 'ArrowLeft') nf136TGo(-1); else if(e.key === ' '){ e.preventDefault(); nf136TPlay(!NF136TS.play); } }, true);
// leaving the page ends the tour
(function(){ const nv = window.navigate; if(typeof nv !== 'function') return; const w = function(){ if(NF136TS.on) nf136TClose(true); return nv.apply(this, arguments); }; w._nf7 = nv._nf7; window.navigate = w; try{ navigate = w; }catch(e){} })();
// the ▶ 1-min tour button on every page opens the new tour
try{ nf53Open = nf136TOpen; window.nf53Open = nf136TOpen; }catch(e){}
window.nf136TOpen = nf136TOpen; window.nf136TClose = nf136TClose; window.nf136TGo = nf136TGo; window.nf136TPlay = nf136TPlay;
// every page with a script (and the generic ones) shows the tour button
try{ Object.keys(NF136T_PAGE).forEach(k => { if(typeof NF53 !== 'undefined' && !NF53[k]) NF53[k] = {t: NF136T_PAGE[k], c: '#16A34A', s: []}; }); }catch(e){}

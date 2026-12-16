// node dev/tests/summit_reports.mjs  -> renders the three Summit reports for normal and hard cases and checks the rules the owner set.
import * as S from '../../supabase/functions/coach-mail/summit.js';
import {sampleFacts, sampleMonth} from '../../supabase/functions/coach-mail/sample.js';
import {nf126Build} from '../../supabase/functions/coach-mail/engine.js';
import fs from 'fs';
const src = fs.readFileSync(new URL('../src/r126.js', import.meta.url), 'utf8'), a = src.indexOf('function nf126Demo'), b = src.indexOf('/* ---------- the analysis');
const demo = new Function('APP_TODAY', src.slice(a, b) + ';return nf126Demo')('2026-12-14')(30), f = sampleFacts('2026-12-14'), shop = 'Test <Shop>';
const empty = {day: '2026-12-16', from: '2026-12-07', to: '2026-12-13', days: [0, 0, 0, 0, 0, 0, 0], prev: 0, last7: 0, prev7: 0, cash: null, items: [], stock: [], owes: {count: 0, total: 0, list: []}, bills: [], arriving: []};
const R = {daily: S.daily(S.dailyData(f, shop)), weekly: S.weekly(S.weeklyData(f, shop)), monthly: S.monthly(S.monthlyData(sampleMonth(), shop, 'December 2026')), monthlyReal: S.monthly(S.monthlyData(nf126Build(demo), shop, 'December 2026', true)), dailyEmpty: S.daily(S.dailyData(empty, shop)), weeklyEmpty: S.weekly(S.weeklyData(empty, shop)), monthlyEmpty: S.monthly(S.monthlyData(nf126Build({days: 30, products: []}), shop, 'December 2026')), monthlyLoss: S.monthly(S.monthlyData(nf126Build({...demo, opex_now: 90000}), shop, 'December 2026'))};
let bad = 0; const ok = (n, c) => { if(!c) bad++; console.log(c ? 'ok  ' : 'FAIL', n); };
for(const [k, r] of Object.entries(R)){ ok(k + ': no broken values', !/NaN|undefined|Infinity/.test(r.html)); ok(k + ': no strikethrough', !/<s>|<del>|line-through/.test(r.html)); ok(k + ': under Gmail\'s 102 KB limit', Buffer.byteLength(r.html) < 100000); ok(k + ': no dead links', !/href="#?"/.test(r.html)); ok(k + ': names are escaped', !r.html.includes('<Shop>')); }
ok('late customers have a button', /#do-chase/.test(R.daily.html) && /#do-chase/.test(R.weekly.html)); ok('before and after labels', />Before</.test(R.monthly.html) && />After</.test(R.monthly.html));
// the approved design: these words and colours must stay
for(const x of ['Clear skies, with a storm over dog food', 'Dog food arrives, or you run out', 'Count the sales and close the week.', "Can you pay Friday's bill? Yes."]) ok('daily keeps: ' + x, R.daily.html.includes(x));
for(const x of ['Higher than last week, with the peak on Saturday', '<b>so fill your shelves by Thursday.</b>', 'The front ridge follows your sales']) ok('weekly keeps: ' + x, R.weekly.html.includes(x));
for(const x of ['You climbed all month. You kept only the tip.', 'Same sales, higher costs, less profit.', 'Old price: ', 'of every ₱100']) ok('monthly keeps: ' + x, R.monthly.html.includes(x));
ok('climb line joins the dots', (R.daily.html.match(/line\.png/g) || []).length === 6); ok('opt-out link only in emails', /do-emails/.test(R.monthlyReal.html) && !/do-emails/.test(R.monthly.html));
const out = process.argv[2]; if(out){ fs.mkdirSync(out, {recursive: true}); for(const k in R) fs.writeFileSync(`${out}/${k}.html`, R[k].html); }
process.exit(bad ? 1 : 0);

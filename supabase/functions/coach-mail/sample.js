// Sample shop for the demo account and the tests: the exact numbers of the approved Round 4 Summit design.
// sampleFacts() has the same shape as the SQL function nifti_report_facts(); sampleMonth() the shape of nf126Build().
export function sampleFacts(day){ // day: 'YYYY-MM-DD'
  const add = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }, dow = (new Date(day + 'T00:00:00Z').getUTCDay() + 6) % 7, mon = add(day, -dow - 7);
  let fri = add(day, (4 - dow + 7) % 7); if(fri === day || fri === add(day, 6)) fri = add(day, 4);
  return {day, from: mon, to: add(mon, 6), ridge: 'sample', days: [11800, 12400, 12900, 13100, 15700, 17900, 12600], prev: 92700, last7: 96400, prev7: 92700, credit: 7700,
    cash: {now: 61500, start: 58300, in: 88700, suppliers: 74900, bills: 10600, end: 61500},
    items: [{name: 'Cat Litter 10L', qty: 52, rev: 22360}, {name: 'Adult Dog Food 1kg', qty: 63, rev: 14994}, {name: 'Aquarium Filter', qty: 1, rev: 1290}, {name: 'Bird Seed 5kg', qty: 2, rev: 1040}].sort((a, b) => b.qty - a.qty), stock_count: 4,
    stock: [{name: 'Adult Dog Food 1kg', short: 'dog food', unit: 'bags', on_hand: 27, sold14: 126, lead: 2, cost: 214}, {name: 'Cat Litter 10L', unit: 'bags', on_hand: 74, sold14: 104, lead: 2, cost: 380}, {name: 'Bird Seed 5kg', unit: 'bags', on_hand: 80, sold14: 4, lead: 3, cost: 450}, {name: 'Aquarium Filter', on_hand: 22, sold14: 2, lead: 5, cost: 1100}],
    owes: {count: 3, total: 48600, list: [{name: 'Paws & Co.', bal: 22400, days: 52, due: true}, {name: 'Happy Tails', bal: 15700, days: 41, due: true}, {name: 'Corner Pets', bal: 10500, days: 34, due: true}]},
    bills: [{name: 'your supplier', amount: 38000, due: fri}], arriving: []};
}
export function sampleMonth(){
  return {sample: true, K: {sales: 412020, salesPrev: 412020, gp: 55623, gpPrev: 66747, opex: 45808, opexPrev: 39374, opexChg: 16, profit: 9815, profitPrev: 27373, goods: 86.5, run: 11.1, keep: 2.4, keepPrev: 6.6, margin: .135, marginPrev: .162, tgt: .15},
    top: [{key: 'rise', title: 'Raise two prices that fell behind', short: 'Your supplier raised these two. Your price tags stayed the same, so you earn less on every sale.', worth: 9240, keepAfter: 4.5, prices: [{name: 'Adult Dog Food 1kg', cost: 214, price: 238, sug: 252}, {name: 'Cat Litter 10L', cost: 380, price: 430, sug: 455}]},
      {key: 'collect', title: 'Collect ₱48,600 that is late', short: 'You made these sales, but the money is not in your hands yet. The reminder messages are written and ready to send.', worth: 7120, keepAfter: 6.2, tops: [{customer_name: 'Paws & Co.', bal: 22400, days: 52, late: 1}, {customer_name: 'Happy Tails', bal: 15700, days: 41, late: 1}, {customer_name: 'Corner Pets', bal: 10500, days: 34, late: 1}]},
      {key: 'slow', title: 'Stop reordering two slow items', short: 'They hardly sell, but they were reordered anyway. Sell what you have first, then buy again.', worth: 3966, keepAfter: 7.2, dead: [{name: 'Bird Seed 5kg', value: 36000}, {name: 'Aquarium Filter', value: 24200}]}]};
}

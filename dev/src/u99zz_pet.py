# Round 94: the demo becomes a pet food and supplies store (everyday items people know), instead of construction.
# Runs last, over the finished file, so every round's demo data, examples and help text use the same names.
# Only whole demo names and demo sentences are swapped: word lists the order reader uses (semento → cement etc.) stay.
from patchlib import S
R = [
 ('Dela Cruz Hardware Supply', 'Dela Cruz Pet Supply'), ('Dela Cruz Hardware', 'Dela Cruz Pet Supplies'),
 ('Portland Cement 40kg', 'Adult Dog Food 1kg'), ('Portland cement 40kg', 'Adult dog food 1kg'), ('Portland Cement (₱/bag)', 'Adult Dog Food (₱/bag)'),
 ('3 bent angle bars returned', '3 torn dog food sacks returned'), ('2 rolls of wire missing', '2 bags of cat litter missing'), ('Short delivery, 2 rolls of wire', 'Short delivery, 2 bags of cat litter'),
 ('A couple of the angle bars had minor surface rust', 'A couple of the dog food sacks had small tears'), ('Price on the angle bars', 'Price on the dog food sacks'),
 ('5 rolls wire, 20 pcs rebar 12mm', '5 bags cat litter, 20 pcs cat food pouch'), ('Magkano po ang 1/2 plywood? 30 pcs sana', 'Magkano po ang dog food 20kg? 3 sacks sana'),
 ('20 bags Portland cement', '20 bags dog food'), ('Portland Cement', 'Adult Dog Food'), ('Cement 40kg', 'Dog Food 1kg'),
 ('Steel Rebar 12mm', 'Cat Food Pouch 85g'), ('Steel Rebar 10mm', 'Kitten Food Pouch 85g'), ('Steel Rebar (₱/length)', 'Cat Food Pouch (₱/pc)'),
 ('Rebar 16mm', 'Dog Food Can 400g'), ('Rebar 12mm', 'Cat Food Pouch 85g'), ('Rebar 10mm', 'Kitten Food Pouch 85g'),
 ('Structural I-Beams', 'Dog Food Sack 20kg'), ('Galvanized Wire 12ga', 'Cat Litter 10L'), ('Galvanized Wire (₱/roll)', 'Cat Litter (₱/bag)'),
 ('Galvanized Steel Sheet 4x8', 'Flea and Tick Drops'), ('Angle Bars', 'Dog Treats 100g'), ('Welding Rods 3.2mm', 'Dental Chews 7pc'),
 ('Welding Plates 6mm', 'Dog Shampoo 500ml'), ('Wire Mesh Panels', 'Steel Pet Bowl'), ('Welding Gas Cylinder', 'Dry Cat Food 7kg'),
 ('Washed Sand (cu.m)', 'Bird Seed (per 10kg)'), ('Washed Sand', 'Bird Seed 10kg'), ('Crushed Gravel 3/4', 'Hay Bale 5kg'), ('Gravel 3/4', 'Rabbit Pellets 5kg'),
 ('Corrugated Boxes 24x24', 'Pet Carrier Box'), ('Bubble Wrap Roll', 'Poop Bags Roll'), ('Fabricated Steel Brackets', 'Cat Scratcher'),
 ('Custom Steel Frames', 'Pet Bed Medium'), ('Construction Nails 3in', 'Catnip Toy'), ('Cold-Rolled Steel Coil', 'Pet Vitamins 120ml'), ('Assorted Hand Tools', 'Grooming Brush'),
 ('Riverside Builders Corp', 'Riverside Pet Shop'), ('Cavite Steel Works', 'Cavite Vet Clinic'), ('Corazon Welding Shop', 'Corazon Pet Grooming'),
 ('Bayview Construction Co.', 'Bayview Animal Hospital'), ('Bayview Construction', 'Bayview Animal Hospital'), ('Iron Gate Fabrication', 'Iron Gate Kennel'),
 ('Manila Bay Scaffolding Co.', 'Manila Bay Pet Hotel'), ('Villanueva Construction Supply', 'Villanueva Feeds and Pets'), ('JR Bautista Construction', 'JR Bautista Dog Training'),
 ('Ramos Hardware Stall (Palengke)', 'Ramos Pet Stall (Palengke)'), ('Metro Steel Co.', 'Metro Pet Foods Inc.'), ('Metro Steel', 'Metro Pet Foods'),
 ('Cebu Aggregates', 'Cebu Pet Distributors'), ('Northline Welding Materials', 'Northline Pet Care'), ('Northline Steel Trading', 'Northline Pet Trading'),
 ('Guangzhou Steel Exports', 'Guangzhou Pet Exports'), ('Bulacan Cement Depot', 'Bulacan Feeds Depot'), ('Engr. Paolo Cruz', 'Dr. Paolo Cruz'),
 ('Photo_AngleBars_Aug20.jpg', 'Photo_DogTreats_Aug20.jpg'), ('Mill_Certificate_Aug2026.pdf', 'Quality_Certificate_Aug2026.pdf'),
 ('A contractors group near you (example)', 'A pet owners group near you (example)'),
 ('Cement, steel & hardware. Same-day delivery in', 'Dog and cat food, litter and treats. Same-day delivery in'),
 ('Cement & steel, delivered same day in', 'Pet food and supplies, delivered same day in'), ('Steel, rebar & cement supplier', 'Dog food, cat food and litter supplier'),
 ('3 bags of cement torn in the truck', '3 bags of dog food torn in the truck'), ('Short by 1 bundle of rebar', 'Short by 1 box of cat food pouches'),
 ('1 bundle of rebar missing', '1 box of cat food pouches missing'), ('Short delivery, 1 bundle of rebar', 'Short delivery, 1 box of cat food pouches'),
 ('Sent 16mm rebar instead of 12mm', 'Sent kitten pouches instead of adult cat pouches'), ('Cement goes up Oct 1', 'Dog food goes up Oct 1'),
 ('Rebar ordered above your agreed price', 'Cat food ordered above your agreed price'), ('Rebar {0}mm ordered above your agreed price', 'Cat food ordered above your agreed price'),
 ('the rebar delivery', 'the cat food delivery'), ('the rebar ships tomorrow', 'the cat food ships tomorrow'), ('next rebar order', 'next cat food order'),
 ('Cement plant raised prices', 'The brand raised prices'), ('cement up about 8%', 'dog food up about 8%'), ('A ₱5 jump on cement', 'A ₱5 jump on dog food'),
 ('(rebar + tie wire)', '(cat treats + cat food)'), ('e.g. rebar 12', 'e.g. cat food'), ('what they buy, e.g. rebar', 'what they buy, e.g. cat food'),
 ('Rebar 10mm is out of stock until Monday', 'Kitten pouches are out of stock until Monday'), ('GI wire and rebar for a new branch', 'Cat litter and pouches for a new branch'),
 ('bags cement', 'bags dog food'), ('e.g. 5 bags dog food, 1 box nails', 'e.g. 5 bags dog food, 1 box cat treats'),
 ("unit:'length'", "unit:'pc'"), ("unit: 'length'", "unit: 'pc'"),
('Welding supplies', 'Pet supplies'), ('Mang Bert Construction', 'Mang Bert Pet Shop'), ('Mang Ben welding', 'Mang Ben shelf repair'),
 ('2 I-beams dented on delivery', '2 dog food sacks torn on delivery'), ('dela-cruz-hardware', 'dela-cruz-pets'), ('RS Construction', 'RS Pet Clinic'),
 ('Juan Hardware', 'Juan Pet Shop'), ('JV Hardware', 'JV Pet Shop'), ('Gonzales Hardware', 'Gonzales Pet Shop'), ('Sta. Rosa Hardware Center', 'Sta. Rosa Pet Center'),
 ('Rizal Hardware Wholesale', 'Rizal Pet Wholesale'), ('Marikina Hardware Depot', 'Marikina Pet Depot'), ('Kuya Ben Hardware', 'Kuya Ben Pet Shop'), ('Boy Hardware', 'Boy Pet Shop'),
 ('Looking for a second steel supplier', 'Looking for a second pet food supplier'),
 ('JM Builders', 'JM Pet Shop'), ('JRC Builders', 'JRC Pet Clinic'), ('Riverside Builders', 'Riverside Pet Shop'), ('cement and rebar', 'dog food and cat litter'),
 ('Cheaper cement for bulk orders (500+ bags)', 'Cheaper dog food for bulk orders (50+ sacks)'),
]
t = S['text']
for a, b in R:
    t = t.replace(a, b)
    if '&' in a and '&' in b: t = t.replace(a.replace('&', '&amp;'), b.replace('&', '&amp;'))
S['text'] = t

# Round 95: browsers that opened the demo before the switch kept the old names in their saved demo data.
# Rename them once (only keys that hold demo data; a real account's data lives on the server, not here).
import json
pairs = json.dumps([[a, b] for a, b in R if a not in ('bags cement',)], ensure_ascii=False).replace('</', '<\\/')
mig = ("<script>(function(){try{if(localStorage.getItem('nifti-pet-v95'))return;var R=" + pairs +
  ";var ks=[];for(var i=0;i<localStorage.length;i++)ks.push(localStorage.key(i));ks.forEach(function(k){if(!/demo|nf20-rp|nifti-op/i.test(k))return;var v=localStorage.getItem(k),n=v;if(!v)return;R.forEach(function(p){n=n.split(p[0]).join(p[1]);});if(n!==v)localStorage.setItem(k,n);});localStorage.setItem('nifti-pet-v95','1');}catch(e){}})();</script>")
# Round 96: the demo's saved app state (stock, catalog, store items) lives under nifti-app-state-*, which the first
# pass missed. Rename there too, but only when it is the demo's own saved state (it names the demo shop or its items).
mig2 = ("<script>(function(){try{if(localStorage.getItem('nifti-pet-v96'))return;var R=" + pairs +
  ";var ks=[];for(var i=0;i<localStorage.length;i++)ks.push(localStorage.key(i));ks.forEach(function(k){var v=localStorage.getItem(k);if(!v)return;var demo=/demo|nf20-rp|nifti-op/i.test(k)||(/nifti-app-state|nifti-store|nf89|nf90|nf94/i.test(k)&&(v.indexOf('Dela Cruz Hardware')>=0||(v.indexOf('Portland Cement')>=0&&v.indexOf('Steel Rebar')>=0)||v.indexOf('Riverside Builders')>=0||v.indexOf('dela-cruz-hardware')>=0));if(!demo)return;var n=v;R.forEach(function(p){n=n.split(p[0]).join(p[1]);});if(n!==v)localStorage.setItem(k,n);});localStorage.setItem('nifti-pet-v96','1');}catch(e){}})();</script>")
i = t.index('<script')
t = t[:i] + mig + mig2 + t[i:]
S['text'] = t

/* Registo mobile app: one script for the buyer, supplier and consultant apps.
   The role comes from <html data-role>. All data is sample data. */
(function(){
"use strict";
var MEM = {};          /* each profile's state, kept while you switch between them */
var ROUTER = null;     /* the running profile's router */
var PROFILES = [["buyer","Buyer","Everfresh Import LLC","Amit"],["supplier","Supplier","Parle Mumbai","Neha"],["consultant","Consultant","3 client companies","Sara"]];
var ABOUT = {buyer:"Watch suppliers, shipments and documents. Act on what's held or expiring, and approve what your AI agents draft.",
  supplier:"Answer buyer requests, upload documents with your camera, and renew your FDA registration before the window closes.",
  consultant:"Keep every client in view: their risk, documents and the regulatory changes that affect them."};
function boot(ROLE){
var $ = function(s, r){ return (r||document).querySelector(s); }, $$ = function(s, r){ return [].slice.call((r||document).querySelectorAll(s)); };
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
var P = {home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>', users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.8c1.6.8 2.6 2.5 3 5.2"/>',
  doc:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>', robot:'<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9.5 13h.01M14.5 13h.01M9.5 16h5M3 12.5v3M21 12.5v3"/>',
  more:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>', bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/>',
  back:'<path d="M15 5l-7 7 7 7"/>', chev:'<path d="M9 5l7 7-7 7"/>', down:'<path d="M6 9l6 6 6-6"/>', search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z"/>', close:'<path d="M6 6l12 12M18 6L6 18"/>',
  camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', ship:'<path d="M3 15l2 5h14l2-5zM6 15V9h12v6M9 9V5h6v4"/>', cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6l8.5 7 8.5-7"/>', task:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 12l2.5 2.5 4.5-5"/>', law:'<path d="M12 3v18M5 7h14M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0zM8 21h8"/>',
  switch:'<path d="M7 7h12l-3-3M17 17H5l3 3"/>', desk:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>', user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.3-7 8-7s7 2.5 8 7"/>', upload:'<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>', pin:'<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', box:'<path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9"/>'};
function ic(n, c){ return '<svg class="ic'+(c?' '+c:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+P[n]+'</svg>'; }
var LOGO = '<span class="logo" aria-hidden="true"><svg width="20" height="26" viewBox="0 0 34 44"><path fill="#e8413a" d="M16 0l3.6 8.6 9.2.7-7 6 2.2 9-8-4.9-7.9 4.9 2.2-9-7-6 9.2-.7z"/><path fill="#172b4c" d="M27 21l1.8 4.3 4.6.4-3.5 3 1.1 4.5-4-2.5-4 2.5 1.1-4.5-3.5-3 4.6-.4z"/></svg></span>';
function band(s){ return s>=90 ? ["Low risk","green"] : s>=70 ? ["Moderate","amber"] : ["High risk","red"]; }
function ring(v, cls){ var c = v>=90 ? "#1e6b33" : v>=70 ? "#b07a00" : "#b3261e"; return '<span class="ring'+(cls?' '+cls:'')+'" style="--v:'+v+';--c:'+c+'" role="img" aria-label="Regiscore '+v+'%"><b>'+v+'%</b></span>'; }
function stTag(st){ var m = {Valid:"green", Compliant:"green", Shared:"green", Cleared:"green", "On time":"green", Expiring:"amber", "Needs changes":"amber", "To check":"blue", "In transit":"blue", Requested:"blue", Expired:"red", Missing:"red", Held:"red", "Not filed":"red", "Due soon":"amber"}; return '<span class="tag '+(m[st]||"grey")+'">'+esc(st)+'</span>'; }
function ini(n){ return n.replace(/[^A-Za-z ]/g,"").split(" ").filter(Boolean).slice(0,2).map(function(w){ return w[0]; }).join("").toUpperCase(); }
function hello(){ var h = new Date().getHours(); return h<12 ? "Good morning" : h<17 ? "Good afternoon" : "Good evening"; }
function now(){ var d = new Date(); return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"); }

/* ================= data ================= */
var D = {
 buyer:{ app:"Buyer", co:"Everfresh Import LLC", place:"Everfresh Delhi", places:["Everfresh Delhi","Everfresh Mumbai","Everfresh Kochi"], user:"Amit", score:62, listTab:"Suppliers",
  scoreNext:"Expired and expiring supplier documents are holding it back.",
  items:[
   {id:"lt", n:"LT Foods", c:"India", cat:"Rice and grains", s:62, issue:"GMP certificate expired on 2 Dec", reg:"14523987610"},
   {id:"al", n:"Allanasons", c:"India", cat:"Frozen foods", s:66, issue:"Allergen statement expires in 21 days", reg:"12876534901"},
   {id:"fh", n:"Fresh Harvest Exports", c:"Vietnam", cat:"Fruit and vegetables", s:71, issue:"Certificate of analysis missing: 3 reminders unanswered", reg:"17654320988"},
   {id:"am", n:"Amul", c:"India", cat:"Dairy", s:78, issue:"Shipment 343 held for labelling", reg:"11223344556"},
   {id:"ms", n:"Mexi Salsa SA", c:"Mexico", cat:"Sauces", s:85, issue:"FDA registration to renew by 31 Dec", reg:"15599002211"},
   {id:"pp", n:"Parle Products", c:"India", cat:"Bakery", s:88, issue:"No open issues", reg:"13579246801"},
   {id:"ks", n:"Kerala Spice Traders", c:"India", cat:"Spices", s:92, issue:"No open issues", reg:"16677889900"},
   {id:"oa", n:"Olivar Andaluz", c:"Spain", cat:"Olive oil", s:95, issue:"No open issues", reg:"18800112233"}],
  docs:[
   {id:"d1", n:"GMP certificate", o:"LT Foods", oid:"lt", st:"Expired", dt:"Expired 2 Dec 2026", tpl:"GMP Certificate"},
   {id:"d2", n:"Allergen statement", o:"Allanasons", oid:"al", st:"Expiring", dt:"Expires 14 Jan 2027", tpl:"Allergen Statement"},
   {id:"d3", n:"Corrected label, shipment 343", o:"Amul", oid:"am", st:"Requested", dt:"Requested 22 Dec 2026", tpl:"Nutrition Label Review"},
   {id:"d4", n:"Certificate of analysis", o:"Fresh Harvest Exports", oid:"fh", st:"Missing", dt:"Asked 3 times since 2 Dec", tpl:"Certificate of Analysis"},
   {id:"d5", n:"HACCP plan", o:"Allanasons", oid:"al", st:"To check", dt:"Uploaded today, 08:12", tpl:"HACCP Plan", chk:"haccp"},
   {id:"d6", n:"Certificate of analysis, lot 2611", o:"Amul", oid:"am", st:"To check", dt:"Uploaded yesterday", tpl:"Certificate of Analysis", chk:"coa"},
   {id:"d7", n:"FDA Food Facility Registration", o:"Mexi Salsa SA", oid:"ms", st:"Expiring", dt:"Renew by 31 Dec 2026", tpl:"FDA Food Facility Registration"},
   {id:"d8", n:"FDA Food Facility Registration", o:"Kerala Spice Traders", oid:"ks", st:"Valid", dt:"Renewed 12 Nov 2026", tpl:"FDA Food Facility Registration", chk:"ffr"}],
  ships:[
   {id:"343", who:"Amul", oid:"am", port:"Port of New York", eta:"Arrived 20 Dec", st:"Held", pn:"Filed", fda:"Held for labelling", next:"Send the corrected label to FDA. Usually released in about 3 days.", act:"Ask Amul for the corrected label", done:"Request sent to Amul today. We'll tell you when they reply."},
   {id:"351", who:"Allanasons", oid:"al", port:"Port of Savannah", eta:"Arrives 27 Dec", st:"Not filed", pn:"Not filed", fda:"Not yet at port", next:"Ask Allanasons' broker to file Prior Notice. Food without it is refused at the port.", act:"Ask Allanasons to file Prior Notice", done:"Request sent to Allanasons today. We'll tell you when it's filed."},
   {id:"352", who:"LT Foods", oid:"lt", port:"Port of Los Angeles", eta:"Arrives 29 Dec", st:"On time", pn:"Filed", fda:"Not yet at port", next:"Nothing to do."},
   {id:"355", who:"Kerala Spice Traders", oid:"ks", port:"Port of Newark", eta:"Arrived 18 Dec", st:"Cleared", pn:"Filed", fda:"May proceed", next:"Nothing to do."},
   {id:"358", who:"Olivar Andaluz", oid:"oa", port:"Port of Houston", eta:"Arrives 4 Jan", st:"In transit", pn:"Filed", fda:"Not yet at port", next:"Nothing to do."}],
  prods:[
   {id:"p1", n:"Basmati rice 5 kg", by:"LT Foods", oid:"lt", cat:"Rice and grains", c:"India", s:62, hs:"1006.30", issue:"Matches an open FDA import alert for pesticide residues (sample)", last:"Shipment 352 · arrives 29 Dec", docs:["d1"]},
   {id:"p2", n:"Frozen paratha 400 g", by:"Allanasons", oid:"al", cat:"Frozen foods", c:"India", s:66, hs:"1905.90", issue:"Allergen statement expires in 21 days", last:"Shipment 351 · arrives 27 Dec", docs:["d2","d5"]},
   {id:"p3", n:"Cheese slices 200 g", by:"Amul", oid:"am", cat:"Dairy", c:"India", s:71, hs:"0406.30", issue:"Label held by FDA in shipment 343", last:"Shipment 343 · held", docs:["d3","d6"]},
   {id:"p4", n:"Dragon fruit, fresh", by:"Fresh Harvest Exports", oid:"fh", cat:"Fruit and vegetables", c:"Vietnam", s:72, hs:"0810.90", issue:"Certificate of analysis missing", last:"Last shipment 2 Dec", docs:["d4"]},
   {id:"p5", n:"Salsa verde 450 g", by:"Mexi Salsa SA", oid:"ms", cat:"Sauces", c:"Mexico", s:84, hs:"2103.90", issue:"Acidified food: process filing on record; facility registration to renew by 31 Dec", last:"Last shipment 9 Dec", docs:["d7"]},
   {id:"p6", n:"Parle-G biscuits 250 g", by:"Parle Products", oid:"pp", cat:"Bakery", c:"India", s:88, hs:"1905.31", issue:"No open issues", last:"Last shipment 11 Dec", docs:[]},
   {id:"p7", n:"Black pepper, whole 500 g", by:"Kerala Spice Traders", oid:"ks", cat:"Spices", c:"India", s:92, hs:"0904.11", issue:"No open issues", last:"Shipment 355 · cleared", docs:["d8"]},
   {id:"p8", n:"Extra virgin olive oil 1 L", by:"Olivar Andaluz", oid:"oa", cat:"Olive oil", c:"Spain", s:95, hs:"1509.20", issue:"No open issues", last:"Shipment 358 · arrives 4 Jan", docs:[]}],
  notifs:[["Shipment 343 is held","FDA is holding Amul's shipment at the Port of New York for labelling.","#ship/343","1 h"],["GMP certificate expired","LT Foods: Regiscore dropped to 62%.","#doc/d1","3 h"],["3 emails waiting for your approval","Document Expiry Follow-up drafted reminders.","#agents","4 h"],["Prior Notice not filed","Shipment 351 from Allanasons arrives in 3 days.","#ship/351","5 h"],["New document to check","Allanasons uploaded a HACCP plan.","#doc/d5","Today"]],
  tasks:["Get FDA Registration renewed for Everfresh Import LLC, Facility 3","Review LT Foods: Regiscore fell to 62% (high risk)","Call Fresh Harvest Exports about the certificate of analysis"],
  ask:[["Which suppliers are high risk?","2 suppliers are high risk: <b>LT Foods (62%)</b>, because its GMP certificate expired, and <b>Allanasons (66%)</b>, because its allergen statement expires in 21 days. Asking both for updated documents would move them out of high risk."],["Why is shipment 343 held?","FDA is holding Amul's shipment 343 at the Port of New York for <b>labelling</b>. Sending the corrected label usually releases it in about 3 days."],["What should I do first today?","1. Ask Amul for the corrected label for shipment 343.<br>2. Get Prior Notice filed for shipment 351 (arrives 27 Dec).<br>3. Approve the 3 reminder emails your agent drafted."]]},
 supplier:{ app:"Supplier", co:"Parle", place:"Parle Mumbai", places:["Parle Mumbai","Parle Bengaluru","Parle Indore"], user:"Neha", score:60, listTab:"Buyers",
  scoreNext:"Uploading your GMP certificate raises it to about 73%.",
  items:[
   {id:"ev", n:"Everfresh Import LLC", c:"United States", cat:"Importer", s:91, issue:"2 open requests: allergen statement, HACCP plan"},
   {id:"gg", n:"Golden Gate Foods", c:"United States", cat:"Distributor", s:88, issue:"2 open requests: GMP certificate, certificate of analysis"},
   {id:"at", n:"Atlantic Grocers Inc", c:"United States", cat:"Retailer", s:84, issue:"1 open request: FDA registration"},
   {id:"ls", n:"Lone Star Pantry", c:"United States", cat:"Retailer", s:79, issue:"No open requests"},
   {id:"ml", n:"Maple Leaf Distributors", c:"Canada", cat:"Distributor", s:86, issue:"No open requests"}],
  reqs:[
   {id:"r1", b:"Everfresh Import LLC", bid:"ev", d:"Allergen statement", doc:"m2", due:"Due 30 Dec"},
   {id:"r2", b:"Everfresh Import LLC", bid:"ev", d:"HACCP plan", doc:"m3", due:"Due 30 Dec"},
   {id:"r3", b:"Golden Gate Foods", bid:"gg", d:"GMP certificate", doc:"m1", due:"Due 27 Dec"},
   {id:"r4", b:"Golden Gate Foods", bid:"gg", d:"Certificate of analysis, lot 2611", doc:"m5", due:"Due 2 Jan"},
   {id:"r5", b:"Atlantic Grocers Inc", bid:"at", d:"FDA Food Facility Registration", doc:"m4", due:"Due 5 Jan"}],
  docs:[
   {id:"m1", n:"GMP certificate", o:"Parle Mumbai", st:"Expired", dt:"Expired 2 Dec 2026", tpl:"GMP Certificate"},
   {id:"m2", n:"Allergen statement", o:"Parle Mumbai", st:"Valid", dt:"Valid to 31 Aug 2027", tpl:"Allergen Statement", chk:"allergen"},
   {id:"m3", n:"HACCP plan", o:"Parle Mumbai", st:"Valid", dt:"Reviewed 3 Oct 2026", tpl:"HACCP Plan", chk:"haccpok"},
   {id:"m4", n:"FDA Food Facility Registration", o:"Parle Mumbai", st:"Due soon", dt:"Renew by 31 Dec 2026", tpl:"FDA Food Facility Registration", chk:"ffr"},
   {id:"m5", n:"Certificate of analysis, lot 2611", o:"Parle Mumbai", st:"Valid", dt:"Issued 1 Dec 2026", tpl:"Certificate of Analysis", chk:"coaok"},
   {id:"m6", n:"Nutrition label, Parle-G 250 g", o:"Parle Mumbai", st:"Needs changes", dt:"Checked today, 07:02", tpl:"Nutrition Label Review", chk:"label"}],
  ships:[
   {id:"S-2620", who:"Lone Star Pantry", oid:"ls", port:"Port of Houston", eta:"Arrived 21 Dec", st:"Held", pn:"Filed", fda:"FDA asked to see the label", next:"FDA wants the Parle-G 250 g label. Fix the added sugars line, then send it.", act:"Send the corrected label to FDA", done:"Corrected label sent today. Release usually takes about 3 days."},
   {id:"S-2615", who:"Everfresh Import LLC", oid:"ev", port:"Port of New York", eta:"Sails 27 Dec · arrives 14 Jan", st:"Not filed", pn:"Not filed yet", fda:"Not yet at port", next:"Prior Notice must be filed before the shipment arrives. Registrar Corp can file it for you.", act:"Ask Registrar Corp to file Prior Notice", done:"Registrar Corp will file Prior Notice and send you the confirmation number."},
   {id:"S-2611", who:"Golden Gate Foods", oid:"gg", port:"Port of Oakland", eta:"Arrives 2 Jan", st:"In transit", pn:"Filed", fda:"Not yet at port", next:"Nothing to do."},
   {id:"S-2598", who:"Atlantic Grocers Inc", oid:"at", port:"Port of Savannah", eta:"Arrived 15 Dec", st:"Cleared", pn:"Filed", fda:"May proceed", next:"Nothing to do."}],
  prods:[
   {id:"sp1", n:"Parle-G biscuits 250 g", by:"Parle Mumbai", cat:"Bakery", c:"Sold to Everfresh Import LLC, Lone Star Pantry", s:68, hs:"1905.31", issue:"Nutrition label needs changes: added sugars line missing (21 CFR 101.9)", last:"S-2620 · held at Houston", docs:["m6"]},
   {id:"sp2", n:"Hide & Seek cookies 120 g", by:"Parle Mumbai", cat:"Bakery", c:"Sold to Golden Gate Foods", s:86, hs:"1905.31", issue:"Allergens declared: wheat, milk, soy", last:"S-2611 · arrives 2 Jan", docs:["m2"]},
   {id:"sp3", n:"Monaco crackers 75 g", by:"Parle Mumbai", cat:"Bakery", c:"Sold to Atlantic Grocers Inc", s:90, hs:"1905.90", issue:"No open issues", last:"S-2598 · cleared", docs:["m5"]},
   {id:"sp4", n:"Krackjack biscuits 200 g", by:"Parle Mumbai", cat:"Bakery", c:"New for 2027", s:80, hs:"1905.31", issue:"Category added in your FDA renewal: confirm it before submitting", last:"Not shipped yet", docs:["m4"]}],
  notifs:[["FDA renewal window closes in 7 days","Parle Mumbai isn't renewed yet.","#renew","1 h"],["Golden Gate Foods needs your GMP certificate","Yours expired on 2 Dec.","#req/r3","2 h"],["Nutrition label needs changes","Parle-G 250 g: added sugars line missing.","#doc/m6","3 h"],["New request from Atlantic Grocers","FDA Food Facility Registration.","#req/r5","Yesterday"]],
  tasks:["Upload the renewed GMP certificate","Review and submit the FDA renewal for Parle Mumbai by 31 Dec","Fix the Parle-G 250 g nutrition label"],
  ask:[["How do I raise my Regiscore?","Your Regiscore is <b>60%</b>. Uploading the renewed <b>GMP certificate</b> raises it to about 73%, and renewing your FDA registration adds about 6 points more."],["When must I renew my FDA registration?","Food facility registrations are renewed between <b>1 October and 31 December</b> in even-numbered years. This year's window closes on <b>31 December 2026</b>, in 7 days."],["Which buyers are waiting on me?","<b>Golden Gate Foods</b> is waiting for your GMP certificate (due 27 Dec). Everfresh Import LLC and Atlantic Grocers asked for documents you already have, so you can send them now."]]},
 consultant:{ app:"Consultant", co:"Compliance consultant", place:"3 client companies", places:null, user:"Sara", score:75, listTab:"Clients",
  items:[
   {id:"ev", n:"Everfresh Import LLC", c:"Delhi, India", cat:"Food importer", s:62, issue:"2 expired supplier documents · shipment 343 held", open:4},
   {id:"gf", n:"Golden Fields Foods", c:"Fresno, United States", cat:"Food manufacturer", s:78, issue:"FDA registration renewal due by 31 Dec", open:1},
   {id:"cs", n:"Coastal Spice Co", c:"Kochi, India", cat:"Spice exporter", s:84, issue:"Import alert update names 2 of its suppliers (sample)", open:1}],
  docs:[
   {id:"c1", n:"GMP certificate", o:"LT Foods · for Everfresh Import LLC", oid:"ev", st:"Expired", dt:"Expired 2 Dec 2026", tpl:"GMP Certificate"},
   {id:"c2", n:"HACCP plan", o:"Allanasons · for Everfresh Import LLC", oid:"ev", st:"To check", dt:"Uploaded today, 08:12", tpl:"HACCP Plan", chk:"haccp"},
   {id:"c3", n:"FDA Food Facility Registration", o:"Golden Fields Foods", oid:"gf", st:"Due soon", dt:"Renew by 31 Dec 2026", tpl:"FDA Food Facility Registration", chk:"ffr"},
   {id:"c4", n:"Certificate of analysis, lot 7712", o:"Kerala Spice Traders · for Coastal Spice Co", oid:"cs", st:"Missing", dt:"Asked 2 times", tpl:"Certificate of Analysis"},
   {id:"c5", n:"Allergen statement", o:"Allanasons · for Everfresh Import LLC", oid:"ev", st:"Expiring", dt:"Expires 14 Jan 2027", tpl:"Allergen Statement"}],
  updates:[
   {id:"u1", t:"Food Traceability Rule (FSMA 204)", d:"Compliance date: 20 July 2028", who:"Everfresh Import LLC, Golden Fields Foods", body:"Companies that make, process, pack or hold foods on FDA's Food Traceability List must keep key data elements for critical tracking events and provide them to FDA within 24 hours when asked. FDA moved the compliance date to 20 July 2028."},
   {id:"u2", t:"Food facility registration renewal", d:"Window closes 31 December 2026", who:"Golden Fields Foods", body:"Food facility registrations must be renewed between 1 October and 31 December of each even-numbered year. Golden Fields Foods hasn't renewed yet."},
   {id:"u3", t:"Import alert update: spices (sample)", d:"Published this week", who:"Coastal Spice Co", body:"A sample import alert update names 2 of Coastal Spice Co's suppliers. Shipments from listed firms may be detained without physical examination."}],
  ships:[
   {id:"343", who:"Everfresh Import LLC", oid:"ev", port:"Port of New York", eta:"Arrived 20 Dec", st:"Held", pn:"Filed", fda:"Held for labelling", next:"Amul's corrected label usually releases it in about 3 days.", act:"Remind Everfresh to send the label", done:"Reminder sent to Everfresh Import LLC today."},
   {id:"351", who:"Everfresh Import LLC", oid:"ev", port:"Port of Savannah", eta:"Arrives 27 Dec", st:"Not filed", pn:"Not filed", fda:"Not yet at port", next:"Prior Notice isn't filed. Food without it is refused at the port.", act:"Ask Everfresh's broker to file Prior Notice", done:"Request sent to Everfresh's broker today."},
   {id:"CS-77", who:"Coastal Spice Co", oid:"cs", port:"Port of Newark", eta:"Arrives 6 Jan", st:"In transit", pn:"Filed", fda:"Not yet at port", next:"An import alert update names this shipment's supplier (sample). Check it before it arrives.", act:"Tell Coastal Spice Co about the alert", done:"Coastal Spice Co was told today."},
   {id:"GF-118", who:"Golden Fields Foods", oid:"gf", port:"Port of Los Angeles", eta:"Arrived 19 Dec", st:"Cleared", pn:"Filed", fda:"May proceed", next:"Nothing to do."}],
  prods:[
   {id:"cp1", n:"Basmati rice 5 kg", by:"Everfresh Import LLC", oid:"ev", cat:"Rice and grains", c:"From LT Foods, India", s:62, hs:"1006.30", issue:"Matches an open FDA import alert for pesticide residues (sample)", last:"Shipment 352 · arrives 29 Dec", docs:["c1"]},
   {id:"cp2", n:"Cucumbers, fresh", by:"Golden Fields Foods", oid:"gf", cat:"Fresh produce", c:"Grown in California", s:76, hs:"0707.00", issue:"On the Food Traceability List: FSMA 204 records needed by 20 July 2028", last:"Shipment GF-118 · cleared", docs:["c3"]},
   {id:"cp3", n:"Ground turmeric 200 g", by:"Coastal Spice Co", oid:"cs", cat:"Spices", c:"From Kerala Spice Traders, India", s:70, hs:"0910.30", issue:"Supplier named in an import alert update (sample)", last:"Shipment CS-77 · arrives 6 Jan", docs:["c4"]},
   {id:"cp4", n:"Cheese slices 200 g", by:"Everfresh Import LLC", oid:"ev", cat:"Dairy", c:"From Amul, India", s:71, hs:"0406.30", issue:"Label held by FDA in shipment 343", last:"Shipment 343 · held", docs:["c5"]}],
  notifs:[["Golden Fields Foods: renewal due","FDA registration renewal closes 31 Dec.","#client/gf","1 h"],["Everfresh: shipment 343 held","Held for labelling at the Port of New York.","#client/ev","2 h"],["3 weekly digests drafted","Client Portfolio Monitor is waiting for your approval.","#agents","4 h"],["FSMA 204 affects 2 clients","Compliance date 20 July 2028.","#update/u1","Yesterday"]],
  tasks:["Golden Fields Foods: FDA registration renewal due by 31 Dec","Book a traceability plan review with Golden Fields Foods","Send Everfresh the December compliance report"],
  ask:[["Which client needs me most?","<b>Everfresh Import LLC</b> (Regiscore 62%): 2 expired supplier documents and shipment 343 held for labelling. Then <b>Golden Fields Foods</b>, whose FDA registration renewal closes on 31 December."],["What does FSMA 204 mean for my clients?","The Food Traceability Rule applies to Everfresh Import LLC and Golden Fields Foods. They must keep key data elements for critical tracking events. The compliance date is <b>20 July 2028</b>."],["Summarise this week for my clients","Everfresh: 62%, 2 expired documents, 1 held shipment. Golden Fields: 78%, renewal due 31 Dec. Coastal Spice: 84%, import alert update to review (sample)."]]}
}[ROLE];

/* document checks against templates (citations are the rules each template checks) */
var CHK = {
 haccp:{v:"Needs changes", c:"amber", r:[["ok","Hazard analysis","HACCP principle 1"],["ok","Critical control points identified","HACCP principle 2"],["fail","Critical limits for CCP 2","Missing · HACCP principle 3"],["ok","Monitoring procedures","HACCP principle 4"],["ok","Corrective actions","HACCP principle 5"],["warn","Verification schedule","Partly described · HACCP principle 6"],["ok","Signed and dated","Required by the template"]], fix:"Add critical limits for CCP 2 and complete the verification schedule."},
 haccpok:{v:"Compliant", c:"green", r:[["ok","Hazard analysis","HACCP principle 1"],["ok","Critical control points","HACCP principle 2"],["ok","Critical limits","HACCP principle 3"],["ok","Monitoring and corrective actions","HACCP principles 4 and 5"],["ok","Verification and records","HACCP principles 6 and 7"]]},
 coa:{v:"Needs changes", c:"amber", r:[["ok","Product name and supplier","Matches the purchase order"],["fail","Lot number","Missing: can't be matched to the shipment"],["ok","Test results and methods","Listed with methods"],["ok","Laboratory and signature","Signed by the lab"]], fix:"Ask Amul for a certificate that shows the lot number."},
 coaok:{v:"Compliant", c:"green", r:[["ok","Product name","Parle-G 250 g"],["ok","Lot number","2611"],["ok","Test results and methods","Listed"],["ok","Laboratory and signature","Signed"]]},
 ffr:{v:"Compliant", c:"green", r:[["ok","Facility name and address","21 CFR 1.232"],["ok","Registration number","Valid in FDA data"],["ok","U.S. Agent named","21 CFR 1.227"],["ok","Product categories","21 CFR 170.3"],["warn","Renewal","Renew between 1 Oct and 31 Dec in even years (21 CFR 1.230)"]]},
 allergen:{v:"Compliant", c:"green", r:[["ok","Major food allergens declared","Includes the 9 major allergens (FALCPA, FASTER Act)"],["ok","Cross-contact statement","Present"],["ok","Signed and dated","Valid to 31 Aug 2027"]]},
 label:{v:"Needs changes", c:"amber", r:[["ok","Statement of identity","21 CFR 101.3"],["ok","Net quantity","21 CFR 101.105"],["fail","Added sugars in the Nutrition Facts","Missing · 21 CFR 101.9"],["ok","Ingredient list","21 CFR 101.4"],["ok","Allergen declaration","FD&C Act 403(w)"]], fix:"Add the added sugars line to the Nutrition Facts panel."}};

/* AI agents: the same catalogue as the web portal (agents-data.js) */
var RK = {buyer:"Buyer", supplier:"Supplier", consultant:"Consultant"}[ROLE];
var CAT = (window.REGISTO_AGENTS || []).filter(function(a){ return a.r===RK; });
function agG(id){ for (var i=0;i<CAT.length;i++) if (CAT[i].id===id) return CAT[i]; return null; }
var FIRST = {buyer:"bdoc", supplier:"sreq", consultant:"cport"}[ROLE];
var S = {appr:[], seq:0, mode:{}, lim:{}, risk:{}, run:null, res:{}, done:{}, sent:{}, reqDone:{}, reviewed:{}, log:[], tasks:D.tasks.map(function(t){ return {t:t, done:false}; }), chat:[], client:null, renewDone:false, uploaded:false, filt:{list:"all", docs:"all", q:""}};
S.ag = {}; S.aiChk = {}; S.held = {}; S.renewPrep = 0; S.sentN = 0; S.hrs = 0; S.runs = 0;
function agS(id){ var a = agG(id); return S.ag[id] || (S.ag[id] = {own:false, trial:false, on:true, sch:a.sch || "", mode:"ask", lim:25, risk:true, days:[60,30,7], sum:true, last:"Not run yet", runs:0}); }
function agPack(id){ return CAT.filter(function(x){ return x.pack && x.pack.indexOf(id)>-1; })[0] || null; }
function agOwn(id){ var a = agG(id); if (!a) return false; if (agS(id).own) return true; var p = agPack(id); return !!(p && agS(p.id).own); }
function agMine(){ return CAT.filter(function(a){ return !a.pack && agOwn(a.id); }); }
(function(){ var s = agS(FIRST); s.own = true; s.trial = true; s.runs = 1; s.last = {buyer:"Today, 07:00", supplier:"Yesterday, 16:00", consultant:"Monday, 07:00"}[ROLE]; })();
function agModeTxt(s){ return {ask:"Human in the loop: you approve every email", auto:"Human in the loop: routine reminders go out, you approve the rest", off:"Human in the loop: no emails, tasks for you instead", full:"Full auto: sends on its own, up to "+s.lim+" emails a day"+(s.risk?", asks about sensitive ones":"")}[s.mode]; }
function agNext(s){ if (!s.on) return "Paused"; return /hour|15 min/i.test(s.sch) ? "Within the hour" : /arrive|signs up|before each/i.test(s.sch) ? "When triggered" : "Tomorrow"; }

/* what each approved (or automatically sent) email changes in the app, by agent and email number */
var FX = {
  bdoc:[function(){ S.done["rem-d1"] = "agent"; }, function(){ S.done["rem-d2"] = "agent"; }, function(){ S.done["rem-d3"] = "agent"; }],
  bship:[function(){ S.done["ship-343"] = "agent"; }, function(){ S.done["ship-351"] = "agent"; }],
  bval:[function(){ S.done["chg-d5"] = "agent"; }, function(){ S.done["chg-d6"] = "agent"; }],
  sreq:[function(){ S.reqDone.r1 = S.reqDone.r2 = "agent"; }, function(){ S.reqDone.r4 = "agent"; }, function(){ S.reqDone.r5 = "agent"; }],
  cchase:[function(){ S.done["rem-c1"] = "agent"; }, function(){ S.done["rem-c4"] = "agent"; }]};
/* what a run itself does, before any email goes */
var RUNFX = {
  bval:function(){ S.aiChk.d5 = S.aiChk.d6 = 1; return "Checked 2 new documents against their templates (drafts for you to review)"; },
  sren:function(){ S.renewPrep = 1; return "Prepared the FDA renewal for Parle Mumbai: ready for you to confirm and submit"; },
  spre:function(){ S.held.m6 = 1; return "Held the Parle-G 250 g label back from Everfresh Import LLC until it's fixed"; }};

/* ================= shell ================= */
var LIST_IC = {buyer:"users", supplier:"users", consultant:"users"}[ROLE];
var TABS = [["home","Home","home"],["list","Monitor",LIST_IC],["ships","Shipments","ship"],["docs","Documents","doc"],["more","Menu","more"]];
/* top-level screens, and the tab each one belongs to */
var TOP = {home:"home", list:"list", products:"list", ships:"ships", docs:"docs", more:"more"};
var app = $("#app");
app.innerHTML = '<div class="stbar" aria-hidden="true"><span>9:41</span><span>●●● ▮</span></div><header class="ab" id="ab"></header><main class="scr" id="scr" tabindex="-1"></main>'+
  '<nav class="tb" id="tb" aria-label="Main"></nav><div class="scrim" id="scrim" hidden></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-h" hidden></div><div class="toast" id="toast" role="status" aria-live="polite"></div>';
/* the app frame never scrolls itself; only the screen and the sheet do */
app.addEventListener("scroll", function(){ if (app.scrollTop || app.scrollLeft){ app.scrollTop = 0; app.scrollLeft = 0; } });
function toast(m){ if (document.getElementById("app")!==app) return; var t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function(){ t.classList.remove("on"); }, 3200); }
function log(m){ S.log.unshift([now(), m]); }
function openTasks(){ return S.tasks.filter(function(t){ return !t.done; }).length; }
function apprCount(){ return S.appr.length; }
function addTask(t){ S.tasks.unshift({t:t, done:false}); }
function drawTabs(cur){ $("#tb").innerHTML = TABS.map(function(t){ var c = t[0]==="more" && apprCount() ? apprCount() : 0;
  return '<a href="#'+t[0]+'"'+(t[0]===cur?' aria-current="page"':'')+'>'+ic(t[2])+'<span>'+esc(t[1])+'</span>'+(c?'<span class="cnt" aria-label="'+c+' waiting">'+c+'</span>':'')+'</a>'; }).join(""); }
function drawBar(title){ var nb = D.notifs.length;
  if (title) $("#ab").innerHTML = '<button type="button" class="ib" data-back aria-label="Back">'+ic("back")+'</button><h1 id="scr-h" tabindex="-1">'+esc(title)+'</h1><button type="button" class="ib spark" data-ask aria-label="Ask Registo AI">'+ic("spark")+'</button>';
  else $("#ab").innerHTML = '<button type="button" class="who" data-place aria-label="'+esc(D.co+', '+curPlace()+'. Change')+'">'+LOGO+'<span style="min-width:0"><b>'+esc(D.co)+'</b><small>'+esc(curPlace())+(D.places||ROLE==="consultant"?ic("down","sm"):'')+'</small></span></button>'+
    '<button type="button" class="ib spark" data-ask aria-label="Ask Registo AI">'+ic("spark")+'</button><a class="ib" href="#notifs" aria-label="Notifications, '+nb+' new">'+ic("bell")+'<span class="dot" aria-hidden="true">'+nb+'</span></a>'+
    '<button type="button" class="ib pf" data-profiles aria-label="Switch profile. Current: '+esc(D.app)+'"><span aria-hidden="true">'+ini(D.user+" "+D.co)+'</span></button>'; }
function curPlace(){ if (ROLE==="consultant") return S.client ? D.items.filter(function(c){ return c.id===S.client; })[0].n : "All 3 clients"; return S.place || D.place; }

/* ================= screens ================= */
function kpi(n, l, href, bad){ return '<li><button type="button" data-go="'+href+'"'+(bad?' class="bad"':'')+'><b>'+n+'</b><span>'+esc(l)+'</span></button></li>'; }
function rowLink(href, av, title, sub, right, avc){ return '<li><a class="row" href="'+href+'">'+(av?'<span class="av '+(avc||'')+'" aria-hidden="true">'+av+'</span>':'')+'<span class="tx"><b>'+title+'</b><small>'+sub+'</small></span>'+(right||'')+ic("chev","sm")+'</a></li>'; }
function agentStrip(){ var L = agMine(); if (!L.length) return '<a class="btn full" href="#market">'+ic("robot","sm")+'Get AI agents</a>';
  return '<ul class="list">'+L.slice(0,3).map(function(a){ var s = agS(a.id), r = S.res[a.id]; return '<li><a class="row" href="#agents"><span class="av" aria-hidden="true">'+ic("robot","sm")+'</span><span class="tx"><b>'+esc(a.n)+'</b><small>'+(s.mode==="full"?"Full auto":"Human in the loop")+' · last run '+esc(r ? "today, "+r.t : s.last)+'</small></span><span class="tag '+(s.on?'green':'grey')+'">'+(s.on?'Running':'Paused')+'</span>'+ic("chev","sm")+'</a></li>'; }).join("")+'</ul>'+
    (S.appr.length ? '<a class="banner" href="#agents" style="text-decoration:none"><span aria-hidden="true">'+ic("mail")+'</span><div><b>'+S.appr.length+' email'+(S.appr.length>1?'s':'')+' waiting for your approval</b><p style="margin:0">Drafted by your AI agents.</p></div></a>' : ''); }
var SCR = {};
SCR.home = function(){ var h = '<div><h2 class="hello">'+hello()+', '+esc(D.user)+'</h2><p class="sub">'+new Date(2026,11,24).toLocaleDateString("en-GB",{weekday:"long", day:"numeric", month:"long"})+' · '+esc(D.app)+' profile · <button type="button" class="lnk" data-profiles>Switch</button></p></div>';
  if (ROLE==="buyer"){ var hi = D.items.filter(function(i){ return i.s<70; }).length;
    h += '<section class="card score">'+ring(D.score)+'<div><h3>Your Regiscore</h3><p>'+band(D.score)[0]+'. '+esc(D.scoreNext)+'</p><button type="button" class="btn sm" data-ask>'+ic("spark","sm")+'Ask Registo AI</button></div></section>'+
      '<ul class="kpis" aria-label="Today in numbers">'+kpi(hi,"Suppliers at risk","list:high",1)+kpi(D.prods.filter(function(p){ return p.s<70; }).length,"Products at risk","products:high",1)+kpi(D.ships.filter(shipNeeds).length+" of 86","Shipments need action","ships:act",1)+kpi(D.docs.filter(function(d){ return docSt(d)==="Expired"; }).length,"Expired documents","docs:Expired",1)+'</ul>'+
      '<section><h2 class="h2">Needs you today</h2></section><ul class="list">'+rowLink("#ship/343",ic("ship","sm"),"Shipment 343 is held","Amul · Port of New York · labelling",stTag("Held"),"red")+rowLink("#ship/351",ic("ship","sm"),"Prior Notice not filed","Shipment 351 · Allanasons · arrives 27 Dec",stTag("Not filed"),"red")+
      rowLink("#doc/d5",ic("doc","sm"),"Check the new HACCP plan","Allanasons · uploaded today",stTag("To check"))+rowLink("#doc/d1",ic("doc","sm"),"GMP certificate expired","LT Foods · Regiscore 62%",stTag("Expired"),"red")+'</ul>'+
      '<section><h2 class="h2">AI agent <a href="#agents">All agents</a></h2></section>'+agentStrip(); }
  else if (ROLE==="supplier"){ var open = D.reqs.filter(function(r){ return !S.reqDone[r.id]; }).length, sc = S.uploaded ? 73 : D.score;
    h += '<section class="card score">'+ring(sc)+'<div><h3>Your Regiscore</h3><p>'+(S.uploaded ? 'Up from 60% after your GMP certificate upload.' : esc(D.scoreNext))+'</p>'+(S.uploaded?'':'<button type="button" class="btn sm pri" data-upload="m1">'+ic("camera","sm")+'Upload now</button>')+'</div></section>'+
      (S.renewDone ? '<div class="banner blue"><span aria-hidden="true">'+ic("cal")+'</span><div><b>FDA renewal submitted</b><p>Parle Mumbai is renewed until 31 December 2028.</p></div></div>'
        : '<div class="banner"><span aria-hidden="true">'+ic("cal")+'</span><div><b>FDA renewal window closes in 7 days</b><p>Parle Mumbai’s food facility registration must be renewed by 31 December 2026.</p><a class="btn sm warn" href="#renew">Review renewal</a></div></div>')+
      '<ul class="kpis" aria-label="Today in numbers">'+kpi(open,"Buyer requests","list",open>0)+kpi(D.ships.filter(shipNeeds).length,"Shipments need action","ships:act",D.ships.filter(shipNeeds).length>0)+kpi(D.prods.filter(function(p){ return p.s<70; }).length,"Products need changes","products:high",1)+kpi(S.uploaded?0:1,"Expired documents","docs:Expired",!S.uploaded)+'</ul>'+
      '<section><h2 class="h2">Buyer requests <a href="#list">See all</a></h2></section><ul class="list">'+D.reqs.filter(function(r){ return !S.reqDone[r.id]; }).slice(0,3).map(function(r){ return rowLink("#req/"+r.id, ini(r.b), esc(r.d), esc(r.b)+' · '+esc(r.due), r.id==="r3" && !S.uploaded ? stTag("Expired") : stTag("Requested")); }).join("")+'</ul>'+
      '<section><h2 class="h2">AI agent <a href="#agents">All agents</a></h2></section>'+agentStrip(); }
  else { var L = S.client ? D.items.filter(function(c){ return c.id===S.client; }) : D.items;
    h += '<section class="card score">'+ring(Math.round(L.reduce(function(a, c){ return a+c.s; }, 0)/L.length))+'<div><h3>'+(S.client?'Client Regiscore':'Portfolio Regiscore')+'</h3><p>'+(S.client?esc(L[0].n)+'. ':'Average across your 3 clients. ')+L.reduce(function(a, c){ return a+c.open; }, 0)+' items need you.</p></div></section>'+
      '<ul class="kpis" aria-label="Today in numbers">'+kpi(L.filter(function(c){ return c.s<70; }).length,"Clients at high risk","list:high",1)+kpi(D.prods.filter(function(p){ return p.s<70; }).length,"Products at risk","products:high",1)+kpi(D.ships.filter(shipNeeds).length,"Shipments need action","ships:act",1)+kpi(D.docs.filter(function(d){ return /Expired|Missing/.test(docSt(d)); }).length,"Documents missing or expired","docs:Expired",1)+'</ul>'+
      '<section><h2 class="h2">Your clients <a href="#list">See all</a></h2></section><ul class="list">'+L.map(function(c){ return rowLink("#client/"+c.id, ini(c.n), esc(c.n), esc(c.issue), '<span class="tag '+band(c.s)[1]+'">'+c.s+'%</span>', band(c.s)[1]); }).join("")+'</ul>'+
      '<section><h2 class="h2">Regulatory updates <a href="#updates">All updates</a></h2></section><ul class="list">'+D.updates.slice(0,2).map(function(u){ return rowLink("#update/"+u.id, ic("law","sm"), esc(u.t), esc(u.d)); }).join("")+'</ul>'+
      '<section><h2 class="h2">AI agent <a href="#agents">All agents</a></h2></section>'+agentStrip(); }
  return h; };
function monSwitch(cur){ return '<div class="seg" role="group" aria-label="Monitor" style="margin:0"><a href="#list" role="button" aria-pressed="'+(cur==="list")+'">'+ic(LIST_IC,"sm")+esc(D.listTab)+'</a><a href="#products" role="button" aria-pressed="'+(cur==="products")+'">'+ic("box","sm")+'Products</a></div>'; }
SCR.products = function(){ var f = S.filt.prod || "all", q = (S.filt.pq || "").toLowerCase();
  var L = D.prods.filter(function(i){ return (f==="all" || band(i.s)[0].toLowerCase().indexOf(f)===0) && (!q || (i.n+" "+i.by+" "+i.cat+" "+i.hs).toLowerCase().indexOf(q)>-1); });
  return monSwitch("products")+'<div class="search">'+ic("search","sm")+'<label class="sr" for="pq">Search products</label><input id="pq" type="search" placeholder="Search products, '+(ROLE==="supplier"?'categories':ROLE==="consultant"?'clients':'suppliers')+' or HS codes" value="'+esc(S.filt.pq||"")+'" autocomplete="off"></div>'+
    '<div class="chips" role="group" aria-label="Filter by risk">'+[["all","All"],["high","High risk"],["moderate","Moderate"],["low","Low risk"]].map(function(c){ return '<button type="button" data-pf="'+c[0]+'" aria-pressed="'+(f===c[0])+'">'+c[1]+'</button>'; }).join("")+'</div>'+
    '<p class="note" id="pcount">'+L.length+' of '+D.prods.length+' products</p>'+
    (L.length ? '<ul class="list">'+L.map(function(i){ return rowLink("#prod/"+i.id, ic("box","sm"), esc(i.n), esc((ROLE==="supplier"?i.cat:i.by)+' · '+i.issue), '<span class="tag '+band(i.s)[1]+'">'+i.s+'%</span>', band(i.s)[1]); }).join("")+'</ul>' : '<p class="card muted">No products match. Try another search or filter.</p>'); };
SCR.prod = function(id){ var pr = D.prods.filter(function(x){ return x.id===id; })[0]; if (!pr) return null; var b = band(pr.s), docs = D.docs.filter(function(d){ return pr.docs.indexOf(d.id)>-1; });
  var link = ROLE==="consultant" ? "#client/"+pr.oid : ROLE==="buyer" ? "#item/"+pr.oid : "";
  return '<section class="card"><div class="dh">'+ring(pr.s,"s")+'<div><h2>'+esc(pr.n)+'</h2><p class="muted">'+esc(pr.by)+' · '+esc(pr.cat)+'</p></div></div><dl class="dl" style="margin-top:14px"><div><dt>Risk</dt><dd><span class="tag '+b[1]+'">'+b[0]+'</span></dd></div><div><dt>HS code</dt><dd>'+esc(pr.hs)+'</dd></div><div style="grid-column:1/-1"><dt>'+(ROLE==="buyer"?"Origin":"Where it goes")+'</dt><dd>'+esc(pr.c)+'</dd></div><div style="grid-column:1/-1"><dt>Latest shipment</dt><dd>'+esc(pr.last)+'</dd></div></dl></section>'+
    '<div class="banner '+(pr.s<70?'red':pr.s<90?'':'blue')+'"><div><b>'+(pr.issue==="No open issues"?'All good':'What needs attention')+'</b><p style="margin-bottom:0">'+esc(pr.issue)+'</p></div></div>'+
    '<section><h2 class="h2">Documents for this product</h2></section>'+(docs.length ? '<ul class="list">'+docs.map(function(d){ return rowLink("#doc/"+d.id, ic("doc","sm"), esc(d.n), esc(docDt(d)), stTag(docSt(d))); }).join("")+'</ul>' : '<p class="card muted">No documents needed right now.</p>')+
    '<div class="btns col">'+(ROLE==="supplier" ? '<button type="button" class="btn pri" data-upload="'+(pr.docs[0]||"")+'">'+ic("upload","sm")+'Upload a document for it</button>' : '<button type="button" class="btn pri" data-compose="'+esc(pr.by)+'" data-subj="'+esc(pr.n+": "+pr.issue)+'">'+ic("mail","sm")+'Message '+esc(pr.by)+'</button>')+
      '<button type="button" class="btn" data-task-add="'+esc(pr.n+": "+pr.issue)+'">'+ic("task","sm")+'Add to my tasks</button>'+(link ? '<a class="btn" href="'+link+'">See '+esc(pr.by)+'</a>' : '')+'</div>'; };
SCR.list = function(){ var f = S.filt.list, q = S.filt.q.toLowerCase();
  if (ROLE==="supplier"){ var open = D.reqs.filter(function(r){ return !S.reqDone[r.id]; });
    return monSwitch("list")+'<section><h2 class="h2">Open requests ('+open.length+')</h2></section>'+(open.length ? '<ul class="list">'+open.map(function(r){ return rowLink("#req/"+r.id, ini(r.b), esc(r.d), esc(r.b)+' · '+esc(r.due), r.id==="r3" && !S.uploaded ? stTag("Expired") : stTag("Requested")); }).join("")+'</ul>' : '<p class="card muted">No open requests. Every buyer has what they asked for.</p>')+
      '<section><h2 class="h2">Your buyers</h2></section><ul class="list">'+D.items.map(function(b){ var n = D.reqs.filter(function(r){ return r.bid===b.id && !S.reqDone[r.id]; }).length; return rowLink("#item/"+b.id, ini(b.n), esc(b.n), esc(b.c+' · '+b.cat), n ? '<span class="tag blue">'+n+' open</span>' : ''); }).join("")+'</ul>'; }
  var L = D.items.filter(function(i){ return (f==="all" || band(i.s)[0].toLowerCase().indexOf(f)===0) && (!q || (i.n+" "+i.c+" "+i.cat).toLowerCase().indexOf(q)>-1); });
  var noun = ROLE==="consultant" ? "clients" : "suppliers";
  return monSwitch("list")+'<div class="search">'+ic("search","sm")+'<label class="sr" for="lq">Search '+noun+'</label><input id="lq" type="search" placeholder="Search '+noun+'" value="'+esc(S.filt.q)+'" autocomplete="off"></div>'+
    '<div class="chips" role="group" aria-label="Filter by risk">'+[["all","All"],["high","High risk"],["moderate","Moderate"],["low","Low risk"]].map(function(c){ return '<button type="button" data-lf="'+c[0]+'" aria-pressed="'+(f===c[0])+'">'+c[1]+'</button>'; }).join("")+'</div>'+
    '<p class="note" id="lcount">'+L.length+' of '+D.items.length+' '+noun+'</p>'+
    (L.length ? '<ul class="list">'+L.map(function(i){ return rowLink((ROLE==="consultant"?"#client/":"#item/")+i.id, ini(i.n), esc(i.n), esc(i.issue), '<span class="tag '+band(i.s)[1]+'">'+i.s+'%</span>', band(i.s)[1]); }).join("")+'</ul>' : '<p class="card muted">No '+noun+' match. Try another search or filter.</p>'); };
SCR.docs = function(){ var f = S.filt.docs, sts = ROLE==="supplier" ? ["all","Expired","Due soon","Needs changes","Valid"] : ["all","Expired","Expiring","Missing","To check","Valid"];
  var L = D.docs.filter(function(d){ return (ROLE!=="consultant" || !S.client || d.oid===S.client) && (f==="all" || docSt(d)===f || (f==="Missing" && docSt(d)==="Requested")); });
  return '<div class="btns"><button type="button" class="btn pri full" data-upload="">'+ic("camera","sm")+(ROLE==="supplier"?'Scan or upload a document':'Scan a document to check')+'</button></div>'+
    '<div class="chips" role="group" aria-label="Filter by status">'+sts.map(function(s){ return '<button type="button" data-df="'+s+'" aria-pressed="'+(f===s)+'">'+(s==="all"?"All":s)+'</button>'; }).join("")+'</div>'+
    (L.length ? '<ul class="list">'+L.map(function(d){ return rowLink("#doc/"+d.id, ic("doc","sm"), esc(d.n), esc(d.o)+' · '+esc(docDt(d)), stTag(docSt(d)), {Expired:"red",Missing:"red",Expiring:"amber","Needs changes":"amber","Due soon":"amber",Valid:"green",Compliant:"green"}[docSt(d)]); }).join("")+'</ul>' : '<p class="card muted">No documents with this status.</p>'); };
function docSt(d){ if (S.reviewed[d.id]) return S.reviewed[d.id]; if (d.id==="m1" && S.uploaded) return "Valid"; if (d.id==="m4" && S.renewDone) return "Valid"; if (S.done["rem-"+d.id] && /Expired|Expiring|Missing/.test(d.st)) return "Requested"; return d.st; }
function docDt(d){ if (d.id==="m1" && S.uploaded) return "Uploaded today, valid to Dec 2027"; if (d.id==="m4" && S.renewDone) return "Renewed until 31 Dec 2028"; if (S.done["rem-"+d.id]) return "Reminder sent today"+(S.done["rem-"+d.id]==="agent"?" by your AI agent":""); if (S.done["chg-"+d.id]) return "Change request sent today by your AI agent"; return d.dt; }
SCR.agents = function(){ var L = agMine(), more = CAT.filter(function(a){ return !agOwn(a.id); }).length, full = L.filter(function(a){ return agS(a.id).mode==="full"; }).length;
  var base = {buyer:[41,18], supplier:[33,14], consultant:[57,26]}[ROLE];
  return '<div><h2 class="hello" style="font-size:18px">AI agents</h2><p class="sub">They monitor, check, remind and follow up for you, on a schedule. Choose <b>human in the loop</b> to approve each email, or <b>full auto</b> to let them send on their own.</p></div>'+
    '<ul class="kpis" aria-label="Agents in numbers"><li><button type="button" data-go="agents"><b>'+L.filter(function(a){ return agS(a.id).on; }).length+' of '+L.length+'</b><span>Agents running</span></button></li><li><button type="button" data-agtoap'+(S.appr.length?' class="bad"':'')+'><b>'+S.appr.length+'</b><span>Waiting for you</span></button></li>'+
      '<li><button type="button" data-go="agentlog"><b>'+(base[0]+S.sentN)+'</b><span>Emails sent by agents</span></button></li><li><button type="button" data-go="agentlog"><b>'+Math.round(base[1]+S.hrs)+'</b><span>Hours saved this month</span></button></li></ul>'+
    (L.length ? '<section class="card"><h3>How much should agents do on their own?</h3><p class="note" style="margin:4px 0 10px">'+full+' of '+L.length+' in full auto.</p><div class="btns col"><button type="button" class="btn sm" data-agall="hitl">'+ic("user","sm")+'Set all to human in the loop</button><button type="button" class="btn sm warn" data-agall="full">'+ic("spark","sm")+'Set all to full auto</button></div></section>' : '')+
    '<section id="apprH"><h2 class="h2">Waiting for your approval ('+S.appr.length+')</h2></section>'+(S.appr.length ? S.appr.map(mailCard).join("") + (S.appr.length>1 ? '<button type="button" class="btn full" data-okall>Approve and send all '+S.appr.length+'</button>' : '') : '<p class="card muted">Nothing to approve. When an agent drafts an email, it waits here.</p>')+
    '<section><h2 class="h2">Your agents ('+L.length+')</h2></section>'+(L.length ? L.map(agentCard).join("") : '<p class="card muted">No agents yet.</p>')+
    '<a class="btn pri full" href="#market">'+ic("robot","sm")+'Get more agents'+(more?' ('+more+')':'')+'</a>'+
    (S.log.length ? '<section><h2 class="h2">Agent activity <a href="#agentlog">See all</a></h2></section>'+logList(5) : ''); };
function logList(n){ return '<ul class="list">'+S.log.slice(0, n||99).map(function(l){ return '<li><div class="row" style="min-height:0"><span class="tx"><b style="font-weight:600">'+esc(l[1])+'</b><small>Today, '+l[0]+'</small></span></div></li>'; }).join("")+'</ul>'; }
SCR.agentlog = function(){ return '<p class="note">Every check, email and task, newest first. The same entries go to the web portal\'s Activity log.</p>'+(S.log.length ? logList() : '<p class="card muted">No activity yet.</p>'); };
function agentCard(a){ var s = agS(a.id), full = s.mode==="full", R = S.run && S.run.id===a.id ? S.run : null, res = S.res[a.id];
  return '<section class="card agent" id="agc-'+a.id+'" aria-labelledby="ag-'+a.id+'"><div class="top"><span class="av" aria-hidden="true">'+ic("robot","sm")+'</span><b id="ag-'+a.id+'">'+esc(a.n)+'</b><span class="tag '+(s.on?'green':'grey')+'">'+(s.on?'Running':'Paused')+'</span></div>'+
    '<p class="muted" style="font-size:13.5px">'+esc(a.d)+'</p>'+
    '<dl class="dl" style="margin-top:10px"><div><dt>Schedule</dt><dd>'+esc(s.sch)+'</dd></div><div><dt>Next run</dt><dd>'+agNext(s)+'</dd></div><div><dt>Last run</dt><dd>'+esc(res ? "Today, "+res.t : s.last)+'</dd></div><div><dt>Plan</dt><dd>'+(s.trial ? 'Free trial to 7 Jan' : agPack(a.id) && agS(agPack(a.id).id).own ? 'In your bundle' : '$'+a.p+' a month')+'</dd></div></dl>'+
    '<div class="seg" role="group" aria-label="Automation mode for '+esc(a.n)+'"><button type="button" data-mode="'+a.id+'" data-v="hitl" aria-pressed="'+!full+'">'+ic("user","sm")+'Human in the loop</button><button type="button" class="full" data-mode="'+a.id+'" data-v="full" aria-pressed="'+full+'">'+ic("spark","sm")+'Full auto</button></div>'+
    '<p class="note">'+esc(agModeTxt(s))+'.</p>'+
    (R ? '<div style="margin-top:12px"><div class="bar" aria-hidden="true"><i style="width:'+Math.round(R.i/a.steps.length*100)+'%"></i></div><ol class="steps" style="margin-top:10px">'+a.steps.map(function(st, i){ var c = i<R.i ? "done" : i===R.i ? "doing" : "todo"; return '<li class="'+c+'"'+(c==="todo"?' hidden':'')+'><span class="sd" aria-hidden="true">'+(c==="done"?"✓":"")+'</span><span><b>'+esc(st[0])+'</b><small>'+esc(st[1])+'</small></span></li>'; }).join("")+'</ol><p class="sr" aria-live="polite">'+(R.i ? esc(a.steps[R.i-1][0]) : 'Run started')+'</p></div>'
      : res ? '<div class="banner blue" style="margin-top:12px"><div style="min-width:0"><b>✓ Run finished</b><ul style="margin:4px 0 0;padding-left:18px;font-size:13.5px">'+res.lines.map(function(x){ return '<li>'+x+'</li>'; }).join("")+'</ul></div></div>' : '')+
    '<div class="btns" style="margin-top:12px"><button type="button" class="btn sm pri" data-run="'+a.id+'"'+(S.run?' disabled':'')+'>Run now</button><button type="button" class="btn sm" data-agset="'+a.id+'">Settings</button><button type="button" class="btn sm" data-agtog="'+a.id+'">'+(s.on?'Pause':'Resume')+'</button></div></section>'; }
function mailCard(x){ return '<section class="card mail" aria-labelledby="ml-'+x.k+'"><p class="note">'+esc(agG(x.id).n)+' · '+esc(x.t)+(x.why?' · <span class="why">Full auto stopped to ask: '+esc(x.why)+'</span>':'')+'</p><h3 id="ml-'+x.k+'" style="margin-top:4px">'+esc(x.e.sub)+'</h3><p class="to">To: '+esc(x.e.to)+', '+esc(x.e.co)+' &lt;'+esc(x.e.mail)+'&gt;</p><div class="body">'+esc(x.e.body)+'</div>'+
  (FX[x.id] && FX[x.id][x.idx] ? '<p class="note" style="margin:-4px 0 10px">When sent, Registo updates the record for you.</p>' : '')+
  '<div class="btns"><button type="button" class="btn sm pri" data-ok="'+x.k+'">Approve and send</button><button type="button" class="btn sm" data-edit="'+x.k+'">Edit</button><button type="button" class="btn sm" data-no="'+x.k+'">Reject</button></div></section>'; }
SCR.market = function(){ return '<div><h2 class="hello" style="font-size:18px">AI agents for '+esc(D.app.toLowerCase())+'s</h2><p class="sub">The same agents as the web portal. Start a 14-day free trial or subscribe; you can switch between human in the loop and full auto at any time.</p></div>'+
  '<ol class="steps card" aria-label="How agents work"><li class="done"><span class="sd" aria-hidden="true">1</span><span><b>Choose an agent</b><small>Try it free, or subscribe.</small></span></li><li class="done"><span class="sd" aria-hidden="true">2</span><span><b>Set the rules</b><small>Schedule, reminders, and how much it does alone.</small></span></li><li class="done"><span class="sd" aria-hidden="true">3</span><span><b>It does the work</b><small>Checks, drafts, reminds and updates records.</small></span></li><li class="done"><span class="sd" aria-hidden="true">4</span><span><b>You stay in charge</b><small>Approve, pause, and see every action.</small></span></li></ol>'+
  CAT.map(function(a){ var own = agOwn(a.id);
    return '<section class="card" aria-labelledby="mk-'+a.id+'"><p class="note">'+(a.pack?'Bundle · '+a.pack.length+' agents':'AI agent')+(a.rate?' · ★ '+a.rate+' · '+esc(a.users)+' users':'')+'</p><div class="top" style="display:flex;gap:10px;align-items:center;margin:6px 0"><span class="av" aria-hidden="true">'+ic("robot","sm")+'</span><h3 id="mk-'+a.id+'" style="margin:0">'+esc(a.n)+'</h3></div><p style="font-size:14px">'+esc(a.d)+'</p>'+
      '<ul style="margin:8px 0;padding-left:18px;font-size:13.5px;color:var(--ink2)">'+(a.pack ? a.pack.map(function(i){ return '<li>'+esc(agG(i).n)+'</li>'; }) : a.does.slice(0,3).map(function(x){ return '<li>'+esc(x)+'</li>'; })).join("")+'</ul>'+
      (a.pack ? '' : '<p class="note">Runs: '+esc(a.sch)+' · Human in the loop or full auto</p>')+
      '<p style="margin:10px 0"><b style="font-size:18px">$'+a.p+'</b> <span class="muted">a month · sample price</span></p>'+
      (own ? '<p class="note" style="margin-bottom:8px">'+(agS(a.id).trial?'On a free trial to 7 Jan':'Active')+'</p><div class="btns col"><a class="btn pri" href="#agents">Open in my agents</a>'+(a.pack?'':'<button type="button" class="btn" data-agdet="'+a.id+'">Agent details</button>')+'</div>'
        : '<div class="btns col">'+(a.pack?'':'<button type="button" class="btn pri" data-trial="'+a.id+'">Try free for 14 days</button>')+'<button type="button" class="btn'+(a.pack?' pri':'')+'" data-buy="'+a.id+'">Subscribe · $'+a.p+' a month</button>'+(a.pack?'':'<button type="button" class="btn" data-agdet="'+a.id+'">Agent details</button>')+'</div>')+'</section>'; }).join("")+
  '<section class="card"><h3>Built-in safeguards</h3><ul style="margin:6px 0 0;padding-left:18px;font-size:13.5px;color:var(--ink2);display:grid;gap:6px"><li>Human in the loop or full auto: you choose, per agent.</li><li>Full auto keeps a daily limit and can still stop to ask about detentions, refusals or legal matters.</li><li>Agents never submit anything to FDA.</li><li>Every action is logged, and you can pause any agent.</li></ul></section>'; };
SCR.more = function(){ var nm = agMine().length, ap = S.appr.length, sn = D.ships.filter(shipNeeds).length, pr = D.prods.filter(function(p){ return p.s<70; }).length;
  function grp(t, rows){ return '<section><h2 class="h2">'+t+'</h2></section><ul class="list">'+rows.join("")+'</ul>'; }
  return '<section class="card row" style="padding:14px"><span class="av" aria-hidden="true">'+ini(D.user+" "+D.co)+'</span><span class="tx"><b>'+esc(D.user)+'</b><small>'+esc(D.co)+' · '+esc(D.app)+' profile</small></span></section>'+
    grp("Automate", [rowLink("#agents", ic("robot","sm"), "AI agents", nm+" running"+(ap?" · "+ap+" waiting for you":""), ap ? '<span class="tag amber">'+ap+'</span>' : ''), rowLink("#market", ic("spark","sm"), "Agent Marketplace", CAT.filter(function(a){ return !agOwn(a.id); }).length+" agents you don't have yet")])+
    grp(ROLE==="supplier" ? "Your buyers and products" : ROLE==="consultant" ? "Your clients" : "Find qualified suppliers", [rowLink("#list", ic(LIST_IC,"sm"), ROLE==="supplier" ? "Buyers and requests" : ROLE==="consultant" ? "Clients" : "Monitor suppliers", D.items.length+" "+D.listTab.toLowerCase()), rowLink("#products", ic("box","sm"), ROLE==="supplier" ? "My products" : "Monitor products", D.prods.length+" products"+(pr?" · "+pr+" at risk":""))])+
    grp("Get compliant", [rowLink("#ships", ic("ship","sm"), "Shipments", sn ? sn+" need action" : "Nothing needs action"), rowLink("#docs", ic("doc","sm"), "Documents", D.docs.length+" documents")].concat(ROLE==="supplier" ? [rowLink("#renew", ic("cal","sm"), "FDA renewal", S.renewDone ? "Submitted" : "Window closes 31 Dec")] : []))+
    grp("Stay compliant", [rowLink("#notifs", ic("bell","sm"), "Notifications", D.notifs.length+" new"), rowLink("#tasks", ic("task","sm"), "My tasks", openTasks()+" open")].concat(ROLE==="consultant" ? [rowLink("#updates", ic("law","sm"), "Regulatory updates", D.updates.length+" affect your clients")] : []))+
    '<section><h2 class="h2">Switch profile</h2></section><ul class="list">'+PROFILES.map(function(x){ var cur = x[0]===ROLE; return '<li><button type="button" class="row" data-profile="'+x[0]+'"'+(cur?' aria-current="true"':'')+'><span class="av" aria-hidden="true">'+ic("switch","sm")+'</span><span class="tx"><b>'+x[1]+'</b><small>'+esc(x[3])+' · '+esc(x[2])+'</small></span>'+(cur?'<span class="tag blue">Current</span>':ic("chev","sm"))+'</button></li>'; }).join("")+'</ul>'+
    '<ul class="list"><li><a class="row" href="../registo-dashboards.html?role='+({buyer:"Buyer",supplier:"Supplier",consultant:"Consultant"}[ROLE])+'"><span class="av" aria-hidden="true">'+ic("desk","sm")+'</span><span class="tx"><b>Open the desktop portal</b><small>Full dashboards, Marketplace and reports</small></span>'+ic("chev","sm")+'</a></li></ul>'+
    '<p class="note">Registo mobile prototype. Companies, documents, shipments and prices are sample data.</p>'; };
SCR.tasks = function(){ return '<form class="card" data-addtask style="padding:12px"><div class="fld"><label for="nt">New task</label><input type="text" id="nt" placeholder="What needs doing?"></div><button type="submit" class="btn sm pri" style="margin-top:10px">Add task</button></form>'+
  '<ul class="list">'+S.tasks.map(function(t, i){ return '<li><label class="row" style="cursor:pointer"><input type="checkbox" data-task="'+i+'"'+(t.done?' checked':'')+' style="width:22px;height:22px;accent-color:#123a70;flex:none"><span class="tx"><b style="font-weight:600'+(t.done?';text-decoration:line-through;color:#606877':'')+'">'+esc(t.t)+'</b></span></label></li>'; }).join("")+'</ul>'; };
SCR.notifs = function(){ return '<ul class="list">'+D.notifs.map(function(n){ return rowLink(n[2], ic("bell","sm"), esc(n[0]), esc(n[1])+' · '+n[3]); }).join("")+'</ul>'; };
function shipNeeds(s){ return (s.st==="Held" || s.st==="Not filed" || !!s.act && s.st!=="Cleared") && !S.done["ship-"+s.id]; }
SCR.ships = function(){ var f = S.filt.ship || "all", L = D.ships.filter(function(s){ return f==="all" || (f==="act" ? shipNeeds(s) : f==="move" ? /In transit|On time/.test(s.st) : s.st==="Cleared"); }), n = D.ships.filter(shipNeeds).length;
  return '<div><h2 class="hello" style="font-size:18px">'+{buyer:"Shipments coming to you", supplier:"Shipments to your buyers", consultant:"Your clients' shipments"}[ROLE]+'</h2><p class="sub">'+(ROLE==="buyer"?'86 due in the next 30 days; the 5 soonest are shown.':D.ships.length+' shipments.')+' '+n+' need'+(n===1?'s':'')+' action.</p></div>'+
    '<div class="chips" role="group" aria-label="Filter shipments">'+[["all","All"],["act","Needs action"],["move","On the way"],["done","Cleared"]].map(function(c){ return '<button type="button" data-sf="'+c[0]+'" aria-pressed="'+(f===c[0])+'">'+c[1]+'</button>'; }).join("")+'</div>'+
    (L.length ? '<ul class="list">'+L.map(function(s){ return rowLink("#ship/"+s.id, ic("ship","sm"), "Shipment "+esc(s.id), esc(s.who)+' · '+esc(s.eta), stTag(shipSt(s)), {Held:"red","Not filed":"red"}[shipSt(s)]); }).join("")+'</ul>' : '<p class="card muted">No shipments with this status.</p>'); };
function shipSt(s){ return S.done["ship-"+s.id] ? "Requested" : s.st; }
SCR.ship = function(id){ var s = D.ships.filter(function(x){ return x.id===id; })[0]; if (!s) return null; var act = !!s.act && shipNeeds(s), plink = ROLE==="consultant" ? "#client/"+s.oid : "#item/"+s.oid;
  return '<section class="card"><div class="dh"><span class="av '+({Held:"red","Not filed":"red"}[s.st]||"")+'" aria-hidden="true">'+ic("ship")+'</span><div><h2>Shipment '+esc(s.id)+'</h2><p class="muted">'+esc(s.who)+' · '+esc(s.port)+'</p></div></div></section>'+
    '<section class="card"><dl class="dl"><div><dt>Status</dt><dd>'+stTag(shipSt(s))+'</dd></div><div><dt>Arrival</dt><dd>'+esc(s.eta)+'</dd></div><div><dt>Prior Notice</dt><dd>'+esc(s.pn)+'</dd></div><div><dt>FDA status</dt><dd>'+esc(s.fda)+'</dd></div></dl></section>'+
    '<div class="banner '+(act?'red':'blue')+'"><div><b>Next step</b><p style="margin-bottom:0">'+esc(S.done["ship-"+s.id] ? (s.done || "Done today.")+(S.done["ship-"+s.id]==="agent"?" (sent by your AI agent)":"") : s.next)+'</p></div></div>'+
    (act ? '<button type="button" class="btn pri full" data-shipact="'+s.id+'">'+ic("mail","sm")+esc(s.act)+'</button>' : '')+
    '<a class="btn full" href="'+plink+'">See '+esc(s.who)+'</a>'; };
SCR.item = function(id){ var it = D.items.filter(function(x){ return x.id===id; })[0]; if (!it) return null; var b = band(it.s);
  var head = '<section class="card"><div class="dh">'+ring(it.s,"s")+'<div><h2>'+esc(it.n)+'</h2><p class="muted">'+esc(it.c)+' · '+esc(it.cat)+'</p></div></div><dl class="dl" style="margin-top:14px"><div><dt>Risk</dt><dd><span class="tag '+b[1]+'">'+b[0]+'</span></dd></div>'+(it.reg?'<div><dt>FDA registration</dt><dd>'+esc(it.reg)+'</dd></div>':'')+'</dl></section>';
  if (ROLE==="supplier"){ var R = D.reqs.filter(function(r){ return r.bid===id; });
    return head+'<section><h2 class="h2">Their requests</h2></section>'+(R.length ? '<ul class="list">'+R.map(function(r){ return rowLink("#req/"+r.id, ic("doc","sm"), esc(r.d), S.reqDone[r.id] ? "Sent today" : esc(r.due), S.reqDone[r.id] ? stTag("Shared") : stTag("Requested")); }).join("")+'</ul>' : '<p class="card muted">No open requests from this buyer.</p>')+
      '<button type="button" class="btn full" data-compose="'+esc(it.n)+'">'+ic("mail","sm")+'Message '+esc(it.n)+'</button>'; }
  var docs = D.docs.filter(function(d){ return d.oid===id; });
  return head+'<div class="banner '+(it.s<70?'red':it.s<90?'':'blue')+'"><div><b>'+(it.issue==="No open issues"?'All good':'Top issue')+'</b><p style="margin-bottom:0">'+esc(it.issue)+'</p></div></div>'+
    '<section><h2 class="h2">Documents</h2></section>'+(docs.length ? '<ul class="list">'+docs.map(function(d){ return rowLink("#doc/"+d.id, ic("doc","sm"), esc(d.n), esc(docDt(d)), stTag(docSt(d))); }).join("")+'</ul>' : '<p class="card muted">All required documents are valid.</p>')+
    '<div class="btns col"><button type="button" class="btn pri" data-reqdocs="'+id+'">'+ic("doc","sm")+'Request documents</button><button type="button" class="btn" data-compose="'+esc(it.n)+'">'+ic("mail","sm")+'Message '+esc(it.n)+'</button><button type="button" class="btn" data-task-add="'+esc("Follow up with "+it.n+": "+it.issue)+'">'+ic("task","sm")+'Add to my tasks</button></div>'; };
SCR.client = function(id){ var c = D.items.filter(function(x){ return x.id===id; })[0]; if (!c) return null; var docs = D.docs.filter(function(d){ return d.oid===id; }), ups = D.updates.filter(function(u){ return u.who.indexOf(c.n)>-1; });
  return '<section class="card"><div class="dh">'+ring(c.s,"s")+'<div><h2>'+esc(c.n)+'</h2><p class="muted">'+esc(c.c)+' · '+esc(c.cat)+'</p></div></div></section>'+
    '<div class="banner '+(c.s<70?'red':'')+'"><div><b>'+c.open+' item'+(c.open>1?'s':'')+' need you</b><p style="margin-bottom:0">'+esc(c.issue)+'</p></div></div>'+
    '<section><h2 class="h2">Documents</h2></section>'+(docs.length ? '<ul class="list">'+docs.map(function(d){ return rowLink("#doc/"+d.id, ic("doc","sm"), esc(d.n), esc(d.o), stTag(docSt(d))); }).join("")+'</ul>' : '<p class="card muted">Nothing outstanding.</p>')+
    (ups.length ? '<section><h2 class="h2">Regulatory updates</h2></section><ul class="list">'+ups.map(function(u){ return rowLink("#update/"+u.id, ic("law","sm"), esc(u.t), esc(u.d)); }).join("")+'</ul>' : '')+
    '<div class="btns col"><button type="button" class="btn pri" data-pickclient="'+id+'">'+ic("pin","sm")+'Work on this client</button><button type="button" class="btn" data-compose="'+esc(c.n)+'">'+ic("mail","sm")+'Message '+esc(c.n)+'</button><a class="btn" href="../registo-dashboards.html?role=Consultant">'+ic("desk","sm")+'Open their dashboard</a></div>'; };
SCR.updates = function(){ return '<ul class="list">'+D.updates.map(function(u){ return rowLink("#update/"+u.id, ic("law","sm"), esc(u.t), esc(u.d)+' · '+esc(u.who)); }).join("")+'</ul>'; };
SCR.update = function(id){ var u = D.updates.filter(function(x){ return x.id===id; })[0]; if (!u) return null;
  return '<section class="card"><p class="note">'+esc(u.d)+'</p><h2 class="h2" style="margin:4px 0 10px">'+esc(u.t)+'</h2><p>'+esc(u.body)+'</p></section><section class="card"><h3>Clients affected</h3><p>'+esc(u.who)+'</p></section>'+
    '<div class="btns col"><button type="button" class="btn pri" data-compose="'+esc(u.who.split(",")[0])+'" data-subj="'+esc(u.t+": what it means for you")+'">'+ic("mail","sm")+'Draft a client note</button><button type="button" class="btn" data-task-add="'+esc("Review "+u.t+" with "+u.who)+'">'+ic("task","sm")+'Add to my tasks</button></div>'; };
SCR.req = function(id){ var r = D.reqs.filter(function(x){ return x.id===id; })[0]; if (!r) return null; var d = D.docs.filter(function(x){ return x.id===r.doc; })[0], st = docSt(d), ok = st==="Valid";
  return '<section class="card"><p class="note">Request from</p><h2 class="h2" style="margin:2px 0 6px">'+esc(r.b)+'</h2><p>'+esc(r.d)+' · '+esc(r.due)+'</p></section>'+
    '<section><h2 class="h2">From your library</h2></section><ul class="list">'+rowLink("#doc/"+d.id, ic("doc","sm"), esc(d.n), esc(docDt(d)), stTag(st))+'</ul>'+
    (S.reqDone[id] ? '<div class="banner blue"><div><b>✓ Sent to '+esc(r.b)+(S.reqDone[id]==="agent"?' by Buyer Request Responder':'')+'</b><p style="margin-bottom:0">They were told by email. It shows as Shared on their side.</p></div></div>'
      : ok ? '<button type="button" class="btn pri full" data-send="'+id+'">'+ic("mail","sm")+'Send to '+esc(r.b)+'</button><p class="note">Registo checks the document is valid and signed before it goes.</p>'
      : '<div class="banner red"><div><b>Can\'t send an expired document</b><p>Upload the renewed '+esc(d.n.toLowerCase())+' first.</p><button type="button" class="btn sm pri" data-upload="'+d.id+'">'+ic("camera","sm")+'Upload now</button></div></div>'); };
SCR.doc = function(id){ var d = D.docs.filter(function(x){ return x.id===id; })[0]; if (!d) return null; var st = docSt(d), canRem = ROLE!=="supplier" && /Expired|Expiring|Missing/.test(st) && !S.done["rem-"+id];
  return '<section class="card"><div class="dh"><span class="av" aria-hidden="true">'+ic("doc")+'</span><div><h2>'+esc(d.n)+'</h2><p class="muted">'+esc(d.o)+'</p></div></div><dl class="dl" style="margin-top:14px"><div><dt>Status</dt><dd>'+stTag(st)+'</dd></div><div><dt>Date</dt><dd>'+esc(docDt(d))+'</dd></div><div style="grid-column:1/-1"><dt>Template</dt><dd>'+esc(d.tpl)+'</dd></div></dl></section>'+
    '<div class="btns col">'+(d.chk && !/Missing|Requested|Expired/.test(st) ? '<button type="button" class="btn pri" data-check="'+id+'">'+ic("spark","sm")+'Check against the template</button>' : '')+
      (canRem ? '<button type="button" class="btn'+(d.chk?'':' pri')+'" data-remind="'+id+'">'+ic("mail","sm")+(st==="Missing"?'Ask for it again':'Send a reminder')+'</button>' : '')+
      (ROLE==="supplier" ? '<button type="button" class="btn" data-upload="'+id+'">'+ic("upload","sm")+'Upload a new version</button>' : '')+'</div>'+
    (S.aiChk[id] && !S.reviewed[id] ? '<div class="banner blue"><span aria-hidden="true">'+ic("robot")+'</span><div><b>Checked by Document Validation Agent</b><p>Result: '+esc(CHK[d.chk].v)+' (draft).'+(S.done["chg-"+id]?' Change request sent.':'')+' Review it to make it count.</p><button type="button" class="btn sm" data-aireview="'+id+'">Review the result</button></div></div>' : '')+
    (S.held[id] ? '<div class="banner"><span aria-hidden="true">'+ic("robot")+'</span><div><b>Held back by Pre-submission Checker</b><p style="margin:0">Not sent to Everfresh Import LLC until the added sugars line is added.</p></div></div>' : '')+
    (S.reviewed[id] ? '<p class="note">Reviewed by you today. The result is in the audit log.</p>' : '')+'<p class="note">AI checks are drafts: a person reviews the result before it counts.</p>'; };
SCR.renew = function(){ return S.renewDone ? '<div class="banner blue"><div><b>✓ Renewal submitted</b><p style="margin-bottom:0">Parle Mumbai is registered until 31 December 2028. Your buyers can see the new date.</p></div></div>' :
  (S.renewPrep ? '<div class="banner blue"><span aria-hidden="true">'+ic("robot")+'</span><div><b>Prepared by Registration Renewal Agent</b><p style="margin:0">Pre-filled from your 2024 registration. Confirm the 2 changes and submit: agents never submit to FDA.</p></div></div>' : '')+
  '<section class="card"><p class="note">FDA Food Facility Registration</p><h2 class="h2" style="margin:2px 0 8px">Parle Mumbai</h2><dl class="dl"><div><dt>Window closes</dt><dd>31 Dec 2026</dd></div><div><dt>Registration no.</dt><dd>13579246801</dd></div><div><dt>U.S. Agent</dt><dd>Registrar Corp · valid</dd></div><div><dt>Pre-filled from</dt><dd>2024 registration</dd></div></dl></section>'+
  '<section class="card"><h3>Confirm 2 changes</h3><label class="ck"><input type="checkbox" id="rc1"> Emergency contact is now Neha Joshi, +91 98200 11223</label><label class="ck"><input type="checkbox" id="rc2"> Product category added: bakery products (cookies)</label></section>'+
  '<label class="ck box"><input type="checkbox" id="rc3"> I confirm the information is true and accurate, and I’m authorised to submit it for Parle Mumbai</label><p class="err" id="rcE" hidden>Tick all three boxes to submit.</p>'+
  '<button type="button" class="btn pri full" data-renew>Submit renewal to FDA</button><p class="note">Registo prepares the renewal; you submit it. Agents never submit to FDA.</p>'; };

/* ================= router ================= */
var TITLES = {agents:"AI agents", prod:"Product", tasks:"My tasks", notifs:"Notifications", ships:"Shipments", ship:"Shipment", item:ROLE==="supplier"?"Buyer":"Supplier", client:"Client", updates:"Regulatory updates", update:"Update", req:"Request", doc:"Document", renew:"FDA renewal", market:"Agent Marketplace", agentlog:"Agent activity"};
var TABOF = {agents:"more", prod:"list", ship:"ships", item:"list", client:"list", req:"list", doc:"docs", tasks:"more", notifs:"home", updates:"more", update:"home", renew:"home", market:"more", agentlog:"more"};
var HIST = [];
function live(){ return document.getElementById("app")===app; }
function route(){ if (!live()) return; var h = (location.hash || "#home").slice(1), p = h.split("/"), k = p[0], arg = p[1];
  if (k==="list" || k==="docs"){ if (arg){ /* preset filter from a KPI */ } }
  var fn = SCR[k], body = fn ? fn(arg ? decodeURIComponent(arg) : undefined) : null;
  if (body==null){ k = "home"; body = SCR.home(); }
  var tab = !!TOP[k];
  drawBar(tab ? null : TITLES[k] || "");
  drawTabs(tab ? TOP[k] : TABOF[k] || "home");
  var scr = $("#scr"); scr.innerHTML = body; scr.scrollTop = 0;
  var f = tab ? scr : $("#scr-h"); if (route.moved && f) f.focus({preventScroll:true}); route.moved = true;
  document.title = (k==="products" ? "Products" : k==="list" ? D.listTab : tab ? TABS.filter(function(t){ return t[0]===TOP[k]; })[0][1] : TITLES[k])+" · Registo "+D.app; }
ROUTER = function(){ HIST.push(1); route(); };
function go(h){ if (location.hash==="#"+h) route(); else location.hash = h; }
function redraw(focusSel){ var y = $("#scr").scrollTop; route.moved = false; route(); $("#scr").scrollTop = y; if (focusSel){ var f = $(focusSel); if (f) f.focus(); } }

/* ================= sheets ================= */
var SH = {ret:null};
function sheet(title, html){ var sh = $("#sheet"), sc = $("#scrim"); SH.ret = document.activeElement;
  sh.innerHTML = '<div class="grab" aria-hidden="true"></div><div class="shh"><h2 id="sh-h" tabindex="-1">'+esc(title)+'</h2><button type="button" class="ib" data-shut aria-label="Close">'+ic("close")+'</button></div><div class="shb">'+html+'</div>';
  sh.hidden = false; sc.hidden = false; $$("#ab,#scr,#tb").forEach(function(x){ x.setAttribute("inert",""); });
  requestAnimationFrame(function(){ sh.classList.add("on"); sc.classList.add("on"); }); $("#sh-h").focus({preventScroll:true}); }
function shut(){ var sh = $("#sheet"), sc = $("#scrim"); if (sh.hidden) return; clearTimeout(SH.timer); sh.classList.remove("on"); sc.classList.remove("on"); $$("#ab,#scr,#tb").forEach(function(x){ x.removeAttribute("inert"); });
  sh.hidden = true; sc.hidden = true; sh.innerHTML = ""; if (SH.ret && document.body.contains(SH.ret)) SH.ret.focus(); else $("#scr").focus(); }
function shBody(html){ $("#sheet .shb").innerHTML = html; }

function askSheet(q){ if (q!=null){ var a = D.ask[q]; S.chat.push(["me", a[0]], ["ai", a[1]]); }
  sheet("Ask Registo AI", '<div class="chat" aria-live="polite">'+(S.chat.length ? S.chat.map(function(m){ return '<div class="msg '+m[0]+'">'+(m[0]==="me"?esc(m[1]):m[1]+'<small>Registo AI · check before you act</small>')+'</div>'; }).join("") : '<div class="msg ai">Hello '+esc(D.user)+'. Ask about your '+(ROLE==="supplier"?"buyers, documents or renewals":ROLE==="consultant"?"clients and regulatory changes":"suppliers, shipments or documents")+'.</div>')+'</div>'+
    '<p class="lb" style="font-weight:700;font-size:13.5px;margin-bottom:0">Try asking</p><div class="btns col">'+D.ask.map(function(a, i){ return '<button type="button" class="btn sm" data-askq="'+i+'" style="justify-content:flex-start;text-align:left">'+esc(a[0])+'</button>'; }).join("")+'</div>'); }
function placeSheet(){ if (ROLE==="consultant") return sheet("Choose a client", '<ul class="list">'+[{id:"", n:"All 3 clients"}].concat(D.items).map(function(c){ return '<li><button type="button" class="row" data-pickclient="'+c.id+'">'+'<span class="tx"><b>'+esc(c.n)+'</b></span>'+((S.client||"")===c.id?'<span class="tag blue">Selected</span>':'')+'</button></li>'; }).join("")+'</ul>');
  sheet("Choose a facility", '<ul class="list">'+D.places.map(function(p){ return '<li><button type="button" class="row" data-pickplace="'+esc(p)+'"><span class="tx"><b>'+esc(p)+'</b></span>'+(curPlace()===p?'<span class="tag blue">Selected</span>':'')+'</button></li>'; }).join("")+'</ul>'); }
function composeSheet(to, subj){ sheet("New message", '<form data-sendmail><p class="note">To: '+esc(to)+'</p><div class="fld"><label for="cs">Subject</label><input type="text" id="cs" value="'+esc(subj||"")+'"></div><div class="fld" style="margin-top:12px"><label for="cb">Message</label><textarea id="cb"></textarea></div><p class="err" id="csE" hidden>Write a subject and a message.</p><button type="submit" class="btn pri full" style="margin-top:12px">Send</button></form>'); $("#sheet form").setAttribute("data-to", to); }
function reqDocsSheet(id){ var it = D.items.filter(function(x){ return x.id===id; })[0], opts = ["GMP certificate","Allergen statement","HACCP plan","Certificate of analysis","FDA Food Facility Registration","Supplier questionnaire"];
  sheet("Request documents", '<form data-reqform="'+id+'"><p class="muted">From '+esc(it.n)+'. They get an email and can upload in Registo.</p><fieldset style="border:0;padding:0;margin:8px 0 0"><legend class="sr">Documents</legend>'+opts.map(function(o, i){ return '<label class="ck"><input type="checkbox" name="rd" value="'+esc(o)+'"'+(i<2?' checked':'')+'> '+esc(o)+'</label>'; }).join("")+'</fieldset>'+
    '<div class="fld"><label for="rdue">Needed by</label><select id="rdue"><option>In 7 days</option><option>In 14 days</option><option>In 30 days</option></select></div><p class="err" id="rdE" hidden>Choose at least one document.</p><button type="submit" class="btn pri full" style="margin-top:12px">Send request</button></form>'); }

/* document check: scan animation, then results */
var CSTEPS = [["Reading the document","Text and layout"],["Matching the template","Finding each required item"],["Checking each item","Against the rules the template cites"],["Writing the result","For you to review"]];
function checkSheet(id){ var d = D.docs.filter(function(x){ return x.id===id; })[0], R = CHK[d.chk], i = 0;
  sheet("Check against the template", '<p class="muted">'+esc(d.n)+' · '+esc(d.o)+'<br>Template: '+esc(d.tpl)+'</p><div class="page" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><span class="beam"></span></div><div class="bar" aria-hidden="true"><i id="cbar"></i></div><ol class="steps" id="csteps" aria-live="polite"></ol>');
  function paint(){ $("#csteps").innerHTML = CSTEPS.map(function(s, j){ var c = j<i ? "done" : j===i ? "doing" : "todo"; return '<li class="'+c+'"><span class="sd" aria-hidden="true">'+(c==="done"?"✓":"")+'</span><span><b>'+s[0]+'</b><small>'+s[1]+'</small></span></li>'; }).join(""); $("#cbar").style.width = (i/CSTEPS.length*100)+"%"; }
  paint(); var ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 150 : 800;
  (function tick(){ SH.timer = setTimeout(function(){ if ($("#sheet").hidden) return; i++; if (i<CSTEPS.length){ paint(); tick(); } else result(); }, ms); })();
  function result(){ var cnt = {ok:0, warn:0, fail:0}; R.r.forEach(function(x){ cnt[x[0]]++; });
    shBody('<div class="verdict"><span class="tag '+R.c+'" style="font-size:14px;padding:6px 12px">'+R.v+'</span><span class="muted" style="font-size:13px">'+cnt.ok+' met · '+cnt.warn+' partly · '+cnt.fail+' missing</span></div>'+
      '<ul class="checks">'+R.r.map(function(x){ return '<li class="'+x[0]+'"><span class="st" aria-hidden="true">'+{ok:"✓",warn:"!",fail:"✕"}[x[0]]+'</span><span><b>'+esc(x[1])+'<span class="sr"> '+{ok:"met",warn:"partly met",fail:"missing"}[x[0]]+'</span></b><small>'+esc(x[2])+'</small></span></li>'; }).join("")+'</ul>'+
      (R.fix ? '<div class="banner"><div><b>What to fix</b><p style="margin-bottom:0">'+esc(R.fix)+'</p></div></div>' : '')+
      '<form data-review="'+id+'"><label class="ck box"><input type="checkbox" id="rv"> I\'ve checked this result and agree with it</label><p class="err" id="rvE" hidden>Tick the box to mark it reviewed.</p><div class="btns col" style="margin-top:10px"><button type="submit" class="btn pri">Mark as reviewed</button>'+
      (R.fix && ROLE!=="supplier" ? '<button type="button" class="btn" data-changereq="'+id+'">'+ic("mail","sm")+'Send a change request</button>' : '')+'</div></form><p class="note">AI result · Registo AI document check · the final decision is yours.</p>');
    $("#sh-h").textContent = "Result: "+R.v; $("#sh-h").focus({preventScroll:true}); }
}
/* upload: camera mock, then pick the type */
function uploadSheet(id){ var d = id ? D.docs.filter(function(x){ return x.id===id; })[0] : null;
  sheet(d ? "Upload "+d.n.toLowerCase() : "Scan a document", '<div class="cam"><div class="fr">'+ic("camera")+'<br>Fit the page inside the frame</div></div>'+
    (d ? '' : '<div class="fld"><label for="ut">Document type</label><select id="ut">'+["GMP certificate","Certificate of analysis","HACCP plan","Allergen statement","FDA Food Facility Registration"].map(function(o){ return '<option>'+o+'</option>'; }).join("")+'</select></div>')+
    '<div class="btns col"><button type="button" class="btn pri" data-snap="'+(id||"")+'">'+ic("camera","sm")+'Take photo</button><button type="button" class="btn" data-snap="'+(id||"")+'">'+ic("upload","sm")+'Choose a file</button></div>'); }
function snapped(id){ var d = id ? D.docs.filter(function(x){ return x.id===id; })[0] : null, nm = d ? d.n : $("#ut").value;
  shBody('<p class="muted">'+esc(nm)+'</p><div class="page" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><span class="beam"></span></div><p style="text-align:center" class="muted">Uploading and reading…</p>');
  SH.timer = setTimeout(function(){
    if (id==="m1"){ S.uploaded = true; log("You uploaded the GMP certificate"); }
    shBody('<div class="banner blue"><div><b>✓ '+esc(nm)+' uploaded</b><p style="margin-bottom:0">'+(id==="m1" ? 'Valid to December 2027. Your Regiscore rose from 60% to about 73%.' : 'Saved to your documents. Registo checked it is readable and signed.')+'</p></div></div>'+
      (id==="m1" ? '<button type="button" class="btn pri full" data-go="req/r3" data-shutgo>Send it to Golden Gate Foods</button>' : '')+'<button type="button" class="btn full" data-shut>Done</button>');
    $("#sh-h").textContent = "Uploaded"; $("#sh-h").focus({preventScroll:true}); toast(nm+" uploaded."); redraw(); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 200 : 1400); }
function agDetailSheet(id){ var a = agG(id);
  sheet(a.n, '<p>'+esc(a.d)+'</p><h3 style="margin:0;font-size:15px">What it does</h3><ul style="margin:0;padding-left:18px;font-size:14px;display:grid;gap:4px">'+a.does.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join("")+'</ul>'+
    '<dl class="dl" style="grid-template-columns:1fr"><div><dt>Runs</dt><dd>'+esc(a.sch)+' (you can change it)</dd></div><div><dt>Reads</dt><dd>'+esc(a.reads)+'</dd></div><div><dt>Can</dt><dd>'+esc(a.may)+'</dd></div><div><dt>How much it does alone</dt><dd>Your choice: human in the loop (you approve each email) or full auto (it sends on its own, within your limits)</dd></div><div><dt>Price</dt><dd>$'+a.p+' a month, after a 14-day free trial</dd></div></dl>'+
    '<h3 style="margin:0;font-size:15px">A sample run</h3><ol class="steps">'+a.steps.map(function(s){ return '<li class="done"><span class="sd" aria-hidden="true">✓</span><span><b>'+esc(s[0])+'</b><small>'+esc(s[1])+'</small></span></li>'; }).join("")+'</ol>'); }
function buySheet(id){ var a = agG(id);
  sheet("Subscribe", '<section class="card"><h3>'+esc(a.n)+'</h3><p class="muted">'+(a.pack?'Bundle of '+a.pack.length+' agents':'AI agent')+' · $'+a.p+' a month</p></section><dl class="dl"><div><dt>Billed</dt><dd>Monthly, cancel any time</dd></div><div><dt>Paid with</dt><dd>Card ending 4242 (sample)</dd></div></dl>'+
    '<button type="button" class="btn pri full" data-subscribe="'+id+'">Subscribe for $'+a.p+' a month</button><p class="note">Sample checkout. Nothing is charged in this prototype.</p>'); }
function agSetSheet(id){ var a = agG(id), s = agS(id);
  sheet(a.n+": settings", '<form data-agsetform="'+id+'"><div class="fld"><label for="asch">Schedule</label><select id="asch">'+[a.sch,"Every hour","Daily at 07:00","Weekdays at 07:00","Weekly on Monday"].filter(function(x, i, L){ return L.indexOf(x)===i; }).map(function(x){ return '<option'+(x===s.sch?' selected':'')+'>'+esc(x)+'</option>'; }).join("")+'</select></div>'+
    '<fieldset style="border:0;padding:0;margin:14px 0 0"><legend class="lb" style="font-weight:700;font-size:13.5px">Automation mode</legend><p class="note" style="margin:6px 0 0">Human in the loop</p>'+
    [["ask","Ask me before each email (recommended)"],["auto","Send routine reminders automatically, ask me for the rest"],["off","Don't email anyone; add tasks for me instead"],["full","Full auto: send and follow up on its own, then tell me what it did"]].map(function(o, i){ return (i===3?'<p class="note" style="margin:6px 0 0">Full auto</p>':'')+'<label class="ck"><input type="radio" name="amode" value="'+o[0]+'"'+(s.mode===o[0]?' checked':'')+'> '+o[1]+'</label>'; }).join("")+'</fieldset>'+
    '<div class="fld"><label for="alim">Full auto: daily email limit</label><select id="alim">'+[10,25,50,100].map(function(v){ return '<option value="'+v+'"'+(v===s.lim?' selected':'')+'>'+v+' emails a day</option>'; }).join("")+'</select></div>'+
    '<label class="ck"><input type="checkbox" id="arisk"'+(s.risk?' checked':'')+'> In full auto, still ask me about detentions, refusals, import alerts or legal matters</label>'+
    (a.days ? '<fieldset style="border:0;padding:0;margin:4px 0 0"><legend class="lb" style="font-weight:700;font-size:13.5px">Remind before expiry</legend><div style="display:flex;flex-wrap:wrap;gap:0 16px">'+[90,60,30,14,7].map(function(d){ return '<label class="ck"><input type="checkbox" name="adays" value="'+d+'"'+(s.days.indexOf(d)>-1?' checked':'')+'> '+d+' days</label>'; }).join("")+'</div></fieldset>' : '')+
    '<label class="ck"><input type="checkbox" id="asum"'+(s.sum?' checked':'')+'> Notify me with a summary after each run</label>'+
    '<p class="note">Reads: '+esc(a.reads)+'. Can: '+esc(a.may)+'.</p><button type="submit" class="btn pri full" style="margin-top:8px">Save settings</button></form>'); }
function fullSheet(ids){ ids = ids.filter(function(id){ return agS(id).mode!=="full"; }); if (!ids.length){ toast("Already in full auto."); return; } var one = ids.length===1, s = agS(ids[0]);
  sheet("Turn on full auto?", '<p>'+(one ? esc(agG(ids[0]).n)+' will' : ids.length+' agents will')+' send emails and follow-ups <b>on '+(one?'its':'their')+' own</b>, without your review. Every email is listed in Agent activity, and records are updated as they go.</p>'+
    (one ? '' : '<p class="note">'+ids.map(function(i){ return esc(agG(i).n); }).join(", ")+'</p>')+
    '<form data-fullform="'+ids.join(",")+'"><div class="fld"><label for="flim">Daily email limit</label><select id="flim">'+[10,25,50,100].map(function(v){ return '<option value="'+v+'"'+(v===s.lim?' selected':'')+'>'+v+' emails a day</option>'; }).join("")+'</select></div>'+
    '<label class="ck"><input type="checkbox" id="frisk" checked> Still ask me before emails about detentions, refusals, import alerts or legal matters</label>'+
    '<label class="ck box"><input type="checkbox" id="fund"> I understand emails will be sent in my company\'s name without my review</label><p class="err" id="fE" hidden>Tick the box to confirm.</p>'+
    '<div class="btns col" style="margin-top:12px"><button type="submit" class="btn pri">Turn on full auto</button><button type="button" class="btn" data-shut>Keep human in the loop</button></div></form>'); }
function editSheet(k){ var x = S.appr.filter(function(m){ return m.k===k; })[0]; if (!x) return;
  sheet("Edit email", '<form data-editform="'+k+'"><p class="note">To: '+esc(x.e.co)+' &lt;'+esc(x.e.mail)+'&gt;</p><div class="fld"><label for="es">Subject</label><input type="text" id="es" value="'+esc(x.e.sub)+'"></div><div class="fld" style="margin-top:12px"><label for="eb">Message</label><textarea id="eb">'+esc(x.e.body)+'</textarea></div><p class="err" id="eE" hidden>Write a subject and a message.</p><button type="submit" class="btn pri full" style="margin-top:12px">Send</button></form>'); }

/* ================= agents ================= */
var RISKY = /held|detain|detention|refus|import alert|legal|warning letter|corrective action|pause/i;
function runAgent(id){ var a = agG(id); if (S.run) return; S.run = {id:id, i:0}; delete S.res[id]; log(a.n+": run started by you"); redraw("#agc-"+id+" [data-run]");
  var ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 150 : 700;
  (function tick(){ setTimeout(function(){ S.run.i++; if (S.run.i<a.steps.length){ if (location.hash==="#agents") redraw(); tick(); } else finish(a); }, ms); })(); }
function queue(a, e, idx, why){ if (S.appr.some(function(x){ return x.id===a.id && x.idx===idx; })) return false; S.appr.push({k:"m"+(++S.seq), id:a.id, idx:idx, e:{to:e.to, co:e.co, mail:e.mail, sub:e.sub, body:e.body}, t:"Today, "+now(), why:why||""}); return true; }
function autoSend(a, e, idx, how){ S.appr = S.appr.filter(function(x){ return !(x.id===a.id && x.idx===idx); }); S.sentN++; if (FX[a.id] && FX[a.id][idx]) FX[a.id][idx](); log(a.n+" sent automatically ("+how+"): "+e.sub+" to "+e.co); }
function finish(a){ var s = agS(a.id), sent = 0, q = 0, lines = [], T = (a.tasks||[]).slice();
  if (RUNFX[a.id]){ var r = RUNFX[a.id](); lines.push(esc(r)); log(a.n+": "+r); }
  (a.emails||[]).forEach(function(e, idx){
    if (s.mode==="off"){ T.push("Email "+e.co+": "+e.sub); return; }
    if (s.mode==="full"){ var why = s.risk && RISKY.test(e.sub+" "+e.body) ? "sensitive" : sent>=s.lim ? "over your daily limit" : "";
      if (!why){ sent++; autoSend(a, e, idx, "full auto"); return; } if (queue(a, e, idx, why)){ q++; log(a.n+": full auto stopped to ask ("+why+"): "+e.sub); } return; }
    if (s.mode==="auto" && e.rt){ sent++; autoSend(a, e, idx, "routine reminder"); return; }
    if (queue(a, e, idx)){ q++; log(a.n+": drafted for your approval: "+e.sub+" ("+e.co+")"); } });
  T.forEach(function(t){ addTask(a.n+": "+t); log(a.n+": added a task: "+t); });
  if (sent) lines.push('<b>'+sent+' email'+(sent>1?'s':'')+'</b> sent automatically');
  if (q) lines.push('<b>'+q+' email'+(q>1?'s':'')+'</b> waiting for your approval');
  if (T.length) lines.push('<b>'+T.length+' task'+(T.length>1?'s':'')+'</b> added to My tasks');
  lines.push('About <b>'+a.hrs+' hours</b> of manual work saved');
  s.runs++; s.last = "Today, "+now(); S.hrs += a.hrs; S.runs++; S.res[a.id] = {t:now(), lines:lines}; S.run = null;
  if (s.sum) D.notifs.unshift([a.n+" finished", (q ? q+" email"+(q>1?"s":"")+" to approve" : sent ? sent+" sent automatically" : "Nothing needs you")+(T.length?", "+T.length+" task"+(T.length>1?"s":""):""), "#agents", "Now"]);
  if (location.hash==="#agents") redraw("#agc-"+a.id+" [data-run]"); else redraw();
  toast(a.n+" finished. "+(q ? q+" email"+(q>1?"s":"")+" to approve." : sent ? sent+" sent automatically." : "Results are in Agents.")); }
function sendMail(k, edited){ var i = -1; S.appr.forEach(function(x, j){ if (x.k===k) i = j; }); if (i<0) return null; var x = S.appr.splice(i, 1)[0];
  S.sentN++; if (FX[x.id] && FX[x.id][x.idx]) FX[x.id][x.idx](); log("You approved "+(edited?"an edited email":"an email")+" from "+agG(x.id).n+": "+x.e.sub+" to "+x.e.co); return x; }
/* ================= events ================= */
app.addEventListener("click", function(e){ var t = e.target, el; if (!t.closest) return;
  if (t.closest("[data-shut]") && !t.closest("[data-shutgo]")){ shut(); return; }
  if (t.id==="scrim"){ shut(); return; }
  if ((el = t.closest("[data-shutgo]"))){ shut(); go(el.getAttribute("data-go")); return; }
  if (t.closest("[data-back]")){ if (HIST.length) history.back(); else go("home"); return; }
  if ((el = t.closest("[data-go]"))){ var g = el.getAttribute("data-go").split(":"); if (g[0]==="list" && g[1]){ S.filt.list = g[1]; } if (g[0]==="docs" && g[1]){ S.filt.docs = g[1]; } if (g[0]==="products" && g[1]){ S.filt.prod = g[1]; } if (g[0]==="ships" && g[1]){ S.filt.ship = g[1]; } go(g[0]); return; }
  if (t.closest("[data-ask]")){ askSheet(); return; }
  if ((el = t.closest("[data-askq]"))){ var qi = +el.getAttribute("data-askq"); if ($("#sheet").hidden) askSheet(qi); else { shut(); askSheet(qi); } return; }
  if (t.closest("[data-place]")){ placeSheet(); return; }
  if ((el = t.closest("[data-pickplace]"))){ S.place = el.getAttribute("data-pickplace"); shut(); redraw(); toast("Showing "+S.place+"."); return; }
  if ((el = t.closest("[data-pickclient]"))){ S.client = el.getAttribute("data-pickclient") || null; shut(); toast(S.client ? "Working on "+curPlace()+"." : "Showing all clients."); if (location.hash.indexOf("#client/")===0) go("home"); else redraw(); return; }
  if ((el = t.closest("[data-lf]"))){ S.filt.list = el.getAttribute("data-lf"); redraw('[data-lf="'+S.filt.list+'"]'); return; }
  if ((el = t.closest("[data-pf]"))){ S.filt.prod = el.getAttribute("data-pf"); redraw('[data-pf="'+S.filt.prod+'"]'); return; }
  if ((el = t.closest("[data-sf]"))){ S.filt.ship = el.getAttribute("data-sf"); redraw('[data-sf="'+S.filt.ship+'"]'); return; }
  if ((el = t.closest("[data-df]"))){ S.filt.docs = el.getAttribute("data-df"); redraw('[data-df="'+S.filt.docs+'"]'); return; }
  if ((el = t.closest("[data-compose]"))){ composeSheet(el.getAttribute("data-compose"), el.getAttribute("data-subj")); return; }
  if ((el = t.closest("[data-reqdocs]"))){ reqDocsSheet(el.getAttribute("data-reqdocs")); return; }
  if ((el = t.closest("[data-task-add]"))){ addTask(el.getAttribute("data-task-add")); toast("Added to My tasks."); return; }
  if ((el = t.closest("[data-check]"))){ checkSheet(el.getAttribute("data-check")); return; }
  if ((el = t.closest("[data-upload]"))){ uploadSheet(el.getAttribute("data-upload")); return; }
  if ((el = t.closest("[data-snap]"))){ snapped(el.getAttribute("data-snap")); return; }
  if ((el = t.closest("[data-remind]"))){ var rd = D.docs.filter(function(x){ return x.id===el.getAttribute("data-remind"); })[0]; S.done["rem-"+rd.id] = 1; log("You reminded "+rd.o.split(" · ")[0]+" about the "+rd.n.toLowerCase()); redraw(); toast("Reminder sent to "+rd.o.split(" · ")[0]+"."); return; }
  if ((el = t.closest("[data-changereq]"))){ var cd = D.docs.filter(function(x){ return x.id===el.getAttribute("data-changereq"); })[0]; shut(); composeSheet(cd.o.split(" · ")[0], "Change needed: "+cd.n.toLowerCase()); $("#cb").value = "Hello,\n\nWe checked your "+cd.n.toLowerCase()+" against our template. "+CHK[cd.chk].fix+"\n\nThank you"; return; }
  if ((el = t.closest("[data-shipact]"))){ var sp = D.ships.filter(function(x){ return x.id===el.getAttribute("data-shipact"); })[0]; S.done["ship-"+sp.id] = 1; log("Shipment "+sp.id+": "+sp.act); redraw(); toast(sp.done || "Done."); return; }
  if ((el = t.closest("[data-send]"))){ var rq = D.reqs.filter(function(x){ return x.id===el.getAttribute("data-send"); })[0]; S.reqDone[rq.id] = 1; log("You sent the "+rq.d.toLowerCase()+" to "+rq.b); redraw(); toast("Sent to "+rq.b+"."); return; }
  if (t.closest("[data-renew]")){ if (!$("#rc1").checked || !$("#rc2").checked || !$("#rc3").checked){ $("#rcE").hidden = false; return; } S.renewDone = true; log("You submitted the FDA renewal for Parle Mumbai"); redraw(); toast("Renewal submitted to FDA."); return; }
  if ((el = t.closest("[data-run]"))){ runAgent(el.getAttribute("data-run")); return; }
  if (t.closest("[data-agtoap]")){ var ah = $("#apprH"); if (ah) ah.scrollIntoView({block:"start"}); var fb = $("[data-ok]"); if (fb) fb.focus({preventScroll:true}); return; }
  if ((el = t.closest("[data-mode]"))){ var mid = el.getAttribute("data-mode"), mv = el.getAttribute("data-v"), ms = agS(mid); if (mv==="full"){ if (ms.mode!=="full") fullSheet([mid]); return; }
    if (ms.mode==="full"){ ms.mode = "ask"; log(agG(mid).n+": switched to human in the loop"); redraw('[data-mode="'+mid+'"][data-v="hitl"]'); toast("Back to human in the loop. You'll approve each email."); } return; }
  if ((el = t.closest("[data-agall]"))){ var ids = agMine().map(function(a){ return a.id; }); if (el.getAttribute("data-agall")==="full") return fullSheet(ids);
    var nh = 0; ids.forEach(function(i){ if (agS(i).mode==="full"){ agS(i).mode = "ask"; nh++; } }); if (nh) log("Switched "+nh+" agent"+(nh>1?"s":"")+" to human in the loop"); redraw('[data-agall="hitl"]'); toast(nh ? nh+" agent"+(nh>1?"s are":" is")+" back to human in the loop." : "All agents are already human in the loop."); return; }
  if ((el = t.closest("[data-agtog]"))){ var gid = el.getAttribute("data-agtog"), gs = agS(gid); gs.on = !gs.on; log(agG(gid).n+(gs.on?": resumed by you":": paused by you")); redraw('[data-agtog="'+gid+'"]'); toast(agG(gid).n+(gs.on?" is running again.":" is paused.")); return; }
  if ((el = t.closest("[data-agset]"))){ agSetSheet(el.getAttribute("data-agset")); return; }
  if ((el = t.closest("[data-agdet]"))){ agDetailSheet(el.getAttribute("data-agdet")); return; }
  if ((el = t.closest("[data-trial]"))){ var tid = el.getAttribute("data-trial"), ts = agS(tid); ts.own = true; ts.trial = true; log(agG(tid).n+": free trial started"); redraw(); toast(agG(tid).n+": 14-day free trial started. It's in your agents."); return; }
  if ((el = t.closest("[data-buy]"))){ buySheet(el.getAttribute("data-buy")); return; }
  if ((el = t.closest("[data-subscribe]"))){ var bid = el.getAttribute("data-subscribe"), ba = agG(bid); agS(bid).own = true; agS(bid).trial = false; (ba.pack||[]).forEach(function(i){ agS(i).trial = false; }); log("You subscribed to "+ba.n+" ($"+ba.p+" a month)"); shut(); redraw(); toast("Subscribed to "+ba.n+"."); return; }
  if ((el = t.closest("[data-aireview]"))){ checkSheet(el.getAttribute("data-aireview")); return; }
  if ((el = t.closest("[data-ok]"))){ var x = sendMail(el.getAttribute("data-ok")); if (x){ redraw(); toast("Email sent to "+x.e.co+"."); } return; }
  if (t.closest("[data-okall]")){ var n = S.appr.length; S.appr.slice().forEach(function(m){ sendMail(m.k); }); redraw(); toast(n+" emails sent."); return; }
  if ((el = t.closest("[data-no]"))){ var k = el.getAttribute("data-no"), r = S.appr.filter(function(m){ return m.k===k; })[0]; S.appr.splice(S.appr.indexOf(r), 1); log("You rejected: "+r.e.sub+" ("+r.e.co+")"); redraw(); toast("Rejected. It won't be sent."); return; }
  if ((el = t.closest("[data-edit]"))){ editSheet(el.getAttribute("data-edit")); return; }
});
app.addEventListener("submit", function(e){ var f = e.target; e.preventDefault();
  if (f.hasAttribute("data-addtask")){ var v = $("#nt").value.trim(); if (!v){ $("#nt").focus(); return; } addTask(v); redraw("#nt"); toast("Task added."); return; }
  if (f.hasAttribute("data-sendmail")){ if (!$("#cs").value.trim() || !$("#cb").value.trim()){ $("#csE").hidden = false; return; } log("You emailed "+f.getAttribute("data-to")+": "+$("#cs").value.trim()); shut(); toast("Message sent to "+f.getAttribute("data-to")+"."); return; }
  if (f.hasAttribute("data-reqform")){ var ch = $$('[name=rd]:checked', f).map(function(c){ return c.value; }); if (!ch.length){ $("#rdE").hidden = false; return; } var it = D.items.filter(function(x){ return x.id===f.getAttribute("data-reqform"); })[0];
    log("You requested "+ch.length+" document"+(ch.length>1?"s":"")+" from "+it.n); shut(); toast("Request sent to "+it.n+": "+ch.join(", ")+"."); return; }
  if (f.hasAttribute("data-review")){ if (!$("#rv").checked){ $("#rvE").hidden = false; $("#rv").focus(); return; } var id = f.getAttribute("data-review"); S.reviewed[id] = CHK[D.docs.filter(function(x){ return x.id===id; })[0].chk].v; log("You reviewed the document check"); shut(); redraw(); toast("Marked as reviewed."); return; }
  if (f.hasAttribute("data-fullform")){ if (!$("#fund").checked){ $("#fE").hidden = false; $("#fund").focus(); return; } var fids = f.getAttribute("data-fullform").split(","), fl = +$("#flim").value, fr = $("#frisk").checked;
    fids.forEach(function(i){ var fs = agS(i); fs.mode = "full"; fs.lim = fl; fs.risk = fr; log(agG(i).n+": switched to full auto ("+fl+" emails a day"+(fr?", asks about sensitive ones":"")+")"); }); shut(); redraw(fids.length===1 ? '[data-mode="'+fids[0]+'"][data-v="full"]' : '[data-agall="full"]'); toast(fids.length===1 ? "Full auto is on." : fids.length+" agents are in full auto."); return; }
  if (f.hasAttribute("data-agsetform")){ var sid = f.getAttribute("data-agsetform"), ss = agS(sid), nm = (f.querySelector("[name=amode]:checked")||{}).value || "ask";
    ss.sch = $("#asch").value; ss.lim = +$("#alim").value; ss.risk = $("#arisk").checked; ss.sum = $("#asum").checked; if (agG(sid).days) ss.days = $$("[name=adays]:checked", f).map(function(c){ return +c.value; });
    if (nm==="full" && ss.mode!=="full"){ shut(); log(agG(sid).n+": settings saved"); return fullSheet([sid]); }
    ss.mode = nm; log(agG(sid).n+": settings saved ("+agModeTxt(ss)+")"); shut(); redraw('[data-agset="'+sid+'"]'); toast("Settings saved."); return; }
  if (f.hasAttribute("data-editform")){ var es = $("#es").value.trim(), eb = $("#eb").value.trim(); if (!es || !eb){ $("#eE").hidden = false; return; } var ek = f.getAttribute("data-editform"), m = S.appr.filter(function(x){ return x.k===ek; })[0]; m.e.sub = es; m.e.body = eb; sendMail(ek, true); shut(); redraw(); toast("Email sent to "+m.e.co+"."); return; }
});
app.addEventListener("input", function(e){ if (e.target.id==="pq"){ S.filt.pq = e.target.value; var pp = e.target.selectionStart; redraw("#pq"); var pi = $("#pq"); if (pi) pi.setSelectionRange(pp, pp); return; }
  if (e.target.id==="lq"){ S.filt.q = e.target.value; var pos = e.target.selectionStart; redraw("#lq"); var i = $("#lq"); if (i) i.setSelectionRange(pos, pos); } });
app.addEventListener("change", function(e){ var t = e.target; if (t.hasAttribute && t.hasAttribute("data-task")){ var tk = S.tasks[+t.getAttribute("data-task")]; tk.done = t.checked; if (t.checked) log("You completed: "+tk.t); redraw('[data-task="'+t.getAttribute("data-task")+'"]'); } });
app.addEventListener("keydown", function(e){ if (e.key==="Escape" && !$("#sheet").hidden) shut();
  if (e.key==="Tab" && !$("#sheet").hidden){ var F = $$('#sheet button, #sheet input, #sheet select, #sheet textarea, #sheet a[href]').filter(function(x){ return !x.disabled && x.offsetParent; }); if (!F.length) return;
    if (e.shiftKey && document.activeElement===F[0]){ e.preventDefault(); F[F.length-1].focus(); } else if (!e.shiftKey && document.activeElement===F[F.length-1]){ e.preventDefault(); F[0].focus(); } } });

/* one earlier run left 2 emails waiting, so the approval queue isn't empty on first open */
(function(){ var a = agG(FIRST); (a.emails||[]).slice(0, 2).forEach(function(e, idx){ S.appr.push({k:"m"+(++S.seq), id:a.id, idx:idx, e:{to:e.to, co:e.co, mail:e.mail, sub:e.sub, body:e.body}, t:agS(FIRST).last, why:""}); });
  S.log.push(["07:00", a.n+": drafted 2 emails for your approval"]); })();
if (MEM[ROLE]){ S = MEM[ROLE].S; D = MEM[ROLE].D; } else MEM[ROLE] = {S:S, D:D};
function profileSheet(){ sheet("Switch profile", '<p class="muted">Use Registo as a buyer, a supplier or a consultant. Each profile keeps its own work while you switch.</p><ul class="list">'+PROFILES.map(function(x){ var cur = x[0]===ROLE;
    return '<li><button type="button" class="row" data-profile="'+x[0]+'"'+(cur?' aria-current="true"':'')+'><span class="av'+(cur?'':' grey')+'" aria-hidden="true">'+ini(x[3]+" "+x[2])+'</span><span class="tx"><b>'+x[1]+'</b><small>'+esc(x[3])+' · '+esc(x[2])+'</small></span>'+(cur?'<span class="tag blue">Current</span>':ic("chev","sm"))+'</button></li>'; }).join("")+'</ul>'); }
app.addEventListener("click", function(e){ var t = e.target, el; if (!t.closest) return;
  if (t.closest("[data-profiles]")){ profileSheet(); return; }
  if ((el = t.closest("[data-profile]"))){ var r = el.getAttribute("data-profile"); if (r===ROLE){ shut(); return; } shut(); swap(r, true); } });
route.moved = false; route();
}
/* switch profile in place: a fresh app element, the new profile's data, the same page */
function swap(role, announce){
  var old = document.getElementById("app"), nw = old.cloneNode(false); old.parentNode.replaceChild(nw, old);
  document.documentElement.setAttribute("data-role", role);
  try { history.replaceState(null, "", role+".html#home"); } catch(x){ location.hash = "home"; }
  var ab = document.querySelector(".about"); if (ab){ var name = PROFILES.filter(function(x){ return x[0]===role; })[0][1];
    ab.querySelector("h1").textContent = name+" app"; ab.querySelector("p:not(.k):not(.url)").textContent = ABOUT[role];
    [].forEach.call(ab.querySelectorAll("li a"), function(a){ if (a.getAttribute("href")===role+".html") a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current"); }); }
  boot(role);
  if (announce){ var t = nw.querySelector("#toast"); t.textContent = "Switched to the "+PROFILES.filter(function(x){ return x[0]===role; })[0][1]+" profile."; t.classList.add("on"); setTimeout(function(){ t.classList.remove("on"); }, 2600);
    var w = nw.querySelector("[data-profiles]"); if (w) w.focus(); } }
window.addEventListener("hashchange", function(){ if (ROUTER) ROUTER(); });
/* the desktop notes beside the phone switch in place too */
document.addEventListener("click", function(e){ var a = e.target.closest && e.target.closest(".about li a"); if (!a) return; var r = a.getAttribute("href").replace(".html", ""); if (!/^(buyer|supplier|consultant)$/.test(r)) return;
  e.preventDefault(); if (r!==document.documentElement.getAttribute("data-role")) swap(r, true); });
boot(document.documentElement.getAttribute("data-role") || "buyer");
})();

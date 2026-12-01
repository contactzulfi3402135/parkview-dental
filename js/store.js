/* Parkview Dental — shared clinic data + the localStorage "database".
   There is no server. Bookings and chat messages live in localStorage
   under pv_bookings / pv_leads and get seeded with sample appointments
   on first load so the calendar behaves like a real clinic's. */

var PARKVIEW = {
  name: 'Parkview Dental',
  phone: '(512) 555-0147',
  phoneHref: 'tel:+15125550147',
  addressLines: ['2418 South Lamar Blvd, Suite 104', 'Austin, TX 78704'],
  // day index matches Date.getDay(): 0 = Sunday. null = closed.
  hours: {
    0: null,
    1: { open: '08:00', close: '18:00' },
    2: { open: '08:00', close: '18:00' },
    3: { open: '08:00', close: '18:00' },
    4: { open: '08:00', close: '18:00' },
    5: { open: '08:00', close: '18:00' },
    6: { open: '09:00', close: '14:00' }
  },
  hoursText: 'Mon–Fri 8:00–6:00 · Sat 9:00–2:00 · Sun closed',
  slotMinutes: 40,
  lunch: { start: '12:00', end: '13:00' } // weekdays only, nobody books through lunch
};

var SERVICES = [
  { id: 'cleaning',       group: 'Checkups & cleaning', name: 'Exam, cleaning & X-rays',        price: 120,  priceLabel: '$120' },
  { id: 'kids-cleaning',  group: 'Checkups & cleaning', name: "Kids' cleaning (under 12)",      price: 75,   priceLabel: '$75' },
  { id: 'checkup',        group: 'Checkups & cleaning', name: 'Checkup only (exam & X-rays)',   price: 85,   priceLabel: '$85' },
  { id: 'emergency',      group: 'Checkups & cleaning', name: 'Emergency visit & X-ray',        price: 65,   priceLabel: '$65' },
  { id: 'filling',        group: 'Repairs',             name: 'Tooth-colored filling',          price: 220,  priceLabel: '$180–$260' },
  { id: 'crown',          group: 'Repairs',             name: 'Crown',                          price: 950,  priceLabel: '$950' },
  { id: 'root-canal',     group: 'Repairs',             name: 'Root canal',                     price: 780,  priceLabel: 'from $780' },
  { id: 'extraction',     group: 'Repairs',             name: 'Extraction',                     price: 280,  priceLabel: '$220–$340' },
  { id: 'whitening',      group: 'Cosmetic',            name: 'Teeth whitening (in office)',    price: 450,  priceLabel: '$450' },
  { id: 'invisalign',     group: 'Cosmetic',            name: 'Invisalign consult',              price: 0,    priceLabel: 'Free' },
  { id: 'implant-consult',group: 'Implants',            name: 'Implant consult',                price: 0,    priceLabel: 'Free' },
  { id: 'implant',        group: 'Implants',            name: 'Implant + crown',                price: 3200, priceLabel: 'from $3,200' },
  { id: 'night-guard',    group: 'Cosmetic',            name: 'Night guard (custom)',           price: 380,  priceLabel: '$380' }
];

var DENTISTS = [
  { id: 'lindqvist', name: 'Dr. Sarah Lindqvist', short: 'Dr. Lindqvist', role: 'General dentistry · clinic owner' },
  { id: 'okafor',    name: 'Dr. James Okafor',    short: 'Dr. Okafor',    role: 'Implants & oral surgery' },
  { id: 'raman',     name: 'Dr. Priya Raman',     short: 'Dr. Raman',     role: 'Invisalign & cosmetic' },
  { id: 'beckett',   name: 'Dr. Tom Beckett',     short: 'Dr. Beckett',   role: 'Family & kids' }
];

var INSURERS = ['Delta Dental', 'Cigna', 'Aetna', 'MetLife', 'Guardian', 'Humana',
  'UnitedHealthcare', 'BlueCross BlueShield of Texas', 'Ameritas', 'Principal'];

function serviceById(id) { return SERVICES.filter(function (s) { return s.id === id; })[0] || null; }
function dentistById(id) { return DENTISTS.filter(function (d) { return d.id === id; })[0] || null; }

/* ---------- reviews (also rendered on the home page) ---------- */

var PARKVIEW_REVIEWS = [
  {
    name: 'Marisol G.', when: '2 weeks ago', stars: 5,
    text: 'I put off a root canal for a YEAR because I was terrified. Dr. Lindqvist did it in one visit, I felt nothing, and the price she quoted on the phone was the price on the receipt. That has literally never happened to me at a dentist before.'
  },
  {
    name: 'Derek W.', when: 'a month ago', stars: 5,
    text: 'Saturday cleaning with Miguel the hygienist. In at 9:40, out by 10:15, no lecture about flossing delivered like a disappointed parent. Just good work. Booked my next one before I left.'
  },
  {
    name: 'Priya S.', when: '3 weeks ago', stars: 4,
    text: 'Whitening results are genuinely great and Dr. Raman was honest that one tooth would lift less than the others (it did, slightly). Knocking one star because my first bill had a charge that made no sense — to be fair, one phone call and they fixed it and apologized.'
  },
  {
    name: 'James T.', when: '2 months ago', stars: 5,
    text: 'Dr. Okafor did my implant start to finish. He explained the timeline (it is not fast, nobody should tell you it is fast) and every step cost what he said it would. Six months on, the tooth just feels like mine.'
  },
  {
    name: 'Angela R.', when: 'a month ago', stars: 4,
    text: 'Both my kids (6 and 9) ask to go to Dr. Beckett, which still surprises me. He lets them hold the mirror and count teeth. We waited about 15 minutes past our slot once, hence four stars, but the front desk did validate our parking for the full time without being asked.'
  },
  {
    name: 'Rob H.', when: 'in October', stars: 3,
    text: 'Took 40 minutes past my appointment time to get in the chair on a Saturday and the visit felt rushed. The filling itself is fine and the price was fair, which is why it is three stars and not one. Weekdays might be better. They did reply to this review and apologized, for what that is worth.'
  },
  {
    name: 'Denise K.', when: '3 months ago', stars: 5,
    text: 'Anxious patient here. They told me I could raise my hand and everything would stop, and when I actually did it — twice — they stopped, no sighing, no eye-rolling, just stopped. If you are scared of the dentist, this is the place.'
  }
];

function reviewCardHTML(r) {
  var stars = '';
  for (var i = 0; i < 5; i++) stars += i < r.stars ? '★' : '☆';
  var initial = r.name.charAt(0);
  return '<article class="review">' +
    '<div class="review-head"><div class="review-avatar">' + initial + '</div>' +
    '<div><div class="review-name">' + r.name + '</div>' +
    '<div class="review-meta">' + r.when + ' · Google review</div></div></div>' +
    '<div class="review-stars" aria-label="' + r.stars + ' out of 5 stars">' + stars + '</div>' +
    '<p>' + r.text + '</p></article>';
}

/* ---------- date helpers ---------- */

function pad2(n) { return (n < 10 ? '0' : '') + n; }

function dateToStr(d) {
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}
function strToDate(s) {
  var p = s.split('-');
  return new Date(+p[0], +p[1] - 1, +p[2]);
}
function todayStr() { return dateToStr(new Date()); }

function fmtDate(s) {
  var names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var d = strToDate(s);
  return names[d.getDay()] + ', ' + months[d.getMonth()] + ' ' + d.getDate();
}
function fmtTime(t) {
  var p = t.split(':');
  var h = +p[0];
  var suffix = h >= 12 ? 'PM' : 'AM';
  var h12 = h % 12 === 0 ? 12 : h % 12;
  return h12 + ':' + p[1] + ' ' + suffix;
}

/* ---------- the store ---------- */

var BOOKINGS_KEY = 'pv_bookings';
var LEADS_KEY = 'pv_leads';

function readJSON(key, fallback) {
  try {
    var raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}
function writeJSON(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* private mode etc. — site still works, data just won't persist */ }
}

function makeRef() {
  var chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no I/L/O/0/1, refs get read aloud on the phone
  var out = '';
  for (var i = 0; i < 4; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
  return 'PV-' + out;
}

function seedIfEmpty() {
  if (localStorage.getItem(BOOKINGS_KEY)) return;

  // walk forward from today, skipping Sundays, to place the sample bookings
  function openDay(offset) {
    var d = new Date();
    var added = 0;
    while (added < offset) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0) added++;
    }
    // offset 0 means today — unless today is Sunday, then it's Monday
    if (offset === 0 && d.getDay() === 0) d.setDate(d.getDate() + 1);
    return dateToStr(d);
  }

  var plan = [
    { off: 0, time: '08:00', dentist: 'lindqvist', service: 'cleaning',       patient: 'Hannah Pruitt',  phone: '(512) 555-0119', status: 'confirmed' },
    { off: 0, time: '09:20', dentist: 'beckett',   service: 'filling',        patient: 'Diego Fuentes',  phone: '(512) 555-0173', status: 'confirmed' },
    { off: 0, time: '10:40', dentist: 'okafor',    service: 'implant-consult',patient: 'Walter Jennings',phone: '(512) 555-0126', status: 'pending' },
    { off: 0, time: '14:20', dentist: 'raman',     service: 'whitening',      patient: 'Mei-Lin Chao',   phone: '(512) 555-0158', status: 'confirmed' },
    { off: 1, time: '08:40', dentist: 'beckett',   service: 'kids-cleaning',  patient: 'Noah Whitfield', phone: '(512) 555-0191', status: 'confirmed' },
    { off: 1, time: '11:20', dentist: 'lindqvist', service: 'crown',          patient: 'Robert Delgado', phone: '(512) 555-0134', status: 'confirmed' },
    { off: 1, time: '15:00', dentist: 'okafor',    service: 'extraction',     patient: 'Karen Whitfield',phone: '(512) 555-0167', status: 'pending' },
    { off: 2, time: '09:20', dentist: 'raman',     service: 'invisalign',     patient: 'Sam Osei',       phone: '(512) 555-0182', status: 'confirmed' },
    { off: 2, time: '13:40', dentist: 'lindqvist', service: 'root-canal',     patient: 'Tanya Brooks',   phone: '(512) 555-0143', status: 'confirmed' },
    { off: 3, time: '10:00', dentist: 'beckett',   service: 'cleaning',       patient: 'Omar Haddad',    phone: '(512) 555-0111', status: 'pending' },
    { off: 4, time: '08:00', dentist: 'okafor',    service: 'implant',        patient: 'Greta Nilsson',  phone: '(512) 555-0177', status: 'confirmed' },
    { off: 5, time: '16:20', dentist: 'lindqvist', service: 'checkup',        patient: 'Paul Reyes',     phone: '(512) 555-0129', status: 'confirmed' }
  ];

  var bookings = plan.map(function (p, i) {
    return {
      id: 'seed-' + i,
      ref: makeRef(),
      patient: p.patient, phone: p.phone,
      service: p.service, dentist: p.dentist,
      date: openDay(p.off), time: p.time,
      status: p.status, source: 'phone',
      notes: '', createdAt: new Date().toISOString()
    };
  });
  writeJSON(BOOKINGS_KEY, bookings);

  writeJSON(LEADS_KEY, [{
    id: 'seed-lead-1',
    name: 'Carla Mendez',
    phone: '(512) 555-0161',
    message: 'Asked in the chat about Invisalign pricing for her teenage son — wants a call back after 4pm.',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    source: 'chat'
  }]);
}

function getBookings() {
  seedIfEmpty();
  return readJSON(BOOKINGS_KEY, []);
}
function saveBookings(list) { writeJSON(BOOKINGS_KEY, list); }

function addBooking(b) {
  var list = getBookings();
  b.id = 'bk-' + Date.now();
  b.ref = makeRef();
  b.createdAt = new Date().toISOString();
  list.push(b);
  saveBookings(list);
  return b;
}
function updateBookingStatus(id, status) {
  var list = getBookings();
  list.forEach(function (b) { if (b.id === id) b.status = status; });
  saveBookings(list);
}

function getLeads() {
  seedIfEmpty();
  return readJSON(LEADS_KEY, []);
}
function addLead(lead) {
  var list = getLeads();
  lead.id = 'ld-' + Date.now();
  lead.createdAt = new Date().toISOString();
  list.push(lead);
  writeJSON(LEADS_KEY, list);
  return lead;
}

/* ---------- availability ---------- */

function isOpenDay(dateStr) {
  return PARKVIEW.hours[strToDate(dateStr).getDay()] !== null;
}

// every start time on a given day, before checking what's taken
function allSlots(dateStr) {
  var day = PARKVIEW.hours[strToDate(dateStr).getDay()];
  if (!day) return [];
  var out = [];
  var t = day.open.split(':');
  var cur = (+t[0]) * 60 + (+t[1]);
  var c = day.close.split(':');
  var end = (+c[0]) * 60 + (+c[1]);
  var lunchStart = 12 * 60, lunchEnd = 13 * 60;
  var isWeekday = strToDate(dateStr).getDay() >= 1 && strToDate(dateStr).getDay() <= 5;
  while (cur + PARKVIEW.slotMinutes <= end) {
    if (isWeekday && cur >= lunchStart && cur < lunchEnd) {
      cur = lunchEnd; // afternoon grid restarts at 1pm, not 1:20
      continue;
    }
    out.push(pad2(Math.floor(cur / 60)) + ':' + pad2(cur % 60));
    cur += PARKVIEW.slotMinutes;
  }
  return out;
}

// slots still bookable. dentistId 'any' = blocked only if every dentist is taken.
function freeSlots(dateStr, dentistId) {
  var taken = {};
  getBookings().forEach(function (b) {
    if (b.date !== dateStr || b.status === 'cancelled') return;
    taken[b.time] = taken[b.time] || {};
    taken[b.time][b.dentist] = true;
  });
  return allSlots(dateStr).map(function (time) {
    var blocked;
    if (dentistId && dentistId !== 'any') {
      blocked = !!(taken[time] && taken[time][dentistId]);
    } else {
      blocked = !!(taken[time] && DENTISTS.every(function (d) { return taken[time][d.id]; }));
    }
    return { time: time, free: !blocked };
  });
}

// next N bookable days starting today (Sundays skipped, they never appear)
function nextOpenDays(n) {
  var out = [];
  var d = new Date();
  while (out.length < n) {
    if (d.getDay() !== 0) out.push(dateToStr(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

// exports for the node test harness — browsers just ignore this
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    PARKVIEW: PARKVIEW, SERVICES: SERVICES, DENTISTS: DENTISTS,
    allSlots: allSlots, freeSlots: freeSlots, nextOpenDays: nextOpenDays,
    isOpenDay: isOpenDay, fmtTime: fmtTime, fmtDate: fmtDate, makeRef: makeRef
  };
}

/* Booking page. State lives in `sel`; every change re-renders the slot
   grid and the summary box on the right. Slots come from store.js so the
   calendar here can never disagree with the admin page. */

(function () {
  var params = new URLSearchParams(location.search);
  var sel = {
    service: params.get('service') || 'cleaning',
    dentist: params.get('dentist') || 'any',
    date: null,
    time: null
  };

  var serviceSel = document.getElementById('f-service');
  var dentistSel = document.getElementById('f-dentist');
  var dateGrid = document.getElementById('date-grid');
  var slotGrid = document.getElementById('slot-grid');

  // service dropdown, grouped the same way as the price list page
  var groups = {};
  SERVICES.forEach(function (s) {
    if (!groups[s.group]) {
      var og = document.createElement('optgroup');
      og.label = s.group;
      groups[s.group] = og;
      serviceSel.appendChild(og);
    }
    var opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.name + ' — ' + s.priceLabel;
    groups[s.group].appendChild(opt);
  });
  if (!serviceById(sel.service)) sel.service = 'cleaning';
  serviceSel.value = sel.service;

  DENTISTS.forEach(function (d) {
    var opt = document.createElement('option');
    opt.value = d.id;
    opt.textContent = d.name + ' — ' + d.role;
    dentistSel.appendChild(opt);
  });
  if (sel.dentist !== 'any' && !dentistById(sel.dentist)) sel.dentist = 'any';
  dentistSel.value = sel.dentist;

  // day chips for the next 14 open days
  var days = nextOpenDays(14);
  sel.date = days[0];
  days.forEach(function (ds) {
    var d = strToDate(ds);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'date-chip' + (ds === sel.date ? ' selected' : '');
    btn.dataset.date = ds;
    var dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var monNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    btn.innerHTML = dayNames[d.getDay()] + ' ' + d.getDate() + '<small>' + monNames[d.getMonth()] + '</small>';
    btn.addEventListener('click', function () {
      sel.date = ds;
      sel.time = null;
      dateGrid.querySelectorAll('.date-chip').forEach(function (c) {
        c.classList.toggle('selected', c.dataset.date === ds);
      });
      renderSlots();
      renderSummary();
    });
    dateGrid.appendChild(btn);
  });

  function renderSlots() {
    slotGrid.innerHTML = '';
    var now = new Date();
    var isToday = sel.date === todayStr();
    var nowMins = now.getHours() * 60 + now.getMinutes();
    var anyFree = false;

    freeSlots(sel.date, sel.dentist).forEach(function (slot) {
      var p = slot.time.split(':');
      var slotMins = (+p[0]) * 60 + (+p[1]);
      // a slot earlier today isn't bookable no matter what the data says
      var free = slot.free && !(isToday && slotMins <= nowMins + 15);
      if (free) anyFree = true;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot-chip' + (sel.time === slot.time ? ' selected' : '');
      btn.textContent = fmtTime(slot.time);
      if (!free) btn.disabled = true;
      btn.addEventListener('click', function () {
        sel.time = slot.time;
        slotGrid.querySelectorAll('.slot-chip').forEach(function (c) { c.classList.remove('selected'); });
        btn.classList.add('selected');
        renderSummary();
      });
      slotGrid.appendChild(btn);
    });

    if (!anyFree) {
      var note = document.createElement('p');
      note.className = 'slot-empty';
      note.textContent = sel.dentist === 'any'
        ? 'Fully booked that day — try the next one, or call us and we\'ll see what we can shuffle.'
        : dentistById(sel.dentist).short + ' is fully booked that day. Try another day, or pick "No preference" above.';
      slotGrid.appendChild(note);
    }
  }

  function renderSummary() {
    var s = serviceById(sel.service);
    document.getElementById('sum-service').textContent = s ? s.name : '—';
    document.getElementById('sum-price').textContent = s ? s.priceLabel : '—';
    document.getElementById('sum-dentist').textContent =
      sel.dentist === 'any' ? 'First available' : dentistById(sel.dentist).name;
    document.getElementById('sum-date').textContent = sel.date ? fmtDate(sel.date) : '—';
    document.getElementById('sum-time').textContent = sel.time ? fmtTime(sel.time) : '—';
  }

  serviceSel.addEventListener('change', function () { sel.service = serviceSel.value; renderSummary(); });
  dentistSel.addEventListener('change', function () {
    sel.dentist = dentistSel.value;
    sel.time = null;
    renderSlots();
    renderSummary();
  });

  renderSlots();
  renderSummary();

  document.getElementById('book-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var name = document.getElementById('f-name').value.trim();
    var phone = document.getElementById('f-phone').value.trim();
    var notes = document.getElementById('f-notes').value.trim();
    var ok = true;

    var errName = document.getElementById('err-name');
    var errPhone = document.getElementById('err-phone');
    errName.style.display = name ? 'none' : 'block';
    if (!name) ok = false;
    // crude but honest check: at least 10 digits once you strip the dressing
    var digits = phone.replace(/\D/g, '');
    errPhone.style.display = digits.length >= 10 ? 'none' : 'block';
    if (digits.length < 10) ok = false;

    if (!sel.time) {
      slotGrid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      slotGrid.style.outline = '2px solid var(--danger)';
      setTimeout(function () { slotGrid.style.outline = ''; }, 1600);
      ok = false;
    }
    if (!ok) return;

    var booking = addBooking({
      patient: name,
      phone: phone,
      service: sel.service,
      dentist: sel.dentist,
      date: sel.date,
      time: sel.time,
      status: 'pending', // front desk confirms by text, then flips it in admin
      source: 'web',
      notes: notes
    });

    document.getElementById('book-layout').classList.add('hidden');
    var conf = document.getElementById('confirmation');
    conf.classList.remove('hidden');
    document.getElementById('conf-ref').textContent = booking.ref;
    var s = serviceById(sel.service);
    var who = sel.dentist === 'any' ? 'first available dentist' : dentistById(sel.dentist).name;
    document.getElementById('conf-summary').textContent =
      s.name + ' with ' + who + ' — ' + fmtDate(sel.date) + ' at ' + fmtTime(sel.time) +
      ', for ' + name + '. The cash price is ' + s.priceLabel + ' (insurance billed first if you have it).';
    conf.scrollIntoView({ behavior: 'smooth' });
  });
})();

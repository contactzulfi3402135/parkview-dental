/* Front desk view. Reads the same localStorage the booking page and
   chat write to — if it's not here, it didn't happen. */

(function () {
  var tbody = document.getElementById('bookings-body');

  function render() {
    var bookings = getBookings().slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      return a.time < b.time ? -1 : 1;
    });
    var leads = getLeads().slice().sort(function (a, b) {
      return a.createdAt < b.createdAt ? -1 : 1;
    });

    var today = todayStr();
    var weekEnd = dateToStr(new Date(Date.now() + 7 * 86400000));
    var active = bookings.filter(function (b) { return b.status !== 'cancelled'; });
    document.getElementById('stat-today').textContent =
      active.filter(function (b) { return b.date === today; }).length;
    document.getElementById('stat-pending').textContent =
      bookings.filter(function (b) { return b.status === 'pending'; }).length;
    document.getElementById('stat-week').textContent =
      active.filter(function (b) { return b.date >= today && b.date <= weekEnd; }).length;
    document.getElementById('stat-leads').textContent = leads.length;

    tbody.innerHTML = '';
    document.getElementById('bookings-empty').classList.toggle('hidden', bookings.length > 0);

    bookings.forEach(function (b) {
      var s = serviceById(b.service);
      var d = b.dentist === 'any' ? null : dentistById(b.dentist);
      var tr = document.createElement('tr');
      if (b.status === 'cancelled') tr.className = 'cancelled';
      tr.innerHTML =
        '<td><strong>' + fmtDate(b.date) + '</strong><br>' + fmtTime(b.time) + '</td>' +
        '<td>' + b.patient + '<br><span style="color:var(--ink-soft)">' + b.phone + '</span>' +
          (b.notes ? '<br><span style="color:var(--ink-soft); font-style:italic;">“' + b.notes + '”</span>' : '') + '</td>' +
        '<td>' + (s ? s.name : b.service) + '</td>' +
        '<td>' + (d ? d.short : 'First available') + '</td>' +
        '<td>' + b.ref + '</td>' +
        '<td>' + (b.source === 'web' ? 'Website' : b.source === 'chat' ? 'Chat' : 'Phone') + '</td>' +
        '<td><span class="status-pill status-' + b.status + '">' + b.status + '</span></td>';

      var td = document.createElement('td');
      var sel = document.createElement('select');
      sel.setAttribute('aria-label', 'Change status for ' + b.patient);
      ['pending', 'confirmed', 'cancelled'].forEach(function (st) {
        var opt = document.createElement('option');
        opt.value = st;
        opt.textContent = st.charAt(0).toUpperCase() + st.slice(1);
        if (st === b.status) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.addEventListener('change', function () {
        updateBookingStatus(b.id, sel.value);
        render();
      });
      td.appendChild(sel);
      tr.appendChild(td);
      tbody.appendChild(tr);
    });

    var leadsBox = document.getElementById('leads-list');
    leadsBox.innerHTML = '';
    document.getElementById('leads-empty').classList.toggle('hidden', leads.length > 0);
    leads.forEach(function (l) {
      var div = document.createElement('div');
      div.className = 'lead-item';
      var when = new Date(l.createdAt);
      div.innerHTML =
        '<strong>' + l.name + '</strong> · ' + l.phone +
        '<div class="lead-meta">' + when.toLocaleDateString() + ' ' + when.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + ' · via ' + l.source + '</div>' +
        '<p style="margin:6px 0 0;">' + l.message + '</p>';
      leadsBox.appendChild(div);
    });
  }

  document.getElementById('reset-data').addEventListener('click', function () {
    if (confirm('Wipe all bookings and messages and re-seed the sample data? Real patient data would be lost.')) {
      localStorage.removeItem('pv_bookings');
      localStorage.removeItem('pv_leads');
      render();
    }
  });

  render();
})();

/* Shared header/footer. Every page used to have its own copy of the nav
   and the hours drifted out of sync twice, so now it's injected from
   here and there's exactly one place to change the phone number. */

(function () {
  var page = (location.pathname.split('/').pop() || 'index.html');
  if (page === '') page = 'index.html';

  function current(label, href) {
    return page === href ? ' aria-current="page"' : '';
  }

  var header = document.getElementById('site-header');
  if (header) {
    header.innerHTML =
      '<div class="topbar"><div class="wrap">' +
        '<span>' + PARKVIEW.hoursText + '</span>' +
        '<span>Questions? <a href="' + PARKVIEW.phoneHref + '">' + PARKVIEW.phone + '</a></span>' +
      '</div></div>' +
      '<div class="masthead"><div class="wrap">' +
        '<a class="wordmark" href="index.html"><span class="wm-name">Parkview</span><span class="wm-sub">Dental · Austin, TX</span></a>' +
        '<button class="nav-toggle" id="nav-toggle" aria-label="Menu">Menu</button>' +
        '<nav class="mainnav" id="mainnav">' +
          '<a href="services.html"' + current('Services', 'services.html') + '>Services &amp; prices</a>' +
          '<a href="team.html"' + current('Team', 'team.html') + '>Our team</a>' +
          '<a href="contact.html"' + current('Contact', 'contact.html') + '>Contact &amp; FAQ</a>' +
          '<a class="btn btn-solid" href="book.html" style="padding:9px 18px;">Book a visit</a>' +
        '</nav>' +
      '</div></div>';

    document.getElementById('nav-toggle').addEventListener('click', function () {
      document.getElementById('mainnav').classList.toggle('open');
    });
  }

  var footer = document.getElementById('site-footer');
  if (footer) {
    footer.innerHTML =
      '<div class="wrap"><div class="footer-grid">' +
        '<div><h3>Parkview Dental</h3>' +
          '<p>' + PARKVIEW.addressLines[0] + '<br>' + PARKVIEW.addressLines[1] + '<br>' +
          '<a href="' + PARKVIEW.phoneHref + '">' + PARKVIEW.phone + '</a></p>' +
          '<p>Small clinic, honest prices, forty-minute cleanings.</p></div>' +
        '<div><h3>Hours</h3><ul>' +
          '<li>Mon–Fri: 8:00 AM – 6:00 PM</li><li>Saturday: 9:00 AM – 2:00 PM</li><li>Sunday: Closed</li></ul></div>' +
        '<div><h3>Visit</h3><ul>' +
          '<li><a href="book.html">Book an appointment</a></li>' +
          '<li><a href="services.html">Services &amp; prices</a></li>' +
          '<li><a href="team.html">Meet the dentists</a></li>' +
          '<li><a href="contact.html">Directions &amp; FAQ</a></li></ul></div>' +
        '<div><h3>Good to know</h3><ul>' +
          '<li>Parking validated — 5th St garage</li>' +
          '<li>Most insurance billed directly</li>' +
          '<li>Se habla español</li>' +
          '<li><a href="admin.html">Staff login</a></li></ul></div>' +
      '</div>' +
      '<div class="footer-bottom"><span>© ' + new Date().getFullYear() + ' Parkview Dental. All rights reserved.</span>' +
      '<span>Prices on this site are our current cash prices and can change — the quote we give you in writing is the one that counts.</span></div>' +
      '</div>';
  }

  // "Open now" line on the home page infobar
  var openNow = document.getElementById('open-now');
  if (openNow) {
    var now = new Date();
    var today = PARKVIEW.hours[now.getDay()];
    if (!today) {
      openNow.textContent = 'Closed today (Sunday) — leave a message and we\'ll call Monday.';
    } else {
      var mins = now.getHours() * 60 + now.getMinutes();
      var o = today.open.split(':'), c = today.close.split(':');
      var openM = (+o[0]) * 60 + (+o[1]), closeM = (+c[0]) * 60 + (+c[1]);
      if (mins >= openM && mins < closeM) {
        openNow.textContent = 'Open now, until ' + fmtTime(today.close) + ' today.';
      } else if (mins < openM) {
        openNow.textContent = 'Opens today at ' + fmtTime(today.open) + '.';
      } else {
        openNow.textContent = 'Closed for today — booking is open online below.';
      }
    }
  }

  // mark today's row in any hours table
  document.querySelectorAll('.hours-table tr[data-day]').forEach(function (row) {
    if (+row.getAttribute('data-day') === new Date().getDay()) row.classList.add('today');
  });
})();

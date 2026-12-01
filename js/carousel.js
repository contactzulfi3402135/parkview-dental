/* Home page review carousel. One review at a time, all seven of them —
   including the three-star one, which stays because hiding it would be
   exactly the kind of thing the rest of the site promises not to do.

   It turns itself every six seconds, stops the moment someone hovers,
   focuses or touches it, and doesn't auto-play at all for people who
   asked their device for reduced motion. The full grid of reviews is
   still on the contact page for anyone who'd rather read them all. */

(function () {
  var track = document.getElementById('tc-track');
  if (!track || !window.PARKVIEW_REVIEWS) return;

  var reviews = window.PARKVIEW_REVIEWS;
  var dotsBox = document.getElementById('tc-dots');
  var current = 0;
  var timer = null;

  track.innerHTML = reviews.map(function (r) {
    return '<div class="tc-slide">' + window.reviewCardHTML(r) + '</div>';
  }).join('');

  var dots = reviews.map(function (_, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tc-dot';
    b.setAttribute('aria-label', 'Go to review ' + (i + 1));
    b.addEventListener('click', function () { go(i); restart(); });
    dotsBox.appendChild(b);
    return b;
  });

  function go(i) {
    current = (i + reviews.length) % reviews.length;
    track.style.transform = 'translateX(-' + current * 100 + '%)';
    dots.forEach(function (d, j) {
      d.setAttribute('aria-current', j === current ? 'true' : 'false');
    });
  }

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }
  function restart() {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer = setInterval(function () { go(current + 1); }, 6000);
  }

  document.getElementById('tc-prev').addEventListener('click', function () { go(current - 1); restart(); });
  document.getElementById('tc-next').addEventListener('click', function () { go(current + 1); restart(); });

  var box = document.getElementById('home-carousel');
  box.addEventListener('mouseenter', stop);
  box.addEventListener('mouseleave', restart);
  box.addEventListener('focusin', stop);
  box.addEventListener('focusout', restart);

  go(0);
  restart();
})();

/* Home page reviews: one at a time, set large — all seven of them,
   including the three-star one, which stays because hiding it would be
   exactly the kind of thing the rest of the site promises not to do.

   It turns itself every seven seconds, stops the moment someone
   hovers, focuses or touches it, and doesn't auto-play at all for
   people who asked their device for reduced motion. The full grid of
   reviews is on the contact page for anyone who'd rather read them. */

(function () {
  var box = document.getElementById('home-quote');
  if (!box || !window.PARKVIEW_REVIEWS) return;

  var reviews = window.PARKVIEW_REVIEWS;
  var starsEl = document.getElementById('quote-stars');
  var textEl = document.getElementById('quote-text');
  var metaEl = document.getElementById('quote-meta');
  var countEl = document.getElementById('quote-count');
  var current = 0;
  var timer = null;
  var swapping = false;

  function stars(n) {
    var out = '';
    for (var i = 0; i < 5; i++) out += i < n ? '★' : '☆';
    return out;
  }

  function render(i) {
    var r = reviews[i];
    starsEl.textContent = stars(r.stars);
    starsEl.setAttribute('aria-label', r.stars + ' out of 5 stars');
    textEl.textContent = '“' + r.text + '”';
    metaEl.innerHTML = '<strong>' + r.name + '</strong> · ' + r.when + ' · Google review';
    countEl.textContent = (i + 1) + ' of ' + reviews.length;
  }

  function go(i) {
    var next = (i + reviews.length) % reviews.length;
    if (next === current || swapping) return;
    swapping = true;
    textEl.classList.add('fading');
    setTimeout(function () {
      current = next;
      render(current);
      textEl.classList.remove('fading');
      swapping = false;
    }, 300);
  }

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }
  function restart() {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer = setInterval(function () { go(current + 1); }, 7000);
  }

  document.getElementById('quote-prev').addEventListener('click', function () { go(current - 1); restart(); });
  document.getElementById('quote-next').addEventListener('click', function () { go(current + 1); restart(); });
  box.addEventListener('mouseenter', stop);
  box.addEventListener('mouseleave', restart);
  box.addEventListener('focusin', stop);
  box.addEventListener('focusout', restart);

  render(0);
  restart();
})();

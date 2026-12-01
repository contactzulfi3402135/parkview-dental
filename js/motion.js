/* Motion for the marketing pages. Deliberately small — see motion.css
   for the choreography notes. Two jobs:

   1. The hero headline rises once, line by line, on load.
   2. Each price list settles in row by row the first time it scrolls
      into view (the CSS in motion.css does the actual animating).

   No smooth scrolling, no section reveals. If the visitor asked for
   reduced motion, this file does nothing at all and the page is
   simply the page. */

(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* ---------- hero headline ---------- */

  function splitToLines(el) {
    var text = el.textContent.trim().replace(/\s+/g, ' ');
    el.setAttribute('aria-label', text);

    var words = text.split(' ').map(function (word) {
      var s = document.createElement('span');
      s.className = 'w-word';
      s.textContent = word;
      return s;
    });
    el.innerHTML = '';
    words.forEach(function (s) {
      el.appendChild(s);
      el.appendChild(document.createTextNode(' '));
    });

    var lines = [], line = [], top = null;
    words.forEach(function (s) {
      if (top === null || Math.abs(s.offsetTop - top) <= 2) {
        line.push(s.textContent);
      } else {
        lines.push(line);
        line = [s.textContent];
      }
      top = s.offsetTop;
    });
    if (line.length) lines.push(line);

    el.innerHTML = '';
    return lines.map(function (lineWords, i) {
      var mask = document.createElement('span');
      mask.className = 'w-mask';
      mask.setAttribute('aria-hidden', 'true');
      var inner = document.createElement('span');
      inner.className = 'w-inner';
      inner.textContent = lineWords.join(' ');
      inner.style.transform = 'translateY(112%)';
      inner.style.transitionDelay = (i * 70) + 'ms';
      mask.appendChild(inner);
      el.appendChild(mask);
      return inner;
    });
  }

  var heroH1 = document.querySelector('.hero h1');
  if (heroH1) {
    var splitDone = false;
    var runSplit = function () {
      if (splitDone) return;
      splitDone = true;
      var inners = splitToLines(heroH1);
      // two frames so the starting transform is painted before the rise;
      // the timer is a backstop so the headline can never be stranded
      // hidden if frames are throttled
      var reveal = function () {
        inners.forEach(function (inner) { inner.classList.add('risen'); });
      };
      requestAnimationFrame(function () { requestAnimationFrame(reveal); });
      setTimeout(reveal, 150);
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(runSplit);
      setTimeout(runSplit, 900); // never gate the headline on the font CDN
    } else {
      runSplit();
    }
  }

  /* ---------- the ledger settling in ---------- */

  var lists = document.querySelectorAll('.ledger-list');
  if (lists.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('inview');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    lists.forEach(function (list) { io.observe(list); });
  } else {
    lists.forEach(function (list) { list.classList.add('inview'); });
  }
})();

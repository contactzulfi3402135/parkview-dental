/* The before/after slider in the whitening chapter. The control is a
   real range input laid over the whole picture, so it works with a
   mouse drag, a touch, or the arrow keys — and screen readers get a
   proper slider with a label. All this file does is move the clip. */

(function () {
  var box = document.getElementById('ba-slider');
  if (!box) return;
  var input = box.querySelector('input[type="range"]');

  function setPos(v) {
    box.style.setProperty('--pos', v + '%');
    input.setAttribute('aria-valuetext', v + '% after');
  }
  input.addEventListener('input', function () { setPos(+input.value); });
  setPos(+input.value || 50);
})();

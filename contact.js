/* Contact page: cursor-following image trail + Bogotá clock */
(function () {
  var zones = [
    { img: 'img/c01.webp', caption: '[ YEAR OF THE GOAT ]' },
    { img: 'img/c02.webp', caption: '[ COFFEE STAMP ]' },
    { img: 'img/c03.webp', caption: '[ THE ELEVATOR ]' },
    { img: 'img/c04.webp', caption: '[ CAVER ROAD ]' },
    { img: 'img/c05.webp', caption: '[ STRAND BY ME ]' },
    { img: 'img/c06.webp', caption: '[ URBAN MOVEMENT ]' },
    { img: 'img/c07.webp', caption: '[ BRETAÑA EFFECT ]' },
    { img: 'img/c08.webp', caption: '[ YEAR OF THE GOAT ]' },
    { img: 'img/c09.webp', caption: '[ SOFT SIGNALS ]' },
    { img: 'img/c10.webp', caption: '[ COFFEE STAMP ]' },
    { img: 'img/c11.webp', caption: '[ NEW WORLDS ]' },
    { img: 'img/c12.webp', caption: '[ THE ELEVATOR ]' }
  ];
  var stage = document.getElementById('stage');
  var hLine = document.getElementById('hLine');
  var vLine = document.getElementById('vLine');
  var imgWrap = document.getElementById('imgWrap');
  var imgEl = document.getElementById('trailImg');
  var capEl = document.getElementById('trailCaption');
  var clock = document.getElementById('clock');

  function tickClock() {
    if (!clock) return;
    clock.textContent = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Bogota' });
  }
  tickClock();
  setInterval(tickClock, 30000);

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = window.matchMedia && window.matchMedia('(hover: none)').matches;
  if (reduced) { if (stage) stage.style.display = 'none'; return; }

  zones.forEach(function (z) { var im = new Image(); im.src = z.img; });

  var cur = -1, travel = 0, entered = false, lastX = 0, lastY = 0, lastT = 0, fadeTimer = null;

  function setImg(i) {
    if (i === cur) return;
    cur = i;
    var z = zones[i] || zones[0];
    imgEl.setAttribute('src', z.img);
    capEl.textContent = z.caption;
  }
  function showStage() {
    if (fadeTimer) { clearTimeout(fadeTimer); fadeTimer = null; }
    stage.style.opacity = '1';
  }
  function hideStage() {
    if (fadeTimer) clearTimeout(fadeTimer);
    fadeTimer = setTimeout(function () { stage.style.opacity = '0'; }, 500);
  }

  setImg(0);

  function move(x, y) {
    var now = performance.now();
    if (!entered) { entered = true; lastX = x; lastY = y; lastT = now; }
    var dx = x - lastX, dy = y - lastY;
    var dist = Math.hypot(dx, dy);
    var dt = Math.max(1, now - lastT);
    var vel = dist / dt;
    lastX = x; lastY = y; lastT = now;
    var threshold = Math.max(40, 250 - vel * 400);
    travel += dist;
    if (travel > threshold) { travel = 0; setImg((cur + 1) % zones.length); }
    imgWrap.style.transform = 'translate(' + (x - imgWrap.offsetWidth / 2) + 'px, ' + (y - imgWrap.offsetHeight / 2) + 'px)';
    hLine.style.transform = 'translateY(' + y + 'px)';
    vLine.style.transform = 'translateX(' + x + 'px)';
    showStage();
  }
  if (!touch) document.addEventListener('mousemove', function (e) { move(e.clientX, e.clientY); });

  /* touch: press and hold shows the image + crosshair, drag to move/cycle, release fades out */
  var holdT = null, held = false;
  function tp(e) { var t = e.touches[0]; return t ? [t.clientX, t.clientY] : null; }
  document.addEventListener('touchstart', function (e) {
    if (e.target.closest && e.target.closest('a,button')) return;
    var p = tp(e); if (!p) return;
    held = false; entered = false; clearTimeout(holdT);
    holdT = setTimeout(function () { held = true; move(p[0], p[1]); if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) {} }, 220);
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    var p = tp(e); if (!p) return;
    if (held) move(p[0], p[1]);
  }, { passive: true });
  function end() { clearTimeout(holdT); if (held) { held = false; hideStage(); } }
  document.addEventListener('touchend', end, { passive: true });
  document.addEventListener('touchcancel', end, { passive: true });
  document.addEventListener('contextmenu', function (e) { if (touch) e.preventDefault(); });
  document.addEventListener('mouseleave', function (e) {
    if (e.relatedTarget === null) hideStage();
  });
  window.addEventListener('blur', hideStage);
})();

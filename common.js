/* Shared behaviour: grain toggle (press G), footer bars, "go home replays loader" flag */
(function () {
  var grain = document.getElementById('grain');
  function setGrain(on) {
    if (grain) grain.style.display = on ? 'block' : 'none';
    try { localStorage.setItem('grainOn', on ? '1' : '0'); } catch (e) {}
  }
  var on = true;
  try { on = localStorage.getItem('grainOn') !== '0'; } catch (e) {}
  setGrain(on);
  window.addEventListener('keydown', function (e) {
    if (e.key === 'g' || e.key === 'G') setGrain(!grain || grain.style.display === 'none');
  });

  // Links with data-home replay the intro loader on the Home page
  document.querySelectorAll('[data-home]').forEach(function (a) {
    a.addEventListener('click', function () {
      try { sessionStorage.setItem('replayLoader', '1'); } catch (e) {}
    });
  });

  // Footer yellow bars crossing animation
  var box = document.getElementById('footBarsBox');
  var grp = document.getElementById('footBarsGrp');
  function measureBars() {
    if (!box || !grp) return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var bw = box.clientWidth, gw = grp.scrollWidth;
    if (reduced) { grp.style.transform = 'translateX(' + ((bw - gw) / 2) + 'px)'; }
    else { grp.style.setProperty('--enter', (-gw) + 'px'); grp.style.setProperty('--exit', bw + 'px'); }
  }
  measureBars();
  window.addEventListener('resize', measureBars);
  window.addEventListener('load', measureBars);
})();

/* media protection (deterrents): no context menu / drag / PiP / download UI on images and videos */
(function () {
  function hardenVideo(v) { v.setAttribute('controlsList', 'nodownload noremoteplayback'); v.setAttribute('disablePictureInPicture', ''); v.setAttribute('disableRemotePlayback', ''); v.draggable = false; }
  function sweep(root) { (root.querySelectorAll ? root.querySelectorAll('video') : []).forEach(hardenVideo); if (root.tagName === 'VIDEO') hardenVideo(root); }
  sweep(document);
  new MutationObserver(function (m) { m.forEach(function (r) { r.addedNodes.forEach(function (n) { if (n.nodeType === 1) sweep(n); }); }); }).observe(document.documentElement, { childList: true, subtree: true });
  function overMedia(e) { var els = document.elementsFromPoint ? document.elementsFromPoint(e.clientX, e.clientY) : [e.target]; return els.some(function (el) { return /^(IMG|VIDEO|CANVAS)$/.test(el.tagName) || (el.classList && (el.classList.contains('proj-img') || el.classList.contains('vc-img') || el.classList.contains('pg'))); }); }
  document.addEventListener('contextmenu', function (e) { if (overMedia(e)) e.preventDefault(); });
  document.addEventListener('dragstart', function (e) { var t = e.target; if (t && /^(IMG|VIDEO)$/.test(t.tagName)) e.preventDefault(); });
})();
/* filter tabs are placeholders for now */
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.ft');if(t)e.preventDefault();});

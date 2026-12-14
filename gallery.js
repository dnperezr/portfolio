
/* ---------- project gallery lightbox (blurred backdrop, film + stills) ---------- */
(function () {
  var F = "'Hero O','PP Neue Montreal','Helvetica Neue',Helvetica,Arial,sans-serif", RED = '#FF2600', M = 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace', EASE = 'cubic-bezier(.16,1,.3,1)';
  var css = ''
  + '.pg{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;visibility:hidden;transition:opacity .5s ' + EASE + ',visibility 0s .5s;color:#fff;font-family:' + F + ';-webkit-font-smoothing:antialiased;padding:clamp(16px,3vh,32px) 0 clamp(12px,2.2vh,24px);box-sizing:border-box}'
  + '.pg.on{opacity:1;visibility:visible;transition:opacity .5s ' + EASE + '}'
  + '.pg.bgon{opacity:1;visibility:visible;transition:none}'
  + '.pg-bg{position:absolute;inset:0;background:#000;cursor:zoom-out}'
  + '.pg-gl{position:absolute;inset:-12%;background-size:cover;background-position:center;filter:blur(70px) saturate(1.5);opacity:0;transition:opacity 1s ease;pointer-events:none;transform:scale(1.1)}.pg-gl.on{opacity:0}.pg-gl{display:none}'
  + '.pg-hd{position:relative;width:min(92vw,max(1280px,66vw));display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin-bottom:clamp(10px,1.8vh,18px);padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,.16)}.pg-hd>div:first-child{display:flex;align-items:baseline;gap:16px;min-width:0}'
  + '.pg-hd>*{opacity:0;transform:translateY(14px);transition:all .9s ' + EASE + '}.pg.on .pg-hd>*{opacity:1;transform:none}.pg.on .pg-hd>*:nth-child(2){transition-delay:.12s}'
  + '.pg-br{display:block;font-weight:700;font-size:12px;letter-spacing:.34em;text-transform:uppercase;color:' + RED + '}'
  + '.pg-tt{display:block;font-family:\'Hero O\',\'PP Neue Montreal\',\'Helvetica Neue\',Helvetica,Arial,sans-serif;font-weight:400;text-transform:uppercase;font-size:clamp(22px,2.3vw,34px);line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:.01em}'
  + '.pg-rt{display:flex;align-items:center;gap:26px;font-family:' + M + ';font-size:11px;letter-spacing:.12em;text-transform:uppercase}.pg-c{opacity:.6;font-variant-numeric:tabular-nums}'
  + '.pg-x{display:grid;place-items:center;background:none;border:0;border-radius:0;padding:0;margin:0;color:rgba(255,255,255,.7);font:inherit;letter-spacing:inherit;text-transform:inherit;cursor:pointer;outline:none;transition:color .2s}.pg-x:hover{color:' + RED + '}.pg-x:focus-visible{outline:1px solid ' + RED + ';outline-offset:6px}.pg-x kbd{font:inherit;border:1px solid rgba(255,255,255,.32);padding:2px 6px;margin-right:9px;color:#fff;transition:border-color .2s}.pg-x:hover kbd{border-color:' + RED + '}'
  + '.pg-st{position:relative;width:100vw;height:min(72vh,max(860px,38vw));flex:0 0 auto;opacity:0;transform:translateY(30px) scale(.97);transition:all 1s .05s ' + EASE + '}.pg.on .pg-st{opacity:1;transform:none}'
  + '.pg-tr{position:absolute;inset:0;display:flex;align-items:center;gap:clamp(12px,2vw,28px);overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;scroll-behavior:smooth;overscroll-behavior:contain;cursor:grab}.pg-tr::-webkit-scrollbar{display:none}.pg-tr.dr{scroll-snap-type:none;scroll-behavior:auto;cursor:grabbing}'
  + '.pg-sl{flex:0 0 auto;height:100%;aspect-ratio:var(--ar,4/5);max-width:90vw;scroll-snap-align:center;position:relative;border-radius:0;overflow:hidden;background:#000;opacity:.32;transform:scale(.96);transition:opacity .6s ' + EASE + ',transform .8s ' + EASE + '}.pg-sl.on{opacity:1;transform:none}'
  + '.pg-sl img,.pg-sl video{width:100%;height:100%;object-fit:cover;display:block;user-select:none;-webkit-user-drag:none;pointer-events:none}.pg-sl video{pointer-events:auto;cursor:pointer;object-fit:contain;background:#000}'
  + '.pg-big{position:absolute;left:50%;top:50%;width:auto;height:auto;display:block;padding:0;border:0;background:none;color:#fff;filter:drop-shadow(0 0 14px rgba(0,0,0,.55));line-height:0;font-family:' + M + ';font-size:11px;letter-spacing:.18em;text-transform:uppercase;opacity:0;transform:translate(-50%,-44%);transition:all .45s ' + EASE + ';pointer-events:none}.pg-sl.pa .pg-big{opacity:1;transform:translate(-50%,-50%)}'
  + '.pg-vc{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;gap:26px;padding:13px 22px;background:#000;font-family:' + M + ';font-size:11px;letter-spacing:.12em;text-transform:uppercase;opacity:0;transition:opacity .35s}.pg-sl:hover .pg-vc,.pg-sl.pa .pg-vc{opacity:1}'
  + '.pg .pg-sl.pfs{position:fixed;left:0;top:0;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;aspect-ratio:auto;transform:none!important;opacity:1!important;z-index:40;border-radius:0;scroll-snap-align:none}.pg-sl.pfs video{object-fit:contain}.pg-sl.pfs .pg-vc{opacity:1;padding-bottom:calc(13px + env(safe-area-inset-bottom,0px))}'
  + '.pg-vc button{background:none;border:0;color:#fff;cursor:pointer;padding:0;font:inherit;letter-spacing:inherit;text-transform:inherit;opacity:.85;min-width:0;transition:color .2s}.pg-vc button:hover{opacity:1;color:' + RED + '}'
  + '.pg-tm{font-variant-numeric:tabular-nums;min-width:92px;opacity:.7}'
  + '.pg-pr{flex:1;height:18px;display:flex;align-items:center;cursor:pointer}.pg-pr b{position:relative;display:block;width:100%;height:1px;background:rgba(255,255,255,.3)}.pg-pr i{position:absolute;left:0;top:-0.5px;bottom:-0.5px;width:0;background:' + RED + '}'
  + '.pg-ar{position:absolute;top:50%;width:auto;height:auto;margin:0;padding:18px 4px;border:0;border-radius:0;background:none;color:rgba(255,255,255,.65);font-family:' + M + ';font-size:11px;letter-spacing:.2em;text-transform:uppercase;writing-mode:vertical-rl;cursor:pointer;z-index:3;transition:color .25s,opacity .3s}.pg-ar:hover{color:' + RED + '}.pg-ar[disabled]{opacity:0;pointer-events:none}.pg-pv{left:1.5vw;transform:translateY(-50%) rotate(180deg)}.pg-nx{right:1.5vw;transform:translateY(-50%)}'
  + '.pg-ft{position:relative;width:min(92vw,max(1280px,66vw));margin-top:clamp(12px,2vh,20px);display:flex;flex-direction:column;gap:6px;opacity:0;transform:translateY(16px);transition:all .9s .2s ' + EASE + '}.pg.on .pg-ft{opacity:1;transform:none}.pg-cap{display:grid;grid-template-columns:1fr auto 1fr;align-items:baseline;font-family:' + M + ';font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.5)}.pg-cap b{font-weight:400;color:#fff}.pg-cap span:last-child{text-align:right}'
  + '.pg-sg{display:flex;gap:6px}.pg-sgb{flex:1;height:22px;background:none;border:0;padding:0;position:relative;cursor:pointer}'
  + '.pg-sgb:before{content:"";position:absolute;left:0;right:0;top:11px;height:1px;background:rgba(255,255,255,.22);transition:background .3s,height .3s,top .3s}'
  + '.pg-sgb.pas:before{background:rgba(255,255,255,.5)}.pg-sgb.on:before{background:' + RED + ';height:2px;top:10px}.pg-sgb:hover:before{background:#fff}'
  + '.pg-pvw{position:absolute;bottom:28px;left:50%;width:136px;aspect-ratio:16/10;border-radius:0;background:#111 center/cover no-repeat;box-shadow:0 0 0 1px rgba(255,255,255,.35);opacity:0;transform:translate(-50%,6px);transition:all .3s ' + EASE + ';pointer-events:none;z-index:5}'
  + '.pg-sgb:hover .pg-pvw{opacity:1;transform:translate(-50%,0)}.pg-sgb:first-child .pg-pvw{left:0;transform:translate(0,6px)}.pg-sgb:first-child:hover .pg-pvw{transform:none}.pg-sgb:last-child .pg-pvw{left:auto;right:0;transform:translate(0,6px)}.pg-sgb:last-child:hover .pg-pvw{transform:none}'
  + '.pg-ixb:hover{transform:none}'
  + '.pg-ix{position:absolute;inset:0;overflow-x:auto;overflow-y:hidden;opacity:0;pointer-events:none;transition:opacity .35s;z-index:4;scrollbar-width:none;cursor:grab;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}.pg-ix::-webkit-scrollbar{display:none}.pg-ix.dg{cursor:grabbing}.pg-ix.dg .pg-ic{pointer-events:none}'
  + '.pg-ixi{position:relative;height:100%}'
  + '.pg.ix .pg-ix{opacity:1;pointer-events:auto}'
  + '.pg-ic{position:absolute;display:block;margin:0;padding:0;border:0;border-radius:10px;overflow:hidden;background:#111 center/cover no-repeat;cursor:pointer;opacity:0;transform:translateY(22px);transition:opacity .7s ' + EASE + ',transform .9s ' + EASE + ';transition-delay:calc(var(--i) * 45ms);outline:1px solid transparent;outline-offset:-1px;-webkit-tap-highlight-color:transparent}'
  + '.pg.ix.gr .pg-ic{opacity:1;transform:none}.pg.ix.gr.rv .pg-ic{transition:opacity .35s,transform .9s ' + EASE + ',outline-color .25s;transition-delay:0s}'
  + '.pg.ix.gr.rv .pg-ixi:hover .pg-ic:not(:hover){opacity:.42}.pg-ic:hover,.pg-ic:focus-visible{outline-color:' + RED + '}'
  + '.pg-ic span{color:#fff;position:absolute;left:10px;bottom:10px;padding:3px 7px;border-radius:4px;background:rgba(0,0,0,.72);font-family:' + M + ';font-size:10px;letter-spacing:.14em;text-transform:uppercase;opacity:0;transition:opacity .3s}.pg-ic:hover span,.pg-ic.fl span{opacity:1}'
  + '.pg-pl{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);line-height:0;color:#fff;filter:drop-shadow(0 0 14px rgba(0,0,0,.55));pointer-events:none}'
  + '.pg-ixp{display:none;position:relative;height:22px}.pg-ixp:before{content:"";position:absolute;left:0;right:0;top:11px;height:1px;background:rgba(255,255,255,.22)}.pg-ixp i{position:absolute;top:10px;height:2px;left:0;width:0;background:' + RED + '}'
  + '.pg.ix .pg-ixp{display:block}.pg.ix .pg-sg{display:none}.pg.gm.ix .pg-c,.pg.gm.ix .pg-ixb{visibility:hidden}'
  + '.pg-tr{transition:opacity .4s,transform .5s ' + EASE + '}.pg.ix .pg-tr{opacity:0;transform:scale(.96);pointer-events:none}.pg.ix .pg-ar{opacity:0;pointer-events:none}'
  + '.pg-hint{font-size:10px;letter-spacing:.14em;text-transform:uppercase;opacity:.5;text-align:center;white-space:nowrap;transition:opacity 1s}.pg-hint.off{opacity:0}'
  + '.pg.solo .pg-sg,.pg.solo .pg-ar,.pg.solo .pg-c,.pg.solo .pg-hint,.pg.solo .pg-ixb{display:none}.pg.solo .pg-st{height:min(74vh,880px)}'
  + '.pg.dip .pg-tr{justify-content:center;overflow-x:hidden;cursor:default}.pg.dip .pg-sl{opacity:.72;transform:none}.pg.dip .pg-sl.on{opacity:1}.pg.dip .pg-ar,.pg.dip .pg-sg,.pg.dip .pg-c,.pg.dip .pg-ixb,.pg.dip .pg-hint{display:none}'
  + '.pg-br::before{content:"[";margin-right:.4em}.pg-br::after{content:"]";margin-left:.05em}.pg-c::before{content:"[";margin-right:.4em}.pg-c::after{content:"]";margin-left:.4em}.pg-cap b::before{content:"[";margin-right:.3em;opacity:.6}.pg-cap b::after{content:"]";margin-left:.3em;opacity:.6}'
  + '@media(hover:none){.pg-x{min-width:44px;min-height:44px}.pg-rt{gap:6px}}@media(max-width:700px){.pg.gm .pg-st{height:calc(100vh - 176px);height:calc(100dvh - 176px)}.pg-ix{overflow-x:hidden;overflow-y:auto;cursor:default}.pg-ixp{display:none!important}.pg-ic{border-radius:8px}.pg.dip .pg-tr{overflow-x:auto;justify-content:flex-start}.pg-st{height:62vh}.pg-tt{font-size:20px}.pg-hd>div:first-child{flex-direction:column;gap:4px}.pg-ar,.pg-hint{display:none}.pg-cap{grid-template-columns:1fr auto}.pg-sl{max-width:86vw}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var IC = {
    play: 'Play', pause: 'Pause', vol: 'Mute', mute: 'Unmute', fs: 'Fullscreen',
    bp: '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=".6" stroke-linejoin="miter"><path d="M7 4v16l13-8z"/></svg>',
    grid: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><rect x="3.5" y="3.5" width="7" height="7"/><rect x="13.5" y="3.5" width="7" height="7"/><rect x="3.5" y="13.5" width="7" height="7"/><rect x="13.5" y="13.5" width="7" height="7"/></svg>', x: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M4 4l16 16M20 4L4 20"/></svg>', l: 'Prev', r: 'Next'
  };

  var gridEl, graf = null, gtar = 0, hintT, bgPaused = [], root, track, thumbs, cnt, glows, gi = 0, idx = 0, items = [], slides = [], prevFocus, onKey, ticking, wheelT = 0;

  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function tm(s) { s = Math.max(0, s | 0); return Math.floor(s / 60) + ':' + p2(s % 60); }
  function vid() { return track && slides[idx] && slides[idx].querySelector('video'); }

  function setAr(sl, w, h) { sl._ar = w / h; sl.style.setProperty('--ar', w + ' / ' + h); }
  /* modular grid: two rows, every tile keeps its own aspect ratio; portraits and the film span both rows */
  function gar(i) { return (slides[i] && slides[i]._ar) || 16 / 9; }
  function layoutGrid() {
    if (!root || !gridEl) return;
    var ix = gridEl, inner = ix.firstChild, tiles = inner.children, n = tiles.length;
    var vw = window.innerWidth, vh = window.innerHeight, mob = vw < 700;
    var gap = mob ? 12 : Math.round(Math.max(10, Math.min(18, vw * 0.011)));
    var padX = mob ? 16 : Math.max(16, (vw - Math.min(vw * 0.92, Math.max(1280, vw * 0.66))) / 2);
    function put(i, x, y, w, h) { var t = tiles[i].style; t.left = Math.round(x) + 'px'; t.top = Math.round(y) + 'px'; t.width = Math.round(w) + 'px'; t.height = Math.round(h) + 'px'; }
    var i, a, w;
    if (mob) {
      var cw = vw - padX * 2, y = 2;
      for (i = 0; i < n; i++) { a = gar(i); w = Math.min(cw, vh * 0.74 * a); put(i, padX, y, w, w / a); y += w / a + gap; }
      inner.style.width = '100%'; inner.style.height = Math.round(y + 4) + 'px';
    } else {
      var H = Math.floor((ix.clientHeight - gap) / 2), H2 = H * 2 + gap, rx = [0, 0], x, r, j, done = [];
      for (i = 0; i < n; i++) {
        if (done[i]) continue;
        a = gar(i);
        if ((items[i].film || a < 0.85) && padX + Math.max(rx[0], rx[1]) + H2 * a + gap + 140 < vw) {
          /* before a two-row tile, pull upcoming single-row tiles forward into the shorter row so the columns line up */
          for (var pass = 0; pass < 3; pass++) {
            var lo = rx[0] <= rx[1] ? 0 : 1, d = rx[1 - lo] - rx[lo], pick = -1;
            if (d < H * 0.3) break;
            for (j = i + 1; j < Math.min(n, i + 5); j++) {
              if (done[j] || items[j].film || gar(j) < 0.85) continue;
              if (Math.abs(d - (H * gar(j) + gap)) < d) { pick = j; break; }
            }
            if (pick < 0) break;
            put(pick, padX + rx[lo], lo * (H + gap), H * gar(pick), H); rx[lo] += H * gar(pick) + gap; done[pick] = 1;
          }
          x = Math.max(rx[0], rx[1]); w = H2 * a; put(i, padX + x, 0, w, H2); rx[0] = rx[1] = x + w + gap;
        } else { r = rx[0] <= rx[1] ? 0 : 1; w = H * a; put(i, padX + rx[r], r * (H + gap), w, H); rx[r] += w + gap; }
      }
      inner.style.width = Math.round(padX * 2 + Math.max(rx[0], rx[1]) - gap) + 'px'; inner.style.height = '100%';
    }
    gprog();
    if (!root.classList.contains('gr') && slides.every(function (s) { return s._ld; })) root.classList.add('gr');
  }
  function gprog() {
    if (!root || !gridEl) return;
    var bar = root.querySelector('.pg-ixp i'); if (!bar) return;
    var sw = gridEl.scrollWidth || 1, cw = gridEl.clientWidth;
    bar.style.width = Math.min(100, cw / sw * 100) + '%'; bar.style.left = (gridEl.scrollLeft / sw * 100) + '%';
  }
  function gstep() {
    if (!gridEl) { graf = null; return; }
    var cur = gridEl.scrollLeft, d = gtar - cur;
    if (Math.abs(d) < 0.8) { gridEl.scrollLeft = gtar; graf = null; return; }
    gridEl.scrollLeft = cur + (d > 0 ? Math.max(1, d * 0.16) : Math.min(-1, d * 0.16));
    graf = requestAnimationFrame(gstep);
  }
  function gscroll(d) {
    if (!gridEl) return;
    var max = gridEl.scrollWidth - gridEl.clientWidth;
    if (!graf) gtar = gridEl.scrollLeft;
    gtar = Math.max(0, Math.min(max, gtar + d));
    if (!graf) graf = requestAnimationFrame(gstep);
  }
  function gto(k) {
    if (!gridEl || !gridEl.firstChild.children[k]) return;
    var t = gridEl.firstChild.children[k], max = gridEl.scrollWidth - gridEl.clientWidth;
    if (graf) { cancelAnimationFrame(graf); graf = null; }
    if (window.innerWidth < 700) { gridEl.scrollTop = Math.max(0, t.offsetTop - 8); return; }
    gridEl.scrollLeft = Math.max(0, Math.min(max, t.offsetLeft - (gridEl.clientWidth - t.offsetWidth) / 2));
  }
  function ingrid() { return !!(root && root.classList.contains('ix')); }

  function center() {
    if (gridEl) layoutGrid();
    if (!track || !slides.length) return;
    if (root.classList.contains('dip') && window.innerWidth > 700) { track.style.paddingLeft = track.style.paddingRight = '0px'; var sh0 = track.clientHeight, mw0 = window.innerWidth * 0.42; slides.forEach(function (s) { if (s._ar) s.style.height = Math.min(sh0, mw0 / s._ar) + 'px'; }); return; }
    var w = track.clientWidth, sh = track.clientHeight, mw = window.innerWidth * 0.9;
    slides.forEach(function (s) { if (s._ar) s.style.height = Math.min(sh, mw / s._ar) + 'px'; });
    track.style.paddingLeft = Math.max(0, (w - slides[0].offsetWidth) / 2) + 'px';
    track.style.paddingRight = Math.max(0, (w - slides[slides.length - 1].offsetWidth) / 2) + 'px';
  }
  function target(i) { var s = slides[i]; return s.offsetLeft - (track.clientWidth - s.offsetWidth) / 2; }

  function go(i, instant) {
    i = Math.max(0, Math.min(items.length - 1, i)); idx = i;
    if (root.classList.contains('dip') && window.innerWidth > 700) { mark(); return; }
    track.style.scrollBehavior = instant ? 'auto' : '';
    track.scrollTo({ left: target(i), behavior: instant ? 'auto' : 'smooth' });
    mark();
  }
  function glow(src) {
    var a = glows[gi ^ 1], b = glows[gi]; gi ^= 1;
    a.style.backgroundImage = 'url(' + src + ')'; a.classList.add('on'); b.classList.remove('on');
  }
  function mark() {
    cnt.textContent = p2(idx + 1) + ' / ' + p2(items.length);
    var c1 = root.querySelector('.pg-c1'), c2 = root.querySelector('.pg-c2');
    var gm = ingrid(), hn = root.querySelector('.pg-hint');
    if (c1) { c1.innerHTML = gm ? '<b>Index</b> — ' + p2(items.length) + ' items' : '<b>Fig. ' + p2(idx + 1) + '</b> — ' + (items[idx].film ? 'Film' : 'Still'); c2.textContent = ''; }
    if (hn) hn.textContent = gm ? '// drag or scroll · click to open · esc close' : '// ← → navigate · space play · esc close';
    slides.forEach(function (s, k) { s.classList.toggle('on', k === idx); });
    for (var k = 0; k < thumbs.children.length; k++) { thumbs.children[k].classList.toggle('on', k === idx); thumbs.children[k].classList.toggle('pas', k < idx); }
    root.querySelector('.pg-pv').disabled = idx === 0;
    root.querySelector('.pg-nx').disabled = idx === items.length - 1;
    slides.forEach(function (s, k) { var v = s.querySelector('video'); if (v && k !== idx && !v.paused) v.pause(); });
    glow(items[idx].poster || items[idx].src);
  }

  /* fullscreen: native where the browser allows it (also the WebKit prefix); iPhone plays the video in its own player;
     anywhere else (embedded frames, old browsers) the slide fills the screen by itself. When it ends, the layout is measured again. */
  var pfs = null, relT = 0, relLock = 0, ro = null;
  function nativeFs() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function isFs(sl) { return nativeFs() === sl || pfs === sl; }
  function fsLabel() { slides.forEach(function (s) { if (s._fsb) s._fsb.textContent = isFs(s) ? 'Exit' : IC.fs; }); }
  function pseudoFs(sl, on) {
    pfs = on ? sl : null;
    sl.classList.toggle('pfs', on); if (root) root.classList.toggle('pfs', on);
    fsLabel(); if (!on) relayout();
  }
  function enterFs(sl, v) {
    var req = sl.requestFullscreen || sl.webkitRequestFullscreen;
    if (req && document.fullscreenEnabled !== false && document.webkitFullscreenEnabled !== false) {
      try { var r = req.call(sl); if (r && r.catch) r.catch(function () { pseudoFs(sl, true); }); return; } catch (e) {}
    } else if (!req && v && v.webkitEnterFullscreen) { try { v.webkitEnterFullscreen(); return; } catch (e) {} }
    pseudoFs(sl, true);
  }
  function exitFs(sl) {
    if (pfs === sl) { pseudoFs(sl, false); return; }
    var ex = document.exitFullscreen || document.webkitExitFullscreen;
    if (ex && nativeFs()) { try { var r = ex.call(document); if (r && r.catch) r.catch(function () {}); } catch (e) {} }
  }
  /* put the track back on the current slide after any size change */
  function anchor() {
    if (!track || !slides[idx] || (root.classList.contains('dip') && window.innerWidth > 700)) return;
    track.style.scrollBehavior = 'auto'; track.scrollLeft = target(idx);
  }
  function relayout() {
    if (!root || !track || nativeFs() || pfs) return;
    relLock = Date.now() + 900; /* the scroll that follows a re-measure must not change the current slide */
    center(); anchor();
  }
  function onResize() { relayout(); clearTimeout(relT); relT = setTimeout(relayout, 280); }
  function onFsChange() { fsLabel(); if (!nativeFs()) { onResize(); setTimeout(relayout, 700); } }

  function filmUI(sl, v) {
    sl.insertAdjacentHTML('beforeend', '<div class="pg-big">' + IC.bp + '</div>'
      + '<div class="pg-vc"><button type="button" class="pg-pp" aria-label="Play / pause">' + IC.pause + '</button><span class="pg-tm">0:00 / 0:00</span>'
      + '<div class="pg-pr"><b><i></i></b></div><button type="button" class="pg-mu" aria-label="Mute">' + IC.vol + '</button><button type="button" class="pg-fs" aria-label="Fullscreen">' + IC.fs + '</button></div>');
    var pp = sl.querySelector('.pg-pp'), mu = sl.querySelector('.pg-mu'), bar = sl.querySelector('.pg-pr i'), tt = sl.querySelector('.pg-tm');
    function sync() { var p = v.paused; sl.classList.toggle('pa', p); pp.innerHTML = p ? IC.play : IC.pause; }
    function tick() { bar.style.width = (v.duration ? v.currentTime / v.duration * 100 : 0) + '%'; tt.textContent = tm(v.currentTime) + ' / ' + tm(v.duration || 0); }
    function toggle() { if (v.paused) { var q = v.play(); if (q && q.catch) q.catch(function () {}); } else v.pause(); }
    v.addEventListener('play', sync); v.addEventListener('pause', sync); v.addEventListener('timeupdate', tick); v.addEventListener('loadedmetadata', tick);
    v.addEventListener('click', toggle); pp.onclick = toggle;
    mu.onclick = function () { v.muted = !v.muted; mu.innerHTML = v.muted ? IC.mute : IC.vol; };
    sl._fsb = sl.querySelector('.pg-fs');
    sl._fsb.onclick = function () { if (isFs(sl)) exitFs(sl); else enterFs(sl, v); };
    var pr = sl.querySelector('.pg-pr');
    function seek(e) { var r = pr.getBoundingClientRect(); v.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (v.duration || 0); }
    pr.addEventListener('pointerdown', function (e) { seek(e); pr.setPointerCapture(e.pointerId); pr.onpointermove = seek; });
    pr.addEventListener('pointerup', function () { pr.onpointermove = null; });
    sync();
    sl._toggle = toggle;
  }

  function ixToggle(force) {
    if (!root) return;
    var on = force == null ? !root.classList.contains('ix') : force;
    root.classList.toggle('ix', on);
    if (on) { var v = vid(); if (v && !v.paused) v.pause(); gto(idx); }
    mark();
    var hn = root.querySelector('.pg-hint'); if (hn) { hn.classList.remove('off'); clearTimeout(hintT); hintT = setTimeout(function () { hn.classList.add('off'); }, 4500); }
  }

  /* curtain: the split cover opens horizontally (left half slides left, right half slides right) to reveal the project */
  function curtain(ctx) {
    if (!ctx || !ctx.l || !ctx.r || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return null;
    var tr = ctx.text ? ctx.text.getBoundingClientRect() : null, panels = [];
    [ctx.l, ctx.r].forEach(function (v) {
      var r = v.getBoundingClientRect();
      var d = document.createElement('div');
      d.style.cssText = 'position:fixed;overflow:hidden;z-index:9100;pointer-events:none;will-change:transform;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;background:#111 url(' + (v.poster || '') + ') center/cover no-repeat;transition:transform 1.15s cubic-bezier(.76,0,.24,1)';
      var cv = document.createElement('canvas'), dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
      try { if (v.readyState >= 2 && v.videoWidth) { var c = cv.getContext('2d'), s = Math.max(cv.width / v.videoWidth, cv.height / v.videoHeight), w = v.videoWidth * s, h = v.videoHeight * s; c.drawImage(v, (cv.width - w) / 2, (cv.height - h) / 2, w, h); } } catch (e) {}
      d.appendChild(cv);
      if (tr) {
        var cl = ctx.text.cloneNode(true); cl.removeAttribute('id'); Array.prototype.forEach.call(cl.querySelectorAll('[id]'), function (e) { e.removeAttribute('id'); });
        cl.style.cssText += ';inset:auto;position:absolute;left:' + (tr.left - r.left) + 'px;top:' + (tr.top - r.top) + 'px;width:' + tr.width + 'px;height:' + tr.height + 'px;transform:none;clip-path:none;opacity:1;pointer-events:none;';
        d.appendChild(cl);
      }
      var sh = document.createElement('div'); sh.style.cssText = 'position:absolute;inset:0;background:#000;opacity:0;transition:opacity 1.15s cubic-bezier(.76,0,.24,1)'; d.appendChild(sh); d._sh = sh;
      panels.push(d);
    });
    function out(i) { return 'translateX(' + (i ? '100%' : '-100%') + ')'; }
    return {
      open: function () {
        panels.forEach(function (p) { document.body.appendChild(p); });
        void document.body.offsetWidth;
        panels.forEach(function (p, i) { p.style.transform = out(i); p._sh.style.opacity = '.6'; });
        setTimeout(function () { panels.forEach(function (p) { if (p.parentNode) p.parentNode.removeChild(p); }); }, 1250);
      },
      close: function (done) {
        panels.forEach(function (p, i) { p.style.transition = 'none'; p.style.transform = out(i); p._sh.style.transition = 'none'; p._sh.style.opacity = '.6'; p.style.opacity = '1'; document.body.appendChild(p); });
        void document.body.offsetWidth;
        panels.forEach(function (p) { p.style.transition = 'transform .85s cubic-bezier(.76,0,.24,1)'; p._sh.style.transition = 'opacity .85s'; p.style.transform = 'none'; p._sh.style.opacity = '0'; });
        setTimeout(function () {
          done();
          panels.forEach(function (p) { p.style.transition = 'opacity .5s'; p.style.opacity = '0'; });
          setTimeout(function () { panels.forEach(function (p) { if (p.parentNode) p.parentNode.removeChild(p); }); }, 520);
        }, 900);
      }
    };
  }

  function open(g, base, title, brand, ctx) {
    close(true);
    var dir = base + g.dir;
    var vs = g.videos || [{ video: g.video, poster: g.poster }];
    items = vs.map(function (v) { return { film: true, src: dir + v.video, poster: dir + v.poster }; });
    for (var n = 1; n <= (g.n || 0); n++) items.push({ src: dir + p2(n) + '.webp' });
    var gm = items.some(function (it) { return !it.film; });
    root = document.createElement('div'); root.className = 'pg' + (gm ? ' gm ix' : ''); root._gm = gm; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', title);
    root.innerHTML = '<div class="pg-bg"></div><div class="pg-gl"></div><div class="pg-gl"></div>'
      + '<div class="pg-hd"><div>' + (brand ? '<span class="pg-br">' + brand + '</span>' : '') + '<span class="pg-tt">' + title + '</span></div>'
      + '<div class="pg-rt"><span class="pg-c"></span><button class="pg-x pg-ixb" type="button" aria-label="Index">' + IC.grid + '</button><button class="pg-x pg-cl" type="button" aria-label="Close">' + IC.x + '</button></div></div>'
      + '<div class="pg-st"><div class="pg-tr"></div><button class="pg-ar pg-pv" type="button" aria-label="Previous">' + IC.l + '</button><button class="pg-ar pg-nx" type="button" aria-label="Next">' + IC.r + '</button></div>'
      + '<div class="pg-ft"><div class="pg-cap"><span class="pg-c1"></span><span class="pg-hint">// ← → navigate · space play · esc close</span><span class="pg-c2"></span></div><div class="pg-sg"></div><div class="pg-ixp"><i></i></div></div>';
    document.body.appendChild(root);
    var cur = curtain(ctx); root._cur = cur;
    bgPaused = []; document.querySelectorAll('video').forEach(function (v) { if (!root.contains(v) && v.id !== 'heroVideo' && !v.paused) { bgPaused.push(v); v.pause(); } });
    var ix = document.createElement('div'); ix.className = 'pg-ix'; var ixi = document.createElement('div'); ixi.className = 'pg-ixi'; ix.appendChild(ixi); root.querySelector('.pg-st').appendChild(ix); gridEl = ix; var gdx = 0, gsx = 0, gdown = false, gmoved = false;
    track = root.querySelector('.pg-tr'); thumbs = root.querySelector('.pg-sg'); cnt = root.querySelector('.pg-c'); glows = root.querySelectorAll('.pg-gl'); gi = 0; slides = [];
    items.forEach(function (it, k) {
      var sl = document.createElement('div'); sl.className = 'pg-sl';
      if (it.film) {
        setAr(sl, 2.39, 1);
        var v = document.createElement('video'); v.playsInline = true; v.preload = 'auto'; v.poster = it.poster; v.src = it.src;
        v.addEventListener('loadedmetadata', function () { if (v.videoWidth) { sl._dim = v.videoWidth + '×' + v.videoHeight; setAr(sl, v.videoWidth, v.videoHeight); center(); if (k === idx) go(idx, true); } });
        sl.appendChild(v); filmUI(sl, v);
      } else {
        var im = new Image(); im.alt = title + ' — ' + k; im.decoding = 'async'; im.draggable = false;
        im.onload = function () { sl._dim = im.naturalWidth + '×' + im.naturalHeight; sl._ld = 1; setAr(sl, im.naturalWidth, im.naturalHeight); center(); if (k === idx) go(idx, true); };
        im.src = it.src; sl.appendChild(im);
      }
      track.appendChild(sl); slides.push(sl);
      var th = it.film ? it.poster : it.src;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pg-sgb'; b.setAttribute('aria-label', 'Go to ' + (k + 1));
      b.innerHTML = '<span class="pg-pvw" style="background-image:url(' + th + ')"></span>';
      b.onclick = function () { go(k); }; thumbs.appendChild(b);
      var c = document.createElement('button'); c.type = 'button'; c.className = 'pg-ic' + (it.film ? ' fl' : ''); c.style.backgroundImage = 'url(' + th + ')';
      c.style.setProperty('--i', Math.min(k, 10));
      c.innerHTML = (it.film ? '<i class="pg-pl">' + IC.bp + '</i>' : '') + '<span>' + p2(k + 1) + (it.film ? ' — Film' : '') + '</span>'; c.setAttribute('aria-label', 'Open ' + (k + 1));
      c.onclick = function () { if (gmoved) return; ixToggle(false); go(k, true); if (it.film) { var fv = vid(); if (fv) { var fp = fv.play(); if (fp && fp.catch) fp.catch(function () {}); } } }; ixi.appendChild(c);
    });
    items.forEach(function (it, k) { if (!it.film) return; var po = new Image(); po.onload = function () { slides[k]._ld = 1; setAr(slides[k], po.naturalWidth, po.naturalHeight); center(); go(idx, true); }; po.src = it.poster; });
    root.querySelector('.pg-bg').onclick = root.querySelector('.pg-cl').onclick = function () { close(); };
    root.querySelector('.pg-ixb').onclick = function () { ixToggle(); };
    var hint = root.querySelector('.pg-hint'); clearTimeout(hintT); hintT = setTimeout(function () { hint.classList.add('off'); }, 5000);
    root.querySelector('.pg-pv').onclick = function () { go(idx - 1); };
    root.querySelector('.pg-nx').onclick = function () { go(idx + 1); };
    /* modular grid: drag with the mouse, progress line, staged reveal */
    ix.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; gdown = true; gmoved = false; gsx = e.clientX; gdx = ix.scrollLeft; if (graf) { cancelAnimationFrame(graf); graf = null; } });
    function gpm(e) { if (!gdown) return; var d = e.clientX - gsx; if (Math.abs(d) > 4) { gmoved = true; ix.classList.add('dg'); } if (gmoved) ix.scrollLeft = gdx - d; }
    function gpu() { if (!gdown) return; gdown = false; ix.classList.remove('dg'); if (gmoved) setTimeout(function () { gmoved = false; }, 0); }
    window.addEventListener('pointermove', gpm); window.addEventListener('pointerup', gpu);
    ix.addEventListener('scroll', gprog);
    var rtg = root; setTimeout(function () { if (root === rtg) { rtg.classList.add('gr'); layoutGrid(); } }, 1500); setTimeout(function () { if (root === rtg) rtg.classList.add('rv'); }, 2600);
    track.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        ticking = false; if (!track || Date.now() < relLock || pfs || nativeFs()) return;
        var mid = track.scrollLeft + track.clientWidth / 2, best = 0, bd = 1e9;
        slides.forEach(function (s, k) { var d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = k; } });
        if (best !== idx) { idx = best; mark(); }
      });
    });
    /* mouse drag + wheel */
    var dx = 0, sx = 0, down = false, moved = false;
    track.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.target.closest('.pg-vc')) return; down = true; sx = e.clientX; dx = track.scrollLeft; });
    window.addEventListener('pointermove', pm); window.addEventListener('pointerup', pu);
    function pm(e) { if (!down) return; var d = e.clientX - sx; if (Math.abs(d) > 4) { track.classList.add('dr'); moved = true; } track.scrollLeft = dx - d; }
    function pu() { if (!down) return; down = false; if (track) { track.classList.remove('dr'); mark0(); } }
    function mark0() { var mid = track.scrollLeft + track.clientWidth / 2, best = 0, bd = 1e9; slides.forEach(function (s, k) { var d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = k; } }); go(best); }
    /* click on the empty area around the slides closes the view */
    root.addEventListener('click', function (e) {
      if (moved) { moved = false; return; }
      var t = e.target; if (t === track || t === track.parentNode || t === root) { if (root._gm && !ingrid()) ixToggle(true); else close(); }
    });
    root._rm = function () { window.removeEventListener('pointermove', pm); window.removeEventListener('pointerup', pu); window.removeEventListener('pointermove', gpm); window.removeEventListener('pointerup', gpu); window.removeEventListener('resize', onResize); document.removeEventListener('fullscreenchange', onFsChange); document.removeEventListener('webkitfullscreenchange', onFsChange); if (ro) { ro.disconnect(); ro = null; } clearTimeout(relT); };
    root.addEventListener('wheel', function (e) {
      if (ingrid()) { if (window.innerWidth >= 700) { e.preventDefault(); var gd = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; gscroll(e.deltaMode === 1 ? gd * 40 : gd); } return; }
      e.preventDefault(); var n = Date.now(); if (n - wheelT < 450) return;
      var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (Math.abs(d) < 8) return;
      wheelT = n; go(idx + (d > 0 ? 1 : -1));
    }, { passive: false });
    window.addEventListener('resize', onResize);
    document.addEventListener('fullscreenchange', onFsChange); document.addEventListener('webkitfullscreenchange', onFsChange);
    if (window.ResizeObserver) { var roT = 0; ro = new ResizeObserver(function () { cancelAnimationFrame(roT); roT = requestAnimationFrame(relayout); }); ro.observe(track); }
    onKey = function (e) {
      if (e.key === 'Escape') { if (pfs) { exitFs(pfs); return; } if (nativeFs()) return; if (ingrid()) { if (root._gm) close(); else ixToggle(false); } else if (root._gm) ixToggle(true); else close(); }
      else if ((pfs || nativeFs()) && e.key !== ' ') { return; }
      else if (e.key === 'i' || e.key === 'I') { ixToggle(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); if (ingrid()) gscroll(gridEl.clientWidth * 0.6); else go(idx + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); if (ingrid()) gscroll(-gridEl.clientWidth * 0.6); else go(idx - 1); }
      else if (e.key === ' ' && !ingrid() && slides[idx] && slides[idx]._toggle) { e.preventDefault(); slides[idx]._toggle(); }
    };
    document.addEventListener('keydown', onKey);
    prevFocus = document.activeElement;
    document.documentElement.style.overflow = 'hidden';
    if (items.length === 1) root.classList.add('solo');
    if (items.length > 1 && items.length <= 3 && items.every(function (it) { return it.film; })) {
      root.classList.add('dip');
      slides.forEach(function (s, k) { s.addEventListener('pointerdown', function () { if (idx !== k) { idx = k; mark(); } }); });
    }
    idx = 0; center(); mark();
    var rt = root;
    if (cur) { rt.classList.add('bgon'); cur.open(); }
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      setTimeout(function () { if (root !== rt) return; rt.classList.add('on'); }, cur ? 380 : 0);
      if (!cur) rt.classList.add('on'); center(); go(0, true);
      var v = vid(); if (v && !ingrid()) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      root.querySelector('.pg-cl').focus({ preventScroll: true });
    }); });
  }

  function close(quick) {
    if (!root) return;
    if (pfs) { pfs = null; } var nf = nativeFs(); if (nf && root && root.contains(nf)) { try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} }
    var r = root; root = null; gridEl = null; if (graf) { cancelAnimationFrame(graf); graf = null; }
    document.removeEventListener('keydown', onKey);
    if (r._rm) r._rm();
    r.querySelectorAll('video').forEach(function (v) { v.pause(); });
    bgPaused.forEach(function (v) { var q = v.play(); if (q && q.catch) q.catch(function () {}); }); bgPaused = [];
    document.documentElement.style.overflow = '';
    if (r._cur && !quick) {
      r.style.transition = 'none';
      r._cur.close(function () { if (r.parentNode) r.parentNode.removeChild(r); });
    } else {
      r.classList.remove('on');
      setTimeout(function () { if (r.parentNode) r.parentNode.removeChild(r); }, quick ? 0 : 560);
    }
    if (prevFocus && prevFocus.focus) try { prevFocus.focus({ preventScroll: true }); } catch (e) {}
  }

  window.__openGallery = open;
})();

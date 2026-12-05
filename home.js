/* Home page: intro loader, pinned hero, scroll-driven split reveals, title blur on hover */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var rPin = $('pin'), rStage = $('stage'), rHeroBg = $('heroBg'), rCycle = $('cycle');
  var rHeroContent = $('heroContent'), rEyebrow = $('eyebrow'), rLockWrap = $('lockWrap');
  var rHeroTitle = $('heroTitle'), rBottomBar = $('bottomBar'), rNav = $('nav');
  var rReveal = $('reveal'), rCur = $('cur'), rNext = $('next');
  var rILT = $('ilt'), rILB = $('ilb'), rIRT = $('irt'), rIRB = $('irb');
  var rEyeCur = $('eyeCur'), rTitleCur = $('titleCur'), rCtaCur = $('ctaCur');
  var rEyeNext = $('eyeNext'), rTitleNext = $('titleNext'), rCtaNext = $('ctaNext');

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var heroVideo = $('heroVideo');
  if (reduced && heroVideo) { heroVideo.removeAttribute('autoplay'); heroVideo.pause(); }

  /* the hero loop never stops: resume on any pause / stall / end */
  if (heroVideo && !reduced) {
    heroVideo.loop = true;
    var keep = function () { if (heroVideo.paused || heroVideo.ended) { var q = heroVideo.play(); if (q && q.catch) q.catch(function () {}); } };
    ['pause', 'ended', 'stalled', 'suspend', 'waiting', 'emptied'].forEach(function (ev) { heroVideo.addEventListener(ev, keep); });
    setInterval(keep, 1000);
    document.addEventListener('visibilitychange', keep);
  }

  var slides = [
    { clips: ['p8l','p8r'], eyebrow: ['TAO'], title: 'Year of<br>The Goat', accentColor: 'var(--accent)', status: 'view-project', link: '#', gallery: { dir: 'tao/', video: 'full.mp4', poster: 'full.webp', n: 23 } },
    { clips: ['p1l','p1r'], eyebrow: ['HyperMD'], title: 'Urban<br>Movement', accentColor: 'var(--accent)', status: 'view-project', link: '#', gallery: { dir: 'films/', video: 'p1.mp4', poster: 'p1.webp', n: 0 } },
    { clips: ['p2l','p2r'], eyebrow: ['Branday'], title: 'The<br>Elevator', accentColor: 'var(--accent)', status: 'view-project', link: '#', gallery: { dir: 'films/', video: 'p2.mp4', poster: 'p2.webp', n: 0 } },
    { clips: ['p3l','p3r'], eyebrow: ['Caver Road'], title: 'Caver<br>Road', accentColor: 'var(--accent)', status: 'view-project', link: '#', gallery: { dir: 'films/', video: 'p3.mp4', poster: 'p3.webp', n: 0 } },
    { clips: ['p4l','p4r'], eyebrow: ['Bretaña'], title: 'Bretaña<br>Effect', accentColor: 'var(--accent)', status: 'view-project', link: '#', gallery: { dir: 'films/', video: 'p4.mp4', poster: 'p4.webp', n: 0 } },
    { clips: ['p5l','p5r'], eyebrow: ['XOMD'], title: 'Soft<br>Signals', accentColor: 'var(--accent)', status: 'view-project', link: '#', gallery: { dir: 'films/', video: 'p5.mp4', poster: 'p5.webp', n: 0 } },
    { clips: ['p6l','p6r'], eyebrow: ['Xtressé'], title: 'Strand<br>By Me', accentColor: 'var(--accent)', status: 'view-project', link: '#', gallery: { dir: 'films/', videos: [{ video: 'p6a.mp4', poster: 'p6a.webp' }, { video: 'p6b.mp4', poster: 'p6b.webp' }], n: 0 } },
    { clips: ['p7l','p7r'], eyebrow: ['Branday'], title: 'New<br>Worlds', accentColor: 'var(--accent)', status: 'view-project', link: '#', gallery: { dir: 'films/', video: 'p7.mp4', poster: 'p7.webp', n: 0 } }
  ];
  var cur = -1;

  /* ---------- slide content ---------- */
  function wrapChars(el) {
    if (!el) return;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          Array.prototype.slice.call(child.textContent).forEach(function (ch) {
            var s = document.createElement('span');
            s.className = 'ch hl';
            s.style.display = 'inline-block';
            
            s.textContent = ch === ' ' ? ' ' : ch;
            frag.appendChild(s);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') {
          walk(child);
        }
      });
    })(el);
  }

  function setMedia(v, s, i) {
    if (!v) return;
    if (s.clips) { v.style.backgroundImage = 'none'; setVid(v, s.clips[i]); return; }
    if (v.getAttribute('data-clip')) { v.pause(); v.removeAttribute('data-clip'); v.removeAttribute('src'); v.removeAttribute('poster'); v.load(); }
    v.style.backgroundImage = 'url("' + s.images[i] + '")';
  }

  var CLOCK0 = performance.now();
  function setVid(v, name) {
    if (!v || v.getAttribute('data-clip') === name) return;
    v.setAttribute('data-clip', name);
    v.poster = 'img/' + name + '.webp';
    v.src = 'video/' + name + '.mp4';
    v.muted = true; v.loop = true;
    if (reduced) { v.pause(); return; }
    /* shared clock: clips keep "playing" while off-screen, so swapping never restarts them */
    var sync = function () { if (isFinite(v.duration) && v.duration > 0) { try { v.currentTime = ((performance.now() - CLOCK0) / 1000) % v.duration; } catch (e) {} } };
    v.addEventListener('loadedmetadata', sync, { once: true });
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }

  function fill(eye, title, cta, imgL, imgR, s) {
    eye.innerHTML = ''; /* brand labels hidden on the home (kept in slide data) */ eye.style.color = '#f2f1ee';
    title.innerHTML = (function(t){var p=t.split('<br>');return p.length<2?t:'<span class="tf-a" style="display:block">'+p[0]+'</span><span style="display:block">'+p[1]+'</span>';})(s.title); title.style.color = s.accentColor; wrapChars(title);
    (function () { var L = title.parentElement, q = function (c) { return L.querySelector('.' + c); }, ix = slides.indexOf(s) + 1, pad = function (n) { return (n < 10 ? '0' : '') + n; };
      if (q('cv-tl')) q('cv-tl').textContent = '(' + pad(ix) + ') \u2014 ' + s.title.replace('<br>', ' ');
      if (q('cv-tr')) q('cv-tr').textContent = s.eyebrow[0];
      if (q('cv-bc')) q('cv-bc').textContent = pad(ix) + ' / ' + pad(slides.length); })();
    var v = s.status === 'view-project';
    cta.textContent = v ? 'View Full Project ↗' : 'Coming Soon';
    cta.style.color = v ? '#f2f1ee' : 'var(--text-secondary)';
    cta.setAttribute('href', s.link || '#');
    cta.onclick = s.gallery ? function (e) { e.preventDefault(); window.__openGallery(s.gallery, '', s.title.replace('<br>', ' '), s.eyebrow[0], { l: imgL, r: imgR, text: cta.parentElement }); } : null;
    title.onclick = cta.onclick; title.classList.toggle('cv-link', !!s.gallery);
    setMedia(imgL, s, 0); setMedia(imgR, s, 1);
  }

  function setSlide(i) {
    var N = slides.length;
    var c = slides[i];
    var n = slides[Math.min(i + 1, N - 1)];
    /* swap roles instead of reloading: the layer already showing the next clip becomes the top layer, so the video never restarts at the end of a wipe */
    function roles(top, bot, nt, nb) {
      var dt = top.getAttribute('data-clip'), db = bot.getAttribute('data-clip');
      return ((db === nt && dt !== nt) || (dt === nb && db !== nb)) ? [bot, top] : [top, bot];
    }
    if (c.clips && n.clips) {
      var l = roles(rILT, rILB, c.clips[0], n.clips[0]); rILT = l[0]; rILB = l[1];
      var r = roles(rIRT, rIRB, c.clips[1], n.clips[1]); rIRT = r[0]; rIRB = r[1];
      rILT.style.zIndex = 2; rILB.style.zIndex = 1; rIRT.style.zIndex = 2; rIRB.style.zIndex = 1;
    }
    fill(rEyeCur, rTitleCur, rCtaCur, rILT, rIRT, c);
    fill(rEyeNext, rTitleNext, rCtaNext, rILB, rIRB, n);
    cur = i;
  }

  /* ---------- hover blur on titles (desktop only) ---------- */
  function initTitleBlur() {
    var touch = window.matchMedia && window.matchMedia('(hover: none)').matches;
    if (reduced || touch) return;
    var mx = -9999, my = -9999, blurV = { cur: 0, next: 0 };
    window.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; });
    var MAXB = 7, CURVE = 1.9, VWEIGHT = 0.45;
    function step() {
      [['cur', rTitleCur], ['next', rTitleNext]].forEach(function (pair) {
        var key = pair[0], title = pair[1];
        var r = title.getBoundingClientRect();
        var inside = mx >= r.left && mx <= r.right && my >= r.top && my <= r.bottom;
        var target = inside ? 1 : 0;
        var v = blurV[key];
        v += (target - v) * (target > v ? 0.20 : 0.085);
        blurV[key] = v;
        var spans = title.querySelectorAll('.ch');
        if (v < 0.001) { spans.forEach(function (ch) { if (ch.style.filter) ch.style.filter = ''; }); return; }
        var focusX = Math.min(Math.max(mx, r.left), r.right);
        var focusY = Math.min(Math.max(my, r.top), r.bottom);
        var halfW = r.width / 2, halfH = r.height / 2;
        spans.forEach(function (ch) {
          var cr = ch.getBoundingClientRect();
          var nx = ((cr.left + cr.width / 2) - focusX) / halfW;
          var ny = (((cr.top + cr.height / 2) - focusY) / halfH) * VWEIGHT;
          var t = Math.min(1, Math.hypot(nx, ny));
          var edge = Math.pow(1 - Math.min(1, t * 1.6), 1.5); /* blur peaks at the pointer */
          var b = MAXB * v * edge;
          ch.style.filter = b > 0.15
            ? 'blur(' + b.toFixed(2) + 'px) drop-shadow(0 0 ' + (b * 1.5).toFixed(2) + 'px rgba(255,255,255,' + (0.5 * edge * v).toFixed(3) + '))'
            : 'none';
        });
      });
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- scroll timeline ---------- */
  /* hero video window: at rest it is 4:5 on mobile; boxAt() maps the intro progress to a box (rest = 0.44) */
  function boxAt(p, vw, vh) {
    var lw0 = Math.min(240, vw * 0.18), lh0 = lw0 / 1.53;
    var W = lw0 + (vw - lw0) * p, H;
    if (vw < 640) {
      var Wr = vw * 0.68, Hr = Wr * 1.25;
      W = p <= 0.44 ? lw0 + (Wr - lw0) * (p / 0.44) : Wr + (vw - Wr) * ((p - 0.44) / 0.56);
      H = p <= 0.44 ? lh0 + (Hr - lh0) * (p / 0.44) : Hr + (vh - Hr) * ((p - 0.44) / 0.56);
    } else H = lh0 + (vh - lh0) * p;
    return { W: W, H: H };
  }
  function applyT(t) {
    var mobile = window.innerWidth < 640;
    if (mobile && !reduced) {
      /* mobile: single video, next project enters as a card sliding up over the current one */
      var e = t * t * (3 - 2 * t);
      var cardL = rILB, cardT = rNext, backL = rILT, backT = rCur;
      [rIRT, rIRB].forEach(function (v) { v.style.opacity = '0'; });
      backL.style.zIndex = 1; backT.style.zIndex = 2; cardL.style.zIndex = 3; cardT.style.zIndex = 4;
      backL.style.opacity = '1'; cardL.style.opacity = '1'; backT.style.opacity = '1'; cardT.style.opacity = '1';
      [backL, cardL, backT, cardT].forEach(function (x) { x.style.clipPath = 'none'; });
      var d = (1 - e) * 100;
      backL.style.transform = 'translate3d(0,' + (-e * 10) + '%,0) scale(' + (1 - 0.04 * e) + ')';
      backL.style.filter = 'brightness(' + (1 - 0.55 * e) + ')';
      backT.style.transform = 'translate3d(0,' + (-e * 10) + '%,0)'; backT.style.opacity = String(1 - e);
      cardL.style.transform = 'translate3d(0,' + d + '%,0)';
      cardT.style.transform = 'translate3d(0,' + d + '%,0)'; cardT.style.opacity = '1';
      cardL.style.borderRadius = '20px 20px 0 0';
      cardL.style.boxShadow = '0 -20px 60px rgba(0,0,0,' + (0.5 * (1 - e)) + ')';
      return;
    }
    [rILT, rILB, rIRT, rIRB].forEach(function (v) { v.style.transform = ''; v.style.filter = ''; v.style.borderRadius = ''; v.style.boxShadow = ''; });
    var tt = t;
    if (reduced) tt = t < 0.5 ? 0 : 1;
    var p = tt * 100, q = 100 - p;
    rILT.style.opacity = '1'; rILT.style.clipPath = 'inset(0 0 ' + p + '% 0)';
    rILB.style.opacity = '1'; rILB.style.clipPath = 'inset(' + q + '% 0 0 0)';
    rIRT.style.opacity = '1'; rIRT.style.clipPath = 'inset(' + p + '% 0 0 0)';
    rIRB.style.opacity = '1'; rIRB.style.clipPath = 'inset(0 0 ' + q + '% 0)';
    rCur.style.opacity = '1'; rCur.style.transform = 'none'; rCur.style.clipPath = 'inset(0 0 ' + p + '% 0)';
    rNext.style.opacity = '1'; rNext.style.transform = 'none'; rNext.style.clipPath = 'inset(' + q + '% 0 0 0)';
  }

  function updateAll() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var top = rPin.getBoundingClientRect().top + window.scrollY;
    var N = slides.length;
    var TRAVEL_HERO = 2.0, TRAVEL_SLIDE = 1.0;
    var totalTravel = TRAVEL_HERO + (N - 1) * TRAVEL_SLIDE;
    var g = (window.scrollY - top) / (totalTravel * vh);
    g = Math.max(0, Math.min(1, g));

    var aFrac = TRAVEL_HERO / totalTravel;
    var a = Math.max(0, Math.min(1, g / aFrac));
    var e = a * a * (3 - 2 * a);
    var ph = rHeroBg.firstElementChild;
    if (reduced) {
      rHeroBg.style.clipPath = 'inset(0 0 0 0)';
      if (ph) ph.style.transform = 'none';
    } else {
      var AR = 16 / 9, FRAC = 0.20;
      var Wf = vw * FRAC, Hf = Wf / AR;
      var lw0 = Math.min(240, vw * 0.18), lh0 = lw0 / 1.53; var b0 = boxAt(0.44, vw, vh), W0 = b0.W, H0 = b0.H; /* same size where the intro window rests */ var W = W0 + (Wf - W0) * e, H = H0 + (Hf - H0) * e; /* hero video never full-screen */
      var ix = ((vw - W) / 2) / vw * 100, iy = ((vh - H) / 2) / vh * 100;
      rHeroBg.style.clipPath = 'inset(' + iy + '% ' + ix + '% ' + iy + '% ' + ix + '%)';
      var s = Math.max(W / vw, H / vh);
      if (ph) ph.style.transform = 'scale(' + s + ')';
    }
    rReveal.style.transform = 'translate3d(0, ' + ((1 - e) * 100) + '%, 0)';
    var r = (20 * (1 - e)) + 'px';
    rReveal.style.borderTopLeftRadius = r;
    rReveal.style.borderTopRightRadius = r;

    var after = g - aFrac;
    var per = TRAVEL_SLIDE / totalTravel;
    var idx = 0, local = 0;
    if (after > 0) {
      idx = Math.min(Math.floor(after / per + 1e-9), N - 2);
      local = Math.max(0, Math.min(1, (after - idx * per) / per));
    }
    if (reduced) local = local < 0.5 ? 0 : 1;
    if (idx !== cur) setSlide(idx);
    applyT(local);
  }


  /* magnet + one-project-per-gesture */
  var snapT = null, snapRaf = null, snapping = false, k0 = 0, wLock = false, wLast = 0, wPrev = 0;
  function zone() { var vh = window.innerHeight, top = rPin.getBoundingClientRect().top + window.scrollY; return { vh: vh, a: top + 2 * vh, b: top + (2 + slides.length - 1) * vh }; }
  function snapCancel() { if (snapRaf) { cancelAnimationFrame(snapRaf); snapRaf = null; } snapping = false; }
  function glide(to, D) {
    snapCancel(); var y = window.scrollY, t0 = performance.now(); snapping = true;
    (function st(now) {
      var p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 3);
      window.scrollTo(0, y + (to - y) * e);
      if (p < 1) snapRaf = requestAnimationFrame(st); else { snapRaf = null; snapping = false; }
    })(t0);
  }
  function snapRun() {
    snapT = null;
    if (document.documentElement.style.overflow === 'hidden') return;
    var z = zone(), y = window.scrollY;
    if (y <= z.a + 2 || y >= z.b - 2) return;
    var N = slides.length, k = Math.round((y - z.a) / z.vh);
    var to = z.a + k * z.vh;
    if (Math.abs(to - y) < 2) return;
    glide(to, 620);
  }
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, function () { snapCancel(); }, { passive: true }); });
  var raf = null;
  function onScroll() {
    if (!snapping) { if (snapT === null) k0 = Math.round((window.scrollY - zone().a) / window.innerHeight); clearTimeout(snapT); snapT = setTimeout(snapRun, 140); }
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = null; updateAll(); });
  }

  /* ---------- intro loader ---------- */
  var HERO_IMGS = ['img/hero-poster.webp', 'img/lighthouse.webp'];
  var CYCLE_IMGS = ['img/closeup.webp', 'img/neon.webp', 'img/collective.webp', 'img/portrait.webp', 'img/azure.webp'];
  var LK_LINES = [['N', 'I', 'C', 'O', '/', ':'], ['P', 'E', 'R', 'E', 'Z']];
  var GLYPHS = "/\\|:;<>=+*#%&@ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  var TL = (function () {
    var TYPE_START = 460, STEP = 132, LAND = 150, N = 11;
    var TYPE_END = TYPE_START + N * STEP + LAND;
    return {
      TYPE_START: TYPE_START, STEP: STEP, LAND: LAND, N: N, TYPE_END: TYPE_END,
      HOLD_END: TYPE_END + 420, DEL_COLON: TYPE_END + 420, DEL_SLASH: TYPE_END + 610, DEL_END: TYPE_END + 800,
      WIN_OPEN_S: 260, WIN_OPEN_D: 1300, WIN_FULL_S: TYPE_END + 560, WIN_FULL_D: 1060,
      GROW_S: TYPE_END + 800, GROW_D: 1200, CHROME_S: TYPE_END + 1900, CHROME_D: 520, END: TYPE_END + 2520
    };
  })();

  function seg(e, s, d) { return Math.max(0, Math.min(1, (e - s) / d)); }
  function expoOut(t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  function expoInOut(t) { if (t <= 0) return 0; if (t >= 1) return 1; return t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2; }
  function smooth(t) { return t * t * (3 - 2 * t); }

  function setChrome(v) {
    var s = String(v);
    rEyebrow.style.opacity = s; rNav.style.opacity = s; rBottomBar.style.opacity = s;
  }

  var FINAL_LOCKUP_HTML = (function(){var L=function(t){return t.split('').map(function(c){return '<span class="hl">'+c+'</span>';}).join('');};return '<span class="tf-a" style="display:block;align-self:center;">'+L('NICO')+'</span><span style="display:block;align-self:center;">'+L('PEREZ')+'</span>';})();

  /* name sits in the corners of the video box: NICO top-left, PEREZ bottom-right */
  function layoutTitle() {
    var vw = window.innerWidth, padX = Math.min(56, Math.max(20, vw * 0.04));
    var m = document.createElement('span'), hs = getComputedStyle(rHeroTitle);
    m.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;text-transform:uppercase;font-size:100px;letter-spacing:-0.02em;font-kerning:normal;font-family:' + hs.fontFamily;
    m.textContent = 'NICOPEREZ'; document.body.appendChild(m); var w100 = m.getBoundingClientRect().width; document.body.removeChild(m);
    if (vw < 640) {
      /* mobile: NICO above the video, PEREZ below; each word straddles the video edge (half on it, half on the black) */
      m = document.createElement('span');
      m.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;text-transform:uppercase;font-size:100px;letter-spacing:-0.02em;font-kerning:normal;font-family:' + hs.fontFamily;
      m.textContent = 'PEREZ'; document.body.appendChild(m); var wP = m.getBoundingClientRect().width; document.body.removeChild(m);
      var vh = window.innerHeight, lw0 = Math.min(240, vw * 0.18), lh0 = lw0 / 1.53;
      var H = boxAt(0.44, vw, vh).H, fsM = 1.25 * ((vw - 2 * padX) * 0.995) / (w100 / 100 + 0.22), sm = rHeroTitle.style;
      sm.display = 'flex'; sm.flexDirection = 'column'; sm.justifyContent = 'space-between'; sm.alignItems = 'center'; sm.whiteSpace = 'nowrap'; sm.gap = '0';
      var Wb = boxAt(0.44, vw, vh).W, over = Math.max(0, Math.min(fsM * 0.32, (vw - Wb) / 2 - 8)); sm.boxSizing = 'border-box'; sm.width = (Wb + 2 * over) + 'px'; sm.height = (H + 0.8 * fsM) + 'px'; sm.padding = '0';
      sm.fontSize = fsM + 'px'; sm.lineHeight = '.8'; sm.top = '0'; sm.textAlign = 'center';
      return;
    }
    var GAP = 0.22, fs = ((vw - 2 * padX) * 0.995) / (w100 / 100 + GAP);
    var s = rHeroTitle.style;
    s.display = 'flex'; s.flexDirection = 'row'; s.justifyContent = 'center'; s.alignItems = 'center'; s.whiteSpace = 'nowrap'; s.gap = GAP + 'em';
    s.boxSizing = 'border-box'; s.width = (vw - 2 * padX) + 'px'; s.height = (0.8 * fs) + 'px'; s.padding = '0';
    s.fontSize = fs + 'px'; s.lineHeight = '.8'; s.top = '0'; s.textAlign = 'left';
  }

  var chars = [], carets = [], loadRaf = null, t0 = 0, cyIdx = 0, swapped = false;

  function buildLockup() {
    rHeroTitle.innerHTML = '';
    chars = []; carets = [];
    LK_LINES.forEach(function (chs, li) {
      var line = document.createElement('span');
      line.style.cssText = 'position:relative; display:block; align-self:' + 'center' + ';';
      if (li === 0) line.className = 'tf-a';
      chs.forEach(function (ch) {
        var s = document.createElement('span');
        s.style.cssText = 'display:inline-block; text-align:center; overflow:hidden; vertical-align:baseline;';
        s.textContent = ch;
        line.appendChild(s);
        chars.push({ el: s, ch: ch, line: li });
      });
      var caret = document.createElement('i');
      caret.style.cssText = 'position:absolute; bottom:0.14em; width:0.085em; height:0.66em; background:currentColor; display:none;';
      line.appendChild(caret);
      carets.push(caret);
      rHeroTitle.appendChild(line);
    });
    chars.forEach(function (c) { var w = c.el.offsetWidth; c.w = w; c.el.style.width = w + 'px'; c.el.style.visibility = 'hidden'; });
    /* one line, centred, from the first character: the whole lockup then simply scales up to full width */
    computeLk();
    spreadLines(0);
  }
  var lk = [];
  /* mobile: while the name is typed the two lines sit close together, then spread to the video edges as the lockup grows */
  function computeLk() {
    lk = [];
    if (window.innerWidth >= 640) return;
    var fs = parseFloat(rHeroTitle.style.fontSize) || 0, W = rHeroTitle.offsetWidth, hh = rHeroTitle.offsetHeight;
    var d = Math.max(0, (hh - 0.8 * fs) / 2 - 0.56 * fs);
    Array.prototype.slice.call(rHeroTitle.children, 0, 2).forEach(function (el, i) {
      var cx = el.offsetLeft + el.offsetWidth / 2;
      lk[i] = { tx: W / 2 - cx, ty: i === 0 ? d : -d };
    });
  }
  function spreadLines(p) {
    Array.prototype.slice.call(rHeroTitle.children, 0, 2).forEach(function (el, i) {
      var k = lk[i]; if (!k) return;
      el.style.transform = p >= 1 ? '' : 'translate(' + (k.tx * (1 - p)) + 'px,' + (k.ty * (1 - p)) + 'px)';
    });
  }

  function gateReady() {
    var fonts = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    var imgs = HERO_IMGS.concat(CYCLE_IMGS).map(function (u) {
      return new Promise(function (res) { var im = new Image(); im.onload = res; im.onerror = res; im.src = u; if (im.complete) res(); });
    });
    return Promise.race([Promise.all([fonts].concat(imgs)), new Promise(function (r) { setTimeout(r, 1200); })]);
  }

  /* hero box at rest (e = 0); used by the loader so the video never jumps when the intro ends */
  function applyHeroBox(push) {
    var vw = window.innerWidth, vh = window.innerHeight;
    rHeroBg.style.transform = 'none';
    var ph = rHeroBg.firstElementChild;
    if (reduced) { rHeroBg.style.clipPath = 'inset(0 0 0 0)'; if (ph) ph.style.transform = 'none'; return; }
    var lw0 = Math.min(240, vw * 0.18), lh0 = lw0 / 1.53;
    var bx = boxAt(0.44, vw, vh), W = bx.W, H = bx.H;
    var ix = ((vw - W) / 2) / vw * 100, iy = ((vh - H) / 2) / vh * 100;
    rHeroBg.style.clipPath = 'inset(' + iy + '% ' + ix + '% ' + iy + '% ' + ix + '%)';
    if (ph) ph.style.transform = 'scale(' + (Math.max(W / vw, H / vh) * push) + ')';
  }

  function loaderTick(now) {
    var e = now - t0, T = TL;
    if (e >= T.END) { finishLoaderFinal(); return; }

    var openE = expoOut(seg(e, T.WIN_OPEN_S, T.WIN_OPEN_D));
    var fullE = expoInOut(seg(e, T.WIN_FULL_S, T.WIN_FULL_D));
    var winProg = Math.max(openE * 0.44, fullE);
    var vw = window.innerWidth, vh = window.innerHeight;
    var bw = boxAt(winProg, vw, vh);
    var it = ((vh - bw.H) / 2) / vh * 100, il = ((vw - bw.W) / 2) / vw * 100;
    rStage.style.clipPath = 'inset(' + it + '% ' + il + '% ' + it + '% ' + il + '%)';

    var pushScale = 'scale(' + (1 + 0.18 * (1 - winProg)) + ')';
    applyHeroBox(1 + 0.18 * (1 - winProg));

    if (e >= 1545) { if (rCycle.style.display !== 'none') rCycle.style.display = 'none'; }
    else {
      var idx = 0;
      if (e >= 1060) idx = 4; else if (e >= 740) idx = 3; else if (e >= 530) idx = 2; else if (e >= 390) idx = 1;
      if (idx !== cyIdx) { cyIdx = idx; rCycle.style.backgroundImage = 'url("' + CYCLE_IMGS[idx] + '")'; }
      rCycle.style.transform = pushScale;
    }

    if (!swapped) {
      for (var k = 0; k < chars.length; k++) {
        var c = chars[k];
        var st = T.TYPE_START + k * T.STEP;
        if (e < st) { c.el.style.visibility = 'hidden'; if (c.el.textContent !== c.ch) c.el.textContent = c.ch; c._done = false; }
        else if (e < st + T.LAND) {
          c.el.style.visibility = 'visible';
          c.el.textContent = Math.random() < 0.75 ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : c.ch;
          c.el.style.opacity = String(0.45 + 0.55 * ((e - st) / T.LAND));
          c._done = false;
        } else if (!c._done) {
          c.el.style.visibility = 'visible'; c.el.textContent = c.ch; c.el.style.opacity = '1'; c._done = true;
        }
      }
      var colon = chars[5], slash = chars[4];
      var dc = smooth(seg(e, T.DEL_COLON, 190));
      colon.el.style.width = (colon.w * (1 - dc)) + 'px';
      if (dc >= 1) colon.el.style.visibility = 'hidden';
      var ds = smooth(seg(e, T.DEL_SLASH, 190));
      slash.el.style.width = (slash.w * (1 - ds)) + 'px';
      if (ds >= 1) slash.el.style.visibility = 'hidden';

      if (e < T.HOLD_END) {
        var lastK = Math.max(0, Math.min(chars.length - 1, Math.floor((e - T.TYPE_START) / T.STEP)));
        if (e >= T.TYPE_START) {
          var cc = chars[lastK];
          carets.forEach(function (ca, i) { ca.style.display = (i === cc.line) ? 'block' : 'none'; });
          var caret = carets[cc.line];
          caret.style.left = (cc.el.offsetLeft + cc.el.offsetWidth) + 'px';
          caret.style.opacity = (e >= T.TYPE_END) ? ((Math.floor((e - T.TYPE_END) / 420) % 2 === 0) ? '1' : '0') : '1';
        }
      } else {
        carets.forEach(function (ca) { ca.style.display = 'none'; });
      }
    }

    if (!swapped && e >= T.GROW_S) {
      swapped = true;
      carets.forEach(function (ca) { ca.style.display = 'none'; });
      carets = [];
      rHeroTitle.innerHTML = FINAL_LOCKUP_HTML;
      rHeroTitle.style.transform = ''; computeLk();
    }

    spreadLines(expoOut(seg(e, T.GROW_S, T.GROW_D)));
    var sc = 0.22 + 0.78 * expoOut(seg(e, T.GROW_S, T.GROW_D));
    rLockWrap.style.transform = 'scale(' + sc + ')';
    setChrome(smooth(seg(e, T.CHROME_S, T.CHROME_D)));
    loadRaf = requestAnimationFrame(loaderTick);
  }

  function unlockScroll() {
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }

  function finishLoaderFinal() {
    loadRaf = null;
    rStage.style.clipPath = 'inset(0 0 0 0)';
    rLockWrap.style.transform = '';
    rHeroTitle.innerHTML = FINAL_LOCKUP_HTML;
    carets = [];
    applyHeroBox(1);
    rCycle.style.display = 'none';
    setChrome(1);
    unlockScroll();
    try { sessionStorage.setItem('siteEntered', 'true'); } catch (e) {}
    updateAll();
  }

  function finishLoader() {
    rStage.style.clipPath = 'inset(0 0 0 0)';
    rLockWrap.style.transform = '';
    applyHeroBox(1);
    rCycle.style.display = 'none';
    setChrome(1);
    unlockScroll();
  }

  function startLoader() {
    if (loadRaf) cancelAnimationFrame(loadRaf);
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    window.scrollTo(0, 0);
    rStage.style.clipPath = 'inset(50% 50% 50% 50%)';
    setChrome(0);
    applyHeroBox(1.18);
    rCycle.style.display = 'block';
    rCycle.style.backgroundImage = 'url("' + CYCLE_IMGS[0] + '")';
    rCycle.style.transform = 'scale(1.18)';
    cyIdx = 0; swapped = false;
    gateReady().then(function () {
      buildLockup();
      rLockWrap.style.transform = 'scale(0.22)';
      t0 = performance.now();
      loadRaf = requestAnimationFrame(loaderTick);
    });
  }

  /* ---------- init ---------- */
  var N = slides.length;
  rPin.style.height = (100 + (2.0 + (N - 1) * 1.0) * 100) + 'vh';
  layoutTitle();
  setSlide(0);
  applyT(0);
  /* title blur removed: letters turn orange on hover instead (.hl) */
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { layoutTitle(); updateAll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layoutTitle(); });
  updateAll();

  // Loader plays on first visit (or when coming back via "Home"), never page-to-page
  var runIt = false;
  try {
    var cameToHome = sessionStorage.getItem('replayLoader') === '1';
    sessionStorage.removeItem('replayLoader');
    if (reduced) runIt = false;
    else runIt = true; /* every visit / reload of the home plays the full intro */
    if (runIt) sessionStorage.setItem('siteEntered', 'true');
  } catch (e) { runIt = false; }
  if (runIt) startLoader(); else finishLoader();
  /* coming back with the browser's back button restores a frozen page: reload so the intro plays again */
  window.addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });
})();

/* ---------- project gallery lightbox (blurred backdrop, film + stills) ---------- */
(function () {
  var F = "'Hero O','PP Neue Montreal','Helvetica Neue',Helvetica,Arial,sans-serif", RED = '#FF2600', M = 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace', EASE = 'cubic-bezier(.16,1,.3,1)';
  var css = ''
  + '.pg{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;visibility:hidden;transition:opacity .5s ' + EASE + ',visibility 0s .5s;color:#fff;font-family:' + F + ';-webkit-font-smoothing:antialiased;padding:clamp(16px,3vh,32px) 0 clamp(12px,2.2vh,24px);box-sizing:border-box}'
  + '.pg.on{opacity:1;visibility:visible;transition:opacity .5s ' + EASE + '}'
  + '.pg.bgon{opacity:1;visibility:visible;transition:none}'
  + '.pg-bg{position:absolute;inset:0;background:#000 linear-gradient(to right,rgba(255,255,255,.08) 1px,transparent 1px) 0 0/8.3333% 100%;cursor:zoom-out}'
  + '.pg-gl{position:absolute;inset:-12%;background-size:cover;background-position:center;filter:blur(70px) saturate(1.5);opacity:0;transition:opacity 1s ease;pointer-events:none;transform:scale(1.1)}.pg-gl.on{opacity:0}.pg-gl{display:none}'
  + '.pg-hd{position:relative;width:min(1280px,92vw);display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin-bottom:clamp(10px,1.8vh,18px);padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,.16)}.pg-hd>div:first-child{display:flex;align-items:baseline;gap:16px;min-width:0}'
  + '.pg-hd>*{opacity:0;transform:translateY(14px);transition:all .9s ' + EASE + '}.pg.on .pg-hd>*{opacity:1;transform:none}.pg.on .pg-hd>*:nth-child(2){transition-delay:.12s}'
  + '.pg-br{display:block;font-weight:700;font-size:12px;letter-spacing:.34em;text-transform:uppercase;color:' + RED + '}'
  + '.pg-tt{display:block;font-family:\'Hero O\',\'PP Neue Montreal\',\'Helvetica Neue\',Helvetica,Arial,sans-serif;font-weight:400;text-transform:uppercase;font-size:clamp(22px,2.3vw,34px);line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:.01em}'
  + '.pg-rt{display:flex;align-items:center;gap:26px;font-family:' + M + ';font-size:11px;letter-spacing:.12em;text-transform:uppercase}.pg-c{opacity:.6;font-variant-numeric:tabular-nums}'
  + '.pg-x{display:grid;place-items:center;background:none;border:0;border-radius:0;padding:0;margin:0;color:rgba(255,255,255,.7);font:inherit;letter-spacing:inherit;text-transform:inherit;cursor:pointer;outline:none;transition:color .2s}.pg-x:hover{color:' + RED + '}.pg-x:focus-visible{outline:1px solid ' + RED + ';outline-offset:6px}.pg-x kbd{font:inherit;border:1px solid rgba(255,255,255,.32);padding:2px 6px;margin-right:9px;color:#fff;transition:border-color .2s}.pg-x:hover kbd{border-color:' + RED + '}'
  + '.pg-st{position:relative;width:100vw;height:min(72vh,860px);flex:0 0 auto;opacity:0;transform:translateY(30px) scale(.97);transition:all 1s .05s ' + EASE + '}.pg.on .pg-st{opacity:1;transform:none}'
  + '.pg-tr{position:absolute;inset:0;display:flex;align-items:center;gap:clamp(12px,2vw,28px);overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;scroll-behavior:smooth;overscroll-behavior:contain;cursor:grab}.pg-tr::-webkit-scrollbar{display:none}.pg-tr.dr{scroll-snap-type:none;scroll-behavior:auto;cursor:grabbing}'
  + '.pg-sl{flex:0 0 auto;height:100%;aspect-ratio:var(--ar,4/5);max-width:90vw;scroll-snap-align:center;position:relative;border-radius:0;overflow:hidden;background:#000;opacity:.32;transform:scale(.96);transition:opacity .6s ' + EASE + ',transform .8s ' + EASE + '}.pg-sl.on{opacity:1;transform:none}'
  + '.pg-sl img,.pg-sl video{width:100%;height:100%;object-fit:cover;display:block;user-select:none;-webkit-user-drag:none;pointer-events:none}.pg-sl video{pointer-events:auto;cursor:pointer;object-fit:contain;background:#000}'
  + '.pg-big{position:absolute;left:50%;top:50%;width:auto;height:auto;display:block;padding:0;border:0;background:none;color:#fff;filter:drop-shadow(0 0 14px rgba(0,0,0,.55));line-height:0;font-family:' + M + ';font-size:11px;letter-spacing:.18em;text-transform:uppercase;opacity:0;transform:translate(-50%,-44%);transition:all .45s ' + EASE + ';pointer-events:none}.pg-sl.pa .pg-big{opacity:1;transform:translate(-50%,-50%)}'
  + '.pg-vc{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;gap:26px;padding:13px 22px;background:#000;font-family:' + M + ';font-size:11px;letter-spacing:.12em;text-transform:uppercase;opacity:0;transition:opacity .35s}.pg-sl:hover .pg-vc,.pg-sl.pa .pg-vc{opacity:1}'
  + '.pg-vc button{background:none;border:0;color:#fff;cursor:pointer;padding:0;font:inherit;letter-spacing:inherit;text-transform:inherit;opacity:.85;min-width:0;transition:color .2s}.pg-vc button:hover{opacity:1;color:' + RED + '}'
  + '.pg-tm{font-variant-numeric:tabular-nums;min-width:92px;opacity:.7}'
  + '.pg-pr{flex:1;height:18px;display:flex;align-items:center;cursor:pointer}.pg-pr b{position:relative;display:block;width:100%;height:1px;background:rgba(255,255,255,.3)}.pg-pr i{position:absolute;left:0;top:-0.5px;bottom:-0.5px;width:0;background:' + RED + '}'
  + '.pg-ar{position:absolute;top:50%;width:auto;height:auto;margin:0;padding:18px 4px;border:0;border-radius:0;background:none;color:rgba(255,255,255,.65);font-family:' + M + ';font-size:11px;letter-spacing:.2em;text-transform:uppercase;writing-mode:vertical-rl;cursor:pointer;z-index:3;transition:color .25s,opacity .3s}.pg-ar:hover{color:' + RED + '}.pg-ar[disabled]{opacity:0;pointer-events:none}.pg-pv{left:1.5vw;transform:translateY(-50%) rotate(180deg)}.pg-nx{right:1.5vw;transform:translateY(-50%)}'
  + '.pg-ft{position:relative;width:min(1280px,92vw);margin-top:clamp(12px,2vh,20px);display:flex;flex-direction:column;gap:6px;opacity:0;transform:translateY(16px);transition:all .9s .2s ' + EASE + '}.pg.on .pg-ft{opacity:1;transform:none}.pg-cap{display:grid;grid-template-columns:1fr auto 1fr;align-items:baseline;font-family:' + M + ';font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.5)}.pg-cap b{font-weight:400;color:#fff}.pg-cap span:last-child{text-align:right}'
  + '.pg-sg{display:flex;gap:6px}.pg-sgb{flex:1;height:22px;background:none;border:0;padding:0;position:relative;cursor:pointer}'
  + '.pg-sgb:before{content:"";position:absolute;left:0;right:0;top:11px;height:1px;background:rgba(255,255,255,.22);transition:background .3s,height .3s,top .3s}'
  + '.pg-sgb.pas:before{background:rgba(255,255,255,.5)}.pg-sgb.on:before{background:' + RED + ';height:2px;top:10px}.pg-sgb:hover:before{background:#fff}'
  + '.pg-pvw{position:absolute;bottom:28px;left:50%;width:136px;aspect-ratio:16/10;border-radius:0;background:#111 center/cover no-repeat;box-shadow:0 0 0 1px rgba(255,255,255,.35);opacity:0;transform:translate(-50%,6px);transition:all .3s ' + EASE + ';pointer-events:none;z-index:5}'
  + '.pg-sgb:hover .pg-pvw{opacity:1;transform:translate(-50%,0)}.pg-sgb:first-child .pg-pvw{left:0;transform:translate(0,6px)}.pg-sgb:first-child:hover .pg-pvw{transform:none}.pg-sgb:last-child .pg-pvw{left:auto;right:0;transform:translate(0,6px)}.pg-sgb:last-child:hover .pg-pvw{transform:none}'
  + '.pg-ixb:hover{transform:none}'
  + '.pg-ix{position:absolute;inset:0;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(130px,16vw,230px),1fr));gap:10px;align-content:start;padding:4px calc((100vw - min(1280px,92vw)) / 2);opacity:0;pointer-events:none;transition:opacity .35s;z-index:4;scrollbar-width:none}.pg-ix::-webkit-scrollbar{display:none}'
  + '.pg.ix .pg-ix{opacity:1;pointer-events:auto}'
  + '.pg-ic{aspect-ratio:16/11;border:0;padding:0;border-radius:0;background:#111 center/cover no-repeat;position:relative;cursor:pointer;opacity:0;transform:translateY(18px);transition:opacity .6s ' + EASE + ',transform .7s ' + EASE + ';transition-delay:calc(var(--i) * 28ms);outline:1px solid transparent;outline-offset:0}'
  + '.pg.ix .pg-ic{opacity:1;transform:none}.pg-ic:hover{outline-color:' + RED + ';transition-delay:0s}.pg-ic span{color:#fff;position:absolute;left:0;bottom:0;padding:3px 7px;background:#000;font-family:' + M + ';font-size:10px;letter-spacing:.14em}'
  + '.pg-ic.fl:after{color:#fff;content:none;position:absolute;right:0;top:0;margin:0;padding:3px 7px;border:0;background:#000;font-family:' + M + ';font-size:10px;letter-spacing:.14em;filter:none}'
  + '.pg-tr{transition:opacity .4s,transform .5s ' + EASE + '}.pg.ix .pg-tr{opacity:0;transform:scale(.96);pointer-events:none}.pg.ix .pg-ar{opacity:0;pointer-events:none}'
  + '.pg-hint{font-size:10px;letter-spacing:.14em;text-transform:uppercase;opacity:.5;text-align:center;white-space:nowrap;transition:opacity 1s}.pg-hint.off{opacity:0}'
  + '.pg.solo .pg-sg,.pg.solo .pg-ar,.pg.solo .pg-c,.pg.solo .pg-hint,.pg.solo .pg-ixb{display:none}.pg.solo .pg-st{height:min(74vh,880px)}'
  + '.pg.dip .pg-tr{justify-content:center;overflow-x:hidden;cursor:default}.pg.dip .pg-sl{opacity:.72;transform:none}.pg.dip .pg-sl.on{opacity:1}.pg.dip .pg-ar,.pg.dip .pg-sg,.pg.dip .pg-c,.pg.dip .pg-ixb,.pg.dip .pg-hint{display:none}'
  + '@media(max-width:700px){.pg.dip .pg-tr{overflow-x:auto;justify-content:flex-start}.pg-st{height:62vh}.pg-tt{font-size:20px}.pg-hd>div:first-child{flex-direction:column;gap:4px}.pg-ar,.pg-hint{display:none}.pg-cap{grid-template-columns:1fr auto}.pg-sl{max-width:86vw}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var IC = {
    play: 'Play', pause: 'Pause', vol: 'Mute', mute: 'Unmute', fs: 'Fullscreen',
    bp: '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=".6" stroke-linejoin="miter"><path d="M7 4v16l13-8z"/></svg>',
    grid: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><rect x="3.5" y="3.5" width="7" height="7"/><rect x="13.5" y="3.5" width="7" height="7"/><rect x="3.5" y="13.5" width="7" height="7"/><rect x="13.5" y="13.5" width="7" height="7"/></svg>', x: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M4 4l16 16M20 4L4 20"/></svg>', l: 'Prev', r: 'Next'
  };

  var bgPaused = [], root, track, thumbs, cnt, glows, gi = 0, idx = 0, items = [], slides = [], prevFocus, onKey, ticking, wheelT = 0;

  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function tm(s) { s = Math.max(0, s | 0); return Math.floor(s / 60) + ':' + p2(s % 60); }
  function vid() { return track && slides[idx] && slides[idx].querySelector('video'); }

  function setAr(sl, w, h) { sl._ar = w / h; sl.style.setProperty('--ar', w + ' / ' + h); }
  function center() {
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
    if (c1) { c1.innerHTML = '<b>Fig. ' + p2(idx + 1) + '</b> — ' + (items[idx].film ? 'Film' : 'Still'); c2.textContent = ''; }
    slides.forEach(function (s, k) { s.classList.toggle('on', k === idx); });
    for (var k = 0; k < thumbs.children.length; k++) { thumbs.children[k].classList.toggle('on', k === idx); thumbs.children[k].classList.toggle('pas', k < idx); }
    root.querySelector('.pg-pv').disabled = idx === 0;
    root.querySelector('.pg-nx').disabled = idx === items.length - 1;
    slides.forEach(function (s, k) { var v = s.querySelector('video'); if (v && k !== idx && !v.paused) v.pause(); });
    glow(items[idx].poster || items[idx].src);
  }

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
    sl.querySelector('.pg-fs').onclick = function () { var el = sl; (el.requestFullscreen || el.webkitRequestFullscreen || function () {}).call(el); };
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
    if (on) { var v = vid(); if (v && !v.paused) v.pause(); }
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
    root = document.createElement('div'); root.className = 'pg'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', title);
    root.innerHTML = '<div class="pg-bg"></div><div class="pg-gl"></div><div class="pg-gl"></div>'
      + '<div class="pg-hd"><div>' + (brand ? '<span class="pg-br">' + brand + '</span>' : '') + '<span class="pg-tt">' + title + '</span></div>'
      + '<div class="pg-rt"><span class="pg-c"></span><button class="pg-x pg-ixb" type="button" aria-label="Index">' + IC.grid + '</button><button class="pg-x pg-cl" type="button" aria-label="Close">' + IC.x + '</button></div></div>'
      + '<div class="pg-st"><div class="pg-tr"></div><button class="pg-ar pg-pv" type="button" aria-label="Previous">' + IC.l + '</button><button class="pg-ar pg-nx" type="button" aria-label="Next">' + IC.r + '</button></div>'
      + '<div class="pg-ft"><div class="pg-cap"><span class="pg-c1"></span><span class="pg-hint">// ← → navigate · space play · esc close</span><span class="pg-c2"></span></div><div class="pg-sg"></div></div>';
    document.body.appendChild(root);
    var cur = curtain(ctx); root._cur = cur;
    bgPaused = []; document.querySelectorAll('video').forEach(function (v) { if (!root.contains(v) && v.id !== 'heroVideo' && !v.paused) { bgPaused.push(v); v.pause(); } });
    var ix = document.createElement('div'); ix.className = 'pg-ix'; root.querySelector('.pg-st').appendChild(ix);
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
        im.onload = function () { sl._dim = im.naturalWidth + '×' + im.naturalHeight; setAr(sl, im.naturalWidth, im.naturalHeight); center(); if (k === idx) go(idx, true); };
        im.src = it.src; sl.appendChild(im);
      }
      track.appendChild(sl); slides.push(sl);
      var th = it.film ? it.poster : it.src;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pg-sgb'; b.setAttribute('aria-label', 'Go to ' + (k + 1));
      b.innerHTML = '<span class="pg-pvw" style="background-image:url(' + th + ')"></span>';
      b.onclick = function () { go(k); }; thumbs.appendChild(b);
      var c = document.createElement('button'); c.type = 'button'; c.className = 'pg-ic' + (it.film ? ' fl' : ''); c.style.setProperty('--i', k); c.style.backgroundImage = 'url(' + th + ')';
      c.innerHTML = '<span>' + p2(k + 1) + '</span>'; c.setAttribute('aria-label', 'Open ' + (k + 1));
      c.onclick = function () { ixToggle(false); go(k, true); }; ix.appendChild(c);
    });
    items.forEach(function (it, k) { if (!it.film) return; var po = new Image(); po.onload = function () { setAr(slides[k], po.naturalWidth, po.naturalHeight); center(); go(idx, true); }; po.src = it.poster; });
    root.querySelector('.pg-bg').onclick = root.querySelector('.pg-cl').onclick = function () { close(); };
    root.querySelector('.pg-ixb').onclick = function () { ixToggle(); };
    var hint = root.querySelector('.pg-hint'); setTimeout(function () { hint.classList.add('off'); }, 5000);
    root.querySelector('.pg-pv').onclick = function () { go(idx - 1); };
    root.querySelector('.pg-nx').onclick = function () { go(idx + 1); };
    track.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        ticking = false; if (!track) return;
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
      var t = e.target; if (t === track || t === track.parentNode || t === root) close();
    });
    root._rm = function () { window.removeEventListener('pointermove', pm); window.removeEventListener('pointerup', pu); window.removeEventListener('resize', center); };
    root.addEventListener('wheel', function (e) {
      if (root.classList.contains('ix')) return; e.preventDefault(); var n = Date.now(); if (n - wheelT < 450) return;
      var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (Math.abs(d) < 8) return;
      wheelT = n; go(idx + (d > 0 ? 1 : -1));
    }, { passive: false });
    window.addEventListener('resize', center);
    onKey = function (e) {
      if (e.key === 'Escape') { if (document.fullscreenElement) return; if (root.classList.contains('ix')) ixToggle(false); else close(); }
      else if (e.key === 'i' || e.key === 'I') { ixToggle(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); }
      else if (e.key === ' ' && slides[idx] && slides[idx]._toggle) { e.preventDefault(); slides[idx]._toggle(); }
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
      var v = vid(); if (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      root.querySelector('.pg-cl').focus({ preventScroll: true });
    }); });
  }

  function close(quick) {
    if (!root) return;
    var r = root; root = null;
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

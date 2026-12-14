/* Home page: intro loader, pinned hero, scroll-driven split reveals, title blur on hover */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var rPin = $('pin'), rStage = $('stage'), rHeroBg = $('heroBg'), rCycle = $('cycle');
  var rHeroContent = $('heroContent'), rEyebrow = $('eyebrow'), rLockWrap = $('lockWrap');
  var rHeroTitle = $('heroTitle'), rBottomBar = $('bottomBar'), rNav = $('nav'), rBgTitle = $('bgTitle'), bgFs = 0;
  var rBgInner = rBgTitle && rBgTitle.firstElementChild, loading = false;
  var rReveal = $('reveal'), rCur = $('cur'), rNext = $('next');
  var rILT = $('ilt'), rILB = $('ilb'), rIRT = $('irt'), rIRB = $('irb');
  var rEyeCur = $('eyeCur'), rTitleCur = $('titleCur'), rCtaCur = $('ctaCur');
  var rEyeNext = $('eyeNext'), rTitleNext = $('titleNext'), rCtaNext = $('ctaNext');

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* the pinned stage is 100vh (static). window.innerHeight changes every time a phone's toolbar shows/hides mid-scroll, which used to shift the
     scroll maths by a whole project. All scroll + layout maths now uses the stage height instead (equal to innerHeight on desktop). */
  function stageH() { return (rStage && rStage.offsetHeight) || window.innerHeight; }
  var heroVideo = $('heroVideo');
  if (reduced && heroVideo) { heroVideo.removeAttribute('autoplay'); heroVideo.pause(); }

  /* the hero loop never stops: resume on any pause / stall / end */
  /* portrait phones: lighter 9:16 crop of the hero (same framing as the cover crop); swaps back when the screen is no longer a portrait phone */
  function heroFit() {
    var hs = heroVideo && heroVideo.querySelector('source'); if (!hs) return;
    var want = (window.innerWidth < 640 && window.innerWidth / window.innerHeight <= 0.8) ? 'hero-m.mp4' : 'hero.mp4';
    var was = hs.getAttribute('src'), now = was.replace(/hero(-m)?\.mp4$/, want);
    if (now !== was) { hs.setAttribute('src', now); heroVideo.load(); }
  }
  heroFit();
  if (window.matchMedia) { var mqHero = window.matchMedia('(max-width: 639px) and (max-aspect-ratio: 4/5)'); if (mqHero.addEventListener) mqHero.addEventListener('change', heroFit); else if (mqHero.addListener) mqHero.addListener(heroFit); }
  var heroCovered = false; /* once the first card covers the hero, stop decoding it */
  if (heroVideo && !reduced) {
    heroVideo.loop = true;
    var keep = function () { if (heroCovered) return; if (heroVideo.paused || heroVideo.ended) { var q = heroVideo.play(); if (q && q.catch) q.catch(function () {}); } };
    ['pause', 'ended', 'stalled', 'suspend', 'waiting', 'emptied'].forEach(function (ev) { heroVideo.addEventListener(ev, keep); });
    setInterval(keep, 1000);
    document.addEventListener('visibilitychange', keep);
  }

  var slides = [
    { clips: ['p8l','p8r'], eyebrow: ['TAO'], title: 'Year of<br>The Goat', accentColor: 'var(--accent)', status: 'view-project', link: '#', gallery: { dir: 'tao/', video: 'full.mp4', poster: 'full.webp', n: 23 } },
    { clips: ['p9l','p9r'], eyebrow: ['Nescafé'], title: 'Coffee<br>Stamp', accentColor: 'var(--accent)', status: 'view-project', link: '#', gallery: { dir: 'coffee/', video: 'full.mp4', poster: 'full.webp', n: 18 } },
    { clips: ['p1l','p1r'], eyebrow: ['HyperMD'], title: 'Urban<br>Movement', accentColor: 'var(--accent)', status: 'view-project', link: '#', gallery: { dir: 'films/', video: 'p1.mp4', poster: 'p1.webp', n: 0 } },
    { clips: ['p2l','p2r'], eyebrow: ['Branday'], title: 'The<br>Elevator', accentColor: 'var(--accent)', status: 'view-project', link: '#', gallery: { dir: 'elevator/', videos: [{ video: 'p2.mp4', poster: 'p2.webp' }, { video: 'short.mp4', poster: 'short.webp' }], n: 7 } },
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
  /* phones: lighter clips, and only the left layer (the right ones are not visible on mobile) */
  function lite() { return window.innerWidth < 640; }
  function setVid(v, name) {
    if (!v || v.getAttribute('data-clip') === name) return;
    v.setAttribute('data-clip', name);
    var small = lite();
    if (small && /r$/.test(name)) { if (v.getAttribute('src')) { v.pause(); v.removeAttribute('src'); v.removeAttribute('poster'); v.load(); } v.style.display = 'none'; return; }
    v.style.display = '';
    v.poster = 'img/' + name + '.webp';
    v.src = (small ? 'video/m/' : 'video/') + name + '.mp4';
    v.muted = true; v.loop = true;
    if (reduced) { v.pause(); return; }
    /* shared clock: clips keep "playing" while off-screen, so swapping never restarts them */
    var sync = function () { if (isFinite(v.duration) && v.duration > 0) { try { v.currentTime = ((performance.now() - CLOCK0) / 1000) % v.duration; } catch (e) {} } };
    v.addEventListener('loadedmetadata', sync, { once: true });
    var p = v.play(); if (p && p.catch) p.catch(function () {});
    /* phones: once the first frames are decoded, rest while the reveal is still below the fold (resumes by itself when it rises) */
    if (small) v.addEventListener('playing', function () { if (lite() && !revealShown) v.pause(); }, { once: true });
  }

  function fill(eye, title, cta, imgL, imgR, s) {
    eye.innerHTML = ''; /* brand labels hidden on the home (kept in slide data) */ eye.style.color = '#f2f1ee';
    title.innerHTML = (function(t){var p=t.split('<br>');return p.length<2?t:'<span class="tf-a" style="display:block">'+p[0]+'</span><span style="display:block">'+p[1]+'</span>';})(s.title); title.style.color = s.accentColor; wrapChars(title);
    (function () { var L = title.parentElement, q = function (c) { return L.querySelector('.' + c); }, ix = slides.indexOf(s) + 1, pad = function (n) { return (n < 10 ? '0' : '') + n; };
      if (q('cv-tl')) q('cv-tl').textContent = s.title.replace('<br>', ' ');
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
    /* phones: pull the clips two and three projects ahead into the HTTP cache, so a card never enters showing only its still */
    if (lite() && !reduced) setTimeout(function () { for (var k = i + 2; k <= i + 3 && k < N; k++) warmClip(slides[k]); }, 400);
  }
  var warmed = {};
  function warmClip(s) {
    if (!s || !s.clips || !window.fetch) return;
    var u = 'video/m/' + s.clips[0] + '.mp4'; if (warmed[u]) return; warmed[u] = 1;
    try { fetch(u, { cache: 'force-cache' }).then(function (r) { return r.arrayBuffer(); }).catch(function () {}); } catch (e) {}
  }

  /* crossing the phone breakpoint (rotation): reload the clips that fit the new size */
  if (window.matchMedia) {
    var mqLite = window.matchMedia('(max-width: 639px)');
    var onLite = function () { [rILT, rILB, rIRT, rIRB].forEach(function (v) { v.removeAttribute('data-clip'); }); if (cur >= 0) setSlide(cur); updateAll(); };
    if (mqLite.addEventListener) mqLite.addEventListener('change', onLite); else if (mqLite.addListener) mqLite.addListener(onLite);
  }
  /* posters are tiny: fetch them all once the page is idle, so a card never enters empty */
  function warmPosters() {
    var names = [];
    slides.forEach(function (s) { if (s.clips) { names.push(s.clips[0]); if (!lite()) names.push(s.clips[1]); } });
    (function next() { var n = names.shift(); if (!n) return; var im = new Image(); im.onload = im.onerror = function () { setTimeout(next, 60); }; im.src = 'img/' + n + '.webp'; })();
  }
  if (document.readyState === 'complete') setTimeout(warmPosters, 800); else window.addEventListener('load', function () { setTimeout(warmPosters, 800); });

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
  /* mobile name: NICO and PEREZ each span the full width; the window takes the height the screen has left (window is centred, name peeks out above/below it) */
  var nameR = { n: 2.26, p: 2.9 };
  function nameGeo(vw, vh) {
    var hp = Math.min(56, Math.max(20, vw * 0.04)), k = 0.32, a = 0.8 * (1 - k), aw = (vw - 2 * hp) * 0.985;
    var Wr = vw * 0.68, Hmax = Math.min(Wr * 1.25, vh * 0.72), Hmin = Math.min(Wr * 0.75, vh * 0.42);
    var topS = Math.min(86, Math.max(66, vh * 0.095)) + 22, botS = 58, up = vh / 2 - topS, dn = vh / 2 - botS;
    var fsN = aw / nameR.n, fsP = aw / nameR.p, s = 1;
    if (2 * Math.min(up - a * fsN, dn - a * fsP) < Hmin) s = Math.max(0.35, Math.min((up - Hmin / 2) / (a * fsN), (dn - Hmin / 2) / (a * fsP)));
    fsN *= s; fsP *= s;
    var H = Math.max(Math.min(Hmin * 0.8, 48), Math.min(Hmax, 2 * Math.min(up - a * fsN, dn - a * fsP)));
    return { H: H, fsN: fsN, fsP: fsP, hp: hp, a: a };
  }
  function boxAt(p, vw, vh) {
    var lw0 = Math.min(240, vw * 0.18), lh0 = lw0 / 1.53;
    var W = lw0 + (vw - lw0) * p, H;
    if (vw < 640) {
      var Wr = vw * 0.68, Hr = nameGeo(vw, vh).H;
      W = p <= 0.44 ? lw0 + (Wr - lw0) * (p / 0.44) : Wr + (vw - Wr) * ((p - 0.44) / 0.56);
      H = p <= 0.44 ? lh0 + (Hr - lh0) * (p / 0.44) : Hr + (vh - Hr) * ((p - 0.44) / 0.56);
    } else {
      /* desktop: the window rests wide, then opens to the full viewport */
      var H0 = (lw0 + (vw - lw0) * 0.44) * 9 / 21, Wd = lw0 + (vw - lw0) * 0.68; /* rests wide and low: about 3.3:1 */
      if (vh < 560) H0 = Math.min(H0, vh * 0.34); /* short landscape phones: keep room for the name above and below the window */
      W = p <= 0.44 ? lw0 + (Wd - lw0) * (p / 0.44) : Wd + (vw - Wd) * ((p - 0.44) / 0.56);
      H = p <= 0.44 ? lh0 + (H0 - lh0) * (p / 0.44) : H0 + (vh - H0) * ((p - 0.44) / 0.56);
    }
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
      cardL.style.boxShadow = '0 -20px 60px rgba(0,0,0,.5)'; /* constant: no per-frame shadow repaint */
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

  /* autoplay hardening: iOS Low Power Mode / in-app webviews / 'invisible autoplay' rules can refuse play(). Retry on every cue we get (visibility, readiness, any tap), never show a Play button */
  var revealShown = false;
  function wantPlay(v) {
    if (!v || reduced || v.style.display === 'none') return false;
    if (v === heroVideo) return !heroCovered;
    if (!v.getAttribute('src')) return false;
    return lite() ? revealShown : true;
  }
  function nudge() {
    if (document.hidden || document.querySelector('.pg')) return;
    [heroVideo, rILT, rILB, rIRT, rIRB].forEach(function (v) { if (v && v.paused && wantPlay(v)) { v.muted = true; var q = v.play(); if (q && q.catch) q.catch(function () {}); } });
  }
  function clipsSync() { if (revealShown) nudge(); else if (lite()) [rILT, rILB, rIRT, rIRB].forEach(function (v) { if (v && !v.paused) v.pause(); }); }
  function updateAll() {
    if (loading) return;
    var vw = window.innerWidth, vh = stageH();
    var top = rPin.getBoundingClientRect().top + window.scrollY;
    var N = slides.length;
    var TRAVEL_HERO = 2.0, TRAVEL_SLIDE = 1.0;
    var totalTravel = TRAVEL_HERO + (N - 1) * TRAVEL_SLIDE;
    var g = (window.scrollY - top) / (totalTravel * vh);
    g = Math.max(0, Math.min(1, g));

    var aFrac = TRAVEL_HERO / totalTravel;
    var a = Math.max(0, Math.min(1, g / aFrac));
    var e = a * a * (3 - 2 * a);
    var shownNow = e > 0.001; if (shownNow !== revealShown) { revealShown = shownNow; clipsSync(); }
    if (heroVideo && !reduced) {
      var cov = e >= 0.999;
      if (cov !== heroCovered) { heroCovered = cov; if (cov) heroVideo.pause(); else { var qh = heroVideo.play(); if (qh && qh.catch) qh.catch(function () {}); } }
    }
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
  function zone() { var vh = stageH(), top = rPin.getBoundingClientRect().top + window.scrollY; return { vh: vh, a: top + 2 * vh, b: top + (2 + slides.length - 1) * vh }; }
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
    if (!snapping) { if (snapT === null) k0 = Math.round((window.scrollY - zone().a) / stageH()); clearTimeout(snapT); snapT = setTimeout(snapRun, 140); }
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = null; updateAll(); });
  }

  /* ---------- intro loader ---------- */
  var HERO_IMGS = ['img/hero-poster.webp', 'img/lighthouse.webp'];
  var CYCLE_IMGS = ['img/closeup.webp', 'img/neon.webp', 'img/collective.webp', 'img/portrait.webp', 'img/azure.webp'];
  var LK_LINES = [['N', 'I', 'C', 'O'], ['P', 'E', 'R', 'E', 'Z']];
  var GLYPHS = "/\\|:;<>=+*#%&@ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  /* intro: the name types in small and tight at the centre, grows and spreads to its corners; a beat later the video window opens from a slit */
  var TL = (function () {
    var TYPE_START = 380, STEP = 78, LAND = 190, N = 9;
    var TYPE_END = TYPE_START + N * STEP + LAND;
    return {
      TYPE_START: TYPE_START, STEP: STEP, LAND: LAND, N: N, TYPE_END: TYPE_END, SWAP: TYPE_END + 140,
      GROW_S: 1000, GROW_D: 1950,
      WIN_S: 1620, WIN_D: 1500, FLASH_D: 640,
      CHROME_S: 2750, CHROME_D: 620, END: 3450,
      WIN_A: 680, BK_IN: 140, BK_OUT: 2480, BK_OUTD: 640
    };
  })();

  function seg(e, s, d) { return Math.max(0, Math.min(1, (e - s) / d)); }
  function expoOut(t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  function expoInOut(t) { if (t <= 0) return 0; if (t >= 1) return 1; return t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2; }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function easeQ(t) { return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; }

  var rHf = document.querySelector('.hf'), rHfRules = rHf ? rHf.querySelectorAll('.hf-r') : [];
  function setChrome(v) {
    var s = String(v);
    rEyebrow.style.opacity = s; rNav.style.opacity = s; rBottomBar.style.opacity = s;
    if (rHf) { rHf.style.opacity = s; for (var i = 0; i < rHfRules.length; i++) rHfRules[i].style.transform = 'scaleX(' + easeQ(v) + ')'; }
  }

  var FINAL_LOCKUP_HTML = (function(){var L=function(t){return t.split('').map(function(c){return '<span class="hl">'+c+'</span>';}).join('');};return '<span class="tf-a" style="display:block;align-self:center;">'+L('NICO')+'</span><span style="display:block;align-self:center;">'+L('PEREZ')+'</span>';})();

  /* name sits in the corners of the video box: NICO top-left, PEREZ bottom-right */
  var sc0 = 0.22;
  function layoutTitle() {
    var vw = window.innerWidth, padX = Math.min(56, Math.max(20, vw * 0.04));
    var m = document.createElement('span'), hs = getComputedStyle(rHeroTitle);
    m.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;text-transform:uppercase;font-size:100px;letter-spacing:-0.02em;font-kerning:normal;font-family:' + hs.fontFamily;
    m.textContent = 'NICOPEREZ'; document.body.appendChild(m); var w100 = m.getBoundingClientRect().width; document.body.removeChild(m);
    {
      /* the giant orange name sits BEHIND the video window, on every screen: NICO peeks out above it (left), PEREZ below it (right) */
      var vh = stageH(), bt = rBgInner, small = vw < 640;
      if (bt) {
        var mcss = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;text-transform:uppercase;font-size:100px;letter-spacing:-0.02em;font-kerning:normal;font-family:' + hs.fontFamily;
        var meas = function (txt) { var e = document.createElement('span'); e.style.cssText = mcss; e.textContent = txt; document.body.appendChild(e); var w = e.getBoundingClientRect().width; document.body.removeChild(e); return w; };
        var wP2 = meas('PEREZ'); nameR.p = wP2 / 100; nameR.n = meas('NICO') / 100;
        var bx = boxAt(0.44, vw, vh), H = bx.H, bsx = bt.style, kHide = small ? 0.32 : 0.45, hp = padX, fsB, hb, topY;
        if (small) {
          var G = nameGeo(vw, vh);
          fsB = G.fsP; hb = H + G.a * (G.fsN + G.fsP); topY = vh / 2 - H / 2 - G.a * G.fsN; hp = G.hp;
          bsx.setProperty('--fsN', G.fsN + 'px');
        } else {
          var topM = Math.min(86, Math.max(66, vh * 0.095)) + 40, vis = Math.max(40, (vh - H) / 2 - topM);
          fsB = Math.min(vis / ((1 - kHide) * 0.8), vw * 0.3, (vw - 2 * hp) * 0.985 / (wP2 / 100));
          if (vh < 560) fsB = Math.min(fsB, Math.max(56, (vh - H - 2 * 92) / (1.6 * (1 - kHide)))); /* never climb into the header labels */
          hb = H + 1.6 * fsB * (1 - kHide); topY = (vh - hb) / 2;
          bsx.removeProperty('--fsN');
        }
        bgFs = fsB;
        sc0 = Math.max(0.16, Math.min(0.5, Math.min(340, vw * 0.45) / (wP2 / 100 * fsB)));
        bsx.left = hp + 'px'; bsx.width = (vw - 2 * hp) + 'px'; bsx.top = topY + 'px'; bsx.height = hb + 'px'; bsx.fontSize = fsB + 'px';
      }
    }
  }

  var FINAL_DESK_HTML = '<span>NICO</span><span>PEREZ</span>';
  function isDesk() { return !!rBgInner; }
  /* the two-line name for this layout: the element that holds the lines, and the one that is scaled while it grows */
  var ldDesk = false, lkE = rHeroTitle, lsE = rLockWrap;
  function finalTitle() {
    carets = [];
    if (isDesk()) { rBgInner.innerHTML = FINAL_DESK_HTML; rBgInner.style.transform = ''; rBgTitle.style.opacity = '1'; }
    else { rHeroTitle.innerHTML = FINAL_LOCKUP_HTML; rLockWrap.style.transform = ''; }
  }

  var chars = [], carets = [], loadRaf = null, t0 = 0, cyIdx = 0, swapped = false;

  function buildLockup() {
    lkE.innerHTML = '';
    chars = []; carets = [];
    LK_LINES.forEach(function (chs, li) {
      var line = document.createElement('span');
      line.style.cssText = 'position:relative; display:block;';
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
      lkE.appendChild(line);
    });
    chars.forEach(function (c) { var w = c.el.offsetWidth; c.w = w; c.el.style.width = w + 'px'; c.el.style.visibility = 'hidden'; });
    /* while it is typed the two lines sit close together at the centre; they spread to their corners as the name grows */
    computeLk();
    spreadLines(0, 0);
  }
  var lk = [];
  function computeLk() {
    lk = [];
    var fs = parseFloat(lkE.style.fontSize) || 0, W = lkE.offsetWidth, hh = lkE.offsetHeight;
    var d = Math.max(0, (hh - 0.8 * fs) / 2 - (parseFloat(getComputedStyle(lkE).paddingTop) || 0) - 0.5 * fs);
    Array.prototype.slice.call(lkE.children, 0, 2).forEach(function (el, i) {
      var cx = el.offsetLeft + el.offsetWidth / 2;
      lk[i] = { tx: W / 2 - cx, ty: i === 0 ? d : -d };
    });
  }
  /* p0 / p1: spread progress of the first / second line (0 = tight at the centre, 1 = in its corner) */
  function spreadLines(p0, p1) {
    Array.prototype.slice.call(lkE.children, 0, 2).forEach(function (el, i) {
      var k = lk[i], p = i === 0 ? p0 : p1; if (!k) return;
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
    var vw = window.innerWidth, vh = stageH();
    rHeroBg.style.transform = 'none';
    var ph = rHeroBg.firstElementChild;
    if (reduced) { rHeroBg.style.clipPath = 'inset(0 0 0 0)'; if (ph) ph.style.transform = 'none'; return; }
    var lw0 = Math.min(240, vw * 0.18), lh0 = lw0 / 1.53;
    var bx = boxAt(0.44, vw, vh), W = bx.W, H = bx.H;
    var ix = ((vw - W) / 2) / vw * 100, iy = ((vh - H) / 2) / vh * 100;
    rHeroBg.style.clipPath = 'inset(' + iy + '% ' + ix + '% ' + iy + '% ' + ix + '%)';
    if (ph) ph.style.transform = 'scale(' + (Math.max(W / vw, H / vh) * push) + ')';
  }

  /* viewfinder corners: they snap in around the centre, hold the small video, and fade out while it grows */
  var rBkt = document.getElementById('bkt');
  function bkDims(vw) { var w0 = Math.min(vw * 0.78, vw < 640 ? 300 : 440); return { m: Math.max(10, Math.min(18, vw * 0.011)), w0: w0, h0: w0 * 0.58 }; }
  /* the window opens in two beats: first from a slit to the framed size, then it grows to its resting box */
  function winProg(e) {
    var T = TL, vw = window.innerWidth, vh = stageH(), bx = boxAt(0.44, vw, vh), d = bkDims(vw);
    var wA = Math.min(1, (d.w0 - 2 * d.m) / bx.W), hA = Math.min(1, (d.h0 - 2 * d.m) / bx.H);
    var a = seg(e, T.WIN_S, T.WIN_A), ah = seg(e, T.WIN_S + 70, T.WIN_A - 70), b = seg(e, T.WIN_S + T.WIN_A, T.WIN_D - T.WIN_A);
    var oc = function (t) { return 1 - Math.pow(1 - t, 3); }, io = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    return { w: wA * oc(a) + (1 - wA) * io(b), h: hA * oc(ah) + (1 - hA) * io(b) };
  }
  function setBrackets(e, wh) {
    if (!rBkt) return;
    var vw = window.innerWidth, vh = stageH(), bx = boxAt(0.44, vw, vh), T = TL, d = bkDims(vw);
    var bw = Math.max(d.w0, bx.W * wh.w + 2 * d.m), bh = Math.max(d.h0, bx.H * wh.h + 2 * d.m);
    var inn = seg(e, T.BK_IN, 460), out = seg(e, T.BK_OUT, T.BK_OUTD);
    rBkt.style.opacity = String(Math.min(1, inn * 1.5) * (1 - smooth(out)));
    rBkt.style.width = bw + 'px'; rBkt.style.height = bh + 'px';
    rBkt.style.left = ((vw - bw) / 2) + 'px'; rBkt.style.top = ((vh - bh) / 2) + 'px';
    rBkt.style.transform = 'scale(' + (1 + 0.16 * (1 - expoOut(inn))) + ')';
  }

  /* video window: wp / hp = share of its resting width / height that is open, push = zoom of the picture inside it */
  function setWindow(wp, hp, push) {
    var vw = window.innerWidth, vh = stageH(), bx = boxAt(0.44, vw, vh), W = bx.W, H = bx.H;
    var Wc = W * wp, Hc = H * hp, sc = Math.max(W / vw, H / vh) * push, ph = rHeroBg.firstElementChild;
    var ix = ((vw - Wc) / 2) / vw * 100, iy = ((vh - Hc) / 2) / vh * 100;
    rHeroBg.style.transform = 'none';
    rHeroBg.style.clipPath = 'inset(' + iy + '% ' + ix + '% ' + iy + '% ' + ix + '%)';
    if (ph) ph.style.transform = 'scale(' + sc + ')';
    /* the flashing stills are scaled themselves, so their clip is taken before the scale */
    var cx = ((vw - Wc / sc) / 2) / vw * 100, cy = ((vh - Hc / sc) / 2) / vh * 100;
    rCycle.style.clipPath = 'inset(' + cy + '% ' + cx + '% ' + cy + '% ' + cx + '%)';
    rCycle.style.transform = 'scale(' + sc + ')';
  }

  function loaderTick(now) {
    var e = now - t0, T = TL;
    if (e >= T.END) { finishLoaderFinal(); return; }

    /* 1. the video window opens from a slit a beat after the name starts to grow; the picture pulls back as it opens */
    var wh = winProg(e);
    setWindow(wh.w, wh.h, 1 + 0.34 * (1 - wh.h));
    setBrackets(e, wh);
    var we = e - T.WIN_S;
    if (we >= 0 && we < T.FLASH_D) {
      var idx = Math.min(CYCLE_IMGS.length - 1, Math.floor(we / (T.FLASH_D / CYCLE_IMGS.length)));
      if (rCycle.style.display !== 'block') rCycle.style.display = 'block';
      if (idx !== cyIdx) { cyIdx = idx; rCycle.style.backgroundImage = 'url("' + CYCLE_IMGS[idx] + '")'; }
    } else if (rCycle.style.display !== 'none') rCycle.style.display = 'none';

    /* 2. the name types in, letter by letter, small and tight at the centre */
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
      /* caret: blinks at the start of the first line, rides on the last typed letter, then blinks again */
      if (e >= 140) {
        var lastK = Math.floor((e - T.TYPE_START) / T.STEP), cc = chars[Math.max(0, Math.min(chars.length - 1, lastK))];
        var cxp = (lastK < 0) ? cc.el.offsetLeft : cc.el.offsetLeft + cc.el.offsetWidth;
        carets.forEach(function (ca, i) { ca.style.display = (i === cc.line) ? 'block' : 'none'; });
        var caret = carets[cc.line];
        caret.style.left = cxp + 'px';
        caret.style.opacity = (e < T.TYPE_START || e >= T.TYPE_END) ? ((Math.floor(e / 260) % 2 === 0) ? '1' : '0') : '1';
      }
    }

    /* 2b. SWAP: once the last letter has landed (the name is still small), swap to the definitive markup so growth ends pixel-identical to the static page */
    if (!swapped && e >= T.SWAP) {
      swapped = true;
      carets = [];
      lkE.innerHTML = ldDesk ? FINAL_DESK_HTML : FINAL_LOCKUP_HTML;
      computeLk();
    }

    /* 3. the name grows to full size and its two words travel to their corners (the second one a hair later) */
    var g0 = easeQ(seg(e, T.GROW_S, T.GROW_D)), g1 = easeQ(seg(e, T.GROW_S + 110, T.GROW_D));
    spreadLines(g0, g1);
    lsE.style.transform = 'scale(' + (sc0 + (1 - sc0) * g0) + ')';

    /* 4. chrome fades in last */
    setChrome(smooth(seg(e, T.CHROME_S, T.CHROME_D)));
    loadRaf = requestAnimationFrame(loaderTick);
  }

  function unlockScroll() {
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }

  function finishLoaderFinal() {
    loadRaf = null; loading = false;
    if (rBkt) rBkt.style.display = 'none';
    rStage.style.clipPath = '';
    finalTitle();
    applyHeroBox(1);
    rCycle.style.display = 'none'; rCycle.style.clipPath = ''; rCycle.style.transform = '';
    setChrome(1);
    unlockScroll();
    try { sessionStorage.setItem('siteEntered', 'true'); } catch (e) {}
    updateAll();
  }

  /* instant final state (returning visitor / reduced motion) */
  function finishLoader() {
    rStage.style.clipPath = '';
    finalTitle();
    applyHeroBox(1);
    rCycle.style.display = 'none';
    setChrome(1);
    unlockScroll();
  }

  function startLoader() {
    if (loadRaf) cancelAnimationFrame(loadRaf);
    loading = true;
    ldDesk = isDesk(); lkE = ldDesk ? rBgInner : rHeroTitle; lsE = ldDesk ? rBgInner : rLockWrap;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    window.scrollTo(0, 0);
    rStage.style.clipPath = '';
    setChrome(0);
    if (rBkt) { rBkt.style.display = 'block'; rBkt.style.opacity = '0'; }
    setWindow(0, 0, 1.34);
    rCycle.style.display = 'none';
    rCycle.style.backgroundImage = 'url("' + CYCLE_IMGS[0] + '")';
    if (ldDesk) rBgTitle.style.opacity = '0';
    cyIdx = 0; swapped = false;
    gateReady().then(function () {
      buildLockup();
      lsE.style.transform = 'scale(' + sc0 + ')';
      if (ldDesk) rBgTitle.style.opacity = '1';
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
  /* any tap/key is a user gesture: play every clip once so the browser unlocks it (rests again straight away if it is not needed yet) */
  function prime() {
    if (document.querySelector('.pg')) return;
    [heroVideo, rILT, rILB, rIRT, rIRB].forEach(function (v) {
      if (!v || reduced || !v.paused || v.style.display === 'none' || !(v === heroVideo || v.getAttribute('src'))) return;
      v.muted = true; var q = v.play();
      if (q && q.then) q.then(function () { if (!wantPlay(v)) v.pause(); }, function () {});
    });
  }
  ['touchstart', 'touchend', 'pointerup', 'click', 'keydown'].forEach(function (ev) { window.addEventListener(ev, prime, { passive: true, capture: true }); });
  document.addEventListener('visibilitychange', nudge); window.addEventListener('pageshow', nudge); window.addEventListener('focus', nudge);
  [heroVideo, rILT, rILB, rIRT, rIRB].forEach(function (v) { if (v) ['loadeddata', 'canplay'].forEach(function (ev) { v.addEventListener(ev, nudge); }); });
  setInterval(nudge, 900);
  var lastRW = window.innerWidth, lastRH = stageH();
  window.addEventListener('resize', function () { var w = window.innerWidth, h = stageH(); if (w === lastRW && h === lastRH) return; /* phone toolbar showing/hiding: nothing to re-layout */ lastRW = w; lastRH = h; layoutTitle(); updateAll(); });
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

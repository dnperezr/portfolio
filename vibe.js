/* Code nods: command palette (press / or Ctrl/Cmd+K), decode-on-hover text, footer build stamp.
   Plain DOM, no dependencies. Works on every page (static site, mobile copy and the design artifact). */
(function () {
  if (window.__vibe) return; window.__vibe = 1;
  var BUILD = '2026.12.14';
  var MAIL = 'dnicoperezr@gmail.com';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace";

  /* ---------- styles ---------- */
  var css = ''
    + '#vb-cmd{position:fixed;inset:0;z-index:9600;display:flex;justify-content:center;align-items:flex-start;padding:clamp(48px,12vh,140px) 16px 16px;box-sizing:border-box;opacity:0;visibility:hidden;transition:opacity .18s ease,visibility 0s .18s;overscroll-behavior:contain}'
    + '#vb-cmd.on{opacity:1;visibility:visible;transition:opacity .18s ease}'
    + '#vb-cmd .vb-bg{position:absolute;inset:0;background:rgba(0,0,0,.62);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);touch-action:none}'
    + '#vb-cmd .vb-box{position:relative;width:min(600px,100%);max-height:calc(100vh - 80px);display:flex;flex-direction:column;background:rgba(10,10,10,.94);border:1px solid rgba(255,255,255,.16);border-radius:10px;box-shadow:0 30px 90px rgba(0,0,0,.6);color:#f2f1ee;font-family:' + MONO + ';font-size:13px;line-height:1.5;transform:translateY(-8px);transition:transform .22s cubic-bezier(.16,1,.3,1);overflow:hidden}'
    + '#vb-cmd.on .vb-box{transform:none}'
    + '#vb-cmd .vb-hd{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-bottom:1px solid rgba(255,255,255,.1);font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:#8A8A8A}'
    + '#vb-cmd .vb-hd span::before{content:"[";margin-right:.4em;opacity:.65}#vb-cmd .vb-hd span::after{content:"]";margin-left:.4em;opacity:.65}'
    + '#vb-cmd .vb-x{background:none;border:0;color:#8A8A8A;font:inherit;letter-spacing:inherit;text-transform:inherit;cursor:pointer;padding:6px 4px}#vb-cmd .vb-x:hover{color:#fff}'
    + '#vb-cmd .vb-out{padding:0 14px;color:#B8B8B8;white-space:pre-wrap;word-break:break-word}'
    + '#vb-cmd .vb-out:not(:empty){padding-top:12px}'
    + '#vb-cmd .vb-out .e{color:#FF2600}#vb-cmd .vb-out .k{color:#fff}'
    + '#vb-cmd .vb-in{display:flex;align-items:center;gap:10px;padding:12px 14px}'
    + '#vb-cmd .vb-in>span{color:#8A8A8A}'
    + '#vb-cmd .vb-in input{flex:1;min-width:0;background:none;border:0;outline:0;color:#fff;font:inherit;caret-color:#fff;padding:2px 0}'
    + '#vb-cmd .vb-in input::placeholder{color:#555}'
    + '#vb-cmd .vb-list{list-style:none;margin:0;padding:0 6px 8px;overflow-y:auto;overscroll-behavior:contain}'
    + '#vb-cmd .vb-list li{display:flex;gap:14px;justify-content:space-between;align-items:baseline;padding:7px 8px;border-radius:6px;cursor:pointer;color:#B8B8B8}'
    + '#vb-cmd .vb-list li b{font-weight:400;color:#fff;white-space:nowrap}'
    + '#vb-cmd .vb-list li i{font-style:normal;color:#6f6f6f;font-size:12px;text-align:right}'
    + '#vb-cmd .vb-list li.sel{background:rgba(255,255,255,.08)}#vb-cmd .vb-list li.sel b::before{content:"> ";color:#8A8A8A}'
    + '#vb-cmd .vb-ft{padding:9px 14px;border-top:1px solid rgba(255,255,255,.1);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#555}'
    + '@media(hover:none){#vb-cmd .vb-in input{font-size:16px}#vb-cmd .vb-ft{display:none}#vb-cmd .vb-list li i{display:none}}'
    + '@media(prefers-reduced-motion:reduce){#vb-cmd,#vb-cmd .vb-box{transition:none}}'
    /* footer stamp */
    + '.vb-stamp{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:2px 22px;padding:0 clamp(20px,4vw,56px) 22px;background:var(--bg,#000);font-size:9px;letter-spacing:.18em;text-transform:uppercase;line-height:1;color:#8A8A8A;position:relative;z-index:21}'
    + '.vb-stamp>*{white-space:nowrap}.vb-stamp>*::before{content:"[";margin-right:.4em;opacity:.65}.vb-stamp>*::after{content:"]";margin-left:.4em;opacity:.65}'
    + '.vb-stamp button{background:none;border:0;padding:10px 0;margin:0;font:inherit;letter-spacing:inherit;text-transform:inherit;color:#fff;cursor:pointer}.vb-stamp button:hover{color:#FF2600}'
    + '.vb-stamp b{font-weight:400;color:#fff}.vb-clk{font-variant-numeric:tabular-nums}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function linkBy(re) {
    var as = document.querySelectorAll('footer a[href]');
    for (var i = 0; i < as.length; i++) if (re.test((as[i].textContent || '').trim())) return as[i];
    return null;
  }
  function nav(kind) {
    var re = { home: /^home$/i, work: /^work$/i, contact: /^contact$/i, privacy: /^privacy/i, terms: /^terms/i }[kind];
    var a = linkBy(re);
    if (!a) return false;
    try { if (a.pathname === location.pathname && kind !== 'home') { window.scrollTo(0, 0); return 'here'; } } catch (e) {}
    a.click();
    return true;
  }
  function ext(url) {
    var a = document.createElement('a'); a.href = url;
    if (!/^mailto:/.test(url)) { a.target = '_blank'; a.rel = 'noopener'; }
    a.style.display = 'none'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
  }
  function copyText(txt) {
    return new Promise(function (res) {
      function fallback() {
        try {
          var t = document.createElement('textarea'); t.value = txt; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
          document.body.appendChild(t); t.select(); var ok = document.execCommand('copy'); document.body.removeChild(t); res(!!ok);
        } catch (e) { res(false); }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { res(true); }, fallback); else fallback();
    });
  }
  function grainOn() { var g = document.getElementById('grain'); return !!g && g.style.display !== 'none'; }
  function sendKey(k) { window.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); }

  /* ---------- command palette ---------- */
  var root, input, list, out, items = [], sel = 0, prevFocus = null, isOpen = false;
  var CMDS = [
    { n: 'home', d: 'go to the home page', run: function () { return go('home'); } },
    { n: 'work', d: 'selected projects', run: function () { return go('work'); } },
    { n: 'contact', d: 'get in touch', run: function () { return go('contact'); } },
    { n: 'privacy', d: 'privacy policy', run: function () { return go('privacy'); } },
    { n: 'terms', d: 'terms of service', run: function () { return go('terms'); } },
    { n: 'mail', d: 'write me an email', run: function () { ext('mailto:' + MAIL); return say('opening mail <span class="k">' + MAIL + '</span> …', true); } },
    { n: 'whatsapp', d: 'open WhatsApp', run: function () { ext('https://wa.me/573115737136'); return say('opening whatsapp …', true); } },
    { n: 'linkedin', d: 'open LinkedIn', run: function () { ext('https://www.linkedin.com/in/nicolás-pérez-5980b3216/'); return say('opening linkedin …', true); } },
    { n: 'instagram', d: 'open Instagram', run: function () { ext('https://www.instagram.com/dnperezr/'); return say('opening instagram …', true); } },
    { n: 'behance', d: 'open Behance', run: function () { ext('https://www.behance.net/NicoPerez'); return say('opening behance …', true); } },
    { n: 'copy email', d: 'copy my email to the clipboard', run: function () {
      copyText(MAIL).then(function (ok) { say(ok ? 'copied <span class="k">' + MAIL + '</span> ✓' : 'could not copy, here it is: <span class="k">' + MAIL + '</span>'); });
      return true; } },
    { n: 'grain', d: 'toggle the film grain (also: G)', run: function () { sendKey('g'); setTimeout(function () { say('grain ' + (grainOn() ? 'on' : 'off')); }, 30); return true; } },
    { n: 'whoami', d: 'who is this', run: function () { return say('<span class="k">nicolás pérez</span> — ai creative technologist\nbogotá, co · available worldwide\nai workflows · vibe coding · ai video · creative direction'); } },
    { n: 'ls', d: 'list pages', run: function () { return say('home/  work/  contact/  privacy.md  terms.md'); } },
    { n: 'help', d: 'list all commands', run: function () { return say(CMDS.filter(function (c) { return !c.hidden; }).map(function (c) { return '<span class="k">' + pad(c.n) + '</span> ' + c.d; }).join('\n')); } },
    { n: 'clear', d: 'clear the output', run: function () { out.innerHTML = ''; return true; } },
    { n: 'sudo hire nico', hidden: true, d: '', run: function () { ext('mailto:' + MAIL + '?subject=' + encodeURIComponent("Let's build something")); return say('permission granted ✓ — opening mail …', true); } }
  ];
  function pad(s) { while (s.length < 11) s += ' '; return s; }
  function say(html, close) { out.innerHTML = html; if (close) setTimeout(closeP, 500); return true; }
  function go(kind) {
    var r = nav(kind);
    if (r === 'here') return say('you are already on <span class="k">' + kind + '</span>', true);
    if (r) { say('→ <span class="k">' + kind + '</span>'); setTimeout(closeP, 150); return true; }
    return say('<span class="e">cannot open ' + kind + ' from here</span>');
  }

  function build() {
    root = document.createElement('div'); root.id = 'vb-cmd'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Command palette');
    root.innerHTML = '<div class="vb-bg"></div><div class="vb-box"><div class="vb-hd"><span>cmd</span><button type="button" class="vb-x" aria-label="Close">esc</button></div>'
      + '<div class="vb-out" aria-live="polite"></div>'
      + '<label class="vb-in"><span aria-hidden="true">&gt;</span><input type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="type a command, try help" aria-label="Command"></label>'
      + '<ul class="vb-list" role="listbox"></ul><div class="vb-ft">↑↓ navigate · ↵ run · esc close</div></div>';
    document.body.appendChild(root);
    input = $('input', root); list = $('.vb-list', root); out = $('.vb-out', root);
    $('.vb-bg', root).addEventListener('click', closeP);
    $('.vb-x', root).addEventListener('click', closeP);
    input.addEventListener('input', function () { sel = 0; render(); });
    list.addEventListener('click', function (e) { var li = e.target.closest('li'); if (li) { sel = +li.getAttribute('data-i'); runSel(); } });
    list.addEventListener('pointermove', function (e) { var li = e.target.closest('li'); if (li && +li.getAttribute('data-i') !== sel) { sel = +li.getAttribute('data-i'); mark(); } });
  }
  function render() {
    var q = input.value.trim().toLowerCase();
    items = CMDS.filter(function (c) { return !c.hidden && (!q || c.n.indexOf(q) === 0 || c.n.indexOf(q) > 0 || c.d.toLowerCase().indexOf(q) >= 0); });
    items.sort(function (a, b) { return (b.n.indexOf(q) === 0) - (a.n.indexOf(q) === 0); });
    list.innerHTML = items.map(function (c, i) { return '<li role="option" data-i="' + i + '"><b>' + c.n + '</b><i>' + c.d + '</i></li>'; }).join('');
    mark();
  }
  function mark() {
    var lis = list.children;
    for (var i = 0; i < lis.length; i++) lis[i].classList.toggle('sel', i === sel);
    if (lis[sel] && lis[sel].scrollIntoView) lis[sel].scrollIntoView({ block: 'nearest' });
  }
  function runSel() {
    var q = input.value.trim().toLowerCase().replace(/\s+/g, ' ');
    var exact = CMDS.filter(function (c) { return c.n === q; })[0];
    var c = exact || items[sel];
    if (!c) { if (q) say('<span class="e">command not found:</span> ' + q.replace(/[<>&]/g, '') + ' — try <span class="k">help</span>'); return; }
    input.value = ''; sel = 0; render();
    c.run();
  }
  function openP() {
    if (isOpen) return;
    if (document.querySelector('.pg.on')) return; /* project gallery open */
    if (!root) build();
    prevFocus = document.activeElement; isOpen = true;
    out.innerHTML = ''; input.value = ''; sel = 0; render();
    root.classList.add('on');
    setTimeout(function () { input.focus({ preventScroll: true }); }, 30);
  }
  function closeP() {
    if (!isOpen) return;
    isOpen = false; root.classList.remove('on'); input.blur();
    if (prevFocus && prevFocus.focus) try { prevFocus.focus({ preventScroll: true }); } catch (e) {}
  }
  window.__vibe = { open: openP, close: closeP };

  window.addEventListener('keydown', function (e) {
    if (isOpen) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeP(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
      else if (e.key === 'Enter') { e.preventDefault(); runSel(); }
      else if (e.key === 'Tab') { e.preventDefault(); }
      e.stopPropagation(); /* keep page shortcuts (G, R, arrows) quiet while typing here */
      return;
    }
    var t = e.target, tag = t && t.tagName;
    var typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable);
    if ((e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) || ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K'))) {
      e.preventDefault(); openP();
    }
  }, true);

  /* ---------- decode text on hover (mouse only) ---------- */
  if (!reduce) {
    var SEL = 'nav:not(.ftabs) a:not(.home-toggle), .foot-nav a, .c-link, a.cv-cta, .vb-stamp button'; /* filter tabs (.ftabs) are left alone on purpose */
    var GL = '/\\|:;<>=+*#%&@0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    var busy = new WeakSet();
    var decode = function (el) {
      var n = el.firstChild;
      if (!n || n.nodeType !== 3 || el.childNodes.length !== 1) return;
      var fin = n.nodeValue; if (fin.replace(/\s/g, '').length < 2 || busy.has(el)) return;
      busy.add(el);
      var cs = getComputedStyle(el), lock = cs.display !== 'inline', prevMin = el.style.minWidth;
      if (lock) el.style.minWidth = el.getBoundingClientRect().width + 'px';
      var t0 = performance.now(), D = 320 + fin.length * 16, last = fin;
      (function tick(now) {
        if (el.firstChild !== n || n.nodeValue !== last) { busy.delete(el); if (lock) el.style.minWidth = prevMin; return; } /* the page changed the text meanwhile: leave it */
        var p = Math.min(1, (now - t0) / D), s = '', k = p * fin.length * 1.15;
        for (var i = 0; i < fin.length; i++) { var c = fin[i]; s += (i < k || !/[A-Za-z0-9]/.test(c)) ? c : GL[(Math.random() * GL.length) | 0]; }
        last = s; n.nodeValue = s;
        if (p < 1) requestAnimationFrame(tick); else { last = fin; n.nodeValue = fin; busy.delete(el); if (lock) el.style.minWidth = prevMin; }
      })(t0);
    };
    document.addEventListener('pointerover', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      var a = e.target.closest && e.target.closest(SEL);
      if (!a || (e.relatedTarget && a.contains(e.relatedTarget))) return;
      decode(a);
    });
  }

  /* ---------- footer stamp: commands + build + live Bogotá clock ---------- */
  var fmt;
  try { fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Bogota', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }); } catch (e) { fmt = null; }
  function mount() {
    if ($('.vb-stamp')) return true;
    var f = $('footer'); if (!f) return false;
    var s = document.createElement('div'); s.className = 'vb-stamp';
    try { s.style.fontFamily = getComputedStyle(f).fontFamily; } catch (e) {} /* the artifact sets the font on the footer, not the body */
    s.innerHTML = '<button type="button" aria-label="Open command palette"><b>/</b> commands</button><span>vibe coded with claude</span><span>build ' + BUILD + '</span><span class="vb-clk">' + clock() + '</span>';
    f.insertAdjacentElement('afterend', s); /* sibling, not child: the footer's own :last-child layout rules stay untouched */
    $('button', s).addEventListener('click', openP);
    return true;
  }
  function clock() { return 'bogotá ' + (fmt ? fmt.format(new Date()) : ''); }
  if (fmt) setInterval(function () {
    if (document.hidden) return;
    var c = document.querySelectorAll('.vb-clk'), t = clock();
    for (var i = 0; i < c.length; i++) c[i].textContent = t;
  }, 1000);
  /* the design artifact re-renders its page and can drop nodes it did not create: keep the stamp mounted (one cheap check per frame batch) */
  var raf = 0;
  mount();
  new MutationObserver(function () {
    if (raf || $('.vb-stamp')) return;
    raf = requestAnimationFrame(function () { raf = 0; mount(); });
  }).observe(document.documentElement, { childList: true, subtree: true });
})();

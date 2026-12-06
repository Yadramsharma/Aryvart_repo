/*!
 * Aryavart – shared responsive layer
 * ---------------------------------------------------------------
 * One small script, loaded by every page. It does NOT touch any of the
 * site's .css files. What it does:
 *
 *   1. Makes the menu work on every device
 *        - phones / small tablets  -> hamburger button, stacked menu
 *        - touch screens of any size (iPad, touch laptops) -> first tap on a
 *          tab that has options OPENS its options instead of leaving the page,
 *          and an "Overview" entry inside lets you still open that tab's page
 *        - mouse + keyboard -> normal hover dropdowns, plus keyboard focus
 *   2. Adds a menu to pages that never had one (Find Me, Login, Sign-up, About)
 *   3. Makes images / tables / embeds fit the screen, adds safe-area padding
 *      for notched iPhones, a back-to-top button and "current page" marking.
 *
 * Layout helpers that are needed for this are written by this script itself
 * (see STYLE below). To switch them off completely set INJECT_STYLES = false.
 */
(function () {
  'use strict';

  var INJECT_STYLES = true;
  var doc = document;
  var html = doc.documentElement;
  var me = doc.currentScript;
  var ROOT = (function () {
    try { return new URL('../', me && me.src ? me.src : location.href); }
    catch (e) { return null; }
  })();

  /* ------------------------------------------------------------------ */
  /* Site map – single source of truth for pages that have no menu       */
  /* ------------------------------------------------------------------ */
  var MENU = [
    { t: 'Home', h: 'index.html' },
    { t: 'Sanatan Dharma', h: '2.Sanatan dharma/Sa.html', c: [
      { t: 'Karma & Rebirth', h: '2.Sanatan dharma/karma/S.html' },
      { t: 'Four Ashrams', h: '2.Sanatan dharma/FourAsharam/A.html' },
      { t: 'Purushartha', h: '2.Sanatan dharma/purushartha/p.html' },
      { t: 'Festivals & Rituals', h: '2.Sanatan dharma/Festivals/f.html' }
    ] },
    { t: 'Hindu Gods & Goddesses', h: '3.HinduGodsandGoddesses/HS.html', c: [
      { t: 'Parabrahman', h: '3.HinduGodsandGoddesses/parabrahman/pa.html' },
      { t: 'Trimurti', h: '3.HinduGodsandGoddesses/trideva/trideva.html' },
      { t: 'Tridevi', h: '3.HinduGodsandGoddesses/tridevi/tridevi.html' },
      { t: 'Avatars', h: '3.HinduGodsandGoddesses/avtars/avtars.html', c: [
        { t: 'Avatars of Vishnu', h: '3.HinduGodsandGoddesses/avtars/Avtar of Vishnu/Vishnu.html' },
        { t: 'Avatars of Shiva', h: '3.HinduGodsandGoddesses/avtars/Avtar of Shiva/Shiva.html' },
        { t: 'Avatars of Adishakti', h: '3.HinduGodsandGoddesses/avtars/Avtar of Adishakti/adishakti.html' }
      ] },
      { t: 'Devas (Devgan)', h: '3.HinduGodsandGoddesses/Devgans/dev.html' }
    ] },
    { t: 'Knowledge of Yugas', h: '4.Knowledge of yugas/k.html', c: [
      { t: 'Satya Yuga', h: '4.Knowledge of yugas/satyayuga/satya.html' },
      { t: 'Treta Yuga', h: '4.Knowledge of yugas/tretayug/treta.html' },
      { t: 'Dwapar Yuga', h: '4.Knowledge of yugas/dwaparyug/dwapar.html' },
      { t: 'Kali Yuga', h: '4.Knowledge of yugas/kaliyug/kali.html' }
    ] },
    { t: 'About & Contact', h: '6.About and contact/A&C.html' },
    { t: 'Find Me Online', h: 'find/f.html' }
  ];

  /* ------------------------------------------------------------------ */
  /* Small helpers                                                       */
  /* ------------------------------------------------------------------ */
  function el(tag, attrs, kids) {
    var n = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (k) { n.appendChild(k); });
    return n;
  }
  function url(rel) { return ROOT ? new URL(rel, ROOT).href : rel; }
  function mq(q) { return window.matchMedia ? window.matchMedia(q) : { matches: false, addEventListener: function () {}, addListener: function () {} }; }
  function onMq(m, fn) { if (m.addEventListener) m.addEventListener('change', fn); else if (m.addListener) m.addListener(fn); }
  function ready(fn) { if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', fn); else fn(); }
  function safe(fn) { try { fn(); } catch (e) { if (window.console) console.warn('[aryavart]', e); } }
  function lum(rgb) {
    var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(rgb || '');
    if (!m) return null;
    if (m[4] !== undefined && parseFloat(m[4]) === 0) return null;
    return (0.299 * m[1] + 0.587 * m[2] + 0.114 * m[3]) / 255;
  }
  function bgLuminance(node) {
    while (node && node.nodeType === 1) {
      var l = lum(getComputedStyle(node).backgroundColor);
      if (l !== null) return l;
      node = node.parentElement;
    }
    return 1;
  }

  /* ------------------------------------------------------------------ */
  /* 0. Viewport (makes sure every page scales on phones)                */
  /* ------------------------------------------------------------------ */
  safe(function () {
    var vp = doc.querySelector('meta[name="viewport"]');
    if (!vp) { vp = el('meta', { name: 'viewport' }); doc.head.appendChild(vp); }
    if (!/width=device-width/.test(vp.content)) vp.content = 'width=device-width, initial-scale=1, viewport-fit=cover';
  });

  /* ------------------------------------------------------------------ */
  /* Device-mode flags on <html>                                         */
  /* ------------------------------------------------------------------ */
  var narrowQ = mq('(max-width: 960px)');
  var touchQ = mq('(hover: none), (pointer: coarse)');
  function setModes() {
    html.classList.toggle('av-narrow', narrowQ.matches);
    html.classList.toggle('av-touch', touchQ.matches);
    html.classList.toggle('av-tap', narrowQ.matches || touchQ.matches);
  }
  setModes();
  onMq(narrowQ, function () { setModes(); closeEverything(); });
  onMq(touchQ, function () { setModes(); closeEverything(); });
  function tapMode() { return html.classList.contains('av-tap'); }

  /* ------------------------------------------------------------------ */
  /* Styles for the layer (kept apart from the site's own .css files)    */
  /* ------------------------------------------------------------------ */
  var STYLE = [
    /* gap-fillers with zero specificity: the page's own CSS always wins */
    ':where(img,video,canvas){max-width:100%}',
    ':where(img,video){height:auto}',
    ':where(iframe,embed,object){max-width:100%}',
    ':where(pre){max-width:100%;overflow-x:auto}',
    'html{-webkit-text-size-adjust:100%;text-size-adjust:100%}',
    'body{overflow-wrap:break-word}',
    '.av-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%}',
    '.av-scroll:focus-visible{outline:2px solid #8b0000;outline-offset:2px}',

    /* tap-to-open submenus (works on any width) */
    'nav li.av-open>ul{display:block!important}',
    'html:not(.av-tap) nav li.av-overview{display:none!important}',
    '@media (hover:hover) and (pointer:fine) and (min-width:961px){nav li:focus-within>ul{display:block}}',
    'nav a:focus-visible,.av-burger:focus-visible,.av-top:focus-visible{outline:2px solid currentColor;outline-offset:2px}',

    /* burger button */
    '.av-burger{display:none;appearance:none;-webkit-appearance:none;background:transparent;border:1.5px solid var(--av-fg,#8e5a2f);color:var(--av-fg,#8e5a2f);border-radius:8px;width:44px;height:44px;padding:0;margin-left:auto;cursor:pointer;position:relative;flex:none;-webkit-tap-highlight-color:transparent}',
    '.av-burger i,.av-burger i:before,.av-burger i:after{position:absolute;left:50%;width:20px;height:2px;margin-left:-10px;background:currentColor;border-radius:2px;transition:transform .2s,opacity .2s}',
    '.av-burger i{top:50%;margin-top:-1px}',
    '.av-burger i:before,.av-burger i:after{content:"";left:0;margin-left:0}',
    '.av-burger i:before{top:-7px}',
    '.av-burger i:after{top:7px}',
    'nav.av-menu-open .av-burger i{background:transparent}',
    'nav.av-menu-open .av-burger i:before{transform:translateY(7px) rotate(45deg)}',
    'nav.av-menu-open .av-burger i:after{transform:translateY(-7px) rotate(-45deg)}',

    /* ---------- narrow screens: stacked menu ---------- */
    'html.av-narrow nav.av-enh{height:auto!important;min-height:60px;flex-direction:row!important;flex-wrap:wrap!important;justify-content:space-between!important;align-items:center!important;padding-top:8px!important;padding-bottom:8px!important;padding-left:max(14px,env(safe-area-inset-left))!important;padding-right:max(14px,env(safe-area-inset-right))!important;box-sizing:border-box;position:sticky;top:0;z-index:1000}',
    'html.av-narrow nav.av-enh>.logo,html.av-narrow nav.av-enh>.left{padding:0!important;margin:0!important;order:1;flex:1 1 0!important;width:auto!important;min-width:0;text-align:left!important}',
    'html.av-narrow nav.av-enh .av-burger{display:block;order:2;margin-left:12px}',
    'html.av-narrow nav.av-enh .av-menu{display:none!important;order:3;flex:1 0 100%!important;width:100%!important;max-width:100%!important;margin:6px 0 0!important;padding:0!important;max-height:calc(100vh - 80px);max-height:calc(100dvh - 80px);overflow-y:auto;-webkit-overflow-scrolling:touch;box-sizing:border-box;text-align:left}',
    'html.av-narrow nav.av-enh.av-menu-open .av-menu{display:block!important}',
    'html.av-narrow nav.av-enh .av-menu,html.av-narrow nav.av-enh .av-menu ul{position:static!important;float:none!important;min-width:0!important;box-shadow:none!important;transform:none!important;box-sizing:border-box}',
    'html.av-narrow nav.av-enh.av-menu-open .av-menu,html.av-narrow nav.av-enh .av-menu ul{display:block!important;flex-direction:column!important}',
    'html.av-narrow nav.av-enh .av-menu ul{width:100%!important;margin:0!important;padding:0!important}',
    /* every submenu is a <ul> inside an <li>: closed until its tab is tapped */
    'html.av-narrow nav.av-enh .av-menu li>ul{display:none!important;border-radius:0!important;border:0!important;border-left:3px solid rgba(139,90,47,.45)!important;margin:0 0 4px 10px!important;width:calc(100% - 10px)!important;background:transparent!important}',
    'html.av-narrow nav.av-enh .av-menu li.av-open>ul{display:block!important}',
    'html.av-narrow nav.av-enh .av-menu li{display:block!important;float:none!important;width:100%!important;margin:0!important;box-sizing:border-box;justify-content:flex-start!important;align-items:stretch!important;text-align:left!important}',
    'html.av-tap nav.av-enh a:hover{color:var(--av-c)!important}',
    'html.av-narrow nav.av-enh .av-menu li>a{display:block!important;width:100%;box-sizing:border-box;min-height:44px;padding:12px 14px!important;margin:0!important;line-height:1.35;border-radius:6px;border-bottom:0!important;text-align:left!important;font-size:1rem!important;background:transparent}',
    'html.av-narrow nav.av-enh .av-menu li>a:hover,html.av-narrow nav.av-enh .av-menu li>a:focus-visible{font-size:1rem!important;background:rgba(127,127,127,.18)}',
    'html.av-narrow nav.av-enh .av-menu li li{padding:0!important}',
    'html.av-narrow nav.av-enh .av-menu li li>a{padding:11px 14px!important}',
    'html.av-narrow nav.av-enh .av-menu .av-overview>a{font-weight:700}',

    /* nav that this script builds for pages without one */
    '.av-gen-nav{position:sticky;top:0;z-index:1000;display:flex;align-items:center;justify-content:space-between;gap:12px;background:#f5e9d3;color:#8e5a2f;padding:0 max(18px,env(safe-area-inset-right)) 0 max(18px,env(safe-area-inset-left));min-height:64px;box-shadow:0 2px 8px rgba(0,0,0,.12);font-family:"Merriweather",Georgia,serif;box-sizing:border-box;margin:0;--av-fg:#8e5a2f}',
    '.av-gen-nav *{box-sizing:border-box}',
    '.av-gen-nav .av-logo{font-weight:700;letter-spacing:.04em;color:#8b0000;text-decoration:none;font-size:1.1rem;white-space:nowrap}',
    '.av-gen-nav ul{list-style:none;margin:0;padding:0}',
    '.av-gen-nav .av-menu>ul{display:flex;align-items:center;gap:4px}',
    '.av-gen-nav li{position:relative}',
    '.av-gen-nav a{color:#8e5a2f;text-decoration:none;padding:10px 12px;display:block;border-radius:6px;font-size:.95rem}',
    '.av-gen-nav a:hover,.av-gen-nav a[aria-current="page"]{color:#8b0000;background:rgba(139,0,0,.07)}',
    '.av-gen-nav li>ul{display:none;position:absolute;top:100%;left:0;min-width:210px;background:#fffaf0;border:1px solid #d2b48c;border-radius:8px;box-shadow:0 6px 14px rgba(0,0,0,.14);padding:6px 0;z-index:1001}',
    '.av-gen-nav li li>ul{top:0;left:100%}',
    '.av-gen-nav li:hover>ul,.av-gen-nav li:focus-within>ul{display:block}',
    '@media (hover:none),(pointer:coarse){.av-gen-nav li:hover>ul{display:none}.av-gen-nav li.av-open>ul{display:block}}',
    '.av-gen-nav li li a{color:#5a4c40;white-space:nowrap}',
    'html.av-narrow .av-gen-nav{flex-wrap:wrap;padding-top:8px;padding-bottom:8px}',
    'html.av-narrow .av-gen-nav .av-menu{display:none;flex:1 0 100%;order:3;max-height:calc(100vh - 80px);max-height:calc(100dvh - 80px);overflow-y:auto}',
    'html.av-narrow .av-gen-nav.av-menu-open .av-menu{display:block}',
    'html.av-narrow .av-gen-nav .av-menu>ul{display:block}',
    'html.av-narrow .av-gen-nav .av-burger{display:block;order:2}',
    'html.av-narrow .av-gen-nav li>ul,html.av-narrow .av-gen-nav li:hover>ul{position:static;display:none;box-shadow:none;border:0;border-left:3px solid rgba(139,90,47,.35);border-radius:0;margin-left:10px;background:transparent;padding:0}',
    'html.av-narrow .av-gen-nav li.av-open>ul{display:block}',
    'html.av-narrow .av-gen-nav a{min-height:44px;padding:12px 14px}',
    'html.av-narrow .av-gen-nav li li a{white-space:normal}',

    /* simple page frame for pages with no stylesheet of their own */
    '.av-page{max-width:880px;margin:0 auto;padding:24px max(16px,env(safe-area-inset-left));font-family:"Merriweather",Georgia,serif;line-height:1.75;color:#2d2d2d;background:#fffdf7;min-height:60vh}',
    '.av-page h1{font-family:"Playfair Display",Georgia,serif;color:#8b0000;font-size:clamp(1.6rem,5vw,2.4rem);line-height:1.2;margin:.4em 0}',
    '.av-page h2{font-family:"Playfair Display",Georgia,serif;color:#8e5a2f;font-size:clamp(1.25rem,3.6vw,1.6rem);margin:1.4em 0 .4em}',
    '.av-page .av-card{background:#fff;border-radius:10px;box-shadow:0 4px 10px rgba(0,0,0,.08);padding:20px;margin:18px 0}',
    '.av-page a{color:#8b0000}',
    '.av-prose{white-space:pre-wrap}',

    /* back to top */
    '.av-top{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));width:46px;height:46px;border-radius:50%;border:0;background:#8b0000;color:#fff;font-size:20px;line-height:46px;text-align:center;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.3);opacity:0;visibility:hidden;transform:translateY(10px);transition:opacity .2s,transform .2s,visibility .2s;z-index:900;padding:0;-webkit-tap-highlight-color:transparent}',
    '.av-top.av-show{opacity:1;visibility:visible;transform:none}',

    /* touch friendliness */
    'html.av-narrow input,html.av-narrow textarea,html.av-narrow select{font-size:max(16px,1em)}',
    'html.av-narrow button,html.av-narrow [type=button],html.av-narrow [type=submit]{min-height:40px}',
    '@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto!important}*{animation-duration:.01ms!important;transition-duration:.01ms!important}}',
    '@media print{.av-burger,.av-top{display:none!important}}'
  ].join('\n');

  if (INJECT_STYLES) {
    var st = el('style', { id: 'av-layer' });
    st.textContent = STYLE;
    (doc.head || html).appendChild(st);
  }

  /* ------------------------------------------------------------------ */
  /* 1. Menu                                                             */
  /* ------------------------------------------------------------------ */
  var navs = [];

  function buildList(items, top) {
    var ul = el('ul');
    items.forEach(function (it) {
      var li = el('li');
      li.appendChild(el('a', { href: url(it.h), text: it.t + (it.c ? ' ▾' : '') }));
      if (it.c) li.appendChild(buildList(it.c, false));
      ul.appendChild(li);
    });
    return ul;
  }

  function buildGeneratedNav() {
    var nav = el('nav', { 'class': 'av-gen-nav', 'aria-label': 'Main navigation' });
    nav.appendChild(el('a', { 'class': 'av-logo', href: url('index.html'), text: 'ARYAVART.COM' }));
    var wrap = el('div', { 'class': 'av-menu', id: 'av-menu-gen' }, [buildList(MENU, true)]);
    nav.appendChild(wrap);
    doc.body.insertBefore(nav, doc.body.firstChild);
    return nav;
  }

  function directAnchor(li) {
    for (var i = 0; i < li.children.length; i++) if (li.children[i].tagName === 'A') return li.children[i];
    return null;
  }
  function directSub(li) {
    for (var i = 0; i < li.children.length; i++) if (li.children[i].tagName === 'UL') return li.children[i];
    return null;
  }
  function setArrow(a, open) {
    var w = doc.createTreeWalker(a, NodeFilter.SHOW_TEXT, null, false), n;
    while ((n = w.nextNode())) {
      if (/[▾▴]/.test(n.nodeValue)) { n.nodeValue = n.nodeValue.replace(/[▾▴]/, open ? '▴' : '▾'); break; }
    }
  }
  function labelOf(a) {
    return a.textContent.replace(/[▾▴]/g, '').replace(/\s+/g, ' ').trim();
  }

  function openLi(li, on) {
    var a = directAnchor(li);
    li.classList.toggle('av-open', on);
    if (a) { a.setAttribute('aria-expanded', on ? 'true' : 'false'); setArrow(a, on); }
    if (!on) {
      [].slice.call(li.querySelectorAll('li.av-open')).forEach(function (d) { openLi(d, false); });
    }
  }
  function closeEverything(except) {
    navs.forEach(function (n) {
      [].slice.call(n.querySelectorAll('li.av-open')).forEach(function (li) {
        if (!except || !li.contains(except)) openLi(li, false);
      });
    });
  }
  function setMenu(nav, on) {
    nav.classList.toggle('av-menu-open', on);
    var b = nav.querySelector('.av-burger');
    if (b) { b.setAttribute('aria-expanded', on ? 'true' : 'false'); b.setAttribute('aria-label', on ? 'Close menu' : 'Open menu'); }
    if (!on) [].slice.call(nav.querySelectorAll('li.av-open')).forEach(function (li) { openLi(li, false); });
  }

  function enhanceNav(nav, generated) {
    if (nav.getAttribute('data-av') === '1') return;
    nav.setAttribute('data-av', '1');
    var topUl = nav.querySelector('ul');
    if (!topUl) return;
    navs.push(nav);

    /* the wrapper that holds the list (direct child of <nav>) */
    var menu = topUl;
    while (menu.parentElement && menu.parentElement !== nav) menu = menu.parentElement;
    menu.classList.add('av-menu');
    if (!menu.id) menu.id = 'av-menu-' + navs.length;
    nav.classList.add('av-enh');
    if (!nav.getAttribute('aria-label')) nav.setAttribute('aria-label', 'Main navigation');

    /* burger button */
    var burger = el('button', { type: 'button', 'class': 'av-burger', 'aria-label': 'Open menu', 'aria-expanded': 'false', 'aria-controls': menu.id }, [el('i')]);
    nav.insertBefore(burger, menu);
    burger.addEventListener('click', function (e) {
      e.stopPropagation();
      setMenu(nav, !nav.classList.contains('av-menu-open'));
    });

    /* pick a burger colour that is readable on this page's nav colour */
    safe(function () {
      if (generated) return;
      var dark = bgLuminance(nav) < 0.5;
      nav.style.setProperty('--av-fg', dark ? '#ffffff' : '#5a3a1e');
    });

    /* remember each link's own colour so a sticky touch-hover can't wash it out */
    [].slice.call(nav.querySelectorAll('a')).forEach(function (a) { a.style.setProperty('--av-c', getComputedStyle(a).color); });

    /* tabs with options: aria + an "Overview" entry for their own page */
    [].slice.call(nav.querySelectorAll('li')).forEach(function (li) {
      var sub = directSub(li), a = directAnchor(li);
      if (!sub || !a) return;
      if (!/[\u25BE\u25B4]/.test(a.textContent)) a.appendChild(doc.createTextNode(' \u25BE'));
      a.setAttribute('aria-haspopup', 'true');
      a.setAttribute('aria-expanded', 'false');
      var href = a.getAttribute('href');
      if (href && href.charAt(0) !== '#' && !sub.querySelector(':scope > li.av-overview')) {
        var ov = el('li', { 'class': 'av-overview' });
        ov.appendChild(el('a', { href: href, text: labelOf(a) + ' – Overview' }));
        sub.insertBefore(ov, sub.firstChild);
      }
    });

    /* clicks */
    nav.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a') : null;
      if (!a || !nav.contains(a)) return;
      var li = a.parentElement;
      if (li && li.tagName === 'LI' && directSub(li) && directAnchor(li) === a && tapMode()) {
        e.preventDefault();
        var willOpen = !li.classList.contains('av-open');
        var sibs = li.parentElement ? [].slice.call(li.parentElement.children) : [];
        sibs.forEach(function (s) { if (s !== li && s.classList && s.classList.contains('av-open')) openLi(s, false); });
        openLi(li, willOpen);
        return;
      }
      /* a real link was chosen: let it navigate, and tidy up meanwhile */
      setMenu(nav, false);
    });
  }

  function markCurrent() {
    var here = location.pathname.replace(/\/index\.html$/, '/');
    navs.forEach(function (nav) {
      [].slice.call(nav.querySelectorAll('a[href]')).forEach(function (a) {
        if (a.parentElement.classList.contains('av-overview')) return;
        var p;
        try { p = new URL(a.getAttribute('href'), location.href).pathname.replace(/\/index\.html$/, '/'); } catch (e) { return; }
        if (p === here) a.setAttribute('aria-current', 'page');
      });
    });
  }

  /* global dismiss handlers */
  doc.addEventListener('click', function (e) {
    navs.forEach(function (n) {
      if (!n.contains(e.target)) {
        [].slice.call(n.querySelectorAll('li.av-open')).forEach(function (li) { openLi(li, false); });
        if (n.classList.contains('av-menu-open')) setMenu(n, false);
      }
    });
  });
  doc.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var wasOpen = false;
    navs.forEach(function (n) {
      if (n.classList.contains('av-menu-open') || n.querySelector('li.av-open')) wasOpen = true;
      var b = n.querySelector('.av-burger');
      setMenu(n, false);
      if (wasOpen && b && b.offsetParent) b.focus();
    });
    if (wasOpen) closeEverything();
  });
  window.addEventListener('pageshow', function () { navs.forEach(function (n) { setMenu(n, false); }); });

  /* ------------------------------------------------------------------ */
  /* 2. Content fixes                                                    */
  /* ------------------------------------------------------------------ */
  function fixContent() {
    /* wide tables scroll inside their own box instead of widening the page */
    [].slice.call(doc.querySelectorAll('table')).forEach(function (t) {
      if (t.closest('.av-scroll')) return;
      var w = el('div', { 'class': 'av-scroll', tabindex: '0', role: 'region', 'aria-label': 'Scrollable table' });
      t.parentNode.insertBefore(w, t);
      w.appendChild(t);
    });
    /* images: lazy-load everything below the fold, make sure alt exists */
    [].slice.call(doc.images).forEach(function (img, i) {
      if (!img.hasAttribute('alt')) img.setAttribute('alt', '');
      if (i > 0 && !img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
      if (!img.hasAttribute('decoding')) img.setAttribute('decoding', 'async');
    });
    /* external links open safely */
    [].slice.call(doc.querySelectorAll('a[target="_blank"]')).forEach(function (a) {
      var r = (a.getAttribute('rel') || '').split(/\s+/);
      ['noopener', 'noreferrer'].forEach(function (x) { if (r.indexOf(x) < 0) r.push(x); });
      a.setAttribute('rel', r.join(' ').trim());
    });
  }

  /* Anything that is still wider than the screen after the page's own CSS
     has run gets squeezed back in, so there is never sideways scrolling. */
  var fitTimer;
  function fitToScreen() {
    if (!html.classList.contains('av-narrow') && window.innerWidth > 960) return;
    var vw = html.clientWidth;
    [].slice.call(doc.body.querySelectorAll('*')).forEach(function (n) {
      if (n.closest('.av-scroll,.av-menu,pre,.av-top')) return;
      var tag = n.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'BR' || tag === 'OPTION') return;
      var r = n.getBoundingClientRect();
      if (r.width > vw + 1 || r.right > vw + 1) {
        var cs = getComputedStyle(n);
        if (cs.position === 'fixed' || cs.position === 'absolute') return;
        n.style.maxWidth = '100%';
        n.style.boxSizing = 'border-box';
        if (cs.minWidth !== '0px' && cs.minWidth !== 'auto') n.style.minWidth = '0';
        if (tag === 'IMG' || tag === 'VIDEO') n.style.height = 'auto';
      }
    });
  }
  function scheduleFit() { clearTimeout(fitTimer); fitTimer = setTimeout(function () { safe(fitToScreen); }, 120); }

  function backToTop() {
    var b = el('button', { type: 'button', 'class': 'av-top', 'aria-label': 'Back to top', text: '↑' });
    doc.body.appendChild(b);
    var ticking = false;
    function upd() { b.classList.toggle('av-show', (window.pageYOffset || html.scrollTop) > 700); ticking = false; }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    b.addEventListener('click', function () {
      var reduce = mq('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
    upd();
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                                */
  /* ------------------------------------------------------------------ */
  ready(function () {
    safe(function () {
      var existing = doc.querySelector('nav');
      if (existing) enhanceNav(existing, false);
      else if (doc.body && !doc.querySelector('[data-av-nav="off"]')) enhanceNav(buildGeneratedNav(), true);
    });
    safe(markCurrent);
    safe(fixContent);
    safe(backToTop);
    safe(function () { if (window.AOS && AOS.refresh) AOS.refresh(); });
    /* If the animation library could not load (offline / blocked CDN), its CSS
       would leave data-aos elements invisible – so show them plainly instead. */
    window.addEventListener('load', function () {
      if (window.AOS) return;
      [].slice.call(doc.querySelectorAll('[data-aos]')).forEach(function (n) { n.removeAttribute('data-aos'); });
    });
    scheduleFit();
    window.addEventListener('load', scheduleFit);
    window.addEventListener('resize', scheduleFit);
    window.addEventListener('orientationchange', scheduleFit);
  });
})();

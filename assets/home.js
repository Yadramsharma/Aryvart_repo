/*!
 * Aryavart – Home page behaviour
 * Replaces the old inline scripts of index.html and fixes what was broken:
 *   - Share button did nothing (incrementShare() was never loaded on this page)
 *   - Comments were written into the page with innerHTML (anyone could inject HTML/JS)
 *   - AOS crashed the whole page when its CDN file could not load
 */
(function () {
  'use strict';
  var doc = document;

  function $(id) { return doc.getElementById(id); }
  function store(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v === null || v === undefined ? fallback : v; }
    catch (e) { return fallback; }
  }
  function save(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* private mode */ } }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- toast (replaces alert() popups) ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $('av-toast');
    if (!t) {
      var s = doc.createElement('style');
      s.textContent = '#av-toast{position:fixed;left:50%;bottom:max(20px,env(safe-area-inset-bottom));transform:translate(-50%,20px);background:#2d2d2d;color:#fff;padding:12px 18px;border-radius:10px;font:15px/1.4 system-ui,sans-serif;max-width:min(90vw,420px);text-align:center;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;z-index:2000;box-shadow:0 6px 18px rgba(0,0,0,.3)}#av-toast.on{opacity:1;transform:translate(-50%,0)}';
      doc.head.appendChild(s);
      t = doc.createElement('div'); t.id = 'av-toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite');
      doc.body.appendChild(t);
    }
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }

  /* ---------- animations ---------- */
  function initAos() {
    if (window.AOS) { AOS.init({ once: true, duration: 700, disable: reduce }); }
  }

  /* ---------- typewriter ---------- */
  function typewriter() {
    var h = $('typewriter'); if (!h) return;
    var text = 'जयतु भारतम्। जयतु सनातनम्।';
    h.setAttribute('aria-label', text);
    if (reduce) { h.textContent = text; return; }
    h.textContent = '';
    var chars = Array.from(text), i = 0;
    (function step() {
      if (i < chars.length) { h.textContent += chars[i++]; setTimeout(step, 100); }
    })();
  }

  /* ---------- share ---------- */
  function showShares() { var s = $('shareCount'); if (s) s.textContent = String(store('shareCount', 0)); }
  function bump() { save('shareCount', store('shareCount', 0) + 1); showShares(); }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, no) {
      try {
        var ta = doc.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
        doc.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
        var done = doc.execCommand('copy'); doc.body.removeChild(ta);
        done ? ok() : no(new Error('copy failed'));
      } catch (e) { no(e); }
    });
  }
  window.incrementShare = function () {
    var data = { title: doc.title, url: location.href };
    if (navigator.share) {
      navigator.share(data).then(function () { bump(); toast('Thanks for sharing! 🙏'); })
        .catch(function (e) {
          if (e && e.name === 'AbortError') return;           /* user closed the share sheet */
          copyText(data.url).then(function () { bump(); toast('🔗 Link copied to clipboard'); }, function () { toast('Could not copy – please copy the address bar link.'); });
        });
    } else {
      copyText(data.url).then(function () { bump(); toast('🔗 Link copied to clipboard'); }, function () { toast('Could not copy – please copy the address bar link.'); });
    }
  };

  /* ---------- comments ---------- */
  var BAD = ['idiot', 'stupid', 'fool', 'hate', 'nonsense', 'bastard', 'bloody', 'shit', 'fuck',
    'चूतिया', 'भोसड़ी', 'साला', 'हरामी', 'गधा', 'नालायक', 'मदरचोद', 'बेवकूफ', 'कमीना'];
  function isAbusive(text) {
    var low = text.toLowerCase();
    return BAD.some(function (w) {
      if (/^[a-z]+$/.test(w)) return new RegExp('\\b' + w + '\\b', 'i').test(low);
      return text.indexOf(w) !== -1;
    });
  }
  var comments = store('comments', []);
  if (!Array.isArray(comments)) comments = [];

  function renderComments() {
    var list = $('commentsList'); if (!list) return;
    list.textContent = '';
    comments.forEach(function (c, i) {
      var p = doc.createElement('p');
      p.style.cssText = 'border-bottom:1px solid #ccc;padding:8px 5px;overflow-wrap:anywhere';
      var b = doc.createElement('strong'); b.textContent = String(c.name || 'Anonymous') + ': ';
      var span = doc.createElement('span'); span.textContent = String(c.comment || '');
      var del = doc.createElement('button'); del.type = 'button'; del.className = 'delete-btn';
      del.textContent = '🗑️ Delete'; del.style.marginLeft = '8px';
      del.addEventListener('click', function () { removeComment(i); });
      p.appendChild(b); p.appendChild(span); p.appendChild(del);
      list.appendChild(p);
    });
  }
  function removeComment(i) {
    if (!confirm('Are you sure you want to delete this comment?')) return;
    comments.splice(i, 1); save('comments', comments); renderComments();
  }
  window.deleteComment = removeComment;
  window.submitComment = function () {
    var u = $('username'), c = $('comment'); if (!u || !c) return;
    var name = u.value.trim().slice(0, 60), text = c.value.trim().slice(0, 1000);
    if (!text) { toast('Please write a comment first.'); c.focus(); return; }
    if (isAbusive(text) || isAbusive(name)) { toast('🚫 Your comment contains abusive words and was not posted.'); return; }
    comments.push({ name: name || 'Anonymous', comment: text });
    save('comments', comments);
    u.value = ''; c.value = '';
    renderComments(); toast('Comment posted ✔');
  };

  /* ---------- rating ---------- */
  function rating() {
    var out = $('like-percentage'); if (!out) return;
    var inputs = doc.querySelectorAll('.stars input[type="radio"]');
    var POP = 900000000000;
    function show(r) {
      var liked = r >= 4 ? 1 : 0;
      out.textContent = '👍 Liked by ' + ((liked / POP) * 100).toFixed(8) + "% of the world's population";
    }
    var saved = store('rating', null);
    [].forEach.call(inputs, function (inp) {
      if (saved && String(saved) === inp.value) { inp.checked = true; show(+saved); }
      inp.addEventListener('change', function () { save('rating', +inp.value); show(+inp.value); toast('Thanks for rating us ⭐'); });
    });
  }

  function init() {
    initAos(); typewriter(); showShares(); renderComments(); rating();
    var c = $('comment');
    if (c) c.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') window.submitComment(); });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();

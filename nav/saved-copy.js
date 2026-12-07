(function (w, d) {
  if (w.cwSaved) { return; }
  var PRE = 'cw-sc-';
  var OLD = ['cw-gp-bundle-', 'cw-mygroups-'];
  var DAY = 24 * 60 * 60 * 1000;
  function norm(s) { return String(s || '').trim().split('.').join('').toLowerCase(); }
  function me() {
    try { return (w.CW && w.CW.me) ? w.CW.me() : { id: '', known: false, viewing: false }; } catch (e) { return { id: '', known: false, viewing: false }; }
  }
  function owner() {
    var m = me();
    return (m && m.known && !m.viewing && !m.signedOutView) ? norm(m.id) : '';
  }
  function realOwner() {
    try { var r = (w.CW && w.CW.realMe) ? w.CW.realMe() : null; return r && r.known ? norm(r.id) : ''; } catch (e) { return ''; }
  }
  function keys() { try { return Object.keys(w.localStorage); } catch (e) { return []; } }
  function sweep() {
    var who = realOwner(), now = Date.now();
    keys().forEach(function (k) {
      try {
        if (k.indexOf(PRE) === 0) {
          var o = JSON.parse(w.localStorage.getItem(k) || 'null');
          if (!who || !o || o.o !== who || !(now - Number(o.at || 0) < DAY)) { w.localStorage.removeItem(k); }
          return;
        }
        for (var i = 0; i < OLD.length; i++) { if (k.indexOf(OLD[i]) === 0 && k !== 'cw-mygroups-v4') { w.localStorage.removeItem(k); return; } }
      } catch (e) {}
    });
    try { Object.keys(w.sessionStorage).forEach(function (k) { if (k.indexOf('cw-mygroups-') === 0 && k !== 'cw-mygroups-v4') { w.sessionStorage.removeItem(k); } }); } catch (e) {}
  }
  function get(name) {
    var who = owner(); if (!who) { return null; }
    try {
      var o = JSON.parse(w.localStorage.getItem(PRE + name) || 'null');
      if (!o || o.o !== who || !(Date.now() - Number(o.at || 0) < DAY)) { return null; }
      return o.d == null ? null : o.d;
    } catch (e) { return null; }
  }
  function put(name, data) {
    var who = owner(); if (!who || data == null) { return; }
    try { w.localStorage.setItem(PRE + name, JSON.stringify({ o: who, at: Date.now(), d: data })); }
    catch (e) { try { sweep(); w.localStorage.setItem(PRE + name, JSON.stringify({ o: who, at: Date.now(), d: data })); } catch (e2) {} }
  }
  function drop(name) { try { w.localStorage.removeItem(PRE + name); } catch (e) {} }

  (function () {
    var st = d.createElement('style');
    st.textContent = '.cw-sc-upd{color:#1F699E;font-size:13px;font-weight:400;white-space:nowrap;animation:cw-sc-breathe 1.6s ease-in-out infinite;}'
      + '.cw-sc-upd.cw-sc-corner{position:absolute;top:8px;right:12px;z-index:2;}'
      + '.cw-sc-upd.cw-sc-left{margin-right:8px;}'
      + '[data-sc-hid]{visibility:hidden !important;}'
      + '@keyframes cw-sc-breathe{0%,100%{opacity:1}50%{opacity:.62}}';
    (d.head || d.documentElement).appendChild(st);
  })();

  function isLinkish(btn) {
    if (!btn) { return true; }
    if (btn.hasAttribute('data-sc-link')) { return true; }
    var t = String(btn.textContent || '').trim();
    return /^(View|Show|See|Open|Back|Close|More|Less)\b/i.test(t) || btn.getAttribute('aria-expanded') != null;
  }
  function viewOf(box) {
    var all = box.querySelectorAll('a, button'), any = null;
    for (var i = 0; i < all.length; i++) {
      var t = String(all[i].textContent || '').trim();
      if (!/^View\b/.test(t)) { continue; }
      if (all[i].offsetParent !== null) { return all[i]; }
      if (!any && all[i].style.display !== 'none') { any = all[i]; }
    }
    return any;
  }
  var busy = typeof WeakMap === 'function' ? new WeakMap() : null;
  function guard(e) {
    var box = e.currentTarget;
    if (!box.classList.contains('cw-sc-wait')) { return; }
    var b = e.target && e.target.closest ? e.target.closest('button, [role="button"], input[type="submit"]') : null;
    if (!b || !box.contains(b) || (b.closest('a') && box.contains(b.closest('a'))) || isLinkish(b)) { return; }
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
  }
  function mark(box, on) {
    if (!box) { return; }
    if (box.length != null && !box.nodeType) { for (var i = 0; i < box.length; i++) { mark(box[i], on); } return; }
    var n = busy ? (busy.get(box) || 0) : 0;
    n = Math.max(0, n + (on ? 1 : -1));
    if (busy) { busy.set(box, n); }
    var have = box.querySelector(':scope > .cw-sc-upd, .cw-sc-upd[data-sc-for]');
    if (!on && n > 0) { return; }
    if (!on) {
      box.querySelectorAll('[data-sc-hid]').forEach(function (h) { h.removeAttribute('data-sc-hid'); });
      box.classList.remove('cw-sc-wait');
      box.querySelectorAll('.cw-sc-upd').forEach(function (u) { u.remove(); });
      return;
    }
    box.classList.add('cw-sc-wait');
    if (!box._cwScGuard) { box._cwScGuard = true; box.addEventListener('click', guard, true); }
    box.querySelectorAll('button, [role="button"], input[type="submit"]').forEach(function (h) { if (!isLinkish(h) && !(h.closest('a') && box.contains(h.closest('a')))) { h.setAttribute('data-sc-hid', '1'); } });
    place(box, have);
  }
  function place(box, have) {
    if (!box.classList.contains('cw-sc-wait')) { return; }
    box.querySelectorAll('.cw-sc-upd').forEach(function (u) { if (u !== have) { u.remove(); } });
    var u = have || d.createElement('span');
    u.className = 'cw-sc-upd'; u.setAttribute('data-sc-for', '1'); u.setAttribute('role', 'status'); u.textContent = 'Updating...';
    var at = box.getAttribute('data-sc-at');
    var v = at ? box.querySelector(at) : viewOf(box);
    if (v && v.parentNode) {
      u.classList.add('cw-sc-left');
      if (u.nextSibling !== v) { v.parentNode.insertBefore(u, v); }
    } else {
      u.classList.add('cw-sc-corner');
      if (w.getComputedStyle(box).position === 'static') { box.style.position = 'relative'; }
      if (u.parentNode !== box) { box.appendChild(u); }
    }
  }
  function remark(box) { if (box && box.classList && box.classList.contains('cw-sc-wait')) { place(box, box.querySelector('.cw-sc-upd')); } }
  function boxes(b) {
    if (!b) { return []; }
    if (typeof b === 'function') { try { b = b(); } catch (e) { return []; } }
    if (typeof b === 'string') { return [].slice.call(d.querySelectorAll(b)); }
    if (b.nodeType) { return [b]; }
    return [].slice.call(b).filter(Boolean);
  }
  function same(a, b) { try { return JSON.stringify(a) === JSON.stringify(b); } catch (e) { return false; } }

  function load(name, url, draw, opt) {
    opt = opt || {};
    var saved = opt.fresh ? null : get(name), drewSaved = false, marked = [];
    if (saved != null) {
      try { draw(saved, true); drewSaved = true; } catch (e) { drewSaved = false; }
    }
    if (drewSaved) { marked = boxes(opt.box); marked.forEach(function (b) { mark(b, true); }); }
    function unmark() { marked.forEach(function (b) { mark(b, false); }); marked = []; }
    var p = typeof url === 'function' ? url() : fetch(url, opt.init).then(function (r) { return r.json(); });
    return Promise.resolve(p).then(function (fresh) {
      var good = opt.good ? opt.good(fresh) : fresh != null;
      if (!good) {
        unmark();
        if (!drewSaved && opt.fail) { opt.fail(fresh); }
        return drewSaved ? saved : fresh;
      }
      put(name, opt.keep ? opt.keep(fresh) : fresh);
      if (!drewSaved || !same(saved, opt.keep ? opt.keep(fresh) : fresh)) { draw(fresh, false); }
      unmark();
      return fresh;
    }, function (err) {
      unmark();
      if (!drewSaved && opt.fail) { opt.fail(err); }
      return drewSaved ? saved : null;
    });
  }

  sweep();
  w.cwSaved = { get: get, put: put, drop: drop, mark: mark, remark: remark, load: load, sweep: sweep, allowed: function () { return !!owner(); } };
})(window, document);

/*
  Copyright 2026 DayBalancer LLC. All rights reserved.
  Version: V1.00 | Date: 2026-12-08
  hello@creating.works
*/
(function (w, d) {
  var BASE = 'https://cw-photos.jessieupp.workers.dev/n/';
  var CSS = '.cwnp{margin-top:10px;}'
    + '.cwnp-upd{color:#1F699E;font-size:14px;margin:0;animation:cwnpb 1.6s ease-in-out infinite;}'
    + '@keyframes cwnpb{0%,100%{opacity:.55}50%{opacity:1}}'
    + '.cwnp-row{display:flex;flex-wrap:wrap;gap:8px;}.cwnp-row:not(:empty){margin-bottom:10px;}'
    + '.cwnp-it{position:relative;width:96px;height:96px;border:1.5px solid #DDE3EA;border-radius:12px;overflow:hidden;background:#EEF1F5;}'
    + '.cwnp-it.big{width:100%;height:auto;min-height:96px;}'
    + '.cwnp-it img{display:block;width:100%;height:100%;object-fit:cover;cursor:pointer;}.cwnp-it.big img{height:auto;}'
    + '.cwnp-x{position:absolute;top:4px;right:4px;min-width:24px;height:24px;padding:0 7px;border:1.5px solid #DDE3EA;border-radius:12px;background:#fff;color:#2F3D4F;font:700 12px/1 inherit;font-family:inherit;cursor:pointer;}'
    + '.cwnp-add{border:0;border-radius:24px;background:#1F699E;color:#fff;font-family:inherit;font-size:13px;font-weight:700;padding:7px 14px;cursor:pointer;}'
    + '.cwnp-say{font-size:13px;color:#2F3D4F;margin:6px 0 0;}.cwnp-say:empty{display:none;}'
    + '.cwnp [hidden]{display:none !important;}'
    + '@media (prefers-reduced-motion:reduce){.cwnp-upd{animation:none;}}';
  var live = null, styled = false;

  function el(tag, cls, text) {
    var n = d.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function shrink(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('type')); };
      img.onload = function () {
        var k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
        var c = d.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * k));
        c.height = Math.max(1, Math.round(img.naturalHeight * k));
        var g = c.getContext('2d');
        g.fillStyle = '#fff';
        g.fillRect(0, 0, c.width, c.height);
        g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { if (b) res(b); else rej(new Error('type')); }, 'image/jpeg', 0.82);
      };
      img.src = url;
    });
  }

  function mount(o) {
    var area = o && o.area;
    if (!area || !o.eventId || !o.me || !o.token || o.viewing) return;
    var who = o.eventId + '|' + o.me;
    var old = area.parentNode.querySelector('.cwnp');
    if (old) { if (old.dataset.for === who) return; old.remove(); }
    if (!styled) { var s = el('style'); s.textContent = CSS; d.head.appendChild(s); styled = true; }

    var box = el('div', 'cwnp'); box.dataset.for = who;
    var upd = el('p', 'cwnp-upd', 'Updating...');
    var row = el('div', 'cwnp-row');
    var add = el('button', 'cwnp-add', 'Add a photo'); add.type = 'button'; add.hidden = true;
    var pick = el('input'); pick.type = 'file'; pick.accept = 'image/*'; pick.multiple = true; pick.hidden = true;
    var say = el('p', 'cwnp-say'); say.setAttribute('role', 'status');
    [upd, row, add, pick, say].forEach(function (n) { box.appendChild(n); });
    area.parentNode.insertBefore(box, area.nextSibling);

    var url = BASE + encodeURIComponent(o.eventId);
    var pass = '', max = 20, ready = false, queue = Promise.resolve();

    function head(more) {
      var h = { 'x-cw-id': o.me, 'x-cw-token': o.token };
      if (o.real) h['x-cw-real'] = o.real;
      for (var k in more) h[k] = more[k];
      return h;
    }
    function tell(t) { say.textContent = t || ''; }

    function tile(pid, blob) {
      var it = el('div', 'cwnp-it');
      var img = el('img'); img.alt = 'Photo in the shared notes';
      var x = el('button', 'cwnp-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Remove photo');
      it.appendChild(img); it.appendChild(x); row.appendChild(it);
      img.onclick = function () { it.classList.toggle('big'); };
      var armed = null;
      x.onclick = function () {
        if (!armed) {
          x.textContent = 'Remove?';
          armed = setTimeout(function () { armed = null; x.textContent = '×'; }, 4000);
          return;
        }
        clearTimeout(armed); armed = null; x.disabled = true; tell('');
        fetch(url + '/' + pid, { method: 'DELETE', cache: 'no-store', headers: head() })
          .then(function (r) { if (!r.ok) throw 0; it.remove(); tell('Photo removed.'); })
          .catch(function () { x.disabled = false; x.textContent = '×'; tell('The photo was not removed. Try again.'); });
      };
      if (blob) { img.src = URL.createObjectURL(blob); return Promise.resolve(); }
      return fetch(url + '/' + pid, { cache: 'no-store', headers: head({ 'x-cw-pass': pass }) })
        .then(function (r) { if (!r.ok) throw 0; return r.blob(); })
        .then(function (b) { img.src = URL.createObjectURL(b); });
    }

    function send(file) {
      if (row.children.length >= max) { tell('These notes hold up to ' + max + ' photos.'); return Promise.resolve(); }
      tell('Adding photo...');
      var small;
      return shrink(file)
        .then(function (b) {
          small = b;
          return fetch(url, { method: 'POST', cache: 'no-store', headers: head({ 'Content-Type': 'image/jpeg' }), body: b });
        })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j || j.status !== 'ok') throw new Error((j && j.code) || '');
          pass = j.pass || pass;
          tile(j.id, small);
          tell('Photo added.');
        })
        .catch(function (e) {
          var m = e && e.message;
          tell(m === 'type' ? 'That is not a picture we can take.'
            : m === 'full' ? 'These notes hold up to ' + max + ' photos.'
            : 'The photo was not added. Try again.');
        });
    }
    function take(files) {
      Array.prototype.forEach.call(files, function (f) { queue = queue.then(function () { return send(f); }); });
    }

    add.onclick = function () { pick.click(); };
    pick.onchange = function () { take(pick.files); pick.value = ''; };
    live = {
      box: box,
      paste: function (ev) {
        if (!ready || !box.offsetParent) return;
        var t = ev.target;
        if (t !== area && t !== d.body && !box.contains(t)) return;
        var files = Array.prototype.filter.call((ev.clipboardData && ev.clipboardData.files) || [], function (f) { return /^image\//.test(f.type); });
        if (!files.length) return;
        ev.preventDefault();
        take(files);
      }
    };

    fetch(url, { cache: 'no-store', headers: head() })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || j.status !== 'ok') throw 0;
        pass = j.pass; max = j.max || max;
        return Promise.all((j.photos || []).map(function (pid) { return tile(pid); }));
      })
      .then(function () { upd.hidden = true; add.hidden = false; ready = true; })
      .catch(function () { upd.hidden = true; tell('The photos did not load. Refresh to try again.'); });
  }

  d.addEventListener('paste', function (ev) { if (live && d.contains(live.box)) live.paste(ev); });
  w.cwNotePhotos = { mount: mount };
})(window, document);

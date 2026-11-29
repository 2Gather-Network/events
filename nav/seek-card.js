/* Copyright 2026 DayBalancer LLC. All rights reserved. */
(function () {
  'use strict';
  if (window.CWSeekCard) { return; }
  var d = document, GS = 'https://cw-api-gate.jessieupp.workers.dev';
  var KINDS = [['skill', 'Person/skill'], ['space', 'Space'], ['thing', 'Thing'], ['experience', 'Experience']];
  var CATS = null;
  function css() {
    if (d.getElementById('sk-css')) { return; }
    var s = d.createElement('style'); s.id = 'sk-css';
    s.textContent = '.sk-card{flex-basis:100%;width:100%;border:1.5px solid #DDE3EA;border-radius:12px;background:#fff;padding:12px;box-sizing:border-box;font-family:\'Nunito Sans\',sans-serif;color:#1A2E42}'
      + '.sk-card input[type=text],.sk-card textarea,.sk-card select{width:100%;box-sizing:border-box;border:1.5px solid #DDE3EA;background:#fff;border-radius:10px;padding:8px 10px;font:inherit;font-size:13.5px;color:#1A2E42;outline:none;margin:0 0 8px}'
      + '.sk-card textarea{resize:none;overflow:hidden;line-height:1.45}'
      + '.sk-pills{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}'
      + '.sk-pill{font:600 11.5px \'Nunito Sans\',sans-serif;padding:5px 10px;border-radius:20px;border:1.5px solid #DDE3EA;background:#fff;color:#1A2E42;cursor:pointer}'
      + '.sk-pill.on{background:#1F699E;border-color:#1F699E;color:#fff}'
      + '.sk-loc{display:flex;align-items:center;gap:8px;font-size:13.5px;margin:2px 0 10px}'
      + '.sk-loc input{accent-color:#1F699E;width:16px;height:16px;margin:0}'
      + '.sk-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}'
      + '.sk-row .sk-gap{flex:1}'
      + '.sk-save{background:#1F699E;border-color:#1F699E;color:#fff}'
      + '.sk-msg{font-size:13px;color:#2F3D4F;margin:0 0 8px}';
    d.head.appendChild(s);
  }
  function el(tag, cls, txt) { var e = d.createElement(tag); if (cls) { e.className = cls; } if (txt != null) { e.textContent = txt; } return e; }
  function pill(txt, cls) { var b = el('button', 'sk-pill' + (cls ? ' ' + cls : ''), txt); b.type = 'button'; return b; }
  function bits(raw) {
    raw = String(raw || '');
    var detail = '', t = raw.indexOf('~');
    if (t > -1) { try { detail = decodeURIComponent(raw.slice(t + 1)); } catch (e) { detail = raw.slice(t + 1); } raw = raw.slice(0, t); }
    var p = raw.split(':'), out = { name: p[0].trim(), kind: '', cat: '', local: false, detail: detail }, rest = [];
    for (var i = 1; i < p.length; i++) { var s = String(p[i] || '').trim(), l = s.toLowerCase(); if (l === 'local') { out.local = true; } else if (l === 'skill' || l === 'thing' || l === 'space' || l === 'experience') { out.kind = l; } else if (s) { rest.push(s); } }
    if (rest.length) { out.cat = rest[rest.length - 1]; }
    return out;
  }
  function join(b) { var o = [b.name]; if (b.local) { o.push('local'); } if (b.kind) { o.push(b.kind); } if (b.cat) { o.push(b.cat); } return o.join(':') + (b.detail ? '~' + encodeURIComponent(b.detail) : ''); }
  function same(a, b) { return String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase(); }
  function entryOf(w, key, name) { var list = []; try { list = w.gpPickedWords(key) || []; } catch (e) { list = []; } for (var i = 0; i < list.length; i++) { if (same(bits(list[i]).name, name)) { return list[i]; } } return ''; }
  function cats() {
    if (CATS) { return CATS; }
    CATS = fetch(GS + '?action=getReferenceData', { referrerPolicy: 'no-referrer' }).then(function (r) { return r.json(); }).then(function (rd) {
      var seen = {}, out = [];
      ((rd && rd.skills) || []).forEach(function (x) { var c = String((x && x.category) || '').trim(); if (c && !seen[c.toLowerCase()]) { seen[c.toLowerCase()] = 1; out.push(c); } });
      return out.sort();
    }).catch(function () { CATS = null; return []; });
    return CATS;
  }
  function open(host, o) {
    css();
    o = o || {};
    var seek = o.dir !== 'offer', page = seek ? 'needs' : 'offers', key = seek ? 'introNeed' : 'introOffer';
    var Q = window.CWQuickSave, editing = !!o.word, cur = { name: o.word || '', kind: 'skill', cat: '', local: false, detail: '' }, busy = false, gone = false;
    var card = el('div', 'sk-card'); host.innerHTML = ''; host.appendChild(card);
    var done = function (v) { if (gone) { return; } gone = true; if (o.onDone) { o.onDone(v); } };
    var cancel = function () { if (gone) { return; } gone = true; if (o.onCancel) { o.onCancel(); } };
    if (!Q || !Q.peek || !Q.run) { card.appendChild(el('p', 'sk-msg', 'Could not open this just now. Try again.')); return; }
    if (!editing) { draw(); return; }
    card.appendChild(el('p', 'sk-msg', 'Loading information...'));
    Q.peek(page).then(function (w) {
      if (gone) { return; }
      var raw = w ? entryOf(w, key, o.word) : '';
      if (!w || !raw) { card.innerHTML = ''; card.appendChild(el('p', 'sk-msg', 'Could not open this just now. Try again.')); var c0 = pill('Cancel'); c0.onclick = cancel; card.appendChild(c0); return; }
      cur = bits(raw); if (!cur.kind) { cur.kind = 'skill'; }
      draw();
    }, function () { if (!gone) { card.innerHTML = ''; card.appendChild(el('p', 'sk-msg', 'Could not open this just now. Try again.')); } });
    function draw() {
      card.innerHTML = '';
      var t = el('input'); t.type = 'text'; t.value = cur.name; t.placeholder = 'Title (required)'; t.setAttribute('aria-label', 'Title');
      var kinds = el('div', 'sk-pills'), kind = cur.kind || 'skill';
      var cat = el('select'); cat.setAttribute('aria-label', 'Category');
      var fillCats = function () {
        cat.innerHTML = ''; var none = el('option', '', 'No category'); none.value = ''; cat.appendChild(none);
        cats().then(function (list) {
          var l = list.slice(); if (cur.cat && !l.some(function (x) { return same(x, cur.cat); })) { l.push(cur.cat); }
          l.forEach(function (c) { var op = el('option', '', c); op.value = c; if (same(c, cur.cat)) { op.selected = true; } cat.appendChild(op); });
        });
      };
      var showCat = function () { cat.style.display = kind === 'skill' ? '' : 'none'; };
      KINDS.forEach(function (k) {
        var b = pill(k[1], k[0] === kind ? 'on' : ''); b.setAttribute('aria-pressed', k[0] === kind ? 'true' : 'false');
        b.onclick = function () { kind = k[0]; Array.prototype.forEach.call(kinds.children, function (x, i) { var on = KINDS[i][0] === kind; x.className = 'sk-pill' + (on ? ' on' : ''); x.setAttribute('aria-pressed', on ? 'true' : 'false'); }); showCat(); };
        kinds.appendChild(b);
      });
      fillCats(); showCat();
      var det = el('textarea'); det.rows = 1; det.value = cur.detail; det.placeholder = seek ? 'Details: what exactly are you seeking?' : 'Details: what exactly are you offering?'; det.setAttribute('aria-label', 'Details');
      var fit = function () { det.style.height = 'auto'; det.style.height = det.scrollHeight + 'px'; }; det.addEventListener('input', fit); setTimeout(fit, 0);
      var loc = el('label', 'sk-loc'), lc = el('input'); lc.type = 'checkbox'; lc.checked = !!cur.local; loc.appendChild(lc); loc.appendChild(d.createTextNode('Local'));
      var msg = el('p', 'sk-msg'); msg.style.display = 'none';
      var row = el('div', 'sk-row'), cn = pill('Cancel'), del = pill('Delete'), gap = el('span', 'sk-gap'), sv = pill('Save', 'sk-save');
      row.appendChild(cn); if (editing) { row.appendChild(del); } row.appendChild(gap); row.appendChild(sv);
      [t, kinds, cat, det, loc, msg, row].forEach(function (x) { card.appendChild(x); });
      var say = function (s) { msg.textContent = s; msg.style.display = s ? '' : 'none'; };
      cn.onclick = function () { if (!busy) { cancel(); } };
      sv.onclick = function () {
        if (busy) { return; }
        var name = String(t.value || '').replace(/[,~]/g, ' ').replace(/\s+/g, ' ').trim();
        if (!name) { say('Add a title.'); t.focus(); return; }
        busy = true; say('Saving…');
        var next = { name: name, kind: kind, cat: kind === 'skill' ? String(cat.value || '') : '', local: !!lc.checked, detail: String(det.value || '').trim() };
        Q.run(page, function (w, noteMove) {
          if (typeof w.gpTitle === 'function') { next.name = w.gpTitle(next.name) || next.name; }
          var ta = w.document.getElementById('gp-intro-' + key); if (!ta) { throw new Error('box'); }
          var old = editing ? entryOf(w, key, cur.name) : '';
          if (editing && !old) { throw new Error('gone'); }
          var clash = entryOf(w, key, next.name);
          if (clash && (!editing || !same(next.name, cur.name))) { return false; }
          if (old) { w.gpDropWord(key, old, ta); }
          w.gpAddWord(key, join(next), '', ta);
          if (editing && !same(next.name, cur.name)) { noteMove(cur.name, next.name); }
          return true;
        }).then(function (r) {
          busy = false;
          if (r === 'ok' || r === 'notes') { done({ from: editing ? cur.name : '', to: next.name }); }
          else if (r === 'dup') { say('You already have ' + next.name + '.'); }
          else { say('Could not save just now. Try again.'); }
        }, function () { busy = false; say('Could not save just now. Try again.'); });
      };
      del.onclick = function () {
        if (busy) { return; }
        row.innerHTML = '';
        var ask = el('span', '', 'Delete ' + cur.name + ' from your profile?'); ask.style.cssText = 'font-size:13.5px;margin-right:6px';
        var keep = pill('Keep'), yes = pill('Delete', 'sk-save');
        row.appendChild(ask); row.appendChild(keep); row.appendChild(yes);
        keep.onclick = function () { if (!busy) { draw(); } };
        yes.onclick = function () {
          if (busy) { return; }
          busy = true; say('Deleting…');
          Q.run(page, function (w, noteMove) {
            var ta = w.document.getElementById('gp-intro-' + key), old = entryOf(w, key, cur.name);
            if (!ta || !old) { throw new Error('gone'); }
            w.gpDropWord(key, old, ta); noteMove(cur.name, null);
            return true;
          }).then(function (r) {
            busy = false;
            if (r === 'ok' || r === 'notes') { done({ from: cur.name, to: '' }); }
            else { say('Could not delete just now. Try again.'); }
          }, function () { busy = false; say('Could not delete just now. Try again.'); });
        };
      };
      if (!editing) { t.focus(); }
    }
  }
  window.CWSeekCard = { open: open, warm: function (dir) { try { window.CWQuickSave.frame(dir === 'offer' ? 'offers' : 'needs'); } catch (e) {} } };
})();

/* Copyright Creating.Works. All rights reserved. */
(function (w) {
  if (w.cwBioregion) { return; }
  var KEY = 'cw-bio-v1', GS = 'https://cw-api-gate.jessieupp.workers.dev';
  var names = null, asked = null, open = null;
  try { var kept = JSON.parse(w.localStorage.getItem(KEY) || 'null'); if (Array.isArray(kept)) { names = kept; } } catch (e) {}

  function key(s) { return String(s || '').toLowerCase().replace(/[\s\-.'’()&]+/g, ''); }
  function close() {
    if (!open) { return; }
    open.panel.style.display = 'none';
    open.btn.setAttribute('aria-expanded', 'false');
    open = null;
  }
  document.addEventListener('click', function (e) { if (open && !open.wrap.contains(e.target)) { close(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { close(); } });

  function load() {
    if (!asked) {
      asked = fetch(GS + '?action=getCategories&words=1')
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (!d || !Array.isArray(d.bioregions)) { asked = null; return; }
          names = d.bioregions;
          try { w.localStorage.setItem(KEY, JSON.stringify(names)); } catch (e) {}
        })
        .catch(function () { asked = null; });
    }
    return asked;
  }

  w.cwBioListed = function (v) { if (!names) { load(); } return (names || []).some(function (n) { return key(n) === key(v); }); };

  w.cwBioregion = function (host, o) {
    if (!host) { return null; }
    o = o || {};
    var value = String(o.value || '').trim(), said = String(o.note || '');
    host.innerHTML = '';
    if (host.parentNode) { host.parentNode.style.alignItems = 'flex-start'; }
    host.style.cssText = 'display:inline-block;vertical-align:top;max-width:100%;';
    var wrap = document.createElement('span');
    wrap.style.cssText = 'position:relative;display:inline-block;max-width:100%;';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.style.cssText = (o.style || '') + 'cursor:pointer;text-align:left;min-width:215px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
    var panel = document.createElement('div');
    panel.style.cssText = 'display:none;position:absolute;z-index:50;top:calc(100% + 4px);left:0;min-width:260px;max-width:320px;background:#fff;border:1.5px solid #C9DFF3;border-radius:12px;box-shadow:0 8px 24px rgba(26,46,66,.16);padding:8px;';
    var find = document.createElement('input');
    find.type = 'text';
    find.maxLength = 60;
    find.placeholder = 'Search or write one in';
    find.setAttribute('aria-label', 'Search or write one in');
    find.style.cssText = 'width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:9px 12px;border:1.5px solid #DDE3EA;border-radius:9px;margin-bottom:6px;background:#fff;';
    var list = document.createElement('div');
    list.setAttribute('role', 'listbox');
    list.style.cssText = 'max-height:260px;overflow-y:auto;';
    var line = document.createElement('div');
    line.setAttribute('aria-live', 'polite');
    line.style.cssText = 'font-size:12.5px;line-height:1.5;color:#2F3D4F;margin-top:6px;max-width:320px;';

    function listed(v) { return (names || []).some(function (n) { return key(n) === key(v); }); }
    function paintButton() {
      btn.textContent = value || 'Bioregion (optional)';
      var t = said ? 'Not saved: ' + said + '.' : (value && names && !listed(value) ? 'New name: you see it now, others after review.' : '');
      line.textContent = t;
      line.style.color = said ? '#7A2410' : '#2F3D4F';
      line.style.display = t ? 'block' : 'none';
    }
    function pick(v) {
      value = v; said = '';
      close(); paintButton();
      if (o.onChange) { o.onChange(v); }
    }
    function row(text, v, on) {
      var r = document.createElement('div');
      r.setAttribute('role', 'option');
      r.tabIndex = 0;
      r.textContent = text;
      r.style.cssText = 'padding:8px 10px;border-radius:8px;cursor:pointer;font-size:15px;color:#1A2E42;' + (on ? 'background:#F1F3F5;font-weight:700;' : '');
      r.addEventListener('mouseenter', function () { if (!on) { r.style.background = '#F5F7F9'; } });
      r.addEventListener('mouseleave', function () { if (!on) { r.style.background = ''; } });
      r.addEventListener('click', function (e) { e.stopPropagation(); pick(v); });
      r.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); pick(v); } });
      list.appendChild(r);
      return r;
    }
    function paint(looking) {
      var typed = String(find.value || '').replace(/\s+/g, ' ').trim(), k = key(typed);
      list.innerHTML = '';
      var shown = (names || []).filter(function (n) { return !k || key(n).indexOf(k) > -1; });
      shown.forEach(function (n) { row(n, n, key(n) === key(value)); });
      if (k && !(names || []).some(function (n) { return key(n) === k; })) { row('Add “' + typed + '”', typed, false); }
      if (looking) {
        var u = document.createElement('div');
        u.textContent = 'Updating...';
        u.style.cssText = 'padding:8px 10px;font-size:13px;color:#1F699E;';
        if (u.animate) { u.animate([{ opacity: 1 }, { opacity: .35 }, { opacity: 1 }], { duration: 1600, iterations: Infinity }); }
        list.appendChild(u);
      } else if (!list.children.length) {
        var none = document.createElement('div');
        none.textContent = 'None listed yet. Write yours in.';
        none.style.cssText = 'padding:8px 10px;font-size:14px;color:#2F3D4F;';
        list.appendChild(none);
      }
      if (value && !k) { row('Remove ' + value, '', false).style.color = '#1F699E'; }
    }

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      if (open && open.panel === panel) { close(); return; }
      close();
      find.value = '';
      panel.style.display = 'block';
      btn.setAttribute('aria-expanded', 'true');
      open = { wrap: wrap, panel: panel, btn: btn };
      paint(true);
      load().then(function () { paint(false); paintButton(); });
      find.focus();
    });
    find.addEventListener('input', function () { paint(false); });
    find.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') { return; }
      e.preventDefault();
      var first = list.querySelector('[role="option"]');
      if (first && find.value.trim()) { first.click(); }
    });
    panel.addEventListener('click', function (e) { e.stopPropagation(); });

    panel.appendChild(find);
    panel.appendChild(list);
    wrap.appendChild(btn);
    wrap.appendChild(panel);
    host.appendChild(wrap);
    host.appendChild(line);
    paintButton();
    load().then(paintButton);

    return {
      saved: function (name, note) { if (note) { said = String(note); } else if (name !== undefined) { value = String(name || ''); said = ''; } paintButton(); }
    };
  };
})(window);

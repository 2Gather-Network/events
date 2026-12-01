(function (w) {
  if (w.cwFilters) { return; }
  var CSS = [
    '.cwf{font-family:"Nunito Sans",sans-serif;color:#1A2E42}',
    '.cwf-head{display:flex;align-items:center;gap:10px}',
    '.cwf-tog{flex:1;display:flex;align-items:center;gap:8px;background:none;border:0;padding:4px 0;margin:0;cursor:pointer;color:#1A2E42;font:inherit;text-align:left}',
    '.cwf-tog .cwf-t{flex:1;font:800 16px "Nunito Sans",sans-serif}',
    '.cwf-i{width:22px;height:22px;flex:none;border-radius:50%;border:1.5px solid #DCE3EA;background:transparent;color:#4A5A6B;font:700 12px/12px "Nunito Sans",sans-serif;padding:0;cursor:pointer}',
    '.cwf-body{display:flex;flex-direction:column;gap:8px;margin-top:12px}',
    '.cwf.closed .cwf-body{display:none}',
    '.cwf-row{display:flex;align-items:center;gap:8px;width:100%;min-height:39px;border:1.5px solid #DDE4EE;background:#fff;border-radius:22px;padding:6px 12px 6px 14px;margin:0;font:600 13px "Nunito Sans",sans-serif;color:#1A2E42;cursor:pointer;text-align:left}',
    '.cwf-row .cwf-l{flex:1}',
    '.cwf-row .cwf-v,.cwf-n{background:#1F699E;color:#fff;font:800 12px "Nunito Sans",sans-serif;height:22px;min-width:34px;box-sizing:border-box;padding:0 8px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;max-width:150px;overflow:hidden;text-overflow:ellipsis}',
    '.cwf-n{margin-left:8px;vertical-align:middle}',
    '.cwf-row svg,.cwf-tog svg{flex:none}',
    '.cwf-box{border:1.5px solid #DDE4EE;border-radius:14px;padding:12px}',
    '.cwf-sw{display:flex;gap:18px;flex-wrap:wrap;margin-top:6px}',
    '.cwf-s{display:inline-flex;align-items:center;gap:8px;background:none;border:0;padding:4px 2px;margin:0;font:500 12.5px "Nunito Sans",sans-serif;color:#4A5A6B;cursor:pointer}',
    '.cwf-tr{width:38px;height:22px;border-radius:11px;background:#C9D3DE;position:relative;transition:background .15s;flex:none}',
    '.cwf-kn{position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .15s}',
    '.cwf-s[aria-checked="true"] .cwf-tr{background:#1F699E}',
    '.cwf-s[aria-checked="true"] .cwf-kn{left:19px}',
    '.cwf-reset{align-self:flex-start;border:1.5px solid #DCE3EA;background:#fff;color:#4A5A6B;border-radius:8px;padding:6px 11px;margin:4px 0 0;font:400 13px "Nunito Sans",sans-serif;cursor:pointer}',
    '@media (min-width:769px){.cwf-tog svg{display:none}.cwf-tog .cwf-t{font-size:14px}.cwf-tog{cursor:default;pointer-events:none}}',
    '@media (max-width:768px){.cwf-tog > svg:last-child{width:30px;height:30px;padding:5px;box-sizing:border-box;border:1.5px solid #1F699E;border-radius:50%;stroke-width:2.8}}',
    '.cwf button:focus-visible{outline:2px solid #1F699E;outline-offset:2px}'
  ].join('');
  var SL = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1F699E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h7M15 7h5M4 17h3M11 17h9"/><circle cx="13" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>';
  function chev(up) {
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1F699E" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (up ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6') + '"/></svg>';
  }
  function addCss() {
    if (document.getElementById('cwf-style')) { return; }
    var s = document.createElement('style');
    s.id = 'cwf-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text != null) { e.textContent = text; }
    return e;
  }
  w.cwFilters = function (host, opts) {
    if (!host) { return null; }
    addCss();
    opts = opts || {};
    var rows = opts.rows || [];
    var sws = opts.switches || [];
    var st = { open: opts.startOpen !== false, row: opts.startRow || null };
    var root = el('div', 'cwf');
    host.innerHTML = '';
    host.appendChild(root);
    function valOf(r) {
      var v = r.value ? r.value() : '';
      return v ? String(v) : '';
    }
    function onCount() {
      var n = 0;
      rows.forEach(function (r) { if (valOf(r)) { n++; } });
      sws.forEach(function (s) { if (s.on && s.on()) { n++; } });
      return n;
    }
    function draw() {
      if (w.innerWidth > 768) { st.open = true; }
      root.innerHTML = '';
      root.classList.toggle('closed', !st.open);
      var n = onCount();
      var head = el('div', 'cwf-head');
      var tog = el('button', 'cwf-tog');
      tog.type = 'button';
      tog.setAttribute('aria-expanded', st.open ? 'true' : 'false');
      tog.insertAdjacentHTML('beforeend', SL);
      var tt = el('span', 'cwf-t', 'Filters');
      if (n) { tt.appendChild(el('span', 'cwf-n', String(n))); }
      tog.appendChild(tt);
      tog.insertAdjacentHTML('beforeend', chev(st.open));
      tog.addEventListener('click', function () { st.open = !st.open; st.row = null; if (opts.onRow) { opts.onRow(''); } draw(); });
      head.appendChild(tog);
      if (opts.help) {
        var ib = el('button', 'cwf-i', 'i');
        ib.type = 'button';
        ib.setAttribute('aria-label', opts.help.label || 'How filtering works');
        ib.title = opts.help.label || 'How filtering works';
        ib.addEventListener('click', function (e) { if (opts.help.onClick) { opts.help.onClick(e, ib); } });
        head.appendChild(ib);
      }
      root.appendChild(head);
      var body = el('div', 'cwf-body');
      rows.forEach(function (r) {
        var v = valOf(r);
        var isOpen = st.row === r.key;
        var b = el('button', 'cwf-row' + (v ? ' set' : ''));
        b.type = 'button';
        b.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        b.appendChild(el('span', 'cwf-l', r.label));
        b.appendChild(el('span', 'cwf-v', v || 'All'));
        b.insertAdjacentHTML('beforeend', chev(isOpen));
        b.addEventListener('click', function () { st.row = isOpen ? null : r.key; if (opts.onRow) { opts.onRow(st.row || ''); } draw(); });
        body.appendChild(b);
        if (isOpen && r.open) {
          var box = el('div', 'cwf-box');
          body.appendChild(box);
          r.open(box, api);
        }
      });
      if (sws.length) {
        var swr = el('div', 'cwf-sw');
        sws.forEach(function (s) {
          var on = !!(s.on && s.on());
          var t = el('button', 'cwf-s');
          t.type = 'button';
          t.setAttribute('role', 'switch');
          t.setAttribute('aria-checked', on ? 'true' : 'false');
          var tr = el('span', 'cwf-tr');
          tr.appendChild(el('span', 'cwf-kn'));
          t.appendChild(tr);
          t.appendChild(document.createTextNode(s.label));
          t.addEventListener('click', function () { if (s.set) { s.set(!on); } draw(); if (opts.onChange) { opts.onChange(); } });
          swr.appendChild(t);
        });
        body.appendChild(swr);
      }
      var rs = el('button', 'cwf-reset', 'Reset');
      rs.type = 'button';
      rs.addEventListener('click', function () { st.row = null; if (opts.onReset) { opts.onReset(); } draw(); if (opts.onChange) { opts.onChange(); } });
      body.appendChild(rs);
      root.appendChild(body);
    }
    var api = {
      refresh: function () { draw(); if (opts.onChange) { opts.onChange(); } },
      redraw: draw,
      closeRow: function () { st.row = null; draw(); },
      setOpen: function (o) { st.open = !!o; st.row = null; draw(); },
      count: onCount
    };
    draw();
    return api;
  };
})(window);

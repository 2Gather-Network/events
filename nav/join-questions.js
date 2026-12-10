(function(){
  var SEP = ' › ';
  var REC = ['Play', 'Outdoors', 'Movement', 'Arts & Expression', 'Food & Drink', 'Travel'];
  var PER = ['Home Life', 'Animals', 'Rest & Recovery', 'Personal Care & Beauty', 'Medical', 'Personal security', 'Belief & Meaning'];
  var KINDS = ['Recreational', 'Personal', 'Professional', 'Skills', 'Eco/social cause'];
  var ALL = { Ecological: 'All eco', Social: 'All social', Professional: 'All professional' };
  var TEST = (function(){
    try {
      var q = new URLSearchParams(location.search).get('jointest');
      if (q === '1') localStorage.setItem('cw-test-join', '1');
      else if (q === '0') localStorage.removeItem('cw-test-join');
      return localStorage.getItem('cw-test-join') === '1';
    } catch (e) { return false; }
  })();
  var words = null;
  function el(tag, css, text){ var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; }
  function list(v){ v = String(v || ''); return v.split(/[;|]/.test(v) ? /[;|]/ : ',').map(function(x){ return x.trim(); }).filter(Boolean); }
  function low(w){ return String(w || '').trim().toLowerCase(); }
  function kindOf(field, top){
    if (field === 'cares') return 'Eco/social cause';
    if (field === 'skills') return 'Skills';
    if (top === 'Personal Care') top = 'Personal Care & Beauty';
    if (top === 'Recreational' || REC.indexOf(top) > -1) return 'Recreational';
    if (top === 'Personal' || PER.indexOf(top) > -1) return 'Personal';
    return 'Professional';
  }
  var BASE = 'display:inline-flex;align-items:center;line-height:1.3;cursor:pointer;border-radius:999px;padding:7px 14px;margin:0;font-family:inherit;font-size:14px;';
  var OFF = BASE + 'background:#fff;color:#1A2E42;border:1.5px solid #C9D6E2;font-weight:400;';
  var ON = BASE + 'background:#1F699E;color:#fff;border:1.5px solid #1F699E;font-weight:400;';
  var LOCKED = BASE + 'background:#F1F4F8;color:#5A6473;border:1.5px solid #DDE3EA;cursor:default;';
  var LINE = BASE + 'background:#fff;color:#1F699E;border:2px solid #1F699E;font-weight:700;';
  var FIELD = 'box-sizing:border-box;height:42px;border:1.5px solid #DDE3EA;background:#fff;border-radius:10px;padding:0 13px;margin:0;font-family:inherit;font-size:15px;color:#1A2E42;';
  function loadWords(gs, cb){
    if (words) { cb(); return; }
    fetch(gs + '?action=getCategories&words=1').then(function(r){ return r.json(); }).then(function(d){
      var cols = (d && d.wordCols) || [], wi = cols.indexOf('word'), si = cols.indexOf('sensitive');
      if (wi < 0) wi = 1;
      words = ((d && d.words) || []).filter(function(r){ return !(si > -1 && String(r[si]).toUpperCase() === 'TRUE'); }).map(function(r){ return String(r[wi] || '').trim(); }).filter(Boolean);
      cb();
    }).catch(function(){ words = []; cb(); });
  }
  function ask(o){
    var box = o.box, res = o.res || {}, mine = o.mine || {};
    var order = [], on = {}, chips = [], groups = [];
    box.appendChild(el('div', 'font-size:17px;font-weight:700;color:#1A2E42;margin:0 0 4px;line-height:1.4;', 'What are your interests for joining ' + o.name + '?'));
    box.appendChild(el('div', 'font-size:14px;color:#2F3D4F;margin:0 0 12px;', 'Pick one or more.'));
    var find = el('input', FIELD + 'display:block;width:100%;margin:0 0 8px;');
    find.type = 'text'; find.maxLength = 60; find.placeholder = '🔍 Search'; find.setAttribute('aria-label', 'Search');
    box.appendChild(find);
    var sug = el('div', 'display:flex;gap:8px;flex-wrap:wrap;margin:0 0 8px;');
    box.appendChild(sug);
    var err = el('div', 'font-size:14px;color:#7A2410;margin:0 0 8px;');
    function chip(row, name, label, key, group, start){
      if (on.hasOwnProperty(key)) return;
      var locked = !!mine[low(name)];
      order.push(key); on[key] = !locked && !!start;
      var c = el('button'); c.type = 'button';
      if (locked) { c.disabled = true; c.setAttribute('aria-disabled', 'true'); c.title = 'Already in your profile'; }
      function paint(){
        c.style.cssText = locked ? LOCKED : (on[key] ? ON : OFF);
        c.textContent = locked ? label + ' · Already in your profile' : label;
        c.setAttribute('aria-pressed', on[key] ? 'true' : 'false');
      }
      c.addEventListener('click', function(){ if (locked) return; on[key] = !on[key]; paint(); err.textContent = ''; });
      paint(); row.appendChild(c);
      chips.push({ c: c, name: low(name), text: low(key), group: group });
    }
    function newRow(){ return el('div', 'display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px;'); }
    var fields = [['joys', res.joys], ['skills', res.skills], ['cares', res.cares]];
    if (!fields.some(function(f){ return String(f[1] || '').trim(); })) fields[0][1] = [res.kinds, res.choices].join(';');
    var found = {};
    fields.forEach(function(f){
      list(f[1]).forEach(function(k){
        var seg = k.split(/\s*›\s*/).map(function(x){ return x.trim(); }).filter(Boolean);
        if (!seg.length) return;
        var kind = kindOf(f[0], seg[0]);
        var sub = kind === 'Eco/social cause' && (seg.length > 1 || seg[0] === 'Ecological' || seg[0] === 'Social') ? seg[0] : '';
        found[kind] = found[kind] || { order: [], subs: {} };
        if (!found[kind].subs[sub]) { found[kind].subs[sub] = []; found[kind].order.push(sub); }
        found[kind].subs[sub].push({ field: f[0], seg: seg });
      });
    });
    KINDS.forEach(function(kind){
      if (!found[kind]) return;
      var g = { wrap: el('div', 'margin:6px 0 0;'), parts: [] };
      g.wrap.appendChild(el('div', 'font-size:16px;font-weight:700;color:#1A2E42;margin:0 0 8px;', kind));
      found[kind].order.sort().forEach(function(sub){
        var part = el('div'), row = newRow();
        if (sub) part.appendChild(el('div', 'font-size:14px;font-weight:700;color:#2F3D4F;margin:0 0 6px;', sub));
        part.appendChild(row); g.wrap.appendChild(part);
        found[kind].subs[sub].forEach(function(it){
          var name = it.seg[it.seg.length - 1];
          chip(row, name, it.seg.length === 1 && ALL[name] ? ALL[name] : name, it.field + ':' + it.seg.join(SEP), part, false);
        });
        g.parts.push(part);
      });
      box.appendChild(g.wrap); groups.push(g);
    });
    var ownRow = newRow(); ownRow.style.marginTop = '6px'; box.appendChild(ownRow);
    var other = el('button', LINE, '+ Other'); other.type = 'button'; ownRow.appendChild(other);
    var entry = el('div', 'display:none;gap:8px;flex-wrap:wrap;margin:0 0 10px;');
    var inp = el('input', FIELD + 'flex:1 1 200px;min-width:0;');
    inp.type = 'text'; inp.maxLength = 60; inp.placeholder = 'Type one, then press Add'; inp.setAttribute('aria-label', 'Add your own idea');
    var add = el('button', LINE, 'Add'); add.type = 'button';
    entry.appendChild(inp); entry.appendChild(add); box.appendChild(entry);
    function own(w){
      var holder = newRow();
      chip(holder, w, w, w, null, true);
      if (holder.firstChild) ownRow.insertBefore(holder.firstChild, other);
    }
    function addOwn(){
      var dupe = false;
      String(inp.value || '').split(',').forEach(function(w){
        w = w.trim().replace(/[|;›]/g, '');
        if (w && window.CW && CW.sentence) w = CW.sentence(w);
        if (!w) return;
        if (mine[low(w)]) { dupe = true; return; }
        own(w);
      });
      inp.value = ''; err.textContent = dupe ? 'That is already in your profile.' : '';
    }
    other.addEventListener('click', function(){
      var open = entry.style.display === 'none';
      entry.style.display = open ? 'flex' : 'none';
      if (open) inp.focus();
    });
    add.addEventListener('click', addOwn);
    inp.addEventListener('keydown', function(e){ if (e.key === 'Enter') { e.preventDefault(); addOwn(); } });
    function filter(){
      var q = low(find.value);
      chips.forEach(function(b){ b.c.style.display = (!q || b.text.indexOf(q) > -1) ? 'inline-flex' : 'none'; });
      groups.forEach(function(g){
        var any = false;
        g.parts.forEach(function(part){
          var hit = chips.some(function(b){ return b.group === part && b.c.style.display !== 'none'; });
          part.style.display = hit ? '' : 'none'; if (hit) any = true;
        });
        g.wrap.style.display = any ? '' : 'none';
      });
      sug.innerHTML = '';
      if (q.length < 2) return;
      loadWords(o.gs, function(){
        if (low(find.value) !== q) return;
        sug.innerHTML = '';
        var have = {};
        chips.forEach(function(b){ have[b.name] = 1; });
        words.filter(function(w){ var l = low(w); return l.indexOf(q) > -1 && !have[l] && !mine[l]; }).slice(0, 8).forEach(function(w){
          var s = el('button', LINE, '+ ' + w); s.type = 'button';
          s.addEventListener('click', function(){ own(w); find.value = ''; err.textContent = ''; filter(); });
          sug.appendChild(s);
        });
      });
    }
    find.addEventListener('input', filter);
    find.addEventListener('keydown', function(e){ if (e.key === 'Enter') e.preventDefault(); });
    box.appendChild(err);
    var go = el('button', o.goCss || '', o.goText); go.type = 'button'; if (o.goClass) go.className = o.goClass;
    var foot = el('div', 'display:flex;margin:18px 0 0;'); foot.appendChild(go); box.appendChild(foot);
    go.addEventListener('click', function(){
      if (inp.value.trim()) addOwn();
      var chosen = order.filter(function(k){ return on[k]; });
      if (!chosen.length) { err.textContent = 'Pick at least one.'; return; }
      o.send(chosen.join(';'), go, err);
    });
  }
  window.cwJoinQuestions = { on: function(){ return TEST; }, ask: ask };
})();

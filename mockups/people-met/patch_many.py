import sys
p=sys.argv[1]; s=open(p).read()
def sub(a,b):
    global s
    n=s.count(a)
    if n!=1: raise SystemExit('count %d for %r'%(n,a))
    s=s.replace(a,b)
i=s.index('id="add-pic" data-way="pic"'); j=s.index('</button></div>',i)+len('</button>')
s=s[:j]+'<button type="button" class="tile" id="add-many" data-way="many"><span class="tic"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5M16 5.5a3 3 0 0 1 0 5.8M18 14.8c1.9.7 3 2.5 3 5.2"/></svg></span><span class="tlab">Add multiple names</span></button>'+s[j:]
sub('<span class="stq">Their card</span><div class="photo-two">','<span class="stq" id="add-pic-t">Their card</span><div class="photo-two">')
sub('<input type="file" id="add-f1"','<div class="stepbox" id="add-manybox" hidden><p class="fill-msg" id="many-msg" role="status" hidden></p><div id="many-body" hidden><span class="stq">Who do I want to add?</span><div id="many-list"></div><span class="stq">Do I want to tag how I met them, all at once?</span><div class="pills" id="many-tag"><button type="button" class="pill" data-t="1" aria-pressed="false">Yes</button><button type="button" class="pill" data-t="0" aria-pressed="false">No</button></div><div id="many-met"></div><div class="bdone"><button type="button" class="btn" id="many-add">Add</button></div></div></div>\n    <input type="file" id="add-f1"')
sub("$('add-ai').hidden = !ADD_WAY || AIOK || ADD_WAY === 'pic';","$('add-ai').hidden = !ADD_WAY || AIOK || ADD_WAY === 'pic';\n    if (ADD_WAY !== 'many') { manyReset(); }\n    $('add-pic-t').textContent = ADD_WAY === 'many' ? 'The picture' : 'Their card';")
sub("$('add-picbox').hidden = !(ADD_WAY === 'pic' && !ADD_FILE);","$('add-picbox').hidden = !((ADD_WAY === 'pic' && !ADD_FILE) || (ADD_WAY === 'many' && AIOK && !MANY));\n    $('add-manybox').hidden = !(ADD_WAY === 'many' && MANY);")
sub("function onlyPanel(id) {\n","function onlyPanel(id) {\n    if (id !== 'addveil') { manyReset(); if (ADD_WAY === 'many') { ADD_WAY = ''; aiDraw(); } }\n")
sub("var f = this.files && this.files[0]; this.value = ''; if (!f) { return; }\n    ADD_FILE = f;","var f = this.files && this.files[0]; this.value = ''; if (!f) { return; }\n    if (ADD_WAY === 'many') { manyRead(f); return; }\n    ADD_FILE = f;")
sub("  function landed(d, okText) {",r"""  var MANY = null, MANY_N = 0, MANY_HOME = null;
  function manyMet(on) {
    var f = document.querySelector('.pills[data-f="metHow"]').parentNode;
    if (on) { if (!MANY_HOME) { MANY_HOME = f.parentNode; metSet(null); $('many-met').appendChild(f); } }
    else if (MANY_HOME) { MANY_HOME.insertBefore(f, MANY_HOME.firstChild); MANY_HOME = null; metSet(null); }
  }
  function manyReset() {
    if (!MANY) { return; }
    manyMet(false); MANY = null; MANY_N++;
    $('many-list').innerHTML = ''; $('many-body').hidden = true; $('many-msg').hidden = true; $('add-manybox').hidden = true;
    Array.prototype.forEach.call($('many-tag').children, function (b) { b.setAttribute('aria-pressed', 'false'); });
  }
  function manySay(t) { $('many-msg').textContent = t || ''; $('many-msg').hidden = !t; }
  function manyCount() {
    var n = MANY && MANY.rows ? MANY.rows.filter(function (r) { return r.tick.checked && r.name.value.trim(); }).length : 0;
    $('many-add').textContent = n === 1 ? 'Add 1 person' : n ? 'Add ' + n + ' people' : 'Add';
    $('many-add').disabled = !n || BUSY;
  }
  function manyClean(v) { v = String(v == null ? '' : v).trim(); return v === 'null' ? '' : v; }
  function manyDraw(people) {
    var have = {};
    ALL.forEach(function (c) { var n = String(c.name || '').trim().toLowerCase(); if (n) { have[n] = 1; } });
    var list = $('many-list'); list.innerHTML = '';
    var input = function (v, label, max) { var i = document.createElement('input'); i.type = 'text'; i.value = v; i.maxLength = max; i.setAttribute('aria-label', label); i.placeholder = label; return i; };
    MANY.rows = people.map(function (x) {
      var box = document.createElement('div'); box.className = 'field';
      var old = !!have[manyClean(x.name).toLowerCase()];
      var top = document.createElement('div'); top.style.display = 'flex'; top.style.gap = '8px'; top.style.alignItems = 'center';
      var tick = document.createElement('input'); tick.type = 'checkbox'; tick.checked = !old; tick.setAttribute('aria-label', 'Add this person');
      var name = input(manyClean(x.name), 'Name', 120); name.style.flex = '1'; name.style.minWidth = '0';
      top.appendChild(tick); top.appendChild(name); box.appendChild(top);
      var two = document.createElement('div'); two.className = 'field two'; two.style.margin = '6px 0 0';
      var role = input(manyClean(x.role), 'Role', 100), org = input(manyClean(x.organization), 'Organization', 100);
      var a = document.createElement('div'); a.appendChild(role); var b = document.createElement('div'); b.appendChild(org); two.appendChild(a); two.appendChild(b); box.appendChild(two);
      if (old) { var nt = document.createElement('p'); nt.className = 'qsub'; nt.textContent = 'Already in My people'; box.appendChild(nt); }
      tick.onchange = manyCount; name.oninput = manyCount;
      list.appendChild(box);
      return { tick: tick, name: name, role: role, org: org, email: manyClean(x.email), phone: manyClean(x.phone) };
    });
    $('many-body').hidden = false; manySay(''); manyCount();
  }
  function manyRead(file) {
    manyReset(); MANY = { rows: [] }; var run = ++MANY_N; aiDraw(); manySay('Reading the picture…');
    var fail = function () { if (run !== MANY_N) { return; } MANY = null; aiDraw(); $('add-manybox').hidden = false; manySay('I could not read that picture. Try another one.'); };
    var url = URL.createObjectURL(file), img = new Image();
    img.onerror = fail;
    img.onload = function () {
      var sc = Math.min(1, 2000 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * sc)); c.height = Math.max(1, Math.round(img.height * sc));
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      var data = c.toDataURL('image/jpeg', 0.85).split(',')[1] || '';
      var prompt = 'List every person named in this picture. Use only what is written. Never invent or guess a name, role, organization, email or phone: if it is not there, use null. Return ONLY a JSON array, one object per person, with the keys "name", "role", "organization", "email", "phone". If no person is named, return []. No explanation.';
      var wait = CONSENT_P || Promise.resolve(true);
      wait.then(function (ok) {
        if (ok === false) { throw new Error('consent'); }
        return fetch(READER, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'claude-haiku-4-5-20251001', max_tokens: 4000, messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: data } }, { type: 'text', text: prompt }] }], ai: 'contacts', appearId: realId(), meToken: token() }) });
      }).then(function (r) { if (!r.ok) { throw new Error('read ' + r.status); } return r.json(); }).then(function (d) {
        var out = (d && d.content && d.content[0] && d.content[0].text) || '';
        var m = out.match(/\[[\s\S]*\]/);
        var got = JSON.parse(m ? m[0] : out);
        if (run !== MANY_N) { return; }
        got = (Array.isArray(got) ? got : []).filter(function (p) { return p && manyClean(p.name); });
        if (!got.length) { manySay('I could not find any names in that picture.'); MANY = null; aiDraw(); $('add-manybox').hidden = false; return; }
        manyDraw(got);
      }).catch(fail);
    };
    img.src = url;
  }
  Array.prototype.forEach.call($('many-tag').children, function (b) {
    b.onclick = function () {
      Array.prototype.forEach.call($('many-tag').children, function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      manyMet(b.getAttribute('data-t') === '1');
    };
  });
  $('many-add').onclick = function () {
    if (BUSY || !MANY) { return; }
    var how = { metHow: '', metEventId: '', metGroupId: '' };
    if (MANY_HOME) {
      if (pillsGet('metHow') === 'Other' && String($('f-met').value || '').trim()) { metAddTyped(); }
      how.metHow = metGet(); if (how.metHow === 'Other') { how.metHow = ''; }
      how.metEventId = pillsGet('metHow') === 'Event' && MET_PICK ? MET_PICK.id : '';
      how.metGroupId = pillsGet('metHow') === 'Group' && MET_PICK ? MET_PICK.id : '';
    }
    var todo = MANY.rows.filter(function (r) { return r.tick.checked && r.name.value.trim(); }), total = todo.length, done = 0, last = null, run = MANY_N;
    BUSY = true; manyCount();
    var finish = function () {
      BUSY = false;
      if (last) { ALL = last.contacts || ALL; addMessaged(); $('tools').hidden = !ALL.length; draw(); }
    };
    var next = function () {
      if (run !== MANY_N) { finish(); return; }
      var r = todo.shift();
      if (!r) { finish(); manyReset(); ADD_WAY = ''; aiDraw(); onlyPanel(''); say(total === 1 ? '1 person is added.' : total + ' people are added.'); return; }
      manySay('Adding ' + (done + 1) + ' of ' + total + '…');
      var p = { name: r.name.value.trim(), roleOrg: r.role.value, organization: r.org.value, email: r.email, phone: r.phone };
      Object.keys(how).forEach(function (k) { p[k] = how[k]; });
      send('saveContact', p).then(function (d) {
        if (!d || d.status !== 'ok') { throw new Error((d && d.message) || ''); }
        last = d; done++; r.tick.checked = false; r.tick.disabled = true; next();
      }).catch(function (e) { finish(); manyCount(); manySay(done + ' of ' + total + ' added. ' + (String(e && e.message || '') && !/fetch|network/i.test(e.message) ? e.message : 'The rest did not save. Check your connection and press Add again.')); });
    };
    next();
  };

  function landed(d, okText) {""")
open(p,'w').write(s)

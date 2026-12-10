(function () {
  if (window.CWPostJob) return;
  var CSS = ".cwadd .pj-l{display:block;font-weight:700;font-size:15px;margin:16px 0 6px}.cwadd .pj-l span{font-weight:400;color:var(--muted)}.cwadd .pj .field{box-sizing:border-box;width:100%}.cwadd .pj textarea.field{min-height:120px;resize:vertical}.cwadd .pj .cw-fchips{margin-top:0}.cwadd .pj-row{display:flex;gap:10px;flex-wrap:wrap}.cwadd .pj-row>label{flex:1 1 140px}.cwadd .pj-sum p{margin:0 0 6px;white-space:pre-line}";
  var WHERE = ['Onsite full-time', 'Hybrid', 'Remote full-time'];
  var TRAVEL = ['No travel preferred', 'Local only', 'Day trips', 'Occasional overnight trips', 'Frequent domestic travel', 'Frequent international travel', 'Location independent/anywhere', 'Based on project or season'];
  var TYPE = ['Full-time', 'Part-time', 'Temp'];
  var SHIFT = ['Mornings', 'Afternoons', 'Evenings', 'Fluctuating'];
  var PAY = ['Budget', 'Volunteer', 'Pro bono'];
  var LANGS = ['English', 'Mandarin', 'Cantonese', 'Hindi', 'Spanish', 'Arabic', 'Bengali', 'Portuguese', 'French', 'Urdu', 'Russian', 'Indonesian', 'German', 'Japanese', 'Swahili', 'Marathi', 'Telugu', 'Turkish', 'Tamil', 'Vietnamese', 'Korean', 'Italian', 'Thai', 'Persian (Farsi)', 'Polish', 'Pashto', 'Punjabi', 'Ukrainian', 'Malayalam', 'Kannada', 'Romanian', 'Dutch', 'Greek', 'Czech', 'Hungarian', 'Gujarati', 'Somali', 'Swedish', 'Norwegian', 'Hebrew', 'Danish', 'Finnish', 'Albanian', 'Croatian', 'Lithuanian', 'Nepali', 'Khmer (Cambodian)', 'Hmong', 'Estonian', 'Laotian', 'Sign Language'];
  var SECTORS = ['Aerospace', 'Agriculture and Food', 'Arts and Entertainment', 'Building and Construction', 'Ecology and Nature', 'Education and Learning', 'Energy and Utilities', 'Financial', 'Government and Policy', 'Hospitality', 'Manufacturing', 'Media', 'Medical', 'Real Estate', 'Retail', 'Security and Defense', 'Technology', 'Telecommunications', 'Transportation', 'Wellness and Fitness'];
  var TITLES = ['Who and what', 'Team lead', 'Location', 'Details', 'Budget', 'Role description', 'Role expertise'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function placeText(l) {
    if (!l) return '';
    var st = l.state ? ', ' + l.state : '';
    if (l.level === 'city' && l.zip) return l.zip + ', ' + l.city + st;
    if (l.level === 'city') return l.city ? l.city + st : '';
    if (l.level === 'county') return l.county ? l.county + st : '';
    if (l.level === 'state') return l.state ? l.state + (l.country ? ', ' + l.country : '') : '';
    if (l.level === 'country') return l.country || '';
    return l.region || '';
  }
  function money(j) {
    if (j.pay !== 'Budget') return j.pay || '';
    var r = j.min && j.max ? j.min + ' - ' + j.max : (j.min ? 'From ' + j.min : (j.max ? 'Up to ' + j.max : 'Budget'));
    return r + (j.basis ? ' (' + j.basis + ')' : '');
  }
  function lines(j) {
    var out = [];
    function add(k, v) { if (v) out.push([k, v]); }
    add('Organization', j.org);
    add('Earliest start', j.start);
    add('Reports to the person posting', j.reports === 'Not right now' ? 'No' : j.reports);
    add('Reports to', j.reports === 'Not right now' && !j.other && j.mgr && j.mgr.name);
    add('Where', [j.where, placeText(j.loc)].filter(Boolean).join(', '));
    add('Bioregion', j.loc && j.loc.bioregion);
    add('Travel', arr(j.travel).join(', '));
    add('Travel details', j.travelNote);
    add('Geographic preferences', j.geo);
    add('Type of work', arr(j.type).join(', '));
    add('Work shift', arr(j.shift).join(', '));
    add('Contract-to-hire', j.c2h ? 'Yes' : '');
    add('Budget', money(j));
    add('Description', j.desc);
    add('Skills', arr(j.skills).join(', '));
    add('Languages', arr(j.langs).join(', '));
    add('Expertise', arr(j.areas).map(function (x) { return x.a + ' (' + x.l + ' level)'; }).join(', '));
    add('Sectors', arr(j.sectors).join(', '));
    return out;
  }
  function html(j) { return lines(j).map(function (x) { return '<b>' + esc(x[0]) + ':</b> ' + esc(x[1]); }); }

  function start(o) {
    if (!document.getElementById('pj-css')) { var st = document.createElement('style'); st.id = 'pj-css'; st.textContent = CSS; document.head.appendChild(st); }
    var E = o.edit || null, J = {};
    if (E) { try { var ea = typeof E.answers === 'string' ? JSON.parse(E.answers || '{}') : (E.answers || {}); J = JSON.parse(JSON.stringify(ea.job || {})); } catch (e) {} }
    ['travel', 'type', 'shift', 'skills', 'langs', 'areas', 'sectors'].forEach(function (k) { J[k] = arr(J[k]); });
    J.mgr = J.mgr || {};
    var bio = String((J.loc && J.loc.bioregion) || ''), bioWrap = null;
    function fine(level) { return level === 'state' || level === 'county' || level === 'city' || level === 'neighborhood'; }
    J.within = J.reports === 'Not right now' && !J.other && !!J.mgr.name;
    var S = { step: E ? 7 : 0, note: '', busy: false, done: false, draft: false, q: {} };
    var box = null, placeNode = null, picker = null, P = null, asked = false, SK = null, skAsked = false, CATS = null;
    var picked = (E ? ((E.categories && E.categories.length ? E.categories : [E.category]) || []) : []).map(String).filter(Boolean);
    var catName = o.cat.name;
    var sub = String(o.sub || (E && E.sub) || 'Job');
    function chips(key, opts, one, q) {
      return '<div class="cw-fchips">' + opts.map(function (v) {
        var on = one ? J[key] === v : J[key].indexOf(v) > -1;
        return '<button type="button" class="cw-fchip' + (on ? ' on' : '') + '" data-pj="' + (one ? 'one' : 'many') + '" data-k="' + key + '" data-v="' + esc(v) + '"' + (q && !on && v.toLowerCase().indexOf(q) < 0 ? ' style="display:none"' : '') + (q === undefined ? '' : ' data-find="' + key + '"') + '>' + esc(v) + '</button>';
      }).join('') + '</div>';
    }
    function input(key, label, opt, extra, val) {
      return '<label class="pj-l">' + label + (opt ? ' <span>(optional)</span>' : '') + '<input class="field" data-f="' + key + '" value="' + esc(val === undefined ? J[key] || '' : val) + '" ' + (extra || '') + '></label>';
    }
    function area(key, label, max) { return '<label class="pj-l">' + label + ' <span>(optional)</span><textarea class="field" data-f="' + key + '" maxlength="' + max + '">' + esc(J[key] || '') + '</textarea></label>'; }
    function head(t) { return '<p class="pj-l">' + t + '</p>'; }
    function peopleHtml() {
      if (P === null) return '<p class="cw-savestat cwa-wait" style="margin:10px 0 0">Loading information...</p>';
      var q = String(J.mgr.name || '').toLowerCase().trim();
      var hit = q ? P.filter(function (n) { return n.toLowerCase().indexOf(q) > -1 && n.toLowerCase() !== q; }).slice(0, 8) : [];
      return hit.length ? '<div class="sug">' + hit.map(function (n) { return '<button type="button" data-pj="person" data-v="' + esc(n) + '">' + esc(n) + '</button>'; }).join('') + '</div>' : '';
    }
    function showPeople() { var el = box && box.querySelector('#pj-people'); if (el) el.innerHTML = peopleHtml(); }
    function loadPeople() {
      if (asked) return;
      asked = true;
      Promise.resolve((o.read || o.send)('getContacts', {})).then(function (j) {
        P = [].concat((j && j.contacts) || [], (j && j.fpMatched) || []).map(function (c) { return String((c && c.name) || '').trim(); }).filter(function (n, i, a) { return n && a.indexOf(n) === i; }).sort();
        showPeople();
      }).catch(function () { P = []; asked = false; showPeople(); });
    }
    function skillHtml() {
      var i = box && box.querySelector('#pj-skill'), q = String(i ? i.value : '').toLowerCase().trim();
      if (!q) return '';
      if (SK === null) return '<p class="cw-savestat cwa-wait" style="margin:10px 0 0">Loading information...</p>';
      var have = J.skills.map(function (v) { return v.toLowerCase(); });
      var hit = SK.filter(function (x) { return x.find.indexOf(q) > -1 && have.indexOf(x.item.toLowerCase()) < 0; });
      hit.sort(function (a, b) { return (b.item.toLowerCase().indexOf(q) === 0) - (a.item.toLowerCase().indexOf(q) === 0) || a.item.localeCompare(b.item); });
      return hit.length ? '<div class="sug">' + hit.slice(0, 8).map(function (x) { return '<button type="button" data-pj="skill" data-v="' + esc(x.item) + '">' + esc(x.item) + '</button>'; }).join('') + '</div>' : '';
    }
    function showSkills() { var el = box && box.querySelector('#pj-skills'); if (el) el.innerHTML = skillHtml(); }
    function catHtml() {
      var t = '<p class="pj-l">Which categories fit?</p><p class="cw-fhelp" style="margin:0 0 10px">Pick any that fit.</p>';
      if (CATS === null) return t + '<p class="cw-savestat cwa-wait" style="margin:0">Loading information...</p>';
      var q = String(S.q.cats || '').toLowerCase().trim();
      var top = CATS.map(function (c) { return c.label; }), extra = picked.filter(function (c) { return top.indexOf(c) < 0; });
      return t + '<div class="cw-search" style="max-width:none;margin:0 0 12px"><input data-q="cats" placeholder="Search categories" autocomplete="off" value="' + esc(S.q.cats || '') + '"></div><div class="cw-fchips">' + extra.concat(top).map(function (v) {
        var on = picked.indexOf(v) > -1, em = (CATS.filter(function (c) { return c.label === v; })[0] || {}).emoji || '';
        return '<button type="button" class="cw-fchip' + (on ? ' on' : '') + '" data-pj="cat" data-v="' + esc(v) + '" data-find="cats"' + (!q || v.toLowerCase().indexOf(q) > -1 ? '' : ' style="display:none"') + '>' + (em ? '<span aria-hidden="true">' + esc(em) + '</span>' : '') + esc(v) + '</button>';
      }).join('') + '</div>';
    }
    function catLine() { return picked.length ? '<b>' + (picked.length > 1 ? 'Categories' : 'Category') + ':</b> ' + esc(picked.join(', ')) : ''; }
    function loadSkills() {
      if (skAsked || !o.gs) return;
      skAsked = true;
      fetch(o.gs + '?action=getReferenceData', { referrerPolicy: 'no-referrer' }).then(function (r) { return r.json(); }).then(function (d) {
        var seen = {};
        SK = ((d && d.skills) || []).map(function (x) { var item = String((x && x.item) || '').trim(); return { item: item, find: (item + ' ' + String((x && x.associations) || '')).toLowerCase() }; }).filter(function (x) { if (!x.item || seen[x.item.toLowerCase()]) return false; seen[x.item.toLowerCase()] = 1; return true; });
        showSkills();
        CATS = ((d && d.topicCategories) || []).map(function (c) { return { label: catName(c && c.label), emoji: String((c && c.emoji) || '') }; }).filter(function (c) { return c.label; });
        if (S.step === 0 && !S.done) draw();
      }).catch(function () { SK = []; CATS = []; skAsked = false; showSkills(); if (S.step === 0 && !S.done) draw(); });
    }
    function section() {
      var s = S.step;
      if (s === 0) return input('title', 'Opportunity title', false, 'type="text" maxlength="65"') + input('org', 'Organization', true, 'type="text" maxlength="100" placeholder="Type the name"') + input('start', 'Earliest desired start date', true, 'type="date"') + (loadSkills(), catHtml());
      if (s === 1) {
        var h = head('Will this person report to you?') + '<div class="cw-fchips">' + [['Yes', 'Yes'], ['No', 'Not right now']].map(function (x) { return '<button type="button" class="cw-fchip' + (J.reports === x[1] ? ' on' : '') + '" data-pj="reports" data-v="' + x[1] + '">' + x[0] + '</button>'; }).join('') + '</div>';
        if (J.reports === 'Not right now') {
          var pick = function (v, label, on) { return '<label style="display:flex;align-items:center;gap:10px;margin:14px 0 0;font-size:15px;cursor:pointer"><input type="radio" name="pj-boss" data-boss="' + v + '"' + (on ? ' checked' : '') + ' style="width:18px;height:18px;margin:0;accent-color:#1F699E">' + label + '</label>'; };
          h += pick('within', 'Manager is within our org', J.within);
          if (J.within) { loadPeople(); h += input('mgr.name', 'Who will they report to?', true, 'type="text" maxlength="80" autocomplete="off" placeholder="Search My people or type a new name"', J.mgr.name || '') + '<div id="pj-people">' + peopleHtml() + '</div>'; }
          h += pick('other', 'I’m recruiting for another organization', J.other);
          if (J.other) h += input('mgr.name', 'Manager’s name', false, 'type="text" maxlength="80"', J.mgr.name || '') + input('mgr.title', 'Manager’s title', true, 'type="text" maxlength="80"', J.mgr.title || '') + input('mgr.email', 'Manager’s email', false, 'type="email" maxlength="120"', J.mgr.email || '') + '<p class="cw-fhelp" style="margin:8px 0 0">The manager is emailed when someone is interested. Their name and email are not shown to anyone else.</p>';
        }
        return h;
      }
      if (s === 2) {
        var l = chips('where', WHERE, true);
        if (J.where && J.where !== 'Remote full-time') l += '<div id="pj-place" style="margin-top:16px"></div>';
        return l + head('Travel') + chips('travel', TRAVEL) + input('travelNote', 'Travel details', true, 'type="text" maxlength="500"') + input('geo', 'Geographic preferences', true, 'type="text" maxlength="500"');
      }
      if (s === 3) return head('Type of work') + chips('type', TYPE) + head('Work shift') + chips('shift', SHIFT) + '<label class="cw-lp" style="margin:16px 0 0"><input type="checkbox" class="cw-lp-in" role="switch" data-c2h="1"' + (J.c2h ? ' checked aria-checked="true"' : ' aria-checked="false"') + '><span class="cw-lp-trk" aria-hidden="true"><span></span></span><span class="cw-lp-w">Contract-to-hire</span></label>';
      if (s === 4) {
        var b = chips('pay', PAY, true);
        if (J.pay === 'Budget') b += '<div class="pj-row">' + input('min', 'Minimum', false, 'type="text" inputmode="decimal" maxlength="20"') + input('max', 'Maximum', false, 'type="text" inputmode="decimal" maxlength="20"') + '</div>' + input('basis', 'How it is calculated', true, 'type="text" maxlength="40" placeholder="Ex: Hourly"');
        return b;
      }
      if (s === 5) loadSkills();
      if (s === 5) return area('desc', 'Paste a role description, or skip', 3000) + head('Skills required or desired') + '<div class="pj-row"><input class="field" id="pj-skill" maxlength="60" placeholder="Add a skill" style="flex:1 1 160px;width:auto"><button type="button" class="cw-btn ghost sm" data-pj="addskill">Add</button></div><div id="pj-skills"></div><div class="cw-fchips" style="margin-top:10px">' + J.skills.map(function (v, i) { return '<button type="button" class="cw-fchip on" data-pj="dropskill" data-v="' + i + '" aria-label="Remove ' + esc(v) + '">' + esc(v) + ' ×</button>'; }).join('') + '</div>';
      var x = head('Languages') + '<input class="field" data-q="langs" placeholder="Search languages" value="' + esc(S.q.langs || '') + '" style="margin-bottom:10px">' + chips('langs', LANGS, false, String(S.q.langs || '').toLowerCase());
      return x + head('Sectors') + chips('sectors', SECTORS);
    }
    function card(full) {
      var ls = ['<b>' + esc(J.title || 'Your opportunity') + '</b>'].concat(full ? html(J) : [], full && catLine() ? [catLine()] : []);
      return '<div class="scard" style="margin:0 0 18px"><div class="pj-sum">' + ls.map(function (t) { return '<p>' + t + '</p>'; }).join('') + '</div></div>';
    }
    function draw() {
      if (!box) return;
      var h = '<div class="aof pj">';
      if (S.done) {
        h += S.draft ? '<p class="cw-pq">Saved for now</p><p class="cw-statement">It is in My possibilities. No one sees it until you publish it.</p><a class="cw-btn solid sm" data-pj="mine">See my possibilities</a>' : '<p class="cw-pq">Your possibility is being shared with people you know in their feed as well as shared groups and events.</p><p class="cw-statement">If someone is interested, you’ll be notified via email.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="cw-btn solid sm" data-pj="mine">My possibilities</a><a class="cw-btn ghost sm" data-pj="list">All possibilities</a></div>';
        box.innerHTML = h + '</div>'; return;
      }
      h += '<p class="cw-fhelp" style="margin:0 0 8px;font-weight:700">Step ' + (S.step + 1) + ' of 8</p>';
      if (S.step < 7) h += '<p class="cw-pq">' + TITLES[S.step] + '</p>' + section();
      else h += '<p class="cw-pq">Here is your post</p>' + card(true) + '<p class="cw-statement">Matching starts as soon as you publish.</p>';
      if (S.note) h += '<div class="cw-status info" style="margin-top:14px">' + esc(S.note) + '</div>';
      h += '<div class="cw-foot" style="margin-top:32px;justify-content:flex-end">' + (!(E && E.status !== 'draft') && J.title ? '<a class="cw-btn ghost form" data-pj="draft">' + (S.busy === 'draft' ? 'Saving...' : 'Save for now') + '</a>' : '') + '<a class="cw-btn solid form" data-pj="next">' + (S.step === 7 ? (S.busy === true ? 'Saving...' : 'Publish for matching') : 'Continue') + '</a></div></div>';
      box.innerHTML = h;
      var slot = box.querySelector('#pj-place');
      if (slot) {
        if (!placeNode) {
          placeNode = document.createElement('div'); placeNode.id = 'pj-place-in'; slot.appendChild(placeNode);
          var bw = document.createElement('div'), bh = document.createElement('span'), root = document.createElement('div'); root.id = 'pj-place-root'; bw.style.cssText = 'margin-top:12px'; bw.appendChild(bh); placeNode.appendChild(root); placeNode.appendChild(bw); bioWrap = bw;
          picker = window.cwJobPlacePicker({ root: 'pj-place-root', meId: o.meId, chipClass: 'cw-fchip', onLevel: function (level) { bw.style.display = fine(level) ? '' : 'none'; } });
          if (window.cwBioregion) window.cwBioregion(bh, { value: bio, style: 'font:inherit;font-size:15px;padding:11px 12px;border:1.5px solid #C9DFF3;border-radius:12px;background:#fff;color:#1A2E42;', onChange: function (v) { bio = v; } });
          if (J.loc) picker.set(J.loc.level, J.loc);
        } else slot.appendChild(placeNode);
      }
    }
    function readPlace() {
      if (!picker || !J.where || J.where === 'Remote full-time') { if (J.where === 'Remote full-time') delete J.loc; return; }
      var g = picker.get(); if (g.confirmed) { delete g.confirmed; if (bio && fine(g.level)) g.bioregion = bio; J.loc = g; } else delete J.loc;
    }
    function check() {
      if (S.step === 0 && !String(J.title || '').trim()) return 'Add a title to continue.';
      if (S.step === 0 && CATS && CATS.length && !picked.length) return 'Pick a category.';
      if (S.step === 1 && J.other && (!String(J.mgr.name || '').trim() || !/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(String(J.mgr.email || '').trim()))) return 'Add the manager’s name and email.';
      if (S.step === 2) { if (!J.where) return 'Pick where the work is.'; if (J.where !== 'Remote full-time' && !J.loc) return 'Confirm the location with Yes.'; }
      if (S.step === 5) addSkill();
      return '';
    }
    function addSkill() { var i = box.querySelector('#pj-skill'), v = i ? i.value.trim() : ''; if (v && J.skills.length < 20 && J.skills.indexOf(v) < 0) J.skills.push(v); if (i) i.value = ''; }
    function save(draft) {
      S.busy = draft ? 'draft' : true; S.note = ''; draw();
      var j = JSON.parse(JSON.stringify(J));
      if (!j.other) { if (j.reports === 'Not right now' && String((j.mgr || {}).name || '').trim()) j.mgr = { name: j.mgr.name }; else delete j.mgr; }
      if (j.pay !== 'Budget') { delete j.min; delete j.max; delete j.basis; }
      if (j.where === 'Remote full-time') delete j.loc;
      var time = j.type.filter(function (t) { return t !== 'Temp'; });
      var body = { dir: 'Offering it', kind: 'Experience', sub: sub, time: time.join('|'), category: picked[0] || '', categories: picked.join('|'), answers: JSON.stringify({ job: j }), ex: j.pay === 'Budget' ? 'Paid' : (j.pay ? 'Volunteer' : ''), words: '', needs: 'I’m offering: '.replace('’', "'") + j.title, who: 'Anyone', stayAnonymous: 'FALSE', groupId: o.group || '', draft: draft ? 'TRUE' : '' };
      if (E) body.editId = String(E.postId || '');
      Promise.resolve(o.send('saveOpportunity', body)).then(function (r) {
        S.busy = false;
        if (r && r.ok && E && o.onEdited) { try { o.onEdited(); } catch (e) {} return; }
        if (r && r.ok) { S.done = true; S.draft = draft; if (o.onSaved) { try { o.onSaved({ draft: draft }); } catch (e) {} } if (o.onChange) o.onChange('done'); window.scrollTo(0, 0); }
        else S.note = r && r.error === 'bioregion' && r.note ? 'Not saved: ' + r.note + '.' : 'That did not save. Please try again.';
        draw();
      }).catch(function () { S.busy = false; S.note = 'That did not save. Please try again.'; draw(); });
    }
    function setF(el) { var k = el.getAttribute('data-f'); if (k.indexOf('mgr.') === 0) J.mgr[k.slice(4)] = el.value; else J[k] = el.value; }
    function mount(b) {
      box = document.createElement('div'); b.appendChild(box);
      box.addEventListener('input', function (e) {
        var t = e.target; if (!t.getAttribute) return;
        if (t.getAttribute('data-f')) setF(t);
        if (t.id === 'pj-skill') showSkills();
        if (t.getAttribute('data-f') === 'mgr.name') showPeople();
        var q = t.getAttribute('data-q');
        if (q) { S.q[q] = t.value; var v = t.value.toLowerCase().trim(); Array.prototype.forEach.call(box.querySelectorAll('[data-find="' + q + '"]'), function (c) { var hit = c.getAttribute('data-v').toLowerCase().indexOf(v) > -1, show = q === 'cats' ? hit : c.classList.contains('on') || hit; c.style.display = show ? '' : 'none'; }); }
      });
      box.addEventListener('change', function (e) { var t = e.target; if (t.getAttribute && t.getAttribute('data-c2h')) { J.c2h = !!t.checked; t.setAttribute('aria-checked', t.checked ? 'true' : 'false'); return; } var w = t.getAttribute && t.getAttribute('data-boss'); if (w) { J.within = w === 'within'; J.other = w === 'other'; J.mgr = {}; S.note = ''; draw(); } });
      box.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'pj-skill') { e.preventDefault(); addSkill(); draw(); var i = box.querySelector('#pj-skill'); if (i) i.focus(); } });
      box.addEventListener('click', function (e) {
        var t = e.target.closest('[data-pj]'); if (!t || S.busy) return;
        e.preventDefault();
        var a = t.getAttribute('data-pj'), k = t.getAttribute('data-k'), v = t.getAttribute('data-v');
        if (a === 'mine') { if (o.onMine) o.onMine(); return; }
        if (a === 'list') { if (o.onList) o.onList(); return; }
        S.note = '';
        if (a === 'one') J[k] = J[k] === v ? '' : v;
        else if (a === 'many') { var i = J[k].indexOf(v); if (i > -1) J[k].splice(i, 1); else J[k].push(v); }
        else if (a === 'person') J.mgr.name = v;
        else if (a === 'cat') { var ci = picked.indexOf(v); if (ci > -1) picked.splice(ci, 1); else if (picked.length < 6) picked.push(v); }
        else if (a === 'skill') { if (J.skills.length < 20 && J.skills.indexOf(v) < 0) J.skills.push(v); var si = box.querySelector('#pj-skill'); if (si) si.value = ''; draw(); var sf = box.querySelector('#pj-skill'); if (sf) sf.focus(); return; }
        else if (a === 'reports') { J.reports = v; if (v === 'Yes') { J.within = false; J.other = false; J.mgr = {}; } }
        else if (a === 'addskill') addSkill();
        else if (a === 'dropskill') J.skills.splice(Number(v), 1);
        else if (a === 'draft') { if (S.step === 2) readPlace(); save(true); return; }
        else if (a === 'next') {
          if (S.step === 2) readPlace();
          if (S.step === 7) { if (CATS && CATS.length && !picked.length) { S.step = 0; S.note = 'Pick a category.'; draw(); window.scrollTo(0, 0); return; } save(false); return; }
          S.note = check(); if (!S.note) { S.step++; window.scrollTo(0, 0); }
        }
        draw();
      });
      loadSkills();
      draw();
    }
    return {
      mount: mount,
      back: function () { if (S.busy) return true; if (S.done) { if (o.onExit) o.onExit(); return true; } if (S.step === 2) readPlace(); if (S.step === 0) return false; S.step--; S.note = ''; draw(); return true; }
    };
  }
  window.CWPostJob = { start: start, lines: lines, html: html };
})();

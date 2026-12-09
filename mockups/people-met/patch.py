import sys,re
p=sys.argv[1]; s=open(p).read()
def sub(a,b,need=True):
    global s
    n=s.count(a)
    if n!=1:
        if need or n>1: raise SystemExit('count %d for %r'%(n,a))
        print('skipped',a); return
    s=s.replace(a,b)
sub('<span>Add how you met</span>','<span>I met this person…</span>')
sub('<span class="q">How I met this person</span><div class="pills" data-f="metHow"','<div class="pills" aria-label="I met this person" data-f="metHow"')
sub('<select id="f-met-event" class="sub-pick" aria-label="Which event" hidden></select>\n      <select id="f-met-group" class="sub-pick" aria-label="Which group" hidden></select>',
    '<div class="addrow" id="met-find" hidden><div class="addf"><input type="text" id="f-met-q" maxlength="150" autocomplete="off"></div><button type="button" class="btn-sm" id="met-findadd" hidden>Add</button></div>\n      <div class="pills" id="met-hits" hidden></div>')
sub('placeholder="In your own words" aria-label="How did you meet, in your own words"','placeholder="In my own words" aria-label="How I met this person, in my own words"')
sub('<span>Add a follow up</span>','<span>I want to follow up</span>')
sub('<span class="q">How do you want to follow up?</span>','<span class="q">How I want to follow up</span>')
sub('<span>Add how to build this relationship</span>','<span>I want to build this relationship</span>')
sub('<span>Add a status</span><span class="addq-i" aria-hidden="true">+</span></button><p class="qsub">You can later filter on whatever you add.</p>','<span>I want to add a status</span><span class="addq-i" aria-hidden="true">+</span></button><p class="qsub">I can later filter on whatever I add.</p>')
sub('<span>Add a relationship type</span><span class="addq-i" aria-hidden="true">+</span></button><p class="qsub">You can later filter on whatever you add.</p>','<span>I want to add a relationship type</span><span class="addq-i" aria-hidden="true">+</span></button><p class="qsub">I can later filter on whatever I add.</p>')
sub('<span>Add a note</span>','<span>I want to add a note</span>')
sub('<span>Add what they asked you for</span>','<span>They asked me for…</span>')
sub('<label for="f-ask">What they asked for</label>','<label for="f-ask">What they asked me for</label>')
sub('<span>Add more details</span>','<span>I want to add more details</span>')
sub('How would you like to add them?','How do I want to add them?')
sub('What would you like to do with it?','What do I want to do with it?')

a=s.index('  function metFill(sel, list, key, word) {'); b=s.index('  var MET_OWN_SEL = \'\';')
s=s[:a]+r"""  var MET_PICK = null, PUB = null, PUB_ASKED = false;
  function metKind() { var v = pillsGet('metHow'); return v === 'Event' || v === 'Group' ? v : ''; }
  function metLabel(x) { return (x.title || x.name || '') + (x.date ? ' · ' + x.date : ''); }
  function metMine(k) {
    var list = k === 'Event' ? EVENTS.concat(PASTEV) : GROUPS, key = k === 'Event' ? 'eventId' : 'groupId';
    return list.map(function (x) { return { id: x[key] || '', label: metLabel(x) }; }).filter(function (x) { return x.label; });
  }
  function metPublic() {
    if (PUB_ASKED) { return; }
    PUB_ASKED = true;
    fetch(GS_URL + '?t=' + Date.now(), { referrerPolicy: 'no-referrer' }).then(function (r) { return r.json(); }).then(function (d) {
      var yes = function (v) { return String(v || '').toLowerCase() === 'true'; };
      PUB = (d.events || []).filter(function (e) { return e.id && e.id !== 'id' && e.title && !/^(rec-|occ-note-|cancelled-)/.test(e.id) && !yes(e.isPrivate) && !yes(e.archived); })
        .map(function (e) { var on = String(e.date || '').slice(0, 10); return { id: '', on: on, label: metLabel({ title: e.title, date: /^\d{4}-/.test(on) ? on : '' }) }; })
        .sort(function (x, y) { return x.on < y.on ? 1 : x.on > y.on ? -1 : 0; });
      metHits();
    }).catch(function () { PUB_ASKED = false; });
  }
  function metHits() {
    var k = metKind(), box = $('met-hits'), q = String($('f-met-q').value || '').trim(), low = q.toLowerCase(), seen = {}, out = [];
    box.innerHTML = '';
    $('met-findadd').hidden = !q;
    if (!k) { box.hidden = true; return; }
    var take = function (x) {
      var key = x.label.toLowerCase();
      if (out.length >= 8 || seen[key] || key.indexOf(low) < 0) { return; }
      seen[key] = 1; out.push(x);
    };
    if (MET_PICK && MET_PICK.label && !q) { seen[MET_PICK.label.toLowerCase()] = 1; out.push(MET_PICK); }
    else {
      metMine(k).forEach(take);
      if (k === 'Event' && q && PUB) { PUB.forEach(take); }
    }
    out.forEach(function (x) {
      var b = document.createElement('button'), on = x === MET_PICK; b.type = 'button'; b.className = 'pill'; b.textContent = x.label;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.onclick = function () { MET_PICK = on ? null : x; $('f-met-q').value = ''; metHits(); };
      box.appendChild(b);
    });
    box.hidden = !out.length;
  }
  function metAddFound() {
    var q = String($('f-met-q').value || '').trim();
    if (!q) { return; }
    var same = metMine(metKind()).filter(function (x) { return x.label.toLowerCase() === q.toLowerCase(); })[0];
    MET_PICK = same || { id: '', label: q }; $('f-met-q').value = ''; metHits();
  }
  $('met-findadd').onclick = metAddFound;
  $('f-met-q').addEventListener('input', metHits);
  $('f-met-q').addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); metAddFound(); } });
  function metShow(v) {
    var found = v === 'Event' || v === 'Group';
    MET_PICK = null; $('f-met-q').value = '';
    $('met-find').hidden = !found;
    if (found) {
      $('f-met-q').placeholder = v === 'Event' ? 'Search events' : 'Search my groups';
      $('f-met-q').setAttribute('aria-label', $('f-met-q').placeholder);
      if (v === 'Event') { metPublic(); }
    }
    metHits();
    var t = $('f-met');
    $('met-add').hidden = v !== 'Other';
    if (v !== 'Other') { t.value = ''; MET_OWN_SEL = ''; metOwnDraw(); }
    if (v === 'Other') { setTimeout(function () { try { t.focus(); } catch (e) {} }, 20); }
  }
"""+s[b:]
sub("""    if (v !== 'Other') { return v; }
    var typed""","""    if (v === 'Event' || v === 'Group') { metAddFound(); return MET_PICK && !MET_PICK.id ? v + ', ' + MET_PICK.label : v; }
    if (v !== 'Other') { return v; }
    var typed""")
sub("""    metFill($('f-met-event'), EVENTS, 'eventId', 'event');
    metFill($('f-met-group'), GROUPS, 'groupId', 'group');
""","")
sub("""      pillsSet('metHow', v); metShow(v);
      if (v === 'Event') { $('f-met-event').value = (c && c.metEventId) || ''; }
      if (v === 'Group') { $('f-met-group').value = (c && c.metGroupId) || ''; }
      return;
    }""","""      pillsSet('metHow', v); metShow(v);
      var id = v === 'Event' ? c.metEventId : v === 'Group' ? c.metGroupId : '';
      if (id) { MET_PICK = metMine(v).filter(function (x) { return x.id === id; })[0] || { id: id, label: '' }; metHits(); }
      return;
    }
    var named = /^(Event|Group), (.+)$/.exec(v);
    if (named) { pillsSet('metHow', named[1]); metShow(named[1]); MET_PICK = { id: '', label: named[2] }; metHits(); return; }""")
sub("""    if (v === 'Event') { var o = $('f-met-event'); return o.value && o.selectedOptions[0] ? 'Event, ' + o.selectedOptions[0].textContent : 'Event'; }
    if (v === 'Group') { var g = $('f-met-group'); return g.value && g.selectedOptions[0] ? 'Group, ' + g.selectedOptions[0].textContent : 'Group'; }""","""    if (v === 'Event' || v === 'Group') { var q = String($('f-met-q').value || '').trim() || (MET_PICK && MET_PICK.label) || ''; return q ? v + ', ' + q : v; }""")
sub("metEventId: pillsGet('metHow') === 'Event' ? $('f-met-event').value : '', metGroupId: pillsGet('metHow') === 'Group' ? $('f-met-group').value : '',",
    "metEventId: pillsGet('metHow') === 'Event' && MET_PICK ? MET_PICK.id : '', metGroupId: pillsGet('metHow') === 'Group' && MET_PICK ? MET_PICK.id : '',")
open(p,'w').write(s)

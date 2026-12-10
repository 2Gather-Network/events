import sys
p=sys.argv[1]; s=open(p).read()
def sub(a,b):
    global s
    n=s.count(a)
    if n!=1: raise SystemExit('count %d for %r'%(n,a[:90]))
    s=s.replace(a,b)
sub("  #said,#told,#gone{margin:10px 0 0;font-size:13.5px;color:#2F3D4F}",
    "  #said,#told,#gone,#asktold,#askmsg{margin:10px 0 0;font-size:13.5px;color:#2F3D4F}\n  .rd .btn.sm{flex:none}\n  #askpanel{margin-top:14px}")
sub("""        <p>If you'd like, share your intentions with someone to support your growth.</p>""",
    """        <div class="blk" id="asks" hidden><div class="q">Asking to read your intentions</div><div id="asklist"></div><p id="askmsg" role="status" hidden></p></div>
        <p>If you'd like, share your intentions with someone to support your growth.</p>""")
sub("""      <div id="with">
      <p id="busy" hidden>""",
    """      <div id="with">
      <div class="blk" id="askblk" hidden><button type="button" class="btn sm" id="askopen" aria-expanded="false">Ask someone to share</button>
        <div id="askpanel" hidden><p class="lede">Ask someone to let you read their intentions. Nothing is shared unless they approve.</p>
          <div class="q">Ask their name</div><div id="askmount"></div>
          <div id="asknone" role="status" hidden><p class="lede">Not found in My people. Did you want to ask them by email?</p><button type="button" class="btn sm" id="askyes">Yes</button> <button type="button" class="btn sm" id="askno">No</button></div>
          <div id="askinv" hidden><input type="email" class="fld" id="askto" placeholder="their email address" aria-label="their email address">
            <p class="lede">What they will see:</p>
            <div class="mail" id="askmail"></div>
            <button type="button" class="btn sm solid" id="asksend">Send the request</button>
          </div>
          <p id="asktold" role="status" hidden></p>
        </div>
      </div>
      <p id="busy" hidden>""")
sub("  function settle() { if (!touched && !CODE && mine === 0 && theirs > 0) { tab(false); } }",
    "  var ASKS = null, ASK_WAIT = false, TEST = /^\\/mockups\\//.test(location.pathname);\n  if (new URLSearchParams(location.search).get('tab') === 'asks') { touched = true; }\n  function settle() { if (!touched && !CODE && mine === 0 && theirs > 0 && !ASKS) { tab(false); } }")
sub("    tag.onload = mount;", "    tag.onload = function () { mount(); if (ASK_WAIT) { askMount(); } };")
sub("  function call(action, body) {", r"""  function askSay(text) { var p = $('askmsg'); p.textContent = text; p.hidden = !text; if (text) { $('asks').hidden = false; } }
  function drawAsks(all) {
    var b = $('asklist'); b.textContent = ''; ASKS = all.length;
    $('asks').hidden = !all.length && $('askmsg').hidden;
    if (all.length && !touched) { tab(true); }
    all.forEach(function (x) {
      var row = el('div', 'rd'), who = el('div');
      who.appendChild(el('strong', '', x.name));
      if (day(x.at)) { who.appendChild(el('small', '', 'Asked ' + day(x.at))); }
      var yes = el('button', 'btn sm solid', 'Approve'), no = el('button', 'btn sm', 'Not now');
      yes.type = 'button'; no.type = 'button';
      var go = function (answer) {
        yes.disabled = true; no.disabled = true;
        call('answerIntentionAsk', { ask: x.ask, answer: answer }).then(function (r) {
          if (!r || r.status !== 'ok') { throw new Error('answer'); }
          askSay(answer === 'yes' ? 'Saved. ' + x.name + ' can now read your intentions.' : 'Done. ' + x.name + ' is shown nothing.');
          drawAsks(all.filter(function (y) { return y !== x; }));
          if (answer === 'yes') { readers(); }
        }).catch(function () { yes.disabled = false; no.disabled = false; askSay('That did not go through. Try again.'); });
      };
      yes.onclick = function () { go('yes'); };
      no.onclick = function () { go('no'); };
      row.appendChild(who); row.appendChild(yes); row.appendChild(no); b.appendChild(row);
    });
  }
  function asks() {
    call('getIntentionAsks', {}).then(function (r) {
      if (!r || r.status !== 'ok') { throw new Error('asks'); }
      drawAsks(r.asks || []);
    }).catch(function () { ASKS = 0; askSay('We could not load who is asking.'); });
  }
  var askTyped = '', askBuilt = false;
  function askTold(text) { var p = $('asktold'); p.textContent = text; p.hidden = !text; }
  function askUnfound() { askTyped = ''; $('asknone').hidden = true; $('askinv').hidden = true; askTold(''); }
  function askMail() {
    var me = '';
    try { me = String(localStorage.getItem('cw-name') || '').trim(); } catch (e) {}
    me = me || 'Your name';
    var first = askTyped.split(/\s+/)[0], box = $('askmail');
    box.textContent = '';
    ['From: 2Appear', 'Subject: ' + me + ' asks to read your intentions', 'Hi' + (first ? ' ' + first : '') + ',', me + ' asks to read your intentions on 2Appear.', 'Nothing is shared unless you approve. To approve or say not now, sign in with this email address:', (TEST ? 'https://2appear.network/mockups/people-intentions/?tab=asks' : 'https://2appear.network/people/intentions/?tab=asks'), 'If you approve, you can remove ' + me + ' at any time.'].forEach(function (line) { box.appendChild(el('p', '', line)); });
  }
  function askMount() {
    if (askBuilt) { return; }
    askBuilt = true; askUnfound();
    $('askmount').appendChild(window.cwShareInvite({
      peopleOnly: true, searchButton: true, GS_URL: GATE, meId: ME, token: token,
      onSeek: askUnfound,
      onNone: function (name) { askTyped = name; $('asknone').hidden = false; },
      words: { go: 'Submit', pickLabel: 'Ask', yes: 'Yes, ask', picked: 'Asked', ask: function (n) { return 'Ask ' + n + ' to let you read their intentions?'; }, loadFail: 'Could not reach My people just now. Reload the page and it will try again.' },
      pick: function (p) {
        return call('askIntentions', { toCode: p.code, page: TEST ? 'test' : '' }).then(function (r) {
          var ok = !!r && r.status === 'ok';
          return { ok: ok, message: ok ? 'Asked. If they accept invitations, an email is on its way.' : (r && r.message) || 'That did not go through. Try again.' };
        });
      }
    }));
  }
  $('askopen').onclick = function () {
    var on = $('askpanel').hidden;
    $('askpanel').hidden = !on; this.setAttribute('aria-expanded', on);
    if (on) { if (window.cwShareInvite) { askMount(); } else { ASK_WAIT = true; } }
  };
  $('askyes').onclick = function () { $('asknone').hidden = true; askMail(); $('askinv').hidden = false; $('askto').focus(); };
  $('askno').onclick = askUnfound;
  $('asksend').onclick = function () {
    var to = $('askto').value.trim(), btn = this;
    if (!to) { askTold('Type their email address.'); return; }
    btn.disabled = true; askTold('Sending…');
    var parts = askTyped.split(/\s+/);
    call('askIntentions', { email: to, first: parts[0], last: parts.slice(1).join(' '), page: TEST ? 'test' : '' }).then(function (r) {
      btn.disabled = false;
      if (!r || r.status !== 'ok') { askTold((r && r.message) || 'That did not go through. Try again.'); return; }
      askTold('If they accept invitations, your request is on its way.');
      $('askto').value = '';
    }).catch(function () { btn.disabled = false; askTold('That did not go through. Try again.'); });
  };
  function call(action, body) {""")
sub("tab(true); if (WITH) { touched = true; tab(false); } panel(); readers(); }",
    "tab(true); if (WITH) { touched = true; tab(false); } $('askblk').hidden = false; panel(); readers(); asks(); }")
sub('      <h1 id="title">Sharing intentions</h1>\n',
    '      <h1 id="title">Sharing intentions</h1>\n      <p class="mine"><a class="btn sm" href="https://2balance.network/intentions">My intentions</a></p>\n')
sub('  #askpanel{margin-top:14px}',
    '  #askpanel{margin-top:14px}\n  .mine{margin:0 0 14px}\n  .mine a{display:inline-flex;align-items:center;text-decoration:none}')
open(p,'w').write(s)

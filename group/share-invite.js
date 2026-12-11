(function(){
  function el(tag, css, text){ var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; }
  var PILL = 'font:inherit;font-size:13px;font-weight:700;line-height:1.3;color:#1F699E;background:#fff;border:1.5px solid #1F699E;border-radius:24px;padding:7px 14px;cursor:pointer;';
  var FIELD = 'width:100%;box-sizing:border-box;font:inherit;font-size:15px;padding:11px 14px;border:1.5px solid #C9DFF3;border-radius:12px;background:#fff;color:#1A2E42;margin-bottom:8px;';
  var PHONE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (window.matchMedia && window.matchMedia('(pointer:coarse)').matches);
  function norm(v){ return String(v || '').split('.').join('').trim().toLowerCase(); }
  function adminTok(groupId, meId){
    var keys = ['cw_admin_' + groupId + '_' + norm(meId), 'cw_admin_super_' + meId];
    for (var k = 0; k < keys.length; k++) {
      try { var o = JSON.parse(localStorage.getItem(keys[k]) || 'null'); if (o && o.token && o.expiresAt > Date.now()) return o.token; } catch (e) {}
    }
    return '';
  }
  function pubCode(p){
    if (p && p.code) return String(p.code).replace(/^c:/i, '').toLowerCase();
    var id = String((p && p.appearId) || '');
    if (/^c:[0-9a-z]{6}$/i.test(id)) return id.slice(2).toLowerCase();
    var v = norm(id); if (!v) return '';
    var h = 5381;
    for (var i = 0; i < v.length; i++) { h = ((h * 33) ^ v.charCodeAt(i)) >>> 0; }
    return ('000000' + h.toString(36)).slice(-6);
  }
  window.cwNameFill = function(firstId, lastId){
    return function(name){
      var parts = String(name || '').split(/\s+/);
      [[firstId, parts[0] || ''], [lastId, parts.slice(1).join(' ')]].forEach(function(x){
        var f = document.getElementById(x[0]);
        if (!f || (f.value && f.value !== f.getAttribute('data-auto'))) return;
        f.value = x[1]; f.setAttribute('data-auto', x[1]);
      });
    };
  };
  window.cwInviteEveryone = function(o){
    var wrap = el('div', ''), name = String((o.from && o.from.name) || ''), source = String((o.from && o.from.groupId) || '');
    var BTN = PILL + 'font-size:14px;padding:10px 18px;';
    var go = el('button', BTN, 'Invite everyone in ' + name); go.type = 'button';
    var box = el('div', 'display:none;'), ask = el('div', 'font-size:14px;font-weight:700;color:#1A2E42;margin-bottom:8px;');
    var yes = el('button', BTN + 'background:#1F699E;color:#fff;margin-right:8px;', 'Yes, invite them'), no = el('button', BTN, 'Cancel');
    yes.type = 'button'; no.type = 'button';
    box.appendChild(ask); box.appendChild(yes); box.appendChild(no);
    var say = el('div', 'font-size:13px;color:#2F3D4F;margin-top:8px;'); say.setAttribute('role', 'status');
    wrap.appendChild(go); wrap.appendChild(box); wrap.appendChild(say);
    var codes = [];
    function tell(text, busy){
      if (busy && !document.getElementById('cwsi-css')) { var st = el('style', '', '@keyframes cwsi-breathe{0%,100%{opacity:1}50%{opacity:.62}}@media(prefers-reduced-motion:reduce){[data-cwsi-busy]{animation:none!important}}'); st.id = 'cwsi-css'; document.head.appendChild(st); }
      say.textContent = text;
      say.style.color = busy ? '#1F699E' : '#2F3D4F';
      say.style.animation = busy ? 'cwsi-breathe 1.6s ease-in-out infinite' : '';
      if (busy) say.setAttribute('data-cwsi-busy', ''); else say.removeAttribute('data-cwsi-busy');
    }
    function bundle(id){
      return fetch(o.GS_URL + '?action=getGroupBundle&codes=1&groupId=' + encodeURIComponent(id) + '&me=' + encodeURIComponent(o.meId) + '&t=' + Date.now(), { cache: 'no-store', referrerPolicy: 'no-referrer' })
        .then(function(r){ return r.json(); })
        .then(function(d){ if (!d || !d.group) throw new Error('no group'); return d; });
    }
    go.addEventListener('click', function(){
      go.style.display = 'none'; tell('Loading information...', true);
      Promise.all([bundle(source), bundle(o.groupId)]).then(function(r){
        var have = {};
        (r[1].attendees || []).forEach(function(p){ have[pubCode(p)] = 1; });
        [r[0].me, r[1].me].forEach(function(m){ if (m) have[pubCode(m)] = 1; });
        have[pubCode({ appearId: o.meId })] = 1;
        codes = [];
        (r[0].attendees || []).forEach(function(p){ var c = pubCode(p); if (/^[0-9a-z]{6}$/.test(c) && !have[c]) { have[c] = 1; codes.push(c); } });
        if (!codes.length) { tell((r[0].attendees || []).length ? 'Everyone in ' + name + ' is already in this group.' : 'Could not reach the server. Try again in a moment.'); if (!(r[0].attendees || []).length) go.style.display = ''; return; }
        tell('');
        ask.textContent = 'Invite ' + codes.length + (codes.length === 1 ? ' person' : ' people') + ' from ' + name + '? Each gets an invitation and nobody joins unless they say yes.';
        box.style.display = '';
      }).catch(function(){ go.style.display = ''; tell('Could not reach the server. Try again in a moment.'); });
    });
    no.addEventListener('click', function(){ box.style.display = 'none'; go.style.display = ''; tell(''); });
    yes.addEventListener('click', function(){
      box.style.display = 'none'; tell('Sending…', true);
      var batches = [], i = 0, done = 0;
      for (var k = 0; k < codes.length; k += 20) batches.push(codes.slice(k, k + 20));
      function stop(message){
        go.style.display = '';
        tell((message || 'That did not go through. Try again.') + (done ? ' Press the button again to send the rest.' : ''));
        if (done && o.onSent) o.onSent();
      }
      function next(){
        if (i >= batches.length) { tell('If they accept invitations, yours is on its way.'); if (o.onSent) o.onSent(); return; }
        fetch(o.GS_URL + '?action=inviteToGroup&fromGroup=1&groupId=' + encodeURIComponent(o.groupId) + '&invitedById=' + encodeURIComponent(o.meId) + '&picks=' + encodeURIComponent(batches[i].join('|')) + '&t=' + Date.now(), { cache: 'no-store', referrerPolicy: 'no-referrer' })
          .then(function(r){ return r.json(); })
          .then(function(d){ if (!d || d.status !== 'ok') { stop(d && d.message); return; } done++; i++; next(); })
          .catch(function(){ stop('Could not reach the server.'); });
      }
      next();
    });
    return wrap;
  };
  window.cwShareInvite = function(o){
    var wrap = el('div', 'margin-top:14px;padding-top:14px;border-top:1.5px solid #DDE4EE;');
    var INNER = o.capsule === 'inner';
    var W = o.words || {};
    var cap = el('div', INNER ? 'display:flex;gap:4px;border:1.5px solid #1F699E;border-radius:26px;padding:3px;background:#fff;' : 'display:flex;border:1.5px solid #1F699E;border-radius:24px;overflow:hidden;');
    var BS = INNER ? 'flex:1;font:inherit;font-size:13.5px;font-weight:700;padding:8px 6px;border:0;border-radius:22px;cursor:pointer;' : 'flex:1;font:inherit;font-size:13.5px;font-weight:700;padding:9px 6px;border:0;cursor:pointer;';
    var bNet = el('button', BS, W.netTab || 'From network');
    var bNew = el('button', BS, 'Someone new');
    bNet.type = 'button'; bNew.type = 'button';
    cap.appendChild(bNet); cap.appendChild(bNew);
    var secNet = el('div', 'margin-top:14px;'), secNew = el('div', 'margin-top:14px;display:none;');
    function pick(which){
      var net = which === 'net';
      bNet.style.cssText += net ? 'background:#1F699E;color:#fff;' : 'background:#fff;color:#1F699E;';
      bNew.style.cssText += net ? 'background:#fff;color:#1F699E;' : 'background:#1F699E;color:#fff;';
      bNet.setAttribute('aria-pressed', net ? 'true' : 'false'); bNew.setAttribute('aria-pressed', net ? 'false' : 'true');
      secNet.style.display = net ? '' : 'none'; secNew.style.display = net ? 'none' : '';
      if (net) loadNet();
    }
    bNet.addEventListener('click', function(){ pick('net'); });
    bNew.addEventListener('click', function(){ pick('new'); });

    var find = el('input', FIELD); find.type = 'search'; find.placeholder = 'Search my network'; find.setAttribute('aria-label', 'Search my network');
    var list = el('div', ''), netSay = el('div', 'font-size:13px;color:#2F3D4F;margin-top:8px;');
    netSay.setAttribute('role', 'status');
    secNet.appendChild(find); secNet.appendChild(list); secNet.appendChild(netSay);
    var ALL = null, loading = false, SB = !!o.searchButton, sought = '';
    function busy(on, words){
      if (on && !document.getElementById('cwsi-css')) { var st = el('style', '', '@keyframes cwsi-breathe{0%,100%{opacity:1}50%{opacity:.62}}@media(prefers-reduced-motion:reduce){[data-cwsi-busy]{animation:none!important}}'); st.id = 'cwsi-css'; document.head.appendChild(st); }
      netSay.textContent = on ? (words || 'Searching...') : '';
      netSay.style.color = on ? '#1F699E' : '#2F3D4F';
      netSay.style.animation = on ? 'cwsi-breathe 1.6s ease-in-out infinite' : '';
      if (on) netSay.setAttribute('data-cwsi-busy', ''); else netSay.removeAttribute('data-cwsi-busy');
    }
    function seek(){
      var q = String(find.value || '').trim();
      if (!q) return;
      sought = q; list.innerHTML = '';
      if (o.onSeek) o.onSeek();
      if (!ALL) { busy(true); loadNet(); return; }
      draw();
    }
    function draw(){
      list.innerHTML = '';
      if (!ALL) return;
      var q = String((SB ? sought : find.value) || '').trim().toLowerCase();
      var none = ((!SB || sought) && o.peopleOnly) ? o.onNone : null;
      if ((o.peopleOnly || o.pick) && !q) { netSay.textContent = ''; if (none) none(''); return; }
      var matches = ALL.filter(function(p){ return !q || String(p.name || '').toLowerCase().indexOf(q) > -1; });
      matches.slice(0, 10).forEach(function(p){
        var row = el('div', 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid #DDE4EE;');
        var nameBox = el('span', 'display:flex;flex-direction:column;');
        nameBox.appendChild(el('span', 'font-size:14.5px;font-weight:700;color:#1A2E42;', p.name));
        if (p.invitedAt) { var dt = new Date(p.invitedAt); nameBox.appendChild(el('span', 'font-size:12px;color:#4B5A6D;margin-top:1px;', 'Invited ' + dt.getDate() + ' ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][dt.getMonth()])); }
        row.appendChild(nameBox);
        if (o.pick) { pickRow(p, row); return; }
        if (p.done === 'Already in this group') { row.appendChild(el('span', 'font-size:13px;color:#2F3D4F;', p.done)); }
        else {
          var isInv = p.done === 'Invited' || p.done === 'Already invited';
          var b = el('button', isInv ? PILL + 'background:#1F699E;color:#fff;' : PILL, isInv ? 'Edit invite' : (p.done || 'Invite')); b.type = 'button';
          if (isInv) { b.setAttribute('aria-expanded', p.open ? 'true' : 'false'); b.addEventListener('click', function(){ p.open = !p.open; draw(); }); }
          else if (p.done) { b.disabled = true; b.style.cursor = 'default'; }
          if (!isInv && !p.done) b.addEventListener('click', function(){
            b.disabled = true; netSay.textContent = 'Sending…';
            fetch(p.code
              ? o.GS_URL + '?action=inviteToGroup&t=' + Date.now()
              : o.GS_URL + '?action=inviteToGroup&groupId=' + encodeURIComponent(o.groupId) + '&invitedById=' + encodeURIComponent(o.meId) + '&appearIds=' + encodeURIComponent(p.appearId),
              p.code ? { method: 'POST', cache: 'no-store', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'inviteToGroup', groupId: o.groupId, invitedById: o.meId, appearId: o.meId, toCode: p.code, meToken: (o.token && o.token()) || '' }) } : undefined)
              .then(function(r){ return r.json(); })
              .then(function(d){
                if (d && d.status === 'ok') {
                  var sentN = Number(d.sent || 0) > 0, mem = Number(d.alreadyMembers || 0) > 0;
                  p.done = sentN ? 'Invited' : (mem ? 'Already in this group' : 'Already invited'); if (sentN) p.invitedAt = Date.now();
                  draw();
                  netSay.textContent = sentN ? ('Invited ' + p.name + '. Pending until they answer.') : (mem ? (p.name + ' is already in this group.') : (p.name + ' was already invited. Pending until they answer.'));
                }
                else { b.disabled = false; netSay.textContent = (d && d.message) ? d.message : 'That did not go through. Try again.'; }
              })
              .catch(function(){ b.disabled = false; netSay.textContent = 'Could not reach the server. Try again in a moment.'; });
          });
          row.appendChild(b);
        }
        list.appendChild(row);
        if (p.open && (p.done === 'Invited' || p.done === 'Already invited')) {
          var box = el('div', 'padding:10px 12px;margin:0 0 8px;background:#F4F9FE;border:1.5px solid #C9DFF3;border-radius:12px;font-size:13.5px;color:#1A2E42;');
          box.appendChild(el('div', 'font-weight:700;margin-bottom:6px;', p.name + ' was invited. Pending until they answer.'));
          var wait = (o.nudgeAfterMs == null ? 86400000 : o.nudgeAfterMs), left = (p.invitedAt || 0) + wait - Date.now();
          if (p.nudged) { box.appendChild(el('div', '', 'Nudge sent. You can send one nudge, and it has been used.')); }
          else {
            var nb = el('button', PILL, 'Send a nudge'); nb.type = 'button';
            if (p.invitedAt && left > 0) {
              var wm = el('div', 'margin-top:6px;');
              nb.addEventListener('click', function(){ wm.textContent = 'You can send one nudge, 24 hours after the invitation.'; });
              box.appendChild(nb); box.appendChild(wm);
            }
            else {
              nb.addEventListener('click', function(){
                nb.disabled = true;
                fetch(o.GS_URL + '?action=nudgeGroupInvite&groupId=' + encodeURIComponent(o.groupId) + '&invitedById=' + encodeURIComponent(o.meId) + '&appearId=' + encodeURIComponent(p.appearId))
                  .then(function(r){ return r.json(); })
                  .then(function(d){ if (d && d.status === 'ok') { p.nudged = true; draw(); netSay.textContent = 'Nudge sent to ' + p.name + '. That was your one nudge.'; } else { nb.disabled = false; netSay.textContent = (d && d.message) ? d.message : 'That did not go through. Try again.'; } })
                  .catch(function(){ nb.disabled = false; netSay.textContent = 'Could not reach the server. Try again in a moment.'; });
              });
              box.appendChild(nb);
              box.appendChild(el('div', 'margin-top:6px;', 'The nudge is the same invitation again, sent once.'));
            }
          }
          list.appendChild(box);
        }
      });
      if (matches.length > 10 && o.inviteHref) {
        var more = el('div', 'font-size:13px;color:#2F3D4F;margin-top:10px;', 'Showing 10 of ' + matches.length + '. For more, open your ');
        var ml = el('a', 'color:#1F699E;font-weight:700;text-decoration:none;', 'Group invite page'); ml.href = o.inviteHref;
        more.appendChild(ml); more.appendChild(document.createTextNode('.'));
        list.appendChild(more);
      }
      if (SB && !o.peopleOnly && !matches.length && o.onNone) o.onNone(sought);
      if (!list.firstChild) netSay.textContent = (ALL.length || o.peopleOnly || o.pick) ? '' : 'You have not bookmarked anyone yet. Open somebody’s profile and press Bookmark, and they will show up here.';
      if (none) {
        var missed = q.length >= 2 && !matches.length;
        if (missed) netSay.textContent = 'Enter their email address below.';
        none(missed ? String(find.value || '').trim() : '');
      }
    }
    function pickRow(p, row){
      if (p.done) { row.appendChild(el('span', 'font-size:13px;color:#2F3D4F;', p.done)); list.appendChild(row); return; }
      var b = el('button', PILL, W.pickLabel || 'Share'); b.type = 'button'; b.setAttribute('aria-expanded', p.open ? 'true' : 'false');
      b.addEventListener('click', function(){ p.open = !p.open; draw(); });
      row.appendChild(b); list.appendChild(row);
      if (!p.open) return;
      var box = el('div', 'padding:10px 0 12px;');
      box.appendChild(el('div', 'font-size:14px;font-weight:700;color:#1A2E42;margin-bottom:8px;', (W.ask || function(n){ return 'Share with ' + n + '?'; })(p.name)));
      var yes = el('button', PILL + 'background:#1F699E;color:#fff;margin-right:8px;', W.yes || 'Yes, share'), no = el('button', PILL, 'Cancel');
      yes.type = 'button'; no.type = 'button';
      no.addEventListener('click', function(){ p.open = false; draw(); });
      yes.addEventListener('click', function(){
        yes.disabled = true; netSay.textContent = 'Sending…';
        o.pick(p).then(function(r){
          if (r.ok) { p.open = false; p.done = W.picked || 'Shared'; draw(); } else yes.disabled = false;
          netSay.textContent = r.message;
        }, function(){ yes.disabled = false; netSay.textContent = 'Could not reach the server. Try again in a moment.'; });
      });
      box.appendChild(yes); box.appendChild(no); list.appendChild(box);
    }
    find.addEventListener('input', SB ? function(){ sought = ''; list.innerHTML = ''; busy(false); if (o.onSeek) o.onSeek(); } : draw);
    if (SB) {
      var row = el('div', 'display:flex;gap:8px;margin-bottom:8px;'), go = el('button', PILL + 'background:#1F699E;color:#fff;padding:7px 18px;', W.go || 'Search'); go.type = 'button';
      find.style.marginBottom = '0'; find.style.minWidth = '0';
      secNet.insertBefore(row, find); row.appendChild(find); row.appendChild(go);
      go.addEventListener('click', seek);
      find.addEventListener('keydown', function(ev){ if (ev.key === 'Enter') { ev.preventDefault(); seek(); } });
    }
    function loadNet(){
      if (ALL || loading) return;
      loading = true; var wait = !SB || o.peopleOnly, shown = SB ? find.parentNode : find, was = SB ? 'flex' : ''; if (wait) { shown.style.display = 'none'; busy(true, 'Loading information...'); }
      var _people = !!(o.peopleOnly || o.pick);
      fetch(_people
          ? o.GS_URL + '?action=getContacts&namesOnly=1&t=' + Date.now()
          : o.GS_URL + '?action=getBookmarks&appearId=' + encodeURIComponent(o.meId), _people ? { method: 'POST', cache: 'no-store', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'getContacts', namesOnly: '1', appearId: o.meId, meToken: (o.token && o.token()) || '', groupId: o.groupId || '' }) } : undefined)
        .then(function(r){ return r.json(); })
        .then(function(d){
          loading = false;
          if (_people) {
            if (!d || d.status !== 'ok') throw new Error('no list');
            ALL = ((d && d.people) || []).map(function(p){ return { code: p.person, name: p.name || 'Someone' }; });
            busy(false); if (wait) shown.style.display = was; draw(); return;
          }
          var arr = (d && d.bookmarks) || [];
          ALL = arr.filter(function(p){ return norm(p.appearId) !== norm(o.meId); }).map(function(p){ return { appearId: p.appearId, name: p.name || p.first || 'Someone' }; });
          busy(false); if (wait) shown.style.display = was; draw();
        })
        .catch(function(){ loading = false; busy(false); netSay.textContent = W.loadFail || 'Could not reach your bookmarks just now. Reload the page and it will try again.'; });
    }

    secNew.appendChild(el('div', 'font-weight:800;font-size:15px;color:#1A2E42;margin-bottom:4px;', W.newHead || 'Email invite'));
    if (W.newHelp) secNew.appendChild(el('p', 'font-size:13.5px;color:#2F3D4F;margin:0 0 10px;', W.newHelp));
    var first = el('input', FIELD); first.type = 'text'; first.placeholder = 'their first name'; first.maxLength = 40; first.setAttribute('aria-label', 'their first name');
    var last = el('input', FIELD); last.type = 'text'; last.placeholder = 'their last name (optional)'; last.maxLength = 60; last.setAttribute('aria-label', 'their last name (optional)');
    var mail = el('input', FIELD); mail.type = 'email'; mail.placeholder = 'their email address'; mail.setAttribute('aria-label', 'their email address');
    var btns = el('div', 'display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;');
    var send = el('button', 'font:inherit;font-size:14px;font-weight:700;color:#fff;background:#1F699E;border:1.5px solid #1F699E;border-radius:24px;padding:10px 18px;cursor:pointer;', 'Send invite'); send.type = 'button';
    send.insertAdjacentHTML('afterbegin', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px;"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>');
    btns.appendChild(send);
    if (PHONE && !o.sendNew) {
      var txt = el('button', PILL + 'padding:10px 18px;font-size:14px;', 'Send a text instead'); txt.type = 'button';
      txt.addEventListener('click', function(){ window.location.href = 'sms:' + (/iPhone|iPad|iPod/i.test(navigator.userAgent || '') ? '&' : '?') + 'body=' + encodeURIComponent((o.text ? o.text + ' ' : '') + o.url); });
      btns.appendChild(txt);
    }
    var newSay = el('div', 'font-size:13px;color:#2F3D4F;margin-top:8px;'); newSay.setAttribute('role', 'status');
    secNew.appendChild(first); secNew.appendChild(last); secNew.appendChild(mail); secNew.appendChild(btns); secNew.appendChild(newSay);
    send.addEventListener('click', function(){
      var to = String(mail.value || '').trim();
      if (!to) { newSay.textContent = 'Type their email address.'; return; }
      if (/[,;\s]/.test(to) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) { newSay.textContent = 'Type one email address, like name@example.com.'; return; }
      send.disabled = true; newSay.textContent = 'Sending…';
      if (o.sendNew) {
        o.sendNew({ email: to, first: String(first.value || '').trim(), last: String(last.value || '').trim() }).then(function(r){
          send.disabled = false; newSay.textContent = r.message; if (r.ok) { mail.value = ''; first.value = ''; last.value = ''; }
        }, function(){ send.disabled = false; newSay.textContent = 'Could not reach the server. Try again in a moment.'; });
        return;
      }
      fetch(o.GS_URL + '?action=sendGroupInvite&t=' + Date.now(), { method: 'POST', cache: 'no-store', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'sendGroupInvite', groupId: o.groupId, hostAppearId: o.meId, sessionToken: adminTok(o.groupId, o.meId), toEmail: to, toName: String(first.value || '').trim(), toLast: String(last.value || '').trim() }) })
        .then(function(r){ return r.json(); })
        .then(function(d){
          send.disabled = false;
          if (d && d.status === 'ok' && d.already && d.message) { newSay.textContent = d.message; mail.value = ''; first.value = ''; last.value = ''; }
          else if (d && d.status === 'ok') { newSay.textContent = 'If they accept invitations, yours is on its way.'; mail.value = ''; first.value = ''; last.value = ''; }
          else { newSay.textContent = (d && d.message) ? d.message : 'That did not go through. Try again.'; }
        })
        .catch(function(){ send.disabled = false; newSay.textContent = 'Could not reach the server. Try again in a moment.'; });
    });

    if (o.pick) { find.placeholder = 'Search My people'; find.setAttribute('aria-label', 'Search My people'); }
    if (o.peopleOnly) {
      find.placeholder = SB ? '\uD83D\uDD0D Search' : 'Search My people'; find.setAttribute('aria-label', 'Search My people');
      var only = el('div', '');
      only.appendChild(secNet);
      loadNet();
      return only;
    }
    wrap.appendChild(cap); wrap.appendChild(secNet); wrap.appendChild(secNew);
    pick('net');
    return wrap;
  };
})();

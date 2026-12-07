/* Appreciation list, shared by the member dashboard and profile pages. Version 1. */
(function () {
  if (window.cwAppreciation) { return; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) { n.className = cls; } if (text != null) { n.textContent = text; } return n; }
  function viewing() { try { var m = window.CW && CW.me && CW.me(); return !!(m && m.viewing) || !!(window.CW && CW.viewingAs && CW.viewingAs()); } catch (e) { return false; } }
  /* draw(host, data, opts): data is what getMyAppreciations sends ({received, given}). Shows the owner's own list only,
     so it draws nothing while viewing as someone. opts.limit is how many of each to show (default 2). Returns true when it drew rows. */
  function draw(host, d, opts) {
    var limit = (opts && opts.limit) || 2;
    if (!host || viewing()) { return false; }
    var got = ((d && d.received) || []).slice(0, limit), gave = ((d && d.given) || []).slice(0, limit);
    if (!got.length && !gave.length) { host.appendChild(el('p', 'none', 'Nothing here yet.')); return false; }
    [['Received', got], ['Given', gave]].forEach(function (part) {
      if (!part[1].length) { return; }
      if (part[0] === 'Given' && got.length) { host.appendChild(el('hr', 'sep')); }
      host.appendChild(el('p', 'sub vh', part[0]));
      part[1].forEach(function (x) {
        var w = el('div', 'ln'), t = el('div', 'tx'), nm = String(x.name || 'Someone'), as = (x.showedUpAs || []).join(', ');
        if (x.code) { var a = el('a', 'ul plain', nm); a.href = '/people/' + encodeURIComponent(x.code) + '/view'; a.target = '_blank'; a.rel = 'noopener noreferrer'; t.appendChild(a); }
        else { t.appendChild(document.createTextNode(nm)); }
        if (as) { t.appendChild(document.createTextNode(': ' + as)); }
        w.appendChild(t); host.appendChild(w);
      });
    });
    return true;
  }
  window.cwAppreciation = { draw: draw };
})();

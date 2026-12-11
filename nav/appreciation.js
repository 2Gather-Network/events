(function () {
  if (window.cwAppreciation) { return; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) { n.className = cls; } if (text != null) { n.textContent = text; } return n; }
  function viewing() { try { var m = window.CW && CW.me && CW.me(); return !!(m && m.viewing) || !!(window.CW && CW.viewingAs && CW.viewingAs()); } catch (e) { return false; } }
  function draw(host, d, opts) {
    var limit = (opts && opts.limit) || 2;
    if (!host || viewing()) { return false; }
    var got = ((d && d.received) || []).slice(0, limit);
    if (!got.length) { host.appendChild(el('p', 'none', 'Nothing here yet.')); return false; }
    host.appendChild(el('p', 'sub vh', 'Received'));
    got.forEach(function (x) {
      var w = el('div', 'ln'), t = el('div', 'tx'), as = (x.showedUpAs || []).join(', ');
      var pic = el('span', '', '');
      pic.setAttribute('aria-hidden', 'true');
      pic.style.cssText = 'display:inline-block;vertical-align:middle;box-sizing:border-box;width:18px;height:18px;margin-right:8px;border-radius:50%;background:#DDE3EA center/cover no-repeat;';
      if (/^https:\/\/cw-photos\.jessieupp\.workers\.dev\/p\//.test(String(x.photo || ''))) { pic.style.backgroundImage = 'url("' + String(x.photo).replace(/"/g, '') + '")'; }
      t.appendChild(pic);
      t.appendChild(document.createTextNode(as));
      w.appendChild(t); host.appendChild(w);
    });
    return true;
  }
  window.cwAppreciation = { draw: draw };
})();

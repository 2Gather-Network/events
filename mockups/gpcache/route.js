(function () {
  var M = '/mockups/gpcache/';
  var VIEW = { members: 'members', events: 'events', introductions: 'intro', messages: 'messages', chat: 'chat', invites: 'invites' };
  function here() { var q = new URLSearchParams(location.search); return q.get('id') || q.get('group') || q.get('groupId') || ''; }
  function slugNow() { return String(window._gpSlug || window.CW_GROUP_SLUG || '').split(',')[0].trim().toLowerCase(); }
  function map(raw) {
    var u; try { u = new URL(raw, location.href); } catch (e) { return ''; }
    if (!/(^|\.)2appear\.network$/.test(u.hostname) && u.hostname !== location.hostname) return '';
    var p = u.pathname, q = u.searchParams, id = q.get('id') || q.get('groupId') || q.get('group') || '';
    var m;
    if (/^\/mygroups\/?$/.test(p)) return M + 'mygroups/' + u.search;
    if (/^\/groups\/admin\/?$/.test(p)) return M + 'admin/?id=' + encodeURIComponent(id);
    if (/^\/groups\/invite\/?$/.test(p)) return M + 'invite/?id=' + encodeURIComponent(id);
    if (/^\/attendees\/?$/.test(p) && q.get('group')) return M + 'board/' + u.search;
    if (/^\/group\/?$/.test(p) && id) return M + 'group/' + u.search;
    if ((m = p.match(/^\/group\/([^\/]+)(?:\/([a-z-]+))?\/?$/))) {
      var gid = (decodeURIComponent(m[1]).toLowerCase() === slugNow()) ? here() : '';
      if (!gid) return '';
      var sec = m[2] || '';
      if (sec === 'bulletin-board') return M + 'board/?group=' + encodeURIComponent(gid);
      if (sec === 'manage') return M + 'admin/?id=' + encodeURIComponent(gid);
      return M + 'group/?id=' + encodeURIComponent(gid) + (VIEW[sec] ? '&view=' + VIEW[sec] : '');
    }
    return '';
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('[data-nav], a[href]') : null;
    if (!a) return;
    var to = map(a.getAttribute('data-nav') || a.getAttribute('href') || '');
    if (!to) return;
    e.preventDefault(); e.stopImmediatePropagation();
    location.href = to;
  }, true);
})();

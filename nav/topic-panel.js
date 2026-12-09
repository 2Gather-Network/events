/* Copyright 2026 DayBalancer LLC. All rights reserved. */
(function(){
  if(window.openSharePop)return;
  try{var _fq=new URLSearchParams(location.search).get('fgtest');if(_fq==='1')localStorage.setItem('cw-test-fg','1');else if(_fq==='0')localStorage.removeItem('cw-test-fg');}catch(e){}
  function fgOn(){try{return localStorage.getItem('cw-test-fg')==='1';}catch(e){return false;}}
  function fgKeep(state){try{sessionStorage.setItem('cw-fg',JSON.stringify({at:Date.now(),source:String(window._cwBoardGroupId||_groupId),name:String(window._groupName||''),interest:String(state.item||''),people:state.ppl.filter(function(p){return !isMe(p.appearId)&&p.code;}).map(function(p){return {code:p.code,name:p.name};}).slice(0,20)}));}catch(e){}}
  var st=document.createElement('style');st.textContent=".chip.cnt.shared{cursor:pointer;}\n.chip.cnt.shared .chip-open{cursor:pointer;}\n.sp-box{font-family:'Nunito Sans','DM Sans',sans-serif;background:#fff;border:1px solid #DDE4EE;border-radius:18px;width:100%;max-width:660px;margin:0 auto 16px;box-sizing:border-box;padding:20px 20px 18px;color:#1A2E42;}\n.sp-top{display:flex;align-items:flex-start;gap:12px;margin:0 0 12px;}\n.sp-title{font-size:20px;font-weight:800;margin:0 0 2px;color:#1A2E42;}\n.sp-x{border:0;background:#EDF3F9;color:#1A2E42;width:36px;height:36px;border-radius:50%;font-size:20px;line-height:1;cursor:pointer;flex-shrink:0;}\n.sp-nm{background:none;border:0;padding:0;font:inherit;font-weight:700;font-size:14px;color:#1A2E42;cursor:pointer;text-align:left;}\n.sp-box .mp-row:first-of-type{border-top:1px solid #DDE4EE;padding-top:14px;}\n.sp-box .mp-key{border-bottom:0;padding-bottom:4px;}\n.sp-box .mp-btn[disabled]{opacity:.6;cursor:default;}\n.sp-inv{font-size:14px;font-weight:700;color:#1A2E42;margin:16px 0 0;padding-top:14px;border-top:1px solid #DDE4EE;}\n.sp-acts{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0;}\n.sp-box .mp-actions{flex-direction:row;flex-wrap:wrap;justify-content:flex-end;max-width:280px;}\n.sp-box .mp-actions [data-sp=\"offer\"]{flex-basis:100%;}\n.sp-box .mp-actions .sp-br{flex-basis:100%;height:0;}\n.sp-box .mp-actions{flex-wrap:nowrap;max-width:none;align-items:center;gap:8px;}\n.sp-box .mp-actions .sp-br{display:none;}\n.sp-box .mp-actions [data-sp=\"offer\"]{flex-basis:auto;}\nhtml .sp-box .mp-actions .mp-btn{box-sizing:border-box;font-size:13px;line-height:1.3;padding:7px 14px;border-radius:24px;height:auto;width:auto;margin:0;align-self:center;display:inline-flex;align-items:center;justify-content:center;}\nhtml .sp-box .mp-actions .mp-btn.bm-on svg{width:16px;height:16px;}\n@media (max-width:560px){.sp-box .mp-actions{flex-wrap:wrap;justify-content:flex-start;}}\n.sp-given{display:inline-flex;align-items:center;gap:8px;font-family:inherit;font-size:13px;font-weight:700;color:#1A2E42;background:#fff;border:1.5px solid #1F699E;border-radius:24px;padding:7px 14px;cursor:pointer;}\n.sp-given .sp-ring{width:16px;height:16px;border:2px solid #1A2E42;border-radius:50%;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;line-height:1;color:#1F699E;flex-shrink:0;}\n.sp-given[aria-pressed=\"true\"]{background:#F2F8FC;}\n.sp-given[aria-pressed=\"true\"] .sp-ring{border-color:#1F699E;}\n.sp-save{flex-basis:100%;text-align:right;font-size:12px;color:#5A6878;min-height:0;}\n.sp-save:empty{display:none;}\n@media(max-width:600px){.sp-box .mp-row{flex-wrap:wrap;}.sp-box .mp-actions{max-width:none;width:100%;justify-content:flex-start;padding-left:56px;box-sizing:border-box;}.sp-box .mp-actions .mp-btn{flex:1 1 auto;text-align:center;}}\n.sp-lk{display:block;margin:14px auto 0;background:none;border:0;padding:6px 0;font-family:'Nunito Sans','DM Sans',sans-serif;font-size:14px;font-weight:700;color:#1F699E;text-decoration:none;cursor:pointer;text-align:center;}\n.sp-ask{font-size:15px;font-weight:700;margin:6px 0 0;color:#1A2E42;}\n.sp-pills{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 14px;}\n.sp-pill{font-family:inherit;font-size:13px;font-weight:700;padding:7px 14px;border-radius:24px;border:1.5px solid #1F699E;color:#1F699E;background:#fff;cursor:pointer;}\n.sp-pill.on{background:#1F699E;color:#fff;}\n.sp-first{background:#F7F9FC;border:1px solid #DDE4EE;border-radius:12px;padding:12px 14px;font-size:14px;margin:0 0 14px;color:#1A2E42;}\n.sp-send{display:flex;justify-content:flex-end;}\n.sp-note{font-size:13px;color:#2F3D4F;background:#E8F2F9;border-radius:10px;padding:10px 12px;margin:10px 0 0;}\nhtml .sp-lk{margin:14px 0 0 0;text-align:left;}\nhtml .sp-box div[style*=\"text-align:center\"]{text-align:left !important;}\n.sp-word{margin-top:14px;}\n.sp-whos{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;}\n.sp-who{background:#fff;color:#1A2E42;border:1.5px solid #DDE4EE;border-radius:24px;padding:5px 12px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;}\n.sp-who:focus-visible{outline:2px solid #1F699E;outline-offset:2px;}";document.head.appendChild(st);
  function nid(x){return normId(x||'');}
  function who(id){var m=_members.find(function(x){return nid(x.appearId)===nid(id);});return m||{appearId:id};}
  function nm(m){return m.first||m.name||m.appearId||'';}
  function isMe(id){return !!_myId&&nid(id)===nid(_myId);}
  function peopleFor(key,k){
    var seen={},out=[];
    (_chips[key]||[]).forEach(function(en){
      if(String(en.item||'').toLowerCase()!==k)return;
      var id=nid(en.member&&en.member.appearId);if(!id||seen[id])return;seen[id]=1;
      var m=who(en.member.appearId);out.push({appearId:en.member.appearId,code:String(m.code||en.member.code||''),photo:m.photo||en.member.photo||'',pageLink:m.pageLink||en.member.pageLink||'',name:(m.first||m.name||en.member.name||nm(m)),detail:en.offerKind?(en.detail||''):''});
    });
    out.sort(function(a,b){return a.name.localeCompare(b.name);});
    return out;
  }
  function msgUrl(id){var c=_cwCodeFor(id);return c?'/messages/?to='+encodeURIComponent('c:'+c)+((_eventId&&!_groupId)?'&event='+encodeURIComponent(_eventId):''):'';}
  function myHave(w){var k=String(w||'').toLowerCase();return ((_myData&&_myData.haves)||[]).filter(function(x){return String(x.item||'').toLowerCase()===k;})[0]||null;}
  function offerWord(p){if(!_myData||isMe(p.appearId))return '';var m=who(p.appearId),pref=String(_spItem||'').toLowerCase(),hit='';(m.needs||[]).some(function(n){var k=String(n.item||'').toLowerCase();if(!k||!_mOn(m,k)||!_mOn(_myData,k)||!myHave(k))return false;if(!hit||k===pref)hit=n.item;return k===pref;});return hit;}
  var _spItem='',_given={};
  function ownBtn(p){var h=myHave(_spItem),b='';if(h){var k=String(h.item).toLowerCase();var off=_given[k]!==undefined?_given[k]:!_mOn(_myData,k);b='<button type="button" class="sp-given" data-sp="'+(off?'avail':'given')+'" data-w="'+escHTML(h.item)+'" aria-pressed="'+(off?'true':'false')+'"><span class="sp-ring" aria-hidden="true">'+(off?'\u2713':'')+'</span>Mark as given</button>';}return '<div class="mp-actions">'+b+(b?'<span class="sp-save" id="sp-save" aria-live="polite"></span><span class="sp-br"></span>':'')+'<button type="button" class="mp-btn" data-sp="open" data-id="'+escHTML(p.appearId)+'" data-link="'+escHTML(p.pageLink||'')+'">Open profile</button><a class="mp-btn" href="'+_cwMyProfileUrl()+'">Edit profile</a></div>';}
  function givenNote(){var h=myHave(_spItem);if(!h)return '';var k=String(h.item).toLowerCase();var off=_given[k]!==undefined?_given[k]:!_mOn(_myData,k);return off?'<div class="mp-note">Given. It no longer shows in matches.</div>':'';}
  function photo(p){var ini=escHTML((p.name||p.appearId||'?').charAt(0).toUpperCase());return p.photo?'<img class="mp-photo" src="'+escHTML(p.photo)+'" alt="" data-initial="'+ini+'" onerror="imgFallback(this)">':'<div class="mp-photo-fallback">'+ini+'</div>';}
  function _localFor(item,p){var k=String(item||'').toLowerCase(),id=nid(p.appearId),l=(_chips&&_chips.haves)||[];for(var i=0;i<l.length;i++){var en=l[i];if(en.local&&String(en.item||'').toLowerCase()===k&&en.member&&nid(en.member.appearId)===id)return true;}return false;}
  function dot(cls,item,note,local){return '<div class="mp-item"><span class="mp-dot '+cls+'"></span><div class="mp-item-text"><span class="mp-item-name">'+escHTML(item)+(local?' '+'<svg class="cw-pin" role="img" aria-label="Local" width="18" height="18" viewBox="0 0 24 24" stroke="#1F699E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><title>Local</title><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1-2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0z" fill="#1F699E"/><circle cx="12" cy="11" r="2.6" fill="#fff" stroke="none"/></svg>':'')+'</span>'+(note?'<span class="mp-note">'+escHTML(note)+'</span>':'')+'</div></div>';}
  function row(p,items,withCommon){
    var me=isMe(p.appearId);
    if(/^preview-/.test(String(p.appearId))) return '<div class="mp-row">'+photo(p)+'<div class="mp-body"><div class="mp-name">'+escHTML(p.name)+'</div><div class="mp-list">'+items+'</div></div></div>';
    var pmA=(!me&&window.cwPersonMenu)?cwPersonMenu.attrs({code:_cwCodeFor(p.appearId),name:p.name||'',profile:_profileUrlFor(p)}):'';
    return '<div class="mp-row">'+(pmA?'<span role="button" tabindex="0"'+pmA+' style="cursor:pointer;display:contents">'+photo(p)+'</span>':photo(p))+'<div class="mp-body"><div class="mp-name"><button type="button" class="sp-nm"'+pmA+' data-sp="open" data-id="'+escHTML(p.appearId)+'" data-link="'+escHTML(p.pageLink)+'">'+escHTML(p.name)+'</button></div><div class="mp-list">'+items+'</div></div>'
      +(me?ownBtn(p):(function(){var ow=offerWord(p);return '<div class="mp-actions">'+(ow?'<button type="button" class="mp-btn primary" data-sp="offer" data-id="'+escHTML(p.appearId)+'" data-w="'+escHTML(ow)+'">Offer it</button>':'')+(msgUrl(p.appearId)?'<a class="mp-btn'+(ow?'':' primary')+'" href="'+msgUrl(p.appearId)+'">Message</a>':'')+(_bmPeople[nid(p.appearId)]?'<button type="button" class="mp-btn bm-on" disabled aria-label="Bookmarked"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;margin:-2px auto;"><path d="M18 7v14l-6 -4l-6 4v-14a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4z"/></svg></button>':'<button type="button" class="mp-btn" data-sp="bm" data-id="'+escHTML(p.appearId)+'">Bookmark</button>')+'<span class="sp-br"></span>'+'<button type="button" class="mp-btn" data-sp="open" data-id="'+escHTML(p.appearId)+'" data-link="'+escHTML(p.pageLink||'')+'">View profile</button>'+(withCommon?'<button type="button" class="mp-btn" data-sp="all">In common</button>':'')+'</div>';})())
      +'</div>';
  }
  function shared(ppl){
    var set={};ppl.forEach(function(p){set[nid(p.appearId)]=p;});
    var many=ppl.length>2,out={};
    function cap(x){return x.charAt(0).toUpperCase()+x.slice(1);}
    function nmOf(id){return set[id].name;}
    function list(ids){var l=ids.map(nmOf);return l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l[l.length-1];}
    function has(field){var by={};(_chips[field]||[]).forEach(function(en){var id=nid(en.member&&en.member.appearId);if(!set[id])return;var k=String(en.item||'').toLowerCase();if(!k)return;if(!_mOn(who(en.member.appearId),k))return;(by[k]=by[k]||{item:en.item,ids:{}}).ids[id]=1;});return by;}
    var off={};['skills','interests','values'].forEach(function(f){var by=has(f);Object.keys(by).forEach(function(k){if(!off[k])off[k]={item:by[k].item,ids:{}};Object.keys(by[k].ids).forEach(function(i){off[k].ids[i]=1;});});});
    var need=has('needs'),sk=has('skills'),hv=has('haves');Object.keys(hv).forEach(function(k){if(!sk[k])sk[k]={item:hv[k].item,ids:{}};Object.keys(hv[k].ids).forEach(function(i){sk[k].ids[i]=1;});});
    var rows={};function add(id,html,rank){(rows[id]=rows[id]||[]).push({h:html,r:rank});}
    Object.keys(need).forEach(function(k){var n=need[k],s=sk[k];if(!s)return;Object.keys(n.ids).forEach(function(i){var o=Object.keys(s.ids).filter(function(j){return j!==i;});if(o.length)add(i,dot('comp',titleCase(n.item),(o.length===1&&isMe(o[0])?'You offer this':cap(list(o)+' '+(o.length===1?'offers':'offer')+' this'))),0);});Object.keys(s.ids).forEach(function(i){var w=Object.keys(n.ids).filter(function(j){return j!==i;});if(w.length)add(i,dot('comp',titleCase(s.item),(w.length===1&&isMe(w[0])?'You are looking for this':cap(list(w)+' '+(w.length===1?'is':'are')+' looking for this'))),0);});});
    Object.keys(need).forEach(function(k){var ids=Object.keys(need[k].ids);if(ids.length<2)return;ids.forEach(function(i){add(i,dot('coseek',titleCase(need[k].item),many?'with '+list(ids.filter(function(j){return j!==i;})):''),1);});});
    Object.keys(off).forEach(function(k){var ids=Object.keys(off[k].ids);if(ids.length<2)return;ids.forEach(function(i){add(i,dot('share',titleCase(off[k].item),many?'with '+list(ids.filter(function(j){return j!==i;})):''),2);});});
    Object.keys(rows).forEach(function(i){out[i]=rows[i].sort(function(a,b){return a.r-b.r;}).map(function(x){return x.h;}).join('');});
    return out;
  }
  function sharedList(ppl){
    var set={};ppl.forEach(function(p){set[nid(p.appearId)]=p;});
    function cap(x){return x.charAt(0).toUpperCase()+x.slice(1);}
    function has(field){var by={};(_chips[field]||[]).forEach(function(en){var id=nid(en.member&&en.member.appearId);if(!set[id])return;var k=String(en.item||'').toLowerCase();if(!k)return;if(!_mOn(who(en.member.appearId),k))return;(by[k]=by[k]||{item:en.item,ids:{}}).ids[id]=1;});return by;}
    function join(into,from){Object.keys(from).forEach(function(k){if(!into[k])into[k]={item:from[k].item,ids:{}};Object.keys(from[k].ids).forEach(function(i){into[k].ids[i]=1;});});}
    var off={};['skills','interests','values'].forEach(function(f){join(off,has(f));});
    var need=has('needs'),sk=has('skills');join(sk,has('haves'));
    var words={};
    function put(k,item,ids,cls,rank){var w=words[k]=words[k]||{item:item,ids:{},cls:cls,rank:rank,notes:[]};ids.forEach(function(i){w.ids[i]=1;});if(rank<w.rank){w.rank=rank;w.cls=cls;}return w;}
    function says(ids,one,many,you){if(ids.length===1&&isMe(ids[0]))return you;var l=ids.map(function(i){return set[i].name;});var t=l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l[l.length-1];return cap(t+' '+(l.length===1?one:many)+' this');}
    Object.keys(need).forEach(function(k){var s=sk[k];if(!s)return;
      var seek=Object.keys(need[k].ids).filter(function(i){return Object.keys(s.ids).some(function(j){return j!==i;});});
      var give=Object.keys(s.ids).filter(function(i){return Object.keys(need[k].ids).some(function(j){return j!==i;});});
      if(!seek.length||!give.length)return;
      var w=put(k,need[k].item,seek.concat(give),'comp',0);
      w.notes.push(says(give,'offers','offer','You offer this'),says(seek,'is looking for','are looking for','You are looking for this'));});
    Object.keys(need).forEach(function(k){var ids=Object.keys(need[k].ids);if(ids.length>1)put(k,need[k].item,ids,'coseek',1);});
    Object.keys(off).forEach(function(k){var ids=Object.keys(off[k].ids);if(ids.length>1)put(k,off[k].item,ids,'share',2);});
    var list=Object.keys(words).map(function(k){return words[k];}).sort(function(a,b){return a.rank-b.rank||Object.keys(b.ids).length-Object.keys(a.ids).length||String(a.item).localeCompare(String(b.item));});
    return list.map(function(w){
      var chips=Object.keys(w.ids).sort(function(a,b){return (isMe(set[a].appearId)?1:0)-(isMe(set[b].appearId)?1:0)||String(set[a].name).localeCompare(String(set[b].name));}).map(function(i){var p=set[i];return '<button type="button" class="sp-who" data-sp="open" data-id="'+escHTML(p.appearId)+'" data-link="'+escHTML(p.pageLink||'')+'">'+escHTML(isMe(p.appearId)?'You':p.name)+'</button>';}).join('');
      return '<div class="sp-word">'+dot(w.cls,titleCase(w.item),w.notes.join('. '))+'<div class="sp-whos">'+chips+'</div></div>';
    }).join('');
  }
  var KEY='<div class="mp-key"><span class="mp-key-item"><span class="mp-key-dot comp"></span>You both match on a need/offer</span><span class="mp-key-item"><span class="mp-key-dot coseek"></span>You both seek this</span><span class="mp-key-item"><span class="mp-key-dot share"></span>You both have in common</span></div>';
  function evWhen(ev){var d=String(ev.date||'').trim(),t='';try{if(d&&d.toUpperCase()!=='TBD'){var x=new Date(d.length>10?d:d+'T00:00:00');if(!isNaN(x))t=x.toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'});}}catch(e){}return [t,String(ev.time||'').trim(),String(ev.location||ev.venue||'').trim()].filter(Boolean).join(' \u00b7 ');}
  function evUpcoming(ev){var d=String(ev.date||'').trim();if(!d||d.toUpperCase()==='TBD'||ev.recurFreq)return true;var t=new Date();t.setHours(0,0,0,0);return new Date(d.length>10?d:d+'T00:00:00')>=t;}
  function myToken(){try{var n=String(_myId||'').split('.').join('').toLowerCase(),raw=localStorage.getItem('cw-edit-'+n);if(raw){var o=JSON.parse(raw);if(o&&o.t)return o.t;}return localStorage.getItem('cw-token')||'';}catch(e){return '';}}
  var MSG='https://cw-messages.jessieupp.workers.dev';
  function msgSession(){
    var k='cw-msg-session-'+String(_myId||'');
    try{var s=sessionStorage.getItem(k)||'',x=parseInt(s.split('.')[1]||'0',10);if(s&&x>Date.now()+60000)return Promise.resolve(s);}catch(e){}
    return fetch(MSG+'/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:_myId,token:myToken()})}).then(function(r){return r.json();}).then(function(d){if(!d||d.status!=='ok')return '';try{sessionStorage.setItem(k,d.session);}catch(e){}return d.session;});
  }
  function loadHosted(state){
    state.evs=null;
    fetch(GS_URL+'?action=getMyEvents&appearId='+encodeURIComponent(_myId)+'&t='+Date.now()).then(function(r){return r.json();}).then(function(d){
      state.evs=(d&&d.status==='ok'&&Array.isArray(d.events)?d.events:[]).filter(function(ev){return ev&&ev.id&&evUpcoming(ev)&&String(ev.cancelled||'').toLowerCase()!=='true';});
      if(_sp&&state.view==='host')draw(state);
    }).catch(function(){state.evs=[];state.evErr=1;if(_sp&&state.view==='host')draw(state);});
  }
  function sendInvite(state,evId,btn){
    var codes=state.ppl.filter(function(p){return !isMe(p.appearId)&&p.code;}).map(function(p){return p.code;}).slice(0,7);
    if(!codes.length)return;
    btn.disabled=true;btn.textContent='Sending\u2026';
    msgSession().then(function(sk){
      if(!sk)throw new Error('session');
      return fetch(MSG+'/invite/event',{method:'POST',headers:{'Content-Type':'application/json','x-msg-session':sk},body:JSON.stringify({eventId:String(evId),groupId:String(window._cwBoardGroupId||_groupId),to:codes})}).then(function(r){return r.json();});
    }).then(function(d){
      if(d&&d.status==='ok'){state.sent=state.sent||{};state.sent[evId]=1;state.evMsg='';}
      else state.evMsg=(d&&d.message)||'That could not be sent. Try again in a moment.';
      draw(state);
    }).catch(function(){state.evMsg='That could not be sent. Try again in a moment.';draw(state);});
  }
  function drawHost(state){
    var others=state.ppl.filter(function(p){return !isMe(p.appearId);});
    var names=others.length<=2?others.map(function(p){return p.name;}).join(' and '):'all '+others.length;
    var h='<div class="sp-top"><div style="flex:1;min-width:0"><h2 class="sp-title" id="sp-title">Invite '+escHTML(names)+' to one of your events</h2><div class="mp-sub">Events you host that have not happened yet. Pick one.</div></div><button type="button" class="sp-x" data-sp="close" aria-label="Close">\u00d7</button></div>';
    if(state.evs===null)h+='<p class="sp-note">Looking for your events\u2026</p>';
    else if(state.evErr)h+='<p class="sp-note">Your events did not load. Close this and try again.</p>';
    else if(!state.evs.length)h+='<p class="sp-note">You are not hosting an event that is coming up.</p>';
    else h+=state.evs.map(function(ev){var done=state.sent&&state.sent[ev.id];return '<div class="mp-row"><div class="mp-body"><div class="mp-name">'+escHTML(ev.title||ev.name||'Your event')+'</div><div class="mp-note">'+escHTML(evWhen(ev))+'</div></div><div class="mp-actions">'+(done?'<button type="button" class="mp-btn" disabled>Invite sent</button>':'<button type="button" class="mp-btn primary" data-sp="inv" data-ev="'+escHTML(ev.id)+'">Invite them</button>')+'</div></div>';}).join('');
    if(state.sent&&Object.keys(state.sent).length)h+='<p class="sp-note">Invite sent. It reaches only the people who enabled accepting invitations, so some may not get it. You can message them directly if you need to confirm receipt.</p>';
    if(state.evMsg)h+='<p class="sp-note">'+escHTML(state.evMsg)+'</p>';
    h+='<button type="button" class="sp-lk" data-sp="back">Back to '+escHTML(titleCase(state.item))+'</button>';
    return h;
  }
  function drawOffer(state){var p=who(state.offerTo),first=nm(p),w=String(state.offerW||'').toLowerCase(),how=state.how||'give';
    var line='Hi '+first+', I have a '+w+' to '+how+'. Would you like it?';
    var h='<div class="sp-top"><div style="flex:1;min-width:0"><h2 class="sp-title" id="sp-title">Offer your '+escHTML(w)+' to '+escHTML(first)+'</h2></div><button type="button" class="sp-x" data-sp="close" aria-label="Close">\u00d7</button></div>';
    h+='<p class="sp-ask">How would you like to offer it?</p><div class="sp-pills">'+['give','lend','trade','sell'].map(function(x){return '<button type="button" class="sp-pill'+(x===how?' on':'')+'" data-sp="how" data-h="'+x+'">'+titleCase(x)+'</button>';}).join('')+'</div>';
    h+='<div class="sp-first">'+escHTML(line)+'</div>'+(msgUrl(state.offerTo)?'<div class="sp-send"><a class="mp-btn primary" data-sp="send" data-id="'+escHTML(state.offerTo)+'" data-line="'+escHTML(line)+'" href="'+msgUrl(state.offerTo)+'">Send message</a></div>':'')+'';
    return h;}
  function draw(state){
    _spItem=state.item||'';
    if(state.view==='offer'){_sp.querySelector('.sp-box').innerHTML=drawOffer(state);return;}
    if(state.view==='host'){_sp.querySelector('.sp-box').innerHTML=drawHost(state);return;}
    var item=state.item,ppl=state.ppl,others=ppl.filter(function(p){return !isMe(p.appearId);}),meIn=others.length<ppl.length;
    var h='<div class="sp-top"><div style="flex:1;min-width:0"><h2 class="sp-title" id="sp-title">'+escHTML(titleCase(item))+'</h2><div class="mp-sub">'+(ppl.length===1?'1 person '+(_groupId?'in this group':'here')+(state.key==='skills'?' has this skill':' offers this'):ppl.length+' people '+(_groupId?'in this group':'here')+' '+({interests:'share this interest',skills:'share this skill',needs:'share this request',values:'care about this',haves:'offer this'}[state.key]||'share this'))+'</div></div><button type="button" class="sp-x" data-sp="close" aria-label="Close">×</button></div>';
    if(!state.all&&others.length&&others.every(function(p){return /^preview-/.test(String(p.appearId));})){
      h+=others.map(function(p){return row(p,dot('share',titleCase(item),p.detail||''));}).join('');
      h+='<p class="sp-note">These are made-up people for the preview, so there is nothing to send them.</p>';
    }else if(!state.all){
      h+=others.concat(ppl.filter(function(p){return isMe(p.appearId);})).map(function(p){return row(p,dot('share',titleCase(item),p.detail||'',_localFor(item,p))+(isMe(p.appearId)?givenNote():''),_groupId&&ppl.length===1);}).join('');
      if(state.key==='haves'&&myHave(item)){var _nk=String(item).toLowerCase(),_nd=Object.keys(_needersByItem[_nk]||{}).filter(function(i){return !isMe(i)&&!others.some(function(o){return nid(o.appearId)===i;});});
        if(_nd.length)h+=_nd.map(function(i){var m=who(i);return row({appearId:m.appearId||i,code:String(m.code||''),photo:m.photo||'',pageLink:m.pageLink||'',name:nm(m)},dot('comp',titleCase(item),nm(m)+' is looking for this'));}).join('');
        else if(!someoneElse(_needersByItem[_nk]))h+='<p class="sp-note">Nobody here needs this yet. It shows here when someone does.</p>';}
      var q=encodeURIComponent(item);
      var inv=others.length<=2?others.map(function(p){return p.name;}).join(' and '):'all '+others.length;
      if(others.length){h+='<p class="sp-inv">Invite '+escHTML(inv)+' to:</p>';
      h+='<div class="sp-acts">'
        +'<a class="mp-btn" href="#" data-sp="share">Your hosted event</a>'
        +(_groupId?'<a class="mp-btn" href="/messages/?start=1&group='+encodeURIComponent(window._cwBoardGroupId||_groupId)+'&with='+encodeURIComponent(others.map(function(p){return p.code;}).filter(Boolean).slice(0,7).join(','))+'&word='+q+'">Start a chat</a>':'<a class="mp-btn" href="#" data-sp="chat">Start a chat</a>')
        +'<a class="mp-btn" href="https://2gather.network/myevents/?interest='+q+'">Start an event</a>'
        +(_groupId&&fgOn()?'<a class="mp-btn" data-sp="fg" href="/groups/create/?fromGroup=1">Start a group</a>':'<a class="mp-btn" href="/groups/create/?interest='+q+'">Start a group</a>')
        +'</div>';
      if(state.note)h+='<p class="sp-note">'+(state.note==='chat'?'A chat with a few people is not built yet. For now, message each person.':'Picking one of the events you host to invite them to is not built yet.')+'</p>';
      if(_groupId&&others.length>=2)h+='<button type="button" class="sp-lk" data-sp="all">Show everything we have in common</button>';}
    }else{

      h+=sharedList(ppl)||'<div class="mp-note">Nothing else in common yet.</div>';
      h+='<button type="button" class="sp-lk" data-sp="back">Back to '+escHTML(titleCase(item))+'</button>';
      if(_groupId)h+='<div style="text-align:center;margin-top:12px"><button type="button" class="mp-btn primary" data-sp="gm">Group matches</button></div>';
    }
    _sp.querySelector('.sp-box').innerHTML=h;
  }
  var _saving={};
  function setMatch(word,on,b,state){
    var k=String(word||'').toLowerCase().trim();if(!k||!_myId||_saving[k])return;
    var was=_given[k]!==undefined?_given[k]:!_mOn(_myData,k);
    _saving[k]=1;_given[k]=!on;
    if(_myData){_myData.nomatch=_myData.nomatch||{};if(on)delete _myData.nomatch[k];else _myData.nomatch[k]=1;}
    try{computeGlobals();}catch(e){}
    draw(state);
    var note=document.getElementById('sp-save');if(note)note.textContent='Saving\u2026';
    function undo(msg){_given[k]=was;if(_myData){_myData.nomatch=_myData.nomatch||{};if(was)_myData.nomatch[k]=1;else delete _myData.nomatch[k];}try{computeGlobals();}catch(e){}delete _saving[k];draw(state);var n2=document.getElementById('sp-save');if(n2)n2.textContent=msg;}
    fetch(GS_URL+'?action=getIntake&appearId='+encodeURIComponent(_myId)).then(function(r){return r.json();}).then(function(d){
      var has=d&&(d.answerDetails!==undefined||(d.data&&d.data.answerDetails!==undefined));if(!has)throw new Error('no card');
      var raw=(d&&(d.answerDetails!==undefined?d.answerDetails:(d.data&&d.data.answerDetails)))||'';var det={};try{det=JSON.parse(String(raw||'')||'{}')||{};}catch(e){det={};}
      if(typeof det!=='object'||Array.isArray(det))det={};var card=Object.assign({},det[k]||{});card.match=!!on;var part={};part[k]=card;
      return fetch(GS_URL+'?action=saveAnswerDetails&appearId='+encodeURIComponent(_myId)+'&details='+encodeURIComponent(JSON.stringify(part))).then(function(r){return r.json();});
    }).then(function(d){if(!d||d.status!=='ok'){undo('That did not save. Try again.');return;}delete _saving[k];var n3=document.getElementById('sp-save');if(n3)n3.textContent='Saved.';setTimeout(function(){var n4=document.getElementById('sp-save');if(n4&&n4.textContent==='Saved.')n4.textContent='';},1500);}).catch(function(){undo('That did not save. Try again.');});
  }
  var _sp=null;
  var _hid=null,_was='',_y=0;
  function close(){if(_sp){_sp.remove();_sp=null;if(_hid){_hid.style.display=_was;_hid=null;}document.removeEventListener('keydown',onKey);window.scrollTo(0,_y);}}
  function top_(){if(!_sp)return;var o=90,hs=document.querySelector(".header-stack");if(hs){var r=hs.getBoundingClientRect();if(r.height)o=r.height+16;}window.scrollTo(0,Math.max(0,_sp.getBoundingClientRect().top+window.pageYOffset-o));}
  function onKey(e){if(e.key==='Escape')close();}
  window.spBackTo=function(e){if(e)e.preventDefault();var f=window._spFrom;if(_matchMode)toggleMatches();if(f)openSharePop(f.key,f.item);return false;};
  window.closeSharePop=close;
  window.openSharePop=function(key,item){
    var k=String(item||'').toLowerCase(),ppl=peopleFor(key,k);if(ppl.length<2&&!(ppl.length===1&&(key==='haves'||(key==='skills'&&_skMode==='offerings'&&!isMe(ppl[0].appearId)))))return;
    close();
    var state={key:key,k:k,item:item,ppl:ppl,all:false,note:''};
    var host=window.cwTopicHost&&window.cwTopicHost();if(!host||!host.parentNode)return;
    _sp=document.createElement('div');_sp.className='sp-panel';
    _sp.innerHTML='<div class="sp-box" role="region" aria-labelledby="sp-title"></div>';
    _y=window.pageYOffset;host.parentNode.insertBefore(_sp,host);_hid=host;_was=host.style.display;host.style.display='none';document.addEventListener('keydown',onKey);
    _sp.addEventListener('click',function(e){
      var b=e.target.closest('[data-sp]');if(!b)return;
      var a=b.dataset.sp;
      if(a==='all'||a==='back'||a==='offer'||a==='share')setTimeout(top_,0);
      if(a==='close')close();
      else if(a==='all'){state.all=true;draw(state);}
      else if(a==='back'){state.all=false;state.view='';draw(state);}
      else if(a==='share'&&_groupId&&_myId){e.preventDefault();state.view='host';state.evMsg='';loadHosted(state);draw(state);}
      else if(a==='inv'){sendInvite(state,b.dataset.ev,b);}
      else if(a==='chat'||a==='share'){e.preventDefault();state.note=a;draw(state);}
      else if(a==='fg'){fgKeep(state);}
      else if(a==='gm'){window._spFrom={key:state.key,item:state.item};close();if(!_matchMode)toggleMatches();else{try{paintCrumbs();}catch(x){}}}
      else if(a==='bm'){bookmarkMatch(b,b.dataset.id);}
      else if(a==='offer'){state.prevView=state.view||'';state.view='offer';state.offerTo=b.dataset.id;state.offerW=b.dataset.w;state.how='give';draw(state);}
      else if(a==='how'){state.how=b.dataset.h;draw(state);}
      else if(a==='send'){try{sessionStorage.setItem('cw-offer-line',JSON.stringify({to:(function(i){var c=_cwCodeFor(i);return c?'c:'+c:'';})(String(b.dataset.id||'')),line:String(b.dataset.line||'').slice(0,2000)}));}catch(x){}}
      else if(a==='given'||a==='avail'){setMatch(b.dataset.w,a==='avail',b,state);}
      else if(a==='open'){close();openProfile(b.dataset.id,b.dataset.link);}
    });
    draw(state);
    top_();
    var x=_sp.querySelector('.sp-x');if(x)x.focus({preventScroll:true});
  };
  document.addEventListener('click',function(e){
    var c=e.target.closest&&e.target.closest('.chip.cnt.shared[data-sk],.chip.pop1[data-sk]');if(!c)return;
    e.preventDefault();e.stopPropagation();openSharePop(c.dataset.sk,c.dataset.si);
  },true);
  document.addEventListener('keydown',function(e){
    if(e.key!=='Enter'&&e.key!==' ')return;
    var c=e.target.closest&&e.target.closest('.chip.cnt.shared[data-sk],.chip.pop1[data-sk]');if(!c)return;
    e.preventDefault();openSharePop(c.dataset.sk,c.dataset.si);
  });
})();

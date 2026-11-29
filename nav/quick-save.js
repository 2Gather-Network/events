(function(){
  'use strict';
  if(window.CWQuickSave) return;
  try{ var st=document.createElement('style'); st.textContent='.v2-qe-fr{position:fixed;left:-10000px;top:0;width:700px;height:900px;border:0;visibility:hidden;pointer-events:none;}'; (document.head||document.documentElement).appendChild(st); }catch(e){}
    var PRE={}, chain=Promise.resolve();
    function mk(page){
      var fr=document.createElement('iframe'); fr.className='v2-qe-fr'; fr.setAttribute('aria-hidden','true'); fr.tabIndex=-1; fr.src='/ikigai/'+page+'?embed=1';
      document.body.appendChild(fr);
      var f={fr:fr,at:Date.now(),page:page};
      f.p=new Promise(function(res,rej){ var t0=Date.now();
        (function wait(){ var w=null; try{ w=fr.contentWindow; }catch(e){} if(!fr.isConnected){ rej(); return; } if(w&&w._gpLoaded&&typeof w.cwIkFlush==='function'&&typeof w.gpAddWord==='function'){ res(w); return; } if(w&&w._gpLoadFailed){ rej(); return; } if(Date.now()-t0>90000){ rej(); return; } setTimeout(wait,250); })(); });
      f.p.catch(function(){});
      return f;
    }
    function drop(f){ if(f&&f.fr&&f.fr.parentNode) f.fr.parentNode.removeChild(f.fr); }
    var PAGES={joys:1,needs:1,offers:1};
    function allowed(page){ if(!PAGES.hasOwnProperty(page)) return false; try{ if(window.CW&&window.CW.me&&window.CW.me().viewing) return false; }catch(e){ return false; } return true; }
    function frame(page){ if(!allowed(page)) return; var pre=PRE[page]; if(pre&&Date.now()-pre.at>20000){ drop(pre); pre=PRE[page]=null; } if(!pre){ pre=PRE[page]=mk(page); var mine=pre; setTimeout(function(){ if(PRE[page]===mine){ drop(mine); PRE[page]=null; } },25000); } }
    function take(page){ var f=PRE[page]; PRE[page]=null; if(f&&Date.now()-f.at<=20000) return f; drop(f); return mk(page); }
    function detWait(w){ return new Promise(function(res){ var t0=Date.now(); try{ if(Object.keys(w._gpDet||{}).length) w.gpDetailSend(true); }catch(e){ res(false); return; }
      (function poll(){ var left=0; try{ left=Object.keys(w._gpDet||{}).length; }catch(e){ res(false); return; } if(!w._gpDetBusy&&!left){ res(true); return; } if(Date.now()-t0>30000){ res(false); return; } try{ if(left&&!w._gpDetBusy) w.gpDetailSend(true); }catch(e){} setTimeout(poll,400); })(); }); }
    function off(w){ try{ w.clearTimeout(w._gpTouchT); w.clearTimeout(w._gpAutoT); w.clearTimeout(w._gpDetT); }catch(e){} try{ w._gpLoaded=false; w._gpDet={}; }catch(e){} try{ w.gpPendDone(); }catch(e){} }
    var NOTES=[];
    function noteMove(from,to){ if(to&&String(to).toLowerCase()===String(from).toLowerCase()) return null; var e={from:from,to:to||null}; NOTES=NOTES.filter(function(x){ return !(x.from.toLowerCase()===e.from.toLowerCase()&&String(x.to||'').toLowerCase()===String(e.to||'').toLowerCase()); }); NOTES.push(e); return e; }
    function notesApply(w){ NOTES.forEach(function(e){ var en=detOf(w,e.from); if(en&&e.to) w.gpDetailQueue(e.to,en); if(!inAny(w,e.from)) w.gpDetailQueue(e.from,null); }); }
    function once(page,fn){
      var f=take(page), mine=[];
      var unNote=function(){ NOTES=NOTES.filter(function(x){ return mine.indexOf(x)<0; }); };
      return f.p.then(function(w){
        var ok, fl;
        try{ ok=fn(w,function(from,to){ var e=noteMove(from,to); if(e) mine.push(e); }); }catch(e){ off(w); unNote(); return 'fail'; }
        if(ok===false){ off(w); unNote(); return 'dup'; }
        try{ notesApply(w); }catch(e){ off(w); unNote(); return 'fail'; }
        try{ w.clearTimeout(w._gpTouchT); fl=w.cwIkFlush(); }catch(e){ off(w); unNote(); return 'fail'; }
        return Promise.resolve(fl).then(function(r){ if(!r){ off(w); unNote(); return 'fail'; } return detWait(w).then(function(clean){ if(!clean){ off(w); return 'notes'; } NOTES=[]; return 'ok'; }); },function(){ off(w); unNote(); return 'fail'; });
      },function(){ return 'fail'; }).then(function(r){ drop(f); return r; },function(){ drop(f); return 'fail'; });
    }
    function run(page,fn){ if(!allowed(page)) return Promise.resolve('fail'); var r=chain.then(function(){ return once(page,fn); }); chain=r.catch(function(){}); return r; }
    var KEYS=['introEnjoy','introSkills','introValues','introNeed','introOffer'];
    function inAny(w,word){ var lw=String(word).toLowerCase(); return KEYS.some(function(k){ try{ return w.gpPickedWords(k).some(function(x){ return x.split(':')[0].trim().toLowerCase()===lw; }); }catch(e){ return false; } }); }
    function detOf(w,word){ var k=String(word).toLowerCase(); try{ if(w._gpDet&&w._gpDet[k]!==undefined) return w._gpDet[k]; var t=w._gpDetSent&&w._gpDetSent[k]; return t?JSON.parse(t):null; }catch(e){ return null; } }

  function peek(page){ if(!allowed(page)) return Promise.resolve(null); frame(page); var f=PRE[page]; if(!f) return Promise.resolve(null); return f.p.then(function(w){ return PRE[page]===f?w:null; },function(){ return null; }); }
  window.CWQuickSave={frame:frame,run:run,peek:peek,inAny:inAny,detOf:detOf};
})();

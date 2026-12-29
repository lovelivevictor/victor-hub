/* Lecture videos inside a page. Works like the hub's and the HESI player: the highlight rests on the video,
   down opens the controls, it remembers your spot, and Back closes it. Videos are YouTube's own player. */
"use strict";
window.Watch=(()=>{
  const SPOTS="victor-video-spots-v1",LAST="victor-video-last-v1",SEEN="victor-video-seen-v1";
  const load=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const clock=s=>{s=Math.floor(s||0);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+":"+(m<10?"0":""):"")+m+":"+(x<10?"0":"")+x};
  const mins=s=>Math.max(1,Math.round(s/60))+" min";
  let on=null; // the video that is open

  /* a tile for each video: picture, part, name, who teaches it, how long */
  const state=id=>{const s=(load(SPOTS)||{})[id],t=s&&(s.t||s);return t>5?`Resume at ${clock(t)}`:(load(SEEN)||{})[id]?"✓ Watched":""};
  function tiles(list,kind){return `<div class="vts">${list.map(([id,name,who,sec],i)=>{const st=state(id);
    return `<button class="vt" data-w="${id}" data-i="${i}"><i><img src="https://i.ytimg.com/vi/${id}/mqdefault.jpg" alt=""><u>${clock(sec)}</u></i><span><small>${label(list,i,kind)}${st?` · <em>${st}</em>`:""}</small><b>${esc(name)}</b><small>${esc(who)}</small></span></button>`}).join("")}</div>`}
  const label=(list,i,kind)=>kind==="x"?(list.length>1?`Example ${i+1}`:"Worked example"):list.length>1?`Part ${i+1} of ${list.length}`:"Lecture";
  const total=list=>mins(list.reduce((a,v)=>a+v[3],0));

  function api(ok){if(window.YT&&YT.Player)return ok();const was=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{was&&was();ok()};
    if(!document.querySelector('script[src*="youtube.com/iframe_api"]')){const s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";s.onerror=()=>{s.remove();if(on)trouble("This needs an internet connection. Check it, then try again.")};document.head.append(s)}}

  /* open({el, list, i, kind, cat, back}) draws the player in el and calls back() when it closes */
  function open(o){
    stop();const v=o.list[o.i],id=v[0],me=on={...o,id,yt:null,up:false,ended:false},src=`https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1&rel=0&enablejsapi=1`;
    o.el.className="watch";
    o.el.innerHTML=`<div class="wtop"><button class="btn" id="wBack">‹ Back</button><div><small>${label(o.list,o.i,o.kind)} · ${esc(v[2])}</small><b>${esc(v[1])}</b></div></div>
      <div class="wv"><iframe id="wF" title="${esc(v[1])}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe><button class="wrest" id="wRest" aria-label="Video, resting. Down for controls"></button></div>
      <div class="wmsg" id="wMsg" hidden></div>
      <div class="wbar" id="wBar" hidden>${[["-30","↺<small>30s</small>","Back 30 seconds"],["-10","↺<small>10s</small>","Back 10 seconds"],["0","❚❚","Play or pause"],["10","↻<small>10s</small>","Forward 10 seconds"],["30","↻<small>30s</small>","Forward 30 seconds"]].map(([d,t,a])=>`<button class="btn${d==="0"?" big":""}" data-d="${d}" aria-label="${a}">${t}</button>`).join("")}</div>
      <p class="whint" id="wHint">Down for controls · saves your spot</p>
      ${o.list.length>1?`<div class="wparts" id="wParts" hidden>${o.i?`<button class="btn" data-go="${o.i-1}">‹ ${label(o.list,o.i-1,o.kind).replace(/ of .*/,"")}</button>`:""}${o.i<o.list.length-1?`<button class="btn" data-go="${o.i+1}">${label(o.list,o.i+1,o.kind).replace(/ of .*/,"")} ›</button>`:""}</div>`:""}`;
    const q=s=>o.el.querySelector(s);
    q("#wBack").onclick=close;q("#wRest").onclick=()=>bar(true);
    o.el.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>open({...o,i:+b.dataset.go}));
    o.el.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{const y=me.yt,d=+b.dataset.d;try{if(d)y.seekTo(Math.max(0,y.getCurrentTime()+d),true);else y.getPlayerState()===1?y.pauseVideo():y.playVideo()}catch(e){}bar()});
    const f=q("#wF");f.src=src;q("#wRest").focus({preventScroll:true});scrollTo(0,0);
    me.wait=setTimeout(()=>{if(on===me&&!me.ready)trouble("The video is slow to load. Check your connection.")},15000);
    api(()=>{if(on!==me)return;try{me.yt=new YT.Player(f,{events:{onReady(){me.ready=true;clearTimeout(me.wait);say("");resume(me);me.tick=setInterval(()=>remember(me),2000)},
      onStateChange(e){if(on!==me)return;const b=q('[data-d="0"]');b.textContent=e.data===1||e.data===3?"❚❚":"▶";if(e.data===1){me.ended=me.broken=false;resume(me);say("")}if(e.data===2)remember(me);if(e.data===0)over(me)},
      onError(){if(on===me)trouble("YouTube can’t play this one here right now.")}}})}catch(e){}});
  }
  function resume(me){if(me.back0)return;me.back0=true;const s=(load(SPOTS)||{})[me.id],t=s&&(s.t||s);if(t>5)try{if(Math.abs(me.yt.getCurrentTime()-t)>3)me.yt.seekTo(t,true)}catch(e){}}
  function forget(id){const s=load(SPOTS)||{};delete s[id];save(SPOTS,s);const l=load(LAST);if(l&&l.id===id)save(LAST,null)}
  function seen(id){const s=load(SEEN)||{};s[id]=Date.now();save(SEEN,s)}
  function remember(me){let t=0,d=0;try{t=me.yt.getCurrentTime();d=me.yt.getDuration()}catch(e){return}if(!me.back0)return;
    if(d&&d-t<20){seen(me.id);forget(me.id);return}if(t<=5)return;
    const s=load(SPOTS)||{};s[me.id]={t:Math.floor(t),at:Date.now()};const k=Object.keys(s);if(k.length>80)k.sort((a,b)=>(s[a].at||0)-(s[b].at||0)).slice(0,k.length-80).forEach(x=>delete s[x]);save(SPOTS,s);
    /* the hub's own Videos page can pick this up too */
    save(LAST,{id:me.id,t:Math.floor(t),name:me.list[me.i][1],cat:me.cat||"Lecture",src:`https://www.youtube.com/embed/${me.id}?autoplay=1&playsinline=1&rel=0&enablejsapi=1`})}
  function over(me){me.ended=true;seen(me.id);forget(me.id);bar(true);const n=me.el.querySelector(`[data-go="${me.i+1}"]`);if(n){say("Finished. Ready for the next one?");n.focus({preventScroll:true})}else{say("Finished.");me.el.querySelector("#wBack").focus({preventScroll:true})}}
  const say=t=>{const m=on&&on.el.querySelector("#wMsg");if(m){m.textContent=t;m.hidden=!t}};
  const trouble=t=>{on.broken=true;say(t);bar(true);const p=on.el.querySelector("[data-go]")||on.el.querySelector("#wBack");p.focus({preventScroll:true})};
  /* controls show for six seconds, then the highlight goes back to resting on the video */
  function bar(focus){const me=on;if(!me)return;const b=me.el.querySelector("#wBar"),p=me.el.querySelector("#wParts");me.up=true;b.hidden=false;if(p)p.hidden=false;me.el.querySelector("#wHint").hidden=true;
    if(focus&&!b.contains(document.activeElement))b.querySelector(".big").focus({preventScroll:true});clearTimeout(me.hide);me.hide=setTimeout(()=>on===me&&hide(),6000)}
  function hide(){const me=on;if(me.ended||!me.el.querySelector("#wMsg").hidden)return;me.up=false;const b=me.el.querySelector("#wBar"),p=me.el.querySelector("#wParts"),had=b.contains(document.activeElement)||p&&p.contains(document.activeElement);
    b.hidden=true;if(p)p.hidden=true;me.el.querySelector("#wHint").hidden=false;if(had)me.el.querySelector("#wRest").focus({preventScroll:true})}
  function stop(){const me=on;if(!me)return;if(me.yt&&me.ready&&!me.ended)remember(me);clearInterval(me.tick);clearTimeout(me.hide);clearTimeout(me.wait);on=null;const f=me.el.querySelector("#wF");if(f)f.src="about:blank"}
  function close(){const me=on;if(!me)return;stop();me.done&&me.done(me.i)}

  addEventListener("keydown",e=>{const me=on;if(!me)return;const k=e.key,a=document.activeElement,rest=me.el.querySelector("#wRest");
    if(k==="Escape"||k==="Backspace"){e.preventDefault();e.stopImmediatePropagation();me.up&&!me.ended&&!me.broken&&me.ready&&a!==me.el.querySelector("#wBack")?(clearTimeout(me.hide),say(""),hide()):close();return}
    const dir={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[k];
    if(k==="Enter"||k===" "){if(a===rest||!me.el.contains(a)){e.preventDefault();e.stopImmediatePropagation();bar(true)}else{e.stopImmediatePropagation();if(me.up)bar()}return}
    if(!dir)return;e.preventDefault();e.stopImmediatePropagation();
    if(!me.up){if(k==="ArrowUp"){me.el.querySelector("#wBack").focus({preventScroll:true})}else if(a===me.el.querySelector("#wBack"))rest.focus({preventScroll:true});else bar(true);return}
    const all=[...me.el.querySelectorAll("button")].filter(b=>b.offsetParent!==null&&b!==rest),i=all.indexOf(a),big=me.el.querySelector(".big"),go=me.el.querySelector("[data-go]");let t;
    const inBar=me.el.querySelector("#wBar").contains(a);
    if(k==="ArrowDown")t=inBar?go:i<0||a.id==="wBack"?big:null;else if(k==="ArrowUp")t=inBar?me.el.querySelector("#wBack"):a.dataset&&a.dataset.go?big:null;else t=all[Math.max(0,Math.min(all.length-1,i<0?0:i+dir))];
    if(t)t.focus({preventScroll:true});bar()},true);
  addEventListener("pagehide",()=>{if(on&&on.yt&&on.ready)remember(on)});document.addEventListener("visibilitychange",()=>{if(document.hidden&&on&&on.yt&&on.ready)remember(on)});
  return {open:o=>open({...o,done:o.back}),stop,close,tiles,total,label,state,clock,get now(){return on}};
})();

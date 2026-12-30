/* The only place math progress is read or written. It is kept on this device first. If Victor's Sheet is connected,
   sync() also shares it: read what the Sheet has, join the two, send back the result. Nothing is ever lost by joining. */
"use strict";
window.Save=(()=>{
  const KEY="victor-math-v1",LINK="victor-sync-link",TOTAL={trig:29,biz:18,fin:8,clep:32},NAMES={trig:"Trigonometry",biz:"Business Math",fin:"Finance Math",clep:"CLEP Precalculus"};
  let data=null,timer=0,busy=null;
  const read=()=>{let d=null;try{d=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!d||typeof d!=="object")d={v:1,view:"",last:null,lessons:{}};d.lessons=d.lessons||{};return d};
  const load=()=>data||(data=read());
  const write=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}};
  const store=()=>{write();if(link()){clearTimeout(timer);timer=setTimeout(()=>sync(),4000)}};
  const link=()=>{try{return localStorage.getItem(LINK)||""}catch(e){return ""}};
  const lesson=(course,id)=>{const d=load(),k=course+"/"+id;return d.lessons[k]||(d.lessons[k]={screen:0,step:0,quiz:null,cards:{},practice:{right:0,tried:0},game:0,done:false})};
  const finished=m=>!!(m&&(m.done||m.quiz));
  const lastIn=course=>{const d=load();return (d.lasts||{})[course]||(d.last&&d.last.course===course?d.last.id:null)};
  /* join two records of one lesson: the newer one says where you are, the best score and most practice are kept */
  const join=(a,b)=>{if(!a)return b;if(!b)return a;const [o,n]=(a.t||0)>(b.t||0)?[b,a]:[a,b],q=o.quiz&&n.quiz?{...n.quiz,best:Math.max(o.quiz.best,n.quiz.best)}:n.quiz||o.quiz,p=(x=>x||{right:0,tried:0});
    return {...o,...n,quiz:q||null,cards:{...o.cards,...n.cards},practice:p(o.practice).tried>p(n.practice).tried?p(o.practice):p(n.practice),game:Math.max(o.game||0,n.game||0),done:!!(o.done||n.done)}};
  /* one row of the Sheet per course */
  const row=c=>{const d=load(),L={};for(const k in d.lessons)if(k.startsWith(c+"/")){const m=d.lessons[k];if(m.t||m.quiz||m.done||m.screen||m.step)L[k.slice(c.length+1)]=m}
    return {id:c,name:NAMES[c],done:count(c).done,of:TOTAL[c],left:left(c),data:JSON.stringify({at:(d.lastAt||{})[c]||0,last:lastIn(c),lessons:L})}};
  const left=c=>{const id=lastIn(c);return id?"Lesson "+id+((load().names||{})[c+"/"+id]?": "+load().names[c+"/"+id]:""):""};
  const count=c=>{const d=load();let n=0;for(let i=1;i<=TOTAL[c];i++)if(finished(d.lessons[c+"/"+i]))n++;return {done:n,of:TOTAL[c]}};
  function take(rows){const d=load();let changed=false;
    for(const r of rows||[]){if(!TOTAL[r.id]||!r.data)continue;let x;try{x=JSON.parse(r.data)}catch(e){continue}
      for(const id in x.lessons||{}){const k=r.id+"/"+id,was=JSON.stringify(d.lessons[k]),now=join(d.lessons[k],x.lessons[id]);if(JSON.stringify(now)!==was){d.lessons[k]=now;changed=true}}
      if(x.last&&x.at>((d.lastAt||{})[r.id]||0)){(d.lasts=d.lasts||{})[r.id]=x.last;(d.lastAt=d.lastAt||{})[r.id]=x.at;changed=true}}
    if(changed)write();return changed}
  const call=body=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);return fetch(link(),{method:"POST",body:JSON.stringify(body),signal:c.signal}).then(r=>r.json()).then(j=>{if(!j||!j.ok)throw new Error("sheet");return j}).finally(()=>clearTimeout(t))};
  /* HESI, radiology and videos keep their own records on the device. Each is one more row of the Sheet. Three-way join: compare
     this device and the Sheet with what they last agreed on, so whichever side changed wins and nothing is taken away by mistake.
     Only the hub shares these, and never while a study page is open, because that page would write over them. */
  const MORE={hesi:{name:"HESI A2",of:47,parts:{hub:["victor-hesi2-v1",["known","best"]],cards:["fc:hesi-a2-all",["c"]],review:["hesiFull",["a"]]},
      done:x=>new Set(Object.keys((x.hub||{}).best||{}).filter(k=>k.includes(":")).map(k=>k.split(":")[0])).size},
    rad:{name:"Radiology flashcards",of:301,parts:{cards:["victor-rad-progress-v1"]},done:x=>Object.values(x.cards||{}).reduce((n,d)=>n+Object.values(d||{}).filter(v=>v==="know").length,0)},
    video:{name:"Videos watched",of:491,parts:{spots:["victor-video-spots-v1"],seen:["victor-video-seen-v1"]},done:x=>Object.keys(x.seen||{}).length}};
  const parse=t=>{try{const x=JSON.parse(t);return x&&typeof x==="object"&&!Array.isArray(x)?x:null}catch(e){return null}},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const base=(id,t)=>{try{localStorage.setItem("victor-sync-base-"+id,t)}catch(e){}};
  const leaf=v=>v===null||typeof v!=="object"||Array.isArray(v)||"at" in v;
  function blend(b,m,t){const o={};for(const k of new Set([...Object.keys(m),...Object.keys(t)])){const B=b[k],M=m[k],T=t[k];let v;
      if(same(M,T))v=M;else if(M!==undefined&&T!==undefined&&!leaf(M)&&!leaf(T))v=blend(B&&!leaf(B)?B:{},M,T);
      else if(B!==undefined&&same(M,B))v=T;else if(B!==undefined&&same(T,B))v=M;else if(M===undefined)v=T;else if(T===undefined)v=M;
      else v=typeof M==="number"&&typeof T==="number"?Math.max(M,T):M&&T&&M.at&&T.at?(M.at>=T.at?M:T):M;
      if(v!==undefined)o[k]=v}return o}
  function extras(old){const out={rows:[],news:false};if(!window.SaveHub||SaveHub.busy())return out;
    for(const id in MORE){const c=MORE[id],all={},there=parse(old[id])||{},was=parse(localStorage.getItem("victor-sync-base-"+id))||{};
      for(const p in c.parts){const [key,only]=c.parts[p],full=parse(localStorage.getItem(key)),mine={};
        if(full)(only||Object.keys(full)).forEach(k=>{if(full[k]!==undefined&&full[k]!==null)mine[k]=full[k]});
        const now=blend(full&&there[p]?was[p]||{}:{},mine,there[p]||{});if(Object.keys(now).length)all[p]=now;
        if(!same(now,mine)){const keep=only?{...(full||{}),...now}:now;try{localStorage.setItem(key,JSON.stringify(keep));out.news=true}catch(e){}}}
      const n=c.done(all);if(Object.keys(all).length)out.rows.push({id,name:c.name,done:n,of:c.of,left:id==="hesi"?(parse(localStorage.getItem("victor-hesi2-v1"))||{}).lastName||"":"",data:JSON.stringify(all)})}
    if(out.news)SaveHub.fresh();return out}
  /* returns true when this device learned something new, false when not, null when it could not reach the Sheet */
  function sync(tries=0){if(!link())return Promise.resolve(null);if(busy)return busy;clearTimeout(timer);
    return busy=(async()=>{try{const got=await call({op:"get"});if(!window.MathApp)data=null;const news=take(got.rows),old={};(got.rows||[]).forEach(r=>old[r.id]=r.data);
      const more=extras(old),rows=Object.keys(TOTAL).map(row).concat(more.rows).filter(r=>r.data!==old[r.id]&&(old[r.id]||r.left||r.done||MORE[r.id]));
      if(rows.length){rows.forEach(r=>r.was=old[r.id]||"");const j=await call({op:"put",rows}),now={};(j.rows||[]).forEach(r=>now[r.id]=r.data);
        if(rows.some(r=>now[r.id]!==r.data)&&tries<3){busy=null;return await sync(tries+1)}
        more.rows.forEach(r=>{if(now[r.id]===r.data)base(r.id,r.data)})}else more.rows.forEach(r=>base(r.id,r.data));
      try{localStorage.setItem("victor-sync-at",String(Date.now()))}catch(e){}return news||more.news}catch(e){return null}finally{busy=null}})()}
  return {
    lesson,finished,count,lastIn,sync,link,call,join,take,row,blend,
    /* something outside math changed: share it soon */
    touch(){if(link()){clearTimeout(timer);timer=setTimeout(()=>sync(),4000)}},
    /* read again from this device, for the hub after a course page has been open */
    fresh(){data=null;load()},
    /* Save.set("trig","11",{step:3}) */
    set(course,id,patch){Object.assign(lesson(course,id),patch,{t:Date.now()});const d=load();d.last={course,id};if(!/^(review|final|exam)/.test(id)){(d.lasts=d.lasts||{})[course]=id;(d.lastAt=d.lastAt||{})[course]=Date.now()}store()},
    name(course,id,t){const d=load();(d.names=d.names||{})[course+"/"+id]=t},
    card(course,id,card,state){const m=lesson(course,id);m.cards[card]=state;m.t=Date.now();store()},
    get view(){return load().view},set view(v){load().view=v;store()},
    get last(){return load().last},
    left
  };
})();

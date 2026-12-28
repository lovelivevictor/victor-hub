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
  /* returns true when this device learned something new, false when not, null when it could not reach the Sheet */
  function sync(){if(!link())return Promise.resolve(null);if(busy)return busy;clearTimeout(timer);
    return busy=(async()=>{try{const got=await call({op:"get"});if(!window.MathApp)data=null;const news=take(got.rows),old={};(got.rows||[]).forEach(r=>old[r.id]=r.data);
      const rows=Object.keys(TOTAL).map(row).filter(r=>r.data!==old[r.id]&&(old[r.id]||r.left||r.done));if(rows.length)await call({op:"put",rows});
      try{localStorage.setItem("victor-sync-at",String(Date.now()))}catch(e){}return news}catch(e){return null}finally{busy=null}})()}
  return {
    lesson,finished,count,lastIn,sync,link,call,join,take,row,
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

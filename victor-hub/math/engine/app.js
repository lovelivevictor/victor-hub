/* Shows any lesson file as Quick view (one idea per screen) or Full lecture (3D scene beside the text). */
"use strict";
(()=>{
const K=MathKit,{fmt,fig,put,exact,radName,KEY,point}=K,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const app=$("#app"),args=new URLSearchParams(location.search),ROOT="courses/";
let course=null,L=null,mode="",scene=null,S=[],at=0,sheet="";
const small=()=>innerWidth<=700,framed=(()=>{try{return parent!==window}catch(e){return true}})();
const mem=()=>Save.lesson(L.course,L.id),keep=p=>Save.set(L.course,L.id,p);
const stopScene=()=>{if(scene)scene.dead=true;scene=null};

/* ---------- Loading: one lesson at a time ---------- */
const script=src=>window.BUNDLE?Promise.resolve(BUNDLE[src]()):new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>no(new Error("Could not load "+src));document.head.append(s)});
let got=null;window.COURSE=c=>got=c;window.LESSON=f=>got=norm(f(K));
/* Lessons may write lists in short form, like [question, answer, picture, back picture]. This turns them into named parts. */
const ob=(k,x)=>Array.isArray(x)?Object.fromEntries(k.map((n,i)=>[n,x[i]])):x;
function norm(l){l.terms=l.terms.map(x=>ob(["t","plain","math","fig"],x));l.cards=l.cards.map(x=>ob(["q","a","fig","back"],x));l.mistakes=l.mistakes.map(x=>ob(["t","why","bad","good","badFig","goodFig"],x));
  l.examples.forEach(e=>e.lines=e.lines.map(x=>ob(["b","t","fig"],x)));l.quiz=l.quiz.map(x=>ob(["q","right","wrong","fig","why","whyFig"],x));l.variables.forEach(v=>v.ctl=ob(["label","min","max","step","val"],v.ctl));
  if(Array.isArray(l.practice))l.practice={gens:l.practice};l.practice.starters=l.practice.starters||[0,1,2].map(i=>[i%l.practice.gens.length,.37-.13*i]);return l}
window.NORM=norm;
async function openCourse(id){got=null;await script(ROOT+id+"/course.js");course=got}
async function openLesson(id,view){
  const row=course.units.flatMap(u=>u.lessons).find(l=>l[0]===id);if(!row||!row[2])return home();
  if(!L||L.id!==id){got=null;try{await script(ROOT+course.id+"/"+row[2])}catch(e){return fail()}L=got;S=screens()}
  Save.name(course.id,id,row[1]);
  view=view||Save.view||(small()?"quick":"full");const done=mem().screen>=S.length-1;view==="quick"?quick(done?0:mem().screen):full(mem().step)}
function fail(){app.className="home";app.innerHTML=`<h1>This lesson did not load</h1><p>Check your connection, then try again.</p><button class="btn" id="again">Try again</button>`;$("#again").onclick=()=>location.reload();$("#again").focus()}
const leave=()=>window.BUNDLE?0:framed?parent.postMessage("hesiClose","*"):location.href="../index.html#study";

/* ---------- Course home ---------- */
function home(){
  stopScene();mode="home";document.title=course.name;const all=course.units.flatMap(u=>u.lessons),open=all.filter(l=>l[2]),last=Save.lastIn(course.id),cur=last&&open.find(l=>l[0]===last);
  app.className="home";
  app.innerHTML=`<div class="top"><button class="btn" id="out">‹ ${args.has("from")?"Back":"Hub"}</button><h1><small>${course.code}</small>${course.name}</h1></div><div id="parade"></div>${progress(open)}${course.note?`<p class="cnote glass rs">${fmt(course.note)}</p>`:""}
   ${cur?`<button class="row glass big" data-l="${cur[0]}">${fig(course.icon||{a:50,show:["cos","sin"],vb:"-125 -125 250 250"})}<span><b>Resume: ${cur[1]}</b><span>Pick up where you left off</span></span></button>`:""}
   ${course.units.map((u,i)=>`<h2>Unit ${i+1}: ${u.name}</h2>`+u.lessons.map(l=>{const m=l[2]&&Save.lesson(course.id,l[0]),ok=Save.finished(m);return `<button class="row glass${ok?" ok":""}" data-l="${l[0]}" ${l[2]?"":"disabled"}><i>${ok?"✓":l[0]}</i><span><b>${ok?l[0]+". ":""}${l[1]}</b><span>${!l[2]?"Not built yet":m.quiz?`Best quiz ${m.quiz.best} of ${m.quiz.of}`:ok?"Finished":m.screen||m.step?"Started":"Ready"}</span></span></button>`}).join("")+(u.lessons.some(l=>l[2])?reviewRow("review-"+(i+1),"R","Unit "+(i+1)+" review",u.lessons.every(l=>l[2])):"")+(u.links||[]).map(([t,c,l])=>`<button class="row glass" data-link="${c},${l}"><i>↗</i><span><b>${t}</b><span>In the Trigonometry course</span></span></button>`).join("")).join("")}${open.length?"<h2>Finish line</h2>"+reviewRow("final","★",course.finalName||"Final practice test",open.length===all.length):""}${course.tools?`<h2>${course.tools.name}</h2>`+course.tools.rows.map((r,i)=>`<button class="row glass" data-tool="${i}"><i>${r.icon}</i><span><b>${r.t}</b><span>${r.x()}</span></span></button>`).join(""):""}`;if(FUN&&!FUN.off)FUN.parade($("#parade"));$$("[data-tool]").forEach(b=>b.onclick=()=>course.tools.rows[+b.dataset.tool].open());dpad();
  $$("[data-rv]").forEach(b=>b.onclick=()=>{const k=b.dataset.rv,n=k==="final"?-1:+k.slice(7)-1;review(k,b.querySelector("b").textContent,(n<0?all:course.units[n].lessons).filter(l=>l[2]),n<0?25:10)});
  $$("[data-link]").forEach(b=>b.onclick=()=>{const [c,l]=b.dataset.link.split(",");location.search=`?course=${c}&l=${l}&from=${course.id}`});$("#out").onclick=args.has("from")?()=>location.search="?course="+args.get("from"):leave;if(window.BUNDLE)$("#out").hidden=true;$$("[data-l]").forEach(b=>b.onclick=()=>openLesson(b.dataset.l));($("[data-l]:not(:disabled)")||$("#out")).focus({preventScroll:true});scrollTo(0,0)}

/* how much of the course is finished: a lesson counts once its quiz is done or its last screen is reached */
const progress=open=>{const n=open.filter(l=>Save.finished(Save.lesson(course.id,l[0]))).length,p=Math.round(n/open.length*100);return `<div class="prog" role="img" aria-label="${n} of ${open.length} lessons finished"><div class="qbar"><i style="width:${p}%"></i></div><span><b>${n} of ${open.length}</b> lessons finished</span><span>${p}%</span></div>`};
const reviewRow=(k,ic,name,ready)=>{const q=Save.lesson(course.id,k).quiz;return `<button class="row glass" data-rv="${k}" ${ready?"":"disabled"}><i>${ic}</i><span><b>${name}</b><span>${!ready?"Opens when its lessons are built":q?`Best ${q.best} of ${q.of}`:"Mixed questions with pictures"}</span></span></button>`};

/* ---------- Unit reviews and the final test: questions borrowed from the lessons, then a list of what to look at again ---------- */
async function review(key,name,rows,n){
  stopScene();mode="review";document.title=name;app.className="quick";app.innerHTML=`<div class="qtop"><button class="btn" id="bk">‹ Lessons</button><div class="qbar"><i id="rb" style="width:0"></i></div><span id="rn"></span></div><div class="host" id="host"><h2>Loading…</h2></div>`;$("#bk").onclick=home;
  const sets=[];for(const r of rows){got=null;try{await script(ROOT+course.id+"/"+r[2])}catch(e){return fail()}sets.push({row:r,quiz:K.shuffle(got.quiz),gens:K.shuffle(got.practice.gens),i:0})}L=null;if(mode!=="review")return;
  const list=[];for(let i=0;list.length<n;i++){const s=sets[i%sets.length],k=s.i++;list.push({row:s.row,q:k%2===0&&s.quiz.length?s.quiz.pop():s.gens[(k>>1)%s.gens.length](Math.random)})}
  const h=new Host($("#host"),true),miss=new Map();let i=0,right=0;
  const next=()=>{$("#rb").style.width=i/n*100+"%";$("#rn").textContent=`${Math.min(i+1,n)}/${n}`;if(i<n){const it=list[i++];ask(h,it.q,it.row[1],ok=>{ok?right++:miss.set(it.row[0],it.row)},[{l:i<n?"Next question":"See my score",f:next}]);return}
    const old=Save.lesson(course.id,key).quiz;Save.set(course.id,key,{quiz:{last:right,best:Math.max(right,old?old.best:0),of:n}});
    const m=[...miss.values()].slice(0,3);h.set({fig:{k:"score",n:right,of:n},t:right===n?"Every one right":right/n>=.7?"Good work":"Worth another pass",x:m.length?"Look again at: "+m.map(r=>r[1]).join("; ")+".":"Nothing to go back over.",btns:[...(m.length?[{l:"Open "+m[0][0]+": "+m[0][1],f:()=>openLesson(m[0][0]),c:"opt"}]:[]),{l:"New set",f:()=>review(key,name,rows,n)}]})};next()}

/* ---------- A host shows one picture, a line of text and buttons. Every activity runs in one, in either view. ---------- */
/* ---------- Lecture videos: the list is in courses/videos.js, the player in engine/watch.js ---------- */
const vids=k=>((window.VIDEOS||{})[L.course+"-"+L.id]||{})[k]||[];
const VT={w:["Watch the lecture","real teachers"],x:["Helpful examples","worked step by step"]};
function watchList(h,k){const v=vids(k);h.el.innerHTML=`<div class="say vsay"><h2>${VT[k][0]}</h2><small>${Watch.total(v)} total, ${VT[k][1]}</small></div>${Watch.tiles(v,k)}`;$$("[data-w]",h.el).forEach((b,i)=>b.onclick=()=>watch(k,i));if(h.q){const b=$(`[data-i="${lastVid[k]||0}"]`,h.el)||$("[data-w]",h.el);b.focus({preventScroll:true})}}
const lastVid={};
function watch(k,i){const from=mode,n=at;stopScene();mode="watch";Watch.open({el:app,list:vids(k),i,kind:k,cat:course.name+", lesson "+L.id,back:j=>{lastVid[k]=j;from==="full"?full(mem().step,k==="w"?"watch":"helpful"):quick(n)}})}

const layout=b=>{const n=Math.max(0,...b.map(x=>K.plain(x.l).length)),opt=b.some(x=>x.c==="opt");return opt&&n>26?"one":opt&&(n>11||(n>8&&b.length>3))?"pair":b.length>3?"four":""};
/* ---------- Cartoon friends (fun/fun.js). Without 3D the plain picture simply stays. ---------- */
const FUN=window.Fun;
/* a talking cartoon over a picture */
function toon(box,d){if(!FUN||FUN.off||!d)return null;const el=document.createElement("div");el.className="fover";box.append(el);return FUN.story(el,d,{ready:()=>el.classList.add("on"),bad:()=>el.remove(),gone:()=>el.remove()})}
const opener=()=>(window.FUN_LESSONS||{})[L.course+"-"+L.id];
class Host{
  constructor(el,q){this.el=el;this.q=q}
  set(o){const had=this.el.contains(document.activeElement);this.o=o;
    this.el.innerHTML=`<div class="pic"></div><div class="say"><h2>${fmt(o.t)}</h2><p>${fmt(o.x||"")}</p>${o.note?`<small>${fmt(o.note)}</small>`:""}<div class="btns ${layout(o.btns||[])}">${(o.btns||[]).map((b,i)=>`<button class="btn ${b.c||""}" data-i="${i}">${b.l}</button>`).join("")}</div></div>`;
    this.pic=$(".pic",this.el);if(o.draw)o.draw(this.pic);else put(this.pic,o.fig,o.anim&&!(o.toon&&FUN&&!FUN.off)); // a moving picture would paint over the cartoon
    $$("[data-i]",this.el).forEach(b=>b.onclick=()=>o.btns[+b.dataset.i].f());
    if(this.q||had){const i=Math.max(0,(o.btns||[]).findIndex(b=>b.on)),b=$(`[data-i="${i}"]`,this.el)||$("#next");b&&b.focus({preventScroll:true})}
    if(FUN&&!FUN.off&&o.mood!==0){if(o.toon)toon(this.pic,o.toon);else if(o.fig&&o.fig.k==="score")FUN.party(this.el,o.fig.n/o.fig.of);else if(this.q||o.mood)FUN.buddy(this.el,o.mood||"show",{must:!!o.mood})}}
  text(t,x){$("h2",this.el).innerHTML=fmt(t);$("p",this.el).innerHTML=fmt(x)}
}

/* ---------- Activities ---------- */
function variable(h,v){let n=v.ctl.val;const show=on=>h.set({mood:0,fig:v.fig(n),t:v.out(n),x:n>=last?v.up:v.down,btns:[{l:"− Less",f:()=>step(-1),on:on===0},{l:"+ More",f:()=>step(1),on:on!==0}]});let last=n;
  const step=d=>{last=n;n=Math.round(Math.max(v.ctl.min,Math.min(v.ctl.max,n+d*v.ctl.step))*100)/100;if(n===last)last=n+(d<0?1:-1);show(d<0?0:1)};show(1)}
function explore(h){if(L.explore.fig)return stepper(h,L.explore);let i=2;const show=on=>{const d=KEY[i];h.set({t:`{a:${d}°} = {a:${radName(d)}}`,x:`({c:${exact(d,"cos")}}, {s:${exact(d,"sin")}})`,draw:p=>{p.innerHTML=fig({a:d,stops:true,show:["arc","cos","sin"],al:0});p.onclick=e=>{const s=e.target.dataset.stop;if(s!==undefined){i=KEY.indexOf(+s);show(1)}}},btns:[{l:"‹ Stop back",f:()=>{i=(i+15)%16;show(0)},on:on===0},{l:"Next stop ›",f:()=>{i=(i+1)%16;show(1)},on:on!==0}]})};show(1)}
function ask(h,p,label,done,more){ // one multiple-choice question
  const right=p.right??p.check(),opts=p.opts||K.options(right,p.wrong,4);
  h.set({fig:p.fig,t:p.q,note:label,mood:"think",btns:opts.map(o=>({l:o,c:"opt",f:()=>{const ok=o===right;done(ok);h.set({fig:p.whyFig,anim:true,mood:ok?"yes":"no",t:ok?`Yes: ${right}`:`Not quite: it is ${right}`,x:p.why,note:label,btns:more})}}))})}
function quiz(h){let i=0,n=0;const next=()=>{if(i<L.quiz.length){const q=L.quiz[i];i++;ask(h,q,`Question ${i} of ${L.quiz.length}`,ok=>{if(ok)n++;if(i===L.quiz.length){const old=mem().quiz;keep({quiz:{last:n,best:Math.max(n,old?old.best:0),of:L.quiz.length}})}},[{l:i<L.quiz.length?"Next question":"See my score",f:next}])}
  else h.set({fig:{k:"score",n,of:L.quiz.length},t:n===L.quiz.length?"Every one right":n>=3?"Good work":"Worth another pass",x:`You got ${n} of ${L.quiz.length}. Best so far: ${mem().quiz.best}.`,btns:[{l:"Try again",f:()=>{i=n=0;next()}}]})};next()}
function practice(h){let k=0;const st=L.practice.starters,next=()=>{let g,rng=Math.random,label="New problem";if(k<st.length){g=st[k][0];let s=Math.floor(st[k][1]*9973);rng=()=>(s=(s*48271+11)%2147483647)/2147483647;for(let j=0;j<4;j++)rng();label=`Starter ${k+1} of ${st.length}`}else g=Math.floor(rng()*L.practice.gens.length);k++;
  const p=L.practice.gens[g](rng);ask(h,p,label,ok=>{const m=mem().practice;keep({practice:{right:m.right+(ok?1:0),tried:m.tried+1}})},[{l:"New problem",f:next}])};next()}
function cards(h){const ids=L.cards.map((_,i)=>i),state=i=>mem().cards[i]||"new";let q=[],i=0;
  const start=only=>{const o={learn:0,new:1,know:2};q=ids.filter(n=>!only||state(n)==="learn").sort((a,b)=>o[state(a)]-o[state(b)]);i=0;show()};
  const mark=s=>{Save.card(L.course,L.id,q[i],s);i++;show(s==="know")};
  const show=yay=>{if(i>=q.length){const lr=ids.filter(n=>state(n)==="learn").length,kn=ids.filter(n=>state(n)==="know").length;
      return h.set({fig:{k:"score",n:kn,of:ids.length},t:lr?`${lr} still learning`:"You know them all",x:`Know: ${kn}. Still learning: ${lr}.`,btns:[...(lr?[{l:"Replay Still learning",f:()=>start(true)}]:[]),{l:"All cards",f:()=>start(false)}]})}
    const c=L.cards[q[i]],label=`Card ${i+1} of ${q.length}`;h.set({fig:c.fig,t:c.q,note:label,mood:yay===true?"yes":"think",btns:[{l:"Flip",f:()=>h.set({fig:c.back,anim:true,mood:"show",t:c.a,x:"",note:label,btns:[{l:"Still learning",f:()=>mark("learn")},{l:"Know",f:()=>mark("know"),on:1}]})}]})};start(false)}
/* step through a set of pictures */
function stepper(h,E){let i=E.at||0;const show=on=>h.set({fig:E.fig(i),t:E.say(i),x:E.sub?E.sub(i):"",btns:[{l:E.back||"‹ Back one",f:()=>{i=(i+E.n-1)%E.n;show(0)},on:on===0},{l:E.next||"Next one ›",f:()=>{i=(i+1)%E.n;show(1)},on:on!==0}]});show(1)}
/* game: stop a moving value on the target */
function hitGame(h){const G=L.game,R=G.rounds||5;let r=0,pts=0,run=0,calm=K.still;
  const intro=()=>{const g=G.make(Math.random);h.set({fig:G.cover||g.fig(g.start??g.lo),t:G.t,x:G.x+` ${R} rounds, 2 points each.`,note:mem().game?`Best score: ${mem().game} of ${R*2}`:"",btns:[...(K.still?[]:[{l:"Start",f:()=>{calm=false;r=pts=0;round()}}]),{l:K.still?"Start":"No timer",f:()=>{calm=true;r=pts=0;round()}}]})};
  const round=()=>{const g=G.make(Math.random),id=++run,name=g.show||(v=>K.minus(v)+(g.unit||""));let v=g.start??g.lo,dir=1,shown=null;r++;const val=()=>Math.round(Math.round(v/g.step)*g.step*1e6)/1e6;
    const paint=()=>{const n=val();if(n===shown)return;shown=n;put(h.pic,g.fig(n))},move=d=>{v=Math.max(g.lo,Math.min(g.hi,val()+d*g.step*(g.jump||1)));paint()};
    const land=()=>{run++;const n=val(),off=Math.abs(n-g.target),p=off<=g.tol+1e-9?2:off<=g.tol*2.5+1e-9?1:0;pts+=p;const end=r===R;if(end&&pts>mem().game)keep({game:pts});h.set({fig:(g.end||g.fig)(n),mood:p===2?"yes":p?"think":"no",t:p===2?"Right on it":p===1?"Close":"Missed it",x:`Target ${name(g.target)}. You stopped at ${name(n)}.${g.why?" "+g.why:""}`,note:`Round ${r} of ${R}. Points: ${pts}`,btns:[{l:end?"See my score":"Next round",f:end?finish:round}]})};
    h.set({fig:g.fig(val()),mood:0,t:g.say,x:"",note:`Round ${r} of ${R}. Points: ${pts}`,btns:calm?[{l:"− Less",f:()=>move(-1)},{l:"Lock in",f:land},{l:"+ More",f:()=>move(1),on:1}]:[{l:"Stop",c:"stop",f:land}]});
    if(!calm){let t0=0;const go=t=>{if(run!==id||!h.el.isConnected)return;if(t0){v+=dir*(g.hi-g.lo)*Math.min(60,t-t0)/(3600-r*320);if(v>=g.hi){v=g.hi;dir=-1}if(v<=g.lo){v=g.lo;dir=1}}t0=t;paint();requestAnimationFrame(go)};requestAnimationFrame(go)}};
  const finish=()=>h.set({fig:{k:"score",n:pts,of:R*2},t:pts>=R*1.6?"Sharp eye":pts>=R?"Getting there":"Worth another go",x:`${pts} of ${R*2} points. Best: ${mem().game}.`,btns:[{l:"Play again",f:intro}]});intro()}
/* game: build something one right move at a time. A point for each move you get first try. */
function buildGame(h){const G=L.game,N=Math.min(G.n||3,G.rounds.length);let list,ri,si,pts,of,first,view;
  const intro=()=>h.set({fig:G.cover||G.rounds[0].fig,t:G.t,x:G.x,note:mem().game?`Best score: ${mem().game}%`:"",btns:[{l:"Start",f:()=>{list=K.shuffle(G.rounds).slice(0,N);ri=si=pts=0;of=list.reduce((a,b)=>a+b.steps.length,0);first=true;view=list[0].fig;turn()}}]});
  const turn=()=>{const g=list[ri],[q,right,wrong,f,why]=g.steps[si],opts=K.options(right,wrong,4);h.set({fig:view,t:q,x:"",note:`${g.t}. Move ${si+1} of ${g.steps.length}. Points: ${pts}`,btns:opts.map(o=>({l:o,c:"opt",f:()=>{if(o===right){if(first)pts++;view=f;si++;first=true;const over=si===g.steps.length;h.set({fig:f,anim:true,mood:"yes",t:over?"Built it":"That works",x:why||"",note:`${g.t}. Points: ${pts}`,btns:[{l:over?(ri+1<list.length?"Next one":"See my score"):"Next move",f:()=>{if(over){ri++;si=0;if(ri>=list.length)return finish();view=list[ri].fig}turn()}}]})}else{first=false;h.set({fig:view,mood:"no",t:"Not that one",x:g.hint||"It does not lead to the goal. Try another move.",note:`${g.t}. Points: ${pts}`,btns:[{l:"Try again",f:turn}]})}}}))})};
  const finish=()=>{const pc=Math.round(pts/of*100);if(pc>mem().game)keep({game:pc});h.set({fig:{k:"score",n:pts,of},t:pc===100?"Perfect build":pc>=60?"Solid work":"Worth another go",x:`${pts} of ${of} moves right the first time.`,btns:[{l:"Play again",f:intro}]})};intro()}
/* lab: change the numbers with buttons until the picture meets the goal */
function labGen(h){const B=L.lab;let p,g;const fresh=()=>{p={};B.ctl.forEach(c=>p[c[0]]=c[6]);g=B.goal(Math.random,p);show(B.start||"Change the numbers, then check.")};
  const show=(msg,on=0)=>{const bs=B.ctl.flatMap(([k,l,m,lo,hi,st])=>[-1,1].map(d=>({l:d<0?l:m,f:()=>{const i=bs.findIndex(b=>b.k===k+d);p[k]=Math.round(Math.max(lo,Math.min(hi,p[k]+d*st))*1e4)/1e4;show(B.tip?B.tip(k,d,p,g):"Watch what changes.",i)},k:k+d}))).concat([{l:"Check",c:"stop",f:()=>{const r=B.ok(p,g);show(r===true?"**You matched it.** Try a new goal.":r,B.ctl.length*2)}},{l:"New goal",f:fresh}]);
    h.set({fig:B.fig(p,g),mood:/matched/.test(msg)?"yes":0,t:B.say(p,g),x:msg,note:B.note?B.note(p,g):"",btns:bs.map((b,i)=>({...b,on:i===on}))})};fresh()}
function game(h){if(L.game.make)return hitGame(h);if(L.game.rounds)return buildGame(h);const ROUNDS=5;let r=0,pts=0,run=0,calm=K.still;
  const intro=()=>h.set({fig:{a:60,stops:true,show:["arc"],al:"?"},t:L.game.t,x:L.game.x+` ${ROUNDS} rounds, 2 points each.`,note:mem().game?`Best score: ${mem().game} of ${ROUNDS*2}`:"",btns:[...(K.still?[]:[{l:"Start",f:()=>{calm=false;r=pts=0;round()}}]),{l:K.still?"Start":"No timer",f:()=>{calm=true;r=pts=0;round()}}]});
  const round=()=>{const g=L.game.targets(Math.random);let a=Math.floor(Math.random()*24)*15;if(a===g.deg)a=(a+90)%360;const id=++run;r++;
    const land=()=>{run++;let off=Math.abs(a-g.deg)%360;off=Math.min(off,360-off);const p=off<=10?2:off<=20?1:0;pts+=p;const end=r===ROUNDS;if(end&&pts>mem().game)keep({game:pts});
      h.set({fig:{a:g.deg,g:a,gt:off<=3?"":"you",show:off<=3?["cos","sin","arc"]:["cos","sin","ghost"],al:0},mood:p===2?"yes":p?"think":"no",t:p===2?"Right on it":p===1?"Close":"Missed it",x:`Target {a:${g.deg}°}. You stopped at ${Math.round(a)%360}°.`,note:`Round ${r} of ${ROUNDS}. Points: ${pts}`,btns:[{l:end?"See my score":"Next round",f:end?finish:round}]})};
    const paint=()=>{const m=$("#arm",h.el);m&&m.setAttribute("transform",`rotate(${-a})`)};
    h.set({mood:0,draw:p=>{p.innerHTML=fig({a:0,show:["norad"],stops:true}).replace("</svg>",`<g id="arm"><line x2="100" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="100" r="11" fill="#fff" stroke="#000" stroke-width="2"/></g></svg>`)},t:`Stop at ${g.say}`,x:"",note:`Round ${r} of ${ROUNDS}. Points: ${pts}`,
      btns:calm?[{l:"− 15°",f:()=>{a=(a+345)%360;paint()}},{l:"Lock in",f:land},{l:"+ 15°",f:()=>{a=(a+15)%360;paint()},on:1}]:[{l:"Stop",c:"stop",f:land}]});paint();
    if(!calm){let t0=0;const spin=t=>{if(run!==id||!h.el.isConnected||!$("#arm",h.el))return;if(t0)a=(a+Math.min(60,t-t0)*(.062+r*.012))%360;t0=t;paint();requestAnimationFrame(spin)};requestAnimationFrame(spin)}};
  const finish=()=>h.set({fig:{k:"score",n:pts,of:ROUNDS*2},t:pts>=8?"Sharp eye":pts>=5?"Getting there":"Keep spinning",x:`${pts} of ${ROUNDS*2} points. Best: ${mem().game}.`,btns:[{l:"Play again",f:intro}]});intro()}
function lab(h){if(L.lab.ctl)return labGen(h); // wheel console: buttons only, so it works with select alone
  let r=50,c=60,a=30,goal=0;const newGoal=()=>{goal=20+10*Math.floor(Math.random()*13);show("Set the wheel, then check.")},H=()=>L.lab.height(r,c,a);
  const show=(msg,on=0)=>{const y=H();h.set({mood:/Parked/.test(msg)?"yes":0,fig:{k:"wheel",a,r,h:c,goal,up:"",max:165},t:`{a:${a}°} · height ${Math.round(y)} ft`,x:msg,note:`${c} + ${r} × {s:sin ${a}°} = ${c} + ${r} × {s:${K.minus(Math.sin(K.rad(a)).toFixed(2))}} = ${Math.round(y)}`,
    btns:[{l:"θ −15°",f:()=>{a=(a+345)%360;show("Watch your height change.",0)}},{l:"θ +15°",f:()=>{a=(a+15)%360;show("Watch your height change.",1)}},{l:"Smaller",f:()=>{r=Math.max(20,r-10);show("A smaller wheel moves you less.",2)}},{l:"Bigger",f:()=>{r=Math.min(70,r+10,c-0);show("A bigger wheel moves you more.",3)}},{l:"Lower",f:()=>{c=Math.max(r,c-10);show("Everything drops together.",4)}},{l:"Raise",f:()=>{c=Math.min(90,c+10);show("Everything rises together.",5)}},{l:"Check",c:"stop",f:check},{l:"New goal",f:newGoal}].map((b,i)=>({...b,on:i===on}))})};
  const check=()=>{const d=Math.round(H()-goal);show(Math.abs(d)<=3?"**Parked it.** Your height matches the goal.":d>0?`Too high by ${d} ft. Turn toward the bottom, or lower the wheel.`:`Too low by ${-d} ft. Turn toward the top, or raise the wheel.`,6)};newGoal()}

/* ---------- Quick view ---------- */
function screens(){
  const o=[],sec=(name,deep,list)=>list.forEach((x,i)=>o.push({name,deep,first:!i,...x}));
  sec("Start","s0",[{fig:L.hook.fig||{k:"wheel",a:130,up:"?"},t:L.hook.t,x:L.hook.q,open:1}]);
  if(vids("w").length)sec("Watch","watch",[{run:h=>watchList(h,"w"),vid:"w"}]);
  sec("Variables","vars",L.variables.flatMap(v=>[{fig:v.fig(v.ctl.val),t:`<span class="${v.cls}">${v.sym}</span>: ${v.name}`,x:`Say “${v.say}”. ${v.mean}`},{run:h=>variable(h,v)}]));
  sec("Terms","terms",L.terms.map(t=>({fig:t.fig,t:t.t,x:t.plain})));
  sec("The idea","s1",L.steps.map((s,i)=>({deep:"s"+(i+1),step:s,t:s.t,x:s.quick})));
  if(L.explore)sec(L.explore.nav||"Whole circle","explore",[{run:explore}]);
  sec("Examples","examples",L.examples.flatMap(e=>e.lines.map((l,i)=>({fig:l.fig,t:`${i+1}. ${l.b}`,x:l.t,tag:e.t}))));
  if(vids("x").length)sec("Helpful examples","helpful",[{run:h=>watchList(h,"x"),vid:"x"}]);
  sec("Watch out","mistakes",L.mistakes.flatMap(m=>[{fig:m.badFig,t:m.t,x:m.bad,tag:"Common mistake"},{fig:m.goodFig,t:"Do this instead",x:m.good,tag:m.t}]));
  if(L.lab)sec(L.lab.nav||"Wheel lab","lab",[{run:lab,act:1}]);
  sec("Practice","practice",[{run:practice,act:1}]);
  sec("Game","game",[{run:game,act:1}]);
  sec("Quiz","quiz",[{run:quiz,act:1}]);
  sec("Flashcards","cards",[{run:cards,act:1}]);
  sec("Finish","cards",[{fig:{k:"wave"},t:"That is the unit circle",x:"One spinning point makes {s:sine} and {c:cosine}.",...(L.end||{}),end:1}]);
  return o}
function quick(n){
  stopScene();mode="quick";sheet="";Save.view="quick";at=Math.max(0,Math.min(S.length-1,n||0));const s=S[at];keep({screen:at,...(s.end?{done:true}:{})});document.title=L.title;
  app.className="quick";
  app.innerHTML=`<div class="qtop"><button class="btn" id="parts" aria-label="Lesson parts">☰ ${s.name}</button><div class="qbar"><i style="width:${(at+1)/S.length*100}%"></i></div><span>${at+1}/${S.length}</span></div><div class="host" id="host"></div>
   <div class="qnav"><button class="btn" id="back" ${at?"":"disabled"}>Back</button><button class="btn" id="deep">Go deeper</button><button class="btn" id="next">${s.end?"Lessons":s.act?"Skip":"Next"}</button></div>`;
  $("#parts").onclick=parts;$("#back").onclick=()=>quick(at-1);$("#deep").onclick=()=>{const k=s.deep;k[0]==="s"&&+k.slice(1)>=0?full(+k.slice(1)):full(mem().step,k)};$("#next").onclick=()=>s.end?home():quick(at+1);
  const h=new Host($("#host"),true);
  if(s.run)s.run(h);
  else if(s.step)h.set({t:s.t,x:s.x,draw:p=>{p.innerHTML="<canvas></canvas>";try{scene=new Scene($("canvas",p),{def:L.scene,p:L.scene?s.step.p:{a:s.step.a},anim:s.step.anim,focus:s.step.f,big:1.35});scene.view(s.step.qcam||s.step.cam,true)}catch(e){put(p,L.scene?s.step.d[0][2]:{a:s.step.a,show:["cos","sin","arc"]})}}});
  else h.set({fig:s.fig,anim:true,t:s.t,x:s.x,note:s.tag,toon:s.open?opener():s.end?{s:"party",say:["You <b>finished</b>! Party time!","High five! You are <b>so smart</b>!","Look at us dance! Again?"]}:null})}
function parts(){stopScene();mode="parts";app.className="home";const f=S.filter(s=>s.first);
  app.innerHTML=`<div class="top"><button class="btn" id="bk">‹ Lessons</button><h1>${L.title}</h1></div><div class="partgrid">${f.map(s=>`<button class="btn" data-n="${S.indexOf(s)}">${s.name}</button>`).join("")}</div>`;
  $("#bk").onclick=home;$$("[data-n]").forEach(b=>b.onclick=()=>quick(+b.dataset.n));const cur=f.filter(s=>S.indexOf(s)<=at).pop();$(`[data-n="${S.indexOf(cur)}"]`).focus()}

/* ---------- Full lecture ---------- */
const pics=o=>fig({...o,f:o.f||26,vb:o.k?undefined:(o.show||[]).includes("tan")?"-135 -134 335 268":"-150 -134 300 268",...(o.show&&o.show.includes("arc")&&!o.al?{al:"θ"}:{})});
function full(n,jump){
  stopScene();mode="full";Save.view="full";document.title=L.title;const ST=[{hook:1,...L.hook},...L.steps];let cur=0;
  const D=L.scene||CIRCLE,VW=D.views||[["Front",{y:0,p:0}],["Side",{y:60,p:14}],["Above",{y:0,p:80}]],NAV=[["idea","Idea"],...(vids("w").length?[["watch","Watch"]]:[]),["vars","Variables"],["terms","Terms"],...(L.explore?[["explore",L.explore.nav||"Whole circle"]]:[]),["examples","Examples"],...(vids("x").length?[["helpful","Helpful examples"]]:[]),["mistakes","Watch out"],...(L.lab?[["lab",L.lab.nav||"Wheel lab"]]:[]),["practice","Practice"],["game","Game"],["quiz","Quiz"],["cards","Flashcards"]];
  app.className="full";
  app.innerHTML=`<div class="head"><button class="btn" id="home">‹ ${course.name}</button><h1><small>Unit ${L.unit}, Lesson ${L.id}</small>${L.title}</h1><div class="sp"><button class="btn" id="toQ">Quick view</button><button class="btn" aria-pressed="true">Full lecture</button></div></div>
  <nav class="jump" aria-label="Lesson parts">${NAV.map(([k,t])=>`<button class="btn" data-j="${k}">${t}</button>`).join("")}</nav>
  <div class="cols" id="idea"><div class="stage glass rs"><div class="tools"><button class="btn" data-m="3" aria-pressed="true">3D</button><button class="btn" data-m="2" aria-pressed="false">2D</button><span class="gap"></span>${VW.map((v,i)=>`<button class="btn" data-v="${i}">${v[0]}</button>`).join("")}<button class="btn" data-z="1.15" aria-label="Zoom in">+</button><button class="btn" data-z=".87" aria-label="Zoom out">−</button><button class="btn" data-v="reset">Reset</button></div>
   <div class="view"><canvas aria-label="3D model. Drag to turn it. Click a label to jump to its step."></canvas><div class="over" hidden></div></div>
   <div class="ctl">${D.ctl.slice(0,D.shown).map(c=>`<label for="ct-${c.k}" class="${c.c||"a"}">${c.label}</label><input id="ct-${c.k}" data-ctl="${c.k}" type="range" min="${c.min}" max="${c.max}" step="${c.step}" style="accent-color:${K.C(c.c||"a")}">`).join("")}</div>
   <div class="read"></div></div>
   <div class="panel glass" id="panel" aria-live="polite"></div></div>
  ${vids("w").length?`<section id="watch"><h3>Watch the lecture</h3><p>${Watch.total(vids("w"))} total. Opens right here and saves your spot.</p>${Watch.tiles(vids("w"),"w")}</section>`:""}
  <section id="vars"><h3>Variables you can move</h3><p>Drag each slider and watch what changes.</p><div class="strip">${L.variables.map((v,i)=>`<figure class="glass"><div class="vp"></div><figcaption class="rs"><b><span class="${v.cls}">${v.sym}</span>: ${v.name}</b><em>Say “${v.say}”</em>${fmt(v.mean)}<span class="ud"><b>Up:</b> ${v.up}<br><b>Down:</b> ${v.down}</span></figcaption><label>${v.ctl.label}<input type="range" data-var="${i}" min="${v.ctl.min}" max="${v.ctl.max}" step="${v.ctl.step}" value="${v.ctl.val}"></label><output></output></figure>`).join("")}</div></section>
  <section id="terms"><h3>Terms in pictures</h3><p>Plain words first, then the proper math wording.</p><div class="strip">${L.terms.map(t=>`<figure class="glass rs">${pics(t.fig)}<figcaption><b>${t.t}</b>${fmt(t.plain)}<span class="ud">${fmt(t.math)}</span></figcaption></figure>`).join("")}</div></section>
  ${L.explore?`<section id="explore"><h3>${L.explore.t}</h3><p>${L.explore.x}${L.explore.fig?"":" You can click a dot too."}</p><div class="act glass"></div></section>`:""}
  <section id="examples"><h3>Worked examples</h3><p>Each line of the work is a picture.</p>${L.examples.map((e,i)=>`<div class="ex"><div class="exh"><h4>Example ${i+1}: ${e.t}</h4><button class="btn" data-ex="${i}">Play line by line</button></div><div class="strip">${e.lines.map((l,j)=>`<figure class="glass rs"><div class="ep">${pics(l.fig)}</div><figcaption><b>${j+1}. ${l.b}</b>${fmt(l.t)}</figcaption></figure>`).join("")}</div></div>`).join("")}</section>
  ${vids("x").length?`<section id="helpful"><h3>Helpful examples</h3><p>Short videos, worked step by step.</p>${Watch.tiles(vids("x"),"x")}</section>`:""}
  <section id="mistakes"><h3>Watch out</h3>${L.mistakes.map(m=>`<div class="ex"><h4>${m.t}</h4><p>${fmt(m.why)}</p><div class="strip two"><figure class="glass rs badf">${pics({...m.badFig,f:20})}<figcaption><b>Mistake</b>${fmt(m.bad)}</figcaption></figure><figure class="glass rs okf">${pics({...m.goodFig,f:20})}<figcaption><b>Do this</b>${fmt(m.good)}</figcaption></figure></div></div>`).join("")}</section>
  ${L.lab?`<section id="lab"><h3>${L.lab.t}</h3><p>${L.lab.x}</p><div class="act glass"></div></section>`:""}
  <section id="practice"><h3>Practice</h3><p>Three starters, then as many new ones as you like.</p><div class="act glass"></div></section>
  <section id="game"><h3>Game</h3><div class="act glass"></div></section>
  <section id="quiz"><h3>Quiz</h3><div class="act glass"></div></section>
  <section id="cards"><h3>Flashcards</h3><div class="act glass"></div></section>
  <div class="endnav"><button class="btn" id="endBack">‹ Back to lessons</button><button class="btn" id="endTop">↑ Back to top</button></div>`;
  /* the 3D scene */
  const cv=$("canvas"),over=$(".over"),cs=$$("[data-ctl]"),rd=$(".read");scene=new Scene(cv,{def:L.scene,p:args.has("a")?{a:+args.get("a")}:{}});scene.big=1.05;
  const read=()=>{cs.forEach(x=>{if(document.activeElement!==x||scene.spin)x.value=scene.p[x.dataset.ctl]});const r=D.read(scene.p,scene.spin,scene.focus);rd.style.gridTemplateColumns=`repeat(${r.length},1fr)`;rd.innerHTML=r.map(([l,v,c])=>`<div><span>${l}</span><b class="${c||""}">${v}</b></div>`).join("")};
  scene.onturn=read;
  const playing=()=>{const b=$("[data-play]");if(b)b.textContent=scene.spin?"Pause":"Play";read()};
  const step=(k,now)=>{cur=Math.max(0,Math.min(ST.length-1,k));const s=ST[cur];keep({step:cur});over.hidden=!s.hook;if(s.hook){put(over,L.hook.fig||{k:"wheel",a:130,up:"?"},!FUN||FUN.off);toon(over,opener())}else{scene.focus=s.f;scene.anim=s.anim;scene.dir=1;if(s.p){D.ctl.forEach(c=>scene.p[c.k]=c.val);Object.assign(scene.p,s.p)}scene.view(small()&&s.qcam||s.cam,now)}
    const focusIn=$("#panel").contains(document.activeElement)&&document.activeElement.dataset;const was=focusIn?(focusIn.nx||(focusIn.s!==undefined?"dot":"")):"";
    $("#panel").innerHTML=`<div class="rs"><div class="n">${s.hook?"Start with a question":`Step ${cur} of ${L.steps.length}`}</div><h2>${s.t}</h2><p>${fmt(s.lead)}</p></div><ul class="rs">${s.li.map(x=>`<li>${fmt(x)}</li>`).join("")}</ul><div class="keyi rs">${fmt(s.key)}</div>${s.hook?"":`<div class="control rs"><b>Control:</b> ${fmt(s.ctl)}</div><div class="defs">${s.d.map(([b,t,p])=>`<div class="def rs">${pics(p)}<div><b>${b}</b><span>${fmt(t)}</span></div></div>`).join("")}</div>`}<div class="nav"><button class="btn" data-nx="back" data-s="${cur-1}" ${cur?"":"disabled"}>Back</button>${s.hook?"":`<button class="btn" data-play>${scene.spin?"Pause":"Play"}</button>`}<button class="btn" data-nx="next" data-s="${cur+1}" ${cur<ST.length-1?"":"disabled"}>Next</button></div><div class="dots">${ST.map((x,i)=>`<button data-s="${i}" aria-label="${i?"Step "+i:"Start"}: ${x.t}" ${i===cur?'aria-current="step"':""}>${i||"?"}</button>`).join("")}</div><div class="pbar"><i style="width:${cur/L.steps.length*100}%"></i></div>`;
    dpad();if(was){const b=was==="dot"?$('.dots [aria-current]'):$(`[data-nx="${was}"]:not(:disabled)`)||$('.dots [aria-current]');b.focus({preventScroll:true})}};
  scene.step=step;scene.cur=()=>cur;
  $("#idea").onclick=e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset,z=(scene.goal||scene.cam).z;
    if(d.s)step(+d.s);else if("play" in d){scene.spin=!scene.spin;playing()}
    else if(d.m){scene.flat=d.m==="2";$$("[data-m]").forEach(x=>x.setAttribute("aria-pressed",x===b));if(!cur)step(1)}
    else if(d.z)scene.view({z:Math.max(.5,Math.min(2.6,z*d.z))});
    else if(d.v){if(!cur)step(1);const v=VW[d.v];if(v&&v[2]&&!["wave","coswave"].includes(scene.focus))step(1+L.steps.findIndex(s=>s.f===v[2]));scene.view(v?v[1]:small()&&ST[cur].qcam||ST[cur].cam)}};
  cs.forEach(x=>x.oninput=()=>{if(!cur)step(1);scene.spin=false;scene.p[x.dataset.ctl]=+x.value;playing()});
  let dr=null;cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch(x){}dr={x:e.clientX,y:e.clientY,m:0,c:{...scene.cam}};scene.goal=null};
  cv.onpointermove=e=>{if(!dr)return;const dx=e.clientX-dr.x,dy=e.clientY-dr.y;dr.m=Math.max(dr.m,Math.hypot(dx,dy));if(dr.m>4&&!scene.flat){scene.cam.y=dr.c.y-dx*.4;scene.cam.p=Math.max(-89,Math.min(89,dr.c.p+dy*.4))}};
  cv.onpointercancel=()=>dr=null;
  cv.onpointerup=e=>{if(dr&&dr.m<=4){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*scene.u,y=(e.clientY-r.top)*scene.u,h=scene.hits.find(h=>x>=h[0]-6&&x<=h[0]+h[2]+6&&y>=h[1]-6&&y<=h[1]+h[3]+6);if(h){const k=typeof h[4]==="number"?SCENE_PARTS[h[4]]:h[4],i=L.steps.findIndex(s=>s.f===k);if(i>=0)step(1+i)}}dr=null};
  cv.addEventListener("wheel",e=>{if(!e.ctrlKey)return;e.preventDefault();scene.view({z:Math.max(.5,Math.min(2.6,(scene.goal||scene.cam).z*(e.deltaY<0?1.1:.91)))})},{passive:false});
  /* sliders */
  $$("[data-var]").forEach(inp=>{const v=L.variables[+inp.dataset.var],f=inp.closest("figure"),go=()=>{$(".vp",f).innerHTML=pics(v.fig(+inp.value));$("output",f).innerHTML=fmt(v.out(+inp.value))};inp.oninput=go;go()});
  /* examples */
  $$("[data-ex]").forEach(b=>b.onclick=()=>{const e=L.examples[+b.dataset.ex],figs=$$("figure",b.closest(".ex"));if(b._t)clearInterval(b._t);figs.forEach(f=>f.classList.add("wait"));let i=0;const one=()=>{if(i>=figs.length||!b.isConnected){clearInterval(b._t);b._t=0;return}figs[i].classList.remove("wait");const l=e.lines[i].fig;put($(".ep",figs[i]),{...l,f:26,vb:l.k?undefined:"-150 -134 300 268"},true);i++};one();b._t=setInterval(one,2300)});
  $$("#watch [data-w]").forEach((b,i)=>b.onclick=()=>watch("w",i));$$("#helpful [data-w]").forEach((b,i)=>b.onclick=()=>watch("x",i));
  const act=(id,f)=>f(new Host($(`#${id} .act`),false));if(L.explore)act("explore",explore);if(L.lab)act("lab",lab);act("practice",practice);act("game",game);act("quiz",quiz);act("cards",cards);
  const to=k=>{const t=$("#"+k);t.scrollIntoView({behavior:K.still?"auto":"smooth",block:"start"});if(small()){const f=$(".vt",t)||$("button:not(:disabled),input,.rs",t);f&&f.focus({preventScroll:true})}};
  $$("[data-j]").forEach(b=>b.onclick=()=>to(b.dataset.j));
  $("#home").onclick=$("#endBack").onclick=home;$("#endTop").onclick=()=>{$("#home").focus({preventScroll:true});scrollTo({top:0,behavior:"instant"})};$("#toQ").onclick=()=>{const deep=cur?"s"+cur:"s0";quick(S.findIndex(s=>s.deep===deep))};
  step(n||0,true);if(args.get("m")==="2")$('[data-m="2"]').click();read();dpad();scrollTo(0,0);
  if(jump)setTimeout(()=>{$("#"+jump).scrollIntoView({block:"start"});if(small()){const f=$("#"+jump+" .vt[data-i=\""+(lastVid[jump==="watch"?"w":"x"]||0)+"\"],#"+jump+" .rs,#"+jump+" .btn");f&&f.focus({preventScroll:true})}},30);else if(small())$('[data-nx="next"]').focus({preventScroll:true})}
/* On the small screen the reading blocks can take the highlight, so arrows alone can read the whole page. */
const dpad=()=>$$(".rs").forEach(e=>small()?e.tabIndex=0:e.removeAttribute("tabindex"));
addEventListener("resize",dpad);

/* ---------- Keys, same as the hub: arrows move the highlight, Enter selects, Escape or Backspace goes back ---------- */
/* When the hub hands focus to this frame, the browser drops the highlight. Put it back. */
let lastEl=null;addEventListener("focusin",e=>{if(e.target!==document.body)lastEl=e.target});
const restore=()=>{if(document.activeElement&&document.activeElement!==document.body)return false;const t=lastEl&&lastEl.isConnected&&!lastEl.disabled?lastEl:mode==="home"?$("[data-l]:not(:disabled)"):mode==="quick"?$("#next"):null;if(t)t.focus({preventScroll:true});return !!t};
addEventListener("focus",()=>setTimeout(restore,0));if(framed)[450,900,1600].forEach(t=>setTimeout(restore,t));
addEventListener("keydown",e=>{if(mode==="exam"&&EXAM.keys(e)){e.preventDefault();return}
  if((e.key==="Enter"||e.key===" ")&&small()&&restore()){e.preventDefault();document.activeElement.click();return}
  const el=document.activeElement,range=el&&el.type==="range",dir={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
  if(e.key==="Escape"||e.key==="Backspace"){e.preventDefault();({quick:parts,parts:home,review:home,exam:()=>EXAM.back(),home:()=>$("#out").click(),full:()=>small()?quick(mem().screen):home()})[mode]?.();return}
  /* a slider lets go at its end, or on select, so left and right swipes never get stuck on it */
  const pick=range&&small()&&e.key==="Enter",lr=/Left|Right/.test(e.key),stuck=range&&lr&&(dir>0?+el.value+(+el.step||1)>+el.max+1e-9:+el.value-(+el.step||1)<+el.min-1e-9);
  if(!dir&&!pick)return;if(range&&lr&&!(small()&&stuck))return;
  if(mode==="full"&&!small()){if(/Left|Right/.test(e.key)&&!(el&&el.closest(".act"))){e.preventDefault();scene.step(scene.cur()+dir)}return}
  e.preventDefault();const it=$$("button,input,.rs",app).filter(x=>!x.disabled&&x.offsetParent!==null),i=it.indexOf(el),t=it[Math.max(0,Math.min(it.length-1,i<0?0:i+(dir||1)))];if(!t)return;t.focus({preventScroll:true});
  if(mode!=="quick"&&mode!=="review"&&!(mode==="exam"&&/^quick/.test(app.className)))t.scrollIntoView({block:t.offsetHeight>innerHeight*.8?"start":"center"})});

window.MathApp={get lesson(){return L},get screens(){return S},get scene(){return scene},quick:n=>quick(n),full,home,parts,
  /* practice tools of a course live in their own file and borrow these */
  async tool(src,k){if(!window.EXAM){try{await script(src)}catch(e){return fail()}}return EXAM.open(k,{app,Host,home,dpad,script,openLesson,$,$$,setMode:m=>{stopScene();mode=m}})}};
(async()=>{try{await openCourse(args.get("course")||(window.BUNDLE&&BUNDLE.id)||"trig")}catch(e){return fail()}
  const l=args.get("l");if(!l)return home();await openLesson(l,args.get("view"));if(args.has("s"))args.get("view")==="full"?full(+args.get("s"),args.get("j")):quick(+args.get("s"))})();
})();

/* CLEP Precalculus: lessons, plus the practice tools in exam.js and bank.js.
   Colors: blue = output and graph, amber = input, green = answer or key point, violet = the number you change, red = mistake. */
MathKit.cl=(()=>{
  const K=MathKit,{pick,int,eqn:_}=K,M=K.minus,SP={"0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹","-":"⁻","−":"⁻","+":"⁺","x":"ˣ"," ":""},SB="₀₁₂₃₄₅₆₇₈₉";
  const up=s=>[...String(s)].map(c=>SP[c]??c).join(""),sub=n=>[...String(n)].map(c=>SB[+c]).join("");
  /* small writing helpers: 1x is x, x minus a negative is x plus */
  const co=a=>a===1?"":a===-1?"−":Number.isInteger(a)?M(a):(a<0?"−":"")+`(${K.frac(...rat(Math.abs(a)))})`,rat=x=>{for(let d=1;d<200;d++)if(Math.abs(x*d-Math.round(x*d))<1e-9)return [Math.round(x*d),d];return [x,1]},fr=x=>{const [n,d]=rat(x);return d===1&&!Number.isInteger(n)?K.r(n):K.frac(n,d)};
  const sh=h=>h?`x ${K.sg(-h)}`:"x",tl=k=>k?" "+K.sg(k):"",P=(x,y)=>`(${fr(x)}, ${fr(y)})`;
  /* a polynomial from its coefficients, highest power first */
  const poly=cs=>{const n=cs.length-1;let s="";cs.forEach((c,i)=>{if(!c)return;const e=n-i,m=Math.abs(c);s+=(s?(c<0?" − ":" + "):c<0?"−":"")+(m===1&&e?"":fr(m))+(e?"x"+(e>1?up(e):""):"")});return s||"0"};
  const show={
    quad:(a,h,k)=>(h?`${co(a)}(${sh(h)})²`:`${co(a)}x²`)+tl(k), abs:(a,h,k)=>`${co(a)}|${sh(h)}|`+tl(k), root:(a,h,k)=>(h?`${co(a)}√(${sh(h)})`:`${co(a)}√x`)+tl(k),
    rat:(a,h,k)=>`${fr(a)}/${h?`(${sh(h)})`:"x"}`+tl(k), exp:(a,b,k)=>`${a===1?"":a===-1?"−":M(a)+" · "}${b>=1?b:`(${fr(b)})`}ˣ`+tl(k), log:(b,h,k)=>`log${sub(b)} ${h?`(${sh(h)})`:"x"}`+tl(k), lin:(m,b)=>m?`${co(m)}x`+tl(b):fr(b)
  };
  /* A whole lesson about one family of graphs. o.par are the numbers you can change, o.fn(p) is the rule, o.show(p) writes it. */
  function family(o){
    const W=o.w||[-6,6,-6,6],tk=o.tk||{xt:[-4,-2,2,4],yt:[-4,-2,2,4]},base={};o.par.forEach(q=>base[q.k]=q.id);const def={};o.par.forEach(q=>def[q.k]=q.val);
    const g=(p,x={})=>{p={...def,...p};return {k:"plot",w:W,...tk,fx:[...(x.old===0?[]:[{f:o.fn(base),c:"g",w:3,d:1}]),{f:o.fn(p),c:x.c||"s",n:300}],...(o.extra?o.extra(p):{}),...x,...(x.more?{fx:[...(x.old===0?[]:[{f:o.fn(base),c:"g",w:3,d:1}]),{f:o.fn(p),c:x.c||"s",n:300},...x.more]}:{})}};
    o.g=g;const L=o.build(g),vals=(p,xs)=>xs.map(x=>o.fn(p)(x)),same=(p,q)=>vals(p,o.xs).every((v,i)=>{const u=o.fn(q)(o.xs[i]);return (!isFinite(v)&&!isFinite(u))||Math.abs(v-u)<1e-9});
    const map=(p,rng)=>{const m=new Map([[o.show(p),p]]);for(const q of K.shuffle(o.near(p,rng),rng)){const t=o.show(q);if(!m.has(t)&&!same(p,q))m.set(t,q)}return m};
    const make=(table,rng)=>{const p=o.rand(rng),m=map(p,rng),f=o.fn(p),xs=(o.tx?o.tx(p):[-1,0,1,2]).filter(x=>isFinite(f(x))),bare={k:"plot",w:W,xt:tk.xt,yt:tk.yt,fx:[{f,c:"s",n:300}],pts:o.dots?o.dots(p):[]},tab={k:"grid",ms:[{tb:1,m:[["x","y"],...xs.map(x=>[fr(x),fr(f(x))])],f:24}],f:26},dot=xs.filter(x=>Math.abs(f(x))<=Math.max(...W.map(Math.abs)));
      return {q:table?"Which rule fits the table?":"Which rule makes this graph?",right:o.show(p),wrong:[...m.keys()].slice(1).filter(k=>!table||!xs.every(x=>Math.abs(o.fn(m.get(k))(x)-f(x))<1e-9)).slice(0,4),fig:table?tab:bare,why:o.why(p),whyFig:{...g(p),pts:table?dot.filter(x=>x>=W[0]&&x<=W[1]&&f(x)>=W[2]&&f(x)<=W[3]).map(x=>[x,f(x),"","a"]):o.dots?o.dots(p):[]},test:t=>{const q=m.get(t);return !!q&&(table?xs.every(x=>Math.abs(o.fn(q)(x)-f(x))<1e-9):o.xs.every(x=>{const a=f(x),b=o.fn(q)(x);return (!isFinite(a)&&!isFinite(b))||Math.abs(a-b)<1e-9}))}}};
    const first=o.par[0],sl=o.par.find(q=>q.k===(o.slide||"h"))||first;
    return {course:"clep",unit:3,scene:K.gScene({ctl:o.par.map(q=>({k:q.k,label:q.name,min:q.min,max:q.max,step:q.step,val:q.val,c:q.cls||"t"})),anim:{k:sl.k,lo:sl.min,hi:sl.max,s:(sl.max-sl.min)/4},
        read:(p,s,f)=>{const q={};o.par.forEach(z=>q[z.k]=Math.round(p[z.k]/z.step)*z.step);return [["Rule","y = "+((o.rule&&o.rule(q,f))||o.show(o.snap?o.snap(q):q)),"s"],...(o.read?o.read(p,f):[])]},
        draw(p,f){const e=o.scene?o.scene(p,f):{};return {w:W,xt:tk.xt,yt:tk.yt,xl:"x",yl:"y",...e,fx:e.only||[...(f==="plain"?[]:[[o.fn(base),"g",{thin:1,w:2.5}]]),[o.fn(p),"s",{n:260}],...(e.fx||[])]}}}),
      variables:o.par.map(q=>({sym:q.sym||q.k,cls:q.cls||"t",say:q.say,name:q.name,mean:q.mean,up:q.up,down:q.down,ctl:[q.sym||q.k,q.vmin??q.min,q.vmax??q.max,q.vstep??q.step,q.vval??q.val],fig:v=>g({...(q.with||{}),[q.k]:v}),out:v=>`y = {s:${o.show({...def,...(q.with||{}),[q.k]:v})}}`})),
      lab:{nav:"Match lab",t:"Match the graph",x:"Change the numbers until your blue graph lies on the white one.",ctl:o.par.map(q=>[q.k,`${q.sym||q.k} −`,`${q.sym||q.k} +`,q.lmin??q.min,q.lmax??q.max,q.lstep??q.step,q.id]),goal:rng=>{for(;;){const p=o.rand(rng);if(!same(p,base))return p}},fig:(p,z)=>({k:"plot",w:W,...tk,fx:[{f:o.fn(z),c:"w",w:9,o:.5,n:300},{f:o.fn(p),c:"s",n:300}]}),say:p=>`y = {s:${o.show(p)}}`,note:()=>"White is the goal.",ok:(p,z)=>same(p,z)||"Not yet. Compare one point on each graph.",tip:k=>o.par.find(q=>q.k===k).tip||"Watch how it moves."},
      practice:[rng=>make(false,rng),rng=>make(true,rng),...(L.practice||[])],
      game:{t:"Slide it home",x:"The graph is moving. Stop when it lands on the white one.",make:rng=>{const vs=[];for(let v=sl.min;v<=sl.max+1e-9;v+=sl.lstep??sl.step)if(!(o.skip&&o.skip(sl.k,v)))vs.push(Math.round(v*1e4)/1e4);const z=pick(vs,rng),P=v=>({...def,...(sl.with||{}),[sl.k]:v});return {say:`Stop at y = {a:${o.show(P(z))}}`,lo:sl.min,hi:sl.max,step:sl.gstep||.1,jump:sl.gjump||5,start:sl.min,target:z,tol:(sl.max-sl.min)*.035,show:v=>`${sl.sym||sl.k} = ${K.r(v,1)}`,why:sl.tip||"",fig:v=>({k:"plot",w:W,...tk,fx:[{f:o.fn(P(z)),c:"w",w:9,o:.5,n:300},{f:o.fn(P(o.skip&&o.skip(sl.k,v)?v+.01:v)),c:"s",n:300}]})}}},
      ...L,...(L.practice?{practice:[rng=>make(false,rng),rng=>make(true,rng),...L.practice]}:{})};
  }
  /* read a written rule such as −2(x + 1)² + 3 and find its value, so answers can be checked without the code that wrote them */
  const rev={};for(const k in SP)if(SP[k])rev[SP[k]]=k==="−"?"-":k;
  const js=s=>String(s).replace(/−/g,"-").replace(/ [·×] /g,"*").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ˣ]+/g,m=>"**("+[...m].map(c=>rev[c]).join("")+")").replace(/\s/g,"").replace(/\|([^|]+)\|/g,"A($1)").replace(/√(\d+|x)/g,"Q($1)").replace(/√\(/g,"Q(").replace(/(\d|x|\))(?=[xQA(])/g,"$1*").replace(/(^|[(*/])-/g,"$1-1*");
  const ev=(s,x)=>Function("x","A","Q","return "+js(s))(x,Math.abs,v=>v<0?NaN:Math.sqrt(v));
  const eq=(s,f)=>[.37,1.7,2.9,-.6,4.3,-3.3,7.1].every(x=>{const a=ev(s,x),b=typeof f==="function"?f(x):ev(f,x);return isFinite(a)===isFinite(b)&&(!isFinite(a)||Math.abs(a-b)<1e-7*(1+Math.abs(b)))});
  /* the numbers in an answer such as x = 2 or x = −3/2 */
  const nums=s=>(String(s).match(/−?\d*√?\d+(?:\.\d+)?(?:\/\d+)?/g)||[]).map(K.val),ans=(...v)=>v.length?[...new Set(v)].sort((a,b)=>a-b).map(x=>"x = "+fr(x)).join(" or "):"No solution",sset=(a,b)=>a.length===b.length&&[...a].sort((x,y)=>x-y).every((v,i)=>Math.abs(v-[...b].sort((x,y)=>x-y)[i])<1e-6);
  /* a flat cut tilting through a double cone x² + z² = y². The cut is y = m·x + d. */
  const coneName=m=>m<.04?"Circle":m<.97?"Ellipse":m<1.04?"Parabola":"Hyperbola";
  function cone(F,p){const m=p.tilt,d=.35,H=1.12,N=48,T2=2*Math.PI;for(const s of [1,-1]){for(let i=0;i<N;i++){const a=i/N*T2,b=(i+1)/N*T2;F.poly([[0,0,0],[H*Math.cos(a),s*H,H*Math.sin(a)],[H*Math.cos(b),s*H,H*Math.sin(b)]],"s",.045)}
      F.curve(t=>[H*Math.cos(t),s*H,H*Math.sin(t)],0,T2,"#fff",2,.7);for(let i=0;i<12;i++){const a=i/12*T2;F.seg([0,0,0],[H*Math.cos(a),s*H,H*Math.sin(a)],"s",1.2,.4)}}
    const x0=m?Math.max(-H*1.05,(-H*1.05-d)/m):-H*1.05,x1=m?Math.min(H*1.05,(H*1.05-d)/m):H*1.05,y=x=>m*x+d;F.poly([[x0,y(x0),-1.2],[x1,y(x1),-1.2],[x1,y(x1),1.2],[x0,y(x0),1.2]],"t",.28,"t");
    for(const s of [1,-1]){let run=[];const end=()=>{if(run.length>1)F.path(run,"a",6);run=[]};for(let i=0;i<=720;i++){const t=i/720*T2,q=1-s*m*Math.cos(t),r=s*d/q;if(!(r>0)||r>H)end();else run.push([r*Math.cos(t),s*r,r*Math.sin(t)])}end()}
    F.formula([[coneName(m),"a",1]],.93,20)}
  const CV={y:-24,p:14,z:1.22,t:0};
  /* a conic lesson: the cone for steps that ask for it, the lesson graph for the rest */
  const conic=(tilt,o)=>{const G=K.gScene(o);return {...G,ctl:[...o.ctl,{k:"tilt",label:"Tilt of the cut",min:0,max:3,step:.02,val:tilt,c:"t"}],shown:undefined,read:(p,s,f)=>f==="cone"?[["The cut is",coneName(p.tilt),"a"]]:o.read(p,s,f),draw:(F,p,f)=>f==="cone"?cone(F,p):G.draw(F,p,f)}};
  /* curves drawn from their center, for circles, ellipses, hyperbolas and parabolas */
  const arcs={ell:(h,k,a,b)=>[{px:t=>h+a*Math.cos(t),py:t=>k+b*Math.sin(t)}],hyp:(h,k,a,b,v)=>[1,-1].map(s=>v?{px:t=>h+b*Math.sinh(t),py:t=>k+s*a*Math.cosh(t),from:-3.2,to:3.2}:{px:t=>h+s*a*Math.cosh(t),py:t=>k+b*Math.sinh(t),from:-3.2,to:3.2}),par:(h,k,p,side)=>[side?{px:t=>h+t*t/(4*p),py:t=>k+t,from:-14,to:14}:{px:t=>h+t,py:t=>k+t*t/(4*p),from:-14,to:14}]};
  const draw2=(list,o={})=>({k:"plot",w:[-8,8,-6.2,6.2],sq:1,xt:0,yt:0,...o,fx:[...list.map(q=>({c:"s",n:300,...q})),...(o.fx||[])]}),run3=list=>list.map(q=>[{px:q.px,py:q.py},q.c||"s",{from:q.from,to:q.to,n:300}]);
  const S2=(v,h)=>h?`(${v} ${K.sg(-h)})²`:`${v}²`;
  /* does every point really satisfy a written equation in x and y? */
  const onc=(s,pts)=>{const [l,r]=String(s).split(" = "),q=(e,x,y)=>ev(e.replace(/y/g,"("+y.toFixed(10)+")"),x);return pts.every(([x,y])=>{const a=q(l,x,y),b=q(r,x,y);return Math.abs(a-b)<1e-6*(1+Math.abs(a)+Math.abs(b))})};
  return {cone,CV,conic,arcs,draw2,run3,S2,onc,up,sub,co,fr,rat,sh,tl,P,poly,show,family,ev,eq,nums,ans,sset};
})();
(()=>{
const tool=k=>()=>MathApp.tool("courses/clep/exam.js",k),was=(k,t)=>{const r=Save.lesson("clep","exam-"+k).run;return !r?t:r.done?`Last: ${r.right} of ${r.items.flat().length}`:`Waiting at ${r.items.length>1?`Section ${r.sec+1}, `:""}question ${r.i+1}`};
COURSE({
  id:"clep", name:"CLEP Precalculus", code:"College Board exam practice", icon:{k:"plot",w:[-5,5,-4,6],xt:0,yt:0,fx:[{f:x=>.5*x*x-3,c:"s",w:7},{f:x=>3*Math.sin(x),c:"c",w:7}],vb:"-150 -125 300 250"}, finalName:"Mixed review of the lessons",
  note:"An older Dallas College catalog (2016-2017) listed a CLEP Precalculus score of 50 for MATH 2412 credit. It also said you can't test for a class you're enrolled in and only get one attempt per course. Check the current rules with the testing center, and with any school you plan to transfer to, before you pay for the exam.",
  tools:{name:"Practice for the exam",rows:[
    {icon:"⚡",t:"Quick check",x:()=>was("check","12 questions, two from each topic"),open:tool("check")},
    {icon:"◎",t:"Topic drills",x:()=>"One at a time, with the picture right away",open:tool("drill")},
    {icon:"A",t:"Full practice test A",x:()=>was("A","48 questions: 50 minutes, then 40 minutes"),open:tool("A")},
    {icon:"B",t:"Full practice test B",x:()=>was("B","48 different questions, same timing"),open:tool("B")},
    {icon:"▤",t:"My results",x:()=>"By topic and skill, weakest first",open:tool("results")},
    {icon:"↺",t:"Missed pile",x:()=>"Know or Still learning",open:tool("missed")}]},
  units:[
    {name:"Algebra",lessons:[["1","Working with expressions","01-expressions.js"],["2","Linear and quadratic equations","02-lin-quad.js"],["3","Absolute value and radical equations","03-abs-radical.js"],["4","Polynomial and rational equations","04-poly-rational.js"],["5","Exponential and log equations","05-exp-log.js"],["6","Systems, straight and curved","06-systems.js"]]},
    {name:"Functions",lessons:[["7","What a function is","07-function.js"],["8","Domain and range","08-domain-range.js"],["9","Combining functions","09-combine.js"],["10","Inverse functions","10-inverse.js"]]},
    {name:"Graphs, formulas and tables",lessons:[["11","Moving and stretching graphs","11-transform.js"],["12","Reading graphs and tables","12-reading.js"],["13","Linear","13-linear.js"],["14","Quadratic","14-quadratic.js"],["15","Absolute value","15-absolute.js"],["16","Square root","16-root.js"],["17","Polynomial","17-polynomial.js"],["18","Rational","18-rational.js"],["19","Exponential","19-exponential.js"],["20","Logarithmic","20-logarithmic.js"],["21","Sine and cosine","21-trig.js"],["22","Inverse trig","22-inverse-trig.js"],["23","Piecewise","23-piecewise.js"]]},
    {name:"Analytic geometry",lessons:[["24","Lines, distance and midpoint","24-lines.js"],["25","Circles","25-circles.js"],["26","Parabolas","26-parabolas.js"],["27","Ellipses","27-ellipses.js"],["28","Hyperbolas","28-hyperbolas.js"]]},
    {name:"Trigonometry, fast review",lessons:[["29","Triangles and the unit circle","29-trig-review.js"],["30","Identities, equations and word problems","30-trig-use.js"]],
      links:[["Full lesson: The unit circle","trig","11"],["Full lesson: Right triangles","trig","5"],["Full lesson: Identities","trig","18"],["Full lesson: Trig equations","trig","22"],["Full lesson: Law of Sines","trig","24"],["Full lesson: Law of Cosines","trig","26"]]},
    {name:"Functions as models",lessons:[["31","Building a model","31-build-model.js"],["32","Reading a model","32-read-model.js"]]}
  ]
});
})();

/* Scenes and pictures that several lessons share. */
"use strict";
(()=>{
const K=MathKit,{rad}=K,M=K.minus,TAU=2*Math.PI;
/* Colored formula written across the scene. parts = [[text, color, lit], ...]; y = 0 top, 1 bottom */
Scene.prototype.formula=function(parts,y=.09,size=22){const g=this.g,z=size*this.u*this.big,set=p=>g.font=`700 ${p[2]?z*1.22:z}px "Segoe UI",system-ui,sans-serif`;let w=0;g.textBaseline="middle";g.textAlign="left";for(const p of parts){set(p);w+=g.measureText(p[0]).width}
  const k=Math.min(1,this.W*.94/w);let x=(this.W-w*k)/2;g.save();g.lineJoin="round";for(const p of parts){g.font=`700 ${(p[2]?z*1.22:z)*k}px "Segoe UI",system-ui,sans-serif`;const q=g.measureText(p[0]).width;if(p[2]){g.fillStyle=this.c(p[1]);g.globalAlpha=.22;g.fillRect(x-3*this.u,this.H*y-z*.85*k,q+6*this.u,z*1.7*k);g.globalAlpha=1}g.lineWidth=5*this.u;g.strokeStyle="#000";g.strokeText(p[0],x,this.H*y);g.fillStyle=this.c(p[1]);g.fillText(p[0],x,this.H*y);x+=q}g.restore()};
/* tidy writing of the parts of y = A sin(B(x − C)) + D */
const waveParts=(p,fn,f,o={})=>{const {A=1,B=1,C=0,D=0}=p,a=[["y = ","w"]],r=x=>K.r(x);if(A!==1||f==="amp")a.push([A===-1?"−":r(A)+" ","s",f==="amp"||f==="flip"]);const inner=C||f==="shift",par=inner||B!==1||f==="period";a.push([fn+(par?"":" "),"w"]);if(par)a.push(["(","w"]);if(B!==1||f==="period")a.push([r(B),"a",f==="period"]);if(inner){if(B!==1)a.push(["(","w"]);a.push(["x","w"]);a.push([C<0?" + "+(o.rad?K.radName(Math.round(-C)):r(-C)+"°"):" − "+(o.rad?K.radName(Math.round(C)):r(C)+"°"),"c",f==="shift"]);if(B!==1)a.push([")","w"])}else a.push(["x","w"]);if(par)a.push([")","w"]);if(D||f==="mid")a.push([D<0?" − "+r(-D):" + "+r(D),"t",f==="mid"]);return a};
K.waveText=(p,fn="sin",o)=>waveParts(p,fn,"",o).map(x=>x[1]==="w"?x[0]:`{${x[1]}:${x[0]}}`).join("");
/* The wave scene: a wheel on the left draws the graph. ctl picks the sliders a lesson needs. */
K.waveScene=(o={})=>{const all={A:{k:"A",label:"Amplitude A",min:-2,max:2.4,step:.1,val:1,c:"s"},B:{k:"B",label:"Speed B",min:.5,max:4,step:.5,val:1,c:"a"},C:{k:"C",label:"Slide C",min:-180,max:180,step:15,val:0,c:"c"},D:{k:"D",label:"Lift D",min:-1.5,max:1.5,step:.1,val:0,c:"t"},x:{k:"x",label:"Angle x",min:0,max:720,step:5,val:300,c:"w"}};
  const ks=o.ctl||["A","B","C","D"],fn=o.fn||"sin",fx=Math[fn];
  return {ctl:[...ks.map(k=>({...all[k],...(o.set||{})[k]})),...["A","B","C","D","x"].filter(k=>!ks.includes(k)).map(k=>all[k])].slice(0,99).map(c=>c),shown:ks.length,anim:{k:"x",lo:0,hi:720,s:120,loop:1},flat:{y:0,p:0,z:1},
    views:[["Front",{y:0,p:0,z:1,t:0}],["Tilted",{y:-24,p:18,z:.98,t:0}],["End on",{y:-68,p:10,z:.95,t:0}]],
    read:(p,_,f)=>{const y=p.A*fx(rad(p.B*(p.x-p.C)))+p.D;return o.read?o.read(p,y,f):[["Tallest",K.r(p.D+Math.abs(p.A)),"s"],["Lowest",K.r(p.D-Math.abs(p.A)),"s"],["Repeats every",K.r(360/Math.abs(p.B),0)+"°","a"],["Middle",K.r(p.D),"t"]]},
    draw(F,p,f){const sy=.46,ox=-.85,sx=3.7/720,wx=-2.05,Y=v=>v*sy-.12,g=x=>p.A*fx(rad(p.B*(x-p.C)))+p.D,Z=.22,col=fn==="sin"?"s":"c",R=Math.abs(p.A)*sy;
      const X=v=>ox+v*sx;F.seg([ox,Y(0),0],[ox+3.75,Y(0),0],"g",1.6,.9);F.seg([ox,Y(-2.6),0],[ox,Y(2.6),0],"g",1.6,.9);
      [180,360,540,720].forEach(d=>{F.seg([X(d),Y(0)-.04,0],[X(d),Y(0)+.04,0],"g",2);F.say([X(d),Y(0),0],o.rad?K.radName(d):d+"°","g",0,p.D<-.3?-14:16,null,12)});[1,2,-1,-2].forEach(v=>F.say([ox,Y(v),0],M(v),"g",-12,0,null,12));
      if(["base"].indexOf(f)<0&&(p.A!==1||p.B!==1||p.C||p.D))F.graph(fx===Math.sin?x=>Math.sin(rad(x)):x=>Math.cos(rad(x)),0,720,"g",2,{sx,sy,ox,oy:-.12,al:.6});
      if(p.D||f==="mid"){F.seg([ox,Y(p.D),0],[ox+3.75,Y(p.D),0],"t",2.5,1,[7,6]);if(f==="mid"&&Math.abs(p.D)>.15)F.arrow([X(60),Y(0),0],[X(60),Y(p.D),0],"t",5)}
      /* ribbon: the same graph front and back */
      const pts=(z,to)=>Array.from({length:145},(_,i)=>{const x=to*i/144;return [X(x),Y(g(x)),z]});F.path(pts(-Z,720),col,1.2,.25);const L=pts(Z,Math.max(3,p.x)),B2=pts(-Z,Math.max(3,p.x));F.poly([...L,...B2.reverse()],col,.22);F.path(pts(0,720),col,2,.4);F.path(L.map(v=>[v[0],v[1],0]),col,5);
      /* the wheel */
      const a=rad(p.B*(p.x-p.C))+(fn==="cos"?Math.PI/2:0),s=Math.sign(p.A)||1,hx=wx+R*Math.cos(a),hy=Y(p.D)+s*R*Math.sin(a);F.curve(t=>[wx+R*Math.cos(t),Y(p.D)+R*Math.sin(t),0],0,TAU,"#fff",2.2,.8);F.curve(t=>[wx+R*Math.cos(t),Y(p.D)+R*Math.sin(t),0],0,TAU,"#fff",1,.06,()=>[wx,Y(p.D),0]);
      F.seg([wx,Y(p.D),0],[hx,hy,0],"w",3);F.seg([hx,Y(p.D),0],[hx,hy,0],col,4);F.seg([hx,hy,0],[X(p.x),hy,0],col,1.4,.7,[4,6]);F.ball([hx,hy,0],7,"w");F.ball([X(p.x),hy,0],7,col);
      const P=360/p.B;if(f==="amp"){const q=X(p.C+P/4+(fn==="cos"?-P/4:0)+(p.C+P/4<0?P:0));F.arrow([q,Y(p.D),0],[q,Y(p.D+p.A),0],"s",5);F.say([q,Y(p.D+p.A/2),0],"|A| = "+K.r(Math.abs(p.A)),"s",12,0,"amp",16,"left")}
      if(f==="period"){let st=((p.C%P)+P)%P;const y=Y(p.D-Math.abs(p.A))-.24;F.arrow([X(st+P/2),y,0],[X(st+P),y,0],"a",4);F.arrow([X(st+P/2),y,0],[X(st),y,0],"a",4);F.say([X(st+P/2),y,0],K.r(P,0)+"°","a",0,16,"period",16)}
      if(f==="shift"&&Math.abs(p.C)>10){const s0=p.C<0?P:0;F.arrow([X(s0),Y(-1.9),0],[X(s0+p.C),Y(-1.9),0],"c",5);F.say([X(s0+p.C/2),Y(-1.9),0],(p.C>0?"right ":"left ")+Math.abs(p.C)+"°","c",0,16,"shift",16);F.seg([X(s0+p.C),Y(-1.9),0],[X(s0+p.C),Y(p.D),0],"c",1.5,.8,[4,5])}
      F.formula(waveParts(p,fn,f,o),.075,20)}}};
/* Flat wave picture. mark: amp, per, shift, mid */
K.wv=(p={},o={})=>{const {A=1,B=1,C=0,D=0}=p,fn=o.fn||"sin",fx=Math[fn],to=o.to||360,from=o.from||0,h=o.h||Math.max(1.35,Math.abs(A)+Math.abs(D)+.35),P=360/Math.abs(B),g=x=>A*fx(rad(B*(x-C)))+D,m=[].concat(o.mark||[]),step=o.step||(to-from>400?180:90),xs=[];for(let v=from;v<=to;v+=step)if(v)xs.push([v,o.rad?K.radName(v).replace("−","−"):M(v)+"°"]);
  const ys=h>3.4?2:1,st=((C%P)+P)%P+(from<0?0:0),pk=(()=>{let x=C+(fn==="sin"?P/4:0);while(x<from+8)x+=P;return x})();
  return {k:"plot",w:[from,to*1.04,-h-(m.includes("per")?.45*h/1.35:0),h],xt:xs,yt:o.yt===0?0:Array.from({length:Math.floor(h/ys)*2+1},(_,i)=>(i-Math.floor(h/ys))*ys).filter(v=>v),f:o.f||15,
    fx:[...(o.ghost?[{f:x=>Math[o.gfn||fn](rad(x)),c:"g",w:2.5,d:1}]:[]),{f:g,c:o.c||(fn==="sin"?"s":"c"),...(o.fill?{fill:D}:{})},...(o.more||[])],
    seg:[...(m.includes("mid")?[[from,D,to,D,"t",1]]:[]),...(m.includes("amp")?[[pk,D,pk,D+A,"s","arrow",5]]:[]),...(m.includes("per")?[[st+P/2,-h*1.12,st+P,-h*1.12,"a","arrow"],[st+P/2,-h*1.12,st,-h*1.12,"a","arrow"]]:[]),...(m.includes("shift")&&C?[[C<0?P:0,D-Math.abs(A)*.5,(C<0?P:0)+C,D-Math.abs(A)*.5,"c","arrow",5]]:[]),...(o.seg||[])],
    pts:o.pts||[],txt:[...(m.includes("per")?[[st+P/2,-h*1.12-.2*h/1.35,o.pl||K.r(P,0)+"°","a",17]]:[]),...(m.includes("amp")?[[pk+(to-from)*.03,D+A*.45,o.al||K.r(Math.abs(A)),"s",19,"start"]]:[]),...(o.txt||[])],alt:o.alt||"Wave graph"}};
/* Right triangle or circle helpers reused by the identity lessons */
K.eqn=(...l)=>({k:"eq",lines:l});
/* read a written answer such as −√3/2, (√6 + √2)/4 or 5π/6 as a number, so checks do not depend on how it was made */
K.val=s=>Number(Function("return "+String(s).replace(/−/g,"-").replace(/[°$,\s]/g,"").replace(/×/g,"*").replace(/([\d)])(?=[√π(])/g,"$1*").replace(/√(\d+)/g,"Math.sqrt($1)").replace(/π/g,"Math.PI"))());
K.tanX=d=>{const v=Math.tan(rad(d)),a=Math.abs(v);return (v<-1e-9?"−":"")+(a<1e-9?"0":Math.abs(a-1)<1e-9?"1":a<1?"√3/3":"√3")};
/* Trig expressions by the way they are written, used to test identity questions with numbers */
const X={"0":()=>0,"1":()=>1,"−1":()=>-1,"2":()=>2,"sin θ":Math.sin,"cos θ":Math.cos,"tan θ":Math.tan,"cot θ":t=>1/Math.tan(t),"sec θ":t=>1/Math.cos(t),"csc θ":t=>1/Math.sin(t)};
for(const k of ["sin","cos","tan","cot","sec","csc"]){const f=X[k+" θ"];X[k+"² θ"]=t=>f(t)**2;X["−"+k+" θ"]=t=>-f(t);X["−"+k+"² θ"]=t=>-(f(t)**2);X["2 "+k+" θ"]=t=>2*f(t);X["2 "+k+"² θ"]=t=>2*f(t)**2}
K.trig=X;K.same=(f,g)=>[.31,.83,1.21,2.2,3.7,5.3].every(t=>Math.abs(f(t)-g(t))<1e-7*(1+Math.abs(g(t))));
/* Every x from 0 up to 360 with fn(Bx) = k, in degrees */
K.sols=(fn,k,B=1,to=360)=>{if(fn!=="tan"&&Math.abs(k)>1+1e-12)return [];const d=x=>x*180/Math.PI,a=fn==="sin"?d(Math.asin(k)):fn==="cos"?d(Math.acos(k)):d(Math.atan(k)),b=fn==="sin"?180-a:fn==="cos"?-a:a+180,o=[];for(const q of [a,b])for(let n=-2;n<=B*to/360+2;n++){const x=Math.round((q+360*n)/B*1e6)/1e6;if(x>-1e-6&&x<to-1e-6&&!o.some(y=>Math.abs(y-x)<1e-4))o.push(Math.abs(x)<1e-6?0:x)}return o.sort((x,y)=>x-y)};
/* A wave cut by a level line. The answers are the crossings. */
K.cut=(fn,k,B=1,o={})=>{const s=K.sols(fn,k,B),h=o.h||1.65,tan=fn==="tan",H=tan?3:h;return {k:"plot",w:[0,370,-H,H],xt:o.xt===0?0:[[90,"90°"],[180,"180°"],[270,"270°"],[360,"360°"]],yt:[-1,1],f:15,fx:[{f:x=>Math[fn](rad(B*x)),c:tan?"t":fn==="sin"?"s":"c",n:500}],seg:[[0,k,365,k,"w",1,3],...(o.drop?s.map(x=>[x,k,x,0,"a",1]):[])],pts:o.pts===0?[]:s.map((x,i)=>[x,k,o.lab===0||s.length>(o.max||4)?"":(o.q?"?":K.r(x,1)+"°"),"a",x<15?20:x>345?-20:s[i+1]-x<50&&x>=40?-13:x-s[i-1]<50?13:0,k>=0?-14:28]),pf:s.length>2?14:17,alt:`${fn} wave cut at height ${k}`}};
K.cutScene=(o={})=>({ctl:[{k:"k",label:"Level k",min:-1,max:1,step:.05,val:.5,c:"t"},{k:"B",label:"Speed B",min:1,max:4,step:1,val:1,c:"a"}],shown:o.B?2:1,anim:{k:"k",lo:-.95,hi:.95,s:.32},flat:{y:0,p:0,z:1},views:[["Front",{y:0,p:0,z:1,t:0}],["Tilted",{y:-24,p:18,z:.98,t:0}],["End on",{y:-66,p:12,z:.95,t:0}]],
 read:p=>{const s=K.sols("sin",p.k,p.B);return [["Level",K.minus((+p.k).toFixed(2)),"t"],["Answers in 360°",String(s.length),"w"],["First",s.length?K.r(s[0],0)+"°":"none","a"],["Next",s.length>1?K.r(s[1],0)+"°":"none","a"]]},
 draw(F,p,f){const B=Math.round(p.B),k=p.k,sy=1.05,ox=-.75,X=v=>ox+v*3.5/360,wx=-2,R=1.05*.88,Q=.88*1.05,Z=.24,s=K.sols("sin",k,B),g=v=>Math.sin(rad(B*v))*Q;
  F.seg([ox,0,0],[X(372),0,0],"g",1.6);F.seg([ox,-1.35,0],[ox,1.35,0],"g",1.6);[90,180,270,360].forEach(d=>F.say([X(d),0,0],d+"°","g",0,k>=0?16:-14,null,12));
  F.poly([[X(0),k*Q,-.5],[X(365),k*Q,-.5],[X(365),k*Q,.5],[X(0),k*Q,.5]],"t",.22,"t");F.seg([wx-R,k*Q,0],[X(365),k*Q,0],"t",2.2,.9,[7,6]);
  const P=z=>Array.from({length:181},(_,i)=>[X(i*2),g(i*2),z]);F.poly([...P(Z),...P(-Z).reverse()],"s",.16);F.path(P(0),"s",5);
  F.curve(t=>[wx+Q*Math.cos(t),Q*Math.sin(t),0],0,TAU,"#fff",2.2,.75);const a=Math.asin(k);[a,Math.PI-a].forEach((t,i)=>{const w=[wx+Q*Math.cos(t),Q*Math.sin(t),0];F.seg([wx,0,0],w,i?"g":"w",i?3:4);F.ball(w,8,"a")});
  s.forEach((x,i)=>{F.seg([X(x),k*Q,0],[X(x),0,0],"a",2,.8,[4,5]);F.ball([X(x),k*Q,0],8,"a");if(s.length<5||f==="all")F.say([X(x),k*Q,0],Math.round(x)+"°","a",0,k>=0?-16:18,"line",s.length>4?13:16)})}});
/* ---------- Shared by the business, finance and precalculus courses ---------- */
K.FT={y:0,p:0,z:1.38,t:0};K.TV={y:-26,p:18,z:1.26,t:0};
/* A graph on a board that can be tilted. o.draw(p, focus) gives {w, fx:[[f,color,{from,to,w,thin}]], pts, seg, poly, txt, xt, yt, xl, yl} */
K.gScene=o=>({ctl:o.ctl,shown:o.shown,anim:o.anim,flat:{y:0,p:0,z:1.36},views:[["Front",K.FT],["Tilted",K.TV],["From above",{y:0,p:55,z:1.3,t:0}]],read:o.read,
 draw(F,p,f){const g=o.draw(p,f),[a,b,c,d]=g.w,X=v=>-1.6+(v-a)/(b-a)*3.2,Y=v=>-1+(v-c)/(d-c)*2,q=(x,y,z=0)=>[X(x),Y(y),z],y0=Math.max(c,Math.min(d,0)),x0=Math.max(a,Math.min(b,0)),Z=.2;
  F.poly([q(a,c,-Z-.02),q(b,c,-Z-.02),q(b,d,-Z-.02),q(a,d,-Z-.02)],"w",.04);F.seg(q(a,y0),q(b,y0),"g",2);F.seg(q(x0,c),q(x0,d),"g",2);
  for(const v of g.xt||[]){const [n,l]=Array.isArray(v)?v:[v,K.minus(v)];F.seg([X(n),Y(y0)-.03,0],[X(n),Y(y0)+.03,0],"g",2);F.say(q(n,y0),l,"g",0,15,null,14)}
  for(const v of g.yt||[]){const [n,l]=Array.isArray(v)?v:[v,K.minus(v)];F.seg([X(x0)-.03,Y(n),0],[X(x0)+.03,Y(n),0],"g",2);F.say(q(x0,n),l,"g",-8,0,null,14,"right")}
  for(const [pts,cl,al] of g.poly||[])F.poly(pts.map(v=>q(...v)),cl,al||.2);
  for(const [fn,cl,e={}] of g.fx||[]){let run=[];const lo=e.from??(fn.px?0:a),hi=e.to??(fn.px?TAU:b),N=e.n||120,end=()=>{if(run.length>1){if(!e.thin&&run.length>3)F.poly([...run.map(v=>[v[0],v[1],Z]),...run.map(v=>[v[0],v[1],-Z]).reverse()],cl,.14);F.path(run,cl,e.w||5,e.o)}run=[]};
   for(let i=0;i<=N;i++){const v=lo+(hi-lo)*i/N,x=fn.px?fn.px(v):v,y=fn.px?fn.py(v):fn(v);if(!isFinite(y)||y<c-1e-9||y>d+1e-9||x<a-1e-9||x>b+1e-9)end();else run.push(q(x,y))}end()}
  for(const [x1,y1,x2,y2,cl,ds,w] of g.seg||[])ds==="arrow"?F.arrow(q(x1,y1),q(x2,y2),cl,w||5):F.seg(q(x1,y1),q(x2,y2),cl,w||(ds?2.2:5),ds?.9:1,ds?[6,6]:undefined);
  for(const [x,y,l,cl,dx=0,dy=-17] of g.pts||[]){F.ball(q(x,y),9,cl||"a");if(l)F.say(q(x,y),l,cl||"a",dx,dy,null,16,dx>9?"left":dx<-9?"right":"center")}
  for(const [x,y,l,cl,z,al] of g.txt||[])F.say(q(x,y),l,cl||"w",0,0,null,z||15,al);
  if(g.xl)F.say(q(b,y0),g.xl,"g",0,31,null,13,"right");if(g.yl)F.say(q(x0,d),g.yl,"g",8,6,null,13,"left")}});
/* Solid 3D columns. o.bars(p, focus) gives {b:[{l, top, parts:[[value,color,label]], w}], max, line:[value,label,color]} */
K.bScene=o=>({ctl:o.ctl,shown:o.shown,anim:o.anim,flat:{y:0,p:0,z:1.32},views:[["Front",{y:0,p:6,z:1.32,t:0}],["Tilted",{y:-28,p:20,z:1.26,t:0}],["Side",{y:58,p:14,z:1.22,t:0}]],read:o.read,
 draw(F,p,f){const g=o.bars(p,f),n=g.b.length,max=g.max||Math.max(1e-9,...g.b.map(b=>b.parts.reduce((s,q)=>s+q[0],0))),gap=3.1/n,w0=Math.min(.62,gap*.66),H=1.75,y0=-.95;
  F.poly([[-1.65,y0,-.45],[1.65,y0,-.45],[1.65,y0,.45],[-1.65,y0,.45]],"g",.16);
  g.b.forEach((b,i)=>{const x=-1.55+gap*(i+.5),w=b.w||w0;let y=y0;for(const [v,cl,l] of b.parts){const h=v/max*H;if(h>1e-4){F.box(x,y,0,w,h,Math.min(w,.5),cl);if(l&&h>.16)F.say([x,y+h/2,w/2],l,"w",0,0,null,14)}y+=h}if(b.top)F.say([x,y,0],b.top,b.tc||"w",0,-13,null,n>6?12:15);if(b.l)F.say([x,y0,.25],b.l,"g",0,17,null,n>6?11:14)});
  if(g.line){const y=y0+g.line[0]/max*H;F.seg([-1.6,y,.3],[1.6,y,.3],g.line[2]||"a",2.5,.9,[7,6]);if(g.line[1])F.say([-1.6,y,.3],g.line[1],g.line[2]||"a",0,-11,null,14,"left")}
  if(o.more)o.more(F,p,f)}});
/* short names for common pictures */
K.gr=(w,fx,o={})=>({k:"plot",w,xt:0,yt:0,fx:fx.map(([f,c,e])=>({f,c,...e})),...o});
K.tbl=(m,o={})=>({k:"grid",ms:[{tb:1,m,f:o.f||24,cell:o.cell}],alt:o.alt||"Table"});
K.mach=(rule,i,out,o={})=>({k:"machine",rule,in:String(i),out:String(out),...o});
})();

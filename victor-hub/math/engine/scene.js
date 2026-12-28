/* The turnable 3D unit circle. Drawn on a plain canvas, so there is no 3D library to download. */
"use strict";
const {COL,TAU,rad,still}=MathKit;
/* What the unit circle scene offers the page: views, sliders and numbers. Other lessons bring their own. */
const CIRCLE={ctl:[{k:"a",label:"Angle θ",min:0,max:360,step:1,val:50}],anim:{k:"a",lo:0,hi:360,s:37,loop:1},fall:p=>({a:Math.round(p.a),show:["cos","sin","arc"]}),
  views:[["Circle",{y:8,p:6,z:1.62,t:0}],["Sine side",{y:90,p:0,z:1.05,t:2.3},"wave"],["Cosine side",{y:90,p:-89,z:1.05,t:2.3},"coswave"]],
  read:(p,spin)=>{const K=MathKit,d=Math.round(p.a),v=rad(p.a);return [["Degrees",d+"°","a"],["Radians",!spin&&(K.KEY.includes(d)||d===360)?K.radName(d):v.toFixed(2),"a"],["cos θ, across",K.fx(Math.cos(v)),"c"],["sin θ, up",K.fx(Math.sin(v)),"s"]]}};
const PARTS=['circle','angle','cos','sin','wave','coswave'];
/* ===== The 3D scene. x = cosine, y = sine, and the angle runs along -z ===== */
const KZ=4.6/TAU;
class Scene{
  constructor(cv,o={}){this.cv=cv;this.g=cv.getContext("2d");this.def=o.def||CIRCLE;this.p={};this.def.ctl.forEach(c=>this.p[c.k]=c.val);Object.assign(this.p,o.p||{});this.anim=o.anim;this.dir=1;this.hold=0;this.focus=o.focus||"all";this.flat=!!o.flat;this.big=o.big||1;
    this.cam={y:52,p:20,z:1,t:2.3};this.goal=null;this.hits=[];this.spin=!still&&o.spin!==false;this.last=0;this.dead=false;
    this.loop=this.loop.bind(this);requestAnimationFrame(this.loop)}
  get th(){return rad(this.p.a)}
  /* moves one value back and forth, or round and round, so the picture is never still */
  turn(dt){const A=this.anim===undefined?this.def.anim:this.anim;if(!A)return;if(this.hold>0){this.hold-=dt;return}let v=this.p[A.k]+A.s*dt/1000*(A.loop?1:this.dir);if(A.loop){if(v>=A.hi)v=A.lo+(v-A.hi)}else if(v>=A.hi){v=A.hi;this.dir=-1;this.hold=A.wait??900}else if(v<=A.lo){v=A.lo;this.dir=1;this.hold=A.wait??900}this.p[A.k]=v;this.onturn&&this.onturn()}
  view(v,now){this.goal={...this.cam,...v};if(now||still){this.cam=this.goal;this.goal=null}}
  loop(ts){if(this.dead||!this.cv.isConnected&&this.last)return;const dt=Math.min(50,ts-this.last||16);this.last=ts;
    if(this.goal){let far=0;for(const k in this.goal){const d=this.goal[k]-this.cam[k];this.cam[k]+=d*Math.min(1,dt*.006);far=Math.max(far,Math.abs(d))}if(far<.004){this.cam=this.goal;this.goal=null}}
    if(this.spin)this.turn(dt);
    this.draw();requestAnimationFrame(this.loop)}
  P(x,y,z=0){const c=this.flat&&this.def.draw?{y:0,p:0,z:1,t:0,...this.def.flat}:this.cam,Y=rad(c.y),p=rad(c.p),q=z+c.t,sy=Math.sin(Y),cy=Math.cos(Y),sp=Math.sin(p),cp=Math.cos(p);
    const u=x*cy-q*sy, v=-x*sy*sp+y*cp-q*cy*sp, d=x*sy*cp+y*sp+q*cy*cp, k=this.S*c.z*(this.flat?1:10/Math.max(1.5,10-d));
    return [this.W/2+u*k,this.H/2-v*k]}
  line(a,b,c,w=2,al=1,dash){const g=this.g;g.globalAlpha=al;g.strokeStyle=c;g.lineWidth=w*this.u;g.setLineDash(dash?dash.map(n=>n*this.u):[]);const p=this.P(...a),q=this.P(...b);g.beginPath();g.moveTo(...p);g.lineTo(...q);g.stroke();g.setLineDash([]);g.globalAlpha=1}
  curve(f,a,b,c,w,al=1,fill){const g=this.g,n=Math.max(2,Math.ceil(Math.abs(b-a)*22));g.beginPath();for(let i=0;i<=n;i++){const p=this.P(...f(a+(b-a)*i/n));i?g.lineTo(...p):g.moveTo(...p)}
    if(fill){for(let i=n;i>=0;i--)g.lineTo(...this.P(...fill(a+(b-a)*i/n)));g.closePath();g.globalAlpha=al;g.fillStyle=c;g.fill()}else{g.globalAlpha=al;g.strokeStyle=c;g.lineWidth=w*this.u;g.stroke()}g.globalAlpha=1}
  text(p,t,c,dx=0,dy=0,al=1,step,size=16,align="center"){const g=this.g,z=size*this.u*this.big;g.font=`700 ${z}px "Segoe UI",system-ui,sans-serif`;g.textAlign=align;g.textBaseline="middle";g.globalAlpha=al;g.lineJoin="round";g.lineWidth=5*this.u;g.strokeStyle="#000";
    const X=p[0]+dx*this.u,Y=p[1]+dy*this.u;g.strokeText(t,X,Y);g.fillStyle=c;g.fillText(t,X,Y);g.globalAlpha=1;if(step!=null){const w=g.measureText(t).width;this.hits.push([align==="center"?X-w/2:align==="left"?X:X-w,Y-z*.7,w,z*1.4,step])}}
  dot(p,r,c){const g=this.g;g.beginPath();g.arc(p[0],p[1],r*this.u,0,TAU);g.fillStyle=c;g.fill();g.lineWidth=2*this.u;g.strokeStyle="#000";g.stroke()}
  draw(){const cv=this.cv,dpr=Math.min(2,devicePixelRatio||1),w=cv.clientWidth*dpr|0,h=cv.clientHeight*dpr|0;if(!w||!h)return;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    this.u=dpr;this.W=w;this.H=h;this.S=Math.min(h/3.5,w/6.3);this.g.clearRect(0,0,w,h);this.hits=[];if(this.def.draw){this.def.draw(this,this.p,this.focus);return}if(this.flat)this.draw2();else try{this.draw3()}catch(err){this.flat=true;this.draw2()}}
  on(...k){return this.focus==="all"||k.includes(this.focus)}
  draw3(){const F=this,th=F.th,c=Math.cos(th),s=Math.sin(th),z=-KZ*th,g=F.g,D=.2,cir=t=>[Math.cos(t),Math.sin(t),0];
    const A=(...k)=>F.on(...k)?1:D, waves=!["circle","angle","cos","sin","signs","key"].includes(F.focus);
    // axes and the time-line the waves grow along
    F.line([-1.3,0,0],[1.3,0,0],"#7a7e88",1.4,.8);F.line([0,-1.3,0],[0,1.3,0],"#7a7e88",1.4,.8);
    if(waves){F.line([0,0,0],[0,0,-KZ*TAU-.35],"#7a7e88",1.6,.9);
      [["90°",.25],["180°",.5],["270°",.75],["360°",1]].forEach(([t,k])=>{const q=[0,0,-KZ*TAU*k];F.line([0,-.05,q[2]],[0,.05,q[2]],"#b9bcc4",2,.9);const up=F.focus==="wave"?k===.5:F.focus==="coswave"&&k%.5===.25;F.text(F.P(...q),t,"#b9bcc4",up?(k===.75?-20:20):0,up?-15:17,.95,null,13)});
      const sw=t=>[0,Math.sin(t),-KZ*t],cw=t=>[Math.cos(t),0,-KZ*t],ax=t=>[0,0,-KZ*t],as=A("wave","sin"),ac=A("coswave","cos");
      F.curve(cw,0,TAU,COL.cos,1.6,.28*ac);F.curve(sw,0,TAU,COL.sin,1.6,.3*as);
      F.curve(cw,0,th,COL.cos,1,.13*ac,ax);F.curve(cw,0,th,COL.cos,4,ac);
      F.curve(sw,0,th,COL.sin,1,.16*as,ax);F.curve(sw,0,th,COL.sin,4.5,as);
      F.curve(t=>[Math.cos(t),Math.sin(t),-KZ*t],0,th,"#fff",1.4,.3);
      F.curve(t=>[Math.cos(t),Math.sin(t),z],0,TAU,"#fff",1.2,.35);
      F.line([0,0,z],[0,s,z],COL.sin,5,as);F.line([0,0,z],[c,0,z],COL.cos,4,ac);
      F.line([c,s,0],[c,s,z],"#fff",1.4,.55,[5,6]);
      if(as===1)F.line([c,s,z],[0,s,z],COL.sin,1.4,.8,[4,5]);if(ac===1)F.line([c,s,z],[c,0,z],COL.cos,1.4,.8,[4,5]);
      F.dot(F.P(c,s,z),4,"#c9ccd3");if(as===1)F.dot(F.P(0,s,z),6,COL.sin);if(ac===1)F.dot(F.P(c,0,z),6,COL.cos);
      if(as===1)F.text(F.P(0,1.05,-KZ*TAU*.25),"sine wave",COL.sin,0,-18,1,4);
      if(ac===1)F.text(F.P(-1.05,0,-KZ*TAU*.5),"cosine wave",COL.cos,0,F.cam.p<-40?20:-14,1,5)}
    // the unit circle itself
    F.curve(cir,0,TAU,"#fff",1,.055,()=>[0,0,0]);F.curve(cir,0,TAU,"#fff",F.focus==="circle"?5:2.6,F.on("circle")?1:.75);
    if(F.focus==="signs"){[[.5,.5,"+","+"],[-.5,.5,"−","+"],[-.5,-.5,"−","−"],[.5,-.5,"+","−"]].forEach(([x,y,a,b])=>{const here=x*c>=0&&y*s>=0,p=F.P(x,y,0),al=here?1:.4;F.text(p,a,COL.cos,-15,0,al,null,32);F.text(p,b,COL.sin,15,0,al,null,32)})}
    if(F.focus==="key")for(let d=0;d<360;d+=15)if(d%30===0||d%45===0){const p=F.P(Math.cos(rad(d)),Math.sin(rad(d)),0),q=F.P(1.17*Math.cos(rad(d)),1.17*Math.sin(rad(d)),0);F.dot(p,5,"#c9ccd3");F.text(q,d+"°",COL.ang,0,0,1,null,14)}
    const legs=!["circle","angle","key"].includes(F.focus);
    F.curve(t=>[.27*Math.cos(t),.27*Math.sin(t),0],0,th,COL.ang,4,A("angle","key","signs"));
    if(legs){F.line([0,0,0],[c,0,0],COL.cos,6,A("cos","coswave","signs"));F.line([c,0,0],[c,s,0],COL.sin,6,A("sin","wave","signs"))}
    F.line([0,0,0],[c,s,0],"#fff",F.focus==="circle"?5:3,F.on("circle","angle","key")?1:.8);
    const p=F.P(c,s,0);F.dot(p,8,"#fff");
    if(F.on("angle"))F.text(F.P(.45*Math.cos(th/2),.45*Math.sin(th/2),0),"θ",COL.ang,0,0,1,1,20);
    if(F.focus==="circle")F.text(F.P(c/2,s/2,0),"radius = 1","#fff",-Math.sin(th)*66,-Math.cos(th)*26,1,0,18);
    if(legs&&F.on("cos")&&Math.abs(c)>.2)F.text(F.P(c/2,0,0),"cos θ",COL.cos,0,s>=0?18:-18,1,2);
    if(legs&&F.on("sin","wave")&&Math.abs(s)>.2){const q=F.P(c,s/2,0),o=F.P(0,s/2,0),l=q[0]<o[0];F.text(q,"sin θ",COL.sin,(l?-1:1)*(F.focus==="sin"?46:10),0,1,3,16,l?"right":"left")}
    F.hits.push([p[0]-16*F.u,p[1]-16*F.u,32*F.u,32*F.u,1]);
  }
  draw2(){const F=this,g=F.g,th=F.th,u=F.u,R=Math.min(F.H*.34,F.W*.17),cx=R*1.45,cy=F.H*.5,c=Math.cos(th),s=Math.sin(th),x0=cx+R*1.65,wd=F.W-x0-R*.3,cosm=["cos","coswave"].includes(F.focus);
    const ln=(a,b,x,y,cl,w,al=1,d)=>{g.globalAlpha=al;g.strokeStyle=cl;g.lineWidth=w*u;g.setLineDash(d?d.map(n=>n*u):[]);g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.stroke();g.setLineDash([]);g.globalAlpha=1};
    const ar=(r,a,b,cl,w)=>{g.strokeStyle=cl;g.lineWidth=w*u;g.beginPath();g.arc(cx,cy,r,-b,-a);g.stroke()};
    ln(cx-R*1.2,cy,cx+R*1.2,cy,"#7a7e88",1.4);ln(cx,cy-R*1.2,cx,cy+R*1.2,"#7a7e88",1.4);ln(x0,cy,x0+wd,cy,"#7a7e88",1.4);ln(x0,cy-R*1.2,x0,cy+R*1.2,"#7a7e88",1.4);
    [[1,-1],[-1,1]].forEach(([t,k])=>{ln(x0,cy+k*R,x0+wd,cy+k*R,"#5d616b",1,.7,[3,6]);F.text([x0,cy+k*R],String(t).replace("-","−"),"#b9bcc4",-16,0,1,null,13)});
    [90,180,270,360].forEach(d=>{const up=cosm?d===90||d===270:d===180;F.text([x0+wd*d/360,cy],d+"°","#b9bcc4",up?(d===270?-20:20):0,up?-15:16,1,null,13)});
    ar(R,0,TAU,"#fff",2.6);ar(R*.27,0,th,COL.ang,4);
    const px=cx+R*c,py=cy-R*s,wx=x0+wd*th/TAU,wv=(cl,f,to,w,al)=>{g.globalAlpha=al;g.strokeStyle=cl;g.lineWidth=w*u;g.beginPath();for(let i=0;i<=120;i++){const t=to*i/120,X=x0+wd*t/TAU,Y=cy-R*f(t);i?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke();g.globalAlpha=1};
    const cl=cosm?COL.cos:COL.sin,f=cosm?Math.cos:Math.sin;wv(cl,f,TAU,1.6,.35);wv(cl,f,th,4.5,1);
    ln(cx,cy,px,cy,COL.cos,6,cosm||F.on("signs")?1:.45);ln(px,cy,px,py,COL.sin,6,cosm?.35:1);ln(cx,cy,px,py,"#fff",3);
    if(!cosm)ln(px,py,wx,py,COL.sin,1.5,.9,[5,6]);ln(wx,cy,wx,cy-R*f(th),cl,5);
    F.dot([px,py],8,"#fff");F.dot([wx,cy-R*f(th)],7,cl);
    F.text([cx+R*.45*Math.cos(th/2),cy-R*.45*Math.sin(th/2)],"θ",COL.ang,0,0,1,1,18);
    F.text([x0+wd*(cosm?.86:.25),cy-R*1.0],cosm?"cosine wave":"sine wave",cl,0,-20,1,cosm?5:4)}
}

/* Drawing helpers for the other lessons' scenes. Points are [x, y, z]; about 3.5 units fit top to bottom. */
Object.assign(Scene.prototype,{
  c(k){return MathKit.C(k)},
  poly(pts,c,al=.3,edge){const g=this.g;g.beginPath();pts.forEach((p,i)=>{const q=this.P(...p);i?g.lineTo(...q):g.moveTo(...q)});g.closePath();g.globalAlpha=al;g.fillStyle=this.c(c);g.fill();if(edge){g.globalAlpha=1;g.strokeStyle=this.c(edge===true?c:edge);g.lineWidth=2*this.u;g.lineJoin="round";g.stroke()}g.globalAlpha=1},
  seg(a,b,c,w=3,al=1,dash){this.line(a,b,this.c(c),w,al,dash)},
  path(pts,c,w=3,al=1){const g=this.g;g.beginPath();pts.forEach((p,i)=>{const q=this.P(...p);i?g.lineTo(...q):g.moveTo(...q)});g.globalAlpha=al;g.strokeStyle=this.c(c);g.lineWidth=w*this.u;g.lineJoin="round";g.lineCap="round";g.stroke();g.lineCap="butt";g.globalAlpha=1},
  arrow(a,b,c,w=4,al=1){const p=this.P(...a),q=this.P(...b),g=this.g,n=Math.atan2(q[1]-p[1],q[0]-p[0]),h=(7+w*1.6)*this.u;this.line(a,b,this.c(c),w,al);if(Math.hypot(q[0]-p[0],q[1]-p[1])<h*.6)return;g.globalAlpha=al;g.strokeStyle=this.c(c);g.lineWidth=w*this.u;g.beginPath();g.moveTo(q[0]-h*Math.cos(n+.5),q[1]-h*Math.sin(n+.5));g.lineTo(...q);g.lineTo(q[0]-h*Math.cos(n-.5),q[1]-h*Math.sin(n-.5));g.stroke();g.globalAlpha=1},
  ball(p,r,c){this.dot(this.P(...p),r,this.c(c))},
  /* words at a point; part = the step this label opens when clicked */
  say(p,t,c,dx=0,dy=0,part,size=16,align="center",al=1){this.text(this.P(...p),t,this.c(c),dx,dy,al,part,size,align)},
  /* arc of an angle: center, size, from, to (degrees), and the two directions it opens between */
  arc(o,r,a,b,c,w=4,u=[1,0,0],v=[0,1,0],al=1,fill){const f=t=>[0,1,2].map(i=>o[i]+r*(u[i]*Math.cos(t)+v[i]*Math.sin(t)));this.curve(f,rad(a),rad(b),this.c(c),w,al);if(fill)this.curve(f,rad(a),rad(b),this.c(c),1,fill,()=>o)},
  /* solid box standing on y; only the faces turned toward you are drawn */
  box(x,y,z,w,h,d,c,al=.85){const c0=this.flat&&this.def.draw?{y:0,p:0,...this.def.flat}:this.cam,Y=rad(c0.y),p=rad(c0.p),D=[-Math.sin(Y)*-1*Math.cos(p),Math.sin(p),Math.cos(Y)*Math.cos(p)],a=[x-w/2,x+w/2],b=[y,y+h],e=[z-d/2,z+d/2],col=this.c(c);
    const face=(pts,sh)=>{this.poly(pts,col,al);this.poly(pts,"#000",sh);const g=this.g;g.globalAlpha=.5;g.strokeStyle="#000";g.lineWidth=this.u;g.beginPath();pts.forEach((q,i)=>{const s=this.P(...q);i?g.lineTo(...s):g.moveTo(...s)});g.closePath();g.stroke();g.globalAlpha=1};
    const X=D[0]>0?a[1]:a[0],Z=D[2]>0?e[1]:e[0],T=D[1]>0?b[1]:b[0];
    if(Math.abs(D[0])>.02)face([[X,b[0],e[0]],[X,b[0],e[1]],[X,b[1],e[1]],[X,b[1],e[0]]],.34);if(Math.abs(D[2])>.02)face([[a[0],b[0],Z],[a[1],b[0],Z],[a[1],b[1],Z],[a[0],b[1],Z]],.12);if(Math.abs(D[1])>.02)face([[a[0],T,e[0]],[a[1],T,e[0]],[a[1],T,e[1]],[a[0],T,e[1]]],0)},
  /* flat ground made of thin lines */
  ground(y=0,x0=-2.4,x1=2.4,z0=-1.2,z1=1.2,n=.4,al=.28){for(let x=x0;x<=x1+1e-6;x+=n)this.line([x,y,z0],[x,y,z1],"#8d9098",1,al);for(let z=z0;z<=z1+1e-6;z+=n)this.line([x0,y,z],[x1,y,z],"#8d9098",1,al)},
  axes(x=1.4,y=1.4,al=.8){this.line([-x,0,0],[x,0,0],"#7a7e88",1.4,al);this.line([0,-y,0],[0,y,0],"#7a7e88",1.4,al)},
  /* a graph y = f(x) drawn on the plane z, scaled by sx and sy around (ox, oy) */
  graph(f,a,b,c,w=4,o={}){const {sx=1,sy=1,ox=0,oy=0,z=0,lim=1.7,al=1,fill}=o,g=[];let run=[];const n=160;for(let i=0;i<=n;i++){const x=a+(b-a)*i/n,y=f(x),Y=oy+y*sy;if(!isFinite(y)||Math.abs(Y)>lim){if(run.length>1)g.push(run);run=[]}else run.push([ox+x*sx,Y,z])}if(run.length>1)g.push(run);
    for(const r of g){if(fill!==undefined)this.poly([...r,[r[r.length-1][0],oy+fill*sy,z],[r[0][0],oy+fill*sy,z]],c,.16);this.path(r,c,w,al)}}
});
window.CIRCLE=CIRCLE;window.Scene=Scene;window.SCENE_PARTS=PARTS;

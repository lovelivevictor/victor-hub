/* More small pictures for every course: triangles, graphs, equations, tables, number lines, bars, timelines, machines, pies.
   All of them are drawn into the same 344 x 280 frame. A lesson asks for one with {k:"plot", ...}. */
"use strict";
(()=>{
const K=MathKit,{COL,rad,TXT,LN,svg,kinds}=K,VB="-172 -140 344 280",W="#fff",G="#c9ccd3";
const C=c=>({s:COL.sin,c:COL.cos,a:COL.ang,t:COL.tan,b:COL.bad,w:W,g:"#8d9098"}[c]||c||W);
const plain=t=>String(t).replace(/\{[scatb]:([^}]*)\}/g,"$1").replace(/\*\*/g,"");
const rich=t=>String(t).replace(/</g,"&lt;").replace(/\{([scatb]):([^}]*)\}/g,(m,c,x)=>`<tspan fill="${C(c)}">${x}</tspan>`).replace(/\*\*/g,"");
const wide=t=>[...plain(t)].reduce((n,ch)=>n+(/[ilIj.,:;'| ()\[\]]/.test(ch)?.33:/[mwMWΔ]/.test(ch)?.85:/[A-Z0-9+−=<>≤≥±×÷θπ√]/.test(ch)?.6:.54),0);
const T=(x,y,t,c=W,z=20,an="middle")=>TXT(x.toFixed(1),y.toFixed(1),rich(t),C(c),z,an);
const fit=(t,w,z)=>Math.min(z,w/Math.max(1,wide(t)));
const arrow=(x1,y1,x2,y2,c,w=4,d="")=>{const a=Math.atan2(y2-y1,x2-x1),h=6+w*1.7,p=k=>`${(x2-h*Math.cos(a+k)).toFixed(1)} ${(y2-h*Math.sin(a+k)).toFixed(1)}`;return LN(x1,y1,x2,y2,c,w,d)+`<path d="M${p(.5)}L${x2} ${y2}L${p(-.5)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`};
let uid=0;

/* Triangle. rt:[across, up] is a right triangle with θ at A. sas:[b, A°, c] is any triangle. pts gives the corners directly.
   sl = side labels, al = angle labels, hi = thick sides, dim = faded sides, name = corner letters */
kinds.tri=o=>{
  let P=o.pts||(o.rt?[[0,0],[o.rt[0],o.rt[1]],[o.rt[0],0]]:(()=>{const [b,A,c]=o.sas,g=rad(A);return [[0,0],[c,0],[b*Math.cos(g),b*Math.sin(g)]]})());
  const box=o.box||P,xs=box.map(p=>p[0]),ys=box.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),k=Math.min((o.w||216)/(x1-x0||1),(o.h||172)/(y1-y0||1)),M=p=>[(p[0]-(x0+x1)/2)*k,-(p[1]-(y0+y1)/2)*k];
  P=P.map(M);const [A,B,Q]=P,cx=(A[0]+B[0]+Q[0])/3,cy=(A[1]+B[1]+Q[1])/3,sl=o.sl||{},al=o.al||{},hi=o.hi||[],dim=o.dim||[],col={a:COL.sin,b:COL.cos,c:o.rt?W:COL.tan,...(o.col||{})},f=o.f||20;let s="";
  const side={a:[B,Q],b:[A,Q],c:[A,B]};
  if(o.fill!==0)s+=`<path d="M${A}L${B}L${Q}Z" fill="${C(o.fill||"w")}" opacity=".08"/>`;
  const ang=(v,p,q0,t,n)=>{const a1=Math.atan2(p[1]-v[1],p[0]-v[0]),a2=Math.atan2(q0[1]-v[1],q0[0]-v[0]);let d=a2-a1;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;const deg=Math.abs(d)*180/Math.PI,r=o.ar||26,u=[Math.cos(a1),Math.sin(a1)],w=[Math.cos(a2),Math.sin(a2)],on=t!==undefined;
    if(Math.abs(deg-90)<.01)s+=`<path d="M${v[0]+u[0]*15} ${v[1]+u[1]*15}L${v[0]+(u[0]+w[0])*15} ${v[1]+(u[1]+w[1])*15}L${v[0]+w[0]*15} ${v[1]+w[1]*15}" fill="none" stroke="${G}" stroke-width="2.5"/>`;
    else if(on)s+=`<path d="M${v[0]+u[0]*r} ${v[1]+u[1]*r}A${r} ${r} 0 0 ${d>0?1:0} ${v[0]+w[0]*r} ${v[1]+w[1]*r}" fill="none" stroke="${COL.ang}" stroke-width="4.5" stroke-linecap="round"/>`;
    if(on&&t){const m=a1+d/2,q=Math.min(84,r+Math.max(17,wide(t)*f*.42/Math.max(.2,Math.sin(Math.abs(d)/2))*.62+7));const reach=Math.min(Math.hypot(p[0]-v[0],p[1]-v[1]),Math.hypot(q0[0]-v[0],q0[1]-v[1])),out=q>reach*(o.reach||.5)&&!o.name,z=out?-(15+wide(t)*f*.32*Math.abs(Math.cos(m))+3):q;s+=T(v[0]+z*Math.cos(m),v[1]+z*Math.sin(m)+f*.35,t,"a",f)}
    if(o.name){const m=a1+d/2+Math.PI;s+=T(v[0]+17*Math.cos(m),v[1]+17*Math.sin(m)+6,o.name[n],"g",17)}};
  for(const n of "abc"){const [p,q]=side[n];s+=`<g opacity="${dim.includes(n)?.35:1}">`+LN(...p,...q,C(col[n]),hi.includes(n)?8:o.thin?3:5)+"</g>"}
  ang(A,B,Q,al.A,0);ang(B,A,Q,al.B,1);ang(Q,A,B,al.C,2);
  for(const n of "abc")if(sl[n]){const [p,q]=side[n],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;let nx=q[1]-p[1],ny=p[0]-q[0];const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;if(nx*(mx-cx)+ny*(my-cy)<0){nx=-nx;ny=-ny}const w=wide(sl[n])*f/2,g=11+Math.abs(nx)*w+Math.abs(ny)*f*.4;s+=T(mx+nx*g,my+ny*g+f*.35,sl[n],col[n],f)}
  if(o.add)s+=o.add(P,k,M);
  return svg(o.vb||VB,s,o.alt||"Triangle")};

/* Graph. w = [xmin, xmax, ymin, ymax]. fx = curves {f or px/py, c, d(ash), from, to, fill}. xt/yt = ticks as [value, label] or a step. */
kinds.plot=o=>{
  const [a,b,c,d]=o.w,L=o.pad??-140,R=150,Tp=-116,Bt=108,t=o._t??1;let kx=(R-L)/(b-a),ky=(Bt-Tp)/(d-c),ox=L-a*kx,oy=Bt+c*ky;if(o.sq){const k=Math.min(kx,ky);kx=ky=k;ox=(L+R)/2-(a+b)/2*k;oy=(Tp+Bt)/2+(c+d)/2*k}
  const X=x=>ox+x*kx,Y=y=>oy-y*ky,id="p"+(++uid),y0=Math.max(Y(d),Math.min(Y(c),Y(0))),x0=Math.max(X(a),Math.min(X(b),X(0))),f=o.f||16;let s="",z="";
  const ticks=(q,lo,hi)=>q===undefined||q===0?[]:Array.isArray(q)?q.map(v=>Array.isArray(v)?v:[v,K.minus(v)]):(()=>{const r=[];for(let v=Math.ceil(lo/q)*q;v<=hi+1e-9;v+=q){v=Math.round(v*1e6)/1e6;if(v)r.push([v,K.minus(v)])}return r})(),xt=ticks(o.xt,a,b).filter(v=>v[0]>=a&&v[0]<=b),yt=ticks(o.yt,c,d).filter(v=>v[0]>=c&&v[0]<=d);
  /* number labels step aside when a named point or note needs the space */
  const bx=(x,y,l,z,an="middle")=>{const w=wide(l)*z;return [an==="end"?x-w:an==="start"?x:x-w/2,y-z*.8,w,z]},taken=t<1?[]:[...(o.pts||[]).filter(p=>p[2]).map(([x,y,l,,dx=0,dy=-15])=>bx(X(x)+dx,Y(y)+dy,l,o.pf||18,dx>12?"start":dx<-12?"end":"middle")),...(o.txt||[]).filter(q=>String(q[2]).trim()).map(([x,y,l,,z,an])=>bx(X(x),Y(y)+6,l,z||18,an))],free=q=>!taken.some(k=>Math.min(q[0]+q[2],k[0]+k[2])-Math.max(q[0],k[0])>-2&&Math.min(q[1]+q[3],k[1]+k[3])-Math.max(q[1],k[1])>-1);
  if(o.grid!==0)s+=xt.map(([v])=>LN(X(v),Y(c),X(v),Y(d),"#fff",1,'opacity=".12"')).join("")+yt.map(([v])=>LN(X(a),Y(v),X(b),Y(v),"#fff",1,'opacity=".12"')).join("");
  if(o.rings)s+=o.rings.map(r=>`<circle cx="${X(0)}" cy="${Y(0)}" r="${r*kx}" fill="none" stroke="#fff" opacity=".25"/>`).join("");
  for(const [p,cl,al] of o.poly||[])z+=`<path d="M${p.map(q=>X(q[0]).toFixed(1)+" "+Y(q[1]).toFixed(1)).join("L")}Z" fill="${C(cl)}" opacity="${al||.25}"/>`;
  s+=LN(X(a),y0,X(b),y0,COL.line,2)+LN(x0,Y(c),x0,Y(d),COL.line,2);
  for(const g of o.fx||[]){const lo=g.from??(g.px?0:a),hi0=g.to??(g.px?2*Math.PI:b),hi=lo+(hi0-lo)*t,n=g.n||220;let p="",pen=0,py=0;
    for(let i=0;i<=n;i++){const u=lo+(hi-lo)*i/n,x=g.px?g.px(u):u,y=g.px?g.py(u):g.f(u);if(!isFinite(y)||!isFinite(x)||Math.abs(y)>1e5||(pen&&!g.px&&!g.jump&&Math.abs(y-py)>(d-c)*.9&&y*py<0)){pen=0;continue}const yc=g.px?y:Math.max(c-(d-c)*3,Math.min(d+(d-c)*3,y));p+=(pen?"L":"M")+X(x).toFixed(1)+" "+Y(yc).toFixed(1);pen=1;py=y}
    if(g.fill!==undefined&&!g.px)z+=`<path d="${p}L${X(hi)} ${Y(g.fill)}L${X(lo)} ${Y(g.fill)}Z" fill="${C(g.c)}" opacity=".2"/>`;
    z+=`<path d="${p}" fill="none" stroke="${C(g.c)}" stroke-width="${g.w||4.5}" opacity="${g.o||1}" stroke-linejoin="round" stroke-linecap="round" ${g.d?'stroke-dasharray="7 8"':""}/>`}
  s+=`<clipPath id="${id}"><rect x="${X(a)-3}" y="${Y(d)-3}" width="${(b-a)*kx+6}" height="${(d-c)*ky+6}"/></clipPath><g clip-path="url(#${id})">${z}</g>`;
  s+=xt.map(([v,l])=>LN(X(v),y0-3,X(v),y0+3,G,2)+(l&&free(bx(X(v),(o.xlow?Y(c):y0)+f+3,l,f))?T(X(v),(o.xlow?Y(c):y0)+f+3,l,G,f):"")).join("")+yt.map(([v,l])=>LN(x0-3,Y(v),x0+3,Y(v),G,2)+(l&&free(bx(x0-7,Y(v)+f*.35,l,f,"end"))?T(x0-7,Y(v)+f*.35,l,G,f,"end"):"")).join("");
  for(const [x1,y1,x2,y2,cl,st,w] of o.seg||[])s+=st==="arrow"?arrow(X(x1),Y(y1),X(x2),Y(y2),C(cl),w||4):LN(X(x1),Y(y1),X(x2),Y(y2),C(cl),w||(st?2.5:4.5),st?'stroke-dasharray="6 7"':"");
  if(o.xl)s+=T(X(b),y0-9,o.xl,"g",f,"end");if(o.yl)s+=T(x0+8,Y(d)+f*.7,o.yl,"g",f,"start");
  if(t===1){for(const [x,y,l,cl,dx=0,dy=-15,open] of o.pts||[])s+=`<circle cx="${X(x)}" cy="${Y(y)}" r="7" fill="${open?"#000":C(cl)}" stroke="${open?C(cl):"#000"}" stroke-width="${open?3:2}"/>`+(l?T(X(x)+dx,Y(y)+dy,l,cl||"w",o.pf||18,dx>12?"start":dx<-12?"end":"middle"):"");
    for(const [x,y,l,cl,sz,an] of o.txt||[])s+=T(X(x),Y(y)+6,l,cl,sz||18,an)}
  return svg(o.vb||VB,s,o.alt||"Graph")};

/* Lines of math. lines = strings, or [string, small note]. hi = the line that matters. */
kinds.eq=o=>{const n=o.lines.length,h=Math.min(62,236/n),top=-(n-1)*h/2,ls=o.lines.map(l=>Array.isArray(l)?l:[l]),z=Math.min(o.f||40,h*.72,...ls.map(l=>fit(l[0],l[1]?238:318,60)));let s="";
  ls.forEach(([t,note],i)=>{const y=top+i*h,on=o.hi===undefined||o.hi===i;if(o.hi===i&&n>1)s+=`<rect x="-168" y="${y-h*.46}" width="336" height="${h*.92}" rx="12" fill="#fff" opacity=".1"/>`;s+=`<g opacity="${on?1:.5}">`+T(note?-34:0,y+z*.34,t,"w",z)+(note?T(166,y+7,note,"a",fit(note,82,18),"end"):"")+"</g>"});
  return svg(VB,s,ls.map(l=>plain(l[0])).join(", "))};

/* Matrices and tables. ms = matrices and signs in a row; hr/hc/cell color rows, columns or cells of matrix number i. tb:1 draws a table with a header row. */
kinds.grid=o=>{const ms=o.ms||[{m:o.m,hr:o.hr,hc:o.hc,cell:o.cell,tb:o.tb,l:o.l}],q=ms.map(x=>typeof x==="string"?{sign:x}:Array.isArray(x)?{m:x}:x);let z=o.f||26,wd;
  const size=()=>{wd=q.map(x=>x.sign?wide(x.sign)*z+16:(x.cw=x.m[0].map((_,j)=>Math.max(...x.m.map(r=>wide(r[j])))*z+z*.7)).reduce((a,b)=>a+b,0)+(x.tb?0:14));return wd.reduce((a,b)=>a+b,0)};while(size()>330&&z>9)z-=1;const rows=Math.max(...q.map(x=>x.m?x.m.length:1));z=Math.min(z,232/(rows*1.5));let x0=-size()/2,s="";
  q.forEach((x,i)=>{if(x.sign)s+=T(x0+wd[i]/2,z*.35,x.sign,"w",z);else{const rh=z*1.5,H=rh*x.m.length,y0=-H/2,pad=x.tb?0:7;
      (x.hr||[]).forEach(([r,c])=>s+=`<rect x="${x0+pad}" y="${y0+r*rh}" width="${wd[i]-2*pad}" height="${rh}" rx="7" fill="${C(c)}" opacity=".28"/>`);(x.hc||[]).forEach(([k,c])=>{const l=x.cw.slice(0,k).reduce((a,b)=>a+b,0);s+=`<rect x="${x0+pad+l}" y="${y0}" width="${x.cw[k]}" height="${H}" rx="7" fill="${C(c)}" opacity=".28"/>`});
      let y=y0;x.m.forEach((r,ri)=>{let l=x0+pad;r.forEach((v,j)=>{const cl=(x.cell||{})[ri+","+j];if(cl)s+=`<rect x="${l+1}" y="${y+1}" width="${x.cw[j]-2}" height="${rh-2}" rx="6" fill="${C(cl)}" opacity=".32"/>`;s+=T(l+x.cw[j]/2,y+rh*.5+z*.35,v,x.tb&&!ri?"g":"w",x.tb&&!ri?z*.85:z);l+=x.cw[j]});y+=rh;if(x.tb&&ri<x.m.length-1)s+=LN(x0,y,x0+wd[i],y,"#fff",ri?1:2,`opacity="${ri?.2:.6}"`)});
      if(!x.tb)s+=`<path d="M${x0+9} ${y0-3}H${x0+2}V${y0+H+3}H${x0+9}M${x0+wd[i]-9} ${y0-3}H${x0+wd[i]-2}V${y0+H+3}H${x0+wd[i]-9}" fill="none" stroke="${W}" stroke-width="2.5"/>`;
      if(x.l)s+=T(x0+wd[i]/2,y0-14,x.l,"g",17)}x0+=wd[i]});
  return svg(VB,s,o.alt||"Rows and columns of numbers")};

/* Number line. pts = [value, label, color, open]. rays = [from, to, color]. hops = [from, to, label, color]. */
kinds.nline=o=>{const [a,b]=o.w,st=o.step||1,X=v=>-150+(v-a)*300/(b-a),y=o.hops?40:10;let s=arrow(0,y,164,y,"#9a9da6",2.5)+arrow(0,y,-164,y,"#9a9da6",2.5);
  for(let v=Math.ceil(a/st)*st;v<=b+1e-9;v+=st){v=Math.round(v*1e6)/1e6;s+=LN(X(v),y-7,X(v),y+7,G,2)+T(X(v),y+31,o.lab?o.lab(v):K.minus(v),G,o.f||17)}
  for(const [p,q,c] of o.rays||[])s+=(q===Infinity?arrow(X(p),y,162,y,C(c),8):p===-Infinity?arrow(X(q),y,-162,y,C(c),8):LN(X(p),y,X(q),y,C(c),9));
  for(const [p,q,l,c] of o.hops||[]){const m=(X(p)+X(q))/2,h=Math.min(120,Math.abs(X(q)-X(p))*.7+22);s+=`<path d="M${X(p)} ${y-9}Q${m} ${y-9-h} ${X(q)} ${y-9}" fill="none" stroke="${C(c)}" stroke-width="4.5" stroke-linecap="round"/>`+arrow(X(q)-(X(q)-m)*.05,y-9-h*.09,X(q),y-9,C(c),4.5)+T(m,y-h*.5-22,l,c,20)}
  for(const [v,l,c,open] of o.pts||[])s+=`<circle cx="${X(v)}" cy="${y}" r="10" fill="${open?"#000":C(c)}" stroke="${open?C(c):"#000"}" stroke-width="${open?4:2}"/>`+(l?T(X(v),y-20,l,c,20):"");
  if(o.t)s+=T(0,-98,o.t,"w",fit(o.t,320,30));return svg(VB,s,o.alt||"Number line")};

/* Bars or coin stacks. b = [label, [[value, color], ...], label on top] */
kinds.bars=o=>{const n=o.b.length,max=o.max||Math.max(...o.b.map(b=>b[1].reduce((x,y)=>x+y[0],0)))*1.08||1,w=Math.min(o.bw||72,300/n*.72),gap=300/n,k=(o.t?172:196)/max,f=o.f||Math.min(20,gap*.4);let s=LN(-158,96,158,96,"#8d9098",2.5);
  o.b.forEach(([l,parts,top],i)=>{let y=96;const x=-150+gap*(i+.5);for(const [v,c] of parts){const h=v*k;if(h>0){s+=`<rect x="${x-w/2}" y="${y-h}" width="${w}" height="${Math.max(.8,h-(h>6?1.5:0))}" rx="${Math.min(4,h/3)}" fill="${C(c)}"/>`;y-=h}}if(top)s+=T(x,y-8,top,"w",fit(top,gap*.98,f));if(l)s+=T(x,96+f+5,l,G,fit(l,gap*.96,f))});
  if(o.line!==undefined)s+=LN(-158,96-o.line*k,158,96-o.line*k,C(o.lc||"a"),3,'stroke-dasharray="8 7"')+(o.ll?T(-156,96-o.line*k-9,o.ll,o.lc||"a",18,"start"):"");
  if(o.t)s+=T(0,-116,o.t,"w",fit(o.t,320,24));return svg(VB,s,o.alt||"Bars: "+o.b.map(b=>b[0]+" "+(b[2]||"")).join(", "))};

/* Function machine */
kinds.machine=o=>{const r=o.rev,c=r?COL.tan:COL.ang,ry=o.y||0;return svg(VB,`<rect x="-78" y="-58" width="156" height="116" rx="22" fill="#1c1e23" stroke="${c}" stroke-width="4"/><circle cx="-50" cy="-38" r="5" fill="${c}"/><circle cx="50" cy="-38" r="5" fill="${c}"/>`+T(0,9,o.rule,"w",fit(o.rule,140,30))+(o.name?T(0,-84,o.name,r?"t":"a",22):"")+(r?arrow(126,34,88,34,C("s"),5)+arrow(-88,34,-126,34,C("c"),5):arrow(-126,34,-88,34,C("c"),5)+arrow(88,34,126,34,C("s"),5))+T(-124,12,o.in,"c",fit(o.in,84,32))+T(124,12,o.out,"s",fit(o.out,84,32))+T(-124,70,o.il||(r?"out":"in"),"g",17)+T(124,70,o.ol||(r?"in":"out"),"g",17),"Function machine")};

/* Timeline of money. at = [time, label, color, size 0..1, below]. arcs = [from, to, label, color] */
kinds.time=o=>{const n=o.n,X=v=>-138+v*276/n,y=o.y??56;let s=arrow(-150,y,164,y,"#9a9da6",3);const every=o.every||(n>8?Math.ceil(n/6):1);for(let i=0;i<=n;i++)s+=LN(X(i),y-6,X(i),y+6,G,2)+(i%every===0?T(X(i),y+28,o.lab?o.lab(i):i,G,17):"");
  for(const [v,l,c,z=.6] of o.at||[]){const r=12+z*26;s+=`<circle cx="${X(v)}" cy="${y-r-9}" r="${r}" fill="${C(c)}" opacity=".92"/>`+(l?T(X(v),y-2*r-18,l,c,o.f||19):"")}
  for(const [p,q,l,c] of o.arcs||[]){const m=(X(p)+X(q))/2,h=o.h||150;s+=`<path d="M${X(p)} ${y-70}Q${m} ${y-70-h*.62} ${X(q)} ${y-70}" fill="none" stroke="${C(c)}" stroke-width="4"/>`+arrow(X(q)-(X(q)-m)*.08,y-70-h*.1,X(q),y-68,C(c),4)+T(m,y-76-h*.34,l,c,20)}
  if(o.u)s+=T(0,y+58,o.u,"g",18);return svg(VB,s,o.alt||"Timeline")};

/* Pie or spinner. p = [share, color, label]. needle in degrees */
kinds.pie=o=>{const tot=o.p.reduce((x,y)=>x+y[0],0);let a=90,s="";for(const [v,c,l] of o.p){const e=a-v/tot*360,big=v/tot>.5?1:0,q=t=>`${100*Math.cos(rad(t))} ${-100*Math.sin(rad(t))}`;s+=v===tot?`<circle r="100" fill="${C(c)}" stroke="#000" stroke-width="3"/>`:`<path d="M0 0L${q(a)}A100 100 0 ${big} 1 ${q(e)}Z" fill="${C(c)}" stroke="#000" stroke-width="3"/>`;if(l){const m=rad((a+e)/2);s+=T(62*Math.cos(m),-62*Math.sin(m)+7,l,"w",o.f||20)}a=e}
  if(o.needle!==undefined)s+=arrow(0,0,80*Math.cos(rad(o.needle)),-80*Math.sin(rad(o.needle)),W,6)+'<circle r="8" fill="#fff"/>';return svg(VB,`<g transform="translate(${o.x||0} 6)">${s}</g>`+(o.t?T(0,-116,o.t,"w",fit(o.t,320,22)):""),o.alt||"Circle split into shares")};

/* Pizza slice: arc length and area. wrap:1 colors the edge in radius-long pieces. */
kinds.sector=o=>{const R=o.R||96,A=o.a,a=rad(A),q=(t,r=R)=>[r*Math.cos(t),-r*Math.sin(t)],big=A>180?1:0,f=o.f||20;let s=`<circle r="${R}" fill="none" stroke="#fff" stroke-width="2" opacity=".4"/>`;
  if(o.fill)s+=A>=360?`<circle r="${R}" fill="${C(o.fill)}" opacity=".35"/>`:`<path d="M0 0L${R} 0A${R} ${R} 0 ${big} 0 ${q(a)}Z" fill="${C(o.fill)}" opacity=".35"/>`;
  s+=LN(0,0,R,0,W,o.rhi?7:4)+LN(0,0,...q(a),W,4);
  if(o.wrap){const cs=["s","c","t"];for(let i=0;i<Math.ceil(a-1e-6);i++){const e=Math.min(a,i+1);s+=`<path d="M${q(i)}A${R} ${R} 0 0 0 ${q(e)}" fill="none" stroke="${C(cs[i%3])}" stroke-width="9"/>`+(e-i>.55&&o.wrap!==2?T(...((p)=>[p[0],p[1]+7])(q((i+e)/2,R+21)),o.wl||"r",cs[i%3],f):"")}}
  else if(!o.noarc)s+=A>=360?`<circle r="${R}" fill="none" stroke="${C(o.ac||"s")}" stroke-width="8"/>`:`<path d="M${R} 0A${R} ${R} 0 ${big} 0 ${q(a)}" fill="none" stroke="${C(o.ac||"s")}" stroke-width="8"/>`;
  s+=`<path d="M30 0A30 30 0 ${big} 0 ${q(a,30)}" fill="none" stroke="${COL.ang}" stroke-width="4.5"/>`;
  if(o.al){const p=q(a/2,o.fill&&o.ar?0:58);s+=T(p[0],p[1]+7,o.al,"a",f)}if(o.rl)s+=T(R/2,24,o.rl,"w",f);if(o.sl){const p=q(a/2,R+16+Math.abs(Math.cos(a/2))*wide(o.sl)*f/2);s+=T(p[0],p[1]+7,o.sl,o.ac||"s",f)}if(o.ml){const p=q(a/2,R*.66);s+=T(p[0],p[1]+7,o.ml,o.fill,f)}
  return svg(o.vb||VB,s,`Slice of a circle, ${A} degrees`)};

/* Two pictures side by side, with an optional sign between */
kinds.duo=o=>svg(VB,o.two.map((g,i)=>`<svg overflow="visible" x="${i?4:-172}" y="${-84+(o.dy||0)}" width="168" height="${168}" viewBox="${g.vb||(K.figVB[g.k||"circle"]||VB)}">${K.fig({...g,f:g.f||(["circle","tri","sector",undefined].includes(g.k)?27:undefined)}).replace(/^<svg[^>]*>|<\/svg>$/g,"")}</svg>`+(o.tl?T(i?88:-88,-98,o.tl[i],o.tc?o.tc[i]:"w",fit(o.tl[i],164,22)):"")).join("")+(o.mid?T(0,8,o.mid,"w",30):""),o.alt||"Two pictures side by side");
K.figVB={circle:"-124 -124 248 248",tri:"-140 -140 280 280",sector:"-128 -128 256 256",plot:"-160 -140 320 280",wheel:"-250 -280 500 292",wave:"-185 -138 370 266"};
kinds.raw=o=>svg(o.vb||VB,o.s,o.alt||"Drawing");

Object.assign(K,{T,LNc:(x1,y1,x2,y2,c,w,e)=>LN(x1,y1,x2,y2,C(c),w,e),arrow:(x1,y1,x2,y2,c,w,d)=>arrow(x1,y1,x2,y2,C(c),w,d),C,plain,
  /* number helpers used by the lessons */
  r:(x,n=2)=>K.minus(+(+x).toFixed(n)+0||0),fx:(x,n=2)=>K.minus((Math.abs(x)<.5*10**-n?0:x).toFixed(n)),money:(x,n=2)=>(x<0?"−":"")+"$"+Math.abs(x).toFixed(n).replace(/\B(?=(\d{3})+(?!\d))/g,","),
  int:(rng,a,b)=>a+Math.floor(rng()*(b-a+1)),deg:x=>x*180/Math.PI,
  /* wrong answers that are clearly different from the right one: K.far(right, [others], write) */
  far:(v,a,w=String,gap=.04)=>{const o=[],s=[v];for(const x of a)if(isFinite(x)&&s.every(y=>Math.abs(x-y)>gap*Math.max(1e-9,Math.abs(y),Math.abs(x)))){s.push(x);o.push(w(x))}for(let k=1;o.length<3;k++){const x=v*(1+.17*k)+(v?0:k);if(s.every(y=>Math.abs(x-y)>gap*Math.abs(y))){s.push(x);o.push(w(x))}}return o},
  /* a number with its sign, for writing things like x + 3 or x − 3 */
  sg:(x,first)=>x<0?(first?"−":"− ")+Math.abs(x):(first?"":"+ ")+x,
  frac:(n,d)=>{if(d<0){n=-n;d=-d}const g=(function h(a,b){return b?h(b,a%b):a})(Math.abs(n),d)||1;n/=g;d/=g;return (n<0?"−":"")+Math.abs(n)+(d===1?"":"/"+d)},
  /* square root in simplest form: 12 -> 2√3 */
  root:n=>{let o=1;for(let i=2;i*i<=n;i++)while(n%(i*i)===0){n/=i*i;o*=i}return n===1?String(o):(o===1?"":o)+"√"+n}});
})();

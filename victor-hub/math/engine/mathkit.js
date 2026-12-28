/* Shared math and small pictures. Every lesson draws its flat diagrams through MathKit.fig(). */
"use strict";
window.MathKit=(()=>{
const COL={sin:"#5aa8f0",cos:"#ffb23e",ang:"#63d68b",tan:"#b79bf5",rad:"#ffffff",bad:"#ff8a7a",line:"#777b84",dim:"#8d9098"};
const TAU=Math.PI*2, rad=d=>d*Math.PI/180;
const still=matchMedia("(prefers-reduced-motion: reduce)").matches||new URLSearchParams(location.search).has("still");
const minus=s=>String(s).replace("-","−");
const EXACT=[[0,"0"],[.5,"1/2"],[Math.SQRT1_2,"√2/2"],[Math.sqrt(3)/2,"√3/2"],[1,"1"]];
/* sin or cos of d degrees, as an exact fraction when there is one */
function exact(d,fn){const v=Math[fn](rad(d)),a=Math.abs(v);for(const [x,t] of EXACT)if(Math.abs(a-x)<1e-9)return (x&&v<0?"−":"")+t;return minus(v.toFixed(2))}
const point=d=>`(${exact(d,"cos")}, ${exact(d,"sin")})`;
const gcd=(a,b)=>b?gcd(b,a%b):a;
/* 150 -> 5π/6 */
function radName(d){if(!d)return "0";const g=gcd(Math.abs(d),180),n=d/g,k=180/g;return (n<0?"−":"")+(Math.abs(n)===1?"":Math.abs(n))+"π"+(k===1?"":"/"+k)}
const KEY=[];for(let d=0;d<360;d+=15)if(d%30===0||d%45===0)KEY.push(d);
const quadrant=d=>{d=((d%360)+360)%360;return d%90===0?0:Math.floor(d/90)+1};
const refAngle=d=>{d=((d%360)+360)%360;return Math.min(d%180,180-d%180)};
const pick=(a,rng=Math.random)=>a[Math.floor(rng()*a.length)];
const shuffle=(a,rng=Math.random)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* Right answer plus wrong ones, mixed, never a duplicate */
const options=(right,pool,n=4,rng=Math.random)=>shuffle([right,...shuffle([...new Set(pool)].filter(x=>x!==right),rng).slice(0,n-1)],rng);
/* Content markup: {s:sine} {c:cosine} {a:angle} {t:tangent} and **bold** */
const fmt=s=>String(s).replace(/\{([scatb]):([^}]*)\}/g,'<span class="$1">$2</span>').replace(/\*\*(.+?)\*\*/g,"<b>$1</b>");

const TXT=(x,y,t,c,z=20,an="middle")=>`<text x="${x}" y="${y}" fill="${c}" font-size="${z}" font-weight="700" text-anchor="${an}" paint-order="stroke" stroke="#000" stroke-width="5" stroke-linejoin="round">${t}</text>`;
const LN=(x1,y1,x2,y2,c,w=2,e="")=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${e}/>`;
const svg=(vb,s,alt)=>`<svg viewBox="${vb}" role="img" aria-label="${alt}">${s}</svg>`;

/* Circle diagram. a = degrees, show = which parts, R = drawn radius (100 means 1) */
function circle(o){
  const R=o.R||100,A=o.a??40,a=rad(A),x=R*Math.cos(a),y=-R*Math.sin(a),f=o.f||20,has=k=>(o.show||[]).includes(k),neg=A<0;let s="";
  if(o.quad)s+=`<path d="M0 0H${o.quad===1||o.quad===4?R:-R}A${R} ${R} 0 0 ${o.quad===1||o.quad===3?0:1} 0 ${o.quad<3?-R:R}Z" fill="#fff" opacity=".15"/>`;
  s+=LN(-128,0,128,0,COL.line,1.5)+LN(0,-128,0,128,COL.line,1.5);
  if(R!==100)s+=`<circle r="100" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 6" opacity=".6"/>`;
  s+=`<circle r="${R}" fill="none" stroke="#fff" stroke-width="${has("circle")?6:2.2}" opacity="${has("circle")?1:.78}"/>`;
  if(o.stops)s+=KEY.map(d=>{const g=rad(d);return `<circle data-stop="${d}" cx="${100*Math.cos(g)}" cy="${-100*Math.sin(g)}" r="7" fill="#9a9da6" stroke="#000" stroke-width="2" style="cursor:pointer"/>`}).join("");
  if(o.quads)s+=[[55,-48,"1"],[-55,-48,"2"],[-55,62,"3"],[55,62,"4"]].map(([px,py,n])=>TXT(px,py,n,"#fff",30)).join("");
  if(has("tan")){const t=100*Math.tan(a);s+=LN(100,-128,100,128,COL.line,1.5)+LN(0,0,100,-t,"#fff",2,'stroke-dasharray="5 6"')+LN(100,0,100,-t,COL.tan,7)+TXT(110,-t/2+7,"tan θ",COL.tan,f,"start")}
  if(has("arc")){const r=o.ar||34;s+=Math.abs(A)>360?`<path d="${Array.from({length:91},(_,i)=>{const q=a*i/90,z=r-10+i*.32;return (i?"L":"M")+(z*Math.cos(q)).toFixed(1)+" "+(-z*Math.sin(q)).toFixed(1)}).join("")}" fill="none" stroke="${COL.ang}" stroke-width="4.5" stroke-linecap="round"/>`:Math.abs(A)===360?`<circle r="${r}" fill="none" stroke="${COL.ang}" stroke-width="5"/>`:`<path d="M${r} 0A${r} ${r} 0 ${Math.abs(A)>180?1:0} ${neg?1:0} ${r*Math.cos(a)} ${-r*Math.sin(a)}" fill="none" stroke="${COL.ang}" stroke-width="5" stroke-linecap="round"/>`;
    if(o.al!==0){const m=Math.abs(A)>360?rad((((A%360)+360)%360)/2):a/2,q=r+27+Math.max(0,String(o.al||"").length-4)*4;s+=TXT(q*Math.cos(m),(A?-q*Math.sin(m)+7:-14),o.al||"θ",COL.ang,f)}}
  if(has("ref")){const r=30,g=Math.sign(x);s+=`<path d="M${g*r} 0A${r} ${r} 0 0 ${(g>0)===(y<0)?0:1} ${r*Math.cos(a)} ${-r*Math.sin(a)}" fill="${COL.ang}" fill-opacity=".25" stroke="${COL.ang}" stroke-width="4"/>`+TXT(g*57,y<0?-9:24,o.rl||refAngle(A)+"°",COL.ang,f)}
  if(has("cos"))s+=LN(0,0,x,0,COL.cos,8);
  if(has("sin"))s+=LN(x,0,x,y,COL.sin,8);
  if(!has("norad"))s+=LN(0,0,x,y,"#fff",has("radius")?6:3);
  if(has("cosl"))s+=TXT(x/2,y<0?27:-13,o.cl||"cos θ",COL.cos,f);
  if(has("sinl"))s+=TXT(x+(x<-1?-27:27),y/2+7,o.sl||"sin θ",COL.sin,f,x<-1?"end":"start");
  if(has("radl"))s+=TXT(x/2-(x<0?-14:14),y/2-9,o.rt||"1","#fff",f+4);
  if(has("ghost")){const g=rad(o.g),gx=R*Math.cos(g),gy=-R*Math.sin(g);s+=LN(0,0,gx,gy,COL.bad,3,'stroke-dasharray="7 6"')+`<path d="M${gx-9} ${gy-9}L${gx+9} ${gy+9}M${gx+9} ${gy-9}L${gx-9} ${gy+9}" stroke="${COL.bad}" stroke-width="5" stroke-linecap="round"/>`+(o.gt?TXT(gx+(gx<0?-16:16),gy+(gy<0?-8:22),o.gt,COL.bad,f,gx<0?"end":"start"):"")}
  s+=`<circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="#000" stroke-width="2"/>`;
  if(o.pt)s+=TXT(x+(x<-9?-14:x>9?14:0),y+(y<=0?-16:32),o.pt,"#fff",f,x<-9?"end":x>9?"start":"middle");
  return svg(o.vb||"-172 -140 344 280",s,o.alt||`Unit circle with the point at ${A} degrees`);
}
/* Ferris wheel. With r and h it is to scale in feet; without them it is the opening question. */
function wheel(o){
  const real=!!o.r,top=o.max||145,k=262/top,r=o.r||60,h=o.h||72,R=r*k,cy=-h*k,a=rad(o.a??50);let s=LN(-245,0,245,0,"#8d9098",3)+LN(0,cy,-R*.55,0,COL.dim,7)+LN(0,cy,R*.55,0,COL.dim,7)+`<circle cy="${cy}" r="${R}" fill="none" stroke="#c9ccd3" stroke-width="5"/>`;
  const z=Math.max(.55,Math.min(1,R/110));
  for(let i=0;i<12;i++){const b=a+i*TAU/12,x=R*Math.cos(b),y=cy-R*Math.sin(b),me=!i;s+=LN(0,cy,x,y,me?"#fff":"#6f737d",me?4:2)+`<path transform="translate(${x} ${y}) scale(${z})" d="M-13 5Q0 -13 13 5H12L8 21H-8L-12 5Z" fill="${me?"#fff":"#5d616b"}"/>`}
  const sx=R*Math.cos(a),sy=cy-R*Math.sin(a);
  s+=LN(-R-26,cy,R+60,cy,COL.dim,2,'stroke-dasharray="5 7"');
  const bar=(x,y1,y2,c,t)=>{const d=Math.sign(y2-y1);return Math.abs(y2-y1)<4?TXT(x+12,y1-8,t,c,22,"start"):LN(x,y1,x,y2,c,6)+`<path d="M${x-8} ${y2-d*11}L${x} ${y2}L${x+8} ${y2-d*11}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`+TXT(x+15,(y1+y2)/2+7,t,c,22,"start")};
  if(o.up!==undefined)s+=LN(sx,sy,R+40,sy,COL.sin,2,'stroke-dasharray="6 6"')+bar(R+40,cy,sy,COL.sin,o.up);
  if(o.center)s+=bar(-R-34,0,cy,"#d8dae0","")+TXT(-R-46,cy/2+7,o.center,"#d8dae0",22,"end");
  if(o.rim)s+=TXT(sx/2+(sx<0&&sy>cy?24:-18),(cy+sy)/2+(sx<0&&sy>cy?32:-12),o.rim,"#fff",22);
  if(o.high)s+=LN(sx,sy,R+40,sy,"#fff",2,'stroke-dasharray="6 6"')+bar(R+40,0,sy,"#fff",o.high);
  if(o.goal){const gy=-o.goal*k;s+=LN(-245,gy,245,gy,COL.ang,3,'stroke-dasharray="10 8"')+TXT(-243,gy-9,"goal "+o.goal+" ft",COL.ang,21,"start")}
  s+=`<circle cy="${cy}" r="8" fill="#fff"/>`;
  return svg("-250 -280 500 292",s,"Ferris wheel with your seat in white");
}
/* Flat wave: height or across, plotted against angle */
function wave(o){
  const X=d=>-140+d*280/360,Y=v=>-v*78,P=(fn,to)=>{let d="";for(let i=0;i<=to;i+=5)d+=(i?"L":"M")+X(i).toFixed(1)+" "+Y(Math[fn](rad(i))).toFixed(1);return d},fns=o.fn?[o.fn]:["sin","cos"];
  let s=LN(-140,0,150,0,COL.line,2)+LN(-140,-100,-140,100,COL.line,2)+[90,180,270,360].map(d=>LN(X(d),-4,X(d),4,"#b9bcc4",2)+TXT(X(d),118,d+"°","#c9ccd3",16)).join("")+TXT(-150,-72,"1","#c9ccd3",16,"end")+TXT(-150,84,"−1","#c9ccd3",16,"end");
  for(const f of fns)s+=`<path d="${P(f,360)}" fill="none" stroke="${COL[f]}" stroke-width="${o.a===undefined?5:2}" opacity="${o.a===undefined?1:.4}"/>`+(o.a!==undefined?`<path d="${P(f,o.a)}" fill="none" stroke="${COL[f]}" stroke-width="5"/>`+LN(X(o.a),0,X(o.a),Y(Math[f](rad(o.a))),COL[f],5)+`<circle cx="${X(o.a)}" cy="${Y(Math[f](rad(o.a)))}" r="8" fill="#fff"/>`:"");
  if(o.span)s+=LN(-140,-104,140,-104,COL.ang,4)+LN(-140,-112,-140,-96,COL.ang,4)+LN(140,-112,140,-96,COL.ang,4)+TXT(0,-114,o.span,COL.ang,20);
  return svg("-185 -138 370 266",s,"Wave graph");
}
/* Calculator screen, for the wrong-mode mistake */
function calc(o){const c=o.ok?COL.ang:COL.bad;return svg("-150 -120 300 240",`<rect x="-88" y="-114" width="176" height="228" rx="20" fill="#1c1e23" stroke="#c9ccd3" stroke-width="3"/><rect x="-70" y="-96" width="140" height="78" rx="9" fill="#000" stroke="${c}" stroke-width="3"/>`+TXT(-60,-74,o.mode,c,17,"start")+TXT(60,-56,"sin(30)","#c9ccd3",18,"end")+TXT(60,-29,o.out,"#fff",25,"end")+[0,1,2].map(r=>[0,1,2,3].map(q=>`<rect x="${-70+q*37}" y="${0+r*35}" width="29" height="25" rx="7" fill="#4a4e58"/>`).join("")).join(""),`Calculator in ${o.mode} mode showing ${o.out}`)}
/* Score ring: one slice per question */
function score(o){let s="";for(let i=0;i<o.of;i++){const g=6,a=rad(90-i*360/o.of-g/2),b=rad(90-(i+1)*360/o.of+g/2);s+=`<path d="M${95*Math.cos(a)} ${-95*Math.sin(a)}A95 95 0 0 1 ${95*Math.cos(b)} ${-95*Math.sin(b)}" fill="none" stroke="${i<o.n?COL.ang:"#4a4e58"}" stroke-width="22"/>`}return svg("-130 -120 260 240",s+TXT(0,17,`${o.n}/${o.of}`,"#fff",50),`Score ${o.n} of ${o.of}`)}
const kinds={circle,wheel,wave,calc,score};
const fig=o=>kinds[o.k||"circle"](o);
/* Draw a figure; circle and wheel figures sweep round to their angle */
function put(el,o,anim){el._run=(el._run||0)+1;const id=el._run;
  if(anim&&!still&&o.k==="plot"&&o.fx){const t0=performance.now(),go=t=>{if(el._run!==id||!el.isConnected)return;const p=Math.min(1,Math.max(.02,(t-t0)/900));el.innerHTML=fig({...o,_t:p<1?1-(1-p)**2:1});if(p<1)requestAnimationFrame(go)};requestAnimationFrame(go);el.innerHTML=fig({...o,_t:.02});return}
  if(!anim||still||o.a===undefined||!["circle","wheel","wave",undefined].includes(o.k)||!o.a){el.innerHTML=fig(o);return}
  const t0=performance.now(),end=o.k==="wave"?5:1,go=t=>{if(el._run!==id||!el.isConnected)return;const p=Math.min(1,Math.max(0,(t-t0)/900)),e=1-(1-p)**3;el.innerHTML=fig(p<1?{...o,a:Math.max(end,Math.round(Math.abs(o.a)*e))*Math.sign(o.a),al:o.al===0?0:o.al,cl:o.cl&&" ",sl:o.sl&&" ",rl:" ",pt:"",quad:0}:o);if(p<1)requestAnimationFrame(go)};requestAnimationFrame(go);el.innerHTML=fig({...o,a:end,cl:o.cl&&" ",sl:o.sl&&" ",rl:" ",pt:"",quad:0})}
return {COL,TAU,TXT,LN,svg,kinds,rad,still,minus,exact,point,radName,KEY,quadrant,refAngle,pick,shuffle,options,fmt,fig,put};
})();

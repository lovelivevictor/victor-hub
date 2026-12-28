/* Lesson 8: Reference angles */
LESSON((K)=>{
const {rad,pick,int,exact,refAngle,quadrant,minus,KEY}=K,FT={y:0,p:0,z:1.45,t:0},V={y:-24,p:16,z:1.35,t:0};
const P=(a,o=[],x={})=>({a,show:["ref",...o],...x}),Q=(a,al)=>({a,show:["arc"],al:al||a+"°"});
const tanX=d=>{const v=Math.tan(rad(d)),a=Math.abs(v);return (v<-1e-9?"−":"")+(a<1e-9?"0":Math.abs(a-1)<1e-9?"1":a<1?"√3/3":"√3")};
const rule=a=>["θ","180° − θ","θ − 180°","360° − θ"][quadrant(a)-1];
const col=f=>({sin:"s",cos:"c",tan:"t"})[f];
return {
id:"8",course:"trig",unit:2,title:"Reference angles",
hook:{t:"Do you need to memorize 360 angles?",q:"You know the first quarter turn. Can it give you all the others?",fig:{a:150,g:30,gt:"30°",show:["arc","ghost"],al:"150°"},
 lead:"A circle folds neatly in half, and in half again. Every angle has a small twin in the first quarter.",li:["Fold left onto right.","Fold bottom onto top.","The point lands on its twin."],key:"The small twin is called the reference angle."},
scene:{ctl:[{k:"a",label:"Angle θ",min:1,max:359,step:1,val:150},{k:"o",label:"Fold",min:0,max:1,step:.05,val:0,c:"t"}],anim:{k:"a",lo:1,hi:359,s:22,loop:1},flat:{y:0,p:0,z:1.45},
 views:[["Front",FT],["Tilted",V],["Side",{y:62,p:16,z:1.35,t:0}]],
 read:p=>{const a=Math.round(p.a),q=quadrant(a);return [["Angle θ",a+"°","a"],["Quadrant",q?"Q"+q:"on an axis",""],["Reference angle",q?refAngle(a)+"°":a%180===0?"0°":"90°","t"]]},
 draw(F,p,f){const a=p.a,c=Math.cos(rad(a)),s=Math.sin(rad(a)),R=refAngle(a)||(a%180?90:0),sx=c<0?-1:1,sy=s<0?-1:1,o=p.o;
  F.axes(1.4,1.35,1);F.curve(t=>[Math.cos(t),Math.sin(t),0],0,6.2832,"#fff",2,.7);
  F.arc([0,0,0],.2,0,a,"a",3,undefined,undefined,f==="spot"?1:.6);
  F.poly([[0,0,0],[c,0,0],[c,s,0]],"t",.18);F.seg([0,0,0],[c,0,0],"c",6);F.seg([c,0,0],[c,s,0],"s",6);F.seg([0,0,0],[c,s,0],"w",4);F.ball([c,s,0],8,"w");
  F.arc([0,0,0],.42,sx<0?180:0,sx<0?(sy<0?180+R:180-R):(sy<0?-R:R),"t",7,undefined,undefined,1,.25);const m=sx<0?180-sy*R/2:sy*R/2;if(f!=="spot")F.say([.68*Math.cos(rad(m)),.6*Math.sin(rad(m)),0],Math.round(R)+"°","t",0,0,"find",17);else F.say([.36*Math.cos(rad(a/2)),.36*Math.sin(rad(a/2)),0],"θ","a",0,0,"spot",18);
  if(f==="fold"){/* swing the triangle around the up-down axis, then around the flat axis */
   const h=sx<0?Math.min(1,o*(sy<0?2:1)):1,v=sy<0?Math.max(0,sx<0?o*2-1:o):1,w=sx<0?Math.PI*(1-h):0,u=sy<0?Math.PI*(1-v):0,X=Math.abs(c),Y=Math.abs(s),T=(x,y)=>{const zz=x*Math.sin(w),xx=x*Math.cos(w);return [xx,y*Math.cos(u),zz+y*Math.sin(u)]};
   if(o>.01){F.poly([[0,0,0],T(X,0),T(X,Y)],"t",.4,"t");F.ball(T(X,Y),7,"t")}F.ball([X,Y,0],6,"g");F.say([X,Y,0],Math.round(R)+"°","g",26,-10,"fold",15)}
  if(f==="mirror"){[[1,1],[-1,1],[-1,-1],[1,-1]].forEach(([i,j])=>{const x=i*Math.abs(c),y=j*Math.abs(s);F.seg([0,0,0],[x,y,0],"w",2,.6);F.poly([[0,0,0],[x,0,0],[x,y,0]],"t",.12);F.ball([x,y,0],6,"t");F.say([x,y,0],`(${i<0?"−":"+"}, ${j<0?"−":"+"})`,"w",i*34,-j*8,"mirror",14)})}
  if(f==="sign")F.say([c,s,0],`(${sx<0?"−":"+"}, ${sy<0?"−":"+"})`,"w",sx*38,-sy*6,"sign",17)}},
variables:[
 {sym:"θ",cls:"a",say:"THAY-tuh",name:"the original angle",mean:"Any angle, measured from the right side.",up:"The point moves counterclockwise.",down:"The point moves clockwise.",ctl:["θ",15,345,15,150],fig:v=>v%90?P(v,["cos","sin"]):Q(v),out:v=>`{a:${v}°} has reference angle {a:${v%90?refAngle(v):v%180?90:0}°}`},
 {sym:"θ′",cls:"a",say:"THAY-tuh prime",name:"the reference angle",mean:"The small angle between the end side and the flat axis. Never more than 90°.",up:"The end side is steeper.",down:"The end side is flatter.",ctl:["Reference angle",10,80,10,30],fig:v=>P(180-v),out:v=>`${180-v}°, ${180+v}° and ${360-v}° all share {a:${v}°}`}],
terms:[
 ["Reference angle","The small angle back to the flat axis.","The acute angle between the terminal side and the x-axis.",P(150)],["Acute","Less than 90°.","0° < θ′ < 90°",Q(40)],["Reflection","A flip, like a mirror image.","A mirror image across an axis.",{a:150,g:30,gt:"30°",show:["ghost"]}],["ASTC","Which functions are positive in each quadrant.","All, Sine, Tangent, Cosine.",{k:"raw",alt:"All, Sin, Tan, Cos",s:K.LNc(-140,0,140,0,"g",2)+K.LNc(0,-115,0,115,"g",2)+K.T(68,-48,"All","w",30)+K.T(-68,-48,"Sin","s",30)+K.T(-68,68,"Tan","t",30)+K.T(68,68,"Cos","c",30)}],["Exact value","The true value, with roots, not a rounded decimal.","Such as √3/2 instead of 0.87.",{k:"eq",lines:["{c:√3/2}","not 0.87"],hi:0}]],
steps:[
 {f:"spot",cam:FT,p:{a:150,o:0},t:"Look at where it stops",quick:"First find the quadrant of {a:θ}.",lead:"Turn to the angle and see which quarter you land in.",li:["0° to 90° is Q1. 90° to 180° is Q2.","180° to 270° is Q3. 270° to 360° is Q4.","150° lands in Q2."],key:"Step 1: which quadrant?",ctl:"Move {a:θ} past 90°, 180° or 270° to change quadrants.",
  d:[["Quadrant","Count counterclockwise.",{a:45,quads:true,show:["norad"]}]]},
 {f:"find",cam:FT,p:{a:150,o:0},t:"Measure back to the flat axis",quick:"The {t:purple} angle is the short way back to the x-axis.",lead:"Forget the long green turn. Look only at the small purple gap.",li:["Always go to the **x-axis**, never the y-axis.","It is always positive.","It is never more than 90°."],key:"Reference angle = shortest way back to the x-axis.",ctl:"As {a:θ} goes around, the purple angle grows and shrinks.",
  d:[["Reference angle","For 150°, the gap is 30°.",P(150)],["Another one","For 240°, the gap is 60°.",P(240)]]},
 {f:"fold",cam:V,p:{a:210,o:.5},anim:{k:"o",lo:0,hi:1,s:.45},t:"Fold it to the first quarter",quick:"Fold the triangle over. It lands on its Q1 twin.",lead:"Watch the purple triangle flip across the axes until it sits in the first quarter.",li:["The side lengths do not change.","Only left and right, or up and down, change.","So the trig values match, except for signs."],key:"Same triangle, same numbers. Only signs can differ.",ctl:"The “Fold” slider does the flipping.",
  d:[["Reflection","A mirror image.",{a:150,g:30,gt:"30°",show:["ghost"]}]]},
 {f:"mirror",cam:FT,p:{a:35,o:0},anim:{k:"a",lo:15,hi:75,s:10},t:"Four angles, one twin",quick:"Every reference angle has four homes, one in each quarter.",lead:"The four purple triangles are identical. Only their signs are different.",li:["Q1: θ′. Q2: 180° − θ′.","Q3: 180° + θ′.","Q4: 360° − θ′."],key:"Learn one triangle and you know four angles.",ctl:"Change the angle and all four move together.",
  d:[["Family of 30°","30°, 150°, 210° and 330°.",{k:"eq",lines:["30°   150°","210°   330°"]}]]},
 {f:"sign",cam:FT,p:{a:210,o:0},t:"Put the sign on",quick:"Use the Q1 value, then the quadrant’s sign.",lead:"The size comes from the twin. The sign comes from the quadrant.",li:["cos 210°: the twin is 30°.","cos 30° = √3/2.","Q3 is on the left, so cos 210° = **−√3/2**."],key:"Size from the twin. Sign from the quadrant.",ctl:"Crossing an axis flips one sign.",
  d:[["Q3 signs","Left and down are both negative.",{a:210,quad:3,show:["cos","sin","cosl","sinl"],cl:"−",sl:"−",f:28}]]}],
explore:{nav:"Families",t:"Reference angle families",x:"Three families cover every angle you need.",n:12,at:1,fig:i=>P([30,150,210,330,45,135,225,315,60,120,240,300][i],["cos","sin"]),say:i=>{const a=[30,150,210,330,45,135,225,315,60,120,240,300][i];return `{a:${a}°} → {t:${refAngle(a)}°}`},sub:i=>{const a=[30,150,210,330,45,135,225,315,60,120,240,300][i];return `Q${quadrant(a)}: {c:cos ${exact(a,"cos")}}, {s:sin ${exact(a,"sin")}}`}},
examples:[
 {t:"Find sin 225° without a calculator",lines:[
  ["Find the quadrant","225° is between 180° and 270°: Q3.",{a:225,quad:3,show:["arc"],al:"225°"}],["Find the twin",`225° − 180° = {t:${refAngle(225)}°}.`,P(225)],["Use Q1",`sin 45° = {s:${exact(45,"sin")}}.`,{a:45,show:["sin","sinl"],sl:exact(45,"sin")}],["Add the sign",`Q3 is below the axis: {s:${exact(225,"sin")}}.`,{a:225,show:["sin","sinl"],sl:exact(225,"sin")}]]},
 {t:"Find cos(−60°)",lines:[
  ["Turn clockwise","−60° lands in Q4, the same as 300°.",Q(-60,"−60°")],["Find the twin",`360° − 300° = {t:${refAngle(300)}°}.`,P(300)],["Use Q1",`cos 60° = {c:${exact(60,"cos")}}.`,{a:60,show:["cos","cosl"],cl:exact(60,"cos")}],["Add the sign",`Q4 is on the right, so it stays positive: {c:${exact(300,"cos")}}.`,{a:300,show:["cos","cosl"],cl:exact(300,"cos")}]]}],
mistakes:[
 ["Measuring to the y-axis","Always go back to the flat axis.","120° is 30° from the y-axis. That is not it.","120° is 60° from the x-axis.",{a:120,g:90,gt:"30°?",show:["ghost"]},P(120)],
 ["Forgetting the sign","The twin only gives the size.","cos 120° is not 1/2.",`cos 120° = {c:${exact(120,"cos")}}.`,{a:120,g:60,gt:"1/2?",show:["ghost"]},{a:120,show:["cos","cosl"],cl:exact(120,"cos")}],
 ["Subtracting from the wrong number","Q2 uses 180°. Q4 uses 360°.","180° − 300° is negative.","360° − 300° = 60°.",{k:"eq",lines:["180° − 300°","= {b:−120°}"]},P(300)]],
lab:{nav:"Twin lab",t:"Twin lab",x:"Turn to an angle with the goal reference angle in the goal quadrant.",ctl:[["q","− 90°","+ 90°",0,270,90,0],["d","− 5°","+ 5°",5,85,5,45]],goal:rng=>({r:5*int(rng,2,16),q:int(rng,2,4)}),fig:p=>P(p.q+p.d,["cos","sin"],{rl:" "}),say:(p,g)=>`Goal: {t:${g.r}°} in Q${g.q}`,note:p=>`θ = ${p.q+p.d}°`,ok:(p,g)=>{const a=p.q+p.d;return quadrant(a)===g.q&&refAngle(a)===g.r||(quadrant(a)!==g.q?`You are in Q${quadrant(a)}.`:`Your reference angle is ${refAngle(a)}°.`)},tip:k=>k==="q"?"A new quadrant.":"Watch the gap to the flat axis."},
practice:[
 rng=>{const a=int(rng,10,35)*10+pick([0,5],rng),t=a%90?a:a+5,R=refAngle(t);return {q:`What is the reference angle of ${t}°?`,right:R+"°",wrong:[90-R,180-R,Math.abs(t-180),360-t,Math.abs(t-90),R+10].filter(x=>x!==R&&x>0).map(x=>x+"°"),fig:Q(t),why:`Q${quadrant(t)}: ${rule(t).replace("θ",t+"°")} = {t:${R}°}.`,whyFig:P(t),test:o=>{const v=parseFloat(o);return v<=90&&Math.abs(Math.abs(Math.sin(rad(t)))-Math.sin(rad(v)))<1e-9}}},
 rng=>{const t=pick(KEY.filter(k=>k>90&&k%90),rng),f=pick(["sin","cos"],rng),R=exact(t,f);return {q:`What is ${f} ${t}°?`,right:R,wrong:["1/2","−1/2","√2/2","−√2/2","√3/2","−√3/2"],fig:P(t),why:`Twin ${refAngle(t)}°, Q${quadrant(t)}: {${col(f)}:${R}}.`,whyFig:{a:t,show:[f,f+"l"],cl:R,sl:R},test:o=>{const m=o.match(/(−?)(√?)(\d)\/(\d)/);return Math.abs((m[1]?-1:1)*(m[2]?Math.sqrt(m[3]):+m[3])/m[4]-Math[f](rad(t)))<1e-9}}},
 rng=>{const t=pick(KEY.filter(k=>k>90&&k%90),rng),R=tanX(t),val={"√3":Math.sqrt(3),"√3/3":Math.sqrt(3)/3,"1":1};return {q:`What is tan ${t}°?`,right:R,wrong:["1","−1","√3","−√3","√3/3","−√3/3"],fig:P(t),why:`tan ${refAngle(t)}° = ${tanX(refAngle(t))}, and tangent is ${Math.tan(rad(t))>0?"positive":"negative"} in Q${quadrant(t)}.`,whyFig:{a:t,show:["ref","cos","sin"]},test:o=>Math.abs((o[0]==="−"?-1:1)*val[o.replace("−","")]-Math.tan(rad(t)))<1e-9}}],
game:{t:"Find the twin",x:"Stop on the first-quarter twin of the angle that is called.",make:rng=>{const t=pick(KEY.filter(k=>k>90&&k%90),rng),g=refAngle(t);return {say:`Twin of {a:${t}°}`,lo:0,hi:90,step:5,start:0,target:g,tol:5,unit:"°",why:`${rule(t).replace("θ",t+"°")} = ${g}°.`,fig:v=>({a:v||.1,g:t,gt:t+"°",show:["ghost"]}),end:v=>({a:g,g:t,gt:t+"°",show:["ghost","ref"]})}}},
quiz:[
 ["What is the reference angle of 210°?",refAngle(210)+"°",["60°","−30°","210°"],Q(210),"210° − 180° = {t:30°}.",P(210)],
 ["Which axis do you measure to?","The x-axis",["The y-axis","The closest one"],Q(130),"Always the flat axis.",P(130)],
 ["What is cos 135°?",exact(135,"cos"),["√2/2","−1/2","−√3/2"],P(135),"Twin 45°, and Q2 is on the left.",{a:135,show:["cos","cosl"],cl:exact(135,"cos")}],
 ["Which angle has a reference angle of 60°?","300°",["210°","150°","330°"],{a:60,show:["arc"]},"360° − 300° = 60°.",P(300)],
 ["What is sin 330°?",exact(330,"sin"),["1/2","√3/2","−√3/2"],P(330),"Twin 30°, and Q4 is below the axis.",{a:330,show:["sin","sinl"],sl:exact(330,"sin")}]],
cards:[
 ["What is a reference angle?","The small angle back to the {t:x-axis}.",Q(150),P(150)],["Reference angle in Q2?","180° − θ",{a:140,quad:2,show:["arc"]},P(140)],["Reference angle in Q3?","θ − 180°",{a:230,quad:3,show:["arc"]},P(230)],["Reference angle in Q4?","360° − θ",{a:310,quad:4,show:["arc"]},P(310)],["The twin gives the size. What gives the sign?","The quadrant.",P(210),{a:210,quad:3,show:["cos","sin","cosl","sinl"],cl:"−",sl:"−",f:28}],["Which angles share 45°?","45°, 135°, 225°, 315°",P(45),{k:"eq",lines:["45°   135°","225°   315°"]}],["cos 240° = ?",`{c:${exact(240,"cos")}}`,P(240),{a:240,show:["cos","cosl"],cl:exact(240,"cos")}]],
end:{t:"One quarter gives you the whole circle",x:"Find the twin, then the sign.",fig:P(150,["cos","sin"])},
facts:[["225",refAngle(225),45],["300",refAngle(300),60]]
};});

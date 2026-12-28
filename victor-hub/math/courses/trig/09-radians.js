/* Lesson 9: Radians */
LESSON((K)=>{
const {rad,pick,int,radName,KEY,r}=K,deg=x=>x*180/Math.PI,ONE=180/Math.PI,FT={y:0,p:0,z:1.45,t:0},V={y:-18,p:44,z:1.4,t:0};
const wrap=(n,o={})=>({k:"sector",a:Math.min(359.9,n*ONE),wrap:1,...o}),A=(d,al)=>({a:d,show:["arc"],al:al??radName(d)}),two=(d)=>({k:"duo",two:[A(d,d+"°"),A(d)],mid:"="});
const radVal=s=>{if(s==="0")return 0;const m=s.match(/^(−?)(\d*)π(?:\/(\d+))?$/);return (m[1]?-1:1)*(+m[2]||1)*Math.PI/(+m[3]||1)};
return {
id:"9",course:"trig",unit:2,title:"Radians",
hook:{t:"Why 360?",q:"People chose 360 slices. Is there a way to measure turn using only the circle itself?",fig:{k:"sector",a:ONE,rl:"r",sl:"r",al:"?"},
 lead:"Take the radius off the circle like a piece of string. Lay it along the edge. How far around does it reach?",li:["The string is exactly one radius long.","Bent along the edge, it marks out a turn.","That turn is the same on every circle."],key:"One radius along the edge is one radian."},
scene:{ctl:[{k:"n",label:"Radians",min:0,max:6.28,step:.01,val:2},{k:"R",label:"Circle size",min:.6,max:1.2,step:.05,val:1,c:"w"}],anim:{k:"n",lo:0,hi:6.283,s:.62,wait:1400},flat:{y:0,p:0,z:1.45},
 views:[["Above",FT],["Tilted",V]],read:p=>[["Radians",p.n.toFixed(2),"a"],["Degrees",Math.round(deg(p.n))+"°","a"],["In terms of π",r(p.n/Math.PI)+" π","t"]],
 draw(F,p,f){const R=p.R,n=p.n,q=(t,z=R)=>[z*Math.cos(t),z*Math.sin(t),0],cs=["s","c","t"],H=.16;
  /* a round drum so the string has an edge to lie on */
  F.poly(Array.from({length:60},(_,i)=>[...q(i*Math.PI/30).slice(0,2),-H]),"w",.03,"#666");F.poly(Array.from({length:60},(_,i)=>q(i*Math.PI/30)),"w",.06,"#aaa");
  F.seg([0,0,0],q(0),f==="one"||f==="string"?"s":"w",f==="one"||f==="string"?7:3);F.seg([0,0,0],q(n),"w",4);F.arc([0,0,0],.3*R,0,deg(n),"a",5,undefined,undefined,1,.2);
  for(let i=0;i<Math.ceil(n-1e-6);i++){const e=Math.min(n,i+1),c=cs[i%3];const pts=Array.from({length:21},(_,k)=>q(i+(e-i)*k/20));F.poly([...pts,...pts.slice().reverse().map(v=>[v[0],v[1],-H])],c,.35);F.path(pts,c,8);if(i&&e-i>0)F.seg([0,0,0],q(i),"g",1.5,.5);if(e-i>.6&&f!=="convert")F.say(q((i+e)/2,R+.2),f==="string"?"r":String(i+1),c,0,0,"wrap",19)}
  if(f==="pi")F.say([0,-.34*R,0],n>=3.13?"π ≈ 3.14 radii":"half way = π","t",0,0,"pi",18);
  if(f==="convert")[[30,1],[45,1],[60,1],[90,1],[180,1],[270,1],[360,0]].forEach(([d,s])=>{const w=q(rad(d||.01),R);F.ball(w,5,deg(n)>=d-1?"a":"g");if(d<360)F.say(q(rad(d),R+.22),radName(d),"a",0,0,"convert",15)});
  if(n>.5)F.say(q(n/2,.48*R),f==="one"?"1 rad":"θ","a",0,0,"one",17)}},
variables:[
 {sym:"θ",cls:"a",say:"THAY-tuh",name:"the angle in radians",mean:"How many radius lengths fit along the edge.",up:"More string, more turn.",down:"Less string, less turn.",ctl:["Radians",.5,6,.5,2],fig:v=>wrap(v),out:v=>`{a:${v} rad} ≈ ${Math.round(deg(v))}°`},
 {sym:"r",cls:"s",say:"are",name:"the radius",mean:"Center to edge. It is also the length of the string.",up:"A bigger circle and a longer string. The angle stays 1 radian.",down:"A smaller circle and a shorter string. The angle still stays the same.",ctl:["Radius",50,110,10,90],fig:v=>({k:"sector",a:ONE,R:v,rl:"r",sl:"r",al:"1"}),out:()=>`The angle is still {a:1 rad}`},
 {sym:"π",cls:"t",say:"pie",name:"half a circle, in radians",mean:"About 3.14 radius lengths reach halfway around.",up:"2π is all the way around.",down:"π/2 is a quarter turn.",ctl:["Quarter turns",1,4,1,2],fig:v=>A(v*90,v===4?"2π":radName(v*90)),out:v=>`${v} quarter turn${v>1?"s":""} = {t:${v===4?"2π":radName(v*90)}}`}],
terms:[
 ["Radian","The turn made by one radius laid along the edge. Say “RAY-dee-un”.","The angle whose arc length equals the radius.",{k:"sector",a:ONE,rl:"r",sl:"r",al:"1"}],["Arc","A piece of the circle’s edge.","A connected part of a circle.",{k:"sector",a:110,sl:"arc"}],["Circumference","All the way around the edge. Say “sir-KUM-frens”.","C = 2πr",{k:"sector",a:360,sl:""}],["Pi, π","About 3.14. It is how many diameters fit around a circle.","π = C ÷ d",wrap(Math.PI)],["Conversion factor","A fraction worth 1 that swaps the units.","π / 180° or 180° / π",{k:"eq",lines:["180° = {t:π}","{t:π} / 180° = 1"]}]],
steps:[
 {f:"string",cam:V,p:{n:1,R:1},anim:false,t:"Lay the radius on the edge",quick:"Take the {s:radius} and bend it along the edge.",lead:"The blue line from the center and the blue strip on the edge are the same length.",li:["No ruler is needed.","The circle measures itself.","It works on any size of circle."],key:"Radians measure turn in **radius lengths**.",ctl:"Change “Circle size”. The string stretches with it.",
  d:[["Radius","Center to edge.",{k:"sector",a:ONE,rl:"r",noarc:1,rhi:1}]]},
 {f:"one",cam:FT,p:{n:1,R:1},anim:{k:"R",lo:.65,hi:1.15,s:.3},t:"That is one radian",quick:"One radius of edge = {a:1 radian}, about 57°.",lead:"The angle that opens up is 1 radian. Watch it stay the same as the circle grows.",li:["1 radian is about 57.3°.","It is a bit less than 60°.","The size of the circle does not matter."],key:"{a:1 radian} ≈ 57.3°",ctl:"Only the amount of string sets the angle.",
  d:[["1 radian","Edge length equals radius.",{k:"sector",a:ONE,rl:"r",sl:"r",al:"1"}]]},
 {f:"wrap",cam:FT,p:{n:4,R:1},t:"Keep wrapping",quick:"Count the pieces: 1, 2, 3... that is the angle in radians.",lead:"Each colored piece is one more radius. Count them as they go around.",li:["Three pieces do not quite reach halfway.","Six pieces do not quite reach all the way.","There is always a small gap left."],key:"Radians = arc length ÷ radius",ctl:"The slider adds string.",
  d:[["2 radians","Two radius lengths.",wrap(2)],["6 radians","Almost all the way.",wrap(6)]]},
 {f:"pi",cam:FT,p:{n:3.14159,R:1},anim:{k:"n",lo:0,hi:3.14159,s:.6,wait:2200},t:"Halfway is π",quick:"Half a circle takes {t:π ≈ 3.14} radius lengths.",lead:"Stop when you reach the far side. It took 3 pieces and a bit more: 3.14.",li:["The full edge is 2πr long.","Divide by r and you get 2π.","So a full turn is 2π and a half turn is π."],key:"{a:180°} = {t:π} radians",ctl:"This one fact gives you every conversion.",
  d:[["π (say “pie”)","About 3.14.",wrap(Math.PI)],["Full turn","2π is about 6.28.",A(360,"2π")]]},
 {f:"convert",cam:FT,p:{n:3.14,R:1},t:"Switch between the two",quick:"To radians: × π/180°. To degrees: × 180°/π.",lead:"Use the same fact as a fraction. Put the unit you want on top.",li:["60° × π/180° = π/3.","π/4 × 180°/π = 45°.","If you see π in the angle, it is usually radians."],key:"Degrees → radians: × {t:π}/180°",ctl:"As {a:θ} grows, both numbers grow together.",
  d:[["To radians","The degree signs cancel.",{k:"eq",lines:["60° × {t:π}/180°","= {t:π/3}"]}],["To degrees","The π cancels.",{k:"eq",lines:["{t:π/4} × 180°/{t:π}","= 45°"]}]]}],
explore:{nav:"Degree match",t:"Degrees and radians together",x:"Step through the angles you will use most.",n:16,at:2,fig:i=>({...A(KEY[i]),stops:true}),say:i=>`{a:${KEY[i]}°} = {t:${radName(KEY[i])}}`,sub:i=>`About ${rad(KEY[i]).toFixed(2)} radius lengths along the edge.`},
examples:[
 {t:"Change 150° to radians",lines:[
  ["Set up the swap","Degrees on the bottom so they cancel.",{k:"eq",lines:["150° × {t:π} / 180°"]}],["Shrink the fraction","150/180 = 5/6.",{k:"eq",lines:["150 / 180","= 5 / 6"]}],["Answer",`{t:${radName(150)}}.`,two(150)],["Check it makes sense",`5π/6 is just under π, and 150° is just under 180°.`,A(150)]]},
 {t:"Change 7π/4 to degrees",lines:[
  ["Set up the swap","π on the bottom so it cancels.",{k:"eq",lines:["7{t:π}/4 × 180°/{t:π}"]}],["Do the easy division","180° ÷ 4 = 45°.",{k:"eq",lines:["7 × 45°"]}],["Multiply",`7 × 45° = {a:${7*45}°}.`,two(315)],["Check it makes sense","Just short of a full turn.",A(315)]]}],
mistakes:[
 ["Using the fraction upside down","Put the unit you want on top.",`60° × 180/π ≈ ${Math.round(60*180/Math.PI)}. Far too big.`,"60° × π/180° = π/3.",{k:"eq",lines:["60 × 180/π",`= {b:${Math.round(60*180/Math.PI)}}`]},two(60)],
 ["Thinking π means 180 of something","π is about 3.14. π **radians** equals 180°.","π is not the number 180.","π radians = 180°.",{k:"eq",lines:["{b:π = 180}"]},two(180)],
 ["Reading “2” as 2 degrees","No degree sign means radians.","2 is not this tiny turn.",`2 radians ≈ ${Math.round(deg(2))}°.`,A(2,"2°"),wrap(2)]],
lab:{nav:"String lab",t:"String lab",x:"Lay string along the edge until you reach the goal angle.",ctl:[["n","− 1/12 π","+ 1/12 π",1,24,1,2]],goal:rng=>{const d=pick(KEY.filter(x=>x),rng);return {d,t:rng()<.5?d+"°":radName(d)}},fig:p=>({k:"sector",a:Math.min(359.9,p.n*15),wrap:2}),say:(p,g)=>`Goal: {a:${g.t}}`,note:p=>`String: ${rad(p.n*15).toFixed(2)} radius lengths`,ok:(p,g)=>p.n*15===g.d||(p.n*15<g.d?"Not far enough. Add string.":"Too far. Take some off."),tip:()=>"Each press is 15°, or π/12."},
practice:[
 rng=>{const d=pick(KEY.filter(x=>x),rng);return {q:`Change ${d}° to radians.`,right:radName(d),wrong:[360-d,180-d,d+30,d/2,d+45,d*2].filter(x=>x>0&&x!==d&&x%15===0).map(radName),fig:A(d,d+"°"),why:`${d}/180 × {t:π} = {t:${radName(d)}}.`,whyFig:two(d),test:o=>Math.abs(radVal(o)-d*Math.PI/180)<1e-9}},
 rng=>{const d=pick(KEY.filter(x=>x),rng);return {q:`Change ${radName(d)} to degrees.`,right:d+"°",wrong:[360-d,180-d,d+30,d+45,d-15].filter(x=>x>0&&x!==d).map(x=>x+"°"),fig:A(d),why:`{t:π} is 180°, so ${radName(d)} is {a:${d}°}.`,whyFig:two(d),test:o=>Math.abs(parseFloat(o)*Math.PI/180-radVal(radName(d)))<1e-9}},
 rng=>{const n=int(rng,1,6);return {q:`About how many degrees is ${n} radian${n>1?"s":""}?`,right:Math.round(n*ONE)+"°",wrong:[n*60+20,n*30,n*90,n*45+3,n].map(x=>x+"°"),fig:wrap(n),why:`${n} × 57.3° ≈ {a:${Math.round(n*ONE)}°}.`,whyFig:{k:"sector",a:Math.min(359.9,n*ONE),wrap:1,al:""},test:o=>Math.abs(parseFloat(o)*Math.PI/180-n)<.01}}],
game:{t:"Wrap it",x:"Stop the string at the angle that is called.",make:rng=>{const d=pick(KEY.filter(x=>x),rng);return {say:`Wrap to {t:${radName(d)}}`,lo:0,hi:345,step:5,jump:3,start:5,target:d,tol:10,show:v=>v+"°",why:`${radName(d)} = ${d}°.`,fig:v=>({k:"sector",a:Math.max(1,v),wrap:2}),end:()=>two(d)}}},
quiz:[
 ["What is one radian?","One radius of edge",["One degree","Half a circle"],{k:"sector",a:ONE,rl:"r",sl:"?"},"The arc is as long as the radius.",{k:"sector",a:ONE,rl:"r",sl:"r",al:"1"}],
 ["How many radians is a half turn?","π",["2π","180","π/2"],A(180,"?"),"180° = {t:π} radians.",two(180)],
 ["Change 90° to radians.",radName(90),["π/4","π","2π"],A(90,"90°"),"Half of π.",two(90)],
 ["Change 2π/3 to degrees.",Math.round(deg(2*Math.PI/3))+"°",["60°","150°","240°"],A(120),"180° ÷ 3 × 2 = {a:120°}.",two(120)],
 ["The circle gets twice as big. How big is 1 radian now?","The same angle",["Twice as big","Half as big"],{k:"sector",a:ONE,R:55,rl:"r"},"The string grows too, so the angle stays.",{k:"sector",a:ONE,rl:"r",sl:"r",al:"1"}]],
cards:[
 ["What is a radian?","One {s:radius} laid along the edge.",{k:"sector",a:ONE,rl:"r",sl:"?"},{k:"sector",a:ONE,rl:"r",sl:"r",al:"1"}],["180° in radians?","{t:π}",A(180,"180°"),A(180)],["360° in radians?","{t:2π}",A(360,"360°"),A(360,"2π")],["Degrees to radians?","× {t:π}/180°",A(60,"60°"),two(60)],["Radians to degrees?","× 180°/{t:π}",A(60),two(60)],["1 radian is about…","{a:57°}",wrap(1),{k:"sector",a:ONE,al:"57°"}],["π/6 in degrees?","{a:30°}",A(30),two(30)],["π/4 in degrees?","{a:45°}",A(45),two(45)]],
end:{t:"The circle measures itself",x:"Half a turn is {t:π} radians.",fig:wrap(Math.PI)},
facts:[["one",Math.round(ONE*10)/10,57.3],["5pi/6",radVal(radName(150)),rad(150)],["7pi/4",deg(7*Math.PI/4),315]]
};});

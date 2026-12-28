/* Lesson 2: Coterminal angles */
LESSON((K)=>{
const {rad,pick,int,minus}=K,D=x=>minus(x)+"°",mod=x=>((x%360)+360)%360;
const pic=(a,x={})=>({a,show:["arc"],al:D(a),...x});
const ST={y:28,p:16,z:1.12,t:0},UP={y:0,p:89,z:1.35,t:0};
const line=(a,n)=>({k:"nline",w:[-360,1080],step:360,lab:v=>D(v),hops:Array.from({length:Math.abs(n)},(_,i)=>[a+360*i*Math.sign(n),a+360*(i+1)*Math.sign(n),n>0?"+360°":"−360°","a"]),pts:[[a,"","s"],[a+360*n,"","c"]],t:`{s:${D(a)}} to {c:${D(a+360*n)}}`});
return {
id:"2",course:"trig",unit:1,title:"Coterminal angles",
hook:{t:"One spin or two?",q:"A skater spins twice and stops facing you. Can you tell from a photo how many spins it was?",fig:{a:765,show:["arc"],al:"?"},
 lead:"A photo shows where the skater stopped. It does not show how many times they went around.",li:["45° stops facing up and to the right.","45° plus a full spin stops in the same place.","So does 45° plus two full spins."],key:"Different angles can end in the same place. They are coterminal."},
scene:{ctl:[{k:"a",label:"Turn θ",min:0,max:1080,step:5,val:405}],anim:{k:"a",lo:0,hi:1080,s:95,loop:1},flat:{y:0,p:89,z:1.35},
 views:[["Staircase",ST],["From above",UP],["Side",{y:0,p:0,z:1.12,t:0}]],
 read:p=>{const a=Math.round(p.a);return [["Turn so far",a+"°","a"],["Full spins",String(Math.floor(a/360)),"t"],["Where it ends",mod(a)+"°","s"]]},
 draw(F,p,f){const a=p.a,H=2.3/1080,at=(d,R=.95)=>[R*Math.cos(rad(d)),d*H-1.15,-R*Math.sin(rad(d))],m=mod(a);
  F.curve(t=>[Math.cos(t),-1.15,Math.sin(t)],0,6.2832,"#fff",2,.5);F.curve(t=>[Math.cos(t),-1.15,Math.sin(t)],0,6.2832,"#fff",1,.05,()=>[0,-1.15,0]);
  F.seg([0,-1.15,0],[0,1.2,0],"g",2,.7);F.seg([0,-1.15,0],[1.15,-1.15,0],"c",5);F.say([1.15,-1.15,0],"start","c",0,18,"stair",14);
  F.path(Array.from({length:109},(_,i)=>at(i*10)),"w",1.4,.22);
  const n=Math.max(1,Math.floor(a/6));for(let i=0;i<n;i++){const s=i*6,e=Math.min(a,s+6),c=["a","s","t"][Math.floor(s/360)%3];F.path([at(s),at(e)],c,6,f==="same"?.45:1)}
  /* every stair that ends in the same direction */
  if(f==="same"||f==="down"||f==="rule")for(let k=0;k<3;k++){const d=m+360*k;F.seg([0,at(d)[1],0],at(d),d<=a+1?"w":"g",d<=a+1?5:2,d<=a+1?1:.5);if(m>8||k)F.say(at(d,1.5),Math.round(d)+"°",["a","s","t"][k],0,0,"same",15)}
  const e=at(a);F.seg([0,e[1],0],e,"w",5);F.seg(e,[e[0],-1.15,e[2]],"w",1.5,.6,[4,6]);F.seg([0,-1.15,0],[e[0],-1.15,e[2]],"s",6);F.ball(e,8,"w");F.ball([e[0],-1.15,e[2]],6,"s");
  if(f==="shadow")F.say([e[0]*.6,-1.15,e[2]*.6],"same direction","s",0,20,"shadow",15);if(f==="stair")F.say(e,"you","w",22,-10,"stair")}},
variables:[
 {sym:"θ",cls:"a",say:"THAY-tuh",name:"the total turn",mean:"Every degree you turned, counting all the spins.",up:"You keep going around, and the count keeps growing.",down:"You unwind.",ctl:["Turn θ",-720,1080,45,405],fig:v=>pic(v),out:v=>`{a:${D(v)}} ends at {s:${mod(v)}°}`},
 {sym:"n",cls:"t",say:"en",name:"the number of full spins",mean:"How many extra times you go around. It can be negative.",up:"One more spin, same ending.",down:"One less spin, same ending.",ctl:["Spins n",-2,2,1,1],fig:v=>pic(60+360*v),out:v=>`60° + 360°({t:${minus(v)}}) = {a:${D(60+360*v)}}`}],
terms:[
 ["Coterminal","Angles that stop in the same place. Say “coh-TER-min-ul”.","Angles in standard position with the same terminal side.",{k:"duo",two:[pic(60),pic(420)],mid:"="}],
 ["Full rotation","One complete spin.","360° in either direction.",{a:360,show:["arc"],al:"360°"}],
 ["Terminal side","Where the turn stops.","The ray at the end of the rotation.",{a:60,show:["radius","radl"],rt:"end"}],
 ["Least positive coterminal angle","The simplest name for that direction, from 0° up to 360°.","The coterminal angle with 0° ≤ θ < 360°.",{k:"duo",two:[pic(780),pic(60)],mid:"→"}],
 ["Quadrantal angle","An angle that ends right on an axis.","A multiple of 90°.",{a:270,show:["arc"],al:"270°"}]],
steps:[
 {f:"stair",cam:ST,p:{a:300},t:"Turning is like climbing a spiral stair",quick:"The more you turn, the higher you climb.",lead:"Follow the white ball up the stair. The angle keeps counting, even after a full circle.",li:["The first time around is green.","The second time around is blue.","The third time around is purple."],key:"The angle counts **all** of the turn, not just where you are.",ctl:"The slider climbs up to three full spins.",
  d:[["θ","The total turn, counting every spin.",pic(405)],["Full rotation","360°, one trip around.",{a:360,show:["arc"],al:"360°"}]]},
 {f:"shadow",cam:{y:20,p:48,z:1.2,t:0},p:{a:405},t:"Look down at the shadow",quick:"From above, 45° and 405° point the {s:same way}.",lead:"The blue line is the ball’s shadow on the floor. It only shows direction.",li:["The stair gets higher.","The shadow just goes around.","After 360° the shadow repeats."],key:"The shadow is the {s:terminal side}.",ctl:"Drag the model until you look straight down. The spins disappear.",
  d:[["Terminal side","The direction you end up facing.",{a:45,show:["radius"]}]]},
 {f:"same",cam:ST,p:{a:780},anim:false,t:"Same ending, different heights",quick:"60°, 420° and 780° all stop in the same direction.",lead:"The three white bars sit right above each other. Each is one full spin higher.",li:["The first bar is 60°.","One spin up: 60° + 360° = 420°.","Two spins up: 420° + 360° = 780°."],key:"Coterminal angles are **360° apart**.",ctl:"Adding 360° moves you up one floor and changes nothing else.",
  d:[["Coterminal","Same terminal side, different amount of turn.",{k:"duo",two:[pic(60),pic(420)],mid:"="}]]},
 {f:"rule",cam:ST,p:{a:420},anim:{k:"a",lo:60,hi:780,s:180},t:"Add or subtract 360°",quick:"New angle = {a:θ} + 360° × {t:n}. Any whole number of spins works.",lead:"To find another name for an angle, add full spins or take them away.",li:["{t:n} = 1 adds one spin.","{t:n} = −1 takes one away.","There is no limit, so every angle has endless names."],key:"{a:θ} + 360°{t:n}, where {t:n} is a whole number.",ctl:"{t:n} picks the floor. {a:θ} picks the direction.",
  d:[["n","A whole number of spins: −1, 0, 1, 2 and so on.",line(60,1)],["Why 360?","That is exactly one trip around.",{a:360,show:["arc"],al:"360°"}]]},
 {f:"down",cam:UP,p:{a:780},anim:false,t:"Find the simple name",quick:"Too big? Subtract 360°. Negative? Add 360°. Stop between 0° and 360°.",lead:"Walk back down the stair until you are on the first floor.",li:["780° − 360° = 420°. Still too big.","420° − 360° = 60°. Done.","For a negative angle, add instead."],key:"Keep going until 0° ≤ angle < 360°.",ctl:"The direction never changes while you walk down.",
  d:[["Least positive coterminal","The first-floor name.",{k:"duo",two:[pic(780),pic(60)],mid:"→"}],["Negative start","−60° + 360° = 300°.",{k:"duo",two:[pic(-60),pic(300)],mid:"="}]]}],
explore:{nav:"Names for one spot",t:"Many names for one spot",x:"Every one of these stops at 60°.",n:6,at:2,next:"Add 360° ›",back:"‹ Take 360°",fig:i=>pic(60+360*(i-2)),say:i=>`{a:${D(60+360*(i-2))}} = 60° + 360°({t:${minus(i-2)}})`,sub:i=>i===2?"This is the simple one.":i<2?"Negative: you turned clockwise.":"More spins, same ending."},
examples:[
 {t:"Find the angle from 0° to 360° that is coterminal with 850°",lines:[
  ["Is it too big?","850° is more than 360°, so take spins away.",{a:850,show:["arc"],al:"850°"}],["Take one spin",`850° − 360° = {a:${850-360}°}. Still too big.`,{a:490,show:["arc"],al:"490°"}],["Take another",`490° − 360° = {a:${490-360}°}. That fits.`,pic(130)],["Check","130° + 2 × 360° = 850°.",{k:"eq",lines:["130° + 720°","= {a:850°}"],hi:1}]]},
 {t:"A boat’s wheel is turned −200°. Which positive angle leaves it in the same place?",lines:[
  ["Draw the turn","Negative means clockwise.",pic(-200)],["Add one full spin",`−200° + 360° = {a:${-200+360}°}.`,line(-200,1)],["See that they match","Both end in the same direction.",{k:"duo",two:[pic(-200),pic(160)],mid:"="}]]}],
mistakes:[
 ["Adding 180° instead of 360°","180° is only half a turn, so you face backward.","50° + 180° = 230° points the opposite way.","50° + 360° = 410° points the same way.",{a:50,g:230,gt:"230°",show:["ghost","arc"],al:"50°"},{k:"duo",two:[pic(50),pic(410)],mid:"="}],
 ["Stopping too early","The simple name must be from 0° up to 360°.","1000° − 360° = 640° is still more than one spin.",`1000° − 2 × 360° = ${1000-720}°.`,{a:640,show:["arc"],al:"640°"},pic(280)]],
lab:{nav:"Spin lab",t:"Spin lab",x:"Unwind the big angle until it is between 0° and 360°.",ctl:[["n","− 360°","+ 360°",-3,3,1,0]],goal:rng=>15*pick([-1,1],rng)*int(rng,25,68),fig:(p,g)=>pic(g+360*p.n),say:(p,g)=>`{a:${D(g+360*p.n)}}`,note:(p,g)=>`${D(g)} ${p.n<0?"−":"+"} 360° × ${Math.abs(p.n)}`,ok:(p,g)=>{const v=g+360*p.n;return v>=0&&v<360||(v<0?"Still negative. Add a spin.":"Still a full spin or more. Take one away.")},tip:()=>"The direction stays the same."},
practice:[
 rng=>{const b=5*int(rng,1,71),n=pick([1,2,-1,-2],rng),a=b+360*n;return {q:`Which angle from 0° to 360° matches ${D(a)}?`,right:b+"°",wrong:[360-b,mod(b+180),mod(b+90),mod(b+60)].filter(x=>x!==b).map(x=>x+"°"),fig:pic(a),why:`${D(a)} ${n>0?"−":"+"} ${Math.abs(n)===2?"2 × ":""}360° = {a:${b}°}.`,whyFig:pic(b),test:o=>Number.isInteger((parseFloat(o)-a)/360)}},
 rng=>{const b=5*int(rng,1,71),n=pick([1,2,-1],rng),R=b+360*n;return {q:`Which angle is coterminal with ${b}°?`,right:D(R),wrong:[b+180,b+270,-b,b-180,b+90].filter(x=>(x-b)%360!==0).map(D),fig:pic(b),why:`${b}° ${n>0?"+":"−"} ${Math.abs(n)===2?"720°":"360°"} = {a:${D(R)}}.`,whyFig:{k:"duo",two:[pic(b),pic(R)],mid:"="},test:o=>Number.isInteger((parseFloat(o.replace("−","-"))-b)/360)}},
 rng=>{const n=int(rng,2,6),b=30*int(rng,1,11),a=360*n+b;return {q:`How many full spins are in ${a}°?`,right:String(n),wrong:[n+1,n-1,n+2,n-2].filter(x=>x>=0).map(String),fig:{a:b,show:["arc"],al:"?"},why:`${n} × 360° = ${n*360}°, with {a:${b}°} left over.`,whyFig:{k:"eq",lines:[`{t:${n}} × 360° = ${n*360}°`,`${a}° − ${n*360}° = {a:${b}°}`]},test:o=>+o*360<=a&&(+o+1)*360>a}}],
game:{t:"Land on the twin",x:"A big angle is called. Stop where it ends.",make:rng=>{const g=30*int(rng,1,11),n=pick([1,2,-1],rng),A=g+360*n;return {say:`Stop where {a:${D(A)}} ends`,lo:0,hi:360,step:5,jump:3,start:0,target:g,tol:10,unit:"°",why:`${D(A)} ${n>0?"−":"+"} ${Math.abs(n)*360}° = ${g}°.`,fig:v=>({a:v,show:["norad"],stops:true}),end:v=>({a:g,g:v,gt:v===g?"":"you",show:["arc","ghost"],al:g+"°"})}}},
quiz:[
 ["Which angle is coterminal with 30°?",(30+360)+"°",["210°","330°","60°"],pic(30),"30° + 360° = {a:390°}.",{k:"duo",two:[pic(30),pic(390)],mid:"="}],
 ["What is −90° written as a positive angle?",(-90+360)+"°",["90°","180°","450°"],pic(-90),"−90° + 360° = {a:270°}.",{k:"duo",two:[pic(-90),pic(270)],mid:"="}],
 ["Coterminal angles share the same…","ending side",["amount of turn","number of spins"],{a:60,show:["norad"]},"They stop in the same place.",{a:60,show:["radius"]}],
 ["Which angle from 0° to 360° matches 1120°?",(1120-1080)+"°",["400°","140°","320°"],{a:1120,show:["arc"],al:"1120°"},"1120° − 3 × 360° = {a:40°}.",pic(40)],
 ["How many angles are coterminal with 45°?","Endless",["1","2","8"],pic(45),"You can always add one more spin.",line(45,2)]],
cards:[
 ["What does coterminal mean?","Same {s:ending side}.",pic(60),{k:"duo",two:[pic(60),pic(420)],mid:"="}],["How do you find a coterminal angle?","Add or subtract {a:360°}.",pic(60),line(60,1)],["Coterminal with 100°, one spin up?","{a:460°}",pic(100),pic(460)],["−30° as a positive angle?","{a:330°}",pic(-30),pic(330)],["Simple name for 720°?","{a:0°}, right back at the start.",{a:720,show:["arc"],al:"720°"},{a:0,show:["radius"]}],["Does 50° match 230°?","No. They are 180° apart.",pic(50),{a:50,g:230,gt:"230°",show:["ghost","arc"],al:"50°"}]],
end:{t:"Same spot, many names",x:"Add or take 360° as often as you like.",fig:{k:"duo",two:[pic(60),pic(420)],mid:"="}},
facts:[["850",850-720,130],["-200",-200+360,160],["1000",1000-720,280],["1120",1120%360,40]]
};});

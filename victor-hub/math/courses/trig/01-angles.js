/* Lesson 1: Angles, degrees and standard position */
LESSON((K)=>{
const {rad,pick,int,r}=K;
const kind=d=>d<90?"acute":d===90?"right":d<180?"obtuse":d===180?"straight":d<360?"reflex":"full turn";
const pic=(a,al,x={})=>({a,show:["arc"],al:al??(a+"°"),...x});
const TOP={y:18,p:38,z:1.5,t:0},FLAT={y:0,p:4,z:1.55,t:0};
/* two angles side by side on one corner */
const pair=(a,b,la,lb)=>({k:"raw",alt:"Two angles that share a side",s:(()=>{const R=112,oy=a+b>120?40:62,ox=a+b>120?0:-60,q=(t,z=R)=>[ox+z*Math.cos(rad(t)),oy-z*Math.sin(rad(t))],arc=(s,e,z,c)=>`<path d="M${q(s,z)}A${z} ${z} 0 0 0 ${q(e,z)}" fill="none" stroke="${K.C(c)}" stroke-width="6"/>`;
  return K.LNc(ox,oy,...q(0),"w",4)+K.LNc(ox,oy,...q(a),"w",4)+K.LNc(ox,oy,...q(a+b),"w",4)+arc(0,a,36,"s")+arc(a,a+b,44,"c")+K.T(...q(a/2,74),la,"s",20)+K.T(...q(a+b/2,80),lb,"c",20)})()});
return {
id:"1",course:"trig",unit:1,title:"Angles, degrees and standard position",
hook:{t:"How far did you turn?",q:"You spin with the ball and shoot. How do you describe the turn with one number?",fig:{a:135,show:["arc"],al:"?"},
 lead:"You receive the ball facing the sideline. You turn and shoot at goal. One number can say exactly how far you turned.",
 li:["A small turn is a small number.","Facing backward is half of a full turn.","All the way around brings you back."],key:"An angle is an amount of turn. Degrees count it."},
scene:{ctl:[{k:"a",label:"Turn θ",min:0,max:360,step:1,val:60}],anim:{k:"a",lo:0,hi:360,s:32,loop:1},flat:{y:0,p:0,z:1.5},
 views:[["Tilted",TOP],["From above",{y:0,p:0,z:1.5,t:0}],["Low",{y:30,p:-58,z:1.5,t:0}]],
 read:p=>{const a=Math.round(p.a);return [["Degrees",a+"°","a"],["Kind",a?kind(a):"none yet",""],["Part of a turn",r(a/360*100,0)+"%","c"]]},
 draw(F,p,f){const a=p.a,c=Math.cos(rad(a)),s=Math.sin(rad(a));
  F.arc([0,0,0],1.12,0,360,"w",2,undefined,undefined,.5,.05);
  for(let d=0;d<360;d+=10){const big=d%90===0,q=rad(d),z=big?1:d%30?1.07:1.04;F.seg([z*Math.cos(q),z*Math.sin(q),0],[1.12*Math.cos(q),1.12*Math.sin(q),0],"w",big?3:1.5,f==="degree"||big?.9:.35);if(f==="degree"?d%30===0:big&&f!=="parts")F.say([1.3*Math.cos(q),1.3*Math.sin(q),0],d+"°","g",0,0,"degree",f==="degree"?13:14)}
  if(f==="kinds"){const lo=a<90?0:a<180?90:180,hi=a<90?90:a<180?180:360;F.arc([0,0,0],1.12,lo,hi,"t",7,undefined,undefined,.9,.1);F.say([0,-.45,0],kind(Math.round(a))||"","t",0,0,"kinds",20)}
  if(f==="standard"){F.axes(1.45,1.45,1);F.say([1.5,0,0],"x","g",0,-12);F.say([0,1.5,0],"y","g",12,0)}
  F.arc([0,0,0],.36,0,a,"a",6,undefined,undefined,1,.25);
  F.seg([0,0,0],[1.12,0,0],"c",f==="parts"||f==="standard"?7:4,1);F.seg([0,0,0],[1.12*c,1.12*s,0],"s",f==="parts"?7:5,1);
  /* a little player at the center, nose on the turning side */
  F.box(0,-.08,.12,.16,.16,.24,"w",.9);F.ball([1.12*c,1.12*s,0],8,"w");
  if(f==="parts"){F.say([.62,0,0],"start side","c",0,20,"parts");F.say([.74*c,.74*s,0],"end side","s",s>0?-46:46,-6,"parts");F.say([0,0,0],"corner","w",-44,18,"parts")}
  if(f==="sign"){F.arc([0,0,0],.62,8,80,"a",4);F.arrow([.62*Math.cos(rad(72)),.62*Math.sin(rad(72)),0],[.62*Math.cos(rad(86)),.62*Math.sin(rad(86)),0],"a",4);F.arc([0,0,0],.62,-8,-80,"b",4);F.arrow([.62*Math.cos(rad(-72)),.62*Math.sin(rad(-72)),0],[.62*Math.cos(rad(-86)),.62*Math.sin(rad(-86)),0],"b",4);F.say([.98,.62,0],"+ turn","a",0,0,"sign",18);F.say([.98,-.62,0],"− turn","b",0,0,"sign",18)}
  if(f!=="parts"&&a>12)F.say([.56*Math.cos(rad(a/2)),.56*Math.sin(rad(a/2)),0],"θ","a",0,0,"turn",20)}},
variables:[
 {sym:"θ",cls:"a",say:"THAY-tuh",name:"the angle",mean:"The amount of turn from the start side to the end side.",up:"The angle opens wider.",down:"The angle closes.",ctl:["Turn θ",0,360,15,60],fig:v=>pic(v),out:v=>`{a:θ = ${v}°}, ${v?kind(v):"no turn"}`},
 {sym:"°",cls:"a",say:"degrees",name:"one small slice of turn",mean:"A full turn is cut into 360 equal slices. Each slice is 1°.",up:"More slices, more turn.",down:"Fewer slices, less turn.",ctl:["Slices of 30°",1,12,1,3],fig:v=>({k:"pie",p:Array.from({length:12},(_,i)=>[1,i<v?"a":"#2c2f36",""])}),out:v=>`${v} × 30° = {a:${v*30}°}`},
 {sym:"±",cls:"b",say:"plus or minus",name:"the direction",mean:"Plus turns counterclockwise. Minus turns clockwise.",up:"The end side swings counterclockwise.",down:"The end side swings clockwise.",ctl:["Direction and size",-180,180,30,-60],fig:v=>pic(v,v?K.minus(v)+"°":0),out:v=>v?`{a:${K.minus(v)}°} is ${v>0?"counterclockwise":"clockwise"}`:"No turn yet"}],
terms:[
 ["Angle","Two sides that share a corner, and the turn between them.","The rotation from an initial side to a terminal side.",pic(50,"turn")],
 ["Vertex","The corner. Say “VER-teks”.","The common endpoint of the two sides.",{a:50,show:["arc"],al:0,f:22,g:0}],
 ["Initial side","The start side, before you turn.","The ray where the rotation begins.",{a:0,show:["radius","radl"],rt:"start"}],
 ["Terminal side","The end side, after you turn.","The ray where the rotation stops.",{a:70,show:["radius","arc","radl"],al:0,rt:"end"}],
 ["Degree","One of 360 equal slices of a full turn.","1° = 1/360 of a rotation.",{a:30,show:["arc"],al:"30°",stops:true}],
 ["Standard position","Corner at the center, start side pointing right.","Vertex at the origin, initial side on the positive x-axis.",pic(125,"125°")],
 ["Acute","Smaller than a square corner. Say “uh-KYOOT”.","0° < θ < 90°",pic(40)],
 ["Right angle","A square corner.","θ = 90°",pic(90)],
 ["Obtuse","Wider than a square corner. Say “ob-TOOSE”.","90° < θ < 180°",pic(130)],
 ["Straight angle","Half a turn, a flat line.","θ = 180°",pic(180)],
 ["Complementary","Two angles that add to 90°.","α + β = 90°",pair(35,55,"35°","55°")],
 ["Supplementary","Two angles that add to 180°.","α + β = 180°",pair(120,60,"120°","60°")]],
steps:[
 {f:"parts",cam:TOP,p:{a:55},t:"An angle has a start and an end",quick:"The {c:start side} stays put. The {s:end side} turns.",lead:"Watch the blue side swing away from the amber side. The gap between them is the angle.",
  li:["The amber side is where you **start**.","The blue side is where you **stop**.","They share one corner, called the vertex."],key:"An angle is a turn from one side to another.",ctl:"The slider moves only the end side.",
  d:[["Initial side","Where the turn starts.",{a:0,show:["radius"]}],["Terminal side","Where the turn stops.",{a:70,show:["radius","arc"],al:0}]]},
 {f:"degree",cam:TOP,p:{a:90},t:"Degrees count the turn",quick:"A full turn is {a:360} equal slices. Each one is 1 degree.",lead:"The ring is marked like a dial. Count how many marks you pass.",
  li:["A quarter turn is 90°.","A half turn is 180°.","A full turn is 360°."],key:"One full turn = {a:360°}.",ctl:"More turn means more degrees. The length of the sides does not matter.",
  d:[["Degree (°)","1/360 of a full turn.",{a:30,show:["arc"],stops:true,al:"30°"}],["Quarter turn","90° makes a square corner.",pic(90)]]},
 {f:"kinds",cam:FLAT,p:{a:130},t:"Names for sizes of turn",quick:"Compare it with a square corner: less is acute, more is obtuse.",lead:"The purple band shows which family the angle is in right now.",
  li:["**Acute** is under 90°.","**Obtuse** is from 90° to 180°.","**Reflex** is past a straight line."],key:"Compare every angle to a square corner first.",ctl:"Moving {a:θ} past 90°, 180° or 270° changes the family or the quarter.",
  d:[["Acute","Under 90°. Think “a cute little angle”.",pic(40)],["Obtuse","Over 90°, under 180°.",pic(140)]]},
 {f:"standard",cam:FLAT,p:{a:120},t:"Standard position",quick:"Corner at the center. Start side points right. Every time.",lead:"To compare angles, everyone has to start from the same place.",
  li:["Put the corner at (0, 0).","Lay the start side along the **right** half of the x-axis.","Now the end side alone tells you the angle."],key:"Start at the right, then turn.",ctl:"In standard position only the {s:end side} can move.",
  d:[["Standard position","The shared starting setup for every angle.",pic(120)],["Refresher: x-axis","The flat number line. Right is positive.",{a:0,show:["cos","norad"]}]]},
 {f:"sign",cam:FLAT,p:{a:40},anim:{k:"a",lo:0,hi:80,s:28},t:"Direction has a sign",quick:"{a:Counterclockwise is plus.} {b:Clockwise is minus.}",lead:"Turning left and turning right end in different places, so the sign matters.",
  li:["Against the clock is **positive**.","With the clock is **negative**.","−90° and 270° end in the same spot."],key:"Left turn +, right turn −.",ctl:"Changing the sign flips the end side across the x-axis.",
  d:[["Positive angle","Counterclockwise from the right.",pic(60,"+60°")],["Negative angle","Clockwise from the right.",pic(-60,"−60°")]]}],
explore:{nav:"Clock turns",t:"Turns on a clock face",x:"Each hour on a clock is 30° of turn.",n:12,at:2,next:"Next hour ›",back:"‹ Hour back",fig:i=>({a:-(i+1)*30,show:["arc"],stops:true,al:K.minus(-(i+1)*30)+"°"}),say:i=>`${i+1} hour${i?"s":""} = {a:${K.minus(-(i+1)*30)}°}`,sub:i=>`Clock hands turn clockwise, so the angle is negative. That is a ${kind((i+1)*30)} size.`},
examples:[
 {t:"You turn 3/8 of the way around. What angle is that?",lines:[
  ["A full turn is 360°","Start with the whole circle.",{a:360,show:["arc"],al:"360°"}],["Cut it into 8 slices",`360° ÷ 8 = {a:${360/8}°} in each slice.`,{k:"pie",p:Array.from({length:8},(_,i)=>[1,i?"#2c2f36":"a",i?"":"45°"])}],
  ["Take 3 slices",`3 × 45° = {a:${360/8*3}°}.`,{k:"pie",p:Array.from({length:8},(_,i)=>[1,i<3?"a":"#2c2f36",i<3?"45°":""])}],["Draw it in standard position",`Start right, turn to {a:${360/8*3}°}. It is obtuse.`,pic(135)]]},
 {t:"An X-ray tube is tilted 25° from straight down. What angle does it make with the table?",lines:[
  ["Straight down makes a square corner","The table is flat, so straight down is {a:90°} from it.",pair(45,45,"","")],["The tilt takes some of it","{s:25°} of the 90° is the tilt.",pair(25,65,"25°","?")],
  ["Subtract",`90° − 25° = {c:${90-25}°}.`,pair(25,65,"25°","65°")],["Check","25° + 65° = 90°. They are complementary.",{k:"eq",lines:["{s:25°} + {c:65°}","= {a:90°}"],hi:1}]]}],
mistakes:[
 ["Thinking longer sides mean a bigger angle","The angle is the turn, not the size of the drawing.","These sides are longer, but the turn is still 40°.","Same turn, same angle.",{a:40,R:120,show:["arc","radius"],al:"40°",vb:"-172 -140 344 280"},{a:40,R:60,show:["arc","radius"],al:"40°",vb:"-172 -140 344 280"}],
 ["Turning the wrong way for a negative angle","The minus sign means clockwise.","−60° is not up here.","−60° opens clockwise, below the axis.",{a:-60,g:60,gt:"+60°",show:["ghost","arc"],al:"−60°"},pic(-60,"−60°")]],
lab:{nav:"Aim lab",t:"Aim lab",x:"Turn the shooter until the ball goes to the target.",ctl:[["q","− 90°","+ 90°",0,270,90,0],["d","− 15°","+ 15°",0,75,15,30]],goal:rng=>15*int(rng,1,23),fig:(p,g)=>({a:p.q+p.d,g,gt:"target",show:["arc","ghost"],al:(p.q+p.d)+"°"}),
 say:p=>`You turned {a:${p.q+p.d}°}`,ok:(p,g)=>p.q+p.d===g||(p.q+p.d<g?`Turn ${g-p.q-p.d}° more.`:`You went ${p.q+p.d-g}° too far.`),tip:k=>k==="q"?"That is a quarter turn.":"That is a small turn of 15°."},
practice:[
 rng=>{const n=pick([3,4,5,6,8,9,10,12],rng),m=int(rng,1,n-1),R=360*m/n;return {q:`What angle is ${K.frac(m,n)} of a full turn?`,right:R+"°",wrong:[360/n,180*m/n,360-R,R+30,R+45].filter(x=>x>0&&x!==R).map(x=>r(x,1)+"°"),fig:{k:"pie",p:Array.from({length:n},(_,i)=>[1,i<m?"a":"#2c2f36",""])},why:`360° × ${K.frac(m,n)} = {a:${R}°}.`,whyFig:pic(R),test:o=>Math.abs(parseFloat(o)/360-m/n)<1e-3}},
 rng=>{const a=5*int(rng,2,16),sup=rng()<.5,t=sup?180:90;return {q:`What is the ${sup?"supplement":"complement"} of ${a}°?`,right:(t-a)+"°",wrong:[(270-t-a),t+a,360-a,a,t-a+10].filter(x=>x>0).map(x=>x+"°"),fig:pair(a,t-a,a+"°","?"),why:`They add to ${t}°. ${t}° − ${a}° = {c:${t-a}°}.`,whyFig:pair(a,t-a,a+"°",(t-a)+"°"),test:o=>parseFloat(o)+a===t}},
 rng=>{const a=5*int(rng,1,71);const aa=a===90||a===180?a+5:a;return {q:`What kind of angle is ${aa}°?`,right:kind(aa),wrong:["acute","obtuse","reflex","right","straight"],fig:pic(aa),why:`${aa}° is ${aa<90?"less than 90°":aa<180?"between 90° and 180°":"more than 180°"}.`,whyFig:pic(aa),test:o=>o===(aa>180?"reflex":aa>90?"obtuse":"acute")}}],
game:{t:"Stop the turn",x:"Stop the player at the angle that is called. No numbers are shown while you turn.",make:rng=>{const g=15*int(rng,2,22);return {say:`Turn to {a:${g}°}`,lo:0,hi:360,step:5,jump:3,start:0,target:g,tol:10,unit:"°",fig:v=>({a:v,show:["arc"],al:0,stops:false}),end:v=>({a:g,g:v,gt:v===g?"":"you",show:["arc","ghost"],al:g+"°"})}}},
quiz:[
 ["How many degrees is a half turn?","180°",["90°","360°","50°"],{a:180,show:["arc"],al:"?"},"Half of 360° is 180°.",pic(180)],
 ["Where does the start side go in standard position?","Pointing right",["Pointing up","Pointing left"],{a:60,show:["norad"]},"Always along the positive x-axis.",{a:0,show:["radius"]}],
 ["Which angle is obtuse?","115°",["85°","90°","200°"],pic(90),"Obtuse is between 90° and 180°.",pic(115)],
 ["Which way is −45°?","Clockwise",["Counterclockwise","It cannot be negative"],{a:0,show:["radius"]},"Minus means with the clock.",pic(-45,"−45°")],
 ["Two angles are supplementary. One is 70°. The other?",(180-70)+"°",["20°","290°","70°"],pair(70,110,"70°","?"),"180° − 70° = {c:110°}.",pair(70,110,"70°","110°")]],
cards:[
 ["What is an angle?","An amount of {a:turn}.",{a:60,show:["norad"]},pic(60,"turn")],["Degrees in a full turn?","{a:360°}",{a:0,show:["radius"]},{a:360,show:["arc"],al:"360°"}],
 ["What is standard position?","Corner at the center, start side pointing right.",{a:70,show:["norad"]},pic(70)],["Acute means?","Less than 90°.",{a:0,show:["radius"]},pic(40)],["Obtuse means?","Between 90° and 180°.",{a:0,show:["radius"]},pic(130)],
 ["Which way is positive?","Counterclockwise.",{a:0,show:["radius"]},pic(80,"+")],["Complementary angles add to?","{a:90°}",pair(30,60,"30°","?"),pair(30,60,"30°","60°")],["Supplementary angles add to?","{a:180°}",pair(130,50,"130°","?"),pair(130,50,"130°","50°")]],
end:{t:"You can measure any turn",x:"Start right, turn left for plus.",fig:pic(135)},
facts:[["3/8 of a turn",360*3/8,135],["tilt",90-25,65]]
};});

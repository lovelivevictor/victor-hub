/* Lesson 11: The unit circle.
   Content only. {s:..} sine blue, {c:..} cosine amber, {a:..} angle green, {t:..} tangent violet, **bold**.
   Right answers come from the check() functions, so they are calculated and never typed in. */
LESSON((K)=>{
const {exact,point,radName,rad,KEY,quadrant,refAngle,pick,options,minus}=K;
const two=v=>minus((Math.abs(v)<.005?0:v).toFixed(2));
const FRONT={y:8,p:6,z:1.62,t:0}, SIDE={y:56,p:20,z:1.12,t:2.3};
const W={r:60,h:70,a:210}; W.sin=Math.round(Math.sin(rad(W.a))*1e9)/1e9; W.off=W.r*W.sin; W.y=W.h+W.off; // wheel example
const values=["0","1/2","√2/2","√3/2","1","−1/2","−√2/2","−√3/2","−1"];
return {
id:"11", course:"trig", unit:2, title:"The unit circle",

hook:{t:"How high is your seat?",q:"A big wheel stops at a random angle. How high are you?",
  lead:"The wheel can stop anywhere. If you know the angle, can you work out your height without measuring?",
  li:["Turn a little and you rise fast.","Near the top you barely rise at all.","Past the top you come back down the same way."],
  key:"One circle with radius 1 answers this for every wheel. That is the unit circle."},

variables:[
 {sym:"θ",cls:"a",say:"THAY-tuh",name:"the angle",mean:"How far you have turned, starting from the right side.",up:"The point travels counterclockwise.",down:"The point travels back clockwise.",
  ctl:{label:"Turn θ",min:0,max:360,step:15,val:45,unit:"°"},fig:v=>({a:v,show:["arc","cos","sin"]}),out:v=>`{a:θ = ${v}°} = {a:${radName(v)}}`},
 {sym:"r",cls:"",say:"are",name:"the radius",mean:"Distance from the center to the edge. On the unit circle it is always 1.",up:"The circle grows, and across and up grow with it.",down:"The circle shrinks. The angle does not change.",
  ctl:{label:"Change r",min:.5,max:1.2,step:.1,val:.7,unit:""},fig:v=>({a:40,R:v*100,show:["cos","sin","radius"]}),out:v=>`r = ${v}: across is {c:${two(v*Math.cos(rad(40)))}}, up is {s:${two(v*Math.sin(rad(40)))}}`},
 {sym:"x",cls:"c",say:"ex",name:"how far across",mean:"Right or left of center. On the unit circle, x is {c:cos θ}.",up:"The point is farther right.",down:"The point moves left. Below 0, it is left of center.",
  ctl:{label:"Turn θ, watch x",min:0,max:360,step:15,val:60,unit:"°"},fig:v=>({a:v,show:["cos","cosl"],cl:"x"}),out:v=>`{a:${v}°}: {c:x = cos θ = ${exact(v,"cos")}}`},
 {sym:"y",cls:"s",say:"why",name:"how far up",mean:"Above or below center. On the unit circle, y is {s:sin θ}.",up:"The point is higher.",down:"The point drops. Below 0, it is under the center.",
  ctl:{label:"Turn θ, watch y",min:0,max:360,step:15,val:60,unit:"°"},fig:v=>({a:v,show:["sin","sinl"],sl:"y"}),out:v=>`{a:${v}°}: {s:y = sin θ = ${exact(v,"sin")}}`}
],

terms:[
 {t:"Unit circle",plain:"A circle with radius 1. Unit means one.",math:"All points where x² + y² = 1, centered at (0, 0).",fig:{a:0,show:["circle","radius","radl"]}},
 {t:"Standard position",plain:"The usual starting spot for an angle: pointing right.",math:"Corner at the origin, starting side on the positive x-axis.",fig:{a:50,show:["arc"]}},
 {t:"Counterclockwise",plain:"Turning left, against a clock. This is the positive way.",math:"Positive angles open counterclockwise.",fig:{a:120,show:["arc"],al:"+120°"}},
 {t:"Clockwise",plain:"Turning with a clock. This is the negative way.",math:"Negative angles open clockwise.",fig:{a:-60,show:["arc"],al:"−60°"}},
 {t:"Cosine",plain:"How far across the point is. Say “co-sine”.",math:"cos θ is the x-coordinate of the point at angle θ.",fig:{a:40,show:["cos","cosl"]}},
 {t:"Sine",plain:"How far up the point is. Say it like “sign”.",math:"sin θ is the y-coordinate of the point at angle θ.",fig:{a:40,show:["sin","sinl"]}},
 {t:"Tangent",plain:"How steep the radius line is. Say “TAN-jent”.",math:"tan θ = sin θ ÷ cos θ. It is undefined when cos θ = 0.",fig:{a:35,show:["tan","cos","sin"]}},
 {t:"Quadrant",plain:"One quarter of the circle, numbered 1 to 4.",math:"The regions made by the axes, counted counterclockwise.",fig:{a:45,quads:true,show:["norad"]}},
 {t:"Reference angle",plain:"The small angle back to the flat axis.",math:"The acute angle between the radius and the x-axis.",fig:{a:150,show:["ref"]}},
 {t:"Radian",plain:"Another way to measure turn. π radians is half a circle.",math:"180° = π radians. (Refresher from Lesson 9.)",fig:{a:180,show:["arc"],al:"π"}},
 {t:"Period",plain:"How much turn before everything repeats.",math:"Sine and cosine have period 360°, or 2π.",fig:{k:"wave",fn:"sin",span:"360°"}}
],

/* f = which part of the 3D scene lights up. cam = where the camera sits. */
steps:[
 {f:"circle",cam:FRONT,a:40,t:"A circle with radius 1",quick:"The white line turns, but its length is always 1.",
  lead:"Watch the white line. It turns all the way around, but its length never changes.",
  li:["The center sits where the two number lines cross.","The **radius** is exactly 1, in any unit you like.","Because it is 1, side lengths inside need no dividing."],
  key:"Unit just means one. A unit circle has radius 1.",ctl:"Nothing changes it. The radius stays at 1. That is the whole trick.",
  d:[["Unit circle","A circle with radius 1, centered at (0, 0).",{a:40,show:["circle","norad"]}],["Radius","The distance from the center to the edge.",{a:0,show:["radius","radl"]}]]},
 {f:"angle",cam:FRONT,a:60,t:"The angle is how far you turned",quick:"Start at the right. Turn counterclockwise by {a:θ}.",
  lead:"Follow the green arc. It starts at the right side and opens counterclockwise.",
  li:["Start every turn from the **right**, along the x-axis.","Counterclockwise is positive. Clockwise is negative.","A full trip is 360°, then you are back where you began."],
  key:"One {a:angle θ} picks out one point on the circle.",ctl:"The {a:θ} slider. Bigger θ means more turn.",
  d:[["θ (say “THAY-tuh”)","The letter for an angle: the amount of turn.",{a:60,show:["arc"]}],["Standard position","The angle starts pointing right.",{a:25,show:["arc","radius"]}]]},
 {f:"cos",cam:FRONT,a:50,t:"Cosine is how far across",quick:"{c:cos θ} is how far right or left the point is.",
  lead:"Watch the amber line. It shrinks to nothing, then points left.",
  li:["Drop straight down from the point to the x-axis.","The distance **across** from the center is the cosine.","Left of center counts as **negative**."],
  key:"{c:cos θ} is the x-value of the point.",ctl:"Only {a:θ}. Cosine is 1 at 0°, 0 at 90°, and −1 at 180°.",
  d:[["cos θ (say “co-sine”)","The x-coordinate of the point.",{a:45,show:["cos"]}],["Refresher: x-coordinate","The first number in (x, y): left or right.",{a:130,show:["cos"]}]]},
 {f:"sin",cam:FRONT,a:50,t:"Sine is how far up",quick:"{s:sin θ} is how high or low the point is.",
  lead:"Now the blue line. It is the height of the point above or below the middle.",
  li:["Measure from the x-axis straight to the point.","Radius, across and up make a right triangle.","Sine is opposite ÷ hypotenuse. The hypotenuse is 1, so sine is just the height."],
  key:"The point is ({c:cos θ}, {s:sin θ}).",ctl:"Only {a:θ}. Sine is 0 at 0°, 1 at 90°, and −1 at 270°.",
  d:[["sin θ (say “sign”)","The y-coordinate of the point.",{a:45,show:["sin"]}],["Hypotenuse","The longest side of a right triangle. Here it is the radius.",{a:35,show:["cos","sin","radius"]}]]},
 {f:"wave",cam:SIDE,qcam:{y:58,p:19,z:1.06,t:2.12},a:235,t:"The height unrolls into a wave",quick:"Keep turning and the {s:height} draws the sine wave.",
  lead:"The circle keeps turning. Its height is copied down the line as the angle grows.",
  li:["Each blue stem is the **same length** as the blue leg in the circle.","Past halfway, the height drops below zero, so the wave does too.","After 360° the pattern repeats."],
  key:"The {s:sine wave} is the circle’s height, spread out by angle.",ctl:"The {a:θ} slider unrolls more or less of it.",
  d:[["Sine wave","The graph of y = sin θ: height against angle.",{k:"wave",fn:"sin"}],["Period","How much turn before it repeats. Here, 360°.",{k:"wave",fn:"sin",span:"360°"}]]},
 {f:"coswave",cam:{y:90,p:-78,z:1.08,t:2.3},qcam:{y:84,p:-66,z:1,t:2.25},a:235,t:"Cosine was there all along",quick:"Look from below and the {c:across} draws a wave too.",
  lead:"The camera swings underneath. The same spinning point also draws an amber wave.",
  li:["From below you see across, not up.","It starts at **1**, because at 0° the point is all the way right.","Same shape as sine, but a quarter turn ahead."],
  key:"One point, two shadows: {s:sine} from the side, {c:cosine} from below.",ctl:"Drag the model to swap views, or use the view buttons.",
  d:[["Cosine wave","The graph of y = cos θ: across against angle.",{k:"wave",fn:"cos"}],["Quarter turn ahead","Slide cosine right by 90° and it lands on sine.",{k:"wave"}]]},
 {f:"signs",cam:FRONT,a:140,t:"Signs change by quadrant",quick:"Left makes {c:cosine} negative. Down makes {s:sine} negative.",
  lead:"Watch the plus and minus signs light up as the point enters each quarter.",
  li:["Top right: both are positive.","Top left: across is negative. Bottom left: both are.","Bottom right: only up is negative."],
  key:"Right or left sets the {c:cosine} sign. Up or down sets the {s:sine} sign.",ctl:"Moving {a:θ} past 90°, 180° or 270° changes the quadrant.",
  d:[["Quadrant","One quarter of the circle, numbered 1 to 4.",{a:45,quads:true,show:["norad"]}],["Negative cosine","The point is left of center.",{a:150,show:["cos"]}]]},
 {f:"key",cam:FRONT,a:30,t:"The angles worth knowing",quick:"Learn the first quarter. The rest are mirror images.",
  lead:"Sixteen stops around the circle use the same few lengths, over and over.",
  li:["The lengths are 0, 1/2, √2/2, √3/2 and 1.","The four quarters are mirror images of each other.","Only the signs change."],
  key:"Know 0°, 30°, 45°, 60° and 90°, and you know the whole circle.",ctl:"The {a:θ} slider, or the Whole circle section below.",
  d:[["30° point","Long across, short up: "+point(30)+".",{a:30,show:["cos","sin"]}],["60° point","Short across, tall up: "+point(60)+".",{a:60,show:["cos","sin"]}]]}
],

explore:{t:"The whole circle",x:"Step through all 16 stops and read each point."},

examples:[
 {t:"Find cos 150° and sin 150°",lines:[
  {b:"Turn to 150°",t:"Past straight up, so the point is top left.",fig:{a:150,show:["arc"],al:"150°"}},
  {b:"Find the small angle",t:`180° − 150° = {a:${refAngle(150)}°} back to the flat axis.`,fig:{a:150,show:["ref"]}},
  {b:"Use the 30° lengths",t:`Long across is {c:${exact(30,"cos")}}. Short up is {s:${exact(30,"sin")}}.`,fig:{a:150,show:["cos","sin","cosl","sinl"],cl:exact(30,"cos"),sl:exact(30,"sin")}},
  {b:"Add the signs",t:`Left is negative, up is positive: ({c:${exact(150,"cos")}}, {s:${exact(150,"sin")}}).`,fig:{a:150,quad:2,show:["cos","sin","cosl","sinl"],cl:exact(150,"cos"),sl:"+"+exact(150,"sin")}}]},
 {t:`Your seat at ${W.a}° on a real wheel`,lines:[
  {b:"Read the wheel",t:`Radius ${W.r} ft. Center ${W.h} ft up. You stop at {a:${W.a}°}.`,fig:{k:"wheel",a:W.a,r:W.r,h:W.h,center:W.h+" ft",rim:W.r+" ft"}},
  {b:"Ask the unit circle",t:`At ${W.a}° the height is {s:sin θ = ${exact(W.a,"sin")}}.`,fig:{a:W.a,show:["arc","sin","sinl"],al:W.a+"°",sl:exact(W.a,"sin")}},
  {b:"Scale it up",t:`${W.r} × (${exact(W.a,"sin")}) = {s:${minus(W.off)} ft}. You are below the center.`,fig:{k:"wheel",a:W.a,r:W.r,h:W.h,up:minus(W.off)+" ft"}},
  {b:"Add the center height",t:`${W.h} − ${Math.abs(W.off)} = **${W.y} ft** above the ground.`,fig:{k:"wheel",a:W.a,r:W.r,h:W.h,high:W.y+" ft"}}]}
],

mistakes:[
 {t:"Swapping across and up",why:"The point is ({c:across}, {s:up}). Cosine comes first.",bad:"Swapped, you land at 60°, not 30°.",good:`30° is ${point(30)}: long across, short up.`,
  badFig:{a:30,g:60,gt:"60°",show:["ghost"]},goodFig:{a:30,show:["cos","sin","cosl","sinl"],cl:exact(30,"cos"),sl:exact(30,"sin")}},
 {t:"Forgetting the minus sign",why:"The small angle gives the length. The quadrant gives the sign.",bad:"Without the minus, you jump across to 30°.",good:`Left of center, so cos 150° = {c:${exact(150,"cos")}}.`,
  badFig:{a:150,g:30,gt:"30°",show:["ghost"]},goodFig:{a:150,quad:2,show:["cos","cosl"],cl:exact(150,"cos")}},
 {t:"Calculator in the wrong mode",why:"The calculator must match your angle: DEG for degrees, RAD for radians.",bad:`In RAD mode, sin(30) shows ${two(Math.sin(30))}.`,good:`In DEG mode, sin(30) shows ${Math.sin(rad(30)).toFixed(1)}.`,
  badFig:{k:"calc",mode:"RAD",out:minus(Math.sin(30).toFixed(3))},goodFig:{k:"calc",mode:"DEG",out:Math.sin(rad(30)).toFixed(1),ok:true}}
],

lab:{t:"Wheel lab",x:"Set the wheel, then park your seat at the goal height.",
  height:(r,h,a)=>h+r*Math.sin(rad(a))},

/* Each generator returns a question, its options, the calculated answer, and a picture for both sides. */
practice:{starters:[[0,11/30],[1,3/30],[2,9/30]],gens:[
 rng=>{const d=pick(KEY,rng),f=pick(["sin","cos"],rng),r=exact(d,f);return {deg:d,fn:f,q:`What is ${f} ${d}°?`,opts:options(r,values,4,rng),right:r,fig:{a:d,show:["arc"],al:d+"°"},
   why:`{${f==="sin"?"s":"c"}:${f==="sin"?"Up":"Across"}} at ${d}° is ${r}.`,whyFig:{a:d,show:[f,f+"l"],cl:r,sl:r}}},
 rng=>{const d=pick(KEY.filter(k=>k%90),rng),r=d+"°";return {deg:d,point:true,q:`Which angle has the point ${point(d)}?`,opts:options(r,[180-d,180+d,360-d,90-d].map(k=>((k%360)+360)%360+"°"),4,rng),right:r,fig:{a:0,show:["norad"],stops:true},
   why:`{c:Across ${exact(d,"cos")}}, {s:up ${exact(d,"sin")}} lands at ${d}°.`,whyFig:{a:d,show:["cos","sin","cosl","sinl"],cl:exact(d,"cos"),sl:exact(d,"sin")}}},
 rng=>{const d=pick(KEY.filter(k=>k%90),rng),f=pick(["sin","cos"],rng),r=exact(d,f);return {deg:d,fn:f,q:`What is ${f} ${radName(d)}?`,opts:options(r,values,4,rng),right:r,fig:{a:d,show:["arc"],al:radName(d)},
   why:`${radName(d)} is ${d}°. {${f==="sin"?"s":"c"}:${f==="sin"?"Up":"Across"}} there is ${r}.`,whyFig:{a:d,show:[f,f+"l"],cl:r,sl:r}}}
]},

/* Spinner game: each target has exactly one angle. */
game:{t:"Stop the spinner",x:"Stop the line on the angle that is called.",targets:rng=>{const d=pick(KEY,rng);return pick([
  {deg:d,say:`{a:${d}°}`},{deg:d,say:`{a:${radName(d)}}`},{deg:d,say:`the point ({c:${exact(d,"cos")}}, {s:${exact(d,"sin")}})`}],rng)}},

quiz:[
 {q:"What is sin 270°?",opts:["1","0","−1"],check:()=>exact(270,"sin"),fig:{a:270,show:["arc"],al:"270°"},why:"The point is straight down, so {s:up} is −1.",whyFig:{a:270,show:["sin","sinl"],sl:"−1"}},
 {q:"Which point is at 60°?",opts:[point(30),point(60),point(45)],check:()=>point(60),fig:{a:60,show:["arc"],al:"60°"},why:"60° is steep: {c:short across}, {s:tall up}.",whyFig:{a:60,show:["cos","sin","cosl","sinl"],cl:exact(60,"cos"),sl:exact(60,"sin")}},
 {q:"Where is cosine negative but sine positive?",opts:["Quadrant 2","Quadrant 3","Quadrant 4"],check:()=>"Quadrant "+[1,2,3,4].find(n=>Math.cos(rad(n*90-45))<0&&Math.sin(rad(n*90-45))>0),fig:{a:45,quads:true,show:["norad"]},why:"{c:Left} and {s:up} is the top left quarter.",whyFig:{a:135,quad:2,show:["cos","sin","cosl","sinl"],cl:"−",sl:"+",f:30}},
 {q:"What is cos 5π/6?",opts:["√3/2","−√3/2","−1/2"],check:()=>exact(150,"cos"),fig:{a:150,show:["arc"],al:"5π/6"},why:"5π/6 is 150°. It is far {c:left}: −√3/2.",whyFig:{a:150,show:["cos","cosl"],cl:"−√3/2"}},
 {q:"Radius 50 ft, center 60 ft up. How high is 30°?",opts:["85 ft","103 ft","110 ft"],check:()=>Math.round(60+50*Math.sin(rad(30)))+" ft",fig:{k:"wheel",a:30,r:50,h:60,center:"60 ft",rim:"50 ft",max:125},why:"60 + 50 × {s:1/2} = 85 ft.",whyFig:{k:"wheel",a:30,r:50,h:60,high:"85 ft",max:125}}
],

cards:[
 {q:"What makes it a unit circle?",a:"Its radius is 1.",fig:{a:40,show:["circle","norad"]},back:{a:0,show:["radius","radl"]}},
 {q:"What is cos θ on the circle?",a:"How far {c:across}: the x-value.",fig:{a:40,show:["arc"]},back:{a:40,show:["cos","cosl"]}},
 {q:"What is sin θ on the circle?",a:"How far {s:up}: the y-value.",fig:{a:40,show:["arc"]},back:{a:40,show:["sin","sinl"]}},
 {q:"What is tan θ on the circle?",a:"The {t:steepness}: sin θ ÷ cos θ.",fig:{a:35,show:["arc"]},back:{a:35,show:["tan"]}},
 {q:"Where does every angle start?",a:"On the right, along the positive x-axis.",fig:{a:70,show:["norad"]},back:{a:70,show:["arc"]}},
 ...[[0,"cos"],[30,"sin"],[45,"cos"],[60,"cos"],[90,"sin"],[120,"cos"],[180,"cos"],[225,"sin"],[330,"sin"]].map(([d,f])=>({q:`${f} ${d}° = ?`,check:()=>exact(d,f),a:`{${f==="sin"?"s":"c"}:${exact(d,f)}}`,fig:{a:d,show:["arc"],al:d+"°",ar:42},back:{a:d,show:[f,f+"l"],cl:exact(d,f),sl:exact(d,f)}})),
 {q:"Which quadrant has both negative?",a:"Quadrant 3, bottom left.",fig:{a:45,quads:true,show:["norad"]},back:{a:225,quad:3,show:["cos","sin"]}},
 {q:"When does the sine wave repeat?",a:"Every {a:360°}, one full trip.",fig:{k:"wave",fn:"sin"},back:{k:"wave",fn:"sin",span:"360°"}}
]
};
});

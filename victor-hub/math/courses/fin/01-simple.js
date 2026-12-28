/* Finance 1: Simple interest */
LESSON((K)=>{
const {pick,int,eqn,tbl}=K,r=K.r,$=(x,n)=>K.money(x,n??(Math.abs(x-Math.round(x))<1e-9?0:2)),A={y:0,p:6,z:1.32,t:0},T={y:-26,p:18,z:1.26,t:0};
/* one bar per year: blue start, green slice for each year of interest */
const st=(P,i,n,o={})=>({k:"bars",b:Array.from({length:n+1},(_,k)=>[String(k),[[P,"s"],...Array.from({length:k},()=>[P*i,"a"])],o.top===0?"":(k===n||!k)?$(P+P*i*k):""]),max:o.max||(P+P*i*n)*1.12,...o});
const one=(P,I,o={})=>({k:"bars",b:[["put in",[[P,"s"]],$(P)],["interest",[[I,"a"]],$(I)],["total",[[P,"s"],[I,"a"]],$(P+I)]],max:(P+I)*1.12,...o});
const num=o=>+o.replace("−","-").replace(/[^\d.\-]/g,"");
return {
id:"1",course:"fin",unit:1,title:"Simple interest",
hook:{t:"You lend a friend $500. What is a fair thank-you?",q:"They keep it for 3 years and pay you 4% of it each year. How much do you get back?",fig:st(500,.04,3,{top:0}),
 lead:"Interest is the price of using someone’s money. You get paid for waiting.",li:["4% of $500 is $20.","3 years: 3 × $20 = $60.","You get back $560."],key:"Simple interest pays the same amount every year."},
scene:K.bScene({ctl:[{k:"P",label:"Put in",min:100,max:1000,step:50,val:500,c:"s"},{k:"r",label:"Rate",min:1,max:15,step:.5,val:8,c:"t"},{k:"t",label:"Years",min:0,max:8,step:1,val:5,c:"t"}],anim:{k:"t",lo:0,hi:8,s:1.2},
 read:p=>{const n=Math.round(p.t),I=p.P*p.r/100;return [["Put in",$(p.P,0),"s"],["Each year",$(I,2),"a"],["Interest",$(I*n,2),"a"],["Total",$(p.P+I*n,2),"w"]]},
 bars(p,f){const n=Math.round(p.t),I=p.P*p.r/100,B=[];if(f==="parts")return {b:[{l:"put in",top:$(p.P,0),parts:[[p.P,"s"]]},{l:"interest",top:$(I*n,2),parts:[[I*n,"a"]]},{l:"total",top:$(p.P+I*n,2),parts:[[p.P,"s"],[I*n,"a"]]}],max:Math.max(p.P+I*8,1)*1.02};
  for(let k=0;k<=8;k++)B.push({l:String(k),top:k===n?$(p.P+I*k,0):"",parts:k<=n?[[p.P,"s"],...Array.from({length:k},()=>[I,"a"])]:[[0,"g"]]});return {b:B,max:(p.P+I*8)*1.02}}}),
variables:[
 {sym:"P",cls:"s",say:"pea",name:"principal",mean:"The money you start with.",up:"More interest, in step with it.",down:"Less interest.",ctl:["dollars",200,1000,200,600],fig:v=>one(v,v*.05*4,{max:1350}),out:v=>`{s:${$(v)}} at 5% for 4 years: {a:${$(v*.2)}} interest`},
 {sym:"r",cls:"t",say:"are",name:"yearly rate",mean:"The percent you earn each year. Write it as a decimal.",up:"Each green slice is thicker.",down:"Each slice is thinner.",ctl:["percent",2,20,2,6],fig:v=>st(500,v/100,4,{max:1000}),out:v=>`{t:${v}% = ${r(v/100)}}: {a:${$(5*v)}} a year`},
 {sym:"t",cls:"t",say:"tee",name:"time in years",mean:"How long the money is used. Months ÷ 12 gives years.",up:"One more slice each year.",down:"Fewer slices.",ctl:["years",1,8,1,3],fig:v=>st(500,.08,v,{max:900}),out:v=>`{t:${v}} years × {a:$40} = {a:${$(40*v)}}`},
 {sym:"I",cls:"a",say:"eye",name:"interest",mean:"The extra money for the use of the principal.",up:"You are paid more.",down:"You are paid less.",ctl:["interest",20,200,20,100],fig:v=>one(500,v,{max:760}),out:v=>`{s:$500} + {a:${$(v)}} = ${$(500+v)}`}],
terms:[
 ["Principal","The money you start with.","P, the amount invested or borrowed.",one(500,0)],["Interest","The fee for using money.","I = Prt",one(500,60)],["Rate","A percent each year.","r, written as a decimal.",eqn("4% = {t:0.04}")],["Simple interest","Interest on the starting money only.","I = Prt",st(500,.08,4)],["Future value","What it grows to.","A = P + I = P(1 + rt)",one(500,60)],["Maturity","The day the money is due back.","The end of the term.",{k:"time",n:3,at:[[0,"$500","s",.5],[3,"$560","w",.6]],u:"years"}]],
steps:[
 {f:"years",cam:A,p:{P:500,r:8,t:1},anim:false,t:"One year of interest",quick:"{s:$500} × {t:0.08} = {a:$40} for one year",lead:"Eight percent means 8 cents for each dollar.",li:["Turn 8% into 0.08.","Multiply by the principal.","$40 a year."],key:"One year: {s:P} × {t:r}",ctl:"Change the rate. The green slice gets thicker.",d:[["Percent to decimal","Move the point two places left.",eqn("8% = {t:0.08}","4.5% = {t:0.045}")]]},
 {f:"years",cam:T,p:{P:500,r:8,t:5},t:"The same slice every year",quick:"Each year adds the **same** {a:$40}. Five years: $200.",lead:"Simple interest only looks at the starting money. The slices never grow.",li:["Year 1: $40.","Year 2: another $40.","Year 5: $200 in all."],key:"{a:I} = {s:P}{t:rt}",ctl:"Add years. All the slices are equal.",d:[["The formula","Three things multiplied.",eqn("{a:I} = {s:P} × {t:r} × {t:t}")]]},
 {f:"parts",cam:A,p:{P:500,r:8,t:5},anim:false,t:"What you get back",quick:"Total = {s:what you put in} + {a:interest}",lead:"You get your own money back too. Do not forget it.",li:["Put in: $500.","Interest: $200.","Total: $700."],key:"A = P + I = P(1 + rt)",ctl:"The last bar stacks the first two.",d:[["In one step","The 1 is your own money.",eqn("A = 500(1 + 0.08 × 5)","= 500(1.4) = $700")]]},
 {f:"years",cam:T,p:{P:500,r:12,t:1},anim:false,t:"Months are parts of a year",quick:"The rate is **per year**, so time must be in **years** too.",lead:"9 months is not 9. It is 9/12 of a year.",li:["9 months = 0.75 year.","90 days: 90/360 or 90/365.","The problem tells you which."],key:"{t:t} = months ÷ 12",ctl:"One full year here. Nine months is three quarters of that slice.",d:[["9 months at 12%","500 × 0.12 × 0.75.",eqn("500 × 0.12 × {t:0.75}","= {a:$45}")]]},
 {f:"parts",cam:A,p:{P:400,r:5,t:3},anim:false,t:"Work backward",quick:"Know I and need another one? Divide by the rest.",lead:"$400 earned $60 in 3 years. What was the rate?",li:["60 = 400 × r × 3.","60 = 1200r.","r = 0.05 = 5%."],key:"r = I ÷ (Pt), and t = I ÷ (Pr)",ctl:"Set $400, 5% and 3 years to see $60.",d:[["Find the rate","Divide both sides.",eqn("{t:r} = 60 / (400 × 3)","= {t:0.05}")]]}],
examples:[
 {t:"You borrow $1,200 at 9% simple interest for 8 months. What do you owe?",lines:[["Time in years","8 ÷ 12.",eqn("{t:t} = 8/12")],["Interest","1200 × 0.09 × 8/12.",eqn("{a:I} = 1200 × 0.09 × 8/12")],["Work it out",`{a:${$(1200*.09*8/12)}}.`,eqn("{a:I = $72}")],["Answer","1200 + 72 = $1,272.",one(1200,72)]]},
 {t:"$800 grew to $920 in 2½ years. Find the rate",lines:[["Interest first","920 − 800.",one(800,120)],["Put it in","120 = 800 × r × 2.5.",eqn("120 = 2000{t:r}")],["Divide","120 ÷ 2000.",eqn("{t:r} = 0.06")],["Answer",`{t:${r(120/2000*100)}%} a year.`,eqn("{t:r = 6%}")]]}],
mistakes:[
 ["Leaving the percent as 8","8 means 800%.","500 × 8 = 4,000 is far too big.","500 × 0.08 = 40.",eqn("500 × {b:8} = 4000"),eqn("500 × {a:0.08} = 40")],
 ["Using months as years","The rate is per year.","9 months is not t = 9.","t = 9/12 = 0.75.",st(500,.12,9,{top:0}),st(500,.09,1)],
 ["Stopping at the interest","“How much do you owe?” means all of it.","$72 is only the interest.","1200 + 72 = $1,272.",one(0,72),one(1200,72)]],
practice:[
 rng=>{const P=100*int(rng,2,30),R=pick([3,4,5,6,8,10,12],rng),m=pick([3,4,6,8,9,12,18,24,36],rng),v=P*R/100*m/12;return {q:`${$(P)} at ${R}% simple interest for ${m%12?m+" months":m/12+" year"+(m>12?"s":"")}. What is the interest?`,right:K.money(v),wrong:K.far(v,[P*R/100*m,P+v,P*R/100,v*2],x=>K.money(x),.01),fig:one(P,0,{b:[["put in",[[P,"s"]],$(P)],["interest",[[P*.2,"a"]],"?"]],max:P*1.15}),why:`${P} × ${r(R/100)} × ${r(m/12,3)}.`,whyFig:one(P,v),test:o=>{let c=0;for(let k=0;k<m;k++)c+=P*R/1200;return Math.abs(c-num(o))<.006}}},
 rng=>{const P=100*int(rng,2,20),R=int(rng,2,12),t=int(rng,2,6),I=P*R*t/100;return {q:`${$(P)} earned ${$(I)} in ${t} years. What was the simple rate?`,right:R+"%",wrong:K.far(R,[R*t,R+2,R/t*2,I/P*50],x=>r(x,1)+"%",.03),fig:one(P,I),why:`${I} ÷ (${P} × ${t}) = ${r(R/100)}.`,whyFig:st(P,R/100,t),test:o=>Math.abs(P*parseFloat(o)/100*t-I)<1e-6}},
 rng=>{const P=100*int(rng,2,20),R=pick([4,5,6,8,10],rng),t=int(rng,1,8),v=P*(1+R*t/100);return {q:`${$(P)} at ${R}% simple interest for ${t} year${t>1?"s":""}. What is the total?`,right:$(v),wrong:K.far(v,[v-P,P*(1+R/100),P*(1+R*t/50),P+R*t],x=>$(Math.round(x)),.012),fig:st(P,R/100,t,{top:0}),why:`${P} + ${$(v-P)} interest.`,whyFig:one(P,v-P),test:o=>{let b=P;for(let k=0;k<t;k++)b+=P*R/100;return Math.abs(b-num(o))<.006}}}],
game:{t:"Wait for it",x:"Let the years pass. Stop when the interest reaches the amount called.",make:rng=>{const P=100*int(rng,2,10),R=pick([5,8,10,12],rng),t=int(rng,2,9);return {say:`{s:${$(P)}} at {t:${R}%}. Stop at {a:${$(P*R*t/100)}} interest`,lo:0,hi:10,step:.5,jump:1,start:0,target:t,tol:.5,show:v=>r(v)+" years",why:`${$(P*R/100)} a year × ${t}.`,fig:v=>({k:"bars",b:[["start",[[P,"s"]],$(P)],["now",[[P,"s"],[P*R/100*v,"a"]],r(v)+" yr"]],max:P*(1+R/10)*1.12,line:P*(1+R*t/100),lc:"a"})}}},
quiz:[
 ["$300 at 5% for 2 years, simple interest. How much interest?","$"+300*.05*2,["$15","$330","$3,000"],one(300,0),"300 × 0.05 × 2.",one(300,30)],
 ["6 months in years is…","0.5",["6","0.6","2"],eqn("6 months"),"6 ÷ 12.",eqn("6/12 = {t:0.5}")],
 ["7.5% as a decimal?","0.075",["0.75","7.5","0.0075"],eqn("{t:7.5%}"),"Move the point two places left.",eqn("{t:0.075}")],
 ["With simple interest, year 3 pays…","The same as year 1",["More than year 1","Less than year 1"],st(500,.08,3),"It always uses the starting money.",st(500,.08,3)],
 ["$200 grew to $250. What is the interest?","$"+(250-200),["$250","$450","$200"],one(200,50,{b:[["start",[[200,"s"]],"$200"],["end",[[200,"s"],[50,"a"]],"$250"]]}),"Total minus what you put in.",one(200,50)]],
cards:[
 ["What is interest?","The {a:fee} for using money.",eqn("why pay extra?"),one(500,60)],["Simple interest formula?","{a:I} = {s:P}{t:rt}",st(500,.08,4),eqn("{a:I} = {s:P} × {t:r} × {t:t}")],["What is principal?","The money you {s:start} with.",eqn("{s:P} = ?"),one(500,0)],["Total amount?","A = P + I = P(1 + rt)",one(500,200),eqn("A = P(1 + rt)")],["What unit must t be in?","{t:Years}, to match the rate.",eqn("9 months"),eqn("9/12 = {t:0.75}")],["How do you find the rate?","r = I ÷ (Pt)",eqn("60 = 400 × {t:r} × 3"),eqn("{t:r} = 0.05")]],
end:{t:"Same slice every year",x:"I = Prt. Next: what if the interest earns interest?",fig:st(500,.08,5)},
facts:[["8 mo",1200*.09*8/12,72],["nine",500*.12*.75,45]]
};});

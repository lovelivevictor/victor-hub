/* Finance Math: the money unit of MATH 1324 as its own course.
   Colors: blue = money you put in, green = interest, amber = interest on interest, violet = rate and time, red = interest you pay. */
MathKit.fin=(()=>{
  const pow=(i,n)=>(1+i)**n;
  return {
    grow:(P,i,n)=>P*pow(i,n), fva:(R,i,n)=>i?R*(pow(i,n)-1)/i:R*n, pva:(R,i,n)=>i?R*(1-pow(i,-n))/i:R*n, pmt:(L,i,n)=>i?L*i/(1-pow(i,-n)):L/n,
    /* A loan paid off in whole cents. Interest and payment are rounded to the nearest cent. The last payment clears what is left, so the balance ends at exactly 0. If rounding up clears it early, it stops there. */
    ledger(L,i,n){let b=Math.round(L*100);const pay=Math.round(this.pmt(L,i,n)*100),rows=[];for(let k=1;k<=n&&(b>0||k===1);k++){const int=Math.round(b*i),p=k===n?b+int:Math.min(pay,b+int);b-=p-int;rows.push({k,pay:p/100,int:int/100,prin:(p-int)/100,bal:b/100})}return rows},
    /* the same answers found one period at a time, to check the formulas */
    walk:{grow(P,i,n){for(let k=0;k<n;k++)P+=P*i;return P},fva(R,i,n){let b=0;for(let k=0;k<n;k++)b=b*(1+i)+R;return b},pva(R,i,n){let v=0;for(let k=1;k<=n;k++){let x=R;for(let j=0;j<k;j++)x/=1+i;v+=x}return v}}
  }})();
COURSE({
  id:"fin", name:"Finance Math", code:"Money unit of MATH 1324", icon:{k:"bars",b:[["",[[30,"s"]],""],["",[[30,"s"],[16,"a"]],""],["",[[30,"s"],[32,"a"],[14,"c"]],""]],max:80},
  note:"This is the finance unit of MATH 1324, given its own course so you can go slowly. It is not a separate Dallas College class number. All amounts are made up. This teaches the math; it is not financial advice. **Rounding:** keep every digit until the end, then round money to the nearest cent.",
  units:[
    {name:"One amount of money",lessons:[["1","Simple interest","01-simple.js"],["2","Compound interest","02-compound.js"],["3","Present value","03-present.js"]]},
    {name:"Rates and time",lessons:[["4","The effective rate","04-effective.js"],["5","How long money takes to grow","05-how-long.js"]]},
    {name:"Many payments",lessons:[["6","Annuities: saving a little each time","06-annuity.js"],["7","Present value of an annuity","07-pv-annuity.js"],["8","Loan payments","08-loans.js"]]}
  ]
});

/* Business Math, MATH 1324. A lesson opens once it has a file name. */
COURSE({
  id:"biz", name:"Business Math", code:"MATH 1324", icon:{k:"plot",w:[0,10,0,10],xt:0,yt:0,fx:[{f:x=>3+.35*x,c:"c",w:7},{f:x=>x,c:"s",w:7}],vb:"-150 -125 300 250"},
  units:[
    {name:"Lines and money",lessons:[["1","Functions","01-functions.js"],["2","Lines and slope","02-lines.js"],["3","Cost, revenue, profit and break-even","03-break-even.js"],["4","Supply, demand and equilibrium","04-supply-demand.js"]]},
    {name:"Curves",lessons:[["5","Quadratics and the best price","05-quadratics.js"],["6","Polynomial and rational functions","06-poly-rational.js"],["7","Piecewise functions","07-piecewise.js"]]},
    {name:"Systems and matrices",lessons:[["8","Systems of equations","08-systems.js"],["9","Matrices","09-matrices.js"],["10","Solving systems with matrices","10-row-reduce.js"]]},
    {name:"The best choice",lessons:[["11","Inequalities and regions","11-regions.js"],["12","Linear programming","12-linear-programming.js"],["13","The simplex method","13-simplex.js"]]},
    {name:"Growth and decay",lessons:[["14","Exponential growth and decay","14-exponential.js"],["15","Logarithms","15-logarithms.js"]]},
    {name:"Chance",lessons:[["16","Probability","16-probability.js"],["17","Combined events and counting","17-combined.js"],["18","Expected value","18-expected-value.js"]]}
  ]
});

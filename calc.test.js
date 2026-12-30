const a=require('assert'),{firstYear:f}=require('./demo/calc.js');
const b={visitors:1000,startPct:1,gift:10,keepPct:100,feePct:0,petCost:40};
a.equal(f(b).gross,10*10*78); a.equal(f(b).active,120); a.equal(f(b).pets,30);
a.equal(f({...b,keepPct:0}).gross,1200); a.equal(f({...b,feePct:100}).net,0); a.equal(f({...b,visitors:0}).net,0); a.equal(f({...b,petCost:0}).pets,0);
console.log('calc ok');

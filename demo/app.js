const $ = id => document.getElementById(id), M = window.MODEL;
const YN = [[1,'Yes'],[2,'No'],[3,'Not sure']];
const FIELDS = [['type','Type',[[1,'Dog'],[2,'Cat']]],['age','Age in months',12],['gender','Sex',[[1,'Male'],[2,'Female'],[3,'Mixed group']]],
 ['size','Adult size',[[1,'Small'],[2,'Medium'],[3,'Large'],[4,'Extra large']]],['fur','Fur',[[1,'Short'],[2,'Medium'],[3,'Long']]],
 ['vaccinated','Vaccinated',YN],['dewormed','Dewormed',YN],['sterilized','Sterilised',YN],['health','Health',[[1,'Healthy'],[2,'Minor injury'],[3,'Serious injury']]],
 ['mixed','Mixed breed',[[1,'Yes'],[0,'No']]],['fee','Adoption fee (0 if free)',0],['photos','Number of photos',3],['quantity','Pets in listing',1],['desc','Description length (characters)',250]];
const SAMPLE = [['Biscuit',[1,60,1,2,1,1,1,1,1,1,0,1,1,60],415],['Miso',[2,2,2,1,2,2,1,2,1,0,0,5,1,300],250],['Bruno',[1,96,1,3,1,1,1,1,2,1,0,2,1,180],415],
 ['Pepper',[2,36,2,2,1,1,1,1,1,1,0,2,1,120],250],['Tilly',[1,3,2,2,1,2,1,2,1,1,0,4,1,400],415],['Shadow',[1,30,1,2,1,3,3,2,1,1,0,1,1,40],415]];
const fresh = () => SAMPLE.map(([name,row,goal]) => ({name,row,goal,given:0}));
let pets = fresh();
const label = r => {
  const f = FIELDS.find(x => x[0] === r.f), v = Array.isArray(f[2]) ? f[2].find(o => o[0] === r.value)[1].toLowerCase() : r.value;
  return `${f[1].replace(' (0 if free)','')}: ${v}`;
};
const el = (t, text, cls) => { const e = document.createElement(t); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
// Highest estimated wait first; fully funded pets drop to the end.
const order = () => pets.slice().sort((a,b) => (a.given >= a.goal) - (b.given >= b.goal) || score(M,b.row) - score(M,a.row));
function sponsor(p) {
  const add = Math.min(+$('amt').value, p.goal - p.given); p.given += add; draw();
  $('status').textContent = `Simulated: RM${add} a month for ${p.name}. ${p.name} now has RM${p.given} of RM${p.goal}.`;
}
function draw() {
  $('pets').replaceChildren(...order().map(p => {
    const c = el('article',null,'card'), full = p.given >= p.goal, why = reasons(M,p.row);
    c.append(el('h3',p.name), el('p',`${p.row[0]===1?'Dog':'Cat'}, ${p.row[1]<24?p.row[1]+' months':Math.floor(p.row[1]/12)+' years'}`,'mute'),
      el('p',`${Math.round(score(M,p.row)*100)}% estimated chance of waiting over 100 days`,'risk'));
    if (why.length) { const u = el('ul'); why.forEach(r => u.append(el('li',label(r)))); c.append(el('p','Raising the estimate:','mute'), u); }
    const g = el('progress'); g.max = p.goal; g.value = p.given; g.setAttribute('aria-label',`${p.name} funding`);
    const b = el('button', full ? 'Fully sponsored' : `Sponsor ${p.name}`); b.disabled = full; if (full) b.style.opacity = .55; b.onclick = () => sponsor(p);
    c.append(g, el('p',`RM${p.given} of RM${p.goal} monthly care`,'mute'), b); return c;
  }));
  $('next').disabled = pets.every(p => p.given >= p.goal);
}
$('next').onclick = () => sponsor(order()[0]);
$('reset').onclick = () => { pets = fresh(); $('status').textContent = 'Demo reset.'; draw(); };
const add = (text, input) => { const l = el('label',text); l.append(input); $('f').append(l); return input; };
const inp = (id, type, v, min, max) => { const i = el('input'); Object.assign(i,{id,type,required:true}); if (type==='number') Object.assign(i,{min,max,step:1}); else i.maxLength = 40; i.value = v; return i; };
add('Name', inp('name','text','')); 
for (const [k,t,o] of FIELDS) {
  if (!Array.isArray(o)) { add(t, inp('x_'+k,'number',o,k==='quantity'?1:0,{age:300,quantity:20,photos:30}[k]||10000)); continue; }
  const s = el('select'); s.id = 'x_'+k; o.forEach(([v,n]) => { const q = el('option',n); q.value = v; s.append(q); }); add(t,s);
}
add('Monthly care cost (RM)', inp('goal','number',415,1,5000)); $('f').append(el('button','Add this pet'));
$('f').onsubmit = e => {
  e.preventDefault(); const row = FIELDS.map(f => +$('x_'+f[0]).value), name = $('name').value.trim(); if (!name) return;
  pets.push({name,row,goal:+$('goal').value,given:0}); draw();
  $('status').textContent = `${name} added: ${Math.round(score(M,row)*100)}% estimated chance of waiting over 100 days.`; $('status').scrollIntoView({block:'center'}); $('name').value = '';
};
const m = M.metrics, pc = v => Math.round(v*100)+'%';
$('trust').append(el('p',`Tested on ${m.n.toLocaleString('en')} past PetFinder.my listings, with each rescuer's pets kept out of the data used to score them. Of the 10% rated most likely to wait, ${pc(m.top10)} were still not adopted after 100 days, against ${pc(m.base)} overall. AUC ${m.auc}.`),
 el('p','The listings are old and from Malaysia, so a shelter elsewhere should check it on its own records first. It estimates waiting, not donations, and the listed facts are patterns, not causes. Never use it to decide which animals receive care.'));
const T = el('table'), H = el('tr'); ['Estimated','Actually waited','Listings'].forEach(t => H.append(el('th',t))); T.append(H);
m.calibration.forEach(r => { const q = el('tr'); [pc(r[0]),pc(r[1]),r[2]].forEach(v => q.append(el('td',v))); T.append(q); }); $('trust').append(T);
draw();
const CALC = [['visitors','Visitors a month',500,0,1000000,1],['startPct','Visitors who start a monthly gift (%)',0.5,0,100,0.1],['gift','Monthly gift (RM)',30,1,1000,1],
 ['keepPct','Sponsors who stay each month (%)',97,0,100,0.1],['feePct','Payment fees (%)',6.5,0,50,0.5],['petCost','Monthly care cost per pet (RM)',415,1,5000,1]];
CALC.forEach(([k,t,v,min,max,step]) => { const l = el('label',t), i = inp('c_'+k,'number',v,min,max); i.step = step; l.append(i); $('calc').append(l); });
function calc() {
  if (!$('calc').checkValidity()) { $('calcout').textContent = 'Check the numbers above: one is missing or out of range.'; return; }
  const r = firstYear(Object.fromEntries(CALC.map(([k]) => [k, +$('c_'+k).value]))), rm = v => 'RM' + Math.round(v).toLocaleString('en');
  $('calcout').textContent = `On these assumptions: ${rm(r.net)} in the first year after fees. By month 12, about ${r.active.toFixed(1)} sponsors give ${rm(r.lastMonth)} a month, enough for the full care of ${r.pets.toFixed(1)} pets.`;
}
$('calc').oninput = calc; $('calc').onsubmit = e => e.preventDefault(); calc();

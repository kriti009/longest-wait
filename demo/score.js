// Runs the exported trees. Same maths as scikit-learn; checked by parity.test.js.
function score(model, row) {
  let s = model.base;
  for (const t of model.trees) {
    let n = t[0];
    while (n.length > 1) n = t[row[n[0]] <= n[1] ? n[2] : n[3]];
    s += n[0];
  }
  return 1 / (1 + Math.exp(-(model.a * s + model.b)));
}
// Which facts move this estimate most, compared with a typical listing. Associations, not causes.
function reasons(model, row) {
  const p = score(model, row);
  return model.features.map((f, i) => {
    const r = row.slice(); r[i] = model.typical[f];
    return { f, value: row[i], delta: p - score(model, r) };
  }).filter(x => x.delta > 0.015).sort((a, b) => b.delta - a.delta).slice(0, 3);
}
if (typeof module !== 'undefined') module.exports = { score, reasons };

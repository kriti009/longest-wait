// First-year sponsorship income for a shelter. Every input is an assumption the shelter can change.
function firstYear({ visitors, startPct, gift, keepPct, feePct, petCost }) {
  const fresh = visitors * startPct / 100; let active = 0, gross = 0;
  for (let m = 0; m < 12; m++) { active = active * keepPct / 100 + fresh; gross += active * gift; }
  const net = gross * (1 - feePct / 100), lastMonth = active * gift * (1 - feePct / 100);
  return { active, gross, net, lastMonth, pets: petCost > 0 ? lastMonth / petCost : 0 };
}
if (typeof module !== 'undefined') module.exports = { firstYear };

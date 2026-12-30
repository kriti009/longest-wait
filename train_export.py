"""Train a small, calibrated "likely to wait over 100 days" model and export it as JSON for the browser."""
import json, numpy as np, pandas as pd
from sklearn.model_selection import GroupKFold
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, brier_score_loss
d = pd.read_csv('data/train.csv'); y = (d.AdoptionSpeed == 4).astype(int).values; g = d.RescuerID
X = pd.DataFrame({'type': d.Type, 'age': d.Age, 'gender': d.Gender, 'size': d.MaturitySize, 'fur': d.FurLength,
  'vaccinated': d.Vaccinated, 'dewormed': d.Dewormed, 'sterilized': d.Sterilized, 'health': d.Health,
  'mixed': ((d.Breed1 == 307) | (d.Breed2 > 0)).astype(int), 'fee': d.Fee, 'photos': d.PhotoAmt,
  'quantity': d.Quantity, 'desc': d.Description.fillna('').str.len()}).astype(float)
# Location is left out on purpose: Malaysian states mean nothing to other shelters.
mk = lambda: HistGradientBoostingClassifier(max_iter=120, learning_rate=.07, max_leaf_nodes=8, min_samples_leaf=60, l2_regularization=5, early_stopping=False, random_state=0)
raw = np.zeros(len(d)); folds = np.zeros(len(d), int)
for k, (a, b) in enumerate(GroupKFold(5).split(X, y, g)):
    raw[b] = mk().fit(X.iloc[a], y[a]).decision_function(X.iloc[b]); folds[b] = k
# Platt calibration, itself cross-fitted so the reported numbers are out of sample
p = np.zeros(len(d))
for k in range(5):
    t = folds != k
    p[~t] = LogisticRegression(C=1e6).fit(raw[t, None], y[t]).predict_proba(raw[~t, None])[:, 1]
cal = LogisticRegression(C=1e6).fit(raw[:, None], y)
top = np.argsort(-p)[:len(p)//10]
q = pd.qcut(p, 10, labels=False, duplicates='drop')
table = [[round(float(p[q == i].mean()), 3), round(float(y[q == i].mean()), 3), int((q == i).sum())] for i in range(q.max()+1)]
m = {'auc': round(roc_auc_score(y, p), 3), 'brier': round(brier_score_loss(y, p), 4), 'base': round(float(y.mean()), 3),
     'top10': round(float(y[top].mean()), 3), 'n': len(d), 'calibration': table}
f = mk().fit(X, y); trees = []
for (t,) in f._predictors:
    trees.append([[round(float(n['value']), 5)] if n['is_leaf'] else [int(n['feature_idx']), float(n['num_threshold']), int(n['left']), int(n['right'])] for n in t.nodes])
out = {'features': list(X), 'base': float(np.ravel(f._baseline_prediction)[0]), 'a': float(cal.coef_[0, 0]), 'b': float(cal.intercept_[0]),
       'typical': {c: float(X[c].median()) for c in X}, 'metrics': m, 'trees': trees}
json.dump(out, open('demo/model.json', 'w'), separators=(',', ':'))
# Parity fixtures: synthetic rows only, no source data
r = np.random.default_rng(0); S = pd.DataFrame({c: r.choice(X[c].values, 300) for c in X})
json.dump({'rows': S.values.tolist(), 'p': cal.predict_proba(f.decision_function(S)[:, None])[:, 1].tolist()}, open('parity.json', 'w'))
print(json.dumps(m, indent=1))
open('demo/model.js', 'w').write('window.MODEL=' + open('demo/model.json').read() + ';')

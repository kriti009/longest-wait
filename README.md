# Longest Wait

A demo that helps donors sponsor the shelter pets likely to wait longest for a home. Built for the PetFinder.my "AI Fur Good" contest on Kaggle.

- `index.html`: the whole demo in one file. Open it in a browser; the model runs there, with no server.
- `demo/`: the source files. `python3 build.py` joins them into `longest-wait-demo.html`.
- `notebook/`: training and validation notebook. It needs the contest data, which is not included here.
- `train_export.py`: local training and export script.
- `calc.test.js`: checks for the donation calculator (`node calc.test.js`).

The pets are invented and sponsorships are simulated. No money is taken. The model predicts waiting time from old Malaysian listings; it does not predict donations and must not decide which animals receive care.

In five-fold validation on Kaggle, 58.8% of the model's top 10% waited over 100 days, against 28.0% of all listings.

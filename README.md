# Heart Rate Recovery with ODEs

Explore a two-phase heart-rate simulation and a logistic regression classifier trained on synthetic records. The public web interface lets you change the simulation settings and inspect individual classifier decisions. The Python script and notebook contain the original coursework.

**[Open Heart Rate Recovery](https://solankyyy-pulse-lab.vercel.app/)** · [Explore the classifier](https://solankyyy-pulse-lab.vercel.app/#classifier) · [Read the method and results](https://solankyyy-pulse-lab.vercel.app/#method)

## Try the two experiments

| Experiment | What to try |
| --- | --- |
| Heart-rate recovery | Choose a workload preset. Adjust the activity target, the duration or the recovery rate. Compare the peak with the rate one minute into recovery, or expand the minute-by-minute table. |
| Synthetic classification | Choose a held-out case and compare the model’s four class scores with the rule that generated its label. Filter to different predictions to explore the errors. |

## What is being modelled?

**Recovery.** The companion simulates a first-order differential equation, $dH/dt = k(T-H)$. During activity, $T$ is the selected target. During recovery, $T$ is the resting rate and the curve starts at the final activity value. The web interface solves each phase analytically. The original script uses the activity value as both the target and the rate in its activity branch.

**Classification.** The Python generator creates six features per record, including age, BMI, pulse, activity level, hours of sleep and systolic blood pressure. Labels come from ordered rules on pulse and BMI, pressure, and BMI and sleep, with a default class for all remaining rows. The classifier trains on those six static features. The simulated heart-rate curve is computed separately.

The generator produces labels 0–3. The CLI includes five disease display names, and its names for labels 2 and 3 disagree with the comments in the generator. The classifier uses the generating rule names so the display can be checked against [the source](main.py). This is an educational experiment with synthetic labels and no clinical validation.

## Results from the published run

| Training rows | Held-out rows | Correct rule predictions | Accuracy on synthetic test data |
| ---: | ---: | ---: | ---: |
| 800 | 200 | 183 | 91.5% |

The published run uses NumPy seed 42, an 80/20 split with `random_state=42`, and scikit-learn 1.8.0. The standard scaler and logistic regression are fitted on the training rows. All 200 sets of browser class scores were checked against Python’s `predict_proba`. The [evaluation](https://solankyyy-pulse-lab.vercel.app/#method) shows the confusion matrix.

## Run the original coursework

Use a Python environment with NumPy, pandas, SciPy and scikit-learn.

```sh
python -m pip install numpy pandas scipy scikit-learn
python main.py
```

The CLI accepts fictional input values and expects one number for systolic blood pressure. It generates a fresh random dataset on each run. Open the [original notebook](Untitled15.ipynb) for the notebook version, or download the [fitted parameters and held-out cases](https://solankyyy-pulse-lab.vercel.app/model.json) used by the hosted interface.

Developed by **Solanki Om Narendra** · B.Tech AIML, Jain University.

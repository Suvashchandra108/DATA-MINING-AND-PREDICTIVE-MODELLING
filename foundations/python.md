# Python for data

You need NumPy for arrays, pandas for tables and Matplotlib for pictures. Every box below is live: change the code and press **Run**. Run them from top to bottom, because later boxes use the earlier ones. Reading code is not practice.

## NumPy: think in whole arrays

```python run
import numpy as np
spend = np.array([1200, 1500, 900, 2100])
print(spend * 1.05)            # every price up by 5%
print(spend[spend > 1000])     # filter without a loop
print(spend.mean(), spend.std(ddof=1))   # ddof=1 gives the sample version
```

`axis=0` works down the rows and gives one answer per column. `axis=1` works across and gives one per row.

## pandas: the five moves

```python run
import pandas as pd
BASE = "https://raw.githubusercontent.com/Suvashchandra108/DATA-MINING-AND-PREDICTIVE-MODELLING/main/datasets/"
df = pd.read_csv(BASE + "students.csv")

df.info()                                             # 1. inspect types and gaps
hostel = df[df["hostel"] == "yes"]                    # 2. filter rows
df["spend_per_visit"] = df["monthly_spend"] / (4.3 * df["visits_per_week"].replace(0, np.nan))  # 3. derive
df.groupby("programme")["monthly_spend"].median()     # 4. split, apply, combine
df.sort_values("monthly_spend", ascending=False).head()  # 5. sort and look
```

Always look at the sorted extremes. That last line exposes the typing errors straight away.

## Matplotlib: one question for each plot

```python run
import matplotlib.pyplot as plt
fig, ax = plt.subplots(figsize=(6, 4))
ax.scatter(df["visits_per_week"], df["monthly_spend"], alpha=0.5)
ax.set(xlabel="Visits per week", ylabel="Monthly spend (₹)", title="Do frequent visitors spend more?")
plt.show()
```

A plot without axis labels and units earns no marks in this course.

## scikit-learn: fit, then predict

```python run
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
d = df.dropna(subset=["monthly_spend"]).query("monthly_spend < 9000")
Xtr, Xte, ytr, yte = train_test_split(d[["visits_per_week"]], d["monthly_spend"], random_state=0)
model = LinearRegression().fit(Xtr, ytr)   # learn from the training part only
print(model.score(Xte, yte))               # judge on data it has never seen
```

## Mistakes everyone makes once

| Mistake | Fix |
|---|---|
| Fitting a scaler on all the data, then splitting | Split first; fit on the training part only |
| `df[a > 1 and b < 2]` | `df[(a > 1) & (b < 2)]` |
| Results change on every run | Set `random_state` |
| Trusting a cell run out of order | Runtime, then "Restart and run all", before you submit |

## Practise

1. Which programme has the highest median spend?
2. How many students visit more than 10 times a week *and* live in the hostel?
3. Plot a histogram of `avg_wait_min`. Describe its shape in one sentence.

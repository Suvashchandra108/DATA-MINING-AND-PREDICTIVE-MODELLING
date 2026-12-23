# Module 1: Can we trust this data?

The canteen manager hands you `students.csv` and asks who spends the most. The top name spends ₹35,200 a month on idli. Before any clever algorithm, you need to know whether to believe that. This module is about earning the right to analyse.

**Outcome:** CO1. **Labs:** [1 and 2](/labs/README.md). **You need:** [Statistics](/foundations/statistics.md), [Linear algebra](/foundations/linear-algebra.md).

## You have already met this

- Your payment app says you spent ₹4,200 on food this month. It **aggregated** dozens of payments.
- A form asks for your age and someone types 2006. That is an **impossible value**, and somebody has to decide what to do with it.
- Your phone counts steps, and must ignore the shaking of a bus. That is **noise**.

## Data mining and knowledge discovery

**Data mining** is the extraction of patterns from large amounts of data that are valid, new, useful and understandable. All four words matter. "Customers who buy a veg thali are vegetarian" is valid, but nobody will pay you for it.

Mining is one step in the wider process of **knowledge discovery in databases (KDD)**:

| Stage | What happens | At the canteen |
|---|---|---|
| Selection | choose the relevant data | billing records, not CCTV |
| Pre-processing | clean errors and gaps | fix the ₹35,200 |
| Transformation | reshape and scale | visits and spend on one scale |
| Data mining | find patterns | groups of similar students |
| Interpretation | judge and use them | is this group worth a new offer? |

The arrows go backwards too. A strange pattern usually sends you back to cleaning.

**How the field grew.** File processing (1960s) gave way to relational databases and SQL (1970s–80s), then data warehouses and OLAP, and the term *KDD* around 1989. The 1990s brought Apriori and other scalable algorithms, the 2000s web and stream mining, and the 2010s big-data platforms and deep learning. Today AI assistants write much of the code, which makes *checking* results the scarcer skill. That is why CO5 exists.

<div class="demo" data-demo="pipeline"></div>

### See the damage five rows can do

Predict first: how much can five wrong rows out of 600 change a correlation?

```python run
df = pd.read_csv("datasets/students.csv").drop_duplicates()
per_visit = df["monthly_spend"] / (4.3 * df["visits_per_week"].replace(0, np.nan))
clean = df[~(per_visit > 300) | (df["monthly_spend"] < 4871)]
print("Rows removed:", len(df) - len(clean))
print("Correlation before:", round(df["visits_per_week"].corr(df["monthly_spend"]), 2))
print("Correlation after: ", round(clean["visits_per_week"].corr(clean["monthly_spend"]), 2))
```

**Now change it.** Change 300 to 60 and run it again. Now you are deleting honest customers. How would you notice?

## Types of data

| Type | Meaningful operations | Example | Typical value |
|---|---|---|---|
| Nominal | same or different | programme | mode |
| Binary | same or different | hostel yes/no | proportion |
| Ordinal | order | satisfaction 1–5 | median |
| Interval | differences | temperature in °C | mean |
| Ratio | ratios too | spend in ₹ | mean |

"Twice as satisfied" makes no sense for a 1–5 rating, but "twice the spend" does. The type decides which statistics are legal.

A binary attribute is **symmetric** if both values matter equally (hostel or not) and **asymmetric** if presence matters more (item bought). Module 2 needs this distinction. **Time-series** data adds order: shuffle the rows and you destroy the information.

## Characteristics of a dataset

- **Dimensionality.** The number of attributes. As it grows, points spread out and all distances become similar, so "nearest" loses meaning. This is the *curse of dimensionality*.
- **Sparsity.** The share of entries that are zero or empty. An average canteen order holds about 1.9 of 12 items, so the order–item table is roughly 84% zeros.
- **Distribution.** Is it symmetric, skewed, or many-peaked? Distance to campus is skewed: hostel residents sit near zero and a few people travel 40 km.

## Data quality

### Missing values

Ask *why* a value is missing before you fill it.

| Mechanism | Meaning | Example | Reasonable action |
|---|---|---|---|
| MCAR | unrelated to anything | a server hiccup | drop rows or impute |
| MAR | explained by other columns | first-years skip the form | impute using those columns |
| MNAR | depends on the missing value itself | big spenders hide their spending | model it, and say so |

Common fills are the median (numeric), the mode (categorical), the group median, or nearest neighbours. Filling with one constant shrinks the variance, so add an indicator column when missingness may itself be informative.

### Noise

Noise is random error on top of the true value. **Smoothing by binning** sorts the values, splits them into bins and replaces each by its bin mean:

> 4, 8, 15 | 21, 21, 24 | 25, 28, 34 becomes 9, 9, 9 | 22, 22, 22 | 29, 29, 29

Moving averages do the same for time series.

### Outliers

Two standard tests:

- **z-score:** flag $|x-\bar x|/s>3$
- **IQR rule:** flag anything outside $[Q_1-1.5\,\mathrm{IQR},\;Q_3+1.5\,\mathrm{IQR}]$

In our data $Q_1=1311$ and $Q_3=2735$, so the upper fence is $2735+1.5\times1424=4871$. The IQR rule flags 7 students and the z-score rule only 5, because the outliers inflate the very standard deviation used to catch them. This is called **masking**.

What is at stake? The correlation between visits and spend is **0.46** in the raw file. Remove the five entries that imply more than ₹300 a visit, all with an extra zero, and it becomes **0.96**. Five rows in six hundred hid the main fact about the business.

> An outlier is a question, not a mistake. An extra zero is an error. A genuine big spender is your best customer. Investigate before you delete, and write down what you did.

### Duplicates and inconsistencies

Five students appear twice. Look also for "CSE" and "C.S.E.", mixed date formats and impossible values such as a negative waiting time.

## Pre-processing methods

**Aggregation** combines rows, such as orders into daily totals. It cuts noise and size but hides detail.

**Sampling** works on part of the data:

| Method | Use it when |
|---|---|
| Simple random | the population is fairly uniform |
| Stratified | a small group must be represented |
| Cluster | whole sections are easier to reach than individuals |

Stratify your train/test split whenever classes are unbalanced.

### Transformation

$$\text{min–max: } x'=\frac{x-\min}{\max-\min}\qquad \text{standard: } z=\frac{x-\bar x}{s}\qquad \text{robust: } \frac{x-\text{median}}{\mathrm{IQR}}$$

Standardisation is also called z-score normalisation. It recentres and rescales, but does *not* make skewed data normal. For right-skewed positive values, try $\log(1+x)$.

**Worked example.** Spend 1200, 1800, 3000. Min–max gives 0, 0.33 and 1.

<div class="demo" data-demo="scaling"></div>

Distance-based methods (k-NN, K-means) and PCA need scaling. Decision trees do not.

### Encoding

One-hot encode nominal values. Map ordinal values to ordered integers. Writing CSE = 1, ECE = 2, Mech = 3 would tell the model that Mech is three times CSE.

### Compare the scalers yourself

```python run
x = np.array([1200, 1400, 1900, 2200, 2800, 30000])   # the last value has an extra zero
print("min-max :", ((x - x.min()) / (x.max() - x.min())).round(2))
print("z-score :", ((x - x.mean()) / x.std()).round(2))
q1, q3 = np.percentile(x, [25, 75])
print("robust  :", ((x - np.median(x)) / (q3 - q1)).round(2))
```

**Now change it.** Replace 30000 by 3000. Which line changes least for the first five students?

### Discretisation

Turning a continuous value into intervals.

- **Equal width:** same interval size; an outlier can leave most bins empty.
- **Equal frequency:** the same number of points in each bin.
- **Supervised (entropy-based):** pick cuts that best separate the classes.

**Worked example.** Values 5, 7, 8, 12, 15, 35 in three bins. Equal width is $(35-5)/3=10$, giving {5, 7, 8, 12}, {15}, {35}. In the usual convention a boundary value goes to the upper bin, so 15 is in the second. Equal frequency gives {5, 7}, {8, 12}, {15, 35}.

## Fewer columns

### Feature selection keeps some original columns

| Approach | How | Cost | Example |
|---|---|---|---|
| Filter | score each feature without a model | low | correlation, chi-square, mutual information |
| Wrapper | try subsets with a model | high | recursive feature elimination |
| Embedded | selection happens during training | medium | lasso, tree importance |

### Dimensionality reduction builds new columns

**PCA** finds perpendicular directions of greatest variance:

1. Standardise the columns.
2. Compute the covariance matrix $C$.
3. Find its eigenvectors and eigenvalues.
4. Keep the top $k$ and project: $Z=XW_k$.

The share of variance kept is $\sum_{i\le k}\lambda_i/\sum_i\lambda_i$. If the eigenvalues are 3 and 1, the first component keeps 75%.

<div class="demo" data-demo="pca"></div>

PCA ignores the target. The direction of greatest variance need not be the one that predicts renewal.

## The leak that ruins projects

If you compute the mean, scaler or best features on *all* the data and split afterwards, the test set has already influenced training, and your score is a fantasy. Put every step in a pipeline:

```python run
from sklearn.pipeline import make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import RobustScaler
from sklearn.linear_model import LogisticRegression
model = make_pipeline(SimpleImputer(strategy="median"), RobustScaler(), LogisticRegression())
```

## Common mistakes

| Mistake | What goes wrong | Do this instead |
|---|---|---|
| Filling gaps with 0 | A missing wait becomes the best service of the year | Use the median, and add a “was missing” column if the gap itself may mean something |
| Deleting every outlier | Your best customers vanish | Ask whether the value is possible before you ask whether it is unusual |
| Numbering categories 1, 2, 3 | The model believes Mech is three times CSE | One-hot encode nominal data |
| Scaling before splitting | The test score is too good to be true | Split first, then fit every step on training data |

## Remember three things

1. Look at the data before you compute with it.
2. An outlier is a question, not an error.
3. Whatever you learn from the data, learn it from the training part only.

## Key terms

Definitions here are written for this course. The last column says where the textbooks treat the same idea, so you can compare the wording. Full titles and editions are on the [textbook guide](/textbooks.md).

| Term | Meaning | Read more in |
|---|---|---|
| **Data mining** | The search through large amounts of data for patterns that hold up, were not already known, and can be acted on. | Han §1.2; Tan ch. 1; Delen ch. 2 |
| **Knowledge discovery (KDD)** | The whole route from raw data to a usable conclusion: select, clean, transform, mine, then interpret. Mining is one stage of it. | Han §1.2; Tan ch. 1; Delen ch. 3 |
| **Attribute** | One measured property of every object in a dataset; a column. Its type decides which operations on it make sense. | Han §2.1; Tan ch. 2 |
| **Noise** | Random disturbance that moves a recorded value away from the true one. | Han §3.2; Tan ch. 2 |
| **Outlier** | An object so unlike the rest that you suspect a different process produced it. | Han §12.1; Tan ch. 9 |
| **Normalisation** | Re-expressing values on a common scale so that no column dominates just because of its units. | Han §3.5 |
| **Discretisation** | Replacing a continuous value by the interval it falls in. | Han §3.5; Tan ch. 2 |
| **Feature selection** | Keeping the columns that help and leaving out those that are irrelevant or repeat others. | Han §3.4; Tan ch. 2; James ch. 6 |
| **Principal component** | A new axis, made by mixing the original columns, along which the data varies as much as possible while staying perpendicular to earlier components. | Han §3.4; James ch. 12 |

## Check yourself

```quiz
Q: Satisfaction is recorded from 1 to 5. Which type is it?
- Ratio
* Ordinal
- Nominal
E: The order matters, but the gaps between steps are not guaranteed to be equal.

Q: Why did the z-score rule catch fewer outliers than the IQR rule?
* The outliers inflated the standard deviation
- The z-score rule needs more data
- The IQR rule is always stricter
E: Extreme values stretch s, which widens the acceptance band. This is masking.

Q: High spenders are more likely to leave the spending question blank. This is…
- MCAR
- MAR
* MNAR
E: The chance of being missing depends on the missing value itself.

Q: Which order is correct?
- Scale all data, then split
* Split, fit the scaler on training data, apply it to both parts
- Split, then fit a separate scaler on each part
E: The test set must be treated like future data. You can use what you learnt in training, nothing else.
```

## Questions for class

1. Is it ever right to keep an outlier you know is an error?
2. An AI assistant fills all missing values with 0. For which columns in our data is that harmless, and for which is it a disaster?
3. Would you rather have 1,000 clean rows or 100,000 dirty ones? What does it depend on?

**Next:** [coding challenges](/challenges.md), [practice questions](/practice/module-1.md), [Assignment 1](/assignments/assignment-1-standard.md), or [Module 2](/modules/module-2.md).

# Module 3: What drives spending?

The data is clean. Now we look at it properly, find natural groups of students, and build our first predictive models.

**Outcomes:** CO3, CO4. **Labs:** [5 and 6](/labs/README.md). **You need:** [Statistics](/foundations/statistics.md), [Calculus](/foundations/calculus.md).

## You have already met this

- A weather app draws last week's temperatures before it predicts tomorrow's. **Look first.**
- A bank blocks your card after an odd purchase at 3 a.m. in another city. That is **outlier detection**.
- A flat's rent rises with its area and falls with its distance from the metro. You already think in **multiple regression**.

## Exploratory data analysis

EDA means looking before modelling. It finds errors, suggests features and checks assumptions. Anscombe's famous quartet has four datasets with nearly identical means, variances, correlations and regression lines. Plotted, one is a line, one a curve, one a line with an outlier, and one a vertical stack. Summaries alone would never tell you.

| Question | Plot | Look for |
|---|---|---|
| How is one numeric variable spread? | histogram | skew, several peaks, gaps |
| How do groups compare? | box plots side by side | shifted medians, different spread |
| How do two numeric variables relate? | scatter plot | shape, clusters, outliers |
| How do many variables relate? | correlation heatmap | blocks of related features |

A **box plot** shows the median, the middle half of the data, whiskers to the last point within 1.5 IQR of the box, and outliers beyond. It hides multiple peaks, so pair it with a histogram. And try several bin widths, because one histogram can mislead.

## Covariance and correlation

Covariance gives direction and depends on units. Correlation $r$ standardises it to between −1 and 1.

- **Pearson** measures linear association.
- **Spearman** is Pearson on ranks. It captures any steadily rising or falling relation and resists outliers.

At our canteen, waiting time and satisfaction have $r=-0.52$. Does waiting *cause* dissatisfaction? It is plausible, but correlation alone cannot say: perhaps peak hours bring both queues and rushed cooking. An experiment, such as opening a second counter on random days, could tell.

## Clustering

Grouping similar objects without labels.

### K-means

1. Choose $k$ starting centres.
2. **Assign** each point to its nearest centre.
3. **Move** each centre to the mean of its points.
4. Repeat 2 and 3 until nothing changes.

It minimises $\text{SSE}=\sum_k\sum_{x\in C_k}\lVert x-\mu_k\rVert^2$. Neither step can raise the SSE, so it always stops, though perhaps at a poor local minimum. Hence many restarts, and the k-means++ start that spreads the centres out.

**Worked example.** Points 2, 3, 10, 12 with centres 2 and 3. Assign: {2}, {3, 10, 12}. Move: 2 and 8.33. Assign: 3 is now nearer to 2, giving {2, 3}, {10, 12}. Move: 2.5 and 11. Nothing changes after that.

<div class="demo" data-demo="kmeans"></div>

Try placing two centres inside the same cloud and watch it struggle.

**Choosing k.** Plot SSE against $k$ and look for an elbow. Or use the **silhouette**, $s=\frac{b-a}{\max(a,b)}$, where $a$ is the mean distance to a point's own cluster and $b$ to the nearest other one. It is near 1 when well placed and near 0 on a border.

K-means prefers round clusters of similar size, and it needs scaled features.

### How many groups are there really?

```python run
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler
d = pd.read_csv("datasets/students.csv").drop_duplicates()[["distance_km", "visits_per_week"]].dropna()
Z = StandardScaler().fit_transform(d)
noise = np.random.default_rng(0).permuted(Z, axis=0)        # same columns, relationship destroyed
for k in range(2, 6):
    s = [silhouette_score(A, KMeans(k, n_init=5, random_state=0).fit_predict(A)) for A in (Z, noise)]
    print(f"k={k}: real data {s[0]:.2f}, shuffled data {s[1]:.2f}")
```

**Now change it.** K-means finds “clusters” even in shuffled data. With two groups the real data scores clearly better, so those groups mean something. From k = 3 the gap almost disappears. What would you tell the manager who wants five segments?

### Hierarchical clustering

The agglomerative version starts with every point alone and keeps merging the two closest clusters. The **dendrogram** records each merge and its height; cut it at any height to get clusters. There is no need to fix $k$ first.

| Linkage | Distance between clusters | Tendency |
|---|---|---|
| Single | closest pair | long chains |
| Complete | farthest pair | compact, sensitive to outliers |
| Average | mean of all pairs | a compromise |
| Ward | increase in SSE | round, similar sizes |

**Worked example.** Points 1, 2, 6, 9 with single linkage: merge 1 and 2 at height 1, then 6 and 9 at height 3, then both groups at height 4.

<div class="demo" data-demo="hclust"></div>

It needs every pairwise distance, so memory grows as $n^2$. Fine for 600 students, impossible for 6 million.

## Outlier detection

| Method | Idea | Good for |
|---|---|---|
| z-score, IQR | far from the centre of one variable | quick checks |
| Mahalanobis distance | far, allowing for correlation | several related variables |
| k-NN distance, LOF | in a sparser area than its neighbours | uneven density |
| DBSCAN | belongs to no dense region | clusters of any shape |
| Isolation forest | easy to separate with random cuts | many features |

A student with 2 visits a week and ₹4,000 of spending is ordinary on each axis and odd on both together. Only multivariate methods see that.

## Regression

$$y=\beta_0+\beta_1x_1+\dots+\beta_px_p+\varepsilon\qquad \hat\beta=(X^\top X)^{-1}X^\top y$$

<div class="demo" data-demo="descent"></div>

After removing the five typing errors found in Module 1, visits alone explain spending well:

$$\widehat{\text{spend}}=361+264\times\text{visits per week},\qquad R^2=0.92$$

One more weekly visit goes with about ₹264 more a month. That fits common sense: 4.3 extra visits at roughly ₹60 each. Always check a coefficient against the world.

Now add distance and waiting time. On the rows where all three are present $R^2$ barely moves (0.93), and neither new variable is significant ($p=0.41$ and $0.96$). They add complexity, not knowledge. **Adjusted $R^2$** charges for each extra variable, which plain $R^2$ does not:

$$R^2_{adj}=1-(1-R^2)\frac{n-1}{n-p-1}$$

In multiple regression, $\beta_j$ is the change in $y$ for one unit of $x_j$ *with the other variables held fixed*.

### Fit it, then doubt it

```python run
from sklearn.linear_model import LinearRegression
import matplotlib.pyplot as plt
d = pd.read_csv("datasets/students.csv").drop_duplicates()[["visits_per_week", "monthly_spend"]].dropna().query("monthly_spend < 9000")
X, y = d[["visits_per_week"]], d["monthly_spend"]
m = LinearRegression().fit(X, y)
print(f"spend = {m.intercept_:.0f} + {m.coef_[0]:.0f} x visits,  R2 = {m.score(X, y):.2f}")
fig, ax = plt.subplots(1, 2, figsize=(9, 3.4))
ax[0].scatter(X, y, alpha=.3); ax[0].plot(X, m.predict(X), color="crimson"); ax[0].set(xlabel="Visits per week", ylabel="Monthly spend (₹)")
ax[1].scatter(m.predict(X), y - m.predict(X), alpha=.3); ax[1].axhline(0, color="crimson"); ax[1].set(xlabel="Fitted (₹)", ylabel="Residual (₹)")
plt.tight_layout(); plt.show()
```

**Now change it.** Delete `.query("monthly_spend < 9000")` and run it again. What happens to R2, and which plot shows the reason?

### Assumptions and diagnostics

| Assumption | How to check | If it fails |
|---|---|---|
| Linearity | residuals against fitted: no curve | transform, or add terms |
| Independence | Durbin–Watson near 2 | time-series model |
| Constant variance | residuals: no funnel shape | log of $y$, robust errors |
| Normal errors | Q–Q plot is straight | matters mostly in small samples |
| No strong multicollinearity | VIF below about 5 to 10 | drop or combine features |

$\text{VIF}_j=1/(1-R_j^2)$, where $R_j^2$ comes from regressing $x_j$ on the other features. **Cook's distance** finds single points that pull the whole line.

Note that normality is about the *errors*, not about $x$ or $y$.

## ANOVA

Does mean satisfaction differ between students with short, medium and long waits? Running three $t$-tests would inflate the false-alarm rate. **Analysis of variance** asks one question: is the variation *between* groups large compared with the variation *within* them?

$$F=\frac{SS_B/(k-1)}{SS_W/(n-k)}$$

**Worked example.** Groups (4, 5, 6), (6, 7, 8), (9, 10, 11) have means 5, 7, 10 and grand mean 7.33.

- $SS_B=3[(5-7.33)^2+(7-7.33)^2+(10-7.33)^2]=38$
- $SS_W=2+2+2=6$
- $F=(38/2)/(6/6)=19$, with $p\approx0.0025$. The means differ.

On the canteen data, group means are 3.65, 3.18 and 2.57 with $F\approx75$: a clear effect. Satisfaction by *year of study* gives $F\approx1.1$, $p\approx0.36$: no evidence of a difference.

ANOVA says that *some* means differ, not which. Follow up with Tukey's HSD.

## Parametric and non-parametric models

| | Parametric | Non-parametric |
|---|---|---|
| Form | fixed in advance, fixed number of parameters | grows with the data |
| Examples | linear and logistic regression, LDA | k-NN, decision trees |
| Strength | needs little data, easy to read | flexible |
| Risk | wrong form gives bias | needs more data, may overfit |

Tests have the same split. **Kruskal–Wallis** is the rank-based relative of ANOVA. Because satisfaction is ordinal it is arguably the better choice here, and it agrees ($H\approx118$).

## Classification basics

When the target is a category, we classify.

- **Logistic regression** models $P(y=1)=\frac{1}{1+e^{-(\beta_0+\beta^\top x)}}$. One more unit of $x_j$ multiplies the odds by $e^{\beta_j}$.
- **k-nearest neighbours** takes a vote of the $k$ closest training points. Small $k$ overfits and large $k$ underfits.
- **Decision trees** ask the question that best reduces impurity, such as Gini $=1-\sum p_i^2$.
- **Naive Bayes** applies Bayes' theorem as if features were independent.

<div class="demo" data-demo="tree"></div>

Always start with a baseline. About 60% of our students do not renew, so "nobody renews" is already about 60% accurate.

## Frequent patterns as exploration

The rules of Module 2 are also an EDA tool. Turn numeric columns into bands and mine {hostel = yes, visits = high} ⇒ {renewed = yes}. This finds *combinations* that single-variable plots miss. Treat the results as ideas to test on new data, not as conclusions.

## Common mistakes

| Mistake | What goes wrong | Do this instead |
|---|---|---|
| Fitting before plotting | A curve or a typing error stays hidden behind a decent R² | Plot first, always |
| “Significant, so it is important” | With enough rows, a one-rupee effect is significant | Report the size of the effect with its unit |
| Clustering unscaled data | One column decides everything | Standardise first |
| Believing clusters because the algorithm returned them | K-means always returns k groups | Compare with shuffled data, and test stability |

## Remember three things

1. A plot takes one minute and can save a month.
2. A coefficient is an association with the other variables held fixed, not a cause.
3. A clustering algorithm always answers. You must check whether the question made sense.

## Key terms

Definitions here are written for this course. The last column says where the textbooks treat the same idea, so you can compare the wording. Full titles and editions are on the [textbook guide](/textbooks.md).

| Term | Meaning | Read more in |
|---|---|---|
| **Exploratory data analysis** | Summarising and plotting data to see its shape and problems before any formal model. | Han §2.2–2.3; Ratner |
| **Cluster** | A group of objects closer to one another than to objects in other groups, found without using labels. | Han §10.1; Tan ch. 7; Leskovec ch. 7 |
| **K-means** | A method that alternates between giving each point to its nearest centre and moving each centre to the average of its points. | Han §10.2; Tan ch. 7; James ch. 12 |
| **Dendrogram** | A tree drawing of successive merges in which the height of each join shows how far apart the groups were. | Han §10.3; James ch. 12 |
| **Linear regression** | Modelling a numeric target as a weighted sum of features plus an error, with weights chosen to minimise squared error. | James ch. 3 |
| **Residual** | The observed value minus the value the model fitted. | James ch. 3 |
| **Multicollinearity** | Features that nearly repeat one another, which makes their separate coefficients unstable. | James ch. 3 |
| **ANOVA** | A test that compares variation between group means with variation inside the groups. | James ch. 3 (the F-statistic) |
| **Classification** | Learning from labelled examples to assign a category to new ones. | Han §8.1; Tan ch. 3; James ch. 4 |

## Check yourself

```quiz
Q: Which change can never raise the K-means SSE?
* Reassigning points to their nearest centre
- Reducing k by one
- Moving a centre to a random point
E: Each point picks the smallest available distance, so the total cannot rise.

Q: You add a column of random numbers to a regression. On the training data R² will…
- fall
* stay the same or rise
- become negative
E: Least squares can always ignore the column, so the fit never gets worse. Adjusted R² can fall.

Q: Residuals fan out as fitted values grow. Which assumption fails?
- Linearity
- Independence
* Constant variance
E: This is heteroscedasticity. Try modelling the log of the target.

Q: ANOVA gives p = 0.001 for three groups. You may conclude that…
- all three means differ
* at least one mean differs from another
- the first group is best
E: ANOVA is a global test. A post-hoc test finds the pairs.
```

## Questions for class

1. Two teams cluster the same students and find 3 and 5 groups. Is one of them wrong?
2. Our regression has $R^2=0.92$. Name a decision it is good enough for, and one it is not.
3. An AI-written report says "each visit *causes* ₹264 of extra spending". Rewrite the sentence correctly.

**Next:** [coding challenges](/challenges.md), [practice questions](/practice/module-3.md), [Assignment 3](/assignments/assignment-3-standard.md), or [Module 4](/modules/module-4.md).

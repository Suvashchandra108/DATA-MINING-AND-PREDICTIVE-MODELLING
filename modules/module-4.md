# Module 4: Who, how much, and what next?

Three predictions the manager needs every week: who will renew a meal plan, how many meals to cook, and what to recommend. Each belongs to a different family of models.

**Outcomes:** CO3, CO4. **Labs:** [7, 8 and 9](/labs/README.md). **You need:** Module 3 and [Linear algebra](/foundations/linear-algebra.md).

## You have already met this

- An electricity company plans tomorrow's supply from yesterday, last week and the weather. That is **time-series forecasting**.
- A film app suggests a film nobody described to it, because people like you enjoyed it. That is **collaborative filtering**.
- One tired mood explains why you rate the food, the seating and the queue all badly. That is a **latent factor**.

## Discriminant analysis

Describe what each class looks like, then assign a new point to the class that explains it best. This is Bayes' theorem with a normal distribution for each class.

**Linear discriminant analysis (LDA)** assumes all classes share one covariance matrix $\Sigma$:

$$\delta_k(x)=x^\top\Sigma^{-1}\mu_k-\tfrac12\mu_k^\top\Sigma^{-1}\mu_k+\ln\pi_k$$

Choose the class with the largest $\delta_k$. Because the $x^2$ terms cancel, the boundary between two classes is a straight line. **QDA** gives each class its own covariance, so the boundary is a curve, at the price of many more parameters.

**Worked example with one feature.** Non-renewers average 4 visits and renewers 10, with shared variance 9. The renewers' prior is 0.4. The boundary is

$$x^*=\frac{\mu_0+\mu_1}{2}-\frac{\sigma^2}{\mu_1-\mu_0}\ln\frac{\pi_1}{\pi_0}=7-\frac{9}{6}\ln\frac{0.4}{0.6}\approx7.6$$

With equal priors it would be 7, the midpoint. Because renewers are rarer, the model asks for stronger evidence.

<div class="demo" data-demo="boundary"></div>

**Fisher's view.** LDA also finds the direction that pushes class means apart relative to the spread within them: $w\propto S_W^{-1}(\mu_1-\mu_0)$. With $K$ classes it gives at most $K-1$ directions. Unlike PCA, it uses the labels.

| | LDA | QDA | Logistic regression |
|---|---|---|---|
| Boundary | linear | quadratic | linear |
| Assumes normal features | yes | yes | no |
| Better when | data is small, classes well separated | covariances differ and data is ample | features are mixed or not normal |

### Move the boundary by changing the prior

```python run
from sklearn.discriminant_analysis import LinearDiscriminantAnalysis
d = pd.read_csv("datasets/students.csv").drop_duplicates()[["visits_per_week", "renewed"]]
X, y = d[["visits_per_week"]].to_numpy(), d["renewed"]
for prior in (.2, .4, .6, .8):
    m = LinearDiscriminantAnalysis(priors=[1 - prior, prior]).fit(X, y)
    cut = -m.intercept_[0] / m.coef_[0][0]
    print(f"If {prior:.0%} are expected to renew, predict 'renew' above {cut:.1f} visits a week")
```

**Now change it.** The data never changes, only the belief you start with. Is that a weakness or a strength?

## Time series: the vocabulary

A series $y_1,y_2,\dots$ has order, and neighbours are related. We think of it as

$$y_t=\text{trend}+\text{seasonality}+\text{remainder}$$

or as a product, when seasonal swings grow with the level.

Our canteen averages 374 meals on Tuesdays and 228 on Sundays. That is a season of length 7. There is also a slow upward trend.

<div class="demo" data-demo="season"></div>

**Stationarity.** A (weakly) stationary series has constant mean and variance, and correlations that depend only on the gap between two points. AR and MA models assume it. To get there:

- **Differencing** removes trend: $\nabla y_t=y_t-y_{t-1}$. For 5, 8, 11, 14 it gives 3, 3, 3.
- **Seasonal differencing** removes season: $y_t-y_{t-7}$.
- **Logs** calm a growing variance.

The **ADF test** has the null hypothesis that the series is *not* stationary (it has a unit root). For daily meals $p=0.10$, so we cannot reject it. After a seasonal difference $p<0.001$, so we can.

## AR, MA and ARIMA

**AR(p)** regresses today on the past: $y_t=c+\phi_1y_{t-1}+\dots+\phi_py_{t-p}+\varepsilon_t$

**MA(q)** uses past *shocks*: $y_t=\mu+\varepsilon_t+\theta_1\varepsilon_{t-1}+\dots+\theta_q\varepsilon_{t-q}$

An MA model is not a moving average of the data, despite its name.

**Worked example.** An AR(1) has mean 300 and $\phi=0.6$. Yesterday was 330, or 30 above the mean. The forecast for today is $300+0.6(30)=318$, and for tomorrow $300+0.36(30)=310.8$. Forecasts drift back to the mean.

<div class="demo" data-demo="ar"></div>

**ACF and PACF.** The ACF at lag $k$ is the correlation between $y_t$ and $y_{t-k}$. The PACF is the same after removing the effect of the lags between.

| Model | ACF | PACF |
|---|---|---|
| AR(p) | decays | cuts off after lag $p$ |
| MA(q) | cuts off after lag $q$ | decays |
| ARMA(p, q) | decays | decays |

For our meals the ACF is 0.45 at lag 1 and jumps to 0.84 at lag 7: the week shouting its presence.

**ARIMA(p, d, q)** means difference $d$ times, then fit ARMA(p, q). Seasonal ARIMA adds $(P,D,Q)_s$. The Box–Jenkins routine:

1. Plot. Transform and difference until stationary.
2. Read the ACF and PACF for candidate orders.
3. Fit them and compare AIC.
4. Check that residuals look like white noise (Ljung–Box test).
5. Forecast, with intervals.

**Does it help?** Forecasting the last 28 days, the mean absolute error was:

| Method | MAE (meals a day) |
|---|---|
| Repeat last week | 26.9 |
| SARIMA(1,0,1)(0,1,1)₇ | 21.5 |
| The same, plus rain and exam weeks | 15.8 |

Always report the naive forecast. If you cannot beat it, you have nothing. The last row has a catch: it used the *actual* rain, which you would not know in advance. Real use needs a weather forecast.

Test on the future only. Shuffling before you split lets the model peek at tomorrow.

### Can you beat “same as last week”?

```python run
s = pd.read_csv("datasets/daily_sales.csv", parse_dates=["date"]).set_index("date")["meals_sold"]
test = s[-28:]
mae = lambda f: round(float(np.abs(np.asarray(f) - test.values).mean()), 1)
print("Overall mean      ", mae(np.full(28, s[:-28].mean())))
print("Yesterday's value ", mae(s.shift(1)[-28:]))
print("Same day last week", mae(s.shift(7)[-28:]))
last4 = sum(s.shift(7 * k) for k in range(1, 5)) / 4
print("Mean of 4 weeks   ", mae(last4[-28:]))
```

**Now change it.** These look one day ahead, except the overall mean, so do not compare them with the 28-day forecasts in the table above. Can you combine yesterday's error with last week's value and do better?

## Factor analysis

The survey asked nine questions. Did it measure nine things? Factor analysis says that a few hidden (**latent**) factors drive the answers:

$$x=\mu+\Lambda f+\epsilon$$

The **loadings** $\Lambda$ tell how strongly each question reflects each factor. **Communality** is the share of a question's variance that the factors explain; the rest is **uniqueness**.

1. Check that it is sensible: Bartlett's test significant, KMO above about 0.6.
2. Choose the number of factors. Eigenvalues of our correlation matrix are 2.41, 2.23, 1.97, then 0.48. The Kaiser rule (above 1) and the scree plot both say three.
3. Fit, then **rotate** (varimax) so each question loads mainly on one factor.
4. Name the factors. Here they are food quality, speed and comfort, and value. The names are *your* judgement, not output.

| | PCA | Factor analysis |
|---|---|---|
| Goal | summarise total variance | explain shared variance |
| Direction | components are built from variables | variables are caused by factors |
| Unique noise | mixed in | modelled separately |

## Matrix factorisation

Write a big matrix as a product of two thin ones:

$$R_{m\times n}\approx P_{m\times k}\,Q_{n\times k}^\top$$

- **SVD**, $R=U\Sigma V^\top$, gives the best rank-$k$ approximation in squared error, but needs a complete matrix.
- **NMF** keeps everything non-negative, so parts add up and are easier to read.
- **For ratings** most entries are missing, so fit only the known ones:

$$\min\sum_{(u,i)\in\text{known}}(r_{ui}-\mu-b_u-b_i-p_u^\top q_i)^2+\lambda(\lVert p_u\rVert^2+\lVert q_i\rVert^2+b_u^2+b_i^2)$$

Here $\mu$ is the global mean and $b_u$, $b_i$ capture generous students and popular dishes. With 200 students, 12 items and $k=2$, the taste vectors need $2(200+12)=424$ numbers in place of 2,400.

<div class="demo" data-demo="factorise"></div>

## Recommendation systems

**Content-based.** Recommend items like those the student enjoyed, using item features (spicy, drink, rice meal). It works for a brand-new item, but it can only offer more of the same.

**Collaborative.** Use other people's behaviour and no item features.

- *User-based:* find students with similar ratings and average what they liked.
- *Item-based:* find items rated alike. This is steadier, because items change less than people.

$$\hat r_{ui}=\bar r_u+\frac{\sum_{v}s_{uv}(r_{vi}-\bar r_v)}{\sum_v|s_{uv}|}$$

**Worked example.** Your average is 3.5. Neighbour A (similarity 0.8) rated the dosa 1.0 above their own average, and neighbour B (0.4) rated it 0.5 below. The prediction is $3.5+\frac{0.8(1.0)+0.4(-0.5)}{1.2}=3.5+0.5=4.0$.

Subtracting each person's mean matters: a 3 from a harsh critic may be praise.

| Problem | Meaning | Usual answer |
|---|---|---|
| Cold start | no ratings for a new user or item | content features, popular items |
| Sparsity | few ratings in common | matrix factorisation |
| Popularity bias | the rich get richer | add diversity on purpose |

Evaluate predicted ratings with RMSE, and the recommended list with precision@k. The second is closer to what people experience.

## Common mistakes

| Mistake | What goes wrong | Do this instead |
|---|---|---|
| Shuffling a time series before splitting | The model sees next week while predicting this week | Train on the past, test on the future |
| No naive forecast in the report | Nobody can tell whether the model is any good | Always include “same as last week” |
| Using tomorrow's real weather | It is not available when you must decide | Use only what you will know at that time |
| Naming factors too confidently | The name is your guess, not an output | Show the loadings next to the name |

## Remember three things

1. In time series, the test set is the future.
2. If you cannot beat the simplest forecast, use the simplest forecast.
3. A recommender learns taste from numbers that nobody typed in.

## Key terms

Definitions here are written for this course. The last column says where the textbooks treat the same idea, so you can compare the wording. Full titles and editions are on the [textbook guide](/textbooks.md).

| Term | Meaning | Read more in |
|---|---|---|
| **Discriminant analysis** | Classifying by modelling how each class is distributed and choosing the class that best accounts for the new point. | James ch. 4 |
| **Stationarity** | A series behaves statistically the same whenever you look at it: steady mean, steady variance, and links that depend only on the time gap. | Hyndman ch. 9 |
| **Autocorrelation** | The correlation of a series with a copy of itself shifted by a number of steps. | Hyndman ch. 9 |
| **ARIMA model** | A forecast from past values (AR) and past errors (MA) after differencing the series (I) to remove drift. | Hyndman ch. 9 |
| **Latent factor** | An unobserved cause inferred because it explains why several measured variables move together. | No chapter found in the listed books; ask your instructor |
| **Matrix factorisation** | Approximating a large table by the product of two thin ones, giving every row and column a short numeric profile. | Leskovec ch. 9 and 11; James ch. 12 |
| **Collaborative filtering** | Recommending from the behaviour of similar users or items, with no knowledge of what the items are. | Leskovec ch. 9 |
| **Content-based filtering** | Recommending items whose features resemble those the user already liked. | Leskovec ch. 9 |

## Check yourself

```quiz
Q: LDA becomes QDA when…
- the classes have different means
* each class gets its own covariance matrix
- the priors are unequal
E: Different covariances leave quadratic terms in the comparison, which bend the boundary.

Q: The PACF cuts off after lag 2 and the ACF decays. Try…
* AR(2)
- MA(2)
- ARIMA(0,2,0)
E: A PACF cut-off gives the AR order.

Q: The ADF test gives p = 0.40. You should…
- fit an AR model at once
* difference the series and test again
- conclude that it is stationary
E: The null hypothesis is a unit root, and you failed to reject it.

Q: A new dish joins the menu with no ratings. Which method can recommend it today?
- Item-based collaborative filtering
- Matrix factorisation
* Content-based filtering
E: It needs only the features of the dish. The others suffer from cold start.
```

## Questions for class

1. Forecast error can be 20 meals too many or 20 too few. Are the two mistakes equal for a canteen? How would you build that into the model?
2. The recommender keeps showing fried snacks because they are rated highly. Whose job is it to object?
3. An AI assistant shuffles a time series before cross-validation and reports an excellent score. Explain the error in two sentences.

**Next:** [coding challenges](/challenges.md), [practice questions](/practice/module-4.md), [Assignment 4](/assignments/assignment-4-standard.md), or [Module 5](/modules/module-5.md).

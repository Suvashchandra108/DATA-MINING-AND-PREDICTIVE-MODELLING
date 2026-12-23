# Probability

Data mining finds patterns in samples. Probability tells you which of them would have appeared by luck.

## Joint, marginal, conditional

Suppose 100 orders split like this:

| | Chai | No chai | Total |
|---|---|---|---|
| Samosa | 12 | 8 | 20 |
| No samosa | 18 | 62 | 80 |
| Total | 30 | 70 | 100 |

- **Joint:** $P(\text{samosa and chai})=0.12$
- **Marginal:** $P(\text{chai})=0.30$
- **Conditional:** $P(\text{chai}\mid\text{samosa})=12/20=0.60$

Knowing there is a samosa doubles the chance of chai. In Module 2 these three numbers are renamed: 0.12 is *support*, 0.60 is *confidence*, and $0.60/0.30=2$ is *lift*.

## Independence

$A$ and $B$ are independent when $P(A,B)=P(A)P(B)$. Here $0.20\times0.30=0.06$, but the joint is 0.12. They are not independent.

## Bayes' theorem

$$P(H\mid E)=\frac{P(E\mid H)\,P(H)}{P(E)}$$

**Worked example.** 2% of payments are fraudulent. A detector flags 90% of frauds and 5% of honest payments. A payment is flagged. How likely is fraud?

$$\frac{0.90\times0.02}{0.90\times0.02+0.05\times0.98}=\frac{0.018}{0.067}\approx0.27$$

Nearly three in four alarms are false, although the detector sounds excellent. Rare events make this happen every time.

## Expectation and variance

$$E[X]=\sum_x x\,P(x)\qquad \mathrm{Var}(X)=E[X^2]-E[X]^2$$

## Distributions you will meet

| Distribution | Models | Example |
|---|---|---|
| Bernoulli, binomial | yes/no, count of yeses | meal plans renewed out of 50 |
| Poisson | counts per interval | arrivals per minute |
| Normal | sums of many small effects | measurement error |
| Exponential | time between arrivals | gap between customers |

## In Python

```python run
import numpy as np
rng = np.random.default_rng(1)
fraud = rng.random(1_000_000) < 0.02
flag = np.where(fraud, rng.random(1_000_000) < 0.90, rng.random(1_000_000) < 0.05)
print(fraud[flag].mean())   # close to 0.27: simulation agrees with Bayes
```

## Practise

1. From the table, find $P(\text{samosa}\mid\text{chai})$. Why does it differ from $P(\text{chai}\mid\text{samosa})$?
2. If fraud were 20% of payments, what would the answer to the Bayes example be?
3. Two events are mutually exclusive and both have positive probability. Can they be independent?

<details><summary>Answers</summary>

1. $12/30=0.40$. The overlap is the same but the group you divide by is different.
2. $0.18/(0.18+0.04)\approx0.82$.
3. No. The joint probability is 0 but the product is positive.

</details>

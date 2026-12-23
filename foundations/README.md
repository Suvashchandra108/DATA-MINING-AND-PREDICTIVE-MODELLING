# Am I ready?

Ten quick questions, two for each foundation page. If you miss one, read the page named in its explanation. If you get them all, go straight to [Module 1](/modules/module-1.md).

```quiz
Q: What is the dot product of (1, 2, 3) and (4, 0, −1)?
* 1
- 3
- 7
E: 1×4 + 2×0 + 3×(−1) = 1. See Linear algebra.

Q: X has 605 rows and 11 columns. What is the shape of XᵀX?
- 605 × 605
* 11 × 11
- 605 × 11
E: (11 × 605)(605 × 11) gives 11 × 11, one entry for each pair of columns. See Linear algebra.

Q: f(w) = (w − 3)². What is the slope at w = 5?
* 4
- 2
- 10
E: f′(w) = 2(w − 3) = 4. See Calculus and optimisation.

Q: To reduce a function by gradient descent, which way do you step?
- Along the gradient
* Against the gradient
- At right angles to the gradient
E: The gradient points uphill, so you step the other way. See Calculus and optimisation.

Q: P(chai) = 0.24, P(samosa) = 0.12, P(both) = 0.07. What is P(chai | samosa)?
- 0.29
* About 0.58
- 0.07
E: Divide the joint by the condition: 0.07 / 0.12 ≈ 0.58. See Probability.

Q: Two events are independent when…
- they cannot happen together
* P(A and B) = P(A) × P(B)
- P(A) = P(B)
E: Events that cannot happen together are mutually exclusive, which is a strong form of dependence. See Probability.

Q: Spending is 1,200, 1,300, 1,400, 1,500 and 35,000. Which is the better typical value?
- The mean, 8,080
* The median, 1,400
- The maximum
E: One extreme value drags the mean far above four of the five students. See Statistics.

Q: A p-value of 0.03 means…
- there is a 3% chance that the null hypothesis is true
* data at least this extreme would appear 3% of the time if the null hypothesis were true
- the effect is large
E: A p-value is about the data given the hypothesis, not the reverse. See Statistics.

Q: In pandas, which expression keeps rows where visits exceed 5?
* `df[df["visits"] > 5]`
- `df["visits"] > 5`
- `df.visits(5)`
E: The inner comparison gives True/False values; indexing with them selects the rows. See Python for data.

Q: `df.groupby("year")["spend"].mean()` returns…
- one number
* one mean for each year
- the original table, sorted by year
E: Split by year, take the mean of each part, combine. See Python for data.
```

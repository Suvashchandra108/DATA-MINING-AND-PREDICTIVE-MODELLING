# Practice: EDA and predictive modelling

Eight questions for [Module 3](/modules/module-3.md). Solve each on paper before you open the answer. The questions were written for this course; the reference under each answer points to where a textbook covers the skill or sets similar exercises.

## Question 1

Compute the correlation of x = −2, −1, 0, 1, 2 with y = x². Are x and y related?

<details><summary>Show the answer</summary>

r = 0, yet y is completely determined by x. Correlation sees only straight-line association.

*Similar work: James ch. 3.*

</details>

## Question 2

For x = 1, 2, 3 and y = 2, 4, 9, find the covariance, the correlation and the fitted line.

<details><summary>Show the answer</summary>

Covariance 3.5. The standard deviations are 1 and √13, so r ≈ 0.97. The slope is 3.5 and the intercept 5 − 7 = −2.

*Similar work: James ch. 3.*

</details>

## Question 3

Run K-means on 1, 4, 5, 12, 13 with starting centres 1 and 4.

<details><summary>Show the answer</summary>

Round 1: {1}, {4, 5, 12, 13}, centres 1 and 8.5. Round 2: {1, 4}, {5, 12, 13}, centres 2.5 and 10. Round 3: {1, 4, 5}, {12, 13}, centres 3.33 and 12.5. No further change. SSE ≈ 9.17.

*Similar work: Han §10.8.*

</details>

## Question 4

A point's mean distance to its own cluster is 2, and to the nearest other cluster 5. Find its silhouette.

<details><summary>Show the answer</summary>

(5 − 2)/5 = 0.6. It is well placed.

*Similar work: Han §10.6.*

</details>

## Question 5

R² = 0.80 with n = 50 and 4 features. Find adjusted R².

<details><summary>Show the answer</summary>

1 − 0.20 × 49/45 ≈ 0.782.

*Similar work: James ch. 6.*

</details>

## Question 6

Four groups, 24 observations in total, SS between = 60 and SS within = 80. Find F. The 5% critical value is about 3.10. Conclude.

<details><summary>Show the answer</summary>

MS between = 60/3 = 20 and MS within = 80/20 = 4, so F = 5. That exceeds 3.10: at least one mean differs.

*Similar work: Compare the F-test in James ch. 3.*

</details>

## Question 7

Regressing one feature on all the others gives R² = 0.90. Find its VIF and say what you would do.

<details><summary>Show the answer</summary>

VIF = 1/(1 − 0.9) = 10. A strong warning. Drop or combine features if you need to interpret coefficients; for prediction alone it may not matter.

*Similar work: James ch. 3.*

</details>

## Question 8

In a logistic model the log-odds are −1 + 0.7x. What does one more unit of x do to the odds? What is P(y = 1) at x = 3?

<details><summary>Show the answer</summary>

The odds are multiplied by e^0.7 ≈ 2.01. At x = 3 the log-odds are 1.1, so P ≈ 0.75.

*Similar work: James ch. 4.*

</details>

**Next:** [Assignment 3](/assignments/assignment-3-standard.md)

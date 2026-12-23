# Practice: Advanced predictive modelling

Eight questions for [Module 4](/modules/module-4.md). Solve each on paper before you open the answer. The questions were written for this course; the reference under each answer points to where a textbook covers the skill or sets similar exercises.

## Question 1

Two classes have means 10 and 16 and common variance 4. Find the LDA boundary with equal priors, then with prior 0.8 for the second class.

<details><summary>Show the answer</summary>

Equal priors: 13. Otherwise 13 − (4/6) ln(0.8/0.2) ≈ 12.08. The likelier class gains territory.

*Similar work: James ch. 4.*

</details>

## Question 2

With 5 features and 3 classes, how many covariance values do LDA and QDA estimate?

<details><summary>Show the answer</summary>

One symmetric 5 × 5 matrix has 15 distinct values. LDA needs 15 and QDA 45.

*Similar work: James ch. 4.*

</details>

## Question 3

How many times must you difference 3, 7, 12, 18, 25 to get a constant series?

<details><summary>Show the answer</summary>

First differences: 4, 5, 6, 7. Second: 1, 1, 1. So d = 2.

*Similar work: Hyndman ch. 9.*

</details>

## Question 4

yₜ = 12 + 0.7 yₜ₋₁ + εₜ. Find the long-run mean. If today is 50, forecast two steps.

<details><summary>Show the answer</summary>

Mean = 12/(1 − 0.7) = 40. Forecasts: 47, then 44.9, moving towards 40.

*Similar work: Hyndman ch. 9.*

</details>

## Question 5

For an MA(1) with θ = 0.5, what are the autocorrelations at lags 1 and 2?

<details><summary>Show the answer</summary>

Lag 1: 0.5/(1 + 0.25) = 0.4. Lag 2: 0. The ACF cuts off after lag 1.

*Similar work: Hyndman ch. 9.*

</details>

## Question 6

Actual sales are 100, 110, 90. Model A says 98, 112, 95 and a naive method says 105, 100, 110. Compare MAE.

<details><summary>Show the answer</summary>

Model A: (2 + 2 + 5)/3 = 3. Naive: (5 + 10 + 20)/3 ≈ 11.67. Model A is better, but three points prove little.

*Similar work: Hyndman, forecast accuracy.*

</details>

## Question 7

A question loads 0.8 on one factor and 0.3 on another (factors uncorrelated). Find its communality and uniqueness.

<details><summary>Show the answer</summary>

0.64 + 0.09 = 0.73 is shared; 0.27 is unique.

*Similar work: No chapter found in the listed books.*

</details>

## Question 8

Your mean rating is 3. Neighbour one (similarity 0.9) rated a dish 1 above their mean, neighbour two (0.6) 1 below. Predict your rating.

<details><summary>Show the answer</summary>

3 + (0.9 − 0.6)/(0.9 + 0.6) = 3.2.

*Similar work: Leskovec ch. 9.*

</details>

**Next:** [Assignment 4](/assignments/assignment-4-standard.md)

# Practice: Fundamentals and pre-processing

Eight questions for [Module 1](/modules/module-1.md). Solve each on paper before you open the answer. The questions were written for this course; the reference under each answer points to where a textbook covers the skill or sets similar exercises.

## Question 1

Name the type (nominal, ordinal, interval, ratio) of: PIN code, temperature in °C, shirt size, number of siblings.

<details><summary>Show the answer</summary>

Nominal, interval, ordinal, ratio. A PIN code is made of digits, but adding two PIN codes means nothing.

*Similar work: Han §2.6.*

</details>

## Question 2

Find the mean and median of 10, 20, 30, 40, 100. Then replace 100 by 1,000 and repeat. What do you conclude?

<details><summary>Show the answer</summary>

Mean 40 and median 30. After the change the mean is 220 and the median is still 30. The median resists extreme values.

*Similar work: Han §2.6.*

</details>

## Question 3

A score of 50 lies in a column with minimum 20, maximum 80, mean 45 and standard deviation 10. Give its min–max and z-score values.

<details><summary>Show the answer</summary>

Min–max: 30/60 = 0.5. z-score: 5/10 = 0.5. They agree here only by coincidence.

*Similar work: Han §3.7.*

</details>

## Question 4

Smooth 3, 6, 9, 12, 12, 15, 20, 25, 30 with three equal-frequency bins and bin means.

<details><summary>Show the answer</summary>

Bins (3, 6, 9), (12, 12, 15), (20, 25, 30) have means 6, 13 and 25. Each value is replaced by its bin's mean.

*Similar work: Han §3.7.*

</details>

## Question 5

Q1 = 12 and Q3 = 20. Is 33 an outlier under the 1.5 × IQR rule? Is 31?

<details><summary>Show the answer</summary>

IQR = 8 and the upper fence is 20 + 12 = 32. So 33 is flagged and 31 is not.

*Similar work: Han §2.6.*

</details>

## Question 6

Divide the range 0 to 60 into four equal-width bins. Which bin holds 45, if boundary values go to the upper bin?

<details><summary>Show the answer</summary>

The width is 15: 0–15, 15–30, 30–45, 45–60. The value 45 goes to the fourth.

*Similar work: Han §3.7.*

</details>

## Question 7

The eigenvalues of a covariance matrix are 5, 3, 1.5 and 0.5. How many principal components keep at least 90% of the variance?

<details><summary>Show the answer</summary>

The total is 10. Two components keep 80%, three keep 95%. So three.

*Similar work: James ch. 12.*

</details>

## Question 8

A student scales the whole dataset, splits it, trains, and reports 94%. A friend splits first and gets 91%. Whose number do you trust, and why?

<details><summary>Show the answer</summary>

The friend's. In the first version the scaler had already seen the test rows. The size of the gap varies, but only the second procedure imitates future data.

*Similar work: James ch. 5.*

</details>

**Next:** [Assignment 1](/assignments/assignment-1-standard.md)

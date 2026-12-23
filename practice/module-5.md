# Practice: Applications and ethics

Eight questions for [Module 5](/modules/module-5.md). Solve each on paper before you open the answer. The questions were written for this course; the reference under each answer points to where a textbook covers the skill or sets similar exercises.

## Question 1

Pre-process “Not bad at all!” by removing the usual stop words. What goes wrong?

<details><summary>Show the answer</summary>

With *not*, *at* and *all* removed, only *bad* is left: a compliment has become a complaint. Keep negations, or use bigrams such as “not bad”.

*Similar work: Delen ch. 7.*

</details>

## Question 2

A word occurs 3 times in a document and in 10 of 1,000 documents. Find tf × ln(N/df).

<details><summary>Show the answer</summary>

3 × ln 100 ≈ 13.8.

*Similar work: Leskovec ch. 1.*

</details>

## Question 3

Find the cosine similarity of the word counts (1, 2, 0) and (2, 1, 1).

<details><summary>Show the answer</summary>

Dot product 4; lengths √5 and √6. So 4/√30 ≈ 0.73.

*Similar work: Han §2.6.*

</details>

## Question 4

Run DBSCAN by hand on 1, 2, 3, 8, 9, 20 with ε = 1.5 and minimum 3 points, counting the point itself.

<details><summary>Show the answer</summary>

Only 2 has three points within reach, so it is a core point. 1 and 3 are border points. 8, 9 and 20 are noise.

*Similar work: Han §10.8.*

</details>

## Question 5

Grouping by quasi-identifiers gives groups of 5, 3, 8 and 2 people. What is k? How could you reach k = 5?

<details><summary>Show the answer</summary>

k = 2, the smallest group. Use broader categories, or withhold the small groups.

*Similar work: Related: Han §13.4.*

</details>

## Question 6

A count is released with ε = 0.5 and Laplace noise. One person changes a count by at most 1. Find the noise scale and its standard deviation.

<details><summary>Show the answer</summary>

Scale = 1/0.5 = 2. Standard deviation = √2 × 2 ≈ 2.83.

*Similar work: Beyond the listed books.*

</details>

## Question 7

In group A, 40 of 50 deserving students are selected. In group B, 18 of 30. Is equal opportunity satisfied?

<details><summary>Show the answer</summary>

No. Recall is 0.80 and 0.60. A deserving student in B has three quarters of the chance of one in A.

*Similar work: Beyond the listed books.*

</details>

## Question 8

An AI assistant writes: “Hostel students are more loyal because the hostel builds community (p < 0.05).” Find two problems.

<details><summary>Show the answer</summary>

A p-value supports a difference, not the reason for it. And hostel students live closer, so distance is a rival explanation that was not examined. Ask also how many other comparisons were tried.

*Similar work: Compare Tan ch. 10.*

</details>

**Next:** [Assignment 5](/assignments/assignment-5-standard.md)

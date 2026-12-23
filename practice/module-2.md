# Practice: Similarity and association rules

Eight questions for [Module 2](/modules/module-2.md). Solve each on paper before you open the answer. The questions were written for this course; the reference under each answer points to where a textbook covers the skill or sets similar exercises.

## Question 1

For p = (0, 3, 4) and q = (7, 6, 3), find the Manhattan and Euclidean distances.

<details><summary>Show the answer</summary>

The gaps are 7, 3 and 1. Manhattan 11; Euclidean √59 ≈ 7.68.

*Similar work: Han §2.6.*

</details>

## Question 2

A = {1, 2, 3, 4, 5} and B = {4, 5, 6}. Find Jaccard and Dice, and check the link D = 2J/(1 + J).

<details><summary>Show the answer</summary>

J = 2/6 ≈ 0.33 and D = 4/8 = 0.50. Check: 0.667/1.333 = 0.50.

*Similar work: Han §2.6.*

</details>

## Question 3

Out of 1,000 orders, 400 have tea, 300 have biscuits and 150 have both. Evaluate tea ⇒ biscuits and biscuits ⇒ tea.

<details><summary>Show the answer</summary>

Support 0.15 for both. Confidence 0.375 and 0.50. Lift 1.25 for both, a mild positive association.

*Similar work: Han §6.5.*

</details>

## Question 4

The frequent pairs are {a, b}, {a, c}, {b, c}, {b, d}. Which triples does Apriori need to count?

<details><summary>Show the answer</summary>

Only {a, b, c}. {a, b, d} fails because {a, d} is not frequent, and {b, c, d} fails because {c, d} is not.

*Similar work: Tan ch. 5.*

</details>

## Question 5

How many rules with non-empty sides can one 4-item set produce?

<details><summary>Show the answer</summary>

2⁴ − 2 = 14. Each non-empty proper subset can be a left side.

*Similar work: Tan ch. 5.*

</details>

## Question 6

Three sequences: ⟨{a}, {b, c}, {d}⟩, ⟨{a, b}, {d}⟩, ⟨{b}, {a}, {d}⟩. Count the support of ⟨{a}, {d}⟩ and of ⟨{a}, {b}⟩.

<details><summary>Show the answer</summary>

⟨{a}, {d}⟩ is in all 3. ⟨{a}, {b}⟩ is only in the first: in the second, a and b happen together, and in the third b comes before a.

*Similar work: Tan ch. 6.*

</details>

## Question 7

TP = 45, FN = 5, FP = 15, TN = 135. Find accuracy, precision, recall and F1.

<details><summary>Show the answer</summary>

Accuracy 0.90, precision 0.75, recall 0.90, F1 ≈ 0.82.

*Similar work: Han §8.8.*

</details>

## Question 8

Training error is 18% and validation error 19%, but a person makes only 4% errors. Should you collect more data?

<details><summary>Show the answer</summary>

Probably not yet. The two errors are close and both high, so the model is underfitting. Try a richer model or better features first.

*Similar work: James ch. 2.*

</details>

**Next:** [Assignment 2](/assignments/assignment-2-standard.md)

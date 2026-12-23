# Redesign the counter

Assignment 2, standard. Based on [Module 2](/modules/module-2.md).

| | |
|---|---|
| Marks | 20 |
| Course outcomes | CO2 |
| Bloom's levels | L3 |
| Related programme outcomes | PO1, PO2, PO5 (see [how these are used](/outcomes.md)) |
| Expected time | 3 hours |

The canteen will rearrange its counter using `orders.csv`.

## Tasks

1. By hand, run Apriori with minimum support count 2 on: {a, b, c}, {a, b}, {a, c, d}, {b, c}, {a, b, c, d}. Show every candidate, including the pruned ones. *(6)*
2. From your result, list all rules with confidence at least 0.75, with their lift. *(3)*
3. In Python, mine the 3,000 orders. Report the five rules you would act on and say why those five. *(4)*
4. Compute the Euclidean and Manhattan distance between (2, 5, 1) and (5, 1, 1). Then the Jaccard and Dice similarity of {idli, vada, chai} and {idli, chai, banana, samosa}. *(3)*
5. Give an example with invented numbers where a rule has high confidence and lift below 1. *(2)*
6. Recommend one change to the counter. Say what you would measure to learn whether it worked. *(2)*

## Submit

Handwritten working (scanned) for tasks 1, 2 and 4, plus a notebook. Run the notebook from top to bottom before you submit.

## Rubric

Marks beside each task add up to 20. Within each task they are shared among the four criteria below in the proportions shown.

| Criterion | Marks | Full marks look like |
|---|---|---|
| Correct method and results | 8 | right technique, right numbers, code runs from top to bottom |
| Reasoning | 6 | every choice is justified, and alternatives are mentioned |
| Communication | 4 | labelled plots, plain sentences, no unexplained output |
| Honest working | 2 | AI use declared, sources named |

## Using AI tools

Allowed, if you declare the tool and the purpose. You must be able to explain any line in a short viva. Never upload personal data.

[Go to the advanced version](/assignments/assignment-2-advanced.md)

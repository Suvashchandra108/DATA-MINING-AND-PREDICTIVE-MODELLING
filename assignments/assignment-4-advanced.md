# Build the recommender

Assignment 4, advanced. Based on [Module 4](/modules/module-4.md).

| | |
|---|---|
| Marks | 30 |
| Course outcomes | CO3, CO4, CO5 |
| Bloom's levels | L4 to L6 |
| Related programme outcomes | PO2, PO3, PO4, PO5, PO6 (see [how these are used](/outcomes.md)) |
| Expected time | 8 to 10 hours |

Design a recommender for the canteen app and defend it before the class.

## Tasks

1. Implement matrix factorisation with biases, using stochastic gradient descent and NumPy only. Plot training and validation error by epoch.
2. Tune the number of factors and λ on validation data. Keep a test set untouched until the end.
3. Compare with three rivals: item mean, item-based filtering and content-based filtering with `items.csv`. Report RMSE and precision@3.
4. Simulate cold start: hide *all* ratings of two items. Which methods survive? Build a hybrid.
5. Measure how much of the menu each method ever recommends. Is any dish invisible?
6. The highest-rated dishes may not be the healthiest. Propose and test one change to the ranking. What does it cost in precision?
7. Interpret two learnt factors by looking at the items at their extremes. Or explain honestly why you cannot.

Marks are given for the whole investigation, using the rubric below.

## Submit

A notebook, a three-page design report and a five-minute talk. Run the notebook from top to bottom before you submit.

## Rubric

| Criterion | Marks | Full marks look like |
|---|---|---|
| Design of the investigation | 8 | a clear question, a fair comparison, a sensible baseline |
| Technical quality | 8 | correct, reproducible, no data leakage |
| Critical judgement | 8 | limits, failure cases and rival explanations are discussed |
| Communication | 4 | a manager could act on the summary |
| Honest working | 2 | AI use declared, sources named |

## Using AI tools

Allowed, if you declare the tool and the purpose. You must be able to explain any line in a short viva. Never upload personal data.

[Go to the standard version](/assignments/assignment-4-standard.md)

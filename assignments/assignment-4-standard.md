# How many meals on Friday?

Assignment 4, standard. Based on [Module 4](/modules/module-4.md).

| | |
|---|---|
| Marks | 20 |
| Course outcomes | CO3, CO4 |
| Bloom's levels | L3 to L5 |
| Related programme outcomes | PO1, PO2, PO4, PO5 (see [how these are used](/outcomes.md)) |
| Expected time | 4 hours |

Use `daily_sales.csv` and `ratings.csv`.

## Tasks

1. Two classes have means 20 and 30, common variance 25 and priors 0.7 and 0.3. Derive the LDA boundary and classify x = 26. *(3)*
2. Plot daily meals. Describe the trend, season and unusual days. *(2)*
3. Test stationarity before and after a seasonal difference. State the null hypothesis. *(3)*
4. An AR(1) has mean 50 and φ = 0.8. The last value was 60. Forecast three steps by hand. *(2)*
5. Fit two candidate SARIMA models. Compare them with a seasonal naive forecast on the last 28 days. *(5)*
6. Using the ratings below, predict Asha's rating for vada with user-based filtering. Subtract user means over rated items and use these similarities to Asha: Ravi 0.9, Meena 0.3. *(3)*
7. The manager wastes ₹40 on each extra meal and loses ₹25 on each missing one. Should the plan be above or below your forecast? *(2)*

| | idli | dosa | vada |
|---|---|---|---|
| Asha | 4 | 5 | ? |
| Ravi | 3 | 5 | 4 |
| Meena | 5 | 2 | 2 |

## Submit

A notebook plus handwritten working for tasks 1, 4 and 6. Run the notebook from top to bottom before you submit.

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

[Go to the advanced version](/assignments/assignment-4-advanced.md)

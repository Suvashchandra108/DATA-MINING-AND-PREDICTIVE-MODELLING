# Rules that survive

Assignment 2, advanced. Based on [Module 2](/modules/module-2.md).

| | |
|---|---|
| Marks | 30 |
| Course outcomes | CO2, CO4 |
| Bloom's levels | L4 to L5 |
| Related programme outcomes | PO2, PO3, PO4, PO5 (see [how these are used](/outcomes.md)) |
| Expected time | 6 to 8 hours |

Mining thousands of rules guarantees some lucky ones. Build a miner, then find which rules deserve belief.

## Tasks

1. Implement Apriori yourself, with a separate function for join, prune and count. Do not use a mining library.
2. Measure running time and number of candidates for five values of minimum support. Plot both. Explain the shape.
3. Split the orders by date: the first 70% and the last 30%. Mine the first part. How many rules keep a lift above 1.2 in the second?
4. Shuffle each item's column independently to destroy all real associations, then mine again. How many "strong" rules appear by luck? Use this to choose a lift threshold.
5. Build sequences from each student's orders in date order. Find frequent patterns of length 2 and compare them with the association rules.
6. Which rules would you report to the manager, and how confident are you?

Marks are given for the whole investigation, using the rubric below.

## Submit

A notebook with a small test for each function, and a two-page report. Run the notebook from top to bottom before you submit.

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

[Go to the standard version](/assignments/assignment-2-standard.md)

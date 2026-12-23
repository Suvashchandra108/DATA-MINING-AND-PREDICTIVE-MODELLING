# Read 500 reviews before lunch

Assignment 5, standard. Based on [Module 5](/modules/module-5.md).

| | |
|---|---|
| Marks | 20 |
| Course outcomes | CO4, CO5 |
| Bloom's levels | L3 to L5 |
| Related programme outcomes | PO2, PO5, PO7, PO9 (see [how these are used](/outcomes.md)) |
| Expected time | 3 to 4 hours |

Use `reviews.csv` and `pickups.csv`.

## Tasks

1. Compute TF-IDF by hand for: "hot tea", "hot hot samosa", "cold tea". Use raw counts and idf = ln(N/df). *(4)*
2. Train a sentiment classifier with TF-IDF and logistic regression. Report precision, recall and F1 beside a baseline. *(4)*
3. List the ten strongest words on each side. Does anything surprise you? *(2)*
4. Remove *not* as a stop word and train again. Then write three sentences of your own that fool the model. *(3)*
5. Find pickup hot spots with DBSCAN. Give the centre and peak hour of each. *(3)*
6. Which columns in `students.csv` are quasi-identifiers? What is the smallest group formed by programme, year and hostel? *(2)*
7. Ask an AI assistant to analyse task 5. Apply the seven-point checklist from Module 5 and report what you found. *(2)*

## Submit

A notebook, with the AI conversation attached or linked for task 7. Run the notebook from top to bottom before you submit.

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

[Go to the advanced version](/assignments/assignment-5-advanced.md)

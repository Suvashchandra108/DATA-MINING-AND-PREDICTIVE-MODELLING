# Audit the algorithm

Assignment 5, advanced. Based on [Module 5](/modules/module-5.md).

| | |
|---|---|
| Marks | 30 |
| Course outcomes | CO4, CO5 |
| Bloom's levels | L5 to L6 |
| Related programme outcomes | PO4, PO6, PO7, PO8, PO9, PO11 (see [how these are used](/outcomes.md)) |
| Expected time | 10 hours, in teams of three |

The canteen plans to offer a fee waiver to students predicted *not* to renew. You are the independent audit team.

## Tasks

1. Train a model for `renewed`. Then measure accuracy, recall and selection rate separately for hostel students and day scholars.
2. Remove the `hostel` column and measure again. Find the proxy. Show how well the remaining columns predict hostel residence.
3. Try one mitigation, such as separate thresholds or reweighting. Show what improves and what gets worse.
4. State which definition of fairness fits this case. Argue for it, and give the best argument *against* it.
5. Release the count of non-renewers by programme and year with differential privacy, for three values of ε. When does the table stop being useful?
6. Write a one-page model card: purpose, data, performance by group, limits, and who may appeal and how.
7. Take one AI-written paragraph about your results. Mark each claim as supported, unsupported or false.
8. Community link: interview someone who would be affected by such a system, with their permission and without recording personal details. Quote one concern in your report.

Marks are given for the whole investigation, using the rubric below.

## Submit

An audit report of at most five pages, a model card and a notebook. State who did what. Run the notebook from top to bottom before you submit.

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

[Go to the standard version](/assignments/assignment-5-standard.md)

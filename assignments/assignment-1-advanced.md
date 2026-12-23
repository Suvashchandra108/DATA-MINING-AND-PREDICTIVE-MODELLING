# Does cleaning really matter?

Assignment 1, advanced. Based on [Module 1](/modules/module-1.md).

| | |
|---|---|
| Marks | 30 |
| Course outcomes | CO1, CO4 |
| Bloom's levels | L4 to L5 |
| Related programme outcomes | PO2, PO4, PO5, PO9 (see [how these are used](/outcomes.md)) |
| Expected time | 5 to 6 hours |

Everyone says cleaning matters. Prove it, or disprove it, for one prediction task: predicting `renewed`.

## Tasks

1. Build at least four versions of the pre-processing. Vary the imputation, outlier treatment, scaling and feature selection.
2. Use the same model and the same cross-validation folds for every version. Put all steps in a pipeline.
3. Report the mean *and spread* of the scores. Which differences are larger than the noise between folds?
4. Now commit data leakage on purpose in one version: select features using all rows before splitting. To make the effect visible, first add 200 columns of random numbers. How much does the score lie?
5. Repeat step 2 with a decision tree. Which conclusions change, and why?
6. Write half a page: *when is cleaning worth the time?*

Marks are given for the whole investigation, using the rubric below.

## Submit

A notebook and a two-page report with one summary table and one plot. Run the notebook from top to bottom before you submit.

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

[Go to the standard version](/assignments/assignment-1-standard.md)

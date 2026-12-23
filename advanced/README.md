# Beyond the syllabus

The syllabus gives you foundations. These tracks go further. They are optional and are not examined. Pick **one**, not all.

## Track A: Stronger predictive models

| Step | Learn | Do |
|---|---|---|
| 1 | Bagging and random forests | Beat logistic regression on `renewed`, using the same folds |
| 2 | Gradient boosting | Tune depth, learning rate and number of trees with nested cross-validation |
| 3 | Probability calibration | Draw a reliability curve. When the model says 70%, does it happen 70% of the time? |
| 4 | Explanations: permutation importance, SHAP | Compare the two. Where do they disagree? |

## Track B: Neural networks

Start with one neuron, which is logistic regression. Write forward and backward passes for one hidden layer in NumPy, and check your gradients numerically. Then rebuild it in PyTorch or Keras. On 600 rows it will probably *not* beat a simple model. Explaining why is the real exercise.

## Track C: Mining at scale

- **FP-growth:** implement the prefix tree and compare its time with your Apriori.
- **MinHash and locality-sensitive hashing:** find similar baskets without comparing all pairs.
- **Streams:** count frequent items in one pass with a Count–Min sketch.
- **Spark:** move the order data to a distributed DataFrame. At what size does this start to pay?

*Mining of Massive Datasets* covers all of these and its authors offer it free online.

## Track D: Modern text mining

Replace TF-IDF with sentence embeddings. Test both on code-mixed Hindi–English or Kannada–English reviews that you write yourself. Then build a small retrieval system that answers questions *only* from this course's notes and names the page it used. Measure how often it invents an answer.

## Track E: From correlation to cause

Would a second counter raise satisfaction? Learn confounding, randomised experiments and difference-in-differences. Design the experiment: unit, sample size, duration, outcome, and what would make you stop early.

## Track F: Data mining at the edge

Sensors in a canteen (weight, temperature, queue cameras) create data faster than you may want to send it. Compare three designs: process on the device, at a nearby edge server, or in the cloud. Consider delay, energy, privacy and accuracy. Then shrink a model until it fits a microcontroller and measure what you lose.

## Capstone ideas with an Indian setting

| Idea | Methods | Where to look for data |
|---|---|---|
| Predict mandi prices for one vegetable | time series, regression | [data.gov.in](https://data.gov.in) |
| Group districts by air-quality pattern | clustering, spatial mining | Central Pollution Control Board |
| Food waste in your own hostel mess | forecasting, experiment design | collect it, with permission |
| Rainfall change in one region over decades | trend tests, change points | India Meteorological Department |
| Classify millet types from measurements | LDA, trees | measure them yourself |

Before you start, write one sentence: *"If this works, ______ will do ______ differently."* If you cannot fill in the blanks, choose another idea.

## Reading a research paper

1. Read the title, abstract, figures and conclusion. Stop and guess the method.
2. Find the baseline. Is it a fair one?
3. Find the weakest claim.
4. Try to reproduce one table.

Look at proceedings of KDD, ICDM, PAKDD and CODS-COMAD, the last of which is held in India.

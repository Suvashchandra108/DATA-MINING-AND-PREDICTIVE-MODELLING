# Module 5: Words, places and responsibility

Reviews are text. Parcel pickups have a place and a time. And all of it is about people, who have rights. This module widens the data and then asks what we *should* do with it.

**Outcomes:** CO2, CO4, CO5. **Lab:** [10](/labs/README.md).

## You have already met this

- Your mail service moves a message to spam by weighing its words. That is **text mining**.
- A map shows a road in red because many phones there are moving slowly. That is **spatial and temporal mining**.
- You search for shoes once and see shoes for a month. Who decided that, and did you agree? That is **privacy**.

## Text mining

A computer cannot average sentences. We must turn text into numbers without losing the meaning.

### Pre-processing

| Step | "The idlis weren't GOOD today!!" |
|---|---|
| Lower-case, strip punctuation | the idlis weren't good today |
| **Tokenise** | the, idlis, weren't, good, today |
| Remove stop words | idlis, weren't, good, today |
| **Stem** (chop) or **lemmatise** (dictionary form) | idli, weren't, good, today |

Now the danger. Many stop-word lists include *not* and *weren't*. Remove them and this complaint becomes praise. No step is automatic; each depends on the task.

Indian text adds its own puzzles: code-mixing ("khana accha tha but service slow"), several scripts, and spelling that varies freely in Roman letters.

### Bag of words and TF-IDF

Count each word in each document. Then give less weight to words that occur everywhere:

$$\text{tf-idf}(t,d)=\text{tf}(t,d)\times\ln\frac{N}{\text{df}(t)}$$

**Worked example.** Three reviews: "fresh hot dosa", "cold dosa", "fresh idli".

- *dosa* is in 2 of 3: idf $=\ln1.5\approx0.41$
- *cold* is in 1 of 3: idf $=\ln3\approx1.10$

In the second review *cold* outweighs *dosa*, as it should. (scikit-learn uses a smoothed formula and normalises each row, so its numbers differ.)

<div class="demo" data-demo="tfidf"></div>

Compare documents with cosine similarity, which ignores length. Bag of words forgets order, so add **n-grams**: the bigram "not good" keeps its meaning. **Embeddings** go further and place related words near each other.

### Sentiment analysis

- **Lexicon-based:** add up word scores. Needs no training, but fails on sarcasm and local slang.
- **Machine learning:** TF-IDF plus Naive Bayes or logistic regression. A strong, readable baseline.
- **Pre-trained language models:** best with context, but costly and harder to explain.

Inspect the largest weights of your model. If "Tuesday" is a strong negative word, you have learnt something odd about the data, not about language.

### Train a sentiment model and try to fool it

```python run
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
r = pd.read_csv("datasets/reviews.csv")
model = make_pipeline(TfidfVectorizer(ngram_range=(1, 2)), LogisticRegression()).fit(r["text"], r["sentiment"])
mine = ["The dosa was fresh and tasty", "The dosa was not good", "Great, cold chai again", "khana accha tha"]
for t, p in zip(mine, model.predict_proba(mine)[:, 1]):
    print(f"{p:.0%} positive   {t}")
```

**Now change it.** Write your own sentences in the list. Sarcasm and Hindi in Roman letters are good attacks. The last one contains no word the model has ever seen.

## Spatial data mining

Near things tend to be alike. This **spatial autocorrelation** breaks the assumption of independent rows, so random train/test splits are too optimistic. Hold out whole areas.

- **Distance.** On a campus map in metres, use Euclidean distance. For latitude and longitude, use the haversine formula.
- **DBSCAN** finds dense groups of any shape. Give it a radius $\varepsilon$ and a minimum count. A point with enough neighbours is a *core* point, one within reach of a core point is a *border* point, and the rest are *noise*. You need not choose $k$.
<div class="demo" data-demo="dbscan"></div>

- **Co-location** patterns are association rules for places: tea stalls near bus stops.

Our pickups form three dense spots plus scattered noise. Drawing the average location would put a new kiosk where nobody goes.

## Temporal data mining

Beyond forecasting, look for **periodic patterns** (each spot has its own peak hour), **change points** (sales drop when a rival opens), **sequence patterns** (Module 2), and similar shapes at different speeds, compared with **dynamic time warping**.

Encode the hour as $\sin(2\pi h/24)$ and $\cos(2\pi h/24)$, so that 23:00 and 00:00 are neighbours.

**Spatio-temporal** questions combine both: where *and when* do queues form? Three spots, three peak hours, so perhaps one moving cart rather than three kiosks.

## Privacy and security

Removing names is not enough. Programme, year, hostel and distance together may point to exactly one person. Such columns are **quasi-identifiers**.

| Technique | Idea | Limit |
|---|---|---|
| Masking, pseudonyms | replace identifiers | can be linked with other data |
| **k-anonymity** | each combination is shared by at least $k$ people | fails if all $k$ share one secret |
| **l-diversity** | each group has varied sensitive values | still leaks some information |
| **Differential privacy** | add calibrated noise, so one person's presence barely changes results | less accuracy |
| Federated learning | send the model to the data | updates can still leak |

**Worked example.** A count of 40 students is released with noise from a Laplace distribution of scale $1/\varepsilon$. With $\varepsilon=1$, typical noise is about 1. With $\varepsilon=0.1$, it is about 10: more privacy, less precision.

**Secure processing** means collecting the least you need, encrypting data at rest and in transit, limiting access by role, keeping logs, and deleting on schedule.

**The law in India.** The Digital Personal Data Protection Act, 2023 is built on notice and consent, a stated purpose, collecting only what is needed, correction and erasure, and duties on whoever decides how data is used. Rules under the Act have their own timeline, so check the current position on the ministry's website before any real project.

### Publish a count without exposing anyone

```python run
rng = np.random.default_rng()
true_count = 40
for eps in (10, 1, 0.1):
    noisy = true_count + rng.laplace(0, 1 / eps, 5)
    print(f"epsilon {eps:>4}: five possible releases {noisy.round(1)}")
```

**Now change it.** Run it several times. At which ε would you still trust the number for planning? At which would you feel safe if you were one of the 40?

## Ethics: bias, fairness, transparency

**Where bias enters**

| Stage | Example |
|---|---|
| History | past offers went mostly to hostel students |
| Sampling | the survey reached only app users |
| Measurement | "late payer" also measures family income |
| Deployment | the model is used on postgraduates it never saw |

Dropping the sensitive column does not remove bias. Distance to campus can stand in for hostel residence, and postcode for much more. These are **proxies**.

**Measuring fairness**

- **Demographic parity:** groups are *selected* at equal rates.
- **Equal opportunity:** among those who deserve it, groups are selected at equal rates (equal recall).
- **Predictive parity:** a "yes" is equally reliable in each group (equal precision).

<div class="demo" data-demo="fair"></div>

Set both cut-offs to 50 first. Then try to equalise the offers, and separately the reach among those in need. When groups differ in their true rates, an imperfect model cannot in general satisfy all the definitions at once. Choosing one is a moral decision, and someone must own it.

**Transparency.** Prefer a readable model when performance is close. Document the data and its limits (a *model card*). Explain individual decisions, and offer a person to appeal to.

## Checking AI-generated analysis

AI assistants write fluent code and confident prose. Both can be wrong. Use this list on every AI output, in this course and after it:

1. **Rerun it.** Do the numbers come out the same?
2. **Find the leak.** Was anything fitted before the split?
3. **Check the baseline.** Better than guessing?
4. **Check a value by hand.** One row is enough to catch many errors.
5. **Check the claim.** Does "causes" mean "is correlated with"?
6. **Check the source.** Does the cited paper exist, and does it say that?
7. **Protect the data.** Never paste personal data into a public tool.

> **Rule for this course.** You may use AI tools. State which one and what for, and be ready to explain every line. Work you cannot explain earns no marks.

## Common mistakes

| Mistake | What goes wrong | Do this instead |
|---|---|---|
| Removing *not* as a stop word | “Not good” becomes “good” | Read your stop-word list before using it |
| “We removed the names, so it is anonymous” | Programme, year and hostel can point to one person | Check the smallest group |
| Dropping the sensitive column and calling it fair | Other columns act as proxies | Measure results for each group |
| Trusting fluent AI text | Confident and wrong look the same | Use the seven-point checklist |

## Remember three things

1. Every text-cleaning step can change the meaning.
2. Privacy is lost through combinations, not only through names.
3. Choosing a fairness measure is a human decision, and somebody must sign it.

## Key terms

Definitions here are written for this course. The last column says where the textbooks treat the same idea, so you can compare the wording. Full titles and editions are on the [textbook guide](/textbooks.md).

| Term | Meaning | Read more in |
|---|---|---|
| **Tokenisation** | Cutting text into the units, usually words, that will be counted. | Delen ch. 7 |
| **TF-IDF** | A word's weight in a document: high when it is frequent there and rare in the rest of the collection. | Leskovec ch. 1; Delen ch. 7 |
| **Sentiment analysis** | Estimating from text whether the writer's opinion is favourable or not. | Delen ch. 7 |
| **DBSCAN** | Clustering that joins neighbouring crowded points and labels isolated ones as noise. | Han §10.4; Tan ch. 7 |
| **Spatial and temporal mining** | Finding patterns that depend on where and when things happen. | Han §13.1 |
| **k-anonymity** | Every combination of identifying attributes is shared by at least k people, so nobody stands alone. | Related reading: Han §13.4 (society and privacy) |
| **Algorithmic bias** | Systematic error that disadvantages a group of people because of the data, the design or the use of a system. | Related reading: Han §13.4 |

## Check yourself

```quiz
Q: A word appears in every document. With idf = ln(N/df), its TF-IDF is…
* 0
- 1
- the highest of all
E: ln(N/N) = 0. A word that is everywhere tells documents apart nowhere.

Q: You delete the "hostel" column. Is the model now fair to day scholars?
- Yes, it cannot see the group
* Not necessarily: distance may act as a proxy
- Yes, if accuracy is high
E: Other columns can carry the same information.

Q: DBSCAN is a better choice than K-means when…
- you know k exactly
* clusters have odd shapes and there is noise
- the data has 500 dimensions
E: It follows density and labels the noise. High dimensions hurt it, because distances lose meaning.

Q: In differential privacy, a smaller ε means…
* more noise and more privacy
- less noise and more privacy
- faster computation
E: ε is the privacy budget. Spending less of it protects people more.
```

## Questions for class

1. May the canteen use purchase data to tell parents what a student eats? Who should decide?
2. Translate "the food was okay okay" for a sentiment model. What label would you give it?
3. Is a fair but less accurate model better? For whom?

**Next:** [coding challenges](/challenges.md), [practice questions](/practice/module-5.md), [Assignment 5](/assignments/assignment-5-standard.md), then go [beyond the syllabus](/advanced/README.md).

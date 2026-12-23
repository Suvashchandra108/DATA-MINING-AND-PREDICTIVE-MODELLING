# Module 2: What goes with what?

Two questions drive this module. Which *students* are alike? And which *items* are bought together? The first needs a way to measure similarity, the second a way to count smartly.

**Outcomes:** CO2, CO4. **Labs:** [3 and 4](/labs/README.md). **You need:** [Probability](/foundations/probability.md).

## You have already met this

- “Customers also bought” on a shopping site is an **association rule**.
- A music app finds listeners whose playlists **overlap** with yours, and plays you what they liked.
- A plagiarism checker breaks two essays into short phrases and measures how much the two **sets** share.

## Similarity and dissimilarity

A similarity is high when objects are alike, often from 0 to 1. A dissimilarity, or distance, is 0 when they are identical. A true **metric** is never negative, is zero only for identical points, is symmetric, and obeys the triangle inequality.

### Numeric data

$$d_{\text{Euclid}}=\sqrt{\sum(x_i-y_i)^2}\qquad d_{\text{Manhattan}}=\sum|x_i-y_i|$$

Both are special cases of the Minkowski distance $\left(\sum|x_i-y_i|^p\right)^{1/p}$, with $p=2$ and $p=1$.

**Worked example.** From $(1,2)$ to $(4,6)$: Euclidean $\sqrt{9+16}=5$; Manhattan $3+4=7$. As the crow flies, or along the streets.

<div class="demo" data-demo="distance"></div>

Euclidean distance squares differences, so one large gap dominates. Manhattan is steadier when there are outliers. Either way, **scale first**: on raw data, a ₹500 gap in spending drowns a gap of 10 visits.

### Sets

$$J(A,B)=\frac{|A\cap B|}{|A\cup B|}\qquad D(A,B)=\frac{2|A\cap B|}{|A|+|B|}$$

**Worked example.** $A$ = {idli, vada, coffee}, $B$ = {idli, coffee, chai, samosa}. Two items are shared and the union has five. Jaccard is $2/5=0.40$ and Dice is $4/7\approx0.57$.

They always rank pairs in the same order, since $D=2J/(1+J)$, but Dice rewards overlap more. $1-J$ is a metric; $1-D$ is not.

**Why not simply count matches?** Two orders both *lack* ten of twelve items. Counting those shared absences makes every pair look alike. Jaccard ignores them, which is right for asymmetric data.

| Data | Use |
|---|---|
| numeric, scaled | Euclidean or Manhattan |
| sets, asymmetric binary | Jaccard or Dice |
| text or long sparse vectors | cosine |
| mixed types | Gower: average a suitable similarity for each column |

## Rule-based reasoning

A rule has the form **IF** condition **THEN** conclusion. A rule-based system holds a set of rules and an engine that applies them: *forward chaining* runs from facts to conclusions, *backward chaining* from a goal to the facts it needs.

Rules are easy to read and to audit. But they can conflict, so you need an order of priority and a default. Hand-written rules also age badly, so next we learn them from data.

## Association rules

A rule $A\Rightarrow B$ says that orders with $A$ tend to contain $B$.

$$\text{support}=P(A,B)\qquad\text{confidence}=P(B\mid A)=\frac{\text{supp}(A\cup B)}{\text{supp}(A)}\qquad\text{lift}=\frac{\text{confidence}}{P(B)}$$

Here $A\cup B$ means the itemset holding everything in both.

Support asks whether the rule is common enough to matter, confidence whether it is reliable, and lift whether it beats chance. Lift is 1 under independence, above 1 for a positive association and below 1 for a negative one.

> **The confidence trap.** Suppose 90% of customers buy water. Then "samosa ⇒ water" with 85% confidence looks superb, but its lift is $0.85/0.90=0.94$. Samosa buyers are slightly *less* likely to buy water.

From our 3,000 orders:

| Rule | Support | Confidence | Lift |
|---|---|---|---|
| idli ⇒ vada | 0.092 | 0.54 | 2.91 |
| veg thali ⇒ buttermilk | 0.088 | 0.43 | 2.69 |
| samosa ⇒ chai | 0.071 | 0.60 | 2.53 |
| masala dosa ⇒ filter coffee | 0.115 | 0.55 | 2.15 |

<div class="demo" data-demo="rules"></div>

### Test any rule on 3,000 orders

```python run
orders = pd.read_csv("datasets/orders.csv")
baskets = orders.groupby("order_id")["item"].agg(set)
def rule(a, b):
    has_a = baskets.map(lambda s: a in s); has_b = baskets.map(lambda s: b in s)
    conf = (has_a & has_b).sum() / has_a.sum()
    print(f"{a} => {b}: support {(has_a & has_b).mean():.3f}, confidence {conf:.2f}, lift {conf / has_b.mean():.2f}")
rule("samosa", "chai")
rule("chai", "samosa")
rule("banana", "filter coffee")
```

**Now change it.** Two of these lines have the same lift. Which, and why? Then try to find a pair with a lift below 0.8.

## The Apriori algorithm

Twelve items give $2^{12}-1=4095$ possible itemsets. A supermarket with 10,000 items gives more than there are atoms in the universe. Apriori's escape is one simple fact:

> **Every subset of a frequent itemset is frequent.** So if {idli, dosa} is rare, no larger set containing both needs to be counted.

1. Count single items and keep those with enough support ($L_1$).
2. **Join** $L_{k-1}$ with itself to propose candidates of size $k$.
3. **Prune** any candidate with an infrequent subset.
4. Scan the data, count the survivors, keep the frequent ones ($L_k$).
5. Repeat until nothing is left. Then form rules that meet the minimum confidence.

### Worked example, minimum support count 2

| Order | Items |
|---|---|
| 1 | idli, vada, coffee |
| 2 | idli, vada |
| 3 | dosa, coffee |
| 4 | idli, vada, dosa, coffee |
| 5 | idli, coffee |

- **Size 1:** idli 4, vada 3, coffee 4, dosa 2. All are frequent.
- **Size 2:** idli–vada 3, idli–coffee 3, vada–coffee 2, dosa–coffee 2. *Dropped:* idli–dosa 1, vada–dosa 1.
- **Size 3:** idli–vada–coffee survives pruning and has count 2. idli–dosa–coffee and vada–dosa–coffee are pruned *without counting*.

Now the rules. {vada} ⇒ {idli} has confidence $3/3=1.0$ and lift $1.0/0.8=1.25$. The reverse, {idli} ⇒ {vada}, has confidence $3/4=0.75$ and the *same* lift, $0.75/0.6=1.25$. Lift is symmetric; confidence is not.

<div class="demo" data-demo="apriori"></div>

### Beyond Apriori

**FP-growth** scans the data only twice and packs it into a prefix tree, so it needs no candidates. To report fewer itemsets, keep only the **maximal** ones (no frequent superset) or the **closed** ones (no superset with the same support). Closed sets lose no support information; maximal ones do.

## Sequential patterns

Association rules ignore order. A **sequence** is an ordered list of itemsets, such as ⟨{idli}, {coffee}, {samosa, chai}⟩ over one student's day. A pattern is supported by a sequence if its itemsets appear in the same order, with gaps allowed.

⟨{idli}, {chai}⟩ is supported by the sequence above. ⟨{chai}, {idli}⟩ is not.

**GSP** extends Apriori to sequences. **PrefixSpan** grows patterns by projecting the data onto each prefix. Typical uses are "what is bought next", web clicks and machine failures.

## Judging a model

### Evaluation metrics

A model predicts whether each of 100 students will renew:

| | Predicted yes | Predicted no |
|---|---|---|
| Really yes | TP = 30 | FN = 10 |
| Really no | FP = 20 | TN = 40 |

$$\text{accuracy}=\frac{70}{100}\quad\text{precision}=\frac{30}{50}=0.60\quad\text{recall}=\frac{30}{40}=0.75\quad F_1=\frac{2(0.60)(0.75)}{1.35}\approx0.67$$

- Choose **precision** when a false alarm is costly.
- Choose **recall** when a miss is costly, such as food poisoning.
- **Accuracy** misleads with rare classes. If 2% of payments are fraud, "never fraud" scores 98%.
- **ROC-AUC** measures ranking over all thresholds: the chance that a random positive scores above a random negative.

For numeric targets use $\text{MAE}=\frac1n\sum|y-\hat y|$, RMSE (which punishes large errors more) and $R^2$.

<div class="demo" data-demo="threshold"></div>

### Why accuracy fools people

```python run
from sklearn.metrics import accuracy_score, precision_score, recall_score
rng = np.random.default_rng(0)
fraud = (rng.random(1000) < 0.02).astype(int)              # about 2% of payments are fraud
lazy = np.zeros(1000, int)                                 # "never fraud"
careful = np.where(fraud == 1, rng.random(1000) < .9, rng.random(1000) < .05).astype(int)
for name, p in [("lazy", lazy), ("careful", careful)]:
    print(f"{name:8s} accuracy {accuracy_score(fraud, p):.3f}  precision {precision_score(fraud, p, zero_division=0):.2f}  recall {recall_score(fraud, p):.2f}")
```

**Now change it.** The lazy model has the higher accuracy. Which one would you give to a bank?

### Model selection

Use three separate roles for data: **training** to fit, **validation** to choose, **test** to report, once. With little data use **k-fold cross-validation**: split into $k$ parts, train on $k-1$, validate on the one left out, rotate and average. Never shuffle a time series for this.

AIC and BIC offer another route: goodness of fit minus a penalty for each parameter. BIC penalises large models more strongly.

### Bias, variance and the U-curve

$$E[(y-\hat f)^2]=\text{bias}^2+\text{variance}+\text{irreducible noise}$$

**Bias** is error from a model too simple to follow the truth. **Variance** is error from a model that changes wildly with the sample.

<div class="demo" data-demo="polyfit"></div>

| Symptom | Diagnosis | Try |
|---|---|---|
| training and validation error both high | underfitting (high bias) | richer model, better features |
| training error low, validation error high | overfitting (high variance) | more data, simpler model, regularisation |

## Common mistakes

| Mistake | What goes wrong | Do this instead |
|---|---|---|
| Reporting confidence without lift | “Everyone who buys samosa buys water” means little if everyone buys water | Always give support, confidence and lift together |
| Euclidean distance on raw columns | Rupees drown everything else | Scale first |
| Reading a rule as a cause | Putting chai next to samosa may change nothing | Test the change; do not assume it |
| Using the test set to choose a model | The final score is no longer honest | Choose on validation data and open the test set once |

## Remember three things

1. Lift tells you whether a rule beats chance.
2. Apriori is fast because rare things stay rare when you add to them.
3. Judge a model on data it has never seen, with a measure that fits the cost of mistakes.

## Key terms

Definitions here are written for this course. The last column says where the textbooks treat the same idea, so you can compare the wording. Full titles and editions are on the [textbook guide](/textbooks.md).

| Term | Meaning | Read more in |
|---|---|---|
| **Dissimilarity** | A number that is zero for identical objects and grows as they differ. | Han §2.4; Tan ch. 2; Leskovec ch. 3 |
| **Jaccard index** | For two sets, the number of shared elements divided by the number of different elements in both together. | Han §2.4; Leskovec ch. 3 |
| **Itemset support** | The share of transactions that contain every item in the set. | Han §6.1; Tan ch. 5; Leskovec ch. 6 |
| **Confidence** | Among transactions containing the left side of a rule, the share that also contain the right side. | Han §6.1; Tan ch. 5; Leskovec ch. 6 |
| **Lift** | How many times more often two sides of a rule occur together than they would if they were independent. | Han §6.3; Tan ch. 5 |
| **Apriori property** | No itemset can be more frequent than any of its subsets, so one rare subset rules out every larger set that contains it. | Han §6.2; Tan ch. 5; Leskovec ch. 6 |
| **Sequential pattern** | An ordered list of itemsets that appears, in that order, in enough of the recorded sequences. | Tan ch. 6; Han §13.1 |
| **Overfitting** | Learning the accidents of the training sample as if they were rules, so that performance falls on new data. | Tan ch. 3; James ch. 2; Han §8.5 |
| **Bias–variance trade-off** | Simpler models miss real structure and flexible ones chase noise; reducing one error usually raises the other. | James ch. 2 |
| **Cross-validation** | Repeatedly holding out a different part of the data for testing and averaging the results. | James ch. 5; Han §8.5 |

## Check yourself

```quiz
Q: A = {a, b, c, d} and B = {c, d}. What is the Jaccard index?
- 0.67
* 0.50
- 0.33
E: Two shared items out of four in the union. Dice would be 4/6 = 0.67.

Q: A rule has confidence 0.70 and its right side has support 0.70. The lift is…
* 1, so the rule tells us nothing
- 0.49, a negative association
- 1.4, a positive association
E: 0.70 / 0.70 = 1. Knowing the left side does not change the chance of the right side.

Q: {a, b} is infrequent. What does Apriori do with {a, b, c}?
- Counts it, in case c helps
* Discards it without counting
- Counts it only if c is frequent
E: A superset can never be more frequent than its subset.

Q: Training error 2%, validation error 25%. What do you have?
- Underfitting
* Overfitting
- A good model
E: The large gap means the model memorised the training data.
```

## Questions for class

1. The canteen could place idli and vada together because of the rule, or far apart so that people walk past other food. Which would you do? Can the data decide?
2. Would lowering the minimum support always give better rules?
3. An AI assistant reports "strong rule, confidence 88%". What two questions do you ask before believing it?

**Next:** [coding challenges](/challenges.md), [practice questions](/practice/module-2.md), [Assignment 2](/assignments/assignment-2-standard.md), or [Module 3](/modules/module-3.md).

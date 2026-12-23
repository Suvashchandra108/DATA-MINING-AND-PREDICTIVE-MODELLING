# Glossary

Every key term in the course, in alphabetical order. The wording is ours; the references point to the textbook treatment of the same idea. See the [textbook guide](/textbooks.md) for editions.

| Term | Meaning | Module | Read more in |
|---|---|---|---|
| **Algorithmic bias** | Systematic error that disadvantages a group of people because of the data, the design or the use of a system. | [5](/modules/module-5.md) | Related reading: Han §13.4 |
| **ANOVA** | A test that compares variation between group means with variation inside the groups. | [3](/modules/module-3.md) | James ch. 3 (the F-statistic) |
| **Apriori property** | No itemset can be more frequent than any of its subsets, so one rare subset rules out every larger set that contains it. | [2](/modules/module-2.md) | Han §6.2; Tan ch. 5; Leskovec ch. 6 |
| **ARIMA model** | A forecast from past values (AR) and past errors (MA) after differencing the series (I) to remove drift. | [4](/modules/module-4.md) | Hyndman ch. 9 |
| **Attribute** | One measured property of every object in a dataset; a column. Its type decides which operations on it make sense. | [1](/modules/module-1.md) | Han §2.1; Tan ch. 2 |
| **Autocorrelation** | The correlation of a series with a copy of itself shifted by a number of steps. | [4](/modules/module-4.md) | Hyndman ch. 9 |
| **Bias–variance trade-off** | Simpler models miss real structure and flexible ones chase noise; reducing one error usually raises the other. | [2](/modules/module-2.md) | James ch. 2 |
| **Classification** | Learning from labelled examples to assign a category to new ones. | [3](/modules/module-3.md) | Han §8.1; Tan ch. 3; James ch. 4 |
| **Cluster** | A group of objects closer to one another than to objects in other groups, found without using labels. | [3](/modules/module-3.md) | Han §10.1; Tan ch. 7; Leskovec ch. 7 |
| **Collaborative filtering** | Recommending from the behaviour of similar users or items, with no knowledge of what the items are. | [4](/modules/module-4.md) | Leskovec ch. 9 |
| **Confidence** | Among transactions containing the left side of a rule, the share that also contain the right side. | [2](/modules/module-2.md) | Han §6.1; Tan ch. 5; Leskovec ch. 6 |
| **Content-based filtering** | Recommending items whose features resemble those the user already liked. | [4](/modules/module-4.md) | Leskovec ch. 9 |
| **Cross-validation** | Repeatedly holding out a different part of the data for testing and averaging the results. | [2](/modules/module-2.md) | James ch. 5; Han §8.5 |
| **Data mining** | The search through large amounts of data for patterns that hold up, were not already known, and can be acted on. | [1](/modules/module-1.md) | Han §1.2; Tan ch. 1; Delen ch. 2 |
| **DBSCAN** | Clustering that joins neighbouring crowded points and labels isolated ones as noise. | [5](/modules/module-5.md) | Han §10.4; Tan ch. 7 |
| **Dendrogram** | A tree drawing of successive merges in which the height of each join shows how far apart the groups were. | [3](/modules/module-3.md) | Han §10.3; James ch. 12 |
| **Discretisation** | Replacing a continuous value by the interval it falls in. | [1](/modules/module-1.md) | Han §3.5; Tan ch. 2 |
| **Discriminant analysis** | Classifying by modelling how each class is distributed and choosing the class that best accounts for the new point. | [4](/modules/module-4.md) | James ch. 4 |
| **Dissimilarity** | A number that is zero for identical objects and grows as they differ. | [2](/modules/module-2.md) | Han §2.4; Tan ch. 2; Leskovec ch. 3 |
| **Exploratory data analysis** | Summarising and plotting data to see its shape and problems before any formal model. | [3](/modules/module-3.md) | Han §2.2–2.3; Ratner |
| **Feature selection** | Keeping the columns that help and leaving out those that are irrelevant or repeat others. | [1](/modules/module-1.md) | Han §3.4; Tan ch. 2; James ch. 6 |
| **Itemset support** | The share of transactions that contain every item in the set. | [2](/modules/module-2.md) | Han §6.1; Tan ch. 5; Leskovec ch. 6 |
| **Jaccard index** | For two sets, the number of shared elements divided by the number of different elements in both together. | [2](/modules/module-2.md) | Han §2.4; Leskovec ch. 3 |
| **k-anonymity** | Every combination of identifying attributes is shared by at least k people, so nobody stands alone. | [5](/modules/module-5.md) | Related reading: Han §13.4 (society and privacy) |
| **K-means** | A method that alternates between giving each point to its nearest centre and moving each centre to the average of its points. | [3](/modules/module-3.md) | Han §10.2; Tan ch. 7; James ch. 12 |
| **Knowledge discovery (KDD)** | The whole route from raw data to a usable conclusion: select, clean, transform, mine, then interpret. Mining is one stage of it. | [1](/modules/module-1.md) | Han §1.2; Tan ch. 1; Delen ch. 3 |
| **Latent factor** | An unobserved cause inferred because it explains why several measured variables move together. | [4](/modules/module-4.md) | No chapter found in the listed books; ask your instructor |
| **Lift** | How many times more often two sides of a rule occur together than they would if they were independent. | [2](/modules/module-2.md) | Han §6.3; Tan ch. 5 |
| **Linear regression** | Modelling a numeric target as a weighted sum of features plus an error, with weights chosen to minimise squared error. | [3](/modules/module-3.md) | James ch. 3 |
| **Matrix factorisation** | Approximating a large table by the product of two thin ones, giving every row and column a short numeric profile. | [4](/modules/module-4.md) | Leskovec ch. 9 and 11; James ch. 12 |
| **Multicollinearity** | Features that nearly repeat one another, which makes their separate coefficients unstable. | [3](/modules/module-3.md) | James ch. 3 |
| **Noise** | Random disturbance that moves a recorded value away from the true one. | [1](/modules/module-1.md) | Han §3.2; Tan ch. 2 |
| **Normalisation** | Re-expressing values on a common scale so that no column dominates just because of its units. | [1](/modules/module-1.md) | Han §3.5 |
| **Outlier** | An object so unlike the rest that you suspect a different process produced it. | [1](/modules/module-1.md) | Han §12.1; Tan ch. 9 |
| **Overfitting** | Learning the accidents of the training sample as if they were rules, so that performance falls on new data. | [2](/modules/module-2.md) | Tan ch. 3; James ch. 2; Han §8.5 |
| **Principal component** | A new axis, made by mixing the original columns, along which the data varies as much as possible while staying perpendicular to earlier components. | [1](/modules/module-1.md) | Han §3.4; James ch. 12 |
| **Residual** | The observed value minus the value the model fitted. | [3](/modules/module-3.md) | James ch. 3 |
| **Sentiment analysis** | Estimating from text whether the writer's opinion is favourable or not. | [5](/modules/module-5.md) | Delen ch. 7 |
| **Sequential pattern** | An ordered list of itemsets that appears, in that order, in enough of the recorded sequences. | [2](/modules/module-2.md) | Tan ch. 6; Han §13.1 |
| **Spatial and temporal mining** | Finding patterns that depend on where and when things happen. | [5](/modules/module-5.md) | Han §13.1 |
| **Stationarity** | A series behaves statistically the same whenever you look at it: steady mean, steady variance, and links that depend only on the time gap. | [4](/modules/module-4.md) | Hyndman ch. 9 |
| **TF-IDF** | A word's weight in a document: high when it is frequent there and rare in the rest of the collection. | [5](/modules/module-5.md) | Leskovec ch. 1; Delen ch. 7 |
| **Tokenisation** | Cutting text into the units, usually words, that will be counted. | [5](/modules/module-5.md) | Delen ch. 7 |

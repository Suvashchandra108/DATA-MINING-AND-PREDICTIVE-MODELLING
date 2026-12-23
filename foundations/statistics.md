# Statistics

## Centre and spread

$$\bar x=\frac1n\sum x_i\qquad s^2=\frac{1}{n-1}\sum(x_i-\bar x)^2$$

The mean and standard deviation use every value, so one bad entry can wreck them. The median and the interquartile range (IQR, the width of the middle half) barely notice it. In the canteen data the mean monthly spend is ₹2,192 and the median ₹1,948, and a handful of typing errors cause much of that gap.

## Covariance and correlation

$$\mathrm{cov}(x,y)=\frac{1}{n-1}\sum(x_i-\bar x)(y_i-\bar y)\qquad r=\frac{\mathrm{cov}(x,y)}{s_x s_y}$$

Covariance carries units; $r$ is unit-free and lies between −1 and 1. It measures *straight-line* association only. A perfect U-shape can have $r=0$. And correlation alone never shows cause.

## From sample to population

A sample mean varies from sample to sample. Its typical error is the **standard error**, $s/\sqrt n$. To halve it you need four times the data. For reasonably large $n$, an approximate 95% confidence interval for the mean is

$$\bar x\pm1.96\,\frac{s}{\sqrt n}$$

**Worked example.** 100 students wait 11 minutes on average with $s=4$. The interval is $11\pm1.96\times0.4$, or about 10.2 to 11.8 minutes.

## Hypothesis tests

1. State a dull explanation, $H_0$ ("the two queues are equally fast").
2. Measure how far the data is from it, for example with a $t$ statistic.
3. The **p-value** is the chance of data at least this extreme if $H_0$ were true.
4. If it is below a level chosen *beforehand*, usually 0.05, reject $H_0$.

Two traps. A tiny p-value does not mean a big effect, because with enough data any trivial difference is "significant". And if you test 20 useless features at 0.05, you should expect about one false discovery. Data miners test thousands.

## Fitting a line

$$\hat y=b_0+b_1x\qquad b_1=\frac{\sum(x_i-\bar x)(y_i-\bar y)}{\sum(x_i-\bar x)^2}\qquad b_0=\bar y-b_1\bar x$$

**Worked example.** $x=(2,4,6,8,10)$ and $y=(5,7,10,11,15)$, with means 6 and 9.6. The top sum is 48 and the bottom 40, so $b_1=1.2$ and $b_0=9.6-7.2=2.4$.

## In Python

```python run
import numpy as np
x = np.array([2, 4, 6, 8, 10]); y = np.array([5, 7, 10, 11, 15])
b1, b0 = np.polyfit(x, y, 1)
print(b1, b0, np.corrcoef(x, y)[0, 1]**2)   # 1.2, 2.4, 0.973
```

## Practise

1. Add 100 to every value in a dataset. What happens to the mean, $s$ and $r$ with another variable?
2. How many students must you survey to cut the interval above to ±0.4 minutes?
3. A colleague tests 40 menu changes and proudly reports 2 with $p<0.05$. What do you say?

<details><summary>Answers</summary>

1. The mean rises by 100; $s$ and $r$ do not change.
2. $1.96\times4/\sqrt n=0.4$ gives $n\approx384$.
3. Two is exactly what chance alone would produce. Repeat the two on fresh data.

</details>

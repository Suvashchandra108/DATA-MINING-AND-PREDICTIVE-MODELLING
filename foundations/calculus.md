# Calculus and optimisation

Training a model means choosing the numbers that make an error as small as possible. Calculus tells you which way is down.

## Derivative: slope at a point

| Function | Derivative |
|---|---|
| $x^n$ | $nx^{n-1}$ |
| $e^x$ | $e^x$ |
| $\ln x$ | $1/x$ |
| $f(g(x))$ | $f'(g(x))\,g'(x)$, the chain rule |

At the bottom of a smooth valley the slope is zero, so we find minima by setting the derivative to zero.

**Worked example: why the mean?** Which single number $m$ best summarises 2, 4 and 9 under squared error? Minimise $S(m)=(2-m)^2+(4-m)^2+(9-m)^2$. Then $S'(m)=-2(15-3m)=0$, so $m=5$, the mean. Under *absolute* error the answer is the median, 4. Your choice of error chooses your summary.

## Gradient: many slopes at once

With several parameters, collect the partial derivatives into $\nabla f$. It points in the direction of steepest increase.

**Worked example.** For $f(a,b)=a^2+3b^2$, $\nabla f=(2a,6b)$. At $(1,1)$ it is $(2,6)$, so $b$ is the more urgent thing to change.

## Gradient descent

$$w\leftarrow w-\eta\,\nabla f(w)$$

Take $f(w)=(w-3)^2$, start at $w=0$, with learning rate $\eta=0.1$:

| Step | $w$ | Slope $2(w-3)$ | Next $w$ |
|---|---|---|---|
| 1 | 0 | −6 | 0.6 |
| 2 | 0.6 | −4.8 | 1.08 |
| 3 | 1.08 | −3.84 | 1.464 |

The steps shrink as the slope flattens. With $\eta=1$ you would bounce between 0 and 6 for ever; with $\eta>1$ you would fly away.

## Convex or not

A convex function has one valley, so descent finds *the* minimum. Least-squares regression is convex. K-means and matrix factorisation are not: different starting points can give different answers, which is why we run them several times.

## In Python

```python run
w, eta = 0.0, 0.1
for _ in range(50):
    w -= eta * 2 * (w - 3)
print(round(w, 3))   # 3.0
```

## Practise

1. Differentiate $(2x+1)^3$.
2. Minimise $f(w)=w^2-8w+20$.
3. Change `eta` above to 1.0 and then to 1.1. Describe what happens.

<details><summary>Answers</summary>

1. $6(2x+1)^2$.
2. $2w-8=0$, so $w=4$ and $f=4$.
3. At 1.0 it jumps between 0 and 6. At 1.1 the distance from 3 grows by 20% on each step.

</details>

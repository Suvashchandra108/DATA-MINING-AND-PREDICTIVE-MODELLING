# Linear algebra

A dataset is a matrix. Rows are objects (students), columns are features (visits, spend). Almost every method in this course is a statement about the lengths, angles or directions of those rows and columns.

## Vectors: length and angle

The **dot product** multiplies matching entries and adds them up. The **norm** is length.

$$x\cdot y=\sum_i x_i y_i \qquad \lVert x\rVert=\sqrt{x\cdot x}\qquad \cos\theta=\frac{x\cdot y}{\lVert x\rVert\,\lVert y\rVert}$$

**Worked example.** Let $x=(3,4)$ and $y=(4,3)$. Then $x\cdot y=12+12=24$, both lengths are 5, and $\cos\theta=24/25=0.96$: nearly the same direction.

*Where it returns:* distances in Module 2, text similarity in Module 5.

## Matrix multiplication

Entry $(i,j)$ of $AB$ is row $i$ of $A$ dotted with column $j$ of $B$, so the inner sizes must match: $(m\times n)(n\times p)=(m\times p)$.

$$\begin{pmatrix}1&2\\3&4\end{pmatrix}\begin{pmatrix}5\\6\end{pmatrix}=\begin{pmatrix}1\cdot5+2\cdot6\\3\cdot5+4\cdot6\end{pmatrix}=\begin{pmatrix}17\\39\end{pmatrix}$$

A linear model's predictions for every row at once are just $\hat y=Xw$.

## The inverse, and why near-copies hurt

$A^{-1}$ undoes $A$. It does not exist when one column is a combination of the others. If you store spending in both rupees and paise, $X^\top X$ has no inverse and linear regression has no unique answer. When columns are *almost* copies, an answer exists but swings wildly. That is multicollinearity, in Module 3.

## Eigenvectors: directions that only stretch

$$Av=\lambda v$$

**Worked example.** For $A=\begin{pmatrix}2&1\\1&2\end{pmatrix}$, solve $\det(A-\lambda I)=(2-\lambda)^2-1=0$, which gives $\lambda=3$ and $\lambda=1$. The direction $(1,1)$ is stretched by 3 and $(1,-1)$ by 1.

If $A$ is a covariance matrix, the eigenvector with the largest $\lambda$ is the direction in which the data varies most. That sentence *is* principal component analysis.

## In Python

```python run
import numpy as np
A = np.array([[2, 1], [1, 2]])
vals, vecs = np.linalg.eigh(A)   # eigh is for symmetric matrices, smallest eigenvalue first
print(vals)                       # [1. 3.]
```

## Practise

1. Find the angle between $(1,0)$ and $(1,1)$.
2. $X$ is $100\times3$. Give the shapes of $X^\top X$ and $XX^\top$. Which would you rather invert?
3. Find the eigenvalues of $\begin{pmatrix}4&0\\0&1\end{pmatrix}$ without any algebra.

<details><summary>Answers</summary>

1. $\cos\theta=1/\sqrt2$, so 45°.
2. $3\times3$ and $100\times100$. The $3\times3$: smaller, and the other cannot be inverted because its rank is at most 3.
3. 4 and 1. A diagonal matrix stretches each axis by its diagonal entry.

</details>

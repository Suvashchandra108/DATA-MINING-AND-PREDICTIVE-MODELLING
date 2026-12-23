# The canteen datasets

One imaginary campus canteen supplies all the data in this course, so by Module 3 you already know the business. **Every record is synthetic.** No real student is described. Some defects and patterns were planted on purpose, and part of your job is to find them.

| File | One row is | Rows | Used in |
|---|---|---|---|
| [students.csv](https://github.com/Suvashchandra108/DATA-MINING-AND-PREDICTIVE-MODELLING/blob/main/datasets/students.csv) | a student (a few appear twice) | 605 | Modules 1, 3, 4, 5 |
| [orders.csv](https://github.com/Suvashchandra108/DATA-MINING-AND-PREDICTIVE-MODELLING/blob/main/datasets/orders.csv) | one item in one order | 5,616 | Module 2 |
| [daily_sales.csv](https://github.com/Suvashchandra108/DATA-MINING-AND-PREDICTIVE-MODELLING/blob/main/datasets/daily_sales.csv) | a day | 546 | Module 4 |
| [survey.csv](https://github.com/Suvashchandra108/DATA-MINING-AND-PREDICTIVE-MODELLING/blob/main/datasets/survey.csv) | a survey response, nine questions scored 1 to 5 | 400 | Module 4 |
| [ratings.csv](https://github.com/Suvashchandra108/DATA-MINING-AND-PREDICTIVE-MODELLING/blob/main/datasets/ratings.csv) | one student's rating of one item | 1,205 | Module 4 |
| [items.csv](https://github.com/Suvashchandra108/DATA-MINING-AND-PREDICTIVE-MODELLING/blob/main/datasets/items.csv) | a menu item with yes/no features | 12 | Module 4 |
| [reviews.csv](https://github.com/Suvashchandra108/DATA-MINING-AND-PREDICTIVE-MODELLING/blob/main/datasets/reviews.csv) | a short text review with its sentiment | 500 | Module 5 |
| [pickups.csv](https://github.com/Suvashchandra108/DATA-MINING-AND-PREDICTIVE-MODELLING/blob/main/datasets/pickups.csv) | a parcel pickup: hour and position in metres | 430 | Module 5 |

## Columns in students.csv

| Column | Type | Meaning |
|---|---|---|
| student_id | identifier | never use it as a feature |
| programme, diet | nominal | degree programme; veg or non-veg |
| hostel | binary | lives in the hostel |
| year | ordinal | 1 to 4 |
| distance_km | ratio | distance from home or hostel to the canteen |
| visits_per_week | count | canteen visits |
| monthly_spend | ratio, ₹ | contains typing errors and missing values |
| avg_wait_min | ratio, minutes | average queue time |
| satisfaction | ordinal | 1 to 5 |
| renewed | binary target | renewed the meal plan (1) or not (0) |

## Load any file in one line

```python
import pandas as pd
BASE = "https://raw.githubusercontent.com/Suvashchandra108/DATA-MINING-AND-PREDICTIVE-MODELLING/main/datasets/"
students = pd.read_csv(BASE + "students.csv")
```

The generator, `datasets/make_data.py`, is in the repository. Don't read it before finishing the assignments: it gives the planted patterns away.
